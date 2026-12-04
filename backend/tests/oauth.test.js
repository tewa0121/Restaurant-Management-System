process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret';
process.env.GOOGLE_CLIENT_ID = 'gid';
process.env.GOOGLE_CLIENT_SECRET = 'gsecret';
process.env.OAUTH_REDIRECT_BASE = 'http://localhost:5000';
process.env.APP_URL = 'http://localhost:3000';

jest.mock('../utils/activityLog', () => ({ logActivity: jest.fn() }));
jest.mock('../utils/transaction', () => ({ withTransaction: async (fn) => fn({}) }));

const jwt = require('jsonwebtoken');
const UserModel = require('../models/userModel');
const controller = require('../controllers/authController');
const OAuthService = require('../services/oauthService');

const users = [{ id: 5, email: 'ann@example.com', username: 'ann', full_name: 'Ann', is_active: 1 }];

beforeAll(() => {
  jest.spyOn(UserModel, 'findByEmail').mockImplementation(async (e) => users.find((u) => u.email === e) || null);
  jest.spyOn(UserModel, 'findById').mockImplementation(async (id) => users.find((u) => u.id === id) || null);
  jest.spyOn(UserModel, 'getRoleNames').mockResolvedValue(['Customer']);
  jest.spyOn(UserModel, 'getEmployeeByUserId').mockResolvedValue(null);
  jest.spyOn(UserModel, 'getCustomerByUserId').mockResolvedValue({ id: 9 });
  jest.spyOn(UserModel, 'createSession').mockResolvedValue();
  jest.spyOn(UserModel, 'updateLastLogin').mockResolvedValue();
});

const makeRes = () => {
  const res = { cookies: {} };
  res.cookie = (name, value, options) => { res.cookies[name] = { value, options }; };
  res.clearCookie = () => {};
  res.redirect = (status, location) => { res.status = status; res.location = location; };
  return res;
};

const idToken = (claims) => ['h', Buffer.from(JSON.stringify(claims)).toString('base64url'), 's'].join('.');

async function startAndCallback(claimsOver = {}, { cookieOverride } = {}) {
  const start = makeRes();
  controller.oauthStart({ params: { provider: 'google' }, query: { remember: '1' } }, start);
  const authUrl = new URL(start.location);
  const nonce = start.cookies.oauth_nonce.value;
  const claims = {
    iss: 'https://accounts.google.com', aud: 'gid', nonce, email: 'ann@example.com',
    email_verified: true, exp: Math.floor(Date.now() / 1000) + 600, ...claimsOver,
  };
  global.fetch = jest.fn(async () => ({ ok: true, json: async () => ({ id_token: idToken(claims) }) }));
  const res = makeRes();
  await controller.oauthCallback(
    {
      params: { provider: 'google' },
      query: { code: 'abc', state: authUrl.searchParams.get('state') },
      body: {},
      headers: { cookie: `oauth_nonce=${cookieOverride || nonce}` },
      ip: '127.0.0.1',
    },
    res
  );
  return { authUrl, res };
}

describe('social login', () => {
  it('reports which providers are configured', () => {
    expect(OAuthService.providers()).toEqual({ google: true, microsoft: false, apple: false });
  });

  it('redirects to Google with state, nonce and the callback URL', () => {
    const res = makeRes();
    controller.oauthStart({ params: { provider: 'google' }, query: {} }, res);
    const url = new URL(res.location);
    expect(url.origin).toBe('https://accounts.google.com');
    expect(url.searchParams.get('redirect_uri')).toBe('http://localhost:5000/api/auth/oauth/google/callback');
    expect(url.searchParams.get('nonce')).toBe(res.cookies.oauth_nonce.value);
    expect(res.cookies.oauth_nonce.options.httpOnly).toBe(true);
  });

  it('turns a verified Google sign-in into a one-time ticket, then a session', async () => {
    const { res } = await startAndCallback();
    expect(res.status).toBe(303);
    const ticket = new URLSearchParams(new URL(res.location).hash.slice(1)).get('oauth_ticket');
    expect(ticket).toBeTruthy();

    const session = await OAuthService.exchangeTicket(ticket, { ip: '127.0.0.1', get: () => 'jest' });
    expect(session.user.email).toBe('ann@example.com');
    expect(jwt.verify(session.token, process.env.JWT_SECRET).sub).toBe('5');

    await expect(OAuthService.exchangeTicket(ticket, { ip: '127.0.0.1', get: () => 'jest' })).rejects.toThrow(/already used/);
  });

  it.each([
    ['a different browser', {}, { cookieOverride: 'someone-else' }, /not valid for this browser/],
    ['the wrong audience', { aud: 'evil' }, {}, /could not be verified/],
    ['a wrong nonce', { nonce: 'zzz' }, {}, /could not be verified/],
    ['an unverified email', { email_verified: false }, {}, /not verified/],
    ['an expired token', { exp: 1 }, {}, /could not be verified/],
  ])('rejects %s', async (_label, claims, opts, message) => {
    const { res } = await startAndCallback(claims, opts);
    expect(new URL(res.location).searchParams.get('oauth_error')).toMatch(message);
    expect(new URL(res.location).hash).toBe('');
  });

  it('explains when a provider is not configured', () => {
    const res = makeRes();
    controller.oauthStart({ params: { provider: 'apple' }, query: {} }, res);
    expect(new URL(res.location).searchParams.get('oauth_error')).toMatch(/not set up/);
  });
});
