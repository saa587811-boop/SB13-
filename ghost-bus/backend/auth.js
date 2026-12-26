'use strict';
function unauthorized(message = 'Session invalide ou expirée.') { return Object.assign(new Error(message), { status: 401 }); }
async function verifyBearerToken(header, env = process.env, fetchImpl = globalThis.fetch) {
  if (typeof header !== 'string' || header.length > 8192) throw unauthorized();
  const match = /^Bearer ([A-Za-z0-9._~-]+)$/.exec(header);
  if (!match) throw unauthorized();
  const baseUrl = env.SUPABASE_URL;
  const apiKey = env.SUPABASE_PUBLISHABLE_KEY || env.SUPABASE_ANON_KEY;
  if (typeof baseUrl !== 'string' || !/^https:\/\//.test(baseUrl) || typeof apiKey !== 'string' || !apiKey.trim()) {
    throw Object.assign(new Error('Authentification Supabase non configurée sur le serveur.'), { status: 503 });
  }
  if (typeof fetchImpl !== 'function') throw Object.assign(new Error('Service de validation Supabase indisponible.'), { status: 503 });
  let endpoint;
  try { endpoint = new URL('/auth/v1/user', baseUrl).toString(); }
  catch { throw Object.assign(new Error('URL Supabase invalide.'), { status: 503 }); }
  let response;
  try {
    response = await fetchImpl(endpoint, { method:'GET', headers:{ apikey:apiKey, Authorization:'Bearer '+match[1], Accept:'application/json' }, signal:AbortSignal.timeout(5000) });
  } catch { throw Object.assign(new Error('Impossible de vérifier la session auprès de Supabase.'), { status:503 }); }
  if (response.status === 401 || response.status === 403) throw unauthorized();
  if (!response.ok) throw Object.assign(new Error('Le service de connexion Supabase est momentanément indisponible.'), { status:503 });
  let user;
  try { user = await response.json(); } catch { throw Object.assign(new Error('Réponse de connexion Supabase invalide.'), { status:503 }); }
  if (!user || typeof user.id !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(user.id)) throw unauthorized();
  return { sub:user.id, claims:{ sub:user.id, ...(typeof user.email === 'string' ? { email:user.email } : {}) } };
}
module.exports = { verifyBearerToken };
