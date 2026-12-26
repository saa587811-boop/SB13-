'use strict';

const ROUTES = [
  { id: 'mobility', label: 'NYX MOBILITY', patterns: /\b(bus|métro|metro|tram|train|TER|tcl|transport|arrêt|horaire|retard|ligne|trajet|ghost)\b/i },
  { id: 'security', label: 'NYX SECURITY', patterns: /\b(sécurité|cyber|piratage|compte|mot de passe|phishing|réseau|privacy|confidentialité)\b/i },
  { id: 'geo', label: 'NYX GEO INTELLIGENCE', patterns: /\b(carte|gps|géographie|géographique|coordonnée|territoire|satellite|lieu)\b/i },
  { id: 'research', label: 'NYX SEARCH INFINITY', patterns: /\b(recherche|source|vérifie|vérification|preuve|actualité|document|étude|comparaison)\b/i }
];

function routeIntent(value) {
  const text = typeof value === 'string' ? value.trim() : '';
  const matches = ROUTES.filter(route => route.patterns.test(text)).map(route => route.id);
  return { primary: matches[0] || 'general', domains: matches };
}

function buildSystemContext(value) {
  const route = routeIntent(value);
  const names = route.domains.length
    ? ROUTES.filter(item => route.domains.includes(item.id)).map(item => item.label).join(', ')
    : 'NYX GENERAL';
  return [
    'Routage central NYX CORE : ' + names + '.',
    'Tu es le cerveau conversationnel de NYX GO ; ton assistante s’appelle NYX AI.',
    'Les assistantes NYX BRUNE et NYX BLONDE partagent le même contexte central et peuvent confronter leurs analyses ; ne prétends pas qu’elles exécutent réellement des tâches parallèles si aucun moteur ou outil correspondant n’est connecté.',
    'N’affirme jamais qu’un module spécialisé, une recherche web, une donnée GPS opérateur, un flux temps réel ou une action externe a été exécuté sans outil et résultat vérifiables.',
    'Sépare clairement les capacités connectées, les capacités en préparation et les informations que tu ne peux pas vérifier.',
    'Pour les transports, n’invente jamais les horaires, positions, retards ou perturbations en direct.'
  ].join(' ');
}

module.exports = { routeIntent, buildSystemContext };
