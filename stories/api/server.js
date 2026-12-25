'use strict';
const http = require('node:http');
const { Pool } = require('pg');
const { createJwtVerifier, createAuthenticator } = require('./auth');
const { withUserTransaction } = require('./db');
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const HANDLE_RE = /^[A-Za-z0-9_]{3,24}$/;
const MAX_BODY = 16 * 1024;
const HEADERS = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };

function send(res, status, value) { res.writeHead(status, HEADERS); res.end(JSON.stringify(value)); }
function readJson(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', chunk => {
      raw += chunk;
      if (Buffer.byteLength(raw) > MAX_BODY) {
        reject(Object.assign(new Error('Corps de requête trop volumineux.'), { status: 413 }));
        req.destroy();
      }
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        const value = JSON.parse(raw);
        if (!value || Array.isArray(value) || typeof value !== 'object') throw new Error('object required');
        resolve(value);
      } catch { reject(Object.assign(new Error('JSON invalide.'), { status: 400 })); }
    });
    req.on('error', reject);
  });
}
function clean(value, max) { return typeof value === 'string' ? value.trim().slice(0, max) : ''; }

function createStoriesServer({ pool, authenticate, logger = console }) {
  if (!pool || typeof pool.connect !== 'function') throw new TypeError('A PostgreSQL pool is required.');
  if (typeof authenticate !== 'function') throw new TypeError('An authenticator is required.');
  return http.createServer(async (req, res) => {
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'; base-uri 'none'");
    const url = new URL(req.url, 'https://stories.invalid');
    if (req.method === 'GET' && url.pathname === '/health') return send(res, 200, { service: 'ghost-bus-stories-api', status: 'ok' });
    if (!['GET', 'POST', 'PUT', 'DELETE'].includes(req.method)) {
      res.setHeader('Allow', 'GET, POST, PUT, DELETE');
      return send(res, 405, { error: 'Méthode non autorisée.' });
    }
    const principal = await authenticate(req, res);
    if (!principal) return;
    try {
      const result = await withUserTransaction(pool, principal.userId, async client => {
        if (req.method === 'GET' && url.pathname === '/v1/me/profile') {
          const q = await client.query(
            'SELECT user_id, handle, display_name, bio, avatar_media_id, visibility, created_at, updated_at FROM stories_profiles WHERE user_id = $1',
            [principal.userId]);
          return { status: 200, body: { profile: q.rows[0] || null } };
        }
        if (req.method === 'PUT' && url.pathname === '/v1/me/profile') {
          const b = await readJson(req), handle = clean(b.handle, 24), display = clean(b.display_name, 60);
          const bio = clean(b.bio, 300), visibility = b.visibility || 'public';
          if (!HANDLE_RE.test(handle) || !display || !['public', 'followers', 'private'].includes(visibility))
            return { status: 400, body: { error: 'Profil invalide : handle, nom et visibilité sont obligatoires.' } };
          const q = await client.query(
            `INSERT INTO stories_profiles (user_id, handle, display_name, bio, visibility)
             VALUES ($1, $2, $3, $4, $5)
             ON CONFLICT (user_id) DO UPDATE SET handle=EXCLUDED.handle, display_name=EXCLUDED.display_name,
             bio=EXCLUDED.bio, visibility=EXCLUDED.visibility, updated_at=now()
             RETURNING user_id, handle, display_name, bio, avatar_media_id, visibility, created_at, updated_at`,
            [principal.userId, handle, display, bio, visibility]);
          return { status: 200, body: { profile: q.rows[0] } };
        }
        if (req.method === 'GET' && url.pathname === '/v1/profiles') {
          const handle = clean(url.searchParams.get('handle'), 24);
          if (!HANDLE_RE.test(handle)) return { status: 400, body: { error: 'Handle invalide.' } };
          const q = await client.query(
            'SELECT user_id, handle, display_name, bio, avatar_media_id, visibility, created_at FROM stories_profiles WHERE handle=$1',
            [handle]);
          return q.rows[0] ? { status: 200, body: { profile: q.rows[0] } } : { status: 404, body: { error: 'Profil introuvable.' } };
        }
        if (req.method === 'GET' && url.pathname === '/v1/posts') {
          const limit = Math.min(50, Math.max(1, Number(url.searchParams.get('limit')) || 20));
          const q = await client.query(
            `SELECT p.id,p.author_user_id,p.body,p.visibility,p.created_at,pr.handle,pr.display_name
             FROM stories_posts p JOIN stories_profiles pr ON pr.user_id=p.author_user_id
             WHERE p.status='published' ORDER BY p.created_at DESC LIMIT $1`, [limit]);
          return { status: 200, body: { posts: q.rows } };
        }
        if (req.method === 'POST' && url.pathname === '/v1/posts') {
          const b = await readJson(req), body = clean(b.body, 5000), visibility = b.visibility || 'followers';
          if (!body || !['public', 'followers', 'private'].includes(visibility))
            return { status: 400, body: { error: 'Publication invalide.' } };
          const q = await client.query(
            'INSERT INTO stories_posts (author_user_id,body,visibility) VALUES ($1,$2,$3) RETURNING id,author_user_id,body,visibility,status,created_at',
            [principal.userId, body, visibility]);
          return { status: 201, body: { post: q.rows[0] } };
        }
        const post = /^\/v1\/posts\/([0-9a-f-]{36})$/.exec(url.pathname);
        if (post && req.method === 'DELETE') {
          if (!UUID_RE.test(post[1])) return { status: 400, body: { error: 'Identifiant invalide.' } };
          const q = await client.query(
            "UPDATE stories_posts SET status='deleted',updated_at=now() WHERE id=$1 AND author_user_id=$2 RETURNING id",
            [post[1], principal.userId]);
          return q.rowCount ? { status: 200, body: { deleted: true } } : { status: 404, body: { error: 'Publication introuvable.' } };
        }
        const comments = /^\/v1\/posts\/([0-9a-f-]{36})\/comments$/.exec(url.pathname);
        if (comments && ['GET', 'POST'].includes(req.method)) {
          if (!UUID_RE.test(comments[1])) return { status: 400, body: { error: 'Identifiant invalide.' } };
          if (req.method === 'GET') {
            const q = await client.query(
              `SELECT c.id,c.post_id,c.author_user_id,c.body,c.created_at,pr.handle
               FROM stories_comments c JOIN stories_profiles pr ON pr.user_id=c.author_user_id
               WHERE c.post_id=$1 AND c.status='published' ORDER BY c.created_at ASC LIMIT 100`, [comments[1]]);
            return { status: 200, body: { comments: q.rows } };
          }
          const b = await readJson(req), body = clean(b.body, 2000);
          if (!body) return { status: 400, body: { error: 'Commentaire vide.' } };
          const q = await client.query(
            `INSERT INTO stories_comments (post_id,author_user_id,body)
             SELECT p.id,$2,$3 FROM stories_posts p WHERE p.id=$1 AND p.status='published'
             RETURNING id,post_id,author_user_id,body,created_at`, [comments[1], principal.userId, body]);
          return q.rowCount ? { status: 201, body: { comment: q.rows[0] } } : { status: 404, body: { error: 'Publication introuvable ou inaccessible.' } };
        }
        const follow = /^\/v1\/follows\/([0-9a-f-]{36})$/.exec(url.pathname);
        if (follow && ['POST', 'DELETE'].includes(req.method)) {
          const target = follow[1];
          if (!UUID_RE.test(target) || target === principal.userId) return { status: 400, body: { error: 'Utilisateur cible invalide.' } };
          if (req.method === 'POST') {
            const q = await client.query(
              `INSERT INTO stories_follows (follower_user_id,followed_user_id,status)
               SELECT $1,p.user_id,'active' FROM stories_profiles p WHERE p.user_id=$2 AND p.visibility='public'
               ON CONFLICT (follower_user_id,followed_user_id) DO NOTHING
               RETURNING follower_user_id,followed_user_id,status`, [principal.userId, target]);
            return q.rowCount ? { status: 201, body: { follow: q.rows[0] } } : { status: 404, body: { error: 'Profil public introuvable ou abonnement déjà existant.' } };
          }
          const q = await client.query(
            'DELETE FROM stories_follows WHERE follower_user_id=$1 AND followed_user_id=$2 RETURNING follower_user_id',
            [principal.userId, target]);
          return { status: 200, body: { unfollowed: q.rowCount > 0 } };
        }
        const reaction = /^\/v1\/posts\/([0-9a-f-]{36})\/reaction$/.exec(url.pathname);
        if (reaction && ['PUT', 'DELETE'].includes(req.method)) {
          if (!UUID_RE.test(reaction[1])) return { status: 400, body: { error: 'Identifiant invalide.' } };
          if (req.method === 'DELETE') {
            await client.query('DELETE FROM stories_reactions WHERE post_id=$1 AND user_id=$2', [reaction[1], principal.userId]);
            return { status: 200, body: { reacted: false } };
          }
          const b = await readJson(req), value = b.reaction || 'like';
          if (!['like', 'love', 'laugh', 'support', 'wow'].includes(value))
            return { status: 400, body: { error: 'Réaction invalide.' } };
          const q = await client.query(
            `INSERT INTO stories_reactions (post_id,user_id,reaction)
             SELECT p.id,$2,$3 FROM stories_posts p WHERE p.id=$1 AND p.status='published'
             ON CONFLICT (post_id,user_id) DO UPDATE SET reaction=EXCLUDED.reaction
             RETURNING post_id,user_id,reaction`, [reaction[1], principal.userId, value]);
          return q.rowCount ? { status: 200, body: { reaction: q.rows[0] } } : { status: 404, body: { error: 'Publication introuvable ou inaccessible.' } };
        }
        return { status: 404, body: { error: 'Route Stories introuvable.' } };
      });
      return send(res, result.status, result.body);
    } catch (error) {
      if (!res.headersSent) send(res, error.status || 500, { error: error.status ? error.message : 'Erreur interne du serveur.' });
      if (!error.status) logger.error('Stories API request failed', { name: error.name, code: error.code });
    }
  });
}

function createStoriesRuntime(env = process.env) {
  const required = ['STORIES_DATABASE_URL', 'STORIES_JWT_ISSUER', 'STORIES_JWT_AUDIENCE', 'STORIES_JWKS_URL'];
  const missing = required.filter(key => !env[key]);
  if (missing.length) throw new Error('Missing required environment: ' + missing.join(', '));
  if (new URL(env.STORIES_JWKS_URL).protocol !== 'https:') throw new Error('STORIES_JWKS_URL must use HTTPS.');
  const pool = new Pool({ connectionString: env.STORIES_DATABASE_URL,
    ssl: env.STORIES_DATABASE_SSL === 'disable' ? false : { rejectUnauthorized: true },
    max: Number(env.STORIES_DATABASE_POOL_MAX) || 10, idleTimeoutMillis: 30000, connectionTimeoutMillis: 5000 });
  const verifyAccessToken = createJwtVerifier({ issuer: env.STORIES_JWT_ISSUER,
    audience: env.STORIES_JWT_AUDIENCE, jwksUrl: env.STORIES_JWKS_URL, algorithms: ['ES256', 'RS256'] });
  const authenticate = createAuthenticator({ verifyAccessToken });
  return { pool, server: createStoriesServer({ pool, authenticate }) };
}
if (require.main === module) {
  const { pool, server } = createStoriesRuntime();
  const port = Number(process.env.STORIES_API_PORT) || 3100;
  server.listen(port, '0.0.0.0', () => console.log('GHOST BUS STORIES API listening on ' + port));
  const stop = () => server.close(async () => { await pool.end(); process.exit(0); });
  process.on('SIGTERM', stop); process.on('SIGINT', stop);
}
module.exports = { createStoriesServer, createStoriesRuntime, readJson };
