const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const AppError = require('../utils/AppError');
const { logActivity } = require('../utils/activityLog');
const { jwtSecret } = require('../config/auth');
const { getProvider, providerNames, redirectUri } = require('../config/oauth');
const UserModel = require('../models/userModel');
const AuthService = require('./authService');

const STATE_TTL_SECONDS = 10 * 60;
const TICKET_TTL_SECONDS = 60;
const MICROSOFT_PERSONAL_TENANT = '9188040d-6c67-4c5b-b112-36a304b66dad';

// Tickets are single use (best effort, per process).
const usedTickets = new Map();
const rememberTicket = (jti, expSeconds) => {
  const now = Date.now();
  usedTickets.forEach((exp, key) => {
    if (exp <= now) usedTickets.delete(key);
  });
  usedTickets.set(jti, expSeconds * 1000);
};

const sameString = (a, b) => {
  const left = Buffer.from(String(a || ''));
  const right = Buffer.from(String(b || ''));
  return left.length === right.length && left.length > 0 && crypto.timingSafeEqual(left, right);
};

function requireProvider(name) {
  if (!providerNames().includes(name)) {
    throw new AppError('Unknown sign-in provider.', 404, 'UNKNOWN_PROVIDER');
  }
  const provider = getProvider(name);
  if (!provider.configured) {
    throw new AppError(`${provider.label} sign-in is not set up on this server yet.`, 503, 'PROVIDER_NOT_CONFIGURED');
  }
  return provider;
}

const providers = () =>
  providerNames().reduce((all, name) => ({ ...all, [name]: getProvider(name).configured }), {});

// Step 1: where to send the browser. `nonce` must also be stored in a cookie by
// the caller so the callback can prove it is the same browser.
function buildAuthorizeUrl(name, { remember = false } = {}) {
  const provider = requireProvider(name);
  const nonce = crypto.randomBytes(16).toString('hex');
  const state = jwt.sign({ p: name, n: nonce, r: Boolean(remember) }, jwtSecret, {
    audience: 'oauth-state',
    expiresIn: STATE_TTL_SECONDS,
  });

  const url = new URL(provider.authorizeUrl);
  url.searchParams.set('client_id', provider.config.clientId);
  url.searchParams.set('redirect_uri', redirectUri(name));
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('scope', provider.scope);
  url.searchParams.set('state', state);
  url.searchParams.set('nonce', nonce);
  if (provider.responseMode) url.searchParams.set('response_mode', provider.responseMode);
  if (name === 'google') url.searchParams.set('prompt', 'select_account');
  return { url: url.toString(), nonce };
}

function appleClientSecret({ clientId, teamId, keyId, privateKey }) {
  return jwt.sign({}, privateKey, {
    algorithm: 'ES256',
    expiresIn: 300,
    audience: 'https://appleid.apple.com',
    issuer: teamId,
    subject: clientId,
    keyid: keyId,
  });
}

async function exchangeCode(provider, code) {
  const { config } = provider;
  const body = new URLSearchParams({
    grant_type: 'authorization_code',
    code,
    redirect_uri: redirectUri(provider.name),
    client_id: config.clientId,
    client_secret: provider.name === 'apple' ? appleClientSecret(config) : config.clientSecret,
  });

  let response;
  try {
    response = await fetch(provider.tokenUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
      body,
      signal: AbortSignal.timeout(10000),
    });
  } catch {
    throw new AppError(`Could not reach ${provider.label}. Please try again.`, 502, 'PROVIDER_UNREACHABLE');
  }

  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload || !payload.id_token) {
    throw new AppError(`${provider.label} did not accept the sign-in. Please try again.`, 401, 'PROVIDER_REJECTED');
  }
  return payload.id_token;
}

// The id_token arrives straight from the provider's token endpoint over TLS,
// which OpenID Connect Core (3.1.3.7) accepts without a separate signature
// check. Every claim that matters is still validated below.
function decodeIdToken(idToken) {
  const parts = String(idToken).split('.');
  if (parts.length !== 3) throw new AppError('Invalid sign-in response.', 401, 'INVALID_ID_TOKEN');
  try {
    return JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
  } catch {
    throw new AppError('Invalid sign-in response.', 401, 'INVALID_ID_TOKEN');
  }
}

const isTrue = (value) => value === true || value === 'true' || value === 1 || value === '1';

function validateClaims(provider, claims, nonce) {
  const bad = (message = 'Sign-in could not be verified. Please try again.') =>
    new AppError(message, 401, 'INVALID_ID_TOKEN');

  const audiences = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
  if (!audiences.includes(provider.config.clientId)) throw bad();
  if (!claims.exp || claims.exp * 1000 <= Date.now()) throw bad();
  if (!sameString(claims.nonce, nonce)) throw bad();

  const iss = String(claims.iss || '');
  if (provider.name === 'google' && !['https://accounts.google.com', 'accounts.google.com'].includes(iss)) throw bad();
  if (provider.name === 'apple' && iss !== 'https://appleid.apple.com') throw bad();
  if (provider.name === 'microsoft') {
    const tenant = provider.config.tenant;
    const generic = ['common', 'organizations', 'consumers'].includes(tenant);
    const expected = `https://login.microsoftonline.com/${generic ? claims.tid : tenant}/v2.0`;
    if (!claims.tid || iss !== expected) throw bad();
  }

  const email = String(claims.email || claims.preferred_username || '').trim().toLowerCase();
  if (!email || !email.includes('@')) {
    throw new AppError(`${provider.label} did not share an email address, so we cannot sign you in.`, 400, 'NO_EMAIL');
  }

  // Only trust an email address the provider says it has verified; otherwise
  // someone could claim another person's account by typing their address.
  const verified =
    provider.name === 'microsoft'
      ? isTrue(claims.xms_edov) || claims.tid === MICROSOFT_PERSONAL_TENANT
      : isTrue(claims.email_verified);
  if (!verified) {
    throw new AppError(`Your ${provider.label} email address is not verified.`, 403, 'EMAIL_NOT_VERIFIED');
  }

  return { email, name: String(claims.name || '').trim() };
}

// Apple sends the person's name only once, as a JSON "user" form field.
function appleNameFrom(userField) {
  if (!userField) return '';
  try {
    const parsed = typeof userField === 'string' ? JSON.parse(userField) : userField;
    return [parsed?.name?.firstName, parsed?.name?.lastName].filter(Boolean).join(' ').trim();
  } catch {
    return '';
  }
}

// Step 2: the provider sent the browser back. Returns a one-minute ticket the
// frontend swaps for a normal session (so no login token ever sits in a URL).
async function handleCallback(name, params, cookieNonce, req) {
  const provider = requireProvider(name);

  if (params.error) {
    const cancelled = ['access_denied', 'user_cancelled_authorize'].includes(params.error);
    throw new AppError(
      cancelled ? 'Sign-in was cancelled.' : `${provider.label} sign-in failed. Please try again.`,
      400,
      'PROVIDER_ERROR'
    );
  }
  if (!params.code || !params.state) throw new AppError('Invalid sign-in response.', 400, 'INVALID_CALLBACK');

  let state;
  try {
    state = jwt.verify(String(params.state), jwtSecret, { audience: 'oauth-state' });
  } catch {
    throw new AppError('This sign-in link expired. Please try again.', 400, 'INVALID_STATE');
  }
  if (state.p !== name || !sameString(state.n, cookieNonce)) {
    throw new AppError('This sign-in link is not valid for this browser. Please try again.', 400, 'INVALID_STATE');
  }

  const idToken = await exchangeCode(provider, String(params.code));
  const claims = decodeIdToken(idToken);
  const profile = validateClaims(provider, claims, state.n);
  const fullName = profile.name || appleNameFrom(params.user);

  const { user, created } = await AuthService.findOrCreateSocialUser(
    { email: profile.email, fullName, provider: provider.label },
    req
  );

  return jwt.sign({ p: name, r: state.r }, jwtSecret, {
    audience: 'oauth-ticket',
    subject: String(user.id),
    jwtid: crypto.randomUUID(),
    expiresIn: TICKET_TTL_SECONDS,
  });
}

// Step 3: the frontend trades the ticket for the same { token, user } a password
// login returns.
async function exchangeTicket(ticket, req) {
  let payload;
  try {
    payload = jwt.verify(String(ticket), jwtSecret, { audience: 'oauth-ticket' });
  } catch {
    throw new AppError('This sign-in has expired. Please try again.', 401, 'INVALID_TICKET');
  }
  if (usedTickets.has(payload.jti)) {
    throw new AppError('This sign-in was already used. Please try again.', 401, 'INVALID_TICKET');
  }
  rememberTicket(payload.jti, payload.exp);

  const user = await UserModel.findById(Number(payload.sub));
  if (!user || !user.is_active) {
    throw new AppError('This account has been deactivated. Please contact an administrator.', 403, 'ACCOUNT_INACTIVE');
  }

  const result = await AuthService.startSession(user, Boolean(payload.r), req);
  logActivity({
    userId: user.id,
    action: `User logged in with ${getProvider(payload.p)?.label || 'a social account'}`,
    activityType: 'auth',
    entityType: 'user',
    entityId: user.id,
    ip: req.ip,
  });
  return result;
}

module.exports = {
  providers,
  buildAuthorizeUrl,
  handleCallback,
  exchangeTicket,
  // exported for tests
  validateClaims,
  decodeIdToken,
};
