'use strict';

const crypto = require('node:crypto');

function unauthorized(message = 'Authentification requise.') {
  return Object.assign(new Error(message), { status: 401 });
}

function issueDeviceToken(deviceId, env = process.env, nowSeconds = Math.floor(Date.now() / 1000)) {
  const secret = env.NYX_JWT_SECRET;
  if (typeof secret !== 'string' || secret.length < 32) throw Object.assign(new Error('Authentification non configurée : NYX_JWT_SECRET doit contenir au moins 32 caractères.'), { status: 503 });
  if (typeof deviceId !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(deviceId)) throw Object.assign(new Error('Identifiant appareil invalide.'), { status: 400 });
  const encode = value => Buffer.from(JSON.stringify(value)).toString('base64url');
  const h = encode({ alg: 'HS256', typ: 'JWT' });
  const p = encode({ sub: 'device:' + deviceId, iat: nowSeconds, exp: nowSeconds + 3600, iss: env.NYX_JWT_ISSUER || 'ghost-bus-nyx-ai', aud: env.NYX_JWT_AUDIENCE || 'ghost-bus-nyx-ai' });
  const sig = crypto.createHmac('sha256', secret).update(h + '.' + p).digest('base64url');
  return h + '.' + p + '.' + sig;
}

function verifyBearerToken(header, env = process.env, nowSeconds = Math.floor(Date.now() / 1000)) {
  const secret = env.NYX_JWT_SECRET;
  if (typeof secret !== 'string' || secret.length < 32) {
    throw Object.assign(new Error('Authentification non configurée : NYX_JWT_SECRET doit contenir au moins 32 caractères.'), { status: 503 });
  }
  if (typeof header !== 'string' || header.length > 8192) throw unauthorized();
  const match = /^Bearer ([A-Za-z0-9._~-]+)$/.exec(header);
  if (!match) throw unauthorized();

  const parts = match[1].split('.');
  if (parts.length !== 3) throw unauthorized('Jeton invalide.');
  let headerData;
  let claims;
  let supplied;
  try {
    headerData = JSON.parse(Buffer.from(parts[0], 'base64url').toString('utf8'));
    claims = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
    supplied = Buffer.from(parts[2], 'base64url');
  } catch {
    throw unauthorized('Jeton invalide.');
  }
  if (!headerData || headerData.alg !== 'HS256' || headerData.typ && headerData.typ !== 'JWT') {
    throw unauthorized('Algorithme de jeton refusé.');
  }

  const expected = crypto.createHmac('sha256', secret).update(parts[0] + '.' + parts[1]).digest();
  if (supplied.length !== expected.length || !crypto.timingSafeEqual(supplied, expected)) {
    throw unauthorized('Signature du jeton invalide.');
  }
  if (!claims || typeof claims !== 'object' || Array.isArray(claims) ||
      typeof claims.sub !== 'string' || !claims.sub.trim() || claims.sub.length > 256 ||
      !Number.isFinite(claims.exp) || claims.exp <= nowSeconds ||
      (claims.nbf !== undefined && (!Number.isFinite(claims.nbf) || claims.nbf > nowSeconds))) {
    throw unauthorized('Jeton expiré ou revendications invalides.');
  }
  if (env.NYX_JWT_ISSUER && claims.iss !== env.NYX_JWT_ISSUER) {
    throw unauthorized('Émetteur du jeton refusé.');
  }
  if (env.NYX_JWT_AUDIENCE) {
    const audiences = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
    if (!audiences.includes(env.NYX_JWT_AUDIENCE)) throw unauthorized('Audience du jeton refusée.');
  }
  return { sub: claims.sub, claims };
}

module.exports = { issueDeviceToken, verifyBearerToken };
