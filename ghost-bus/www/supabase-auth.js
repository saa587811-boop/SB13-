/* Supabase Auth bridge for Ghost Bus NYX AI. */
(() => {
  'use strict';
  const config = window.GHOST_BUS_SUPABASE_CONFIG || {};
  const status = document.getElementById('auth-status');
  const setStatus = message => { if (status) status.textContent = message; };
  const validConfig = typeof config.url === 'string' &&
    /^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(config.url) &&
    typeof config.anonKey === 'string' && config.anonKey.length > 20 &&
    !config.anonKey.includes('YOUR_SUPABASE');
  if (!validConfig || !window.supabase || typeof window.supabase.createClient !== 'function') {
    setStatus('Supabase non configuré : ajoute l’URL du projet et la clé publique dans supabase-config.js.');
    window.GHOST_BUS_NYX_AUTH = null;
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
  let busy = false;

  function setBusy(value) {
    busy = value;
    [signIn, signUp, signOut].filter(Boolean).forEach(button => { button.disabled = value; });
  }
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
    setStatus(session
      ? 'Connecté à Supabase : ' + (session.user.email || 'compte utilisateur') + '.'
      : 'Non connecté. Connecte-toi pour utiliser NYX et envoyer des signalements.');
    window.dispatchEvent(new CustomEvent('ghostbus:auth-state', { detail: { authenticated: !!session } }));
  }
  async function runAuth(action, successMessage) {
    if (busy) return;
    setBusy(true);
    try {
      const result = await action();
      if (result.error) throw result.error;
      setStatus(successMessage(result.data));
    } catch (error) {
      setStatus(error && error.message ? error.message : 'Opération de compte impossible. Réessaie.');
    } finally { setBusy(false); }
  }
  signIn?.addEventListener('click', () => {
    if (!email.value.trim() || !password.value) { setStatus('Renseigne ton adresse e-mail et ton mot de passe.'); return; }
    runAuth(() => client.auth.signInWithPassword({ email: email.value.trim(), password: password.value }), () => 'Connexion réussie.');
  });
  signUp?.addEventListener('click', () => {
    if (!email.value.trim() || password.value.length < 8) {
      setStatus('Renseigne un e-mail valide et un mot de passe de 8 caractères minimum.'); return;
    }
    runAuth(
      () => client.auth.signUp({ email: email.value.trim(), password: password.value }),
      data => data && data.session ? 'Compte créé et connecté.' : 'Compte créé. Vérifie ton e-mail pour confirmer ton inscription.'
    );
  });
  signOut?.addEventListener('click', () => runAuth(() => client.auth.signOut(), () => 'Déconnexion effectuée.'));
  client.auth.onAuthStateChange((_event, session) => publishSession(session));
  client.auth.getSession().then(({ data, error }) => {
    if (error) { setStatus('Impossible de lire la session Supabase. Reconnecte-toi.'); publishSession(null); return; }
    publishSession(data?.session || null);
  }).catch(() => { setStatus('Impossible de joindre Supabase Auth.'); publishSession(null); });
  window.GHOST_BUS_SUPABASE = client;
})();
