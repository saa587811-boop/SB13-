'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { generateKeyPair, exportJWK, SignJWT } = require('jose');
const { createJwtVerifier } = require('./auth');

const USER_ID = '10000000-0000-4000-8000-000000000001';
const ISSUER = 'https://project.supabase.co/auth/v1';
const AUDIENCE = 'authenticated';

test('JWT verifier accepts a real ES256 token signed by the configured JWKS key', async t => {
  const { publicKey, privateKey } = await generateKeyPair('ES256');
  const jwk = await exportJWK(publicKey);
  jwk.kid = 'stories-test-key';
  jwk.alg = 'ES256';
  jwk.use = 'sig';
  const jwksServer = http.createServer((_req, res) => {
    res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=60' });
    res.end(JSON.stringify({ keys: [jwk] }));
  });
  await new Promise(resolve => jwksServer.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => jwksServer.close(resolve)));
  const jwksUrl = 'http://127.0.0.1:' + jwksServer.address().port + '/.well-known/jwks.json';
  const verify = createJwtVerifier({ issuer: ISSUER, audience: AUDIENCE, jwksUrl, algorithms: ['ES256'] });

  async function token({ issuer = ISSUER, audience = AUDIENCE, subject = USER_ID, expires = '2m' } = {}) {
    return new SignJWT({})
      .setProtectedHeader({ alg: 'ES256', kid: 'stories-test-key' })
      .setIssuer(issuer).setAudience(audience).setSubject(subject)
      .setIssuedAt().setExpirationTime(expires).sign(privateKey);
  }

  const accepted = await verify(await token());
  assert.deepEqual(accepted, { userId: USER_ID });

  await assert.rejects(() => verify(token({ issuer: 'https://attacker.invalid' })));
  await assert.rejects(() => verify(token({ audience: 'other-api' })));
  await assert.rejects(() => verify(token({ subject: 'not-a-uuid' })));
  await assert.rejects(() => verify(token({ expires: Math.floor(Date.now() / 1000) - 30 })));
});
