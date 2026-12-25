'use strict';

// NYX is the single product identity and routing authority.
// This first registry is deliberately honest: a listed module is not assumed to be live.
const MODULES = Object.freeze([
  { id: 'central_brain', name: 'NYX CENTRAL BRAIN', status: 'in_development', keywords: ['nyx', 'assistant', 'aide', 'coordination'] },
  { id: 'ai_infinity', name: 'NYX AI INFINITY', status: 'in_development', keywords: ['question', 'expliquer', 'résumer', 'conversation'] },
  { id: 'security', name: 'NYX SECURITY SHIELD', status: 'planned', keywords: ['sécurité', 'piratage', 'protéger', 'compte', 'mot de passe'] },
  { id: 'transport', name: 'GHOST BUS TRANSPORTS', status: 'in_development', keywords: ['bus', 'métro', 'tram', 'train', 'horaire', 'retard', 'arrêt', 'transport'] },
  { id: 'stories', name: 'GHOST BUS STORIES', status: 'planned', keywords: ['histoire', 'récit', 'story'] },
  { id: 'deep_search', name: 'NYX DEEP SEARCH', status: 'planned', keywords: ['recherche', 'source', 'vérifier', 'actualité', 'information'] },
  { id: 'creative', name: 'GHOST CREATIVE STUDIO ULTIMATE', status: 'planned', keywords: ['image', 'vidéo', 'créer', 'design', 'musique'] },
  { id: 'geo_intelligence', name: 'NYX GEO INTELLIGENCE', status: 'planned', keywords: ['carte', 'gps', 'géographie', 'satellite', 'itinéraire'] },
  { id: 'secretariat', name: 'NYX SECRÉTARIAT — VOICE INFINITY', status: 'planned', keywords: ['appel', 'téléphone', 'rendez-vous', 'agenda', 'secrétariat', 'message vocal'] },
  { id: 'identity_trust', name: 'NYX DIGITAL IDENTITY & TRUST', status: 'planned', keywords: ['identité', 'vérifier une personne', 'usurpation'] },
  { id: 'shopping', name: 'NYX SHOPPING WORLDWIDE', status: 'planned', keywords: ['acheter', 'prix', 'boutique', 'shopping', 'commande'] },
  { id: 'culinary_education', name: 'NYX CULINARY SCHOOLS INFINITY', status: 'planned', keywords: ['école de cuisine', 'gastronomie', 'pâtisserie', 'formation culinaire'] }
]);

const CONFIRMATION_TERMS = ['appeler', 'envoyer', 'publier', 'acheter', 'commander', 'supprimer', 'payer', 'partager'];
const LIVE_TERMS = ['maintenant', 'en direct', 'temps réel', 'actuellement', 'prochain bus', 'retard actuel'];

function normalize(value) {
  return String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

function planRequest(text) {
  if (typeof text !== 'string' || !text.trim() || text.length > 2000) {
    throw Object.assign(new Error('La demande doit contenir entre 1 et 2 000 caractères.'), { status: 400 });
  }
  const normalized = normalize(text);
  const ranked = MODULES.map((module, index) => ({
    module,
    score: module.keywords.reduce((total, keyword) => total + (normalized.includes(normalize(keyword)) ? 1 : 0), 0),
    index
  })).sort((a, b) => b.score - a.score || a.index - b.index);
  const selected = ranked[0].score > 0 ? ranked[0].module : MODULES[1];
  const requiresConfirmation = CONFIRMATION_TERMS.some(term => normalized.includes(normalize(term)));
  const requiresLiveSource = LIVE_TERMS.some(term => normalized.includes(normalize(term))) ||
    (selected.id === 'transport' && /bus|metro|tram|train|horaire|retard/.test(normalized));
  return {
    identity: 'NYX AI',
    selected_module: { id: selected.id, name: selected.name, status: selected.status },
    alternatives: ranked.slice(1, 3).filter(item => item.score > 0)
      .map(item => ({ id: item.module.id, name: item.module.name, status: item.module.status })),
    execution: 'plan_only',
    requires_confirmation: requiresConfirmation,
    requires_live_source: requiresLiveSource,
    live_data_policy: requiresLiveSource
      ? 'Aucune donnée temps réel ne doit être annoncée sans source fiable effectivement connectée.'
      : null,
    notice: selected.status === 'planned'
      ? 'Ce module est au catalogue mais son intégration réelle reste à développer.'
      : 'Le routage est préparatoire ; il ne déclenche aucune action externe.'
  };
}

function listModules() {
  return MODULES.map(({ id, name, status }) => ({ id, name, status }));
}

module.exports = { planRequest, listModules };
