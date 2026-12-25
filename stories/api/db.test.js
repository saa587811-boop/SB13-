'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { withUserTransaction } = require('./db');
const USER_ID = '10000000-0000-4000-8000-000000000001';
function fakePool() {
  const calls = []; let released = false;
  return { calls, get released() { return released; }, async connect() {
    return { async query(sql, params) { calls.push({ sql, params }); return { rows: [] }; }, release() { released = true; } };
  } };
}
test('binds identity transaction-locally before application queries', async () => {
  const pool = fakePool();
  const result = await withUserTransaction(pool, USER_ID, async client => { await client.query('SELECT 1'); return 'ok'; });
  assert.equal(result, 'ok');
  assert.deepEqual(pool.calls.map(x => x.sql), ['BEGIN', "SELECT set_config('app.user_id', $1, true)", 'SELECT 1', 'COMMIT']);
  assert.deepEqual(pool.calls[1].params, [USER_ID]); assert.equal(pool.released, true);
});
test('rolls back and releases connection when work fails', async () => {
  const pool = fakePool();
  await assert.rejects(() => withUserTransaction(pool, USER_ID, async () => { throw Error('handler failed'); }), /handler failed/);
  assert.equal(pool.calls.at(-1).sql, 'ROLLBACK'); assert.equal(pool.released, true);
});
test('rejects unverified or malformed identity before connecting', async () => {
  let connected = false;
  const pool = { async connect() { connected = true; throw Error('must not connect'); } };
  await assert.rejects(() => withUserTransaction(pool, 'client-user-id', async () => {}), /verified UUID/);
  assert.equal(connected, false);
});
