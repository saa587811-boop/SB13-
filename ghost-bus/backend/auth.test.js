'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { verifyBearerToken, getSupabaseConfig } = require('./auth');

const token = 'eyJhbGciOiJIUzI1NiJ9.' + 'x'.repeat(24) + '.signature';
const env = {
  SUPABASE_URL: 'https://example-project.supabase.co',
  SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_test_key'
};

test('accepts a user token validated by Supabase Auth', async () => {
  let request;
  const result = await verifyBearerToken('Bearer ' + token, env, async (url, options) => {
    request = { url, options };
    return { ok: true, status: 200, json: async () => ({ id: 'user-123', email: 'user@example.test' }) };
  });
  assert.equal(result.sub, 'user-123');
  assert.equal(request.url, 'https://example-project.supabase.co/auth/v1/user');
  assert.equal(request.options.headers.apikey, env.SUPABASE_PUBLISHABLE_KEY);
  assert.equal(request.options.headers.Authorization, 'Bearer ' + token);
  assert.equal(request.options.redirect, 'error');
});

test('rejects missing and malformed bearer tokens without calling Supabase', async () => {
  let called = false;
  const fetchMock = async () => { called = true; };
  await assert.rejects(verifyBearerToken('', env, fetchMock), { status: 401 });
  await assert.rejects(verifyBearerToken('Bearer short', env, fetchMock), { status: 401 });
  assert.equal(called, false);
});

test('rejects tokens refused by Supabase Auth', async () => {
  await assert.rejects(
    verifyBearerToken('Bearer ' + token, env, async () => ({ ok: false, status: 401 })),
    { status: 401 }
  );
});

test('fails closed when Supabase configuration is missing or unsafe', async () => {
  await assert.rejects(verifyBearerToken('Bearer ' + token, {}, async () => {}), { status: 503 });
  assert.throws(() => getSupabaseConfig({ SUPABASE_URL: 'http://example.com', SUPABASE_PUBLISHABLE_KEY: 'key' }), { status: 503 });
  assert.throws(() => getSupabaseConfig({ SUPABASE_URL: 'https://example.com?token=secret', SUPABASE_PUBLISHABLE_KEY: 'key' }), { status: 503 });
});

test('returns a service error when Supabase cannot be reached', async () => {
  await assert.rejects(
    verifyBearerToken('Bearer ' + token, env, async () => { throw new Error('network down'); }),
    { status: 503 }
  );
});

test('rejects malformed successful responses from Supabase', async () => {
  await assert.rejects(
    verifyBearerToken('Bearer ' + token, env, async () => ({ ok: true, status: 200, json: async () => ({}) })),
    { status: 401 }
  );
});
