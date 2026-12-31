const db = require('./database');

// Every database change after the base schema lives here, in order. Each entry runs exactly once
// per database and is recorded in the schema_migrations table. To change the schema later, APPEND a
// new entry; never edit or reorder one that has already shipped.
//
// The migrations are kept in this file (not in separate .sql files) so a partial copy of the
// project cannot leave the server without them.
const MIGRATIONS = [
  {
    name: '001_performance_indexes',
    // Range scans on dates were full-table scans. These back the "col >= ? AND col < ? + INTERVAL 1 DAY"
    // filters used by dashboards and reports.
    statements: [
      'CREATE INDEX idx_payments_paid_at ON payments(paid_at)',
      'CREATE INDEX idx_invoices_generated_at ON invoices(generated_at)',
      'CREATE INDEX idx_orders_restaurant_ordered ON orders(restaurant_id, ordered_at)',
      'CREATE INDEX idx_refunds_processed_at ON refunds(processed_at)',
      'CREATE INDEX idx_stock_movements_created ON stock_movements(created_at)',
    ],
  },
  {
    name: '002_idempotency_keys',
    // Lets a client retry "place order" safely: the same Idempotency-Key returns the original order.
    statements: [
      `CREATE TABLE IF NOT EXISTS idempotency_keys (
        id BIGINT PRIMARY KEY AUTO_INCREMENT,
        user_id BIGINT NOT NULL,
        idem_key VARCHAR(80) NOT NULL,
        result_json LONGTEXT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY uq_idempotency_user_key (user_id, idem_key),
        KEY idx_idempotency_created (created_at)
      )`,
    ],
  },
  {
    name: '003_invoice_refund_history',
    // Refunds used to overwrite invoices.total, losing the original billed amount.
    statements: [
      'ALTER TABLE invoices ADD COLUMN original_total DECIMAL(12,2) NULL',
      'ALTER TABLE invoices ADD COLUMN refunded_total DECIMAL(12,2) NOT NULL DEFAULT 0',
    ],
  },
];

// The change is already in place (duplicate index name, duplicate column, table exists).
const ALREADY_APPLIED = new Set(['ER_DUP_KEYNAME', 'ER_DUP_FIELDNAME', 'ER_TABLE_EXISTS_ERROR']);

async function runMigrations() {
  await db.query(`CREATE TABLE IF NOT EXISTS schema_migrations (
    name VARCHAR(190) PRIMARY KEY,
    applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`);
  const [done] = await db.query('SELECT name FROM schema_migrations');
  // Older installs recorded the file name ("001_x.sql"); treat both spellings as applied.
  const applied = new Set(done.map((row) => row.name.replace(/\.sql$/, '')));

  const ran = [];
  for (const migration of MIGRATIONS) {
    if (applied.has(migration.name)) continue;
    for (const statement of migration.statements) {
      try {
        await db.query(statement);
      } catch (err) {
        if (!ALREADY_APPLIED.has(err.code)) {
          throw new Error(`Migration ${migration.name} failed: ${err.message}\nStatement: ${statement.slice(0, 200)}`);
        }
      }
    }
    await db.query('INSERT INTO schema_migrations (name) VALUES (?)', [migration.name]);
    ran.push(migration.name);
  }
  return ran;
}

// Columns/tables the application code reads directly. If any is missing the API would fail later
// with confusing 500 errors, so start-up verifies them.
const REQUIRED_SCHEMA = [
  { table: 'invoices', column: 'original_total' },
  { table: 'invoices', column: 'refunded_total' },
  { table: 'idempotency_keys', column: 'idem_key' },
];

async function missingSchema() {
  const [rows] = await db.query(
    `SELECT table_name AS t, column_name AS c FROM information_schema.columns
     WHERE table_schema = DATABASE() AND table_name IN (?)`,
    [[...new Set(REQUIRED_SCHEMA.map((r) => r.table))]]
  );
  const present = new Set(rows.map((r) => `${r.t}.${r.c}`));
  return REQUIRED_SCHEMA.filter((r) => !present.has(`${r.table}.${r.column}`)).map((r) => `${r.table}.${r.column}`);
}

// Applies pending migrations, then proves the schema is complete. A database whose
// schema_migrations table says "done" while the columns are actually missing (for example a
// partially restored copy) is repaired by re-running the migrations, which are safe to repeat.
async function ensureSchema() {
  const ran = await runMigrations();
  let missing = await missingSchema();
  if (missing.length) {
    console.warn(`Database schema is missing ${missing.join(', ')}. Re-running migrations to repair it...`);
    await db.query('DELETE FROM schema_migrations');
    ran.push(...(await runMigrations()));
    missing = await missingSchema();
  }
  if (missing.length) {
    throw new Error(
      `The database is missing ${missing.join(', ')} and could not be repaired automatically. ` +
        'Check that the database user may run ALTER TABLE / CREATE INDEX, then restart the server.'
    );
  }
  return ran;
}

module.exports = { runMigrations, ensureSchema, MIGRATIONS };