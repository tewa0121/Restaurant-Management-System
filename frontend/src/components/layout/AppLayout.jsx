import React, { useState, useEffect, useRef, useCallback, Suspense } from 'react';
import { useNavigate, useLocation, Outlet } from 'react-router-dom';
import {
  Home, Utensils, Grid, Tag, ShoppingBag, Heart, Clock, User, BookOpen, HelpCircle, Gift,
  Search, Bell, X, Minus, Plus, Trash2, CreditCard, ArrowRight, CheckCircle2,
  LayoutDashboard, ChefHat, Receipt, Users, Sun, Moon, UtensilsCrossed,
  Settings as SettingsIcon, Calendar, UserCheck, UserCog, Boxes, Truck, BarChart3,
  History, Store, DollarSign, FileText, AlertTriangle, Menu as MenuIcon, CheckSquare,
  RotateCcw, Printer, LogOut,
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import ThemeLayout from './ThemeLayout';
import notificationService, { isNotificationRead } from '../../services/notificationService';
import usePolling from '../../hooks/usePolling';
import { UserBadge } from '../common/Badge';
import PageLoader from '../common/PageLoader';

// ==========================================
// 1. PORTAL CONFIG (roles + paths match App.jsx)
// ==========================================
const PORTALS = {
  admin: {
    roleName: 'Admin',
    portalTitle: 'Admin Portal',
    subtitle: 'System Overview & Administration',
    brandName: 'RestoAdmin',
    brandIcon: UtensilsCrossed,
    sections: [
      {
        title: null,
        items: [{ label: 'Dashboard', icon: LayoutDashboard, path: '/admin/panel/dashboard' }],
      },
      {
        title: 'MANAGEMENT',
        items: [
          { label: 'Users & Roles', icon: Users, path: '/admin/panel/users-and-roles' },
          { label: 'Restaurants', icon: Store, path: '/admin/panel/restaurants' }, // hidden: single-restaurant system
          { label: 'Menu Management', icon: UtensilsCrossed, path: '/admin/panel/menu-management' },
          { label: 'Table Management', icon: Grid, path: '/admin/panel/table-management' },
          { label: 'Order Management', icon: Receipt, path: '/admin/panel/order-management' },
          { label: 'Reservation Management', icon: Calendar, path: '/admin/panel/reservation-management' },
          { label: 'Customer Management', icon: UserCheck, path: '/admin/panel/customer-management' },
          { label: 'Employee Management', icon: UserCog, path: '/admin/panel/employee-management' },
          { label: 'Inventory Management', icon: Boxes, path: '/admin/panel/inventory-management' },
          { label: 'Supplier Management', icon: Truck, path: '/admin/panel/supplier-management' },
          { label: 'Delivery Management', icon: Truck, path: '/admin/panel/delivery-management' },
          { label: 'Payment Management', icon: DollarSign, path: '/admin/panel/payment-management' },
        ],
      },
      {
        title: 'ANALYTICS & REPORTS',
        items: [
          { label: 'Reports & Analytics', icon: BarChart3, path: '/admin/panel/reports-and-analytics' },
          { label: 'Logs & Activity', icon: History, path: '/admin/panel/logs-and-activity' },
        ],
      },
      {
        title: 'OTHER',
        items: [{ label: 'Settings', icon: SettingsIcon, path: '/admin/panel/settings' }],
      },
    ],
  },

  cashier: {
    roleName: 'Cashier',
    portalTitle: 'Cashier Portal',
    subtitle: 'POS Billing & Transactions',
    brandName: 'RestoCashier',
    brandIcon: DollarSign,
    sections: [
      {
        title: null,
        items: [{ label: 'Dashboard', icon: LayoutDashboard, path: '/cashier/dashboard' }],
      },
      {
        title: 'BILLING & ORDERS',
        items: [
          { label: 'New Bill', icon: Plus, path: '/cashier/new-bill' },
          { label: 'Active Bills', icon: FileText, path: '/cashier/active-bills' },
          { label: 'Hold Bills', icon: Clock, path: '/cashier/hold-bills' },
          { label: 'Order History', icon: History, path: '/cashier/order-history' },
        ],
      },
      {
        title: 'PAYMENTS',
        items: [
          { label: 'Payment History', icon: CreditCard, path: '/cashier/payment-history' },
          { label: 'Refunds', icon: RotateCcw, path: '/cashier/refunds' },
          { label: 'Receipts', icon: Printer, path: '/cashier/receipts' },
        ],
      },
      {
        title: 'REPORTS',
        items: [
          { label: 'Sales Summary', icon: BarChart3, path: '/cashier/sales-summary' },
          { label: 'Daily Cash Report', icon: FileText, path: '/cashier/daily-cash-report' },
        ],
      },
      {
        title: 'OTHER',
        items: [
          { label: 'Customers', icon: Users, path: '/cashier/customers' },
          { label: 'Settings', icon: SettingsIcon, path: '/cashier/settings' },
        ],
      },
    ],
  },

  kitchen: {
    roleName: 'Kitchen',
    portalTitle: 'Kitchen Portal',
    subtitle: 'Live Kitchen Order Management',
    brandName: 'RestoKitchen',
    brandIcon: ChefHat,
    sections: [
      {
        title: null,
        items: [{ label: 'Dashboard', icon: LayoutDashboard, path: '/kitchen/dashboard' }],
      },
      {
        title: 'KITCHEN OPERATIONS',
        items: [
          { label: 'Incoming Orders', icon: Calendar, path: '/kitchen/incoming-orders' },
          { label: 'In Progress', icon: Utensils, path: '/kitchen/in-progress' },
          { label: 'Ready to Serve', icon: CheckCircle2, path: '/kitchen/ready-to-serve' },
          { label: 'Completed Orders', icon: CheckSquare, path: '/kitchen/completed-orders' },
        ],
      },
      {
        title: 'INVENTORY',
        items: [
          { label: 'Ingredients', icon: Boxes, path: '/kitchen/ingredients' },
          { label: 'Stock Alerts', icon: AlertTriangle, path: '/kitchen/stock-alerts' },
        ],
      },
      {
        title: 'REPORTS',
        items: [
          { label: 'Kitchen Reports', icon: FileText, path: '/kitchen/reports' },
          { label: 'Performance', icon: BarChart3, path: '/kitchen/performance' },
        ],
      },
      {
        title: 'OTHER',
        items: [{ label: 'Settings', icon: SettingsIcon, path: '/kitchen/settings' }],
      },
    ],
  },

  manager: {
    roleName: 'Manager',
    portalTitle: 'Manager Portal',
    subtitle: 'Operations & Staff Planning',
    brandName: 'RestoManager',
    brandIcon: UserCheck,
    sections: [
      {
        title: null,
        items: [{ label: 'Dashboard', icon: LayoutDashboard, path: '/manager/dashboard' }],
      },
      {
        title: 'OPERATIONS',
        items: [
          { label: 'Orders', icon: Receipt, path: '/manager/orders' },
          { label: 'Table Management', icon: Grid, path: '/manager/table-management' },
          { label: 'Inventory Management', icon: Boxes, path: '/manager/inventory-management' },
          { label: 'Reservations', icon: Calendar, path: '/manager/reservations' },
          { label: 'Menu Management', icon: UtensilsCrossed, path: '/manager/menu-management' },
          { label: 'Employees', icon: UserCog, path: '/manager/employees' },
          { label: 'Customers', icon: UserCheck, path: '/manager/customers' },
          { label: 'Suppliers', icon: Truck, path: '/manager/suppliers' },
        ],
      },
      {
        title: 'REPORTS',
        items: [
          { label: 'Reports', icon: FileText, path: '/manager/reports' },
          { label: 'Sales & Revenue', icon: DollarSign, path: '/manager/sales-and-revenue' },
          { label: 'Analytics', icon: BarChart3, path: '/manager/analytics' },
          { label: 'Activity Log', icon: History, path: '/manager/activity-log' },
        ],
      },
      {
        title: 'OTHER',
        items: [{ label: 'Settings', icon: SettingsIcon, path: '/manager/settings' }],
      },
    ],
  },

  waiter: {
    roleName: 'Waiter',
    portalTitle: 'Waiter Portal',
    subtitle: 'Table Service & Ordering',
    brandName: 'RestoWaiter',
    brandIcon: Utensils,
    sections: [
      {
        title: null,
        items: [{ label: 'Dashboard', icon: LayoutDashboard, path: '/waiter/dashboard' }],
      },
      {
        title: 'ORDER MANAGEMENT',
        items: [
          { label: 'My Tables', icon: Grid, path: '/waiter/my-tables' },
          { label: 'New Order', icon: Plus, path: '/waiter/new-order' },
          { label: 'Orders', icon: Receipt, path: '/waiter/orders' },
          { label: 'Order History', icon: History, path: '/waiter/order-history' },
        ],
      },
      {
        title: 'TABLE MANAGEMENT',
        items: [
          { label: 'Tables', icon: Grid, path: '/waiter/tables' },
          { label: 'Reservations', icon: Calendar, path: '/waiter/reservations' },
        ],
      },
      {
        title: 'CUSTOMER',
        items: [
          { label: 'Customers', icon: Users, path: '/waiter/customers' },
          { label: 'Customer Requests', icon: Bell, path: '/waiter/customer-requests' },
        ],
      },
      {
        title: 'OTHER',
        items: [
          { label: 'Notifications', icon: Bell, path: '/waiter/notifications' },
          { label: 'My Profile', icon: User, path: '/waiter/profile' },
          { label: 'Settings', icon: SettingsIcon, path: '/waiter/settings' },
        ],
      },
    ],
  },
};

const CUSTOMER_NAV = [
  { label: 'Home', icon: Home, path: '/customer' },
  { label: 'Browse Menu', icon: Utensils, path: '/customer/menu' },
  { label: 'Categories', icon: Grid, path: '/customer/categories' },
  { label: 'Offers & Deals', icon: Tag, path: '/customer/offers' },
  { label: 'My Orders', icon: ShoppingBag, path: '/customer/orders' },
  { label: 'Favorites', icon: Heart, path: '/customer/favorites' },
  { label: 'Track Order', icon: Clock, path: '/customer/track' },
  { label: 'Profile', icon: User, path: '/customer/profile' },
  { label: 'Address Book', icon: BookOpen, path: '/customer/address' },
  { label: 'Help & Support', icon: HelpCircle, path: '/customer/help' },
];

const isPathActive = (current, itemPath) =>
  current === itemPath || (itemPath !== '/customer' && current.startsWith(itemPath + '/'));

const resolvePortalFromPath = (pathname = '') => {
  if (pathname.startsWith('/admin')) return 'admin';
  if (pathname.startsWith('/cashier')) return 'cashier';
  if (pathname.startsWith('/kitchen')) return 'kitchen';
  if (pathname.startsWith('/manager')) return 'manager';
  if (pathname.startsWith('/waiter')) return 'waiter';
  return 'customer';
};

// ==========================================
// 2. RESPONSIVE SIDEBAR WRAPPER
// ==========================================
function ResponsiveSidebar({ isOpen, onClose, children }) {
  return (
    <>
      <aside className="hidden md:flex w-52 min-w-[13rem] max-w-[13rem] bg-white dark:bg-[#0B1426] border-r border-gray-100 dark:border-gray-800 p-4 flex-col justify-start shrink-0 h-screen sticky top-0 z-30 font-sans transition-colors duration-200 overflow-y-auto scrollbar-thin">
        {children}
      </aside>

      {isOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex items-start font-sans">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-xs" onClick={onClose} />
          <div className="relative w-[16rem] bg-white dark:bg-[#0B1426] p-4 flex flex-col h-auto max-h-[85vh] mt-16 ml-3 rounded-2xl shadow-2xl z-10 overflow-y-auto border border-gray-100 dark:border-gray-800 scrollbar-thin">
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
// 3. CUSTOMER SIDEBAR CONTENT
// ==========================================
export function CustomerSidebarContent({ onCloseMobile }) {
  const navigate = useNavigate();
  const location = useLocation();

  const handleNav = (path) => {
    navigate(path);
    if (onCloseMobile) onCloseMobile();
  };

  return (
    <div className="flex flex-col justify-start h-auto space-y-4">
      <div className="space-y-4">
        <div onClick={() => handleNav('/customer')} className="flex items-center gap-2.5 px-1 cursor-pointer">
          <div className="w-9 h-9 bg-emerald-600 rounded-xl flex items-center justify-center text-white font-black shrink-0">
            <Utensils size={20} />
          </div>
          <div className="min-w-0">
            <h1 className="font-black text-emerald-600 text-base tracking-tight leading-none truncate">RestoDelight</h1>
            <span className="text-[9px] text-gray-400 font-medium truncate block mt-0.5">Good Food, Great Time</span>
          </div>
        </div>

        <nav className="space-y-0.5">
          {CUSTOMER_NAV.map((item) => {
            const Icon = item.icon;
            const isActive = isPathActive(location.pathname, item.path);
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => handleNav(item.path)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800/60'
                }`}
              >
                <Icon size={15} className="shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="mt-[10px] bg-emerald-50/60 dark:bg-gray-800/80 p-3 rounded-xl border border-emerald-100 dark:border-gray-700 text-center space-y-2 shrink-0">
        <div className="w-8 h-8 bg-white dark:bg-emerald-950 text-emerald-600 rounded-lg flex items-center justify-center mx-auto shadow-2xs">
          <Gift size={16} />
        </div>
        <div>
          <h4 className="font-black text-[11px] text-gray-900 dark:text-white">Get 10% OFF</h4>
          <p className="text-[9px] text-gray-500 dark:text-gray-400">on your first order</p>
        </div>
        <button
          type="button"
          onClick={() => handleNav('/customer/menu')}
          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-1.5 rounded-lg transition-all shadow-xs cursor-pointer"
        >
          Order Now
        </button>
      </div>
    </div>
  );
}

// ==========================================
// 4. STAFF SIDEBAR CONTENT (driven by PORTALS config)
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
          <div className="w-9 h-9 bg-emerald-600 rounded-xl flex items-center justify-center text-white font-black shrink-0 shadow-md">
            <BrandIcon size={20} />
          </div>
          <div className="min-w-0">
            <h1 className="font-black text-gray-900 dark:text-white text-base tracking-tight leading-none truncate">
              {portal.brandName}
            </h1>
            <span className="text-[9px] text-gray-400 font-medium truncate block mt-0.5">
              {portal.roleName} Portal
            </span>
          </div>
        </div>

        <nav className="space-y-0.5">
          {portal.sections.map((section, idx) => (
            <div key={idx} className="space-y-2 mt-3">
              {section.title && (
                <h3 className="text-[9px] font-black text-gray-400 dark:text-slate-400 tracking-wider px-2 mb-1 uppercase">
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
                      className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        isActive
                          ? 'bg-emerald-600 text-white shadow-xs'
                          : 'text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800/80 hover:text-gray-900 dark:hover:text-white'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Icon size={15} className="shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </div>
                      <span className="text-[10px] opacity-60">›</span>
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
              className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-all cursor-pointer"
            >
              <LogOut size={15} className="shrink-0" />
              <span>Logout</span>
            </button>
          </div>
        </nav>
      </div>
    </div>
  );
}

// ==========================================
// 4B. NOTIFICATIONS (per portal / page)
// ==========================================
// Where each role lands when a notification of a given type is clicked,
// and where its full notifications page lives (routes are declared in App.jsx).
const NOTIFICATION_TARGETS = {
  admin: {
    page: '/admin/panel/notifications',
    order: '/admin/panel/order-management',
    inventory: '/admin/panel/inventory-management',
    reservation: '/admin/panel/reservation-management',
    payment: '/admin/panel/payment-management',
  },
  cashier: {
    page: '/cashier/notifications',
    order: '/cashier/active-bills',
    payment: '/cashier/payment-history',
  },
  kitchen: {
    page: '/kitchen/notifications',
    order: '/kitchen/incoming-orders',
    inventory: '/kitchen/stock-alerts',
  },
  manager: {
    page: '/manager/notifications',
    order: '/manager/orders',
    inventory: '/manager/inventory-management',
    reservation: '/manager/reservations',
  },
  waiter: {
    page: '/waiter/notifications',
    order: '/waiter/orders',
    reservation: '/waiter/reservations',
  },
  customer: {
    page: '/notifications',
    order: '/orders',
  },
};

const timeAgo = (value) => {
  const time = new Date(value).getTime();
  if (!Number.isFinite(time)) return '';
  const seconds = Math.max(0, Math.floor((Date.now() - time) / 1000));
  if (seconds < 60) return 'Just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
};

export function NotificationBell({ role = 'customer' }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const wrapRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);

  const targets = NOTIFICATION_TARGETS[role] || NOTIFICATION_TARGETS.customer;
  const unread = items.filter((n) => !isNotificationRead(n)).length;

  // Real notifications from the API. Guests (not signed in) never call it,
  // because a 401 would clear the session and fire "auth:expired".
  const load = useCallback(async () => {
    if (!isAuthenticated) {
      setItems([]);
      return;
    }
    try {
      const list = await notificationService.getNotifications({ page: 1, limit: 20 });
      setItems(list);
    } catch {
      // keep what we already have; the bell must never break the header
    }
  }, [isAuthenticated]);

  useEffect(() => {
    load();
  }, [load]);

  usePolling(load, isAuthenticated ? 30000 : null);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e) => {
      if (wrapRef.current && wrapRef.current.contains(e.target)) return;
      setOpen(false);
    };
    document.addEventListener('pointerdown', handleOutside, true);
    return () => document.removeEventListener('pointerdown', handleOutside, true);
  }, [open]);

  const markRead = (id) =>
    setItems((prev) => prev.map((x) => (x.id === id ? { ...x, isRead: true, is_read: 1, read: true } : x)));

  const markAllRead = async () => {
    setItems((prev) => prev.map((x) => ({ ...x, isRead: true, is_read: 1, read: true })));
    try {
      await notificationService.markAllAsRead();
    } catch {
      load(); // roll back to what the server says
    }
  };

  const removeItem = async (id) => {
    setItems((prev) => prev.filter((n) => n.id !== id));
    try {
      await notificationService.deleteNotification(id);
    } catch {
      load();
    }
  };

  const handleItemClick = async (n) => {
    setOpen(false);
    if (!isNotificationRead(n)) {
      markRead(n.id);
      notificationService.markAsRead(n.id).catch(() => load());
    }
    const target = targets[n.type];
    if (target) navigate(target);
  };

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen((v) => !v);
          if (!open) load();
        }}
        aria-label={unread > 0 ? `Notifications, ${unread} unread` : 'Notifications'}
        className="relative p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors cursor-pointer"
      >
        <Bell size={18} />
        {unread > 0 && (
          <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 bg-rose-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
            {unread > 99 ? '99+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="fixed top-[66px] right-[3px] z-50 w-72 max-w-[calc(100vw-6px)] bg-white dark:bg-[#0B1426] border border-gray-200 dark:border-gray-800 rounded-2xl shadow-2xl overflow-hidden font-sans">
          <div className="flex items-center justify-between px-3 py-2.5 border-b border-gray-100 dark:border-gray-800">
            <h4 className="font-extrabold text-xs text-gray-900 dark:text-white flex items-center gap-1.5">
              <Bell size={13} className="text-emerald-600" /> Notifications
              {unread > 0 && (
                <span className="bg-emerald-600 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full">{unread}</span>
              )}
            </h4>
            <div className="flex items-center gap-2">
              {unread > 0 && (
                <button type="button" onClick={markAllRead} className="text-[10px] font-bold text-emerald-600 hover:underline cursor-pointer">
                  Mark all read
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close notifications"
                className="p-1 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer"
              >
                <X size={14} />
              </button>
            </div>
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-gray-50 dark:divide-gray-800/60 scrollbar-thin">
            {items.length === 0 ? (
              <p className="text-[11px] text-gray-400 py-6 text-center">
                {isAuthenticated ? 'No notifications yet.' : 'Sign in to see your notifications.'}
              </p>
            ) : (
              items.slice(0, 8).map((n) => {
                const read = isNotificationRead(n);
                return (
                  <div
                    key={n.id}
                    className={`flex items-start transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/60 ${
                      read ? '' : 'bg-emerald-50/60 dark:bg-emerald-950/20'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleItemClick(n)}
                      className="flex-1 min-w-0 text-left px-3 py-2.5 flex items-start gap-2 cursor-pointer"
                    >
                      <span className={`mt-1.5 w-1.5 h-1.5 rounded-full shrink-0 ${read ? 'bg-transparent' : 'bg-emerald-600'}`} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-[11px] text-gray-900 dark:text-white truncate">{n.title || 'Notification'}</span>
                          <span className="text-[9px] text-gray-400 shrink-0">{timeAgo(n.createdAt || n.created_at)}</span>
                        </div>
                        <p className="text-[10px] text-gray-500 dark:text-gray-400 leading-snug break-words line-clamp-3">
                          {n.message || n.body || ''}
                        </p>
                      </div>
                    </button>

                    {read && (
                      <button
                        type="button"
                        onClick={() => removeItem(n.id)}
                        aria-label="Dismiss notification"
                        className="mt-2 mr-2 p-1 rounded-lg text-gray-400 hover:text-rose-500 hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer shrink-0"
                      >
                        <X size={12} />
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {isAuthenticated && (
            <div className="px-3 py-2 border-t border-gray-100 dark:border-gray-800 text-center">
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  navigate(targets.page);
                }}
                className="text-[10px] font-extrabold text-emerald-600 hover:underline cursor-pointer"
              >
                View all notifications
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// Links shown in the header profile menu (Sign out is added by UserBadge).
// Only the waiter and customer portals have a dedicated profile page.
const PROFILE_MENU = {
  admin: [
    { label: 'Settings', icon: SettingsIcon, path: '/admin/panel/settings' },
    { label: 'Notifications', icon: Bell, path: '/admin/panel/notifications' },
  ],
  manager: [
    { label: 'Settings', icon: SettingsIcon, path: '/manager/settings' },
    { label: 'Notifications', icon: Bell, path: '/manager/notifications' },
  ],
  cashier: [
    { label: 'Settings', icon: SettingsIcon, path: '/cashier/settings' },
    { label: 'Notifications', icon: Bell, path: '/cashier/notifications' },
  ],
  kitchen: [
    { label: 'Settings', icon: SettingsIcon, path: '/kitchen/settings' },
    { label: 'Notifications', icon: Bell, path: '/kitchen/notifications' },
  ],
  waiter: [
    { label: 'My Profile', icon: User, path: '/waiter/profile' },
    { label: 'Settings', icon: SettingsIcon, path: '/waiter/settings' },
    { label: 'Notifications', icon: Bell, path: '/waiter/notifications' },
  ],
  customer: [
    { label: 'My Profile', icon: User, path: '/profile' },
    { label: 'My Orders', icon: ShoppingBag, path: '/orders' },
    { label: 'Favorites', icon: Heart, path: '/favorites' },
    { label: 'Notifications', icon: Bell, path: '/notifications' },
  ],
};

// ==========================================
// 5. CUSTOMER HEADER
// ==========================================
export function CustomerHeader({ onOpenCart, onOpenMobileMenu, searchQuery = '', onSearchChange }) {
  const { isDarkMode, toggleTheme } = useTheme();
  const { cart } = useCart();
  const { user, isAuthenticated, logout } = useAuth();

  const totalItemsCount = cart ? cart.reduce((sum, item) => sum + item.qty, 0) : 0;
  const displayName = user?.name || user?.fullName || 'Customer';

  return (
    <header className="h-16 bg-white dark:bg-[#0B1426] border-b border-gray-100 dark:border-gray-800 px-4 sm:px-6 flex items-center justify-between shrink-0 sticky top-0 z-20 font-sans">
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobileMenu}
          type="button"
          className="md:hidden p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg cursor-pointer"
          aria-label="Open sidebar"
        >
          <MenuIcon size={20} />
        </button>
        <div className="relative hidden sm:block w-64">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange?.(e.target.value)}
            placeholder="Search food, drinks..."
            className="w-full pl-9 pr-4 py-1.5 text-xs bg-gray-50 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-emerald-600 transition-colors"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <button
          onClick={toggleTheme}
          type="button"
          className="p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors cursor-pointer"
        >
          {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <NotificationBell role="customer" />

        <button
          onClick={onOpenCart}
          data-cart-toggle
          type="button"
          className="relative p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors cursor-pointer"
        >
          <ShoppingBag size={18} />
          {totalItemsCount > 0 && (
            <span className="absolute top-1 right-1 w-4 h-4 bg-emerald-600 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
              {totalItemsCount}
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
// 6. PORTAL HEADER
// ==========================================
export function PortalHeader({ title, subtitle, roleName, onOpenMobileMenu }) {
  const { isDarkMode, toggleTheme } = useTheme();
  const { user, isAuthenticated, logout } = useAuth();
  const displayName = user?.name || user?.fullName || 'System User';
  const roleKey = (roleName || '').toLowerCase();

  return (
    <header className="h-16 bg-white dark:bg-[#0B1426] border-b border-gray-100 dark:border-gray-800 px-4 sm:px-6 flex items-center justify-between shrink-0 sticky top-0 z-20 font-sans">
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobileMenu}
          type="button"
          className="md:hidden p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg cursor-pointer"
          aria-label="Open sidebar"
        >
          <MenuIcon size={20} />
        </button>
        <div>
          <h2 className="font-extrabold text-sm text-gray-900 dark:text-white uppercase tracking-wider leading-none">
            {title}
          </h2>
          <span className="text-[10px] text-gray-400 font-medium leading-none block mt-1">{subtitle}</span>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <button
          onClick={toggleTheme}
          type="button"
          className="p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors cursor-pointer"
        >
          {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <NotificationBell role={(roleName || '').toLowerCase()} />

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

// ==========================================
// 7. CUSTOMER CART PANEL
// ==========================================
export function CustomerCartPanel({ isOpen, onClose }) {
  const navigate = useNavigate();
  const location = useLocation();
  const panelRef = useRef(null);

  const { cart, removeFromCart, updateQuantity, subtotal, formatMoney } = useCart();

  const totalItemsCount = cart ? cart.reduce((sum, item) => sum + item.qty, 0) : 0;

  useEffect(() => {
    if (isOpen) onClose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleOutside = (e) => {
      if (panelRef.current && panelRef.current.contains(e.target)) return;
      if (e.target.closest && e.target.closest('[data-cart-toggle]')) return;
      onClose();
    };
    document.addEventListener('pointerdown', handleOutside, true);
    return () => document.removeEventListener('pointerdown', handleOutside, true);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Ordering happens on the real checkout page, which creates the order through the API
  // and lets the server calculate tax, delivery and promo codes. This panel only edits the cart.
  const goToCheckout = () => {
    onClose();
    navigate('/checkout');
  };

  return (
    <div className="fixed top-[66px] right-[3px] z-50 font-sans pointer-events-auto">
      <div
        ref={panelRef}
        style={{ width: '200px' }}
        className="bg-emerald-50 dark:bg-[#0B1426] border border-emerald-200 dark:border-gray-800 rounded-2xl shadow-2xl p-2.5 flex flex-col justify-start max-h-[85vh] overflow-y-auto transition-all shrink-0 relative"
      >
        <div className="flex items-center justify-between pb-2 border-b border-gray-100 dark:border-gray-800 shrink-0">
          <h3 className="font-extrabold text-[10px] flex items-center gap-1 text-gray-900 dark:text-white truncate">
            <ShoppingBag size={13} className="text-emerald-600 shrink-0" />
            <span>MY CART</span>
            <span className="bg-emerald-600 text-white text-[8px] font-black px-1.5 py-0.5 rounded-full shrink-0">
              {totalItemsCount}
            </span>
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="p-0.5 rounded text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer shrink-0"
          >
            <X size={14} />
          </button>
        </div>

        <div className="space-y-2 max-h-48 overflow-y-auto divide-y divide-gray-50 dark:divide-gray-800/60 pr-0.5 mt-2 shrink-0">
          {cart.length === 0 ? (
            <p className="text-[10px] text-gray-400 py-3 text-center">Cart is empty.</p>
          ) : (
            cart.map((item) => (
              <div key={item.id} className="pt-2 flex items-center gap-1.5 min-w-0">
                <img
                  src={item.image || '/assets/food-placeholders/food-burger.png'}
                  alt={item.name}
                  className="w-7 h-7 rounded-md object-cover shrink-0 bg-gray-50"
                />
                <div className="flex-1 min-w-0">
                  <h5 className="font-bold text-[9px] truncate text-gray-900 dark:text-white leading-tight">{item.name}</h5>
                  <span className="font-black text-[9px] text-emerald-600 block">{formatMoney(item.price * item.qty)}</span>
                </div>

                <div className="flex items-center gap-0.5 bg-gray-50 dark:bg-gray-800 p-0.5 rounded shrink-0">
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.id, item.qty - 1)}
                    aria-label={`Decrease ${item.name}`}
                    className="p-0.5 text-gray-500 hover:text-gray-900 dark:hover:text-white cursor-pointer"
                  >
                    <Minus size={8} />
                  </button>
                  <span className="text-[8px] font-bold px-0.5 text-gray-900 dark:text-white">{item.qty}</span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.id, item.qty + 1)}
                    aria-label={`Increase ${item.name}`}
                    className="p-0.5 text-gray-500 hover:text-gray-900 dark:hover:text-white cursor-pointer"
                  >
                    <Plus size={8} />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => removeFromCart(item.id)}
                  aria-label={`Remove ${item.name}`}
                  className="text-gray-400 hover:text-rose-500 p-0.5 shrink-0 cursor-pointer"
                >
                  <Trash2 size={11} />
                </button>
              </div>
            ))
          )}
        </div>

        <div className="mt-2 pt-2 border-t border-gray-100 dark:border-gray-800 shrink-0 space-y-2">
          <div className="flex justify-between text-[10px] font-black text-gray-900 dark:text-white">
            <span>Subtotal</span>
            <span className="text-emerald-600">{formatMoney(subtotal)}</span>
          </div>
          <p className="text-[8px] text-gray-400 leading-snug">Tax, delivery and promo codes are added at checkout.</p>
          <button
            type="button"
            onClick={goToCheckout}
            disabled={cart.length === 0}
            className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-200 dark:disabled:bg-gray-800 disabled:text-gray-400 text-white font-bold text-[10px] py-2 rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer disabled:cursor-not-allowed"
          >
            <span>Checkout</span>
            <ArrowRight size={11} />
          </button>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 8. CUSTOMER LAYOUT
// ==========================================
export function CustomerLayout({ children, context }) {
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <ThemeLayout>
      <div className="flex flex-row h-screen w-full overflow-hidden relative">
        <ResponsiveSidebar isOpen={isMobileMenuOpen} onClose={() => setIsMobileMenuOpen(false)}>
          <CustomerSidebarContent
            onCloseMobile={() => {
              setIsMobileMenuOpen(false);
              setIsCartOpen(false);
            }}
          />
        </ResponsiveSidebar>

        <div className="flex-1 flex flex-col min-w-0 h-screen relative overflow-hidden">
          <CustomerHeader
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onOpenCart={() => setIsCartOpen((v) => !v)}
            onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          />
          <main className="flex-1 overflow-y-auto p-4 sm:p-6 bg-gray-50 dark:bg-[#070D19] relative pointer-events-auto">
            {children || (
              <Suspense fallback={<PageLoader />}>
                <Outlet context={{ ...context, searchQuery, setSearchQuery, isCartOpen, setIsCartOpen }} />
              </Suspense>
            )}
            <CustomerCartPanel isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
          </main>
        </div>
      </div>
    </ThemeLayout>
  );
}

// ==========================================
// 9. SHARED STAFF PORTAL LAYOUT
// ==========================================
function StaffPortalLayout({ role, children, context }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const portal = PORTALS[role] || PORTALS.admin;

  return (
    <ThemeLayout>
      <div className="flex flex-row h-screen w-full overflow-hidden relative bg-gray-50 dark:bg-[#070D19] font-sans">
        <ResponsiveSidebar isOpen={isMobileMenuOpen} onClose={() => setIsMobileMenuOpen(false)}>
          <StaffSidebarContent role={role} onCloseMobile={() => setIsMobileMenuOpen(false)} />
        </ResponsiveSidebar>

        <div className="flex-1 flex flex-col min-w-0 h-screen relative overflow-hidden">
          <PortalHeader
            title={portal.portalTitle}
            subtitle={portal.subtitle}
            roleName={portal.roleName}
            onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          />
          <main className="flex-1 p-4 sm:p-6 overflow-y-auto bg-gray-50 dark:bg-[#070D19] text-gray-900 dark:text-slate-100">
            <Suspense fallback={<PageLoader />}>
              {children || <Outlet context={context} />}
            </Suspense>
          </main>
        </div>
      </div>
    </ThemeLayout>
  );
}

// ==========================================
// 10. STAFF LAYOUTS + DEFAULT APPLAYOUT
// ==========================================
export const AdminLayout = (props) => <StaffPortalLayout role="admin" {...props} />;
export const CashierLayout = (props) => <StaffPortalLayout role="cashier" {...props} />;
export const KitchenLayout = (props) => <StaffPortalLayout role="kitchen" {...props} />;
export const ManagerLayout = (props) => <StaffPortalLayout role="manager" {...props} />;
export const WaiterLayout = (props) => <StaffPortalLayout role="waiter" {...props} />;

export default function AppLayout({ children, context }) {
  const location = useLocation();
  const activePortal = resolvePortalFromPath(location.pathname);

  if (activePortal === 'customer') {
    return <CustomerLayout context={context}>{children}</CustomerLayout>;
  }
  return <StaffPortalLayout role={activePortal} context={context}>{children}</StaffPortalLayout>;
}