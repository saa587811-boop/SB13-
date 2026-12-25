'use strict';
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

// The pool must connect as stories_runtime: non-owner, non-superuser, NOBYPASSRLS.
async function withUserTransaction(pool, verifiedUserId, work) {
  if (typeof verifiedUserId !== 'string' || !UUID_RE.test(verifiedUserId)) throw new TypeError('A verified UUID principal is required.');
  if (typeof work !== 'function') throw new TypeError('work must be a function.');
  const client = await pool.connect();
  let open = false;
  try {
    await client.query('BEGIN');
    open = true;
    await client.query("SELECT set_config('app.user_id', $1, true)", [verifiedUserId.toLowerCase()]);
    const result = await work(client);
    await client.query('COMMIT');
    open = false;
    return result;
  } catch (error) {
    if (open) { try { await client.query('ROLLBACK'); } catch { /* preserve original error */ } }
    throw error;
  } finally {
    client.release();
  }
}
module.exports = { withUserTransaction };
