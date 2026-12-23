const fs = require('fs');
const path = require('path');
const db = require('./database');

const MIGRATIONS_DIR = path.join(__dirname, '..', 'migrations');
// 1061 duplicate key name, 1060 duplicate column, 1050 table exists: the change is already in place.
const ALREADY_APPLIED = new Set(['ER_DUP_KEYNAME', 'ER_DUP_FIELDNAME', 'ER_TABLE_EXISTS_ERROR']);

const splitStatements = (sql) =>
  sql
    .split('\n')
    .filter((line) => !line.trim().startsWith('--'))
    .join('\n')
    .split(/;\s*(?:\n|$)/)
    .map((s) => s.trim())
    .filter(Boolean);

// Applies every migrations/NNN_name.sql that has not run yet, in filename order.
// Each file is recorded in schema_migrations so it runs exactly once per database.
async function runMigrations() {
  await db.query(`CREATE TABLE IF NOT EXISTS schema_migrations (
    name VARCHAR(190) PRIMARY KEY,
    applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`);
  const [done] = await db.query('SELECT name FROM schema_migrations');
  const applied = new Set(done.map((r) => r.name));
  const files = fs.readdirSync(MIGRATIONS_DIR).filter((f) => /^\d+_.+\.sql$/.test(f)).sort();

  const ran = [];
  for (const file of files) {
    if (applied.has(file)) continue;
    const statements = splitStatements(fs.readFileSync(path.join(MIGRATIONS_DIR, file), 'utf8'));
    for (const statement of statements) {
      try {
        await db.query(statement);
      } catch (err) {
        if (!ALREADY_APPLIED.has(err.code)) {
          throw new Error(`Migration ${file} failed: ${err.message}\nStatement: ${statement.slice(0, 200)}`);
        }
      }
    }
    await db.query('INSERT INTO schema_migrations (name) VALUES (?)', [file]);
    ran.push(file);
  }
  return ran;
}

module.exports = { runMigrations };
