import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const KEY = 'resto_return_to';

const AUTH_PATHS = ['/admin', '/login', '/signup', '/forgot-password', '/reset-password'];

const isAuthPath = (pathname) =>
  AUTH_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));

// Only same-site paths are accepted ("/checkout", never "https://..." or "//host").
const isSafePath = (value) =>
  typeof value === 'string' && value.startsWith('/') && !value.startsWith('//');

export const rememberPath = (path) => {
  try {
    if (isSafePath(path)) sessionStorage.setItem(KEY, path);
  } catch {
    // ignore storage errors
  }
};

// Returns the remembered page once, then forgets it.
export const takeReturnPath = () => {
  try {
    const value = sessionStorage.getItem(KEY);
    sessionStorage.removeItem(KEY);
    if (!isSafePath(value)) return null;
    const pathname = value.split(/[?#]/)[0];
    return isAuthPath(pathname) ? null : value;
  } catch {
    return null;
  }
};

// Used by the customer layout: remembers the last public page the customer viewed.
export function useRememberCustomerPage() {
  const { pathname, search } = useLocation();

  useEffect(() => {
    if (!isAuthPath(pathname)) rememberPath(`${pathname}${search}`);
  }, [pathname, search]);
}