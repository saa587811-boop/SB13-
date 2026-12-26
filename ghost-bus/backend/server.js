'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { generate, configuredEngines, getEngineHealth } = require('./nyx-engine-manager');
const { createGuestToken, verifyBearerToken } = require('./auth');

const PORT = Number(process.env.PORT) || 10000;
const MAX_BODY = 24 * 1024;
const WINDOW_MS = 5 * 60 * 1000;
const configuredRateLimit = Number.parseInt(process.env.NYX_RATE_LIMIT || '20', 10);
const RATE_LIMIT = Number.isFinite(configuredRateLimit) && configuredRateLimit > 0
  ? Math.min(configuredRateLimit, 1000)
  : 20;
const attempts = new Map();

const WEB_ROOT = path.resolve(__dirname, '../www');
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2'
};

function serveStatic(req, res, pathname) {
  if (!['GET', 'HEAD'].includes(req.method) || pathname.startsWith('/api/')) return false;

  let decodedPath;
  try {
    decodedPath = decodeURIComponent(pathname);
  } catch {
    return false;
  }
  if (decodedPath.includes('\0')) return false;
  const relativePath = decodedPath === '/' ? 'index.html' : decodedPath.replace(/^\/+/, '');
  const filePath = path.resolve(WEB_ROOT, relativePath);
  if (filePath !== WEB_ROOT && !filePath.startsWith(WEB_ROOT + path.sep)) return false;

  let stat;
  try {
    stat = fs.statSync(filePath);
  } catch {
    return false;
  }
  if (!stat.isFile()) return false;

  const extension = path.extname(filePath).toLowerCase();
  const headers = {
    'Content-Type': MIME_TYPES[extension] || 'application/octet-stream',
    'Content-Length': stat.size,
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(self), microphone=(self), geolocation=(self)',
    'Cache-Control': extension === '.html' ? 'no-cache' : 'public, max-age=3600'
  };
  res.writeHead(200, headers);
  if (req.method === 'HEAD') {
    res.end();
    return true;
  }
  const stream = fs.createReadStream(filePath);
  stream.on('error', () => {
    if (!res.headersSent) res.writeHead(500);
    res.end();
  });
  stream.pipe(res);
  return true;
}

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

function authenticate(req) {
  return verifyBearerToken(req.headers.authorization);
}

function validateMessages(body) {
  if (!Array.isArray(body.messages) || body.messages.length < 1 || body.messages.length > 12) {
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

  if (serveStatic(req, res, url.pathname)) return;

  const routes = ['/api/health', '/api/nyx/session', '/api/nyx/status', '/api/nyx/chat'];
  if (!routes.includes(url.pathname)) return send(res, 404, { error: 'Route introuvable.' });

  const cors = originHeaders(req);
  if (!cors.ok) return send(res, 403, { error: 'Origine de l’application refusée.' });
  if (req.method === 'OPTIONS') {
    res.writeHead(204, cors.headers);
    return res.end();
  }

  if (req.method === 'GET' && url.pathname === '/api/health') {
    return send(res, 200, { ok: true, service: 'Ghost Bus NYX AI API' }, cors.headers);
  }
  if (req.method === 'POST' && url.pathname === '/api/nyx/session') {
    if (isRateLimited(clientKey(req, 'guest-session'))) {
      return send(res, 429, { error: 'Trop de demandes de connexion. Réessaie dans quelques minutes.' }, cors.headers);
    }
    try {
      return send(res, 200, { ...createGuestToken(), mode: 'guest' }, cors.headers);
    } catch (error) {
      return send(res, error.status || 503, { error: error.message }, cors.headers);
    }
  }
  if (req.method === 'GET' && url.pathname === '/api/nyx/status') {
    try {
      authenticate(req);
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
  if (req.method !== 'POST' || url.pathname !== '/api/nyx/chat') {
    return send(res, 405, { error: 'Méthode non autorisée.' }, cors.headers);
  }

  let identity;
  try {
    identity = authenticate(req);
  } catch (error) {
    return send(res, error.status || 401, { error: error.message }, cors.headers);
  }
  if (isRateLimited(clientKey(req, identity.sub))) {
    return send(res, 429, { error: 'Trop de demandes. Réessaie dans quelques minutes.' }, cors.headers);
  }

  try {
    const body = await readJson(req);
    const messages = validateMessages(body);
    const result = await generate(messages);
    return send(res, 200, {
      text: result.text,
      provider: 'NYX AI',
      engine: result.engine,
      model: result.model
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
