'use strict';
const { createClient } = require('@supabase/supabase-js');

// Browser/Capacitor helper. Only the public anon/publishable key belongs here.
function createStoriesAuthClient({ url, anonKey, storage } = {}) {
  const projectUrl = url || process.env.SUPABASE_URL;
  const publicKey = anonKey || process.env.SUPABASE_ANON_KEY;
  if (!projectUrl || !publicKey) throw new Error('SUPABASE_URL and SUPABASE_ANON_KEY are required.');
  return createClient(projectUrl, publicKey, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, ...(storage ? { storage } : {}) }
  });
}
async function register(client, email, password, emailRedirectTo) {
  if (!client || typeof email !== 'string' || typeof password !== 'string' || password.length < 12) {
    throw new TypeError('Email and password (12 characters minimum) are required.');
  }
  return client.auth.signUp({ email: email.trim().toLowerCase(), password,
    options: emailRedirectTo ? { emailRedirectTo } : undefined });
}
async function login(client, email, password) {
  if (!client || !email || !password) throw new TypeError('Email and password are required.');
  return client.auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
}
async function logout(client) {
  if (!client) throw new TypeError('An authenticated client is required.');
  return client.auth.signOut();
}
async function getStoriesAccessToken(client) {
  if (!client) throw new TypeError('An authenticated client is required.');
  const { data, error } = await client.auth.getSession();
  if (error) throw error;
  const token = data.session && data.session.access_token;
  if (!token) throw new Error('Connexion requise.');
  return token;
}
async function storiesFetch(client, apiBaseUrl, path, options = {}) {
  const token = await getStoriesAccessToken(client);
  const response = await fetch(new URL(path, apiBaseUrl), {
    ...options,
    headers: { ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(options.headers || {}), Authorization: 'Bearer ' + token }
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(payload.error || 'Stories API request failed.');
    error.status = response.status;
    throw error;
  }
  return payload;
}
module.exports = { createStoriesAuthClient, register, login, logout, getStoriesAccessToken, storiesFetch };
