'use strict';
const { randomUUID } = require('node:crypto');
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function createJwtVerifier({ issuer, audience, jwksUrl, algorithms = ['RS256', 'ES256'] }) {
  if (!issuer || !audience || !jwksUrl) throw new Error('STORIES_JWT_ISSUER, STORIES_JWT_AUDIENCE and STORIES_JWKS_URL are required.');
  const { createRemoteJWKSet, jwtVerify } = require('jose');
  const url = new URL(jwksUrl);
  if (url.protocol !== 'https:' && process.env.NODE_ENV === 'production') throw new Error('The JWKS endpoint must use HTTPS in production.');
  const jwks = createRemoteJWKSet(url);
  return async token => {
    const { payload } = await jwtVerify(token, jwks, { issuer, audience, algorithms, clockTolerance: 5 });
    if (typeof payload.sub !== 'string' || !UUID_RE.test(payload.sub)) throw new Error('JWT subject must be a UUID.');
    return Object.freeze({ userId: payload.sub.toLowerCase() });
  };
}

function bearerToken(header) {
  if (typeof header !== 'string') return null;
  const match = /^Bearer ([A-Za-z0-9._~-]+)$/i.exec(header.trim());
  return match ? match[1] : null;
}

function createAuthenticator({ verifyAccessToken, logger = console }) {
  if (typeof verifyAccessToken !== 'function') throw new TypeError('verifyAccessToken must be a function.');
  return async (req, res) => {
    const requestId = randomUUID();
    const token = bearerToken(req.headers.authorization);
    if (!token) {
      res.writeHead(401, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'WWW-Authenticate': 'Bearer' });
      res.end(JSON.stringify({ error: 'Authentification requise.', requestId }));
      return null;
    }
    try {
      const principal = await verifyAccessToken(token);
      if (!principal || typeof principal.userId !== 'string' || !UUID_RE.test(principal.userId)) throw new Error('Invalid verified principal.');
      return Object.freeze({ userId: principal.userId.toLowerCase(), requestId });
    } catch (error) {
      logger.warn('Stories authentication rejected', { requestId, reason: error.code || error.name || 'invalid_token' });
      res.writeHead(401, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'WWW-Authenticate': 'Bearer error="invalid_token"' });
      res.end(JSON.stringify({ error: 'Jeton invalide ou expiré.', requestId }));
      return null;
    }
  };
}
module.exports = { createJwtVerifier, createAuthenticator, bearerToken };
