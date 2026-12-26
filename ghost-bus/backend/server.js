'use strict';

const http = require('node:http');
const { generate, configuredEngines, getEngineHealth } = require('./nyx-engine-manager');
const { verifyBearerToken, verifySupabaseBearerToken } = require('./auth');
const { createGhostReport, ghostReportBelongsToUser, createGhostObservation } = require('./supabase-store');
const { buildSystemContext } = require('./nyx-orchestrator');
const {
  createConversation, listConversations, getConversationMessages, addConversationMessage
} = require('./nyx-memory');

const PORT = Number(process.env.PORT) || 10000;
const MAX_BODY = 24 * 1024;
const WINDOW_MS = 5 * 60 * 1000;
const configuredRateLimit = Number.parseInt(process.env.NYX_RATE_LIMIT || '20', 10);
const RATE_LIMIT = Number.isFinite(configuredRateLimit) && configuredRateLimit > 0
  ? Math.min(configuredRateLimit, 1000)
  : 20;
const attempts = new Map();

const allowedOrigins = new Set(
  (process.env.NYX_ALLOWED_ORIGINS || '').split(',').map(value => value.trim()).filter(Boolean)
);
for (const origin of ['capacitor://localhost', 'https://localhost', 'http://localhost']) {
  allowedOrigins.add(origin);
}

function send(res, status, value, headers = {}) {
  if (res.headersSent || res.destroyed) return;
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'no-referrer',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    ...headers
  });
  res.end(JSON.stringify(value));
}

function originHeaders(req) {
  const origin = req.headers.origin;
  if (!origin) return { ok: true, headers: {} }; // Native requests are authenticated with a bearer token.
  if (!allowedOrigins.has(origin)) return { ok: false, headers: {} };
  return {
    ok: true,
    headers: {
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Max-Age': '600',
      'Vary': 'Origin'
    }
  };
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    let tooLarge = false;
    const chunks = [];
    req.on('data', chunk => {
      size += chunk.length;
      if (size > MAX_BODY) {
        tooLarge = true;
        chunks.length = 0;
        return;
      }
      if (!tooLarge) chunks.push(chunk);
    });
    req.on('end', () => {
      if (tooLarge) return reject(Object.assign(new Error('Requête trop volumineuse.'), { status: 413 }));
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'));
      } catch {
        reject(Object.assign(new Error('JSON invalide.'), { status: 400 }));
      }
    });
    req.on('error', reject);
  });
}

function clientKey(req, subject) {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    const chain = forwarded.split(',').map(value => value.trim()).filter(Boolean);
    if (chain.length) return subject + ':' + chain[chain.length - 1];
  }
  return subject + ':' + (req.socket.remoteAddress || 'unknown');
}

function isRateLimited(key) {
  const now = Date.now();
  let item = attempts.get(key);
  if (!item || item.resetAt <= now) item = { count: 0, resetAt: now + WINDOW_MS };
  item.count += 1;
  attempts.set(key, item);
  if (attempts.size > 5000) {
    for (const [identity, entry] of attempts) {
      if (entry.resetAt <= now) attempts.delete(identity);
    }
    while (attempts.size > 5000) attempts.delete(attempts.keys().next().value);
  }
  return item.count > RATE_LIMIT;
}

async function authenticate(req) {
  if (process.env.SUPABASE_URL) return verifySupabaseBearerToken(req.headers.authorization);
  return verifyBearerToken(req.headers.authorization);
}

function validateMessages(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body) || !Array.isArray(body.messages) || body.messages.length < 1 || body.messages.length > 12) {
    throw Object.assign(new Error('Historique invalide.'), { status: 400 });
  }
  const messages = body.messages.map(message => {
    if (!message || !['user', 'assistant'].includes(message.role) || typeof message.content !== 'string') {
      throw Object.assign(new Error('Message invalide.'), { status: 400 });
    }
    const content = message.content.trim();
    if (!content || content.length > 4000) {
      throw Object.assign(new Error('Longueur de message invalide.'), { status: 400 });
    }
    return { role: message.role, content };
  });
  if (messages.reduce((sum, message) => sum + message.content.length, 0) > 12000) {
    throw Object.assign(new Error('Historique trop volumineux.'), { status: 413 });
  }
  return messages;
}

const server = http.createServer(async (req, res) => {
  let url;
  try {
    url = new URL(req.url, 'http://localhost');
  } catch {
    return send(res, 400, { error: 'URL invalide.' });
  }

  const routes = ['/api/health', '/api/nyx/status', '/api/nyx/chat', '/api/nyx/conversations', '/api/ghost/reports', '/api/ghost/observations'];
  const conversationMessagesMatch = /^\/api\/nyx\/conversations\/([0-9a-f-]{36})\/messages$/i.exec(url.pathname);
  if (!routes.includes(url.pathname) && !conversationMessagesMatch) return send(res, 404, { error: 'Route introuvable.' });

  const cors = originHeaders(req);
  if (!cors.ok) return send(res, 403, { error: 'Origine de l’application refusée.' });
  if (req.method === 'OPTIONS') {
    res.writeHead(204, cors.headers);
    return res.end();
  }

  if (req.method === 'GET' && url.pathname === '/api/health') {
    return send(res, 200, { ok: true, service: 'NYX GO API' }, cors.headers);
  }
  if (req.method === 'GET' && url.pathname === '/api/nyx/status') {
    try {
      await authenticate(req);
      const engines = configuredEngines();
      return send(res, 200, {
        configured: engines.length > 0,
        identity: 'NYX AI',
        routing: 'smart-priority-with-circuit-breaker',
        engines: engines.map(engine => ({
          provider: engine.name, model: engine.model, ...getEngineHealth(engine.name)
        }))
      }, cors.headers);
    } catch (error) {
      return send(res, error.status || 401, { error: error.message }, cors.headers);
    }
  }

  if (url.pathname === '/api/nyx/conversations' || conversationMessagesMatch) {
    if (req.method !== 'GET') return send(res, 405, { error: 'Méthode non autorisée.' }, cors.headers);
    try {
      const identity = await authenticate(req);
      if (url.pathname === '/api/nyx/conversations') {
        const conversations = await listConversations(identity.sub, url.searchParams.get('limit'));
        return send(res, 200, { ok: true, conversations }, cors.headers);
      }
      const messages = await getConversationMessages(identity.sub, conversationMessagesMatch[1], url.searchParams.get('limit'));
      return send(res, 200, { ok: true, messages }, cors.headers);
    } catch (error) {
      return send(res, error.status || 503, { error: error.message || 'Mémoire NYX indisponible.' }, cors.headers);
    }
  }

  if (url.pathname === '/api/ghost/reports') {
    if (req.method !== 'POST') return send(res, 405, { error: 'Méthode non autorisée.' }, cors.headers);
    let identity;
    try {
      identity = await authenticate(req);
      if (isRateLimited(clientKey(req, identity.sub))) return send(res, 429, { error: 'Trop de signalements. Réessaie plus tard.' }, cors.headers);
      const body = await readJson(req);
      if (!body || typeof body !== 'object' || Array.isArray(body)) return send(res, 400, { error: 'Contenu du signalement invalide.' }, cors.headers);
      const allowedReasons = new Set(['annonce_disparue', 'vehicule_non_present', 'position_incoherente', 'non_precise']);
      const reason = typeof body.reason === 'string' ? body.reason.trim() : 'non_precise';
      const report = {
        line: typeof body.line === 'string' ? body.line.trim().slice(0, 40) : '',
        vehicle_id: typeof body.vehicleId === 'string' ? body.vehicleId.trim().slice(0, 80) || null : null,
        stop_name: typeof body.stopName === 'string' ? body.stopName.trim().slice(0, 120) : '',
        occurred_at: typeof body.occurredAt === 'string' ? body.occurredAt : '',
        reason,
        details: typeof body.details === 'string' ? body.details.trim().slice(0, 1000) : ''
      };
      const occurredAtMs = Date.parse(report.occurred_at);
      if (!report.line || !report.stop_name || !Number.isFinite(occurredAtMs) ||
          occurredAtMs > Date.now() + 5 * 60 * 1000 || !allowedReasons.has(report.reason)) {
        return send(res, 400, { error: 'Ligne, arrêt, date ou motif du signalement invalide.' }, cors.headers);
      }
      const saved = await createGhostReport({ ...report, user_id: identity.sub });
      return send(res, 201, { ok: true, report: saved }, cors.headers);
    } catch (error) {
      const status = error.status || 503;
      return send(res, status, { error: status >= 500 ? 'Enregistrement indisponible : vérifie la configuration Supabase.' : error.message }, cors.headers);
    }
  }

  if (url.pathname === '/api/ghost/observations') {
    if (req.method !== 'POST') return send(res, 405, { error: 'Méthode non autorisée.' }, cors.headers);
    try {
      const identity = await authenticate(req);
      if (isRateLimited(clientKey(req, identity.sub))) {
        return send(res, 429, { error: 'Trop d’observations. Réessaie plus tard.' }, cors.headers);
      }
      const body = await readJson(req);
      if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return send(res, 400, { error: 'Observation invalide.' }, cors.headers);
      }
      const modes = new Set(['bus', 'metro', 'tram', 'train', 'boat', 'other']);
      const states = new Set(['present', 'missing', 'incoherent', 'unknown']);
      const textField = (value, max) => typeof value === 'string' ? value.trim().slice(0, max) || null : null;
      const numberField = value => value === undefined || value === null || value === '' ? null : Number(value);
      const validCoordinate = (value, min, max) => value === null || (Number.isFinite(value) && value >= min && value <= max);
      const parseOptionalTimestamp = value => {
        if (value === undefined || value === null || value === '') return null;
        if (typeof value !== 'string') return undefined;
        const timestamp = Date.parse(value);
        return Number.isFinite(timestamp) ? new Date(timestamp).toISOString() : undefined;
      };
      const latitude = numberField(body.latitude);
      const longitude = numberField(body.longitude);
      const accuracy = numberField(body.accuracyM);
      const observedAt = typeof body.observedAt === 'string' ? body.observedAt : '';
      const observedAtMs = Date.parse(observedAt);
      const scheduledAt = parseOptionalTimestamp(body.scheduledAt);
      const announcedAt = parseOptionalTimestamp(body.announcedAt);
      const transportMode = modes.has(body.transportMode) ? body.transportMode : 'bus';
      const observationStatus = states.has(body.observationStatus) ? body.observationStatus : 'unknown';
      const line = textField(body.line, 40);
      if (!line || !Number.isFinite(observedAtMs) || observedAtMs > Date.now() + 5 * 60 * 1000 ||
          !validCoordinate(latitude, -90, 90) || !validCoordinate(longitude, -180, 180) ||
          ((latitude === null) !== (longitude === null)) ||
          (accuracy !== null && (!Number.isFinite(accuracy) || accuracy < 0 || accuracy > 10000)) ||
          scheduledAt === undefined || announcedAt === undefined) {
        return send(res, 400, { error: 'Ligne, date, horaires, coordonnées GPS ou précision invalides.' }, cors.headers);
      }
      const delaySeconds = body.delaySeconds === undefined || body.delaySeconds === null
        ? null : Number(body.delaySeconds);
      if (delaySeconds !== null && (!Number.isInteger(delaySeconds) || delaySeconds < -86400 || delaySeconds > 604800)) {
        return send(res, 400, { error: 'Retard ou avance invalide.' }, cors.headers);
      }
      let reportId = null;
      if (body.reportId !== undefined && body.reportId !== null && body.reportId !== '') {
        reportId = Number(body.reportId);
        if (!Number.isSafeInteger(reportId) || reportId <= 0) {
          return send(res, 400, { error: 'Référence de signalement invalide.' }, cors.headers);
        }
        if (!await ghostReportBelongsToUser(reportId, identity.sub)) {
          return send(res, 403, { error: 'Ce signalement ne t’appartient pas.' }, cors.headers);
        }
      }
      const observation = {
        report_id: reportId,
        user_id: identity.sub,
        transport_mode: transportMode,
        network: textField(body.network, 120),
        operator: textField(body.operator, 120),
        city: textField(body.city, 120),
        region: textField(body.region, 120),
        line,
        vehicle_id: textField(body.vehicleId, 80),
        trip_id: textField(body.tripId, 120),
        stop_id: textField(body.stopId, 120),
        observed_at: new Date(observedAtMs).toISOString(),
        latitude,
        longitude,
        accuracy_m: accuracy,
        scheduled_at: scheduledAt,
        announced_at: announcedAt,
        delay_seconds: delaySeconds,
        observation_status: observationStatus,
        source: 'user_report',
        metadata: {}
      };
      const saved = await createGhostObservation(observation);
      return send(res, 201, { ok: true, observation: saved }, cors.headers);
    } catch (error) {
      const status = error.status || 503;
      return send(res, status, { error: status >= 500 ? 'Enregistrement indisponible : vérifie la configuration Supabase.' : error.message }, cors.headers);
    }
  }

  if (req.method !== 'POST' || url.pathname !== '/api/nyx/chat') {
    return send(res, 405, { error: 'Méthode non autorisée.' }, cors.headers);
  }

  let identity;
  try {
    identity = await authenticate(req);
  } catch (error) {
    return send(res, error.status || 401, { error: error.message }, cors.headers);
  }
  if (isRateLimited(clientKey(req, identity.sub))) {
    return send(res, 429, { error: 'Trop de demandes. Réessaie dans quelques minutes.' }, cors.headers);
  }

  try {
    const body = await readJson(req);
    const incoming = validateMessages(body);
    const latest = incoming[incoming.length - 1];
    if (latest.role !== 'user') {
      throw Object.assign(new Error('Le dernier message doit provenir de l’utilisateur.'), { status: 400 });
    }

    let conversationId = null;
    let memoryStatus = 'unavailable';
    let messages = incoming;
    if (body.conversationId !== undefined && body.conversationId !== null && body.conversationId !== '') {
      if (typeof body.conversationId !== 'string' || !/^[0-9a-f-]{36}$/i.test(body.conversationId)) {
        throw Object.assign(new Error('Identifiant de conversation invalide.'), { status: 400 });
      }
      conversationId = body.conversationId;
      const previous = await getConversationMessages(identity.sub, conversationId, 11);
      messages = [...previous.map(item => ({ role: item.role, content: item.content })), latest].slice(-12);
      await addConversationMessage(identity.sub, conversationId, 'user', latest.content);
      memoryStatus = 'persistent';
    } else {
      try {
        const conversation = await createConversation(identity.sub, latest.content);
        conversationId = conversation.id;
        await addConversationMessage(identity.sub, conversationId, 'user', latest.content);
        memoryStatus = 'persistent';
      } catch (memoryError) {
        conversationId = null;
        memoryStatus = 'unavailable';
        console.error('NYX memory unavailable:', memoryError.message);
      }
    }

    const result = await generate(messages, process.env, { systemContext: buildSystemContext(latest.content) });
    if (conversationId && memoryStatus === 'persistent') {
      try {
        await addConversationMessage(identity.sub, conversationId, 'assistant', result.text);
      } catch (memoryError) {
        memoryStatus = 'save_failed';
        console.error('NYX assistant message could not be persisted:', memoryError.message);
      }
    }
    return send(res, 200, {
      text: result.text,
      provider: 'NYX AI',
      engine: result.engine,
      model: result.model,
      conversationId,
      memory: { status: memoryStatus }
    }, cors.headers);
  } catch (error) {
    const status = error.status || 500;
    if (status >= 500) console.error('NYX request failed:', error.message);
    return send(res, status, {
      error: status === 503
        ? error.message
        : status === 504
          ? 'Le moteur NYX a dépassé le délai autorisé.'
          : status < 500
            ? error.message
            : 'Erreur interne du serveur NYX.'
    }, cors.headers);
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log('Ghost Bus NYX AI API listening on port ' + PORT);
});
