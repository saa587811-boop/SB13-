'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { buildConversationTitle, normalizeLimit } = require('./nyx-memory');

test('builds safe bounded conversation titles', () => {
  assert.equal(buildConversationTitle('  Bonjour\nNYX  '), 'Bonjour NYX');
  assert.equal(buildConversationTitle(''), 'Nouvelle conversation');
  assert.equal(buildConversationTitle('x'.repeat(100)).length, 80);
});

test('normalizes memory query limits', () => {
  assert.equal(normalizeLimit('12', 30, 50), 12);
  assert.equal(normalizeLimit('0', 30, 50), 30);
  assert.equal(normalizeLimit('999', 30, 50), 50);
});
