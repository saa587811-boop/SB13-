'use strict';
(() => {
  const SUPABASE_URL = 'https://ofppbymqbhkgohlsuvyd.supabase.co';
  // Supabase publishable key: intended for public clients; database access must still be protected by RLS.
  const SUPABASE_KEY = 'sb_publishable_ejb5E7obnWeJHB418VWM5Q_rRbg13Ip';
  const STORE = 'nyx.go.auth.v1';
  const read = () => { try { return JSON.parse(localStorage.getItem(STORE) || 'null'); } catch { return null; } };
  const save = value => localStorage.setItem(STORE, JSON.stringify(value));
  const clear = () => localStorage.removeItem(STORE);
  async function request(path, body) {
    const response = await fetch(SUPABASE_URL + path, {
      method: 'POST',
      headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.msg || data.message || data.error_description || data.error || 'Connexion au compte impossible.');
    return data;
  }
  async function refresh() {
    const session = read();
    if (!session || !session.refresh_token) throw new Error('Connecte-toi à ton compte NYX.');
    const data = await request('/auth/v1/token?grant_type=refresh_token', { refresh_token: session.refresh_token });
    save(data);
    return data.access_token;
  }
  async function getAccessToken() {
    const session = read();
    if (!session || !session.access_token) throw new Error('Connecte-toi à ton compte NYX pour utiliser l’assistante.');
    if (Number(session.expires_at || 0) > Math.floor(Date.now() / 1000) + 60) return session.access_token;
    return refresh();
  }
  window.GHOST_BUS_NYX_AUTH = { getAccessToken };

  function mount() {
    if (document.getElementById('nyx-auth-panel')) return;
    const main = document.querySelector('main');
    if (!main) return;
    const panel = document.createElement('section');
    panel.className = 'panel'; panel.id = 'nyx-auth-panel';
    panel.innerHTML = '<div class="eyebrow">COMPTE SÉCURISÉ · NYX GO</div><h2>Connexion à NYX</h2>' +
      '<p id="nyx-auth-state" class="notice">Connecte-toi ou crée ton compte pour utiliser NYX AI.</p>' +
      '<label for="nyx-auth-email">Adresse e-mail</label><input id="nyx-auth-email" type="email" autocomplete="username" placeholder="ton@email.fr">' +
      '<label for="nyx-auth-password">Mot de passe</label><input id="nyx-auth-password" type="password" autocomplete="current-password" minlength="8" placeholder="8 caractères minimum">' +
      '<div class="row"><button id="nyx-auth-login">Se connecter</button><button id="nyx-auth-signup" class="secondary">Créer mon compte</button><button id="nyx-auth-logout" class="secondary">Déconnexion</button></div>' +
      '<p class="notice">Le mot de passe est envoyé directement à Supabase Auth. Il n’est pas enregistré dans l’application. La session reste stockée sur cet appareil.</p>';
    const selfie = document.getElementById('selfie-panel');
    main.insertBefore(panel, selfie || null);
    const status = document.getElementById('nyx-auth-state');
    const email = document.getElementById('nyx-auth-email');
    const password = document.getElementById('nyx-auth-password');
    const show = () => { const s = read(); status.textContent = s && s.access_token ? 'Compte connecté · NYX peut vérifier ta session.' : 'Aucune session active. Connecte-toi pour continuer.'; };
    document.getElementById('nyx-auth-login').addEventListener('click', async () => {
      try {
        const data = await request('/auth/v1/token?grant_type=password', { email: email.value.trim(), password: password.value });
        save(data); password.value = ''; show(); status.textContent = 'Connexion réussie. Tu peux maintenant parler à NYX AI.'; 
        if (window.GhostBusNYX && window.GhostBusNYX.getAccessToken) window.GhostBusNYX.getAccessToken();
      } catch (error) { status.textContent = error.message; }
    });
    document.getElementById('nyx-auth-signup').addEventListener('click', async () => {
      try {
        const data = await request('/auth/v1/signup', { email: email.value.trim(), password: password.value });
        if (data.access_token) { save(data); password.value = ''; show(); status.textContent = 'Compte créé et connecté.'; }
        else status.textContent = 'Compte créé. Vérifie ta boîte e-mail pour confirmer ton adresse, puis connecte-toi.';
      } catch (error) { status.textContent = error.message; }
    });
    document.getElementById('nyx-auth-logout').addEventListener('click', async () => {
      const session = read();
      if (session && session.access_token) {
        try { await fetch(SUPABASE_URL + '/auth/v1/logout', { method:'POST', headers:{ apikey:SUPABASE_KEY, Authorization:'Bearer '+session.access_token } }); } catch {}
      }
      clear(); show();
    });
    show();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
