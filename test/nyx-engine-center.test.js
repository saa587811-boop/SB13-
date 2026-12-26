'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { getEngineStatus, runNYX } = require('../lib/nyx-engine-center');

test('NYX remains identifiable even when no provider is configured', () => {
  const status = getEngineStatus({});
  assert.equal(status.identity, 'NYX AI');
  assert.equal(status.configured, false);
});

test('engine status never exposes provider secrets', () => {
  const status = getEngineStatus({ OPENAI_API_KEY: 'secret-value', OPENAI_MODEL: 'test-model' });
  assert.equal(status.configured, true);
  assert.equal(JSON.stringify(status).includes('secret-value'), false);
});

test('NYX falls back to the next configured compatible engine', async () => {
  const env = {
    NYX_ENGINE_ORDER: 'openai,compatible',
    OPENAI_API_KEY: 'first-secret', OPENAI_MODEL: 'first-model',
    NYX_COMPAT_API_KEY: 'second-secret', NYX_COMPAT_MODEL: 'second-model',
    NYX_COMPAT_BASE_URL: 'https://example.test/v1'
  };
  let calls = 0;
  const result = await runNYX([{ role: 'user', content: 'Bonjour' }], {
    env,
    fetchImpl: async (url) => {
      calls++;
      if (url.includes('api.openai.com')) return { ok: false, status: 503, json: async () => ({}) };
      return { ok: true, status: 200, json: async () => ({ choices: [{ message: { content: 'Bonjour depuis le secours.' } }] }) };
    }
  });
  assert.equal(calls, 2);
  assert.equal(result.provider, 'compatible');
  assert.equal(result.fallbackUsed, true);
  assert.equal(result.text, 'Bonjour depuis le secours.');
});
