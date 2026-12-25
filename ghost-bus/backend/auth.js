'use strict';

const crypto = require('node:crypto');

function unauthorized(message = 'Authentification requise.') {
  return Object.assign(new Error(message), { status: 401 });
}
function unavailable(message) {
  return Object.assign(new Error(message), { status: 503 });
}

function verifyBearerToken(header, env = process.env, nowSeconds = Math.floor(Date.now() / 1000)) {
  const secret = env.NYX_JWT_SECRET;
  if (typeof secret !== 'string' || secret.length < 32) {
    throw unavailable('Authentification non configurée : NYX_JWT_SECRET doit contenir au moins 32 caractères.');
  }
  if (typeof header !== 'string' || header.length > 8192) throw unauthorized();
  const match = /^Bearer ([A-Za-z0-9._~-]+)$/.exec(header);
  if (!match) throw unauthorized();
  const parts = match[1].split('.');
  if (parts.length !== 3) throw unauthorized('Jeton invalide.');
  let headerData, claims, supplied;
  try {
    headerData = JSON.parse(Buffer.from(parts[0], 'base64url').toString('utf8'));
    claims = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
    supplied = Buffer.from(parts[2], 'base64url');
  } catch { throw unauthorized('Jeton invalide.'); }
  if (!headerData || headerData.alg !== 'HS256' || (headerData.typ && headerData.typ !== 'JWT')) {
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
  if (env.NYX_JWT_ISSUER && claims.iss !== env.NYX_JWT_ISSUER) throw unauthorized('Émetteur du jeton refusé.');
  if (env.NYX_JWT_AUDIENCE) {
    const audiences = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
    if (!audiences.includes(env.NYX_JWT_AUDIENCE)) throw unauthorized('Audience du jeton refusée.');
  }
  return { sub: claims.sub, claims };
}

let remoteJwks;
let remoteJwksUrl;

function getSupabaseIssuer(supabaseUrl) {
  let parsed;
  try { parsed = new URL(supabaseUrl); }
  catch { throw unavailable('SUPABASE_URL doit être une URL de projet Supabase valide.'); }
  if (parsed.protocol !== 'https:' || !/^[a-z0-9-]+\.supabase\.co$/i.test(parsed.hostname) ||
      parsed.username || parsed.password || parsed.port || parsed.pathname !== '/' || parsed.search || parsed.hash) {
    throw unavailable('SUPABASE_URL doit utiliser le domaine HTTPS officiel du projet Supabase.');
  }
  return parsed.origin + '/auth/v1';
}

async function verifySupabaseBearerToken(header, env = process.env) {
  if (typeof env.SUPABASE_URL !== 'string' || !env.SUPABASE_URL.trim()) {
    throw unavailable('SUPABASE_URL doit être configurée pour vérifier les sessions Supabase.');
  }
  const issuer = getSupabaseIssuer(env.SUPABASE_URL);
  if (typeof header !== 'string' || header.length > 8192) throw unauthorized();
  const match = /^Bearer ([A-Za-z0-9._~-]+)$/.exec(header);
  if (!match) throw unauthorized();
  const jwksUrl = issuer + '/.well-known/jwks.json';
  try {
    const { createRemoteJWKSet, jwtVerify } = await import('jose');
    if (!remoteJwks || remoteJwksUrl !== jwksUrl) {
      remoteJwks = createRemoteJWKSet(new URL(jwksUrl), { timeoutDuration: 5000, cooldownDuration: 30000 });
      remoteJwksUrl = jwksUrl;
    }
    const { payload } = await jwtVerify(match[1], remoteJwks, {
      issuer, audience: 'authenticated', algorithms: ['ES256', 'RS256', 'EdDSA'], clockTolerance: 5
    });
    if (typeof payload.sub !== 'string' || !payload.sub.trim() || payload.sub.length > 256) {
      throw unauthorized('Sujet du jeton Supabase invalide.');
    }
    return { sub: payload.sub, claims: payload };
  } catch (error) {
    if (error.status) throw error;
    if (['ERR_JWKS_NO_MATCHING_KEY','ERR_JWT_EXPIRED','ERR_JWS_SIGNATURE_VERIFICATION_FAILED',
      'ERR_JWT_CLAIM_VALIDATION_FAILED','ERR_JWT_INVALID','ERR_JWS_INVALID'].includes(error.code)) {
      throw unauthorized('Session Supabase invalide ou expirée.');
    }
    throw unavailable('Impossible de vérifier la session Supabase. Vérifie la configuration des clés JWT et la disponibilité de Supabase.');
  }
}
module.exports = { verifyBearerToken, verifySupabaseBearerToken, getSupabaseIssuer };
