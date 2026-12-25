'use strict';

function unauthorized(message = 'Authentification requise.') {
  return Object.assign(new Error(message), { status: 401 });
}

function getSupabaseConfig(env = process.env) {
  const rawUrl = env.SUPABASE_URL;
  const apiKey = env.SUPABASE_PUBLISHABLE_KEY || env.SUPABASE_ANON_KEY;
  if (typeof rawUrl !== 'string' || typeof apiKey !== 'string' || !apiKey.trim()) {
    throw Object.assign(new Error('Authentification non configurée : ajoute SUPABASE_URL et SUPABASE_PUBLISHABLE_KEY dans Render.'), { status: 503 });
  }
  let url;
  try {
    url = new URL(rawUrl);
  } catch {
    throw Object.assign(new Error('Configuration SUPABASE_URL invalide.'), { status: 503 });
  }
  if (url.protocol !== 'https:' && url.hostname !== 'localhost' && url.hostname !== '127.0.0.1') {
    throw Object.assign(new Error('SUPABASE_URL doit utiliser HTTPS.'), { status: 503 });
  }
  if (url.username || url.password || url.search || url.hash) {
    throw Object.assign(new Error('Configuration SUPABASE_URL invalide.'), { status: 503 });
  }
  return { url: url.origin, apiKey: apiKey.trim() };
}

async function verifyBearerToken(header, env = process.env, fetchImpl = globalThis.fetch) {
  if (typeof header !== 'string' || header.length > 8192) throw unauthorized();
  const match = /^Bearer ([A-Za-z0-9._~-]+)$/.exec(header);
  if (!match || match[1].length < 20) throw unauthorized('Jeton utilisateur invalide.');

  const { url, apiKey } = getSupabaseConfig(env);
  if (typeof fetchImpl !== 'function') {
    throw Object.assign(new Error('Service de vérification Supabase indisponible.'), { status: 503 });
  }

  let response;
  try {
    response = await fetchImpl(url + '/auth/v1/user', {
      method: 'GET',
      headers: {
        apikey: apiKey,
        Authorization: 'Bearer ' + match[1],
        Accept: 'application/json'
      },
      redirect: 'error',
      signal: AbortSignal.timeout(8000)
    });
  } catch {
    throw Object.assign(new Error('Impossible de joindre Supabase Auth. Réessaie dans un instant.'), { status: 503 });
  }

  if (response.status === 401 || response.status === 403) {
    throw unauthorized('Session invalide ou expirée. Reconnecte-toi.');
  }
  if (!response.ok) {
    throw Object.assign(new Error('La vérification Supabase Auth est momentanément indisponible.'), { status: 503 });
  }

  let user;
  try {
    user = await response.json();
  } catch {
    throw Object.assign(new Error('Réponse Supabase Auth invalide.'), { status: 503 });
  }
  if (!user || typeof user.id !== 'string' || !user.id.trim() || user.id.length > 256) {
    throw unauthorized('Identité utilisateur invalide.');
  }
  return { sub: user.id, user };
}

module.exports = { verifyBearerToken, getSupabaseConfig };
