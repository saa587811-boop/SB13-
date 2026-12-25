/* Ghost Bus NYX AI — local-first integration core.
 * Live services remain disabled until an operator/backend endpoint and identity provider are configured.
 */
(() => {
  'use strict';
  const STORE = 'ghostbus.nyx.archive.v1';
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const readArchive = () => { try { return JSON.parse(localStorage.getItem(STORE) || '[]'); } catch { return []; } };
  const writeArchive = rows => localStorage.setItem(STORE, JSON.stringify(rows.slice(-500)));
  const archive = {
    list: () => readArchive(),
    add: item => {
      const row = { id: (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random()), createdAt: new Date().toISOString(), ...item };
      const rows = readArchive(); rows.push(row); writeArchive(rows); return row;
    }
  };

  // A candidate is flagged only after repeated missing observations; never from one report alone.
  function detectGhost(observations, options = {}) {
    const minMisses = Math.max(2, Number(options.minMisses || 2));
    const valid = (Array.isArray(observations) ? observations : [])
      .filter(x => x && x.expectedAt && x.observedAt && x.status)
      .sort((a,b) => Date.parse(a.observedAt) - Date.parse(b.observedAt));
    const misses = valid.filter(x => x.status === 'missing' &&
      Number.isFinite(Date.parse(x.expectedAt)) &&
      Date.parse(x.observedAt) - Date.parse(x.expectedAt) >= Number(options.graceMs || 180000));
    if (misses.length < minMisses) return { status:'PENDING', confidence:0, misses:misses.length, reason:'Observations insuffisantes pour confirmer une anomalie.' };
    const distinct = new Set(misses.map(x => x.stopId || x.stopName || x.observedAt));
    if (distinct.size < minMisses) return { status:'PENDING', confidence:0, misses:misses.length, reason:'Plusieurs observations indépendantes sont nécessaires.' };
    return { status:'GHOST_CANDIDATE', confidence:Math.min(0.95, 0.55 + 0.1 * (misses.length-minMisses)), misses:misses.length, reason:'Anomalie candidate : vérifier avec une source opérateur officielle.' };
  }

  // A short-lived device token is issued by Render. No signing secret is embedded in the APK.
  const DEVICE_KEY = 'ghostbus.nyx.device.v1';
  const TOKEN_KEY = 'ghostbus.nyx.session.v1';
  async function getAccessToken() {
    try {
      const saved = JSON.parse(localStorage.getItem(TOKEN_KEY) || 'null');
      if (saved && typeof saved.token === 'string' && saved.expiresAt > Date.now() + 60000) return saved.token;
    } catch {}
    let deviceId = localStorage.getItem(DEVICE_KEY);
    if (!deviceId) {
      if (!crypto.randomUUID) throw new Error('Cet appareil ne permet pas de créer une session sécurisée.');
      deviceId = crypto.randomUUID();
      localStorage.setItem(DEVICE_KEY, deviceId);
    }
    const response = await fetch(NYX_API_BASE + '/api/nyx/session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'omit',
      body: JSON.stringify({ deviceId })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || typeof data.token !== 'string') {
      throw new Error(data.error || 'Connexion au serveur NYX impossible (' + response.status + ').');
    }
    const expiresAt = Date.now() + Math.max(60, Number(data.expiresIn) || 3600) * 1000;
    localStorage.setItem(TOKEN_KEY, JSON.stringify({ token: data.token, expiresAt }));
    return data.token;
  }

  // Render service slug to create/rename in the Render dashboard.
  // Can be overridden at build/runtime with window.GHOST_BUS_NYX_API_BASE.
  const DEFAULT_NYX_API_BASE = 'https://ghost-bus-nyx-ai.onrender.com';
  const NYX_API_BASE = String(window.GHOST_BUS_NYX_API_BASE || DEFAULT_NYX_API_BASE).replace(/\/$/, '');

  async function apiFetch(path, options = {}) {
    const token = await getAccessToken();
    const headers = new Headers(options.headers || {});
    headers.set('Authorization', 'Bearer ' + token);
    if (options.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
    return fetch(NYX_API_BASE + path, { ...options, headers, credentials: 'omit' });
  }

  async function askNYX(message, history = []) {
    const messages = [...history, { role: 'user', content: String(message).slice(0, 4000) }].slice(-12);
    const response = await apiFetch('/api/nyx/chat', {
      method: 'POST',
      body: JSON.stringify({ messages })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || 'Le moteur NYX est indisponible (' + response.status + ').');
    return { status: 'CONNECTED', text: data.text, model: data.model, engine: data.engine };
  }

  function mount() {
    if (document.getElementById('nyx-core-panel')) return;
    const main = document.querySelector('main');
    if (!main) return;
    const panel = document.createElement('section');
    panel.className = 'panel'; panel.id = 'nyx-core-panel';
    panel.innerHTML = '<div class="eyebrow">NYX CORE · INTÉGRATION</div><h2>État des services</h2>' +
      '<p id="nyx-core-state" class="notice">Vérification de la session et du moteur NYX… Les archives restent locales sur cet appareil.</p>' +
      '<div class="row"><button id="nyx-archive-export" class="secondary">Exporter mes archives</button></div>' +
      '<p class="notice">Les clés des fournisseurs et le secret de signature restent exclusivement sur le serveur.</p>';
    const selfie = document.getElementById('selfie-panel');
    main.insertBefore(panel, selfie || null);
    apiFetch('/api/nyx/status').then(r => r.json().then(status => ({ response:r, status }))).then(({response,status}) => {
      if (!response.ok) throw new Error(status.error || 'Statut NYX indisponible (' + response.status + ').');
      document.getElementById('nyx-core-state').textContent = status.configured
        ? 'Session authentifiée · ' + status.engines.length + ' moteur(s) configuré(s) · GPS opérateur : non connecté · Archives locales.'
        : 'Session authentifiée · aucun moteur IA configuré sur le serveur · Archives locales.';
    }).catch(error => {
      const state = document.getElementById('nyx-core-state');
      if (state) state.textContent = error.message || 'Serveur NYX non joignable · Archives locales.';
    });
    document.getElementById('nyx-archive-export').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(archive.list(), null, 2)], {type:'application/json'});
      const url = URL.createObjectURL(blob), a = document.createElement('a');
      a.href=url; a.download='ghost-bus-nyx-archives.json'; a.click(); URL.revokeObjectURL(url);
    });
  }

  window.GhostBusNYX = { archive, detectGhost, askNYX, getAccessToken };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
