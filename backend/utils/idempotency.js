const db = require('../config/database');
const AppError = require('./AppError');

const KEY_PATTERN = /^[A-Za-z0-9_-]{8,80}$/;

// Runs `work` at most once per (user, Idempotency-Key). A retry with the same key
// gets the original result back instead of repeating the side effects (for example,
// a customer double-tapping "Place order" or a flaky mobile connection resending it).
async function withIdempotency(userId, key, work) {
  if (!key) return { value: await work(), replayed: false };
  if (!KEY_PATTERN.test(key)) {
    throw new AppError('Idempotency-Key must be 8-80 letters, digits, "-" or "_".', 422, 'VALIDATION_ERROR');
  }

  const [claim] = await db.query('INSERT IGNORE INTO idempotency_keys (user_id, idem_key) VALUES (?, ?)', [userId, key]);
  if (claim.affectedRows === 0) {
    const [[row]] = await db.query('SELECT result_json FROM idempotency_keys WHERE user_id = ? AND idem_key = ?', [userId, key]);
    if (row && row.result_json) return { value: JSON.parse(row.result_json), replayed: true };
    throw new AppError('This request is already being processed. Please wait a moment.', 409, 'REQUEST_IN_PROGRESS');
  }

  try {
    const value = await work();
    await db.query('UPDATE idempotency_keys SET result_json = ? WHERE user_id = ? AND idem_key = ?', [JSON.stringify(value), userId, key]);
    return { value, replayed: false };
  } catch (err) {
    // A failed attempt must not block the client from trying again with the same key.
    await db.query('DELETE FROM idempotency_keys WHERE user_id = ? AND idem_key = ?', [userId, key]).catch(() => {});
    throw err;
  }
}

async function purgeOldKeys() {
  await db.query('DELETE FROM idempotency_keys WHERE created_at < (NOW() - INTERVAL 2 DAY)');
}

module.exports = { withIdempotency, purgeOldKeys };
