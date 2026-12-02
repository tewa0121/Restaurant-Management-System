import React, { useEffect, useMemo } from 'react';
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  clearRoleSession,
  getRoleSession,
  setRoleSession,
  startRoleIdleWatcher,
} from '../utils/roleSession';

// "Super Administrator", "superadmin", "admin" -> admin, and so on
const roleKey = (r) => {
  const s = String(r || '').toLowerCase().replace(/[^a-z]/g, '');
  if (s.includes('admin')) return 'admin';
  if (s.includes('manager')) return 'manager';
  if (s.includes('cashier')) return 'cashier';
  if (s.includes('kitchen') || s.includes('chef')) return 'kitchen';
  if (s.includes('waiter')) return 'waiter';
  if (s.includes('customer')) return 'customer';
  return s;
};

const extractRoles = (user) => {
  if (!user) return [];
  const rawList = [];
  if (user.role) rawList.push(user.role);
  if (user.role_name) rawList.push(user.role_name);
  if (user.userType) rawList.push(user.userType);
  if (user.type) rawList.push(user.type);
  if (user.designation) rawList.push(user.designation);
  if (Array.isArray(user.roles)) {
    user.roles.forEach((r) => rawList.push(typeof r === 'string' ? r : r?.name));
  }
  return rawList.map(roleKey).filter(Boolean);
};

const HOME = {
  admin: '/admin/dashboard',
  manager: '/manager/dashboard',
  cashier: '/cashier/dashboard',
  kitchen: '/kitchen/dashboard',
  waiter: '/waiter/dashboard',
  customer: '/customer',
};

export default function ProtectedRoute({ children, allowedRoles = [], redirectTo }) {
  const location = useLocation();
  const navigate = useNavigate();

  // Safely pull auth context if available
  let authUser = null;
  let authToken = null;
  let authLoading = false;

  try {
    const auth = useAuth();
    authUser = auth?.user || null;
    authToken = auth?.token ?? (auth?.isAuthenticated ? 'session' : null);
    authLoading = Boolean(auth?.loading);
  } catch {
    // Fallback to storage/roleSession if AuthContext is not wrapping this subtree
  }

  let storedUser = null;
  let storedToken = null;
  if (!authToken) storedToken = localStorage.getItem('token');
  if (!authUser) {
    try {
      storedUser = JSON.parse(localStorage.getItem('user') || 'null');
    } catch {
      storedUser = null;
    }
  }

  const effectiveUser = authUser || storedUser;
  const effectiveToken = authToken || storedToken;
  const rolesFromUser = useMemo(() => extractRoles(effectiveUser), [effectiveUser]);
  const primaryRole = rolesFromUser[0] || '';

  // Sync valid role into the 30-minute role session when authenticated
  useEffect(() => {
    if (authLoading) return;
    if (effectiveToken && primaryRole) {
      setRoleSession(primaryRole);
    }
  }, [authLoading, effectiveToken, primaryRole]);

  const session = authLoading ? null : getRoleSession();
  const activeRole = session?.role || (effectiveToken ? primaryRole : null);

  const loginDestination =
    redirectTo || (location.pathname.startsWith('/customer') ? '/customer' : '/admin');

  // Watch for 30 minutes of inactivity on protected dashboard routes
  useEffect(() => {
    if (authLoading || !activeRole) return undefined;

    return startRoleIdleWatcher({
      onExpire: () => {
        clearRoleSession();
        navigate(loginDestination, {
          replace: true,
          state: { from: location.pathname, reason: 'idle_timeout' },
        });
      },
    });
  }, [authLoading, activeRole, loginDestination, location.pathname, navigate]);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-xs text-gray-400">
        Loading...
      </div>
    );
  }

  // Must have both an active 30-min role session and auth credentials
  if (!session || !effectiveToken || !activeRole) {
    return (
      <Navigate
        to={loginDestination}
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  // Enforce allowedRoles if specified
  if (allowedRoles.length > 0) {
    const wanted = allowedRoles.map(roleKey).filter(Boolean);
    const hasPermission =
      wanted.includes(activeRole) || rolesFromUser.some((r) => wanted.includes(r));

    if (!hasPermission) {
      return <Navigate to={HOME[activeRole] || loginDestination} replace />;
    }
  }

  return children ? children : <Outlet />;
}