'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { bearerToken, createAuthenticator } = require('./auth');
const USER_ID = '10000000-0000-4000-8000-000000000001';

test('bearerToken accepts a single bearer token only', () => {
  assert.equal(bearerToken('Bearer abc.def_123'), 'abc.def_123');
  assert.equal(bearerToken('Basic abc'), null);
  assert.equal(bearerToken('Bearer token with spaces'), null);
  assert.equal(bearerToken(undefined), null);
});
test('missing token is rejected without calling verifier', async () => {
  let verified = false, status, body;
  const authenticate = createAuthenticator({ verifyAccessToken: async () => { verified = true; } });
  const res = { writeHead(code) { status = code; }, end(value) { body = JSON.parse(value); } };
  assert.equal(await authenticate({ headers: {} }, res), null);
  assert.equal(status, 401); assert.equal(verified, false); assert.equal(typeof body.requestId, 'string');
});
test('only the verified UUID principal is propagated', async () => {
  const authenticate = createAuthenticator({ verifyAccessToken: async token => {
    assert.equal(token, 'signed.token'); return { userId: USER_ID, email: 'not-propagated@example.invalid' };
  } });
  const res = { writeHead() { throw Error('unexpected'); }, end() { throw Error('unexpected'); } };
  const principal = await authenticate({ headers: { authorization: 'Bearer signed.token' } }, res);
  assert.equal(principal.userId, USER_ID); assert.equal(Object.hasOwn(principal, 'email'), false);
});
test('invalid principal fails closed', async () => {
  const authenticate = createAuthenticator({ verifyAccessToken: async () => ({ userId: 'not-a-uuid' }), logger: { warn() {} } });
  let status; const res = { writeHead(code) { status = code; }, end() {} };
  assert.equal(await authenticate({ headers: { authorization: 'Bearer token' } }, res), null);
  assert.equal(status, 401);
});
