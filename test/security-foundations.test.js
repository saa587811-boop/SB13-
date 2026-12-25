'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const { identity, sessions, data, server, api } = require('../security');
function base32Decode(value) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'; let bits = '';
  for (const char of value) bits += alphabet.indexOf(char).toString(2).padStart(5, '0');
  const bytes = []; for (let i=0;i+8<=bits.length;i+=8) bytes.push(parseInt(bits.slice(i,i+8),2));
  return Buffer.from(bytes);
}
function totp(secret, counter) {
  const msg = Buffer.alloc(8); msg.writeBigUInt64BE(BigInt(counter));
  const digest = crypto.createHmac('sha1', base32Decode(secret)).update(msg).digest(), offset = digest[digest.length-1]&15;
  return String((digest.readUInt32BE(offset)&0x7fffffff)%1000000).padStart(6,'0');
}
test('identity: password policy and scrypt verification', async () => {
  assert.equal(identity.validatePassword('weak').valid, false);
  const record = await identity.hashPassword('CorrectHorse9Battery');
  assert.equal(await identity.verifyPassword('CorrectHorse9Battery', record), true);
  assert.equal(await identity.verifyPassword('wrong-password', record), false);
});
test('identity: TOTP verifies a valid code and rejects invalid input', () => {
  const secret = 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ', now = 1_700_000_000_000;
  assert.equal(identity.verifyTotp(secret, totp(secret, Math.floor(now/30000)), { now, window: 0 }), true);
  assert.equal(identity.verifyTotp(secret, 'abcdef', { now }), false);
  assert.equal(identity.verifyTotp('INVALID0SECRET', '123456', { now }), false);
  assert.equal(identity.generateTotpSecret().length, 32);
});
test('identity: recovery codes are random and hashed', () => {
  const codes = identity.createRecoveryCodes(5);
  assert.equal(codes.length, 5);
  assert.equal(new Set(codes).size, 5);
  assert.equal(identity.hashRecoveryCode(codes[0]).length, 64);
});
test('session guard hashes ids, expires and revokes sessions', () => {
  let now = 1000; const guard = new sessions.SessionGuard({ ttlMs: 2000, now: () => now });
  const id = guard.issue('user-1');
  assert.equal(guard.verify(id).userId, 'user-1');
  assert.equal(guard.revoke(id), true);
  assert.equal(guard.verify(id), null);
  const second = guard.issue('user-2'); now = 4000;
  assert.equal(guard.verify(second), null);
});
test('cookie parser ignores malformed encoding and duplicate keys', () => {
  const parsed = sessions.parseCookies('sid=%E0%A4%A; theme=dark; theme=light');
  assert.equal(parsed.sid, undefined); assert.equal(parsed.theme, 'dark');
});
test('data fortress encrypts and authenticates data', () => {
  const key = crypto.randomBytes(32), encrypted = data.encrypt('donnée privée', key);
  assert.equal(data.decrypt(encrypted, key), 'donnée privée');
  encrypted.ciphertext = Buffer.from('tampered').toString('base64');
  assert.throws(() => data.decrypt(encrypted, key));
});
test('server fortress sets production HSTS and validates same-origin', () => {
  assert.ok(server.securityHeaders({ production: true })['Strict-Transport-Security']);
  assert.equal(server.securityHeaders({ production: false })['Strict-Transport-Security'], undefined);
  assert.equal(server.isValidHostOrigin('https://app.example.test', 'app.example.test'), true);
  assert.equal(server.isValidHostOrigin('https://evil.test', 'app.example.test'), false);
});
test('API sentinel limits requests and validates body metadata', () => {
  let now = 10_000; const limiter = new api.ApiRateLimiter({ limit: 2, windowMs: 5000, now: () => now });
  assert.equal(limiter.check('ip').allowed, true); assert.equal(limiter.check('ip').allowed, true); assert.equal(limiter.check('ip').allowed, false);
  now += 5001; assert.equal(limiter.check('ip').allowed, true);
  assert.equal(api.validateJsonContentType('application/json; charset=utf-8'), true);
  assert.equal(api.validateContentLength('999999999'), false);
});
