/* NYX GO — Supabase Auth client.
 * The publishable key is intended for public clients. Never place service-role
 * keys, database passwords, or provider AI secrets in this file or the APK.
 */
(() => {
  'use strict';
  const config = {
    url: 'https://ofppbymqbhkgohlsuvyd.supabase.co',
    publishableKey: 'sb_publishable_ejb5E7obnWeJHB418VWM5Q_rRbg13Ip'
  };
  const status = document.getElementById('nyx-auth-status');
  const email = document.getElementById('nyx-auth-email');
  const password = document.getElementById('nyx-auth-password');
  const signIn = document.getElementById('nyx-auth-signin');
  const signUp = document.getElementById('nyx-auth-signup');
  const signOut = document.getElementById('nyx-auth-signout');
  const account = document.getElementById('nyx-auth-account');

  function show(message) {
    if (status) status.textContent = message;
  }

  if (!window.supabase || typeof window.supabase.createClient !== 'function') {
    show('Bibliothèque de connexion indisponible. Vérifie la connexion Internet puis recharge NYX GO.');
    return;
  }

  const client = window.supabase.createClient(config.url, config.publishableKey, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'pkce' }
  });

  window.GHOST_BUS_NYX_AUTH = {
    client,
    async getAccessToken() {
      const { data, error } = await client.auth.getSession();
      if (error || !data.session || !data.session.access_token) {
        throw new Error('Connecte-toi à ton compte NYX GO pour utiliser NYX AI.');
      }
      return data.session.access_token;
    }
  };

  function renderSession(session) {
    const user = session && session.user;
    if (account) account.textContent = user ? 'Connecté : ' + (user.email || 'compte NYX') : 'Aucun compte connecté.';
    if (signIn) signIn.hidden = !!user;
    if (signUp) signUp.hidden = !!user;
    if (signOut) signOut.hidden = !user;
    if (email) email.disabled = !!user;
    if (password) password.disabled = !!user;
    if (user) show('Compte connecté. NYX AI peut demander une validation sécurisée de ta session.');
    else show('Connecte-toi ou crée un compte pour utiliser NYX AI.');
  }

  async function runAuth(button, action) {
    if (!email || !password) return;
    const address = email.value.trim();
    const secret = password.value;
    if (!address || !secret) { show('Saisis ton adresse e-mail et ton mot de passe.'); return; }
    if (secret.length < 8) { show('Le mot de passe doit contenir au moins 8 caractères.'); return; }
    button.disabled = true;
    try {
      const result = await action(address, secret);
      if (result.error) throw result.error;
      if (result.data && result.data.session) {
        renderSession(result.data.session);
      } else {
        show('Compte créé. Vérifie ta boîte e-mail pour confirmer ton adresse, puis connecte-toi.');
      }
    } catch (error) {
      show(error && error.message ? error.message : 'La connexion a échoué. Réessaie.');
    } finally {
      button.disabled = false;
    }
  }

  signIn && signIn.addEventListener('click', () =>
    runAuth(signIn, (address, secret) => client.auth.signInWithPassword({ email: address, password: secret })));
  signUp && signUp.addEventListener('click', () =>
    runAuth(signUp, (address, secret) => client.auth.signUp({ email: address, password: secret })));
  signOut && signOut.addEventListener('click', async () => {
    signOut.disabled = true;
    try {
      const { error } = await client.auth.signOut();
      if (error) throw error;
      renderSession(null);
    } catch (error) {
      show(error && error.message ? error.message : 'Déconnexion impossible.');
    } finally {
      signOut.disabled = false;
    }
  });

  client.auth.onAuthStateChange((_event, session) => renderSession(session));
  client.auth.getSession().then(({ data, error }) => {
    if (error) show('Impossible de restaurer la session. Reconnecte-toi.');
    renderSession(data && data.session);
  });
})();
