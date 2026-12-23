process.env.NODE_ENV = 'test';
require('dotenv').config();
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret';

const request = require('supertest');
const app = require('../app');
const db = require('../config/database');

// On a fresh database the schema is created asynchronously at import time, so wait for it.
beforeAll(async () => {
  for (let i = 0; i < 80; i += 1) {
    try {
      const [[row]] = await db.query('SELECT COUNT(*) AS total FROM roles');
      if (Number(row.total) >= 6) return;
    } catch (err) {
      // schema not created yet
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
}, 60000);

afterAll(async () => {
  await db.end();
});

describe('health', () => {
  it('GET /api/health returns ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});

describe('auth', () => {
  it('rejects wrong credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nobody@example.com', password: 'wrong-pass-123' });
    expect(res.status).toBe(401);
  });

  it('blocks a protected route without a token', async () => {
    const res = await request(app).get('/api/orders');
    expect(res.status).toBe(401);
  });
});