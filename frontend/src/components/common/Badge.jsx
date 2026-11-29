import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, LogIn, LogOut } from 'lucide-react';

const VARIANTS = {
  default: 'bg-gray-100 text-gray-700 border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700',
  success: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-400 dark:border-emerald-800/60',
  warning: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-400 dark:border-amber-800/60',
  danger: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-400 dark:border-rose-800/60',
  info: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/50 dark:text-sky-400 dark:border-sky-800/60',
  purple: 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/50 dark:text-purple-400 dark:border-purple-800/60',
};

const DOT_COLORS = {
  default: 'bg-gray-500',
  success: 'bg-emerald-500',
  warning: 'bg-amber-500',
  danger: 'bg-rose-500',
  info: 'bg-sky-500',
  purple: 'bg-purple-500',
};

const SIZES = {
  sm: 'px-2 py-0.5 text-[10px]',
  md: 'px-2.5 py-1 text-xs',
};

// Every status value the backend can return (orders, bills, payments,
// reservations, tables, deliveries, kitchen tickets, purchase orders ...).
const STATUS_VARIANTS = {
  // success
  completed: 'success', paid: 'success', served: 'success', delivered: 'success',
  approved: 'success', received: 'success', available: 'success', present: 'success',
  done: 'success', seated: 'success', confirmed: 'success',
  // warning
  pending: 'warning', unpaid: 'warning', held: 'warning', partially_paid: 'warning',
  partial: 'warning', late: 'warning', half_day: 'warning', draft: 'warning',
  cleaning: 'warning', reserved: 'warning',
  // info
  preparing: 'info', in_progress: 'info', sent: 'info', assigned: 'info',
  picked_up: 'info', on_the_way: 'info', new: 'info', occupied: 'info',
  // purple
  ready: 'purple', refunded: 'purple',
  // danger
  cancelled: 'danger', canceled: 'danger', failed: 'danger', rejected: 'danger',
  no_show: 'danger', absent: 'danger', out_of_order: 'danger',
};

const normalizeStatus = (status) =>
  String(status ?? '').trim().toLowerCase().replace(/[\s-]+/g, '_');

/** 'partially_paid' -> 'success' | 'warning' | ... (falls back to 'default') */
export const getStatusVariant = (status) => STATUS_VARIANTS[normalizeStatus(status)] || 'default';

/** 'partially_paid' -> 'Partially Paid' */
export const formatStatus = (status) =>
  normalizeStatus(status)
    .split('_')
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

/**
 * <Badge variant="success">Paid</Badge>
 * <Badge status="partially_paid" />        // colour and label picked automatically
 */
export default function Badge({
  children,
  variant,
  status,
  size = 'md',
  dot = false,
  className = '',
  ...props
}) {
  const resolvedVariant = VARIANTS[variant] ? variant : status != null ? getStatusVariant(status) : 'default';
  const content = children ?? (status != null ? formatStatus(status) : null);

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-bold rounded-lg border whitespace-nowrap ${VARIANTS[resolvedVariant]} ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {dot && <span aria-hidden="true" className={`w-1.5 h-1.5 rounded-full animate-pulse ${DOT_COLORS[resolvedVariant]}`} />}
      {content}
    </span>
  );
}

// ------------------------------------------------------------------
// Profile badge for the header (avatar + name + role, opens a menu with
// profile / settings links and Sign out).
// ------------------------------------------------------------------
/**
 * Profile "badge" for the header: avatar + name + role. Click it to open a menu with
 * the user's links (profile, settings, ...) and Sign out.
 *
 * <UserBadge
 *   name={user.name} email={user.email} roleName="Waiter"
 *   items={[{ label: 'My Profile', icon: User, path: '/waiter/profile' }]}
 *   signedIn={isAuthenticated}
 *   onSignOut={logout} signOutRedirect="/admin"
 * />
 *
 * When signedIn is false it shows a "Sign in" button instead (guest customers).
 */
export function UserBadge({
  name = 'User',
  email,
  roleName,
  items = [],
  signedIn = true,
  onSignOut,
  signOutRedirect = '/admin',
  signInPath = '/login',
  className = '',
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const wrapRef = useRef(null);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const initial = (String(name || '?').trim()[0] || '?').toUpperCase();

  // close on route change
  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  // close on outside click / Esc
  useEffect(() => {
    if (!open) return undefined;
    const handlePointer = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', handlePointer, true);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('pointerdown', handlePointer, true);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  // focus the first item when the menu opens
  useEffect(() => {
    if (open) menuRef.current?.querySelector('[role="menuitem"]')?.focus();
  }, [open]);

  const moveFocus = (e) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const nodes = Array.from(menuRef.current?.querySelectorAll('[role="menuitem"]') || []);
    if (nodes.length === 0) return;
    const index = nodes.indexOf(document.activeElement);
    const next = e.key === 'ArrowDown' ? (index + 1) % nodes.length : (index - 1 + nodes.length) % nodes.length;
    nodes[next].focus();
  };

  const handleSignOut = async () => {
    if (busy) return;
    setBusy(true);
    try {
      if (typeof onSignOut === 'function') await onSignOut();
    } finally {
      setBusy(false);
      setOpen(false);
      navigate(signOutRedirect, { replace: true });
    }
  };

  if (!signedIn) {
    return (
      <button
        type="button"
        onClick={() => navigate(signInPath)}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-emerald-600 text-emerald-600 hover:bg-emerald-600 hover:text-white text-xs font-bold transition-colors cursor-pointer ${className}`}
      >
        <LogIn size={14} />
        <span>Sign in</span>
      </button>
    );
  }

  return (
    <div ref={wrapRef} className={`relative pl-2 border-l border-gray-200 dark:border-gray-800 ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Account menu for ${name}`}
        className="flex items-center gap-2 p-1 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors cursor-pointer"
      >
        <span className="w-8 h-8 rounded-xl bg-emerald-600 text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-sm">
          {initial}
        </span>
        <span className="hidden sm:block text-left max-w-[140px]">
          <span className="text-xs font-bold text-gray-800 dark:text-gray-200 block leading-tight truncate">{name}</span>
          {roleName && (
            <span className="text-[9px] text-emerald-600 font-extrabold uppercase block leading-tight">{roleName}</span>
          )}
        </span>
        <ChevronDown size={14} className={`hidden sm:block text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div
          ref={menuRef}
          role="menu"
          aria-label="Account"
          onKeyDown={moveFocus}
          className="absolute right-0 top-full mt-2 z-50 w-60 max-w-[calc(100vw-1rem)] bg-white dark:bg-[#0B1426] border border-gray-200 dark:border-gray-800 rounded-2xl shadow-2xl overflow-hidden"
        >
          <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-800">
            <p className="text-xs font-extrabold text-gray-900 dark:text-white truncate">{name}</p>
            {email && <p className="text-[10px] text-gray-500 dark:text-gray-400 truncate mt-0.5">{email}</p>}
            {roleName && (
              <Badge variant="success" size="sm" className="mt-2">
                {roleName}
              </Badge>
            )}
          </div>

          {items.length > 0 && (
            <div className="py-1.5">
              {items.map((item) => {
                const ItemIcon = item.icon;
                return (
                  <button
                    key={item.path || item.label}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setOpen(false);
                      if (typeof item.onClick === 'function') item.onClick();
                      else if (item.path) navigate(item.path);
                    }}
                    className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-bold text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800/70 focus:bg-gray-50 dark:focus:bg-gray-800/70 focus:outline-none transition-colors cursor-pointer text-left"
                  >
                    {ItemIcon && <ItemIcon size={15} className="shrink-0 text-gray-400" aria-hidden="true" />}
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          <div className="py-1.5 border-t border-gray-100 dark:border-gray-800">
            <button
              type="button"
              role="menuitem"
              onClick={handleSignOut}
              disabled={busy}
              className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 focus:bg-rose-50 dark:focus:bg-rose-950/30 focus:outline-none transition-colors cursor-pointer text-left disabled:opacity-60"
            >
              <LogOut size={15} className="shrink-0" aria-hidden="true" />
              <span>{busy ? 'Signing out...' : 'Sign out'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
