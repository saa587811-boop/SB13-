'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const { verifyBearerToken } = require('./auth');

const secret = 'test-secret-that-is-at-least-thirty-two-characters';
const now = 1_800_000_000;

function token(claims, key = secret, header = { alg: 'HS256', typ: 'JWT' }) {
  const encode = value => Buffer.from(JSON.stringify(value)).toString('base64url');
  const first = encode(header);
  const second = encode(claims);
  const signature = crypto.createHmac('sha256', key).update(first + '.' + second).digest('base64url');
  return 'Bearer ' + first + '.' + second + '.' + signature;
}

test('accepts a correctly signed, unexpired user token', () => {
  const result = verifyBearerToken(token({ sub: 'user-123', exp: now + 60 }), { NYX_JWT_SECRET: secret }, now);
  assert.equal(result.sub, 'user-123');
});

test('rejects a missing or invalid bearer token', () => {
  assert.throws(() => verifyBearerToken('', { NYX_JWT_SECRET: secret }, now), { status: 401 });
  assert.throws(() => verifyBearerToken(token({ sub: 'user-123', exp: now + 60 }, 'wrong-secret'), { NYX_JWT_SECRET: secret }, now), { status: 401 });
});

test('rejects expired tokens and tokens without a subject', () => {
  assert.throws(() => verifyBearerToken(token({ sub: 'user-123', exp: now }), { NYX_JWT_SECRET: secret }, now), { status: 401 });
  assert.throws(() => verifyBearerToken(token({ exp: now + 60 }), { NYX_JWT_SECRET: secret }, now), { status: 401 });
});

test('rejects algorithm confusion and wrong issuer or audience', () => {
  assert.throws(() => verifyBearerToken(token({ sub: 'u', exp: now + 60 }, secret, { alg: 'none' }), { NYX_JWT_SECRET: secret }, now), { status: 401 });
  const good = token({ sub: 'u', exp: now + 60, iss: 'other', aud: 'app' });
  assert.throws(() => verifyBearerToken(good, { NYX_JWT_SECRET: secret, NYX_JWT_ISSUER: 'expected' }, now), { status: 401 });
  assert.throws(() => verifyBearerToken(good, { NYX_JWT_SECRET: secret, NYX_JWT_AUDIENCE: 'expected' }, now), { status: 401 });
});

test('fails closed when the server secret is missing or too short', () => {
  assert.throws(() => verifyBearerToken(token({ sub: 'u', exp: now + 60 }), {}, now), { status: 503 });
});

test('requires a Supabase project URL when Supabase JWT verification is selected', async () => {
  const { verifySupabaseBearerToken } = require('./auth');
  await assert.rejects(verifySupabaseBearerToken('', {}), { status: 503 });
});


test('accepts only a canonical HTTPS Supabase project URL', () => {
  const { getSupabaseIssuer } = require('./auth');
  assert.equal(getSupabaseIssuer('https://project-ref.supabase.co'), 'https://project-ref.supabase.co/auth/v1');
  assert.throws(() => getSupabaseIssuer('https://example.com'), { status: 503 });
  assert.throws(() => getSupabaseIssuer('http://project-ref.supabase.co'), { status: 503 });
  assert.throws(() => getSupabaseIssuer('https://project-ref.supabase.co.evil.example'), { status: 503 });
  assert.throws(() => getSupabaseIssuer('https://user:pass@project-ref.supabase.co'), { status: 503 });
});

test('rejects Supabase JWT verification when the bearer header is missing', async () => {
  const { verifySupabaseBearerToken } = require('./auth');
  await assert.rejects(
    verifySupabaseBearerToken('', { SUPABASE_URL: 'https://project-ref.supabase.co' }),
    { status: 401 }
  );
});
