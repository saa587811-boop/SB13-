/* Ghost Bus NYX AI — local-first integration core.
 * Live services remain disabled until an operator/backend endpoint is configured.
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

  // The legacy Render host remains the safe fallback until the replacement backend is deployed and verified.
  // A future host can be selected at runtime without rebuilding the APK.
  const configuredApiBase = window.GHOSTBUS_NYX_API_BASE;
  const validConfiguredApiBase = typeof configuredApiBase === 'string' &&
    /^https:\/\/[a-z0-9.-]+(?::[0-9]+)?$/i.test(configuredApiBase.trim());
  // Capacitor Android normally serves local assets from https://localhost,
  // not capacitor://localhost. Detect both native origins so the APK never
  // sends API requests to its own local WebView origin.
  const isNativeCapacitor = location.protocol === 'capacitor:' ||
    (location.hostname === 'localhost' && !!window.Capacitor);
  const NYX_API_BASE = validConfiguredApiBase
    ? configuredApiBase.trim().replace(/\/$/, '')
    : (isNativeCapacitor ? 'https://sb13-app.onrender.com' : '');
  async function askNYX(message, history = []) {
    const messages = [...history, { role: 'user', content: String(message).slice(0, 4000) }].slice(-12);
    const response = await fetch(NYX_API_BASE + '/api/nyx/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify({ messages })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || 'Le moteur NYX est indisponible (' + response.status + ').');
    return { status: 'CONNECTED', text: data.text, model: data.model };
  }

  function mount() {
    if (document.getElementById('nyx-core-panel')) return;
    const main = document.querySelector('main');
    if (!main) return;
    const panel = document.createElement('section');
    panel.className = 'panel'; panel.id = 'nyx-core-panel';
    panel.innerHTML = '<div class="eyebrow">NYX CORE · INTÉGRATION</div><h2>État des services</h2>' +
      '<p id="nyx-core-state" class="notice">Vérification du moteur IA distant… Les archives restent locales sur cet appareil.</p>' +
      '<div class="row"><button id="nyx-archive-export" class="secondary">Exporter mes archives</button></div>' +
      '<p class="notice">La connexion OpenAI est sécurisée côté serveur. Aucune clé secrète ne doit être saisie dans l’application.</p>';
    const selfie = document.getElementById('selfie-panel');
    main.insertBefore(panel, selfie || null);
    fetch(NYX_API_BASE + '/api/nyx/status', { credentials: 'same-origin' }).then(r => r.json()).then(status => {
      document.getElementById('nyx-core-state').textContent = status.configured
        ? 'Moteur OpenAI configuré sur le serveur · ' + status.model + ' · GPS opérateur : non connecté · Archives locales.'
        : 'Moteur IA : clé serveur non configurée · GPS opérateur : non connecté · Archives locales.';
    }).catch(() => {
      document.getElementById('nyx-core-state').textContent = 'Serveur NYX non joignable · Archives locales.';
    });
    document.getElementById('nyx-archive-export').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(archive.list(), null, 2)], {type:'application/json'});
      const url = URL.createObjectURL(blob), a = document.createElement('a');
      a.href=url; a.download='ghost-bus-nyx-archives.json'; a.click(); URL.revokeObjectURL(url);
    });
  }

  window.GhostBusNYX = { archive, detectGhost, askNYX };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
