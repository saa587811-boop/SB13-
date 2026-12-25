'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {
  configuredEngines, getEngineHealth, resetEngineHealth
} = require('./nyx-engine-manager');

test('ignores providers without both a key and a model', () => {
  const engines = configuredEngines({
    OPENAI_API_KEY: 'test-key',
    OPENAI_MODEL: 'test-model',
    ANTHROPIC_API_KEY: 'anthropic-key'
  });
  assert.deepEqual(engines.map(engine => engine.name), ['openai']);
});

test('respects configured engine order and removes duplicates', () => {
  const engines = configuredEngines({
    NYX_ENGINE_ORDER: 'google,openai,google,anthropic',
    GOOGLE_AI_API_KEY: 'g-key',
    GOOGLE_AI_MODEL: 'g-model',
    OPENAI_API_KEY: 'o-key',
    OPENAI_MODEL: 'o-model',
    ANTHROPIC_API_KEY: 'a-key',
    ANTHROPIC_MODEL: 'a-model'
  });
  assert.deepEqual(engines.map(engine => engine.name), ['google', 'openai', 'anthropic']);
});

test('does not expose a provider when no credentials are configured', () => {
  assert.deepEqual(configuredEngines({}), []);
});

test('reports provider health without exposing credentials', () => {
  resetEngineHealth();
  assert.deepEqual(getEngineHealth('openai'), {
    state: 'available', consecutiveFailures: 0, lastSuccessAt: null, lastFailureAt: null
  });
});
