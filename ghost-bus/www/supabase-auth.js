/* Supabase Auth bridge for Ghost Bus NYX AI. */
(() => {
  'use strict';
  const config = window.GHOST_BUS_SUPABASE_CONFIG || {};
  const status = document.getElementById('auth-status');
  const setStatus = message => { if (status) status.textContent = message; };
  const validConfig = typeof config.url === 'string' && /^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(config.url) &&
    typeof config.anonKey === 'string' && config.anonKey.length > 20 &&
    !config.url.includes('YOUR-PROJECT') && !config.anonKey.includes('YOUR_SUPABASE');
  if (!validConfig || !window.supabase || typeof window.supabase.createClient !== 'function') {
    setStatus('Supabase non configuré : ajoute l’URL du projet et la clé publique dans supabase-config.js.');
    return;
  }
  const client = window.supabase.createClient(config.url, config.anonKey, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
  });
  const signIn = document.getElementById('auth-signin');
  const signUp = document.getElementById('auth-signup');
  const signOut = document.getElementById('auth-signout');
  const email = document.getElementById('auth-email');
  const password = document.getElementById('auth-password');
  function publishSession(session) {
    window.GHOST_BUS_NYX_AUTH = session ? {
      getAccessToken: async () => {
        const { data, error } = await client.auth.getSession();
        if (error || !data.session || !data.session.access_token) throw new Error('Session Supabase expirée. Reconnecte-toi.');
        return data.session.access_token;
      }
    } : null;
    if (signOut) signOut.hidden = !session;
    if (signIn) signIn.hidden = !!session;
    if (signUp) signUp.hidden = !!session;
    if (email) email.hidden = !!session;
    if (password) password.hidden = !!session;
    setStatus(session ? 'Connecté à Supabase : ' + (session.user.email || 'compte utilisateur') + '. NYX peut maintenant authentifier les requêtes.' : 'Non connecté. Connecte-toi pour utiliser NYX.');
  }
  signIn?.addEventListener('click', async () => {
    const { error } = await client.auth.signInWithPassword({ email: email.value.trim(), password: password.value });
    setStatus(error ? error.message : 'Connexion réussie.');
  });
  signUp?.addEventListener('click', async () => {
    const { error } = await client.auth.signUp({ email: email.value.trim(), password: password.value });
    setStatus(error ? error.message : 'Compte créé. Vérifie ton e-mail si la confirmation est activée.');
  });
  signOut?.addEventListener('click', async () => {
    const { error } = await client.auth.signOut();
    setStatus(error ? error.message : 'Déconnexion effectuée.');
  });
  client.auth.onAuthStateChange((_event, session) => publishSession(session));
  client.auth.getSession().then(({ data, error }) => {
    if (error) setStatus('Impossible de lire la session Supabase.');
    publishSession(data?.session || null);
  });
  window.GHOST_BUS_SUPABASE = client;
})();
