'use strict';

const crypto = require('node:crypto');

function unauthorized(message = 'Authentification requise.') {
  return Object.assign(new Error(message), { status: 401 });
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


let remoteJwks;
let remoteJwksUrl;

async function verifySupabaseBearerToken(header, env = process.env) {
  if (typeof env.SUPABASE_URL !== 'string' || !/^https:\/\//.test(env.SUPABASE_URL)) {
    throw Object.assign(new Error('SUPABASE_URL doit être configurée pour vérifier les sessions Supabase.'), { status: 503 });
  }
  if (typeof header !== 'string' || header.length > 8192) throw unauthorized();
  const match = /^Bearer ([A-Za-z0-9._~-]+)$/.exec(header);
  if (!match) throw unauthorized();
  const issuer = env.SUPABASE_URL.replace(/\/$/, '') + '/auth/v1';
  const jwksUrl = issuer + '/.well-known/jwks.json';
  try {
    const { createRemoteJWKSet, jwtVerify } = await import('jose');
    if (!remoteJwks || remoteJwksUrl !== jwksUrl) {
      remoteJwks = createRemoteJWKSet(new URL(jwksUrl));
      remoteJwksUrl = jwksUrl;
    }
    const { payload } = await jwtVerify(match[1], remoteJwks, {
      issuer,
      audience: 'authenticated',
      algorithms: ['ES256', 'RS256', 'EdDSA']
    });
    if (typeof payload.sub !== 'string' || !payload.sub.trim() || payload.sub.length > 256) {
      throw unauthorized('Sujet du jeton Supabase invalide.');
    }
    return { sub: payload.sub, claims: payload };
  } catch (error) {
    if (error.status) throw error;
    if (error.code === 'ERR_JWKS_NO_MATCHING_KEY' || error.code === 'ERR_JWT_EXPIRED' ||
        error.code === 'ERR_JWS_SIGNATURE_VERIFICATION_FAILED' || error.code === 'ERR_JWT_CLAIM_VALIDATION_FAILED') {
      throw unauthorized('Session Supabase invalide ou expirée.');
    }
    throw Object.assign(new Error('Impossible de vérifier la session Supabase. Vérifie la configuration des clés JWT.'), { status: 503 });
  }
}

module.exports = { verifyBearerToken, verifySupabaseBearerToken };

