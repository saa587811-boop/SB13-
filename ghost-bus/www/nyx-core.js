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

  const getEndpoint = () => (localStorage.getItem('ghostbus.nyx.apiBase') || '').trim().replace(/\/$/, '');
  async function askNYX(message) {
    const base = getEndpoint();
    if (!base) return { status:'NOT_CONNECTED', text:'Le moteur NYX distant n’est pas encore connecté. Cette réponse locale ne consulte pas Internet.' };
    const response = await fetch(base + '/v1/chat/completions', {
      method:'POST', headers:{'Content-Type':'application/json'},
      body:JSON.stringify({ message:String(message).slice(0,4000), app:'ghost-bus-nyx-ai' })
    });
    if (!response.ok) throw new Error('Service NYX indisponible (' + response.status + ')');
    return { status:'CONNECTED', data:await response.json() };
  }

  function mount() {
    if (document.getElementById('nyx-core-panel')) return;
    const main = document.querySelector('main');
    if (!main) return;
    const panel = document.createElement('section');
    panel.className = 'panel'; panel.id = 'nyx-core-panel';
    panel.innerHTML = '<div class="eyebrow">NYX CORE · INTÉGRATION</div><h2>État des services</h2>' +
      '<p id="nyx-core-state" class="notice">IA distante : non connectée · GPS opérateur : non connecté · Archives : locales sur cet appareil.</p>' +
      '<label for="nyx-api-endpoint">Adresse du serveur NYX (facultatif)</label>' +
      '<input id="nyx-api-endpoint" inputmode="url" placeholder="https://votre-serveur-nyx.example">' +
      '<div class="row"><button id="nyx-api-save" class="secondary">Enregistrer l’adresse</button><button id="nyx-archive-export" class="secondary">Exporter mes archives</button></div>' +
      '<p class="notice">Ne saisis jamais de mot de passe ni de clé secrète ici. Les clés API doivent rester côté serveur.</p>';
    const selfie = document.getElementById('selfie-panel');
    main.insertBefore(panel, selfie || null);
    const input = document.getElementById('nyx-api-endpoint');
    input.value = getEndpoint();
    document.getElementById('nyx-api-save').addEventListener('click', () => {
      const value = input.value.trim();
      if (value && !/^https:\/\//i.test(value)) { input.setCustomValidity('Utilise une adresse HTTPS.'); input.reportValidity(); return; }
      input.setCustomValidity('');
      localStorage.setItem('ghostbus.nyx.apiBase', value);
      document.getElementById('nyx-core-state').textContent = value
        ? 'Adresse enregistrée. Le serveur doit encore être déployé et répondre au contrat NYX.'
        : 'IA distante : non connectée · GPS opérateur : non connecté · Archives locales.';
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
