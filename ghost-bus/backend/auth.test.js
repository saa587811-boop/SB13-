'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const { issueDeviceToken, verifyBearerToken } = require('./auth');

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

test('issues a short-lived signed token for a valid device id', () => {
  const deviceId = '123e4567-e89b-42d3-a456-426614174000';
  const issued = issueDeviceToken(deviceId, { NYX_JWT_SECRET: secret }, now);
  const verified = verifyBearerToken('Bearer ' + issued, { NYX_JWT_SECRET: secret }, now);
  assert.equal(verified.sub, 'device:' + deviceId);
  assert.equal(verified.claims.exp, now + 3600);
});

test('refuses device tokens without a server-side signing secret or valid device id', () => {
  assert.throws(() => issueDeviceToken('123e4567-e89b-42d3-a456-426614174000', {}, now), { status: 503 });
  assert.throws(() => issueDeviceToken('not-a-device-id', { NYX_JWT_SECRET: secret }, now), { status: 400 });
});
