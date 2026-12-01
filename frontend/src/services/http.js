import axios from 'axios';

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
).replace(/\/$/, '');

// Same codes the fetch client (api.js) treats as "the session is over".
const AUTH_ERROR_CODES = ['TOKEN_EXPIRED', 'SESSION_REVOKED', 'INVALID_TOKEN', 'NO_TOKEN'];

const http = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  withCredentials: true,
});

const getStoredToken = () => {
  try {
    return localStorage.getItem('token') || sessionStorage.getItem('token') || null;
  } catch {
    return null;
  }
};

const clearStoredAuth = () => {
  try {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('user');
  } catch {
    // ignore storage errors
  }
};

http.interceptors.request.use(
  (config) => {
    const token = getStoredToken();
    if (token && !config.headers?.Authorization) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

http.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const code = error?.response?.data?.code;
    const reqUrl = error?.config?.url || '';
    const isAuthCall =
      reqUrl.includes('/auth/login') ||
      reqUrl.includes('/auth/register') ||
      reqUrl.includes('/auth/forgot-password') ||
      reqUrl.includes('/auth/reset-password');

    // The session is over: forget it and tell the app. AuthContext listens for this
    // event, and ProtectedRoute then sends staff to the sign-in page. Customers stay
    // on the public page, which shows a "sign in" message.
    if (status === 401 && !isAuthCall && AUTH_ERROR_CODES.includes(code)) {
      clearStoredAuth();
      window.dispatchEvent(new Event('auth:expired'));
    }
    return Promise.reject(error);
  }
);

export const getErrorMessage = (error, fallback = 'Something went wrong.') => {
  if (!error?.response) {
    return 'Cannot reach the server. Please check that the backend is running on port 5000.';
  }
  const data = error.response.data || {};
  return (
    data.message ||
    data.error ||
    (Array.isArray(data.errors) && data.errors[0]?.message) ||
    fallback
  );
};

export default http;