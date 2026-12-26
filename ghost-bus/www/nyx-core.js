/* Ghost Bus NYX AI — local-first integration core. */
(() => {
  'use strict';
  const STORE = 'ghostbus.nyx.archive.v1';
  const readArchive = () => { try { return JSON.parse(localStorage.getItem(STORE) || '[]'); } catch { return []; } };
  const writeArchive = rows => localStorage.setItem(STORE, JSON.stringify(rows.slice(-500)));
  const archive = {
    list: () => readArchive(),
    add: item => {
      const row = { id: (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random()), createdAt: new Date().toISOString(), ...item };
      const rows = readArchive(); rows.push(row); writeArchive(rows); return row;
    }
  };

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

  async function getAccessToken() {
    const auth = window.GHOST_BUS_NYX_AUTH;
    if (!auth || typeof auth.getAccessToken !== 'function') throw new Error('Connecte-toi à ton compte Supabase pour utiliser NYX.');
    const token = await auth.getAccessToken();
    if (typeof token !== 'string' || token.length < 20 || token.length > 8192) throw new Error('Session expirée ou jeton utilisateur invalide. Reconnecte-toi.');
    return token;
  }

  const DEFAULT_NYX_API_BASE = 'https://ghost-bus-nyx-ai.onrender.com';
  const NYX_API_BASE = String(window.GHOST_BUS_NYX_API_BASE || DEFAULT_NYX_API_BASE).replace(/\/$/, '');
  const apiBase = NYX_API_BASE;
  async function apiFetch(path, options = {}) {
    if (!apiBase || !/^https:\/\/[a-z0-9.-]+(?::\d+)?$/i.test(apiBase) || apiBase.includes('YOUR-RENDER-SERVICE')) {
      throw new Error('Adresse du serveur Render non configurée dans supabase-config.js.');
    }
    const token = await getAccessToken();
    const headers = new Headers(options.headers || {});
    headers.set('Authorization', 'Bearer ' + token);
    if (options.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
    return fetch(apiBase + path, { ...options, headers, credentials: 'omit', cache: 'no-store' });
  }

  async function submitGhostReport(report) {
    const response = await apiFetch('/api/ghost/reports', { method: 'POST', body: JSON.stringify(report) });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || 'Enregistrement du signalement impossible (' + response.status + ').');
    return data.report;
  }
  const ACTIVE_CONVERSATION_KEY = 'nyx.go.activeConversation.v1';
  async function askNYX(message, history = []) {
    const cleanMessage = String(message).trim().slice(0, 4000);
    if (!cleanMessage) throw new Error('Écris un message avant de contacter NYX.');
    const messages = [...history, { role: 'user', content: cleanMessage }].slice(-12);
    const conversationId = localStorage.getItem(ACTIVE_CONVERSATION_KEY);
    const response = await apiFetch('/api/nyx/chat', {
      method: 'POST',
      body: JSON.stringify({ messages, ...(conversationId ? { conversationId } : {}) })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok && conversationId && response.status === 404) {
      localStorage.removeItem(ACTIVE_CONVERSATION_KEY);
      return askNYX(message, history);
    }
    if (!response.ok) throw new Error(data.error || 'Le moteur NYX est indisponible (' + response.status + ').');
    if (data.conversationId) localStorage.setItem(ACTIVE_CONVERSATION_KEY, data.conversationId);
    return {
      status: 'CONNECTED', text: data.text, model: data.model, engine: data.engine,
      conversationId: data.conversationId || null, memory: data.memory || { status: 'unavailable' }
    };
  }
  function startNewNYXConversation() {
    localStorage.removeItem(ACTIVE_CONVERSATION_KEY);
  }
  async function listNYXConversations() {
    const response = await apiFetch('/api/nyx/conversations');
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || 'Historique NYX indisponible.');
    return data.conversations || [];
  }
  async function getNYXConversation(conversationId) {
    if (typeof conversationId !== 'string' || !/^[0-9a-f-]{36}$/i.test(conversationId)) {
      throw new Error('Identifiant de conversation invalide.');
    }
    const response = await apiFetch('/api/nyx/conversations/' + encodeURIComponent(conversationId) + '/messages');
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || 'Conversation NYX indisponible.');
    return data.messages || [];
  }

  async function refreshStatus() {
    const state = document.getElementById('nyx-core-state');
    if (!state) return;
    try {
      const response = await apiFetch('/api/nyx/status');
      const status = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(status.error || 'Statut NYX indisponible (' + response.status + ').');
      state.textContent = status.configured
        ? 'Session authentifiée · ' + status.engines.length + ' moteur(s) configuré(s) · données transport opérateur : non connectées.'
        : 'Session authentifiée · aucun moteur IA configuré sur Render.';
    } catch (error) { state.textContent = error.message || 'Serveur NYX non joignable.'; }
  }

  function mount() {
    if (document.getElementById('nyx-core-panel')) return;
    const main = document.querySelector('main');
    if (!main) return;
    const panel = document.createElement('section');
    panel.className = 'panel'; panel.id = 'nyx-core-panel';
    panel.innerHTML = '<div class="eyebrow">NYX CORE · INTÉGRATION</div><h2>État des services</h2>' +
      '<p id="nyx-core-state" class="notice">En attente de la connexion Supabase…</p>' +
      '<div class="row"><button id="nyx-archive-export" class="secondary" type="button">Exporter mes archives locales</button></div>' +
      '<p class="notice">Les clés des fournisseurs et la clé service_role restent exclusivement sur Render.</p>';
    const selfie = document.getElementById('selfie-panel');
    main.insertBefore(panel, selfie || null);
    document.getElementById('nyx-archive-export').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(archive.list(), null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob), a = document.createElement('a');
      a.href = url; a.download = 'ghost-bus-nyx-ai-archives.json'; a.click(); URL.revokeObjectURL(url);
    });
    window.addEventListener('ghostbus:auth-state', refreshStatus);
    refreshStatus();
  }

  const reportForm = document.getElementById('ghost-report-form');
  function mountReportForm() {
    if (!reportForm || reportForm.dataset.nyxBound === 'true') return;
    reportForm.dataset.nyxBound = 'true';
    reportForm.addEventListener('submit', async event => {
      event.preventDefault();
      const button = document.getElementById('ghost-report-submit');
      const state = document.getElementById('ghost-report-state');
      button.disabled = true; state.textContent = 'Envoi sécurisé du signalement…';
      try {
        const localTime = document.getElementById('ghost-time').value;
        const occurredAt = new Date(localTime);
        if (!localTime || !Number.isFinite(occurredAt.getTime())) throw new Error('Indique une date et une heure valides.');
        const report = await submitGhostReport({
          line: document.getElementById('ghost-line').value.trim(),
          vehicleId: document.getElementById('ghost-vehicle').value.trim(),
          stopName: document.getElementById('ghost-stop').value.trim(),
          occurredAt: occurredAt.toISOString(),
          reason: document.getElementById('ghost-reason').value,
          details: document.getElementById('ghost-details').value.trim()
        });
        state.textContent = 'Signalement enregistré · référence ' + report.id + ' · statut ' + report.status + '.';
        reportForm.reset();
      } catch (error) { state.textContent = error.message || 'Signalement non enregistré.'; }
      finally { button.disabled = false; }
    });
  }

  window.GhostBusNYX = { archive, detectGhost, askNYX, getAccessToken, submitGhostReport, startNewNYXConversation, listNYXConversations, getNYXConversation };
  function initialize() { mount(); mountReportForm(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initialize);
  else initialize();
})();
