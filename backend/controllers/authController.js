const AuthService = require('../services/authService');
const OAuthService = require('../services/oauthService');
const { frontendUrl } = require('../config/oauth');
const asyncHandler = require('../utils/asyncHandler');

exports.login = asyncHandler(async (req, res) => {
  const result = await AuthService.login(req.body, req);
  res.status(200).json({ success: true, ...result });
});

exports.register = asyncHandler(async (req, res) => {
  const result = await AuthService.register(req.body, req);
  res.status(201).json({ success: true, ...result });
});

exports.me = asyncHandler(async (req, res) => {
  const user = await AuthService.getProfile(req.user.id);
  res.status(200).json({ success: true, user });
});

exports.updateProfile = asyncHandler(async (req, res) => {
  const user = await AuthService.updateProfile(req.user.id, req.body);
  res.status(200).json({ success: true, message: 'Profile updated successfully.', user });
});

exports.changePassword = asyncHandler(async (req, res) => {
  const result = await AuthService.changePassword(req.user.id, req.user.sessionId, req.body);
  res.status(200).json({ success: true, ...result });
});

exports.forgotPassword = asyncHandler(async (req, res) => {
  const result = await AuthService.forgotPassword(req.body);
  res.status(200).json({ success: true, ...result });
});

exports.resetPassword = asyncHandler(async (req, res) => {
  const result = await AuthService.resetPassword(req.body);
  res.status(200).json({ success: true, ...result });
});

exports.logout = asyncHandler(async (req, res) => {
  const result = await AuthService.logout(req.user.sessionId, req.user.id);
  res.status(200).json({ success: true, ...result });
});

// ---- Social login (Google / Microsoft / Apple) ----

const NONCE_COOKIE = 'oauth_nonce';

const readCookie = (req, name) => {
  const header = req.headers.cookie || '';
  const match = header.split(';').map((part) => part.trim()).find((part) => part.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.slice(name.length + 1)) : '';
};

const nonceCookieOptions = (req, provider) => ({
  httpOnly: true,
  path: '/api/auth/oauth',
  maxAge: 10 * 60 * 1000,
  // Apple posts back from another site, which needs SameSite=None (and HTTPS).
  sameSite: provider === 'apple' ? 'none' : 'lax',
  secure: provider === 'apple' || req.secure || process.env.NODE_ENV === 'production',
});

const sendToLogin = (res, params) => {
  const url = new URL(`${frontendUrl()}/admin`);
  if (params.error) url.searchParams.set('oauth_error', params.error);
  if (params.ticket) url.hash = `oauth_ticket=${params.ticket}`;
  res.redirect(303, url.toString());
};

exports.oauthProviders = (req, res) => {
  res.status(200).json({ success: true, providers: OAuthService.providers() });
};

exports.oauthStart = (req, res) => {
  const provider = req.params.provider;
  try {
    const remember = ['1', 'true'].includes(String(req.query.remember));
    const { url, nonce } = OAuthService.buildAuthorizeUrl(provider, { remember });
    res.cookie(NONCE_COOKIE, nonce, nonceCookieOptions(req, provider));
    res.redirect(302, url);
  } catch (err) {
    sendToLogin(res, { error: err.message });
  }
};

exports.oauthCallback = async (req, res) => {
  const provider = req.params.provider;
  const params = { ...req.query, ...(req.body || {}) };
  try {
    const ticket = await OAuthService.handleCallback(provider, params, readCookie(req, NONCE_COOKIE), req);
    res.clearCookie(NONCE_COOKIE, { ...nonceCookieOptions(req, provider), maxAge: undefined });
    sendToLogin(res, { ticket });
  } catch (err) {
    res.clearCookie(NONCE_COOKIE, { ...nonceCookieOptions(req, provider), maxAge: undefined });
    if (!err.isOperational) console.error('OAuth callback failed:', err.message);
    sendToLogin(res, { error: err.isOperational ? err.message : 'Sign-in failed. Please try again.' });
  }
};

exports.oauthExchange = asyncHandler(async (req, res) => {
  const result = await OAuthService.exchangeTicket(req.body.ticket, req);
  res.status(200).json({ success: true, ...result });
});
