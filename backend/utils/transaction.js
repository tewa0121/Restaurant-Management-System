const db = require('../config/database');

const RETRYABLE = new Set(['ER_LOCK_DEADLOCK', 'ER_LOCK_WAIT_TIMEOUT']);
const MAX_ATTEMPTS = 3;

async function runOnce(work) {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    const result = await work(connection);
    await connection.commit();
    return result;
  } catch (err) {
    try {
      await connection.rollback();
    } catch (rollbackErr) {
      console.error('Rollback failed:', rollbackErr.message);
    }
    throw err;
  } finally {
    connection.release();
  }
}

// InnoDB can pick one of two concurrent transactions as a deadlock victim. The loser's
// work is rolled back completely, so it is safe to run it again from the start.
// `work` must therefore be free of side effects outside the database connection.
async function withTransaction(work) {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await runOnce(work);
    } catch (err) {
      if (!RETRYABLE.has(err.code) || attempt >= MAX_ATTEMPTS) throw err;
      await new Promise((resolve) => setTimeout(resolve, 20 * attempt + Math.random() * 30));
    }
  }
}

module.exports = { withTransaction };
