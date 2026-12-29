import { useI18n } from '../../i18n/I18nContext';
import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Utensils, UtensilsCrossed, X, Tag, LogOut, ChevronRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import settingsService from '../../services/settingsService';
import { PORTALS, CUSTOMER_NAV, isPathActive } from './portalConfig';
import { SIDEBAR_BG, getPortalTheme } from './portalTheme';
import UserAvatar from './UserAvatar';

// ==========================================
// RESPONSIVE SIDEBAR WRAPPER
// variant "staff": dark navy sidebar, "customer": the light one.
// ==========================================
export function ResponsiveSidebar({ isOpen, onClose, children, variant = 'customer', collapsed = false }) {
  const staff = variant === 'staff';

  // Close the mobile menu with the Escape key.
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const desktopClass = staff
    ? `hidden ${collapsed ? 'md:hidden' : 'md:flex'} w-64 min-w-[16rem] max-w-[16rem] ${SIDEBAR_BG} text-white border-r border-white/5 flex-col shrink-0 h-screen sticky top-0 z-30 font-sans`
    : 'hidden md:flex w-60 min-w-[15rem] max-w-[15rem] bg-white dark:bg-[#0B1426] border-r border-gray-100 dark:border-gray-800 p-4 flex-col justify-start shrink-0 h-screen sticky top-0 z-30 font-sans transition-colors duration-200 overflow-y-auto scrollbar-thin';

  const drawerClass = staff
    ? `relative w-72 max-w-[85vw] h-full ${SIDEBAR_BG} text-white shadow-2xl z-10 flex flex-col`
    : 'relative w-[17rem] max-w-[calc(100vw-1.5rem)] bg-white dark:bg-[#0B1426] p-4 flex flex-col h-auto max-h-[85vh] mt-16 ml-3 rounded-2xl shadow-2xl z-10 overflow-y-auto border border-gray-100 dark:border-gray-800 scrollbar-thin';

  return (
    <>
      <aside className={desktopClass}>{children}</aside>

      {isOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex items-start font-sans">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-xs" onClick={onClose} />
          <div role="dialog" aria-modal="true" aria-label="Navigation menu" className={drawerClass}>
            <button
              onClick={onClose}
              type="button"
              aria-label="Close menu"
              className={`absolute top-3 right-3 p-1.5 rounded-lg cursor-pointer z-20 ${
                staff
                  ? 'text-slate-300 hover:text-white hover:bg-white/10'
                  : 'text-gray-400 hover:text-gray-600 dark:hover:text-white bg-white/80 dark:bg-[#0B1426]/80 backdrop-blur-xs'
              }`}
            >
              <X size={18} />
            </button>
            {staff ? children : <div className="pr-1">{children}</div>}
          </div>
        </div>
      )}
    </>
  );
}

// ==========================================
// CUSTOMER SIDEBAR CONTENT
// ==========================================
export function CustomerSidebarContent({ onCloseMobile }) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const location = useLocation();
  const [restaurantName, setRestaurantName] = useState('');

  // The restaurant name comes from the settings the admin controls.
  useEffect(() => {
    let cancelled = false;
    settingsService
      .getPublicSettings()
      .then((data) => {
        if (!cancelled && data?.restaurantName) setRestaurantName(data.restaurantName);
      })
      .catch(() => {
        // keep the neutral fallback name
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleNav = (path) => {
    navigate(path);
    if (onCloseMobile) onCloseMobile();
  };

  return (
    <div className="flex flex-col justify-start h-auto space-y-4">
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => handleNav('/customer')}
          className="w-full flex items-center gap-2.5 px-1 text-left cursor-pointer"
          aria-label="Go to home"
        >
          <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white font-black shrink-0">
            <Utensils size={20} />
          </div>
          <div className="min-w-0">
            <h1 className="font-black text-emerald-600 text-base tracking-tight leading-tight break-words">
              {restaurantName || 'Our Restaurant'}
            </h1>
            <span className="text-xs text-gray-400 font-medium block mt-0.5">Online ordering</span>
          </div>
        </button>

        <nav className="space-y-0.5" aria-label="Customer navigation">
          {CUSTOMER_NAV.map((item) => {
            const Icon = item.icon;
            const isActive = isPathActive(location.pathname, item.path);
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => handleNav(item.path)}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-bold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800/60'
                }`}
              >
                <Icon size={16} className="shrink-0" />
                <span className="truncate">{t(item.label)}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="mt-2 bg-emerald-50/60 dark:bg-gray-800/80 p-4 rounded-xl border border-emerald-100 dark:border-gray-700 text-center space-y-2 shrink-0">
        <div className="w-9 h-9 bg-white dark:bg-emerald-950 text-emerald-600 rounded-lg flex items-center justify-center mx-auto shadow-2xs">
          <Tag size={18} />
        </div>
        <div>
          <h4 className="font-black text-sm text-gray-900 dark:text-white">Today&apos;s offers</h4>
          <p className="text-xs text-gray-500 dark:text-gray-400">See the current deals and promo codes</p>
        </div>
        <button
          type="button"
          onClick={() => handleNav('/customer/offers')}
          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm py-2 rounded-lg transition-all shadow-xs cursor-pointer"
        >
          View offers
        </button>
      </div>
    </div>
  );
}

// ==========================================
// STAFF SIDEBAR CONTENT (driven by PORTALS config)
// ==========================================
const NAV_SCROLLBAR =
  '[scrollbar-width:thin] [scrollbar-color:rgba(255,255,255,0.3)_transparent] ' +
  '[&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent ' +
  '[&::-webkit-scrollbar-thumb]:bg-white/25 [&::-webkit-scrollbar-thumb]:rounded-full';

export function StaffSidebarContent({ role, onCloseMobile }) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const location = useLocation();
  const auth = useAuth();
  const portal = PORTALS[role];

  if (!portal) return null;

  const theme = getPortalTheme(role);
  const BrandIcon = portal.brandIcon || UtensilsCrossed;
  const user = auth?.user;
  const userName = user?.name || user?.fullName || 'System User';

  // "RestoAdmin" -> "Resto" in white + "Admin" in the portal colour
  const brandPrefix = portal.brandName.startsWith('Resto') ? 'Resto' : '';
  const brandRest = portal.brandName.slice(brandPrefix.length);

  const handleNav = (path) => {
    navigate(path);
    if (onCloseMobile) onCloseMobile();
  };

  const handleLogout = async () => {
    try {
      if (auth?.logout) await auth.logout();
    } finally {
      if (onCloseMobile) onCloseMobile();
      navigate('/admin', { replace: true });
    }
  };

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* brand */}
      <div className="flex items-center gap-3 px-5 pt-5 pb-4 shrink-0">
        <span
          aria-hidden="true"
          className={`w-11 h-11 rounded-full border-2 ${theme.logoRing} flex items-center justify-center shrink-0`}
        >
          <BrandIcon size={22} />
        </span>
        <div className="min-w-0">
          <h1 className="font-extrabold text-xl leading-tight tracking-tight truncate">
            {brandPrefix}
            <span className={theme.brandAccent}>{brandRest}</span>
          </h1>
          <p className="text-xs text-slate-300 leading-tight">Restaurant Management System</p>
        </div>
      </div>

      {/* navigation */}
      <nav
        className={`flex-1 min-h-0 overflow-y-auto px-3 pb-3 ${NAV_SCROLLBAR}`}
        aria-label={`${portal.roleName} navigation`}
      >
        {portal.sections.map((section, idx) => (
          <div key={idx} className={section.title ? 'mt-5' : 'mt-1'}>
            {section.title && (
              <h2 className="text-xs font-bold text-slate-400 tracking-wider px-3 mb-2 uppercase">{t(section.title)}</h2>
            )}
            <div className="space-y-1">
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = isPathActive(location.pathname, item.path);
                return (
                  <button
                    key={item.path}
                    type="button"
                    onClick={() => handleNav(item.path)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                      isActive ? theme.active : 'text-slate-200 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <Icon size={18} className="shrink-0" />
                      <span className="truncate">{t(item.label)}</span>
                    </span>
                    <ChevronRight size={14} className="shrink-0 opacity-60" aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          </div>
        ))}

        <div className="mt-5 pt-4 border-t border-white/10">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-200 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
          >
            <LogOut size={18} className="shrink-0" />
            <span>{t('Logout')}</span>
          </button>
        </div>
      </nav>

      {/* signed-in person */}
      <div className="p-3 shrink-0">
        <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/5 border border-white/10">
          <UserAvatar name={userName} src={user?.avatar} size={44} bgClass={theme.avatarBg} />
          <div className="min-w-0 leading-tight">
            <p className="font-bold text-sm truncate">{userName}</p>
            <p className="text-xs text-slate-300 truncate">
              {role === 'admin' ? user?.email || t(portal.roleName) : t(portal.roleName)}
            </p>
            {role !== 'admin' && (
              <p className={`text-xs font-semibold flex items-center gap-1.5 mt-0.5 ${theme.online}`}>
                <span className="w-2 h-2 rounded-full bg-current" aria-hidden="true" /> Online
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}