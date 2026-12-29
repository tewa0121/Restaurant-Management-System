import { useI18n } from '../../i18n/I18nContext';
import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ChevronDown, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import UserAvatar from './UserAvatar';
import { PROFILE_MENU } from './portalConfig';
import { getPortalTheme } from './portalTheme';

export default function UserMenu({ role, roleName }) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const wrapRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const theme = getPortalTheme(role);
  const name = user?.name || user?.fullName || 'System User';
  const items = PROFILE_MENU[role] || [];

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!open) return undefined;
    const onPointer = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onPointer, true);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer, true);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const signOut = async () => {
    if (busy) return;
    setBusy(true);
    try {
      await logout();
    } finally {
      setBusy(false);
      setOpen(false);
      navigate('/admin', { replace: true });
    }
  };

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex items-center gap-3 pl-2 pr-1.5 py-1.5 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer text-left"
      >
        <span className="hidden sm:block leading-tight text-right">
          <span className="block text-sm font-bold text-gray-900 dark:text-white max-w-[10rem] truncate">{name}</span>
          <span className="block text-xs text-gray-500 dark:text-slate-400">{t(roleName)}</span>
        </span>
        <UserAvatar name={name} src={user?.avatar} size={40} bgClass={theme.avatarBg} />
        <ChevronDown size={16} className="text-gray-500 dark:text-slate-400" />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-64 bg-white dark:bg-[#0B1426] border border-gray-200 dark:border-gray-800 rounded-2xl shadow-2xl overflow-hidden z-50"
        >
          <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-800">
            <p className="font-bold text-sm text-gray-900 dark:text-white truncate">{name}</p>
            {user?.email && <p className="text-xs text-gray-500 dark:text-slate-400 truncate">{user.email}</p>}
          </div>
          <div className="py-1">
            {items.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.path}
                  type="button"
                  role="menuitem"
                  onClick={() => navigate(item.path)}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-semibold text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer"
                >
                  <Icon size={16} className="text-gray-400" /> {item.label}
                </button>
              );
            })}
            <button
              type="button"
              role="menuitem"
              onClick={signOut}
              disabled={busy}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 disabled:opacity-60 cursor-pointer"
            >
              <LogOut size={16} /> {busy ? t('Signing out...') : t('Sign out')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}