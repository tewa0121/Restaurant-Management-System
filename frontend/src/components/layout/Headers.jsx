import LanguageSelector from '../common/LanguageSelector';
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShoppingBag, Sun, Moon, Menu as MenuIcon, Maximize2, Minimize2, Calendar, Search, MapPin, ChevronDown, User,
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import customerService from '../../services/customerService';
import { PATHS } from '../../utils/paths';
import { UserBadge } from '../common/Badge';
import { NotificationBell } from './NotificationBell';
import { PROFILE_MENU } from './portalConfig';
import StaffSearch from './StaffSearch';
import UserMenu from './UserMenu';

function ThemeToggle() {
  const { isDarkMode, toggleTheme } = useTheme();
  return (
    <button
      onClick={toggleTheme}
      type="button"
      aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
      className="p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors cursor-pointer"
    >
      {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}

function FullscreenToggle() {
  const [isFull, setIsFull] = useState(Boolean(document.fullscreenElement));

  useEffect(() => {
    const onChange = () => setIsFull(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  if (!document.fullscreenEnabled) return null;

  const toggle = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      // the browser refused (for example, no user gesture): nothing to do
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isFull ? 'Exit full screen' : 'Enter full screen'}
      className="hidden sm:block p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors cursor-pointer"
    >
      {isFull ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
    </button>
  );
}

// ==========================================
// CUSTOMER HEADER
// ==========================================
export function CustomerHeader({ onOpenCart, onOpenMobileMenu }) {
  const navigate = useNavigate();
  const { cart } = useCart();
  const { user, isAuthenticated, logout } = useAuth();
  const [query, setQuery] = useState('');
  const [address, setAddress] = useState(null);

  const isCustomer = String(user?.role || '').toLowerCase() === 'customer';
  const totalItemsCount = cart
    ? cart.reduce((sum, item) => sum + (Number(item.qty ?? item.quantity ?? 1) || 1), 0)
    : 0;
  const displayName = user?.name || user?.fullName || 'Customer';

  // "Deliver to": the customer's default address (or the first one)
  useEffect(() => {
    if (!isAuthenticated || !isCustomer) {
      setAddress(null);
      return undefined;
    }
    let active = true;
    customerService
      .getMyAddresses()
      .then((list) => {
        if (!active) return;
        const rows = Array.isArray(list) ? list : [];
        setAddress(rows.find((a) => a.isDefault) || rows[0] || null);
      })
      .catch(() => active && setAddress(null));
    return () => {
      active = false;
    };
  }, [isAuthenticated, isCustomer]);

  const submitSearch = (e) => {
    e.preventDefault();
    navigate(PATHS.menu, { state: { search: query.trim() } });
  };

  const addressText = address ? `${address.label || 'Address'} - ${address.addressLine || address.address_line || ''}` : '';

  return (
    <header className="h-16 bg-white dark:bg-[#0B1426] border-b border-gray-100 dark:border-gray-800 px-4 sm:px-6 flex items-center gap-3 shrink-0 sticky top-0 z-20 font-sans">
      <button
        onClick={onOpenMobileMenu}
        type="button"
        className="md:hidden p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg cursor-pointer shrink-0"
        aria-label="Open menu"
      >
        <MenuIcon size={20} />
      </button>

      <form onSubmit={submitSearch} role="search" className="relative flex-1 min-w-0 max-w-xl">
        <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search for food, drinks, cuisines..."
          aria-label="Search the menu"
          className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-[#070D19] border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-900 dark:text-white placeholder-gray-400 outline-none focus:border-emerald-500"
        />
      </form>

      <div className="flex items-center gap-1 sm:gap-2 ml-auto shrink-0">
        {isAuthenticated && isCustomer && (
          <button
            type="button"
            onClick={() => navigate(PATHS.address)}
            className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 text-left cursor-pointer"
            aria-label={address ? `Deliver to ${addressText}. Change address` : 'Add a delivery address'}
          >
            <MapPin size={18} className="text-emerald-600 shrink-0" />
            <span className="leading-tight min-w-0">
              <span className="block text-xs text-gray-500 dark:text-slate-400">Deliver to</span>
              <span className="block text-sm font-bold text-gray-900 dark:text-white max-w-[13rem] truncate">
                {address ? addressText : 'Add an address'}
              </span>
            </span>
            <ChevronDown size={14} className="text-gray-500 shrink-0" />
          </button>
        )}

        <LanguageSelector />
        <ThemeToggle />

        <NotificationBell role="customer" />

        <button
          onClick={onOpenCart}
          data-cart-toggle
          type="button"
          aria-label={totalItemsCount > 0 ? `Open cart, ${totalItemsCount} items` : 'Open cart'}
          className="relative p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors cursor-pointer"
        >
          <ShoppingBag size={18} />
          {totalItemsCount > 0 && (
            <span className="absolute top-0.5 right-0.5 min-w-[18px] h-[18px] px-1 bg-emerald-600 text-white text-xs font-bold rounded-full flex items-center justify-center">
              {totalItemsCount > 99 ? '99+' : totalItemsCount}
            </span>
          )}
        </button>

        {isAuthenticated ? (
          <UserBadge
            name={displayName}
            email={user?.email}
            roleName="Customer"
            items={PROFILE_MENU.customer}
            signedIn={isAuthenticated}
            onSignOut={logout}
            signOutRedirect="/"
          />
        ) : (
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="flex items-center gap-2 px-3 sm:px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-bold hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer whitespace-nowrap"
          >
            <User size={16} /> <span className="hidden sm:inline">Login / Sign Up</span>
            <span className="sm:hidden">Login</span>
          </button>
        )}
      </div>
    </header>
  );
}

// ==========================================
// PORTAL HEADER (staff)
// ==========================================
export function PortalHeader({ role, roleName, onMenuClick }) {
  const roleKey = role || String(roleName || '').toLowerCase();
  const now = new Date();
  const dateText = now.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  const weekdayText = now.toLocaleDateString(undefined, { weekday: 'long' });

  return (
    <header className="h-16 bg-white dark:bg-[#0B1426] border-b border-gray-100 dark:border-gray-800 px-4 sm:px-6 flex items-center gap-3 shrink-0 sticky top-0 z-20 font-sans">
      <button
        onClick={onMenuClick}
        type="button"
        className="p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg cursor-pointer shrink-0"
        aria-label="Toggle menu"
      >
        <MenuIcon size={20} />
      </button>

      <div className="flex-1 min-w-0">
        <StaffSearch role={roleKey} placeholder={roleKey === 'admin' ? 'Search everything...' : 'Search anything...'} />
      </div>

      <div className="flex items-center gap-1 sm:gap-2 shrink-0">
        <LanguageSelector />
        <ThemeToggle />
        <FullscreenToggle />

        <div className="hidden lg:flex items-center gap-2.5 px-3 py-1.5 mx-1" aria-label="Today">
          <Calendar size={18} className="text-gray-500 dark:text-slate-400" />
          <span className="leading-tight">
            <span className="block text-sm font-bold text-gray-900 dark:text-white">{dateText}</span>
            <span className="block text-xs text-gray-500 dark:text-slate-400">{weekdayText}</span>
          </span>
        </div>

        <NotificationBell role={roleKey} />

        <UserMenu role={roleKey} roleName={roleName} />
      </div>
    </header>
  );
}