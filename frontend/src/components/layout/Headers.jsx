import React from 'react';
import { ShoppingBag, Sun, Moon, Menu as MenuIcon } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { UserBadge } from '../common/Badge';
import { NotificationBell } from './NotificationBell';
import { PROFILE_MENU } from './portalConfig';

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

// ==========================================
// CUSTOMER HEADER
// ==========================================
export function CustomerHeader({ onOpenCart, onOpenMobileMenu }) {
  const { cart } = useCart();
  const { user, isAuthenticated, logout } = useAuth();

  const totalItemsCount = cart
    ? cart.reduce((sum, item) => sum + (Number(item.qty ?? item.quantity ?? 1) || 1), 0)
    : 0;
  const displayName = user?.name || user?.fullName || 'Customer';
  const firstName = String(displayName).trim().split(/\s+/)[0];

  return (
    <header className="h-16 bg-white dark:bg-[#0B1426] border-b border-gray-100 dark:border-gray-800 px-4 sm:px-6 flex items-center justify-between shrink-0 sticky top-0 z-20 font-sans">
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onOpenMobileMenu}
          type="button"
          className="md:hidden p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg cursor-pointer"
          aria-label="Open menu"
        >
          <MenuIcon size={20} />
        </button>
        <p className="hidden sm:block text-sm font-bold text-gray-700 dark:text-gray-200 truncate">
          {isAuthenticated ? `Hello, ${firstName}` : 'Welcome'}
        </p>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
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

        <UserBadge
          name={displayName}
          email={user?.email}
          roleName="Customer"
          items={PROFILE_MENU.customer}
          signedIn={isAuthenticated}
          onSignOut={logout}
          signOutRedirect="/"
        />
      </div>
    </header>
  );
}

// ==========================================
// PORTAL HEADER (staff)
// ==========================================
export function PortalHeader({ title, subtitle, roleName, onOpenMobileMenu }) {
  const { user, isAuthenticated, logout } = useAuth();
  const displayName = user?.name || user?.fullName || 'System User';
  const roleKey = (roleName || '').toLowerCase();

  return (
    <header className="h-16 bg-white dark:bg-[#0B1426] border-b border-gray-100 dark:border-gray-800 px-4 sm:px-6 flex items-center justify-between shrink-0 sticky top-0 z-20 font-sans">
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onOpenMobileMenu}
          type="button"
          className="md:hidden p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg cursor-pointer"
          aria-label="Open menu"
        >
          <MenuIcon size={20} />
        </button>
        <div className="min-w-0">
          <h2 className="font-extrabold text-sm text-gray-900 dark:text-white uppercase tracking-wider leading-none truncate">
            {title}
          </h2>
          <span className="text-xs text-gray-400 font-medium leading-none block mt-1 truncate">{subtitle}</span>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <ThemeToggle />

        <NotificationBell role={roleKey} />

        <UserBadge
          name={displayName}
          email={user?.email}
          roleName={roleName}
          items={PROFILE_MENU[roleKey] || []}
          signedIn={isAuthenticated}
          onSignOut={logout}
          signOutRedirect="/admin"
        />
      </div>
    </header>
  );
}