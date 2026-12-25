'use strict';

const http = require('node:http');
const PORT = Number(process.env.PORT) || 10000;
const MODEL = process.env.OPENAI_MODEL || '';
const MAX_BODY = 24 * 1024;
const WINDOW_MS = 5 * 60 * 1000;
const RATE_LIMIT = 20;
const attempts = new Map();

const allowedOrigins = new Set(
  (process.env.NYX_ALLOWED_ORIGINS || '')
    .split(',')
    .map(value => value.trim())
    .filter(Boolean)
);
for (const origin of ['capacitor://localhost', 'https://localhost', 'http://localhost']) {
  allowedOrigins.add(origin);
}

function send(res, status, value, headers = {}) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'no-referrer',
    ...headers
  });
  res.end(JSON.stringify(value));
}

function originHeaders(req, res) {
  const origin = req.headers.origin;
  if (!origin) return { ok: true, headers: {} }; // Native Capacitor requests may not send Origin.
  if (!allowedOrigins.has(origin)) return { ok: false };
  return {
    ok: true,
    headers: {
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Max-Age': '600',
      'Vary': 'Origin'
    }
  };
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', chunk => {
      size += chunk.length;
      if (size > MAX_BODY) {
        reject(Object.assign(new Error('Requête trop volumineuse.'), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')); }
      catch { reject(Object.assign(new Error('JSON invalide.'), { status: 400 })); }
    });
    req.on('error', reject);
  });
}

function clientKey(req) {
  // Render supplies the client address as the first X-Forwarded-For entry.
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) return forwarded.split(',')[0].trim();
  return req.socket.remoteAddress || 'unknown';
}

function isRateLimited(key) {
  const now = Date.now();
  let item = attempts.get(key);
  if (!item || item.resetAt <= now) item = { count: 0, resetAt: now + WINDOW_MS };
  item.count += 1;
  attempts.set(key, item);
  if (attempts.size > 5000) {
    for (const [ip, entry] of attempts) if (entry.resetAt <= now) attempts.delete(ip);
  }
  return item.count > RATE_LIMIT;
}

function extractText(data) {
  if (typeof data.output_text === 'string' && data.output_text.trim()) return data.output_text.trim();
  const parts = [];
  for (const item of data.output || []) {
    for (const content of item.content || []) {
      if (content.type === 'output_text' && typeof content.text === 'string') parts.push(content.text);
    }
  }
  return parts.join('\n').trim();
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const apiPath = ['/api/health', '/api/nyx/status', '/api/nyx/chat'].includes(url.pathname);
  if (!apiPath) return send(res, 404, { error: 'Route introuvable.' });

  const cors = originHeaders(req, res);
  if (!cors.ok) return send(res, 403, { error: 'Origine de l’application refusée.' });
  if (req.method === 'OPTIONS') {
    res.writeHead(204, cors.headers);
    return res.end();
  }

  if (req.method === 'GET' && url.pathname === '/api/health') {
    return send(res, 200, { ok: true, service: 'Ghost Bus NYX AI API' }, cors.headers);
  }
  if (req.method === 'GET' && url.pathname === '/api/nyx/status') {
    return send(res, 200, {
      configured: Boolean(process.env.OPENAI_API_KEY && MODEL),
      provider: 'OpenAI Responses API',
      model: MODEL || null
    }, cors.headers);
  }
  if (req.method !== 'POST' || url.pathname !== '/api/nyx/chat') {
    return send(res, 405, { error: 'Méthode non autorisée.' }, cors.headers);
  }

  if (!process.env.OPENAI_API_KEY || !MODEL) {
    return send(res, 503, { error: 'Le moteur NYX attend OPENAI_API_KEY et OPENAI_MODEL dans les variables du serveur.' }, cors.headers);
  }
  if (isRateLimited(clientKey(req))) {
    return send(res, 429, { error: 'Trop de demandes. Réessaie dans quelques minutes.' }, cors.headers);
  }

  try {
    const body = await readJson(req);
    if (!Array.isArray(body.messages) || body.messages.length < 1 || body.messages.length > 12) {
      return send(res, 400, { error: 'Historique invalide.' }, cors.headers);
    }
    const messages = body.messages.map(message => {
      if (!message || !['user', 'assistant'].includes(message.role) || typeof message.content !== 'string') {
        throw Object.assign(new Error('Message invalide.'), { status: 400 });
      }
      const content = message.content.trim();
      if (!content || content.length > 4000) throw Object.assign(new Error('Longueur de message invalide.'), { status: 400 });
      return { role: message.role, content };
    });
    const total = messages.reduce((sum, message) => sum + message.content.length, 0);
    if (total > 12000) return send(res, 413, { error: 'Historique trop volumineux.' }, cors.headers);

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 45000);
    let upstream;
    try {
      upstream = await fetch('https://api.openai.com/v1/responses', {
        method: 'POST',
        headers: {
          'Authorization': 'Bearer ' + process.env.OPENAI_API_KEY,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: MODEL,
          store: false,
          instructions: [
            'Tu es NYX AI, l’assistante de GHOST BUS NYX AI.',
            'Réponds naturellement en français lorsque l’utilisateur écrit en français.',
            'Ne prétends jamais être un fournisseur de modèle externe : NYX est l’identité de l’assistante.',
            'N’invente jamais les horaires, positions, retards ou perturbations des transports en direct.',
            'Distingue clairement les fonctions disponibles, les démonstrations et les intégrations encore absentes.',
            'Si une information temps réel n’est pas reliée à une source officielle, dis-le clairement.'
          ].join(' '),
          input: messages.map(message => ({
            role: message.role,
            content: [{ type: 'input_text', text: message.content }]
          }))
        }),
        signal: controller.signal
      });
    } finally {
      clearTimeout(timeout);
    }
    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      const status = upstream.status === 429 ? 503 : 502;
      return send(res, status, {
        error: upstream.status === 429
          ? 'Le moteur IA est momentanément saturé. Réessaie plus tard.'
          : 'Le moteur NYX n’a pas pu traiter la demande.'
      }, cors.headers);
    }
    const text = extractText(data);
    if (!text) return send(res, 502, { error: 'Réponse IA vide ou inexploitable.' }, cors.headers);
    return send(res, 200, { text, model: MODEL, provider: 'NYX AI' }, cors.headers);
  } catch (error) {
    const status = error.status || (error.name === 'AbortError' ? 504 : 500);
    return send(res, status, {
      error: status === 504 ? 'Le moteur NYX a dépassé le délai autorisé.' : (status < 500 ? error.message : 'Erreur interne du serveur NYX.')
    }, cors.headers);
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log('Ghost Bus NYX AI API listening on port ' + PORT);
});
