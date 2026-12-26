'use strict';

function authError(message, status = 401) {
  return Object.assign(new Error(message), { status });
}

// Validate the access token with Supabase Auth itself. This avoids trusting
// unverified JWT claims and works with Supabase's rotating signing keys.
async function verifyBearerToken(header, env = process.env) {
  const baseUrl = typeof env.SUPABASE_URL === 'string' ? env.SUPABASE_URL.replace(/\/$/, '') : '';
  const publishableKey = env.SUPABASE_PUBLISHABLE_KEY || env.SUPABASE_ANON_KEY;
  if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(baseUrl) ||
      typeof publishableKey !== 'string' || !publishableKey.trim()) {
    throw authError('Authentification Supabase non configurée sur le serveur.', 503);
  }
  if (typeof header !== 'string' || header.length > 8192) {
    throw authError('Authentification requise.');
  }
  const match = /^Bearer ([A-Za-z0-9._~-]+)$/.exec(header);
  if (!match) throw authError('Authentification requise.');

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch(baseUrl + '/auth/v1/user', {
      method: 'GET',
      headers: {
        apikey: publishableKey,
        Authorization: 'Bearer ' + match[1]
      },
      signal: controller.signal
    });
    if (!response.ok) throw authError('Session expirée ou invalide. Reconnecte-toi.');
    const user = await response.json().catch(() => null);
    if (!user || typeof user.id !== 'string' ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(user.id)) {
      throw authError('Identité utilisateur invalide.');
    }
    return { sub: user.id };
  } catch (error) {
    if (error && error.name === 'AbortError') {
      throw authError('Vérification de session temporairement indisponible.', 503);
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

module.exports = { verifyBearerToken };
