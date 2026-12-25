'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { createStoriesServer, createStoriesRuntime } = require('./server');
function mockPool() {
  const calls = [];
  return { calls, async connect() {
    return { async query(sql, params) {
      calls.push({ sql, params });
      if (['BEGIN', 'COMMIT', 'ROLLBACK'].includes(sql)) return { rows: [], rowCount: 0 };
      if (sql.includes('INSERT INTO stories_posts')) return { rows: [{ id: '30000000-0000-4000-8000-000000000003', body: params[1] }], rowCount: 1 };
      return { rows: [], rowCount: 0 };
    }, release() {} };
  } };
}
async function request(server, path, options = {}) {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  try { return await fetch('http://127.0.0.1:' + server.address().port + path, options); }
  finally { await new Promise(resolve => server.close(resolve)); }
}
test('health endpoint is public and does not start a DB transaction', async () => {
  const pool = mockPool();
  const server = createStoriesServer({ pool, authenticate: async () => { throw Error('unexpected auth'); } });
  const response = await request(server, '/health');
  assert.equal(response.status, 200);
  assert.equal((await response.json()).status, 'ok');
  assert.equal(pool.calls.length, 0);
});
test('protected profile route rejects unauthenticated callers before database access', async () => {
  const pool = mockPool();
  const server = createStoriesServer({ pool, authenticate: async (_req, res) => { res.writeHead(401); res.end(); return null; } });
  const response = await request(server, '/v1/me/profile');
  assert.equal(response.status, 401);
  assert.equal(pool.calls.length, 0);
});
test('post author comes from verified JWT principal, not client user_id', async () => {
  const pool = mockPool(), userId = '10000000-0000-4000-8000-000000000001';
  const server = createStoriesServer({ pool, authenticate: async () => ({ userId }) });
  const response = await request(server, '/v1/posts', { method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user_id: '20000000-0000-4000-8000-000000000002', body: 'Hello Stories' }) });
  assert.equal(response.status, 201);
  assert.equal(pool.calls.some(x => x.sql.includes("set_config('app.user_id', $1, true)") && x.params[0] === userId), true);
  assert.equal(pool.calls.some(x => x.sql.includes('INSERT INTO stories_posts') && x.params[0] === userId), true);
});
test('runtime refuses missing secrets and non-HTTPS JWKS', () => {
  assert.throws(() => createStoriesRuntime({}), /Missing required environment/);
  assert.throws(() => createStoriesRuntime({ STORIES_DATABASE_URL: 'postgres://localhost/stories',
    STORIES_JWT_ISSUER: 'https://project.supabase.co/auth/v1', STORIES_JWT_AUDIENCE: 'authenticated',
    STORIES_JWKS_URL: 'http://project.supabase.co/auth/v1/.well-known/jwks.json' }), /must use HTTPS/);
});
