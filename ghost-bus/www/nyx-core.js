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

  // Configure the real identity provider in the app bootstrap. Never put signing secrets in the APK.
  async function getAccessToken() {
    const auth = window.GHOST_BUS_NYX_AUTH;
    if (!auth || typeof auth.getAccessToken !== 'function') {
      throw new Error('Connexion NYX non configurée : le fournisseur de compte doit fournir un jeton utilisateur.');
    }
    const token = await auth.getAccessToken();
    if (typeof token !== 'string' || token.length < 20 || token.length > 8192) {
      throw new Error('Session expirée ou jeton utilisateur invalide. Reconnecte-toi.');
    }
    return token;
  }

  // Render service slug to create/rename in the Render dashboard.
  // Can be overridden at build/runtime with window.GHOST_BUS_NYX_API_BASE.
  const DEFAULT_NYX_API_BASE = 'https://ghost-bus-nyx-ai.onrender.com';
  const NYX_API_BASE = String(window.GHOST_BUS_NYX_API_BASE || (
    location.protocol === 'capacitor:' ? DEFAULT_NYX_API_BASE : ''
  )).replace(/\/$/, '');

  async function apiFetch(path, options = {}) {
    const token = await getAccessToken();
    const headers = new Headers(options.headers || {});
    headers.set('Authorization', 'Bearer ' + token);
    if (options.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
    return fetch(NYX_API_BASE + path, { ...options, headers, credentials: 'omit' });
  }

  async function submitGhostReport(report) {
    const response = await apiFetch('/api/ghost/reports', {
      method: 'POST',
      body: JSON.stringify(report)
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || 'Enregistrement du signalement impossible (' + response.status + ').');
    return data.report;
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
    const reportForm = document.getElementById('ghost-report-form');
    if (reportForm) reportForm.addEventListener('submit', async event => {
      event.preventDefault();
      const button = document.getElementById('ghost-report-submit');
      const state = document.getElementById('ghost-report-state');
      button.disabled = true;
      state.textContent = 'Envoi du signalement sécurisé vers Supabase…';
      try {
        const report = await submitGhostReport({
          line: document.getElementById('ghost-line').value.trim(),
          vehicleId: document.getElementById('ghost-vehicle').value.trim(),
          stopName: document.getElementById('ghost-stop').value.trim(),
          occurredAt: new Date(document.getElementById('ghost-time').value).toISOString(),
          reason: document.getElementById('ghost-reason').value,
          details: document.getElementById('ghost-details').value.trim()
        });
        state.textContent = 'Signalement enregistré · référence ' + report.id + ' · statut ' + report.status + '.';
        reportForm.reset();
      } catch (error) {
        state.textContent = error.message || 'Signalement non enregistré.';
      } finally { button.disabled = false; }
    });
    document.getElementById('nyx-archive-export').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(archive.list(), null, 2)], {type:'application/json'});
      const url = URL.createObjectURL(blob), a = document.createElement('a');
      a.href=url; a.download='ghost-bus-nyx-archives.json'; a.click(); URL.revokeObjectURL(url);
    });
  }

  window.GhostBusNYX = { archive, detectGhost, askNYX, getAccessToken, submitGhostReport };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
