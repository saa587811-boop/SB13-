'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { routeIntent, buildSystemContext } = require('./nyx-orchestrator');

test('routes transport questions to mobility', () => {
  assert.equal(routeIntent('Le bus de la ligne C3 est en retard').primary, 'mobility');
});

test('routes security and geography domains', () => {
  assert.equal(routeIntent('Comment protéger mon compte contre le phishing ?').primary, 'security');
  assert.equal(routeIntent('Affiche les coordonnées GPS sur une carte').primary, 'geo');
});

test('keeps general questions in the general route', () => {
  assert.equal(routeIntent('Bonjour NYX').primary, 'general');
});

test('system context forbids claiming unconnected actions', () => {
  const context = buildSystemContext('Vérifie les horaires du bus');
  assert.match(context, /n’invente jamais/i);
  assert.match(context, /sans outil et résultat vérifiables/i);
});
