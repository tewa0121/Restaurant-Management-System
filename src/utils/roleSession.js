// src/utils/roleSession.js
const STORAGE_KEY = "role_session_v1";
export const ROLE_IDLE_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes

const DEFAULT_EVENTS = ["pointerdown", "keydown", "scroll", "touchstart"];

function normalizeRole(role) {
  return typeof role === "string" ? role.trim().toLowerCase() : "";
}

function readRaw() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeRaw(session) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
}

/** Save or refresh a role session for 30 minutes of inactivity. */
export function setRoleSession(role, meta = null) {
  const cleanRole = normalizeRole(role);
  if (!cleanRole) return null;
  const session = {
    role: cleanRole,
    meta,
    lastActiveAt: Date.now(),
  };
  writeRaw(session);
  return session;
}

/** Clear the stored role session. */
export function clearRoleSession() {
  localStorage.removeItem(STORAGE_KEY);
}

/** Return the active role session if within 30 minutes of last activity, otherwise null. */
export function getRoleSession() {
  const session = readRaw();
  if (!session || !session.role || !session.lastActiveAt) {
    return null;
  }
  const elapsed = Date.now() - Number(session.lastActiveAt);
  if (elapsed > ROLE_IDLE_TIMEOUT_MS) {
    clearRoleSession();
    return null;
  }
  return {
    ...session,
    role: normalizeRole(session.role),
    lastActiveAt: Number(session.lastActiveAt),
  };
}

/** Return the active role string, or null if missing/expired. */
export function getActiveRole() {
  return getRoleSession()?.role ?? null;
}

/** Reset the 30-minute inactivity clock if the session is still valid. */
export function touchRoleSession() {
  const current = getRoleSession();
  if (!current) return null;
  const updated = {
    ...current,
    lastActiveAt: Date.now(),
  };
  writeRaw(updated);
  return updated;
}

/** Return remaining milliseconds before the 30-minute idle session expires. */
export function getRemainingRoleSessionMs() {
  const current = getRoleSession();
  if (!current) return 0;
  return Math.max(
    0,
    ROLE_IDLE_TIMEOUT_MS - (Date.now() - current.lastActiveAt),
  );
}

/**
 * Guard helper for dashboard routes:
 * - Returns `{ allowed: true, role }` if a valid role matches `allowedRoles` (or any valid role if omitted).
 * - Returns `{ allowed: false, reason: 'expired' | 'unauthorized' | 'missing', redirectTo }`.
 */
export function checkDashboardRoleAccess(
  allowedRoles = [],
  { loginPath = "/login", customerPath = "/" } = {},
) {
  const raw = readRaw();
  const hadSession = Boolean(raw && raw.role && raw.lastActiveAt);
  const valid = getRoleSession();

  if (!valid) {
    return {
      allowed: false,
      role: null,
      reason: hadSession ? "expired" : "missing",
      redirectTo: loginPath,
    };
  }

  const normalizedAllowed = allowedRoles.map(normalizeRole).filter(Boolean);
  if (normalizedAllowed.length > 0 && !normalizedAllowed.includes(valid.role)) {
    return {
      allowed: false,
      role: valid.role,
      reason: "unauthorized",
      redirectTo: customerPath,
    };
  }

  return {
    allowed: true,
    role: valid.role,
    reason: null,
    redirectTo: null,
  };
}

/**
 * Attach interaction listeners and a 30-minute idle watcher for dashboard views.
 * Returns a cleanup function. Does not affect customer pages or /login unless called.
 */
export function startRoleIdleWatcher({
  onExpire,
  throttleMs = 5000,
  pollIntervalMs = 15000,
  events = DEFAULT_EVENTS,
} = {}) {
  let lastWrite = 0;

  const handleActivity = () => {
    const active = getRoleSession();
    if (!active) {
      clearRoleSession();
      onExpire?.();
      return;
    }
    const now = Date.now();
    if (now - lastWrite >= throttleMs) {
      lastWrite = now;
      touchRoleSession();
    }
  };

  const verifySession = () => {
    if (!getRoleSession()) {
      clearRoleSession();
      onExpire?.();
    }
  };

  const handleStorage = (e) => {
    if (e.key === STORAGE_KEY && !e.newValue) {
      onExpire?.();
    }
  };

  verifySession();
  events.forEach((evt) =>
    window.addEventListener(evt, handleActivity, { passive: true }),
  );
  window.addEventListener("storage", handleStorage);
  const timerId = window.setInterval(verifySession, pollIntervalMs);

  return () => {
    events.forEach((evt) => window.removeEventListener(evt, handleActivity));
    window.removeEventListener("storage", handleStorage);
    window.clearInterval(timerId);
  };
}
