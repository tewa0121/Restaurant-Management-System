require('dotenv').config();

// Every date boundary ("today", report ranges, promo validity) must mean the restaurant's
// local day, not whatever timezone the host happens to run in. Ethiopia is UTC+3, no DST.
process.env.TZ = process.env.APP_TIMEZONE || 'Africa/Addis_Ababa';

const PLACEHOLDER_SECRETS = ['change-me', 'changeme', 'secret', 'your-secret', 'your_jwt_secret'];
const jwtSecret = process.env.JWT_SECRET || '';
if (!jwtSecret) {
  throw new Error('JWT_SECRET is missing. Set it in backend/.env before starting the server.');
}
if (process.env.NODE_ENV === 'production') {
  if (jwtSecret.length < 32 || PLACEHOLDER_SECRETS.some((p) => jwtSecret.toLowerCase().includes(p))) {
    throw new Error('JWT_SECRET is too weak for production. Use at least 32 random characters (openssl rand -hex 48).');
  }
  if (process.env.SEED_DEMO === 'true') {
    throw new Error('SEED_DEMO=true would create demo accounts with a known password. Disable it in production.');
  }
}

const db = require('./config/database');
const app = require('./app');
const { runMigrations } = require('./config/migrate');
const { purgeOldKeys } = require('./utils/idempotency');

const PORT = Number(process.env.PORT) || 5000;
const HOST = process.env.HOST || 'localhost';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function waitForSchema(maxAttempts = 60, delayMs = 500) {
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      const [[row]] = await db.query('SELECT COUNT(*) AS total FROM roles');
      if (Number(row.total) >= 6) return true;
    } catch (err) {
      if (attempt === maxAttempts) throw err;
    }
    await sleep(delayMs);
  }
  return false;
}

async function start() {
  try {
    await db.query('SELECT 1');
    console.log('MySQL pool verified');

    const ready = await waitForSchema();
    if (!ready) {
      console.warn('Database schema is not fully seeded yet. Continuing anyway.');
    }

    const migrated = await runMigrations();
    if (migrated.length) console.log(`Applied migrations: ${migrated.join(', ')}`);
    await purgeOldKeys().catch(() => {});
    setInterval(() => purgeOldKeys().catch(() => {}), 6 * 60 * 60 * 1000).unref();

    const server = app.listen(PORT, () => {
      console.log(`API running on http://${HOST}:${PORT}`);
    });

    const shutdown = (signal) => {
      console.log(`${signal} received. Closing server...`);
      server.close(async () => {
        try {
          await db.end();
        } catch (err) {
          console.error('Error closing database pool:', err.message);
        }
        process.exit(0);
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (err) {
    console.error('Startup failed:', err.message);
    process.exit(1);
  }
}

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled rejection:', reason);
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught exception:', err);
  process.exit(1); // let nodemon / pm2 restart a clean process
});

start();