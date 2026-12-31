import api, { ApiError } from './api';

// Auth calls never trigger the global "session expired" handling (a wrong password is a 401
// too), so every call here passes auth: false and reads the token only where it is needed.
const PUBLIC = { auth: false };

const withFallback = (err, fallback) => {
  if (err instanceof ApiError) {
    if (!err.message) err.message = fallback;
    return err;
  }
  const wrapped = new Error(err?.message || fallback);
  wrapped.original = err;
  return wrapped;
};

const clean = (value) => String(value || '').trim();

export async function loginRequest(email, password, remember = true) {
  try {
    return await api.post('/auth/login', { email: clean(email).toLowerCase(), password, remember: Boolean(remember) }, PUBLIC);
  } catch (err) {
    throw withFallback(err, 'Login failed. Please check your credentials.');
  }
}

export async function registerRequest({ fullName, email, password, phone }) {
  const payload = { fullName: clean(fullName), email: clean(email).toLowerCase(), password };
  if (clean(phone)) payload.phone = clean(phone);
  try {
    return await api.post('/auth/register', payload, PUBLIC);
  } catch (err) {
    throw withFallback(err, 'Registration failed. Please check your details.');
  }
}

export async function fetchMe() {
  try {
    const body = await api.get('/auth/me');
    return body?.user || body;
  } catch (err) {
    throw withFallback(err, 'Failed to load user profile.');
  }
}

export async function updateProfileRequest(profileData) {
  try {
    return await api.put('/auth/profile', profileData);
  } catch (err) {
    throw withFallback(err, 'Failed to update profile.');
  }
}

export async function changePasswordRequest(currentPassword, newPassword) {
  try {
    return await api.put('/auth/change-password', { currentPassword, newPassword });
  } catch (err) {
    throw withFallback(err, 'Failed to change password.');
  }
}

export async function logoutRequest() {
  try {
    return await api.post('/auth/logout');
  } catch {
    return { success: true };
  }
}

export async function forgotPasswordRequest(email) {
  try {
    return await api.post('/auth/forgot-password', { email: clean(email).toLowerCase() }, PUBLIC);
  } catch (err) {
    throw withFallback(err, 'Failed to send password reset request.');
  }
}

export async function resetPasswordRequest(token, password) {
  try {
    return await api.post('/auth/reset-password', { token: clean(token), password }, PUBLIC);
  } catch (err) {
    throw withFallback(err, 'Failed to reset password.');
  }
}

const API_BASE_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');

// Which social providers the server has credentials for: { google, microsoft, apple }.
export async function oauthProvidersRequest() {
  try {
    const body = await api.get('/auth/oauth/providers', undefined, PUBLIC);
    return body?.providers || {};
  } catch {
    return {};
  }
}

// The browser is sent here; the backend redirects on to the provider.
export const oauthStartUrl = (provider, remember = true) =>
  `${API_BASE_URL}/auth/oauth/${provider}?remember=${remember ? 1 : 0}`;

// Swap the one-time ticket from the redirect for a normal { token, user } session.
export async function oauthExchangeRequest(ticket) {
  try {
    return await api.post('/auth/oauth/exchange', { ticket }, PUBLIC);
  } catch (err) {
    throw withFallback(err, 'Social sign-in failed. Please try again.');
  }
}

const authService = {
  oauthProvidersRequest,
  oauthStartUrl,
  oauthExchangeRequest,
  login: loginRequest,
  loginRequest,
  register: registerRequest,
  registerRequest,
  me: fetchMe,
  fetchMe,
  getProfile: fetchMe,
  updateProfile: updateProfileRequest,
  updateProfileRequest,
  changePassword: changePasswordRequest,
  changePasswordRequest,
  logout: logoutRequest,
  logoutRequest,
  forgotPassword: forgotPasswordRequest,
  forgotPasswordRequest,
  resetPassword: resetPasswordRequest,
  resetPasswordRequest,
};

export default authService;
