/* Creates the first administrator account. Works in production (unlike SEED_DEMO).
 *
 *   ADMIN_EMAIL=owner@example.com ADMIN_PASSWORD='Str0ngPassw0rd' ADMIN_NAME='Abebe Kebede' npm run create-admin
 *
 * The password is read from the environment so it never lands in shell history as an argument.
 */
require('dotenv').config();
const bcrypt = require('bcryptjs');
const db = require('../config/database');
const { restaurantId, bcryptRounds } = require('../config/auth');
const { passwordProblem } = require('../utils/validate');

const fail = (message) => {
  console.error(`create-admin: ${message}`);
  process.exitCode = 1;
};

async function waitForSchema() {
  for (let i = 0; i < 120; i += 1) {
    try {
      const [[row]] = await db.query('SELECT COUNT(*) AS total FROM roles');
      if (Number(row.total) >= 6) return true;
    } catch {
      // schema is still being created on first start
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  return false;
}

async function main() {
  const email = String(process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || '';
  const fullName = String(process.env.ADMIN_NAME || 'System Administrator').trim();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail('set ADMIN_EMAIL to a valid email address.');
  const problem = passwordProblem(password);
  if (problem) return fail(`ADMIN_PASSWORD ${problem}.`);
  if (!(await waitForSchema())) return fail('the database schema is not ready. Check the DB_* settings.');

  const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
  if (existing.length) return fail(`a user with email ${email} already exists.`);

  let username = email.split('@')[0].replace(/[^a-z0-9._-]/g, '').slice(0, 40) || 'admin';
  const [taken] = await db.query('SELECT id FROM users WHERE username = ?', [username]);
  if (taken.length) username = `${username}${Date.now().toString().slice(-5)}`;

  const [firstName, ...rest] = fullName.split(/\s+/);
  const lastName = rest.join(' ') || 'Admin';
  const hash = await bcrypt.hash(password, bcryptRounds);

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const [created] = await conn.query(
      'INSERT INTO users (restaurant_id, username, email, password_hash, full_name, is_active) VALUES (?, ?, ?, ?, ?, TRUE)',
      [restaurantId, username, email, hash, fullName]
    );
    const userId = created.insertId;
    await conn.query('INSERT INTO user_roles (user_id, role_id) SELECT ?, id FROM roles WHERE name = ?', [userId, 'Admin']);
    await conn.query(
      `INSERT INTO employees (restaurant_id, user_id, employee_code, first_name, last_name, position, department, hire_date)
       VALUES (?, ?, ?, ?, ?, 'Administrator', 'Management', CURDATE())`,
      [restaurantId, userId, `ADM-${userId}`, firstName, lastName]
    );
    await conn.commit();
    console.log(`Administrator created: ${email}. Sign in, then change the password from your profile if it was shared.`);
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

main()
  .catch((err) => fail(err.message))
  .finally(() => db.end());
