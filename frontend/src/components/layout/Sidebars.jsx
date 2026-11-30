import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Utensils, X, Tag, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import settingsService from '../../services/settingsService';
import { PORTALS, CUSTOMER_NAV, isPathActive } from './portalConfig';

// ==========================================
// RESPONSIVE SIDEBAR WRAPPER
// ==========================================
export function ResponsiveSidebar({ isOpen, onClose, children }) {
  // Close the mobile menu with the Escape key.
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  return (
    <>
      <aside className="hidden md:flex w-60 min-w-[15rem] max-w-[15rem] bg-white dark:bg-[#0B1426] border-r border-gray-100 dark:border-gray-800 p-4 flex-col justify-start shrink-0 h-screen sticky top-0 z-30 font-sans transition-colors duration-200 overflow-y-auto scrollbar-thin">
        {children}
      </aside>

      {isOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex items-start font-sans">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-xs" onClick={onClose} />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
            className="relative w-[17rem] max-w-[calc(100vw-1.5rem)] bg-white dark:bg-[#0B1426] p-4 flex flex-col h-auto max-h-[85vh] mt-16 ml-3 rounded-2xl shadow-2xl z-10 overflow-y-auto border border-gray-100 dark:border-gray-800 scrollbar-thin"
          >
            <button
              onClick={onClose}
              type="button"
              className="absolute top-3 right-3 p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-white rounded-lg cursor-pointer z-20 bg-white/80 dark:bg-[#0B1426]/80 backdrop-blur-xs"
              aria-label="Close menu"
            >
              <X size={18} />
            </button>
            <div className="pr-1">{children}</div>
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
                <span className="truncate">{item.label}</span>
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
export function StaffSidebarContent({ role, onCloseMobile }) {
  const navigate = useNavigate();
  const location = useLocation();
  const auth = useAuth();
  const portal = PORTALS[role];

  if (!portal) return null;
  const BrandIcon = portal.brandIcon;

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
    <div className="flex flex-col justify-start h-auto space-y-4">
      <div className="space-y-4">
        <div className="flex items-center gap-2.5 px-1 py-0.5">
          <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white font-black shrink-0 shadow-md">
            <BrandIcon size={20} />
          </div>
          <div className="min-w-0">
            <h1 className="font-black text-gray-900 dark:text-white text-base tracking-tight leading-tight truncate">
              {portal.brandName}
            </h1>
            <span className="text-xs text-gray-400 font-medium truncate block mt-0.5">
              {portal.roleName} Portal
            </span>
          </div>
        </div>

        <nav className="space-y-0.5" aria-label={`${portal.roleName} navigation`}>
          {portal.sections.map((section, idx) => (
            <div key={idx} className="space-y-2 mt-3">
              {section.title && (
                <h3 className="text-xs font-black text-gray-400 dark:text-slate-400 tracking-wider px-2 mb-1 uppercase">
                  {section.title}
                </h3>
              )}
              <div className="space-y-0.5">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = isPathActive(location.pathname, item.path);
                  return (
                    <button
                      key={item.path}
                      type="button"
                      onClick={() => handleNav(item.path)}
                      aria-current={isActive ? 'page' : undefined}
                      className={`w-full flex items-center justify-between px-2.5 py-2.5 rounded-lg text-sm font-bold transition-all cursor-pointer ${
                        isActive
                          ? 'bg-emerald-600 text-white shadow-xs'
                          : 'text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800/80 hover:text-gray-900 dark:hover:text-white'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Icon size={16} className="shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </div>
                      <span className="text-xs opacity-60" aria-hidden="true">›</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-800">
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-2.5 px-2.5 py-2.5 rounded-lg text-sm font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-all cursor-pointer"
            >
              <LogOut size={16} className="shrink-0" />
              <span>Logout</span>
            </button>
          </div>
        </nav>
      </div>
    </div>
  );
}