'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const Shield = require('../graphene-shield-core.js');

test('reconnaît le domaine HTTPS officiel', () => {
  const result = Shield.inspectUrl('https://sb13-app.onrender.com/login');
  assert.equal(result.status, 'trusted');
  assert.equal(result.safe, true);
});
test('bloque les protocoles non HTTPS', () => {
  for (const value of ['http://example.com', 'javascript:alert(1)', 'file:///etc/passwd']) {
    assert.equal(Shield.inspectUrl(value).status, 'blocked');
  }
});
test('détecte les identifiants dans une URL', () => {
  assert.equal(Shield.inspectUrl('https://user:pass@example.com').status, 'blocked');
});
test('signale les domaines IDN et raccourcisseurs', () => {
  assert.equal(Shield.inspectUrl('https://xn--e1afmkfd.example').status, 'warning');
  assert.equal(Shield.inspectUrl('https://bit.ly/abc').status, 'warning');
});
test('un site HTTPS externe reste non vérifié', () => {
  const result = Shield.inspectUrl('https://example.com/path');
  assert.equal(result.status, 'unknown');
  assert.equal(result.safe, false);
});
test('les permissions sont lues sans les demander', async () => {
  const calls = [];
  const result = await Shield.readPermissionStates({ query: async ({name}) => { calls.push(name); return {state:'prompt'}; } });
  assert.equal(calls.length, 4);
  assert.equal(result.camera.state, 'prompt');
});
test('les permissions indisponibles restent explicitement inconnues', async () => {
  const result = await Shield.readPermissionStates({ query: async () => { throw new Error('unsupported'); } });
  assert.equal(result.microphone.state, 'unsupported');
});
test('le centre d’alertes conserve une liste bornée et nettoyable', () => {
  const alerts = Shield.createAlertCenter(2);
  alerts.add('login', 'Connexion inhabituelle', 'warning');
  alerts.add('url', 'URL suspecte', 'critical');
  alerts.add('permission', 'Micro refusé');
  assert.equal(alerts.list().length, 2);
  assert.equal(alerts.list()[0].type, 'permission');
  alerts.clear();
  assert.equal(alerts.list().length, 0);
});
