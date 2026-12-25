import http from 'node:http';

const PORT = Number(process.env.PORT || 3000);
const OPENAI_API_KEY = process.env.OPENAI_API_KEY || '';
const OPENAI_MODEL = process.env.OPENAI_MODEL || '';
const SUPABASE_URL = (process.env.SUPABASE_URL || '').replace(/\/$/, '');
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || '';
const allowedOrigins = new Set(
  (process.env.APP_ORIGINS || 'https://localhost,capacitor://localhost')
    .split(',').map(value => value.trim()).filter(Boolean)
);
const rateLimits = new Map();
const MAX_BODY = 32 * 1024;

function send(res, status, body, extra = {}) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    ...extra
  });
  res.end(JSON.stringify(body));
}

function cors(req, res) {
  const origin = req.headers.origin;
  if (!origin) return true;
  if (!allowedOrigins.has(origin)) return false;
  res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Vary', 'Origin');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
  res.setHeader('Access-Control-Max-Age', '600');
  return true;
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

async function authenticate(req) {
  const header = req.headers.authorization || '';
  const match = /^Bearer\s+([A-Za-z0-9._~-]{20,8192})$/.exec(header);
  if (!match) return null;
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) throw new Error('Authentification Supabase non configurée.');
  const response = await fetch(SUPABASE_URL + '/auth/v1/user', {
    headers: { apikey: SUPABASE_ANON_KEY, Authorization: 'Bearer ' + match[1] },
    signal: AbortSignal.timeout(8000)
  });
  if (!response.ok) return null;
  const user = await response.json().catch(() => null);
  return user && typeof user.id === 'string' ? { id: user.id, token: match[1] } : null;
}

function allowRequest(key) {
  const now = Date.now();
  const entry = rateLimits.get(key) || { count: 0, reset: now + 60_000 };
  if (entry.reset <= now) { entry.count = 0; entry.reset = now + 60_000; }
  entry.count += 1;
  rateLimits.set(key, entry);
  if (rateLimits.size > 5000) {
    for (const [id, value] of rateLimits) if (value.reset <= now) rateLimits.delete(id);
  }
  return entry.count <= 20;
}

function extractText(payload) {
  if (typeof payload.output_text === 'string' && payload.output_text.trim()) return payload.output_text.trim();
  const parts = [];
  for (const item of payload.output || []) {
    for (const content of item.content || []) {
      if ((content.type === 'output_text' || content.type === 'text') && content.text) parts.push(content.text);
    }
  }
  return parts.join('\n').trim();
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', 'http://localhost');
  if (!cors(req, res)) return send(res, 403, { error: 'Origine de l’application refusée.' });
  if (req.method === 'OPTIONS') return send(res, 204, {});
  if (req.method === 'GET' && url.pathname === '/healthz') {
    return send(res, 200, { ok: true, service: 'NYX CENTRAL BRAIN', version: '1.0.0' });
  }
  if (req.method === 'GET' && url.pathname === '/api/nyx/status') {
    let user;
    try { user = await authenticate(req); }
    catch (error) { return send(res, 503, { error: error.message }); }
    if (!user) return send(res, 401, { error: 'Session NYX invalide ou expirée.' });
    return send(res, 200, {
      status: 'READY',
      authenticated: true,
      configured: Boolean(OPENAI_API_KEY && OPENAI_MODEL),
      engines: OPENAI_API_KEY && OPENAI_MODEL ? ['openai-responses'] : [],
      model: OPENAI_MODEL || null
    });
  }
  if (req.method !== 'POST' || url.pathname !== '/api/nyx/chat') {
    return send(res, 404, { error: 'Route introuvable.' });
  }

  let user;
  try { user = await authenticate(req); }
  catch (error) { return send(res, 503, { error: error.message }); }
  if (!user) return send(res, 401, { error: 'Session NYX invalide ou expirée.' });
  if (!allowRequest(user.id)) return send(res, 429, { error: 'Limite temporaire atteinte. Réessaie dans une minute.' });
  if (!OPENAI_API_KEY || !OPENAI_MODEL) {
    return send(res, 503, { error: 'Le cerveau NYX attend la configuration de ses secrets côté serveur.' });
  }

  let body;
  try { body = await readJson(req); }
  catch (error) { return send(res, error.status || 400, { error: error.message }); }
  const messages = Array.isArray(body.messages) ? body.messages.slice(-12) : [];
  const input = messages
    .filter(item => item && ['user', 'assistant'].includes(item.role) && typeof item.content === 'string')
    .map(item => ({ role: item.role, content: item.content.slice(0, 4000) }));
  if (!input.length || input[input.length - 1].role !== 'user') {
    return send(res, 400, { error: 'Un message utilisateur est nécessaire.' });
  }

  try {
    const upstream = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + OPENAI_API_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: OPENAI_MODEL,
        instructions: "Tu es NYX, le cerveau IA de Ghost Bus NYX AI. Réponds en français par défaut, clairement et avec bienveillance. Distingue les faits vérifiés des hypothèses. N'invente jamais d'horaires, de positions GPS, de perturbations, de sources ou de connexions opérateur. Si les flux officiels ne sont pas connectés, dis-le explicitement. Respecte la vie privée.",
        input,
        max_output_tokens: 900,
        store: false
      }),
      signal: AbortSignal.timeout(30_000)
    });
    const payload = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      console.error('OpenAI Responses API error:', upstream.status);
      return send(res, 502, { error: 'Le moteur IA NYX est momentanément indisponible.' });
    }
    const answer = extractText(payload);
    if (!answer) return send(res, 502, { error: 'NYX n’a pas renvoyé de réponse exploitable.' });
    return send(res, 200, { status: 'CONNECTED', text: answer, model: OPENAI_MODEL, engine: 'openai-responses' });
  } catch (error) {
    console.error('NYX upstream request failed:', error.name || 'Error');
    return send(res, 502, { error: 'Impossible de joindre le moteur IA NYX pour le moment.' });
  }
});

server.listen(PORT, '0.0.0.0', () => console.log('NYX CENTRAL BRAIN listening on port ' + PORT));
