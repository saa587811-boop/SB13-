// SB13 — comptes, profils, amis et publications persistants (Node.js 18+)
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { OAuth2Client } = require('google-auth-library');
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const PORT = Number(process.env.PORT) || 3000;
const ROOT = __dirname;
const DATA_DIR = path.join(ROOT, '.ghostgram-storage');
const DATA_FILE = path.join(DATA_DIR, 'ghostgram-data.json');
const MAX_BODY = 20 * 1024;
const MAX_MEDIA = 30 * 1024 * 1024;
const MEDIA_DIR = path.join(DATA_DIR, 'media');
const SESSION_MS = 7 * 24 * 60 * 60 * 1000;
const sessions = new Map();
const authAttempts = new Map();
const newsCache = new Map();
const nyxAttempts = new Map();
let db = { users: [], posts: [], requests: [], media: [], stories: [], comments: [], groups: [], groupMessages: [], voiceMessages: [], callSignals: [], albums: [] };

try {
  const saved = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  if (saved && Array.isArray(saved.users) && Array.isArray(saved.posts) && Array.isArray(saved.requests)) db = { media: [], stories: [], comments: [], groups: [], groupMessages: [], voiceMessages: [], callSignals: [], albums: [], ...saved };
} catch (error) {
  if (error.code !== 'ENOENT') console.error('Lecture des données impossible:', error.message);
}
function saveDb() {
  fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
  const temp = DATA_FILE + '.tmp';
  fs.writeFileSync(temp, JSON.stringify(db), { mode: 0o600 });
  fs.renameSync(temp, DATA_FILE);
}
function json(res, status, value, headers = {}) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers });
  res.end(JSON.stringify(value));
}
function readBody(req, limit = MAX_BODY) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk;
      if (Buffer.byteLength(body) > limit) {
        reject(Object.assign(new Error('Requête trop volumineuse.'), { status: 413 }));
        req.destroy();
      }
    });
    req.on('end', () => {
      try { resolve(body ? JSON.parse(body) : {}); }
      catch { reject(Object.assign(new Error('JSON invalide.'), { status: 400 })); }
    });
    req.on('error', reject);
  });
}
function readBinary(req, limit) {
  return new Promise((resolve, reject) => {
    const chunks = []; let size = 0;
    req.on('data', chunk => { size += chunk.length; if (size > limit) { reject(Object.assign(new Error('Fichier trop volumineux (30 Mo maximum).'), { status: 413 })); req.destroy(); return; } chunks.push(chunk); });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}
function canSeeMedia(media, viewer) {
  const post = db.posts.find(p => p.mediaId === media.id);
  const story = db.stories.find(x => x.mediaId === media.id && x.expiresAt > Date.now());
  const voice = db.voiceMessages.some(x => x.mediaId === media.id && viewer && (x.from === viewer.id || x.to === viewer.id));
  const owner = db.users.find(u => u.id === media.ownerId);
  return !!owner && (!owner.private || (viewer && (viewer.id === media.ownerId || isFriend(viewer.id, media.ownerId)))) && (!!post || !!story || !!voice || media.ownerId === (viewer && viewer.id));
}
function clean(value, max) { return typeof value === 'string' ? value.trim().slice(0, max) : ''; }
function publicUser(user) {
  return { username: user.username, bio: user.bio, avatar: user.avatar, private: user.private, createdAt: user.createdAt };
}
function isFriend(a, b) {
  return db.users.some(u => u.id === a && u.friends.includes(b));
}
function distanceKm(lat1, lon1, lat2, lon2) {
  const toRad = value => value * Math.PI / 180;
  const dLat = toRad(lat2 - lat1), dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
function getSession(req) {
  const cookies = Object.fromEntries((req.headers.cookie || '').split(';').map(v => v.trim().split('=').map(decodeURIComponent)).filter(v => v.length === 2));
  const sid = cookies.sb13_session;
  const session = sid && sessions.get(sid);
  if (!session || session.expires < Date.now()) {
    if (sid) sessions.delete(sid);
    return null;
  }
  session.expires = Date.now() + SESSION_MS;
  return db.users.find(u => u.id === session.userId) || null;
}
function sessionCookie(sid, maxAge) {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  return 'sb13_session=' + encodeURIComponent(sid) + '; HttpOnly; SameSite=Lax; Path=/; Max-Age=' + maxAge + secure;
}
function issueSession(user, res) {
  const sid = crypto.randomBytes(32).toString('hex');
  sessions.set(sid, { userId: user.id, expires: Date.now() + SESSION_MS });
  res.setHeader('Set-Cookie', sessionCookie(sid, SESSION_MS / 1000));
}
function passwordHash(password, salt) {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}
function limited(ip) {
  const entry = authAttempts.get(ip) || { count: 0, reset: Date.now() + 15 * 60 * 1000 };
  if (entry.reset < Date.now()) { entry.count = 0; entry.reset = Date.now() + 15 * 60 * 1000; }
  entry.count++;
  authAttempts.set(ip, entry);
  return entry.count > 12;
}

function nyxSigningSecret() {
  return process.env.NYX_SESSION_SECRET || process.env.OPENAI_API_KEY || '';
}
function signNyxPayload(encoded) {
  return crypto.createHmac('sha256', nyxSigningSecret()).update(encoded).digest('base64url');
}
function verifyNyxSession(req) {
  const secret = nyxSigningSecret();
  const header = req.headers.authorization || '';
  const match = /^Bearer ([A-Za-z0-9_-]+)\\.([A-Za-z0-9_-]+)$/.exec(header);
  if (!secret || !match) return false;
  const expected = Buffer.from(signNyxPayload(match[1]));
  const supplied = Buffer.from(match[2]);
  if (expected.length !== supplied.length || !crypto.timingSafeEqual(expected, supplied)) return false;
  try {
    const payload = JSON.parse(Buffer.from(match[1], 'base64url').toString('utf8'));
    return typeof payload.exp === 'number' && payload.exp > Math.floor(Date.now() / 1000);
  } catch { return false; }
}

const server = http.createServer(async (req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Content-Security-Policy', "default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline' https://accounts.google.com; frame-src https://accounts.google.com; img-src 'self' data: https://api.qrserver.com https://*.googleusercontent.com; connect-src 'self' https://accounts.google.com https://commons.wikimedia.org; media-src 'self' https://upload.wikimedia.org blob:; base-uri 'self'; frame-ancestors 'none'; form-action 'self'");
  res.setHeader('Cache-Control', 'no-store');
  const url = new URL(req.url, 'http://localhost');

  const nyxApiPath = ['/api/nyx/session', '/api/nyx/chat', '/api/nyx/status'].includes(url.pathname);
  const nyxAllowedOrigins = new Set([
    'https://sb13-app.onrender.com',
    'capacitor://localhost',
    'http://localhost',
    'https://localhost'
  ]);
  if (process.env.NYX_APP_ORIGIN) nyxAllowedOrigins.add(process.env.NYX_APP_ORIGIN);
  for (const origin of (process.env.NYX_ALLOWED_ORIGINS || '').split(',').map(x => x.trim()).filter(Boolean)) nyxAllowedOrigins.add(origin);
  const requestOrigin = req.headers.origin;
  const nyxOriginAllowed = typeof requestOrigin === 'string' && (nyxAllowedOrigins.has(requestOrigin) || requestOrigin === 'https://' + req.headers.host || requestOrigin === 'http://' + req.headers.host);
  if (nyxApiPath && nyxOriginAllowed) {
    res.setHeader('Access-Control-Allow-Origin', requestOrigin);
    res.setHeader('Vary', 'Origin');
  }
  if (req.method === 'OPTIONS' && nyxApiPath) {
    if (!nyxOriginAllowed) return json(res, 403, { error: 'Origine de l’application refusée.' });
    res.writeHead(204, { 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type, Authorization', 'Access-Control-Max-Age': '600' });
    return res.end();
  }
  if (nyxApiPath && requestOrigin && !nyxOriginAllowed) {
    return json(res, 403, { error: 'Origine de l’application refusée.' });
  }

  const me = getSession(req);
  // Reject cross-site state-changing requests to reduce CSRF risk.
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method) && !['/api/nyx/chat', '/api/nyx/session'].includes(url.pathname)) {
    const origin = req.headers.origin;
    const fetchSite = req.headers['sec-fetch-site'];
    if (fetchSite === 'cross-site') return json(res, 403, { error: 'Requête externe refusée.' });
    if (!origin) return json(res, 403, { error: 'Origine de requête manquante.' });
    try {
      if (new URL(origin).host !== req.headers.host) return json(res, 403, { error: 'Origine de requête refusée.' });
    } catch {
      return json(res, 403, { error: 'Origine de requête invalide.' });
    }
  }
  try {

    if (req.method === 'POST' && url.pathname === '/api/nyx/session') {
      if (!nyxSigningSecret()) return json(res, 503, { error: 'Le serveur NYX doit être configuré avant de créer une session.' });
      const ip = req.socket.remoteAddress || 'unknown';
      if (limited('nyx-session:' + ip)) return json(res, 429, { error: 'Trop de créations de session. Réessaie dans 15 minutes.' });
      const expiresAt = Math.floor(Date.now() / 1000) + 60 * 60;
      const encoded = Buffer.from(JSON.stringify({ sub: crypto.randomBytes(16).toString('hex'), exp: expiresAt })).toString('base64url');
      return json(res, 200, { token: encoded + '.' + signNyxPayload(encoded), expiresAt });
    }

    if (['/api/nyx/status', '/api/nyx/chat'].includes(url.pathname) && !verifyNyxSession(req)) {
      return json(res, 401, { error: 'Session NYX absente ou expirée. Reconnecte-toi.' });
    }

    if (req.method === 'GET' && url.pathname === '/api/health') return json(res, 200, { ok: true, service: 'Ghost Bus NYX AI' });

    if (req.method === 'GET' && url.pathname === '/api/nyx/status') {
      return json(res, 200, {
        configured: Boolean(process.env.OPENAI_API_KEY && process.env.OPENAI_MODEL),
        provider: 'OpenAI Responses API',
        model: process.env.OPENAI_MODEL || null,
        engines: process.env.OPENAI_MODEL ? [process.env.OPENAI_MODEL] : []
      });
    }

    if (req.method === 'POST' && url.pathname === '/api/nyx/chat') {
      if (!process.env.OPENAI_API_KEY || !process.env.OPENAI_MODEL) {
        return json(res, 503, { error: 'Le moteur NYX attend OPENAI_API_KEY et OPENAI_MODEL dans les secrets du serveur.' });
      }
      const forwarded = req.headers['x-forwarded-for'];
      const ips = typeof forwarded === 'string' ? forwarded.split(',').map(x => x.trim()).filter(Boolean) : [];
      const ip = ips[ips.length - 1] || req.socket.remoteAddress || 'unknown';
      const now = Date.now();
      for (const [key, value] of nyxAttempts) if (value.reset <= now) nyxAttempts.delete(key);
      if (nyxAttempts.size > 4000) nyxAttempts.delete(nyxAttempts.keys().next().value);
      let attempt = nyxAttempts.get(ip);
      if (!attempt || attempt.reset <= now) attempt = { count: 0, reset: now + 5 * 60 * 1000 };
      attempt.count += 1;
      nyxAttempts.set(ip, attempt);
      if (attempt.count > 20) return json(res, 429, { error: 'Trop de messages en peu de temps. Réessaie dans quelques minutes.' });

      const data = await readBody(req, 256 * 1024);
      const raw = Array.isArray(data.messages) ? data.messages : [{ role: 'user', content: data.message }];
      if (!raw.length || raw.length > 12) return json(res, 400, { error: 'La conversation doit contenir entre 1 et 12 messages.' });
      const messages = [];
      let totalChars = 0;
      for (const item of raw) {
        if (!item || !['user', 'assistant'].includes(item.role) || typeof item.content !== 'string') {
          return json(res, 400, { error: 'Format de conversation invalide.' });
        }
        const content = item.content.trim();
        if (!content || content.length > 4000) return json(res, 400, { error: 'Chaque message doit contenir entre 1 et 4 000 caractères.' });
        totalChars += content.length;
        messages.push({ role: item.role, content });
      }
      if (totalChars > 12000 || messages[messages.length - 1].role !== 'user') {
        return json(res, 400, { error: 'Conversation trop longue ou dernier message utilisateur manquant.' });
      }
      const rawState = Array.isArray(data.reasoning_state) ? data.reasoning_state : [];
      if (rawState.length > 60) return json(res, 413, { error: 'Le contexte de raisonnement est trop long. Réinitialise la conversation NYX.' });
      const reasoningState = [];
      let reasoningStateBytes = 0;
      for (const item of rawState) {
        if (!item || typeof item !== 'object' || Array.isArray(item)) return json(res, 400, { error: 'État de raisonnement invalide.' });
        let safeItem;
        if (item.type === 'reasoning' && typeof item.encrypted_content === 'string' && item.encrypted_content.length <= 100000) {
          safeItem = { type: 'reasoning', encrypted_content: item.encrypted_content };
          if (typeof item.id === 'string') safeItem.id = item.id;
          if (typeof item.status === 'string') safeItem.status = item.status;
          if (Array.isArray(item.summary)) safeItem.summary = item.summary.filter(x => x && x.type === 'summary_text' && typeof x.text === 'string').map(x => ({ type: 'summary_text', text: x.text.slice(0, 4000) }));
        } else if (item.type === 'message' && item.role === 'assistant' && Array.isArray(item.content)) {
          const content = item.content.filter(x => x && x.type === 'output_text' && typeof x.text === 'string').map(x => ({ type: 'output_text', text: x.text.slice(0, 12000) }));
          if (!content.length) return json(res, 400, { error: 'Message précédent invalide dans le contexte NYX.' });
          safeItem = { type: 'message', role: 'assistant', content };
          if (typeof item.id === 'string') safeItem.id = item.id;
          if (typeof item.status === 'string') safeItem.status = item.status;
        } else if (['user', 'assistant'].includes(item.role) && typeof item.content === 'string' && item.content.length <= 4000) {
          safeItem = { role: item.role, content: item.content };
        } else {
          return json(res, 400, { error: 'Type d’élément interdit dans le contexte de raisonnement.' });
        }
        reasoningStateBytes += Buffer.byteLength(JSON.stringify(safeItem));
        if (reasoningStateBytes > 220 * 1024) return json(res, 413, { error: 'Le contexte de raisonnement dépasse la limite autorisée.' });
        reasoningState.push(safeItem);
      }
      const instructions = "Tu es NYX, l'assistante intelligente de Ghost Bus NYX AI. Réponds naturellement en français, clairement et avec bienveillance. Pour les transports, distingue les informations générales des données réellement en direct. N'invente jamais une position GPS, un horaire, un retard, une perturbation, une source ou une connexion opérateur. Si les flux officiels ne sont pas connectés ou si une donnée manque, dis-le clairement. Respecte la vie privée et ne recommande aucune surveillance clandestine.";
      let upstream;
      try {
        upstream = await fetch('https://api.openai.com/v1/responses', {
          method: 'POST',
          headers: { 'Authorization': 'Bearer ' + process.env.OPENAI_API_KEY, 'Content-Type': 'application/json' },
          body: JSON.stringify({ model: process.env.OPENAI_MODEL, instructions, input: [...reasoningState, ...messages], reasoning: { context: ['auto', 'current_turn', 'all_turns'].includes(process.env.OPENAI_REASONING_CONTEXT) ? process.env.OPENAI_REASONING_CONTEXT : 'auto' }, max_output_tokens: 900, store: false }),
          signal: AbortSignal.timeout(45000)
        });
      } catch {
        return json(res, 502, { error: 'Le moteur OpenAI est momentanément inaccessible. Réessaie dans un instant.' });
      }
      const payload = await upstream.json().catch(() => ({}));
      if (!upstream.ok) {
        console.error('NYX OpenAI request failed:', upstream.status, payload.error?.type || 'upstream_error');
        return json(res, 502, { error: 'Le moteur NYX a rencontré une erreur de service (' + upstream.status + '). Vérifie la configuration du modèle.' });
      }
      const answer = (payload.output || []).flatMap(item => item.content || [])
        .filter(item => item.type === 'output_text' && typeof item.text === 'string')
        .map(item => item.text).join('\\n').trim();
      if (!answer) return json(res, 502, { error: 'Le moteur NYX n’a pas renvoyé de réponse exploitable.' });
      const nextState = [...reasoningState, ...messages, ...(Array.isArray(payload.output) ? payload.output : [])];
      const nextStateBytes = Buffer.byteLength(JSON.stringify(nextState));
      const resetRequired = nextState.length > 60 || nextStateBytes > 220 * 1024;
      return json(res, 200, {
        status: 'CONNECTED', text: answer, model: process.env.OPENAI_MODEL,
        reasoning_state: resetRequired ? [] : nextState,
        reasoning_reset_required: resetRequired,
        reasoning_context: payload.reasoning && payload.reasoning.context || null,
        reasoning_item_removals: Array.isArray(payload.input_transformations) ? payload.input_transformations : []
      });
    }


    if (req.method === 'GET' && url.pathname === '/api/auth/google/config') {
      return json(res, 200, { enabled: !!process.env.GOOGLE_CLIENT_ID, clientId: process.env.GOOGLE_CLIENT_ID || '' });
    }
    if (req.method === 'POST' && url.pathname === '/api/auth/google') {
      const host = req.headers.host;
      const origin = req.headers.origin;
      if (!origin || new URL(origin).host !== host) return json(res, 403, { error: 'Origine de connexion refusée.' });
      if (!process.env.GOOGLE_CLIENT_ID) return json(res, 503, { error: 'La connexion Google n’est pas encore configurée.' });
      const ip = req.socket.remoteAddress || 'unknown';
      if (limited(ip)) return json(res, 429, { error: 'Trop de tentatives. Réessaie dans 15 minutes.' });
      const data = await readBody(req);
      if (typeof data.credential !== 'string' || data.credential.length > 10000) return json(res, 400, { error: 'Jeton Google manquant ou invalide.' });
      const ticket = await googleClient.verifyIdToken({ idToken: data.credential, audience: process.env.GOOGLE_CLIENT_ID });
      const profile = ticket.getPayload();
      if (!profile || !profile.sub || !profile.email || profile.email_verified !== true) return json(res, 401, { error: 'Le compte Google n’a pas pu être vérifié.' });
      let user = db.users.find(u => u.googleSub === profile.sub);
      if (!user) {
        const base = clean((profile.name || profile.email.split('@')[0]).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9_]/g, '_'), 18).replace(/^_+|_+$/g, '') || 'GoogleUser';
        let username = base.slice(0, 24);
        while (db.users.some(u => u.username.toLowerCase() === username.toLowerCase())) {
          username = (base.slice(0, 15) + '_' + crypto.randomBytes(3).toString('hex')).slice(0, 24);
        }
        user = { id: crypto.randomUUID(), username, googleSub: profile.sub, email: profile.email, salt: null, passwordHash: null, bio: 'Nouveau membre SB13', avatar: '👤', private: false, friends: [], createdAt: new Date().toISOString() };
        db.users.push(user); saveDb();
      }
      issueSession(user, res);
      return json(res, 200, { user: publicUser(user) });
    }
    if (req.method === 'POST' && (url.pathname === '/api/auth/register' || url.pathname === '/api/auth/login')) {
      const ip = req.socket.remoteAddress || 'unknown';
      if (limited(ip)) return json(res, 429, { error: 'Trop de tentatives. Réessaie dans 15 minutes.' });
      const data = await readBody(req);
      const username = clean(data.username, 24);
      const password = typeof data.password === 'string' ? data.password : '';
      if (!/^[a-zA-Z0-9_]{3,24}$/.test(username)) return json(res, 400, { error: 'Le pseudo doit contenir 3 à 24 lettres, chiffres ou _.' });
      if (password.length < 10 || password.length > 200) return json(res, 400, { error: 'Le mot de passe doit contenir au moins 10 caractères.' });
      let user = db.users.find(u => u.username.toLowerCase() === username.toLowerCase());
      if (url.pathname.endsWith('/register')) {
        if (user) return json(res, 409, { error: 'Ce pseudo est déjà utilisé.' });
        const salt = crypto.randomBytes(16).toString('hex');
        user = { id: crypto.randomUUID(), username, salt, passwordHash: passwordHash(password, salt), bio: 'Nouveau membre SB13', avatar: '👤', private: false, friends: [], createdAt: new Date().toISOString() };
        db.users.push(user); saveDb();
      } else {
        if (!user || !crypto.timingSafeEqual(Buffer.from(passwordHash(password, user.salt), 'hex'), Buffer.from(user.passwordHash, 'hex'))) {
          return json(res, 401, { error: 'Pseudo ou mot de passe incorrect.' });
        }
      }
      issueSession(user, res);
      return json(res, 200, { user: publicUser(user) });
    }
    if (req.method === 'POST' && url.pathname === '/api/auth/logout') {
      const sid = (req.headers.cookie || '').split(';').map(x => x.trim()).find(x => x.startsWith('sb13_session='));
      if (sid) sessions.delete(decodeURIComponent(sid.slice('sb13_session='.length)));
      return json(res, 200, { ok: true }, { 'Set-Cookie': sessionCookie('', 0) });
    }
    if (req.method === 'GET' && url.pathname === '/api/me') {
      if (!me) return json(res, 401, { error: 'Connecte-toi pour continuer.' });
      return json(res, 200, { user: publicUser(me), friendCount: me.friends.length, postCount: db.posts.filter(p => p.userId === me.id).length });
    }
    if (req.method === 'PUT' && url.pathname === '/api/me/profile') {
      if (!me) return json(res, 401, { error: 'Connexion obligatoire.' });
      const data = await readBody(req);
      const bio = clean(data.bio, 90);
      const avatar = clean(data.avatar, 8) || '👤';
      if (typeof data.private !== 'boolean') return json(res, 400, { error: 'Réglage de confidentialité invalide.' });
      me.bio = bio; me.avatar = avatar; me.private = data.private; saveDb();
      return json(res, 200, { user: publicUser(me) });
    }
    if (req.method === 'GET' && url.pathname.startsWith('/api/users/')) {
      const username = decodeURIComponent(url.pathname.slice('/api/users/'.length));
      const user = db.users.find(u => u.username.toLowerCase() === username.toLowerCase());
      if (!user) return json(res, 404, { error: 'Membre introuvable.' });
      const allowed = !user.private || (me && (me.id === user.id || isFriend(me.id, user.id)));
      if (!allowed) return json(res, 403, { error: 'Ce profil est privé. Envoie une demande d’ami.' });
      return json(res, 200, { user: publicUser(user), friendCount: user.friends.length, postCount: db.posts.filter(p => p.userId === user.id).length });
    }
    if (req.method === 'POST' && url.pathname === '/api/friends/request') {
      if (!me) return json(res, 401, { error: 'Connecte-toi pour ajouter un ami.' });
      const data = await readBody(req), targetName = clean(data.username, 24);
      const target = db.users.find(u => u.username.toLowerCase() === targetName.toLowerCase());
      if (!target) return json(res, 404, { error: 'Aucun membre trouvé avec ce pseudo.' });
      if (target.id === me.id) return json(res, 400, { error: 'Tu ne peux pas t’ajouter toi-même.' });
      if (isFriend(me.id, target.id)) return json(res, 409, { error: 'Vous êtes déjà amis.' });
      const exists = db.requests.some(r => r.from === me.id && r.to === target.id);
      if (exists) return json(res, 409, { error: 'Demande déjà envoyée.' });
      const reverse = db.requests.find(r => r.from === target.id && r.to === me.id);
      if (reverse) {
        db.requests = db.requests.filter(r => r !== reverse);
        me.friends.push(target.id); target.friends.push(me.id); saveDb();
        return json(res, 200, { message: 'Vous êtes maintenant amis.' });
      }
      db.requests.push({ from: me.id, to: target.id, createdAt: new Date().toISOString() }); saveDb();
      return json(res, 201, { message: 'Demande d’ami envoyée.' });
    }
    if (req.method === 'GET' && url.pathname === '/api/friends') {
      if (!me) return json(res, 401, { error: 'Connexion obligatoire.' });
      const friends = me.friends.map(id => db.users.find(u => u.id === id)).filter(Boolean).map(publicUser);
      const incoming = db.requests.filter(r => r.to === me.id).map(r => ({ username: db.users.find(u => u.id === r.from)?.username, createdAt: r.createdAt }));
      return json(res, 200, { friends, incoming });
    }
    if (req.method === 'POST' && url.pathname === '/api/friends/accept') {
      if (!me) return json(res, 401, { error: 'Connexion obligatoire.' });
      const data = await readBody(req), from = db.users.find(u => u.username.toLowerCase() === clean(data.username,24).toLowerCase());
      const request = from && db.requests.find(r => r.from === from.id && r.to === me.id);
      if (!request) return json(res, 404, { error: 'Demande introuvable.' });
      db.requests = db.requests.filter(r => r !== request);
      if (!me.friends.includes(from.id)) me.friends.push(from.id);
      if (!from.friends.includes(me.id)) from.friends.push(me.id);
      saveDb(); return json(res, 200, { message: 'Demande acceptée.' });
    }


    // SB13 V4: actualités publiques via des flux RSS Google Actualités prédéfinis.
    if (req.method === 'GET' && url.pathname === '/api/v4/news') {
      const categories = {
        world: 'https://news.google.com/rss/headlines/section/topic/WORLD?hl=fr&gl=FR&ceid=FR:fr',
        france: 'https://news.google.com/rss/headlines/section/topic/NATION?hl=fr&gl=FR&ceid=FR:fr',
        sports: 'https://news.google.com/rss/headlines/section/topic/SPORTS?hl=fr&gl=FR&ceid=FR:fr',
        tech: 'https://news.google.com/rss/headlines/section/topic/TECHNOLOGY?hl=fr&gl=FR&ceid=FR:fr',
        culture: 'https://news.google.com/rss/headlines/section/topic/ENTERTAINMENT?hl=fr&gl=FR&ceid=FR:fr',
        events: 'https://news.google.com/rss/search?q=%C3%A9v%C3%A9nements&hl=fr&gl=FR&ceid=FR:fr'
      };
      const category = clean(url.searchParams.get('category'), 16) || 'world';
      const feedUrl = categories[category];
      if (!feedUrl) return json(res, 400, { error: 'Rubrique inconnue.' });
      const cacheKey = category;
      const cached = newsCache.get(cacheKey);
      if (cached && cached.expiresAt > Date.now()) return json(res, 200, { category, items: cached.items, cached: true });
      const response = await fetch(feedUrl, { headers: { 'User-Agent': 'SB13/4.0 news-reader' }, signal: AbortSignal.timeout(8000) });
      if (!response.ok) return json(res, 502, { error: 'Le service d’actualités est temporairement indisponible.' });
      const xml = await response.text();
      const decodeXml = value => value.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))).replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));
      const rawTag = (block, name) => { const match = block.match(new RegExp('<' + name + '(?:\\s[^>]*)?>([\\s\\S]*?)<\\/' + name + '>','i')); return match ? decodeXml(match[1]) : ''; };
      const tag = (block, name) => rawTag(block, name).replace(/<[^>]*>/g, '').trim();
      const safeMediaUrl = value => {
        const candidate = decodeXml(String(value || '').trim()).replace(/^["']|["']$/g, '');
        return /^https:\/\//i.test(candidate) ? candidate : '';
      };
      const attribute = (block, tagName, attributeName) => {
        const match = block.match(new RegExp(`<${tagName}\\b[^>]*\\b${attributeName}=["']([^"']+)["']`, 'i'));
        return match ? safeMediaUrl(match[1]) : '';
      };
      const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/gi)].slice(0, 20).map(match => {
        const block = match[1], link = tag(block, 'link');
        const description = rawTag(block, 'description');
        const encoded = rawTag(block, 'content:encoded');
        const html = description + ' ' + encoded;
        const imageTag = html.match(/<img\b[^>]*\bsrc=["']([^"']+)["']/i);
        const image = attribute(block, 'media:thumbnail', 'url') ||
          attribute(block, 'media:content', 'url') ||
          (imageTag ? safeMediaUrl(imageTag[1]) : '');
        const videoEnclosure = block.match(/<enclosure\b[^>]*\burl=["']([^"']+)["'][^>]*\btype=["']video\/(?:mp4|webm)["']/i);
        const videoContent = block.match(/<media:content\b(?=[^>]*\bmedium=["']video["'])[^>]*\burl=["']([^"']+)["']/i);
        const video = videoEnclosure ? safeMediaUrl(videoEnclosure[1]) : (videoContent ? safeMediaUrl(videoContent[1]) : '');
        return {
          title: tag(block, 'title'),
          link: /^https:\/\//i.test(link) ? link : '',
          source: tag(block, 'source') || 'Google Actualités',
          publishedAt: tag(block, 'pubDate'),
          image,
          video
        };
      }).filter(item => item.title && item.link);
      newsCache.set(cacheKey, { items, expiresAt: Date.now() + 5 * 60 * 1000 });
      return json(res, 200, { category, items, cached: false });
    }
    if (req.method === 'GET' && url.pathname === '/api/v4/search') {
      const query = clean(url.searchParams.get('q'), 80).toLowerCase();
      if (query.length < 2) return json(res, 400, { error: 'Saisis au moins deux caractères.' });
      const users = db.users.filter(user => {
        const visible = !user.private || (me && (me.id === user.id || isFriend(me.id, user.id)));
        return visible && (user.username.toLowerCase().includes(query) || (user.bio || '').toLowerCase().includes(query));
      }).slice(0, 10).map(user => ({ type: 'member', username: user.username, bio: user.bio || '' }));
      const posts = db.posts.filter(post => {
        const owner = db.users.find(user => user.id === post.userId);
        return owner && (!owner.private || (me && (me.id === owner.id || isFriend(me.id, owner.id)))) && (post.content || '').toLowerCase().includes(query);
      }).slice(0, 10).map(post => ({ type: 'post', author: post.author, content: post.content, createdAt: post.createdAt }));
      return json(res, 200, { users, posts });
    }
    if (req.method === 'GET' && url.pathname === '/api/v4/notifications') {
      if (!me) return json(res, 401, { error: 'Connexion obligatoire.' });
      const incoming = db.requests.filter(request => request.to === me.id).map(request => ({ type: 'friend', text: (db.users.find(user => user.id === request.from)?.username || 'Un membre') + ' souhaite devenir ton ami.', createdAt: request.createdAt }));
      const comments = db.comments.filter(comment => {
        const post = db.posts.find(item => item.id === comment.postId);
        return post && post.userId === me.id && comment.userId !== me.id;
      }).slice(-20).reverse().map(comment => ({ type: 'comment', text: comment.author + ' a commenté ta publication : ' + comment.content, createdAt: comment.createdAt }));
      return json(res, 200, { notifications: [...incoming, ...comments].sort((a,b) => new Date(b.createdAt)-new Date(a.createdAt)).slice(0,30) });
    }

    // SB13 V3 APIs

    if (req.method === 'GET' && url.pathname === '/api/v3/communities') {
      if (!me) return json(res,401,{error:'Connexion obligatoire.'});
      return json(res,200,{communities:db.groups.map(g=>({id:g.id,name:g.name,description:g.description,members:g.members.length,joined:g.members.includes(me.id)}))});
    }
    if (req.method === 'POST' && url.pathname.match(/^\/api\/v3\/groups\/[^/]+\/join$/)) {
      if (!me) return json(res,401,{error:'Connexion obligatoire.'});
      const id=url.pathname.split('/')[4],g=db.groups.find(x=>x.id===id);
      if(!g)return json(res,404,{error:'Communauté introuvable.'});
      if(!g.members.includes(me.id))g.members.push(me.id);
      saveDb();return json(res,200,{message:'Tu as rejoint la communauté.'});
    }

    if (req.method === 'POST' && url.pathname === '/api/v3/groups') {
      if (!me) return json(res,401,{error:'Connexion obligatoire.'});
      const d=await readBody(req), name=clean(d.name,48), description=clean(d.description,240);
      if(name.length<2)return json(res,400,{error:'Nom de groupe trop court.'});
      const g={id:crypto.randomUUID(),name,description,ownerId:me.id,members:[me.id],createdAt:new Date().toISOString()};
      db.groups.push(g);saveDb();return json(res,201,{group:{id:g.id,name:g.name,description:g.description,members:1}});
    }
    if (req.method === 'GET' && url.pathname === '/api/v3/groups') {
      if(!me)return json(res,401,{error:'Connexion obligatoire.'});
      return json(res,200,{groups:db.groups.filter(g=>g.members.includes(me.id)).map(g=>({id:g.id,name:g.name,description:g.description,members:g.members.length}))});
    }
    if (req.method === 'GET' && url.pathname.match(/^\/api\/v3\/groups\/[^/]+\/messages$/)) {
      if(!me)return json(res,401,{error:'Connexion obligatoire.'});
      const id=url.pathname.split('/')[4],g=db.groups.find(x=>x.id===id&&x.members.includes(me.id));
      if(!g)return json(res,404,{error:'Groupe introuvable ou accès refusé.'});
      return json(res,200,{messages:db.groupMessages.filter(m=>m.groupId===id).slice(-100)});
    }
    if (req.method === 'POST' && url.pathname.match(/^\/api\/v3\/groups\/[^/]+\/messages$/)) {
      if(!me)return json(res,401,{error:'Connexion obligatoire.'});
      const id=url.pathname.split('/')[4],g=db.groups.find(x=>x.id===id&&x.members.includes(me.id));
      if(!g)return json(res,404,{error:'Groupe introuvable ou accès refusé.'});
      const d=await readBody(req),content=clean(d.content,1000);if(!content)return json(res,400,{error:'Message vide.'});
      const m={id:crypto.randomUUID(),groupId:id,author:me.username,content,createdAt:new Date().toISOString()};
      db.groupMessages.push(m);if(db.groupMessages.length>10000)db.groupMessages=db.groupMessages.slice(-10000);saveDb();return json(res,201,{message:m});
    }
    if (req.method === 'POST' && url.pathname === '/api/v3/voice-messages') {
      if(!me)return json(res,401,{error:'Connexion obligatoire.'});
      const d=await readBody(req),peer=db.users.find(u=>u.username.toLowerCase()===clean(d.to,24).toLowerCase());
      const media=db.media.find(m=>m.id===clean(d.mediaId,64)&&m.ownerId===me.id&&m.type.startsWith('audio/'));
      if(!peer||peer.id===me.id||!isFriend(me.id,peer.id))return json(res,403,{error:'Messages vocaux réservés aux amis confirmés.'});
      if(!media)return json(res,400,{error:'Fichier vocal introuvable.'});
      const m={id:crypto.randomUUID(),from:me.id,to:peer.id,mediaId:media.id,createdAt:new Date().toISOString()};
      db.voiceMessages.push(m);saveDb();return json(res,201,{message:{id:m.id,from:me.username,mediaUrl:'/media/'+media.id,createdAt:m.createdAt}});
    }
    if (req.method === 'GET' && url.pathname === '/api/v3/voice-messages') {
      if(!me)return json(res,401,{error:'Connexion obligatoire.'});
      const peer=db.users.find(u=>u.username.toLowerCase()===clean(url.searchParams.get('with'),24).toLowerCase());
      if(!peer||(!isFriend(me.id,peer.id)&&peer.id!==me.id))return json(res,403,{error:'Conversation réservée aux amis.'});
      return json(res,200,{messages:db.voiceMessages.filter(m=>(m.from===me.id&&m.to===peer.id)||(m.from===peer.id&&m.to===me.id)).map(m=>({id:m.id,from:db.users.find(u=>u.id===m.from)?.username||'Membre',mediaUrl:'/media/'+m.mediaId,createdAt:m.createdAt}))});
    }
    if (req.method === 'POST' && url.pathname === '/api/v3/calls/signal') {
      if (!me) return json(res, 401, { error: 'Connexion obligatoire.' });
      const d = await readBody(req);
      const peer = db.users.find(u => u.username.toLowerCase() === clean(d.to, 24).toLowerCase());
      const sig = d.signal;
      if (!peer || peer.id === me.id || !isFriend(me.id, peer.id)) return json(res, 403, { error: 'Appels réservés aux amis confirmés.' });
      if (!sig || !['offer', 'answer', 'candidate', 'hangup'].includes(sig.type) || JSON.stringify(sig).length > 12000) {
        return json(res, 400, { error: 'Signal invalide.' });
      }
      if (['offer', 'answer'].includes(sig.type) && (typeof sig.sdp !== 'string' || sig.sdp.length > 10000)) {
        return json(res, 400, { error: 'Description d’appel invalide.' });
      }
      if (sig.type === 'candidate' && (!sig.candidate || typeof sig.candidate.candidate !== 'string' || sig.candidate.candidate.length > 2048)) {
        return json(res, 400, { error: 'Candidat réseau invalide.' });
      }
      const now = Date.now();
      db.callSignals = db.callSignals.filter(x => x.createdAt > now - 120000);
      if (db.callSignals.filter(x => x.from === me.id).length >= 30) return json(res, 429, { error: 'Trop de signaux d’appel. Réessaie dans un instant.' });
      if (db.callSignals.length >= 5000) db.callSignals = db.callSignals.slice(-4000);
      db.callSignals.push({ id: crypto.randomUUID(), from: me.id, to: peer.id, signal: sig, createdAt: now });
      saveDb();
      return json(res, 201, { ok: true });
    }
    if (req.method === 'GET' && url.pathname === '/api/v3/calls/signals') {
      if (!me) return json(res, 401, { error: 'Connexion obligatoire.' });
      const now = Date.now();
      db.callSignals = db.callSignals.filter(x => x.createdAt > now - 120000);
      const pending = db.callSignals.filter(x => x.to === me.id).slice(0, 50);
      const items = pending.filter(x => isFriend(me.id, x.from)).map(x => ({
        id: x.id,
        from: db.users.find(u => u.id === x.from)?.username || 'Membre',
        signal: x.signal
      }));
      const consumed = new Set(pending.map(x => x.id));
      db.callSignals = db.callSignals.filter(x => !consumed.has(x.id));
      if (pending.length) saveDb();
      return json(res, 200, { signals: items });
    }
    if (req.method === 'POST' && url.pathname === '/api/v3/albums') {
      if(!me)return json(res,401,{error:'Connexion obligatoire.'});
      const d=await readBody(req),name=clean(d.name,48),ids=Array.isArray(d.mediaIds)?[...new Set(d.mediaIds)].slice(0,100):[];
      if(name.length<2||!ids.length||ids.some(id=>!db.media.some(m=>m.id===id&&m.ownerId===me.id)))return json(res,400,{error:'Nom ou médias de l’album invalides.'});
      const a={id:crypto.randomUUID(),ownerId:me.id,name,mediaIds:ids,createdAt:new Date().toISOString()};db.albums.push(a);saveDb();return json(res,201,{album:{id:a.id,name:a.name,count:ids.length,private:true}});
    }
    if (req.method === 'GET' && url.pathname === '/api/v3/albums') {
      if(!me)return json(res,401,{error:'Connexion obligatoire.'});
      return json(res,200,{albums:db.albums.filter(a=>a.ownerId===me.id).map(a=>({id:a.id,name:a.name,count:a.mediaIds.length,private:true,media:a.mediaIds.map(id=>db.media.find(m=>m.id===id)).filter(Boolean).map(m=>({url:'/media/'+m.id,type:m.type}))}))});
    }
    if (req.method === 'GET' && url.pathname === '/api/v3/discover') {
      if (!me) return json(res, 401, { error: 'Connecte-toi pour découvrir les publications proches.' });
      const lat = Number(url.searchParams.get('lat'));
      const lon = Number(url.searchParams.get('lon'));
      if (!Number.isFinite(lat) || Math.abs(lat) > 90 || !Number.isFinite(lon) || Math.abs(lon) > 180) {
        return json(res, 400, { error: 'Position invalide.' });
      }
      const posts = db.posts.filter(post => {
        if (!Number.isFinite(post.lat) || !Number.isFinite(post.lon)) return false;
        const owner = db.users.find(user => user.id === post.userId);
        if (!owner || (owner.private && owner.id !== me.id && !isFriend(me.id, owner.id))) return false;
        return distanceKm(lat, lon, post.lat, post.lon) <= 25;
      }).map(post => ({ id: post.id, author: post.author, content: post.content, lat: post.lat, lon: post.lon }));
      return json(res, 200, { posts });
    }
    if (req.method === 'POST' && url.pathname === '/api/v3/translate') {
      const d=await readBody(req),value=clean(d.text,4000),target=clean(d.target,12),endpoint=process.env.LIBRETRANSLATE_URL;
      if(!value||!/^[a-z]{2,3}(-[A-Z]{2})?$/.test(target))return json(res,400,{error:'Texte ou langue cible invalide.'});
      if(!endpoint)return json(res,503,{error:'Traduction indisponible : configure LIBRETRANSLATE_URL sur Render.'});
      const response=await fetch(endpoint.replace(/\/$/,'')+'/translate',{method:'POST',headers:{'Content-Type':'application/json',...(process.env.LIBRETRANSLATE_API_KEY?{'Authorization':'Bearer '+process.env.LIBRETRANSLATE_API_KEY}:{})},body:JSON.stringify({q:value,source:'auto',target,format:'text',...(process.env.LIBRETRANSLATE_API_KEY?{api_key:process.env.LIBRETRANSLATE_API_KEY}:{})})});
      if(!response.ok)return json(res,502,{error:'Service de traduction temporairement indisponible.'});
      const result=await response.json();return json(res,200,{translatedText:clean(result.translatedText,5000)});
    }

    if (req.method === 'POST' && url.pathname === '/api/media') {
      if (!me) return json(res, 401, { error: 'Connecte-toi pour envoyer une photo ou vidéo.' });
      const type = String(req.headers['content-type'] || '').split(';')[0].toLowerCase();
      const extensions = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'video/mp4': '.mp4', 'video/webm': '.webm', 'audio/webm': '.webm', 'audio/ogg': '.ogg', 'audio/mp4': '.m4a' };
      if (!extensions[type]) return json(res, 415, { error: 'Format accepté : JPG, PNG, WEBP, MP4, WEBM ou audio WEBM/OGG/M4A.' });
      const buffer = await readBinary(req, MAX_MEDIA);
      if (!buffer.length) return json(res, 400, { error: 'Fichier vide.' });
      fs.mkdirSync(MEDIA_DIR, { recursive: true, mode: 0o700 });
      const id = crypto.randomUUID();
      fs.writeFileSync(path.join(MEDIA_DIR, id + extensions[type]), buffer, { flag: 'wx', mode: 0o600 });
      db.media.push({ id, ownerId: me.id, type, ext: extensions[type], size: buffer.length, createdAt: new Date().toISOString() }); saveDb();
      return json(res, 201, { media: { id, type, url: '/media/' + id } });
    }
    if (req.method === 'GET' && url.pathname.startsWith('/media/')) {
      const id = url.pathname.slice('/media/'.length), media = db.media.find(m => m.id === id);
      if (!media || !canSeeMedia(media, me)) return json(res, 404, { error: 'Média introuvable.' });
      return fs.readFile(path.join(MEDIA_DIR, media.id + media.ext), (err, data) => {
        if (err) return json(res, 404, { error: 'Fichier introuvable.' });
        res.writeHead(200, { 'Content-Type': media.type, 'Content-Length': data.length, 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' }); res.end(data);
      });
    }
    if (req.method === 'POST' && url.pathname === '/api/stories') {
      if (!me) return json(res, 401, { error: 'Connecte-toi pour publier une story.' });
      const data = await readBody(req), media = db.media.find(m => m.id === clean(data.mediaId, 64) && m.ownerId === me.id);
      if (!media) return json(res, 400, { error: 'Photo ou vidéo introuvable.' });
      const story = { id: crypto.randomUUID(), userId: me.id, author: me.username, mediaId: media.id, createdAt: Date.now(), expiresAt: Date.now() + 86400000 };
      db.stories = db.stories.filter(x => x.expiresAt > Date.now()); db.stories.unshift(story); saveDb();
      return json(res, 201, { story: { author: story.author, media: { url: '/media/' + media.id, type: media.type }, expiresAt: story.expiresAt } });
    }
    if (req.method === 'GET' && url.pathname === '/api/stories') {
      db.stories = db.stories.filter(x => x.expiresAt > Date.now());
      const stories = db.stories.filter(x => { const owner = db.users.find(u => u.id === x.userId); return owner && (!owner.private || (me && (me.id === owner.id || isFriend(me.id, owner.id)))); }).map(x => { const media = db.media.find(m => m.id === x.mediaId); return { id:x.id, author:x.author, createdAt:x.createdAt, expiresAt:x.expiresAt, media:media?{url:'/media/'+media.id,type:media.type}:null }; }).filter(x=>x.media);
      return json(res, 200, { stories });
    }
    if (req.method === 'POST' && url.pathname.startsWith('/api/posts/') && url.pathname.endsWith('/comments')) {
      if (!me) return json(res, 401, { error: 'Connecte-toi pour commenter.' });
      const postId=url.pathname.split('/')[3], post=db.posts.find(p=>p.id===postId);
      if (!post) return json(res,404,{error:'Publication introuvable.'});
      const owner=db.users.find(u=>u.id===post.userId);
      if (owner && owner.private && owner.id!==me.id && !isFriend(me.id,owner.id)) return json(res,403,{error:'Publication privée.'});
      const data=await readBody(req), content=clean(data.content,500);
      if (!content) return json(res,400,{error:'Écris un commentaire.'});
      const comment={id:crypto.randomUUID(),postId,userId:me.id,author:me.username,content,createdAt:new Date().toISOString()};
      db.comments.push(comment); saveDb(); return json(res,201,{comment});
    }
    if (req.method === 'GET' && url.pathname === '/api/posts') {
      const visible = db.posts.filter(p => {
        const owner = db.users.find(u => u.id === p.userId);
        return owner && (!owner.private || (me && (me.id === owner.id || isFriend(me.id, owner.id))));
      }).slice(0, 100).map(p => { const media=db.media.find(m=>m.id===p.mediaId); return {id:p.id,author:p.author,content:p.content,createdAt:p.createdAt,media:media?{url:'/media/'+media.id,type:media.type}:null,comments:db.comments.filter(c=>c.postId===p.id).map(c=>({author:c.author,content:c.content,createdAt:c.createdAt}))}; });
      return json(res, 200, { posts: visible });
    }
    if (req.method === 'POST' && url.pathname === '/api/posts') {
      if (!me) return json(res, 401, { error: 'Connecte-toi pour publier.' });
      const data = await readBody(req), content = clean(data.content, 1000);
      const media = data.mediaId ? db.media.find(m => m.id === clean(data.mediaId, 64) && m.ownerId === me.id) : null;
      if (!content && !media) return json(res, 400, { error: 'Ajoute un texte, une photo ou une vidéo.' });
      if (data.mediaId && !media) return json(res, 400, { error: 'Média introuvable ou non autorisé.' });
      const lat=Number(data.lat),lon=Number(data.lon);const geo=Number.isFinite(lat)&&Math.abs(lat)<=90&&Number.isFinite(lon)&&Math.abs(lon)<=180?{lat,lon}:{};db.posts.unshift({ id: crypto.randomUUID(), userId: me.id, author: me.username, content, mediaId: media ? media.id : null, ...geo, createdAt: new Date().toISOString() });
      if (db.posts.length > 500) db.posts.length = 500;
      saveDb();
      return json(res, 201, { posts: db.posts.filter(p => { const owner = db.users.find(u => u.id === p.userId); return owner && (!owner.private || owner.id === me.id || isFriend(me.id, owner.id)); }).slice(0,100).map(p => { const m=db.media.find(x=>x.id===p.mediaId); return {id:p.id,author:p.author,content:p.content,createdAt:p.createdAt,media:m?{url:'/media/'+m.id,type:m.type}:null,comments:db.comments.filter(c=>c.postId===p.id).map(c=>({author:c.author,content:c.content,createdAt:c.createdAt}))}; }) });
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') return json(res, 405, { error: 'Méthode non autorisée.' });
    const requested = url.pathname === '/' ? '/index.html' : decodeURIComponent(url.pathname);
    const filePath = path.resolve(ROOT, '.' + requested);
    if (!filePath.startsWith(ROOT + path.sep) || filePath.startsWith(DATA_DIR + path.sep)) return json(res, 403, { error: 'Accès interdit.' });
    fs.readFile(filePath, (error, content) => {
      if (error) return json(res, 404, { error: 'Page introuvable.' });
      const ext = path.extname(filePath);
      const types = { '.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.webmanifest':'application/manifest+json; charset=utf-8' };
      res.statusCode = 200; res.setHeader('Content-Type', types[ext] || 'application/octet-stream');
      if (req.method === 'HEAD') return res.end();
      res.end(content);
    });
  } catch (error) {
    if (!res.headersSent) json(res, error.status || 500, { error: error.status ? error.message : 'Erreur interne du serveur.' });
    if (!error.status) console.error(error);
  }
});
server.listen(PORT, '0.0.0.0', () => console.log('SB13 prêt sur le port ' + PORT));
