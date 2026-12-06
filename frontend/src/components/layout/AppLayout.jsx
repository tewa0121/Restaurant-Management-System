


// import React, { useState, useEffect, useRef, useCallback } from 'react';
// import { useNavigate, useLocation, Outlet } from 'react-router-dom';
// import {
//   Home,
//   Utensils,
//   Grid,
//   Tag,
//   ShoppingBag,
//   Heart,
//   Clock,
//   User,
//   BookOpen,
//   HelpCircle,
//   Gift,
//   Search,
//   Bell,
//   X,
//   Minus,
//   Plus,
//   Trash2,
//   CreditCard,
//   ArrowRight,
//   CheckCircle2,
//   LayoutDashboard,
//   ChefHat,
//   Receipt,
//   Users,
//   Sun,
//   Moon,
//   UtensilsCrossed,
//   Settings as SettingsIcon,
//   Calendar,
//   UserCheck,
//   UserCog,
//   Boxes,
//   Truck,
//   BarChart3,
//   History,
//   Store,
//   DollarSign,
//   FileText,
//   AlertTriangle,
//   Menu as MenuIcon,
//   CheckSquare,
//   RotateCcw,
//   Printer,
//   LogOut,
//   ChevronDown,
//   Camera,
//   RefreshCw,
//   ArrowLeft,
//   MapPin,
//   ShieldCheck,
//   Upload,
//   Package,
//   Eye,
//   EyeOff,
//   Lock,
//   Mail,
//   Phone,
//   Banknote,
//   Wallet,
// } from 'lucide-react';
// import { useCart } from '../../context/CartContext';
// import { useAuth } from '../../context/AuthContext';
// import { useTheme } from '../../context/ThemeContext';
// import ThemeLayout from './ThemeLayout';

// // ==========================================
// // 1. PORTAL CONFIG (roles + paths match App.jsx)
// // ==========================================
// const PORTALS = {
//   admin: {
//     roleName: 'Admin',
//     portalTitle: 'Admin Portal',
//     subtitle: 'System Overview & Administration',
//     brandName: 'RestoAdmin',
//     brandIcon: UtensilsCrossed,
//     dashboardPath: '/admin/panel/dashboard',
//     profilePath: '/admin/panel/settings',
//     settingsPath: '/admin/panel/settings',
//     sections: [
//       {
//         title: null,
//         items: [
//           { label: 'Dashboard', icon: LayoutDashboard, path: '/admin/panel/dashboard' },
//         ],
//       },
//       {
//         title: 'MANAGEMENT',
//         items: [
//           { label: 'Users & Roles', icon: Users, path: '/admin/panel/users-and-roles' },
//           { label: 'Restaurants', icon: Store, path: '/admin/panel/restaurants' },
//           { label: 'Menu Management', icon: UtensilsCrossed, path: '/admin/panel/menu-management' },
//           { label: 'Table Management', icon: Grid, path: '/admin/panel/table-management' },
//           { label: 'Order Management', icon: Receipt, path: '/admin/panel/order-management' },
//           { label: 'Reservation Management', icon: Calendar, path: '/admin/panel/reservation-management' },
//           { label: 'Customer Management', icon: UserCheck, path: '/admin/panel/customer-management' },
//           { label: 'Employee Management', icon: UserCog, path: '/admin/panel/employee-management' },
//           { label: 'Inventory Management', icon: Boxes, path: '/admin/panel/inventory-management' },
//           { label: 'Supplier Management', icon: Truck, path: '/admin/panel/supplier-management' },
//           { label: 'Delivery Management', icon: Truck, path: '/admin/panel/delivery-management' },
//           { label: 'Payment Management', icon: DollarSign, path: '/admin/panel/payment-management' },
//         ],
//       },
//       {
//         title: 'ANALYTICS & REPORTS',
//         items: [
//           { label: 'Reports & Analytics', icon: BarChart3, path: '/admin/panel/reports-and-analytics' },
//           { label: 'Logs & Activity', icon: History, path: '/admin/panel/logs-and-activity' },
//         ],
//       },
//       {
//         title: 'OTHER',
//         items: [
//           { label: 'Settings', icon: SettingsIcon, path: '/admin/panel/settings' },
//         ],
//       },
//     ],
//   },

//   cashier: {
//     roleName: 'Cashier',
//     portalTitle: 'Cashier Portal',
//     subtitle: 'POS Billing & Transactions',
//     brandName: 'RestoCashier',
//     brandIcon: DollarSign,
//     dashboardPath: '/cashier/dashboard',
//     profilePath: '/cashier/settings',
//     settingsPath: '/cashier/settings',
//     sections: [
//       {
//         title: null,
//         items: [
//           { label: 'Dashboard', icon: LayoutDashboard, path: '/cashier/dashboard' },
//         ],
//       },
//       {
//         title: 'BILLING & ORDERS',
//         items: [
//           { label: 'New Bill', icon: Plus, path: '/cashier/new-bill' },
//           { label: 'Active Bills', icon: FileText, path: '/cashier/active-bills' },
//           { label: 'Hold Bills', icon: Clock, path: '/cashier/hold-bills' },
//           { label: 'Order History', icon: History, path: '/cashier/order-history' },
//         ],
//       },
//       {
//         title: 'PAYMENTS',
//         items: [
//           { label: 'Payment History', icon: CreditCard, path: '/cashier/payment-history' },
//           { label: 'Refunds', icon: RotateCcw, path: '/cashier/refunds' },
//           { label: 'Receipts', icon: Printer, path: '/cashier/receipts' },
//         ],
//       },
//       {
//         title: 'REPORTS',
//         items: [
//           { label: 'Sales Summary', icon: BarChart3, path: '/cashier/sales-summary' },
//           { label: 'Daily Cash Report', icon: FileText, path: '/cashier/daily-cash-report' },
//         ],
//       },
//       {
//         title: 'OTHER',
//         items: [
//           { label: 'Customers', icon: Users, path: '/cashier/customers' },
//           { label: 'Settings', icon: SettingsIcon, path: '/cashier/settings' },
//         ],
//       },
//     ],
//   },

//   kitchen: {
//     roleName: 'Kitchen',
//     portalTitle: 'Kitchen Portal',
//     subtitle: 'Live Kitchen Order Management',
//     brandName: 'RestoKitchen',
//     brandIcon: ChefHat,
//     dashboardPath: '/kitchen/dashboard',
//     profilePath: '/kitchen/settings',
//     settingsPath: '/kitchen/settings',
//     sections: [
//       {
//         title: null,
//         items: [
//           { label: 'Dashboard', icon: LayoutDashboard, path: '/kitchen/dashboard' },
//         ],
//       },
//       {
//         title: 'KITCHEN OPERATIONS',
//         items: [
//           { label: 'Incoming Orders', icon: Calendar, path: '/kitchen/incoming-orders' },
//           { label: 'In Progress', icon: Utensils, path: '/kitchen/in-progress' },
//           { label: 'Ready to Serve', icon: CheckCircle2, path: '/kitchen/ready-to-serve' },
//           { label: 'Completed Orders', icon: CheckSquare, path: '/kitchen/completed-orders' },
//         ],
//       },
//       {
//         title: 'INVENTORY',
//         items: [
//           { label: 'Ingredients', icon: Boxes, path: '/kitchen/ingredients' },
//           { label: 'Stock Alerts', icon: AlertTriangle, path: '/kitchen/stock-alerts' },
//         ],
//       },
//       {
//         title: 'REPORTS',
//         items: [
//           { label: 'Kitchen Reports', icon: FileText, path: '/kitchen/reports' },
//           { label: 'Performance', icon: BarChart3, path: '/kitchen/performance' },
//         ],
//       },
//       {
//         title: 'OTHER',
//         items: [
//           { label: 'Settings', icon: SettingsIcon, path: '/kitchen/settings' },
//         ],
//       },
//     ],
//   },

//   manager: {
//     roleName: 'Manager',
//     portalTitle: 'Manager Portal',
//     subtitle: 'Operations & Staff Planning',
//     brandName: 'RestoManager',
//     brandIcon: UserCheck,
//     dashboardPath: '/manager/dashboard',
//     profilePath: '/manager/settings',
//     settingsPath: '/manager/settings',
//     sections: [
//       {
//         title: null,
//         items: [
//           { label: 'Dashboard', icon: LayoutDashboard, path: '/manager/dashboard' },
//         ],
//       },
//       {
//         title: 'OPERATIONS',
//         items: [
//           { label: 'Orders', icon: Receipt, path: '/manager/orders' },
//           { label: 'Table Management', icon: Grid, path: '/manager/table-management' },
//           { label: 'Inventory Management', icon: Boxes, path: '/manager/inventory-management' },
//           { label: 'Reservations', icon: Calendar, path: '/manager/reservations' },
//           { label: 'Menu Management', icon: UtensilsCrossed, path: '/manager/menu-management' },
//           { label: 'Employees', icon: UserCog, path: '/manager/employees' },
//           { label: 'Customers', icon: UserCheck, path: '/manager/customers' },
//           { label: 'Suppliers', icon: Truck, path: '/manager/suppliers' },
//         ],
//       },
//       {
//         title: 'REPORTS',
//         items: [
//           { label: 'Reports', icon: FileText, path: '/manager/reports' },
//           { label: 'Sales & Revenue', icon: DollarSign, path: '/manager/sales-and-revenue' },
//           { label: 'Refunds', icon: RotateCcw, path: '/manager/refunds' },
//           { label: 'Analytics', icon: BarChart3, path: '/manager/analytics' },
//           { label: 'Activity Log', icon: History, path: '/manager/activity-log' },
//         ],
//       },
//       {
//         title: 'OTHER',
//         items: [
//           { label: 'Settings', icon: SettingsIcon, path: '/manager/settings' },
//         ],
//       },
//     ],
//   },

//   waiter: {
//     roleName: 'Waiter',
//     portalTitle: 'Waiter Portal',
//     subtitle: 'Table Service & Ordering',
//     brandName: 'RestoWaiter',
//     brandIcon: Utensils,
//     dashboardPath: '/waiter/dashboard',
//     profilePath: '/waiter/profile',
//     settingsPath: '/waiter/settings',
//     sections: [
//       {
//         title: null,
//         items: [
//           { label: 'Dashboard', icon: LayoutDashboard, path: '/waiter/dashboard' },
//         ],
//       },
//       {
//         title: 'ORDER MANAGEMENT',
//         items: [
//           { label: 'My Tables', icon: Grid, path: '/waiter/my-tables' },
//           { label: 'New Order', icon: Plus, path: '/waiter/new-order' },
//           { label: 'Orders', icon: Receipt, path: '/waiter/orders' },
//           { label: 'Order History', icon: History, path: '/waiter/order-history' },
//         ],
//       },
//       {
//         title: 'TABLE MANAGEMENT',
//         items: [
//           { label: 'Tables', icon: Grid, path: '/waiter/tables' },
//           { label: 'Reservations', icon: Calendar, path: '/waiter/reservations' },
//         ],
//       },
//       {
//         title: 'CUSTOMER',
//         items: [
//           { label: 'Customers', icon: Users, path: '/waiter/customers' },
//           { label: 'Customer Requests', icon: Bell, path: '/waiter/customer-requests' },
//         ],
//       },
//       {
//         title: 'OTHER',
//         items: [
//           { label: 'Notifications', icon: Bell, path: '/waiter/notifications' },
//           { label: 'My Profile', icon: User, path: '/waiter/profile' },
//           { label: 'Settings', icon: SettingsIcon, path: '/waiter/settings' },
//         ],
//       },
//     ],
//   },
// };

// const CUSTOMER_NAV = [
//   { label: 'Home', icon: Home, path: '/customer' },
//   { label: 'Browse Menu', icon: Utensils, path: '/customer/menu' },
//   { label: 'Categories', icon: Grid, path: '/customer/categories' },
//   { label: 'Offers & Deals', icon: Tag, path: '/customer/offers' },
//   { label: 'My Orders', icon: ShoppingBag, path: '/customer/orders' },
//   { label: 'Favorites', icon: Heart, path: '/customer/favorites' },
//   { label: 'Track Order', icon: Clock, path: '/customer/track' },
//   { label: 'Profile', icon: User, path: '/customer/profile' },
//   { label: 'Address Book', icon: BookOpen, path: '/customer/address' },
//   { label: 'Help & Support', icon: HelpCircle, path: '/customer/help' },
// ];

// const FLOW_STEPS = [
//   { num: 1, label: 'Cart', path: '/customer/cart' },
//   { num: 2, label: 'Account', path: '/customer/auth' },
//   { num: 3, label: 'Checkout', path: '/customer/checkout' },
//   { num: 4, label: 'Payment', path: '/customer/payment' },
//   { num: 5, label: 'Confirmed', path: '/customer/order-confirmation' },
//   { num: 6, label: 'My Orders', path: '/customer/orders' },
// ];

// const isPathActive = (current, itemPath) =>
//   current === itemPath || (itemPath !== '/customer' && current.startsWith(itemPath + '/'));

// // ==========================================
// // SHARED AUTH, CART, ORDER & PAYMENT HELPERS
// // ==========================================
// const RAW_API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
// const API_BASE = RAW_API.endsWith('/api') ? RAW_API : `${RAW_API.replace(/\/+$/, '')}/api`;
// const API_ORIGIN = API_BASE.replace(/\/api\/?$/, '');
// const RESUME_KEY = 'resto_resume_checkout';
// const PAYMENT_DRAFT_KEY = 'resto_payment_draft';
// const LAST_ORDER_KEY = 'resto_last_confirmed_order';
// const ORDERS_CACHE_KEY = 'resto_my_orders_cache';
// const ROLE_PROFILES_KEY = 'resto_role_profiles';
// const PROFILE_UPDATED_EVENT = 'resto:profile-updated';
// const NOTIFICATIONS_UPDATED_EVENT = 'resto:notifications-updated';
// const ORDERS_UPDATED_EVENT = 'resto:orders-updated';

// const BANK_ACCOUNTS = [
//   {
//     id: 'cbe_bank',
//     label: 'Commercial Bank of Ethiopia (CBE)',
//     accountName: 'RestoAdmin Hospitality PLC',
//     accountNumber: '1000482910472',
//     branch: 'Bole Medhanialem Branch',
//   },
//   {
//     id: 'awash_bank',
//     label: 'Awash Bank',
//     accountName: 'RestoAdmin Hospitality PLC',
//     accountNumber: '01308192044500',
//     branch: 'Addis Ababa Main',
//   },
// ];

// function getInitialsFromName(rawName, fallbackRole = 'customer') {
//   const cleaned = String(rawName || '').trim();
//   if (cleaned) {
//     const parts = cleaned.split(/\s+/).filter(Boolean);
//     if (parts.length >= 2) {
//       const firstInitial = parts[0][0] || '';
//       const lastInitial = parts[parts.length - 1][0] || '';
//       return `${firstInitial}${lastInitial}`.toUpperCase();
//     }
//     if (parts[0].length >= 2) {
//       return parts[0].slice(0, 2).toUpperCase();
//     }
//     return parts[0][0].toUpperCase();
//   }
//   return fallbackRole === 'customer' ? 'CU' : String(fallbackRole || 'U').slice(0, 2).toUpperCase();
// }

// function validatePaymentReference(method, rawRef) {
//   const cleaned = String(rawRef || '').trim().toUpperCase().replace(/\s+/g, '');
//   if (method === 'telebirr') {
//     if (!/^[A-Z0-9]{10}$/.test(cleaned)) {
//       return {
//         ok: false,
//         cleaned,
//         message: 'Telebirr reference must be 10 alphanumeric characters (e.g. CG84K2M91P).',
//       };
//     }
//     return { ok: true, cleaned };
//   }
//   if (method === 'cbe_birr') {
//     if (!/^FT[A-Z0-9]{10,12}$/.test(cleaned)) {
//       return {
//         ok: false,
//         cleaned,
//         message: 'CBE Birr reference must start with FT followed by 10–12 characters (e.g. FT2633689104).',
//       };
//     }
//     return { ok: true, cleaned };
//   }
//   if (method === 'bank_transfer') {
//     if (!/^[A-Z0-9]{8,16}$/.test(cleaned)) {
//       return {
//         ok: false,
//         cleaned,
//         message: 'Bank transfer reference must be 8–16 alphanumeric characters (e.g. FT2633690142).',
//       };
//     }
//     return { ok: true, cleaned };
//   }
//   return { ok: true, cleaned };
// }

// function resolveMediaUrl(url) {
//   if (!url || typeof url !== 'string') return '';
//   const trimmed = url.trim();
//   if (!trimmed) return '';
//   if (
//     trimmed.startsWith('http://') ||
//     trimmed.startsWith('https://') ||
//     trimmed.startsWith('data:') ||
//     trimmed.startsWith('blob:')
//   ) {
//     return trimmed;
//   }
//   const cleanPath = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
//   return `${API_ORIGIN}${cleanPath}`;
// }

// function readResume() {
//   try {
//     return JSON.parse(sessionStorage.getItem(RESUME_KEY) || 'null');
//   } catch {
//     return null;
//   }
// }

// function writeResume(data) {
//   try {
//     sessionStorage.setItem(RESUME_KEY, JSON.stringify(data));
//   } catch {
//     // ignore storage errors
//   }
// }

// function clearResume() {
//   try {
//     sessionStorage.removeItem(RESUME_KEY);
//   } catch {
//     // ignore storage errors
//   }
// }

// function writePaymentDraft(data) {
//   try {
//     sessionStorage.setItem(PAYMENT_DRAFT_KEY, JSON.stringify(data));
//   } catch {
//     // ignore storage errors
//   }
// }

// function readPaymentDraft() {
//   try {
//     return JSON.parse(sessionStorage.getItem(PAYMENT_DRAFT_KEY) || 'null');
//   } catch {
//     return null;
//   }
// }

// function clearPaymentDraft() {
//   try {
//     sessionStorage.removeItem(PAYMENT_DRAFT_KEY);
//   } catch {
//     // ignore storage errors
//   }
// }

// function readCachedOrders() {
//   try {
//     const parsed = JSON.parse(localStorage.getItem(ORDERS_CACHE_KEY) || '[]');
//     return Array.isArray(parsed) ? parsed : [];
//   } catch {
//     return [];
//   }
// }

// function writeCachedOrders(list) {
//   try {
//     localStorage.setItem(ORDERS_CACHE_KEY, JSON.stringify(list.slice(0, 40)));
//   } catch {
//     // ignore storage errors
//   }
// }

// function saveLastConfirmedOrder(order) {
//   try {
//     sessionStorage.setItem(LAST_ORDER_KEY, JSON.stringify(order));
//   } catch {
//     // ignore storage errors
//   }
// }

// function readLastConfirmedOrder() {
//   try {
//     return JSON.parse(sessionStorage.getItem(LAST_ORDER_KEY) || 'null');
//   } catch {
//     return null;
//   }
// }

// function getAuthToken() {
//   return (
//     localStorage.getItem('token') ||
//     localStorage.getItem('accessToken') ||
//     localStorage.getItem('authToken') ||
//     sessionStorage.getItem('token') ||
//     sessionStorage.getItem('accessToken') ||
//     ''
//   );
// }

// function getStoredUser() {
//   try {
//     return JSON.parse(
//       localStorage.getItem('user') || sessionStorage.getItem('user') || 'null'
//     );
//   } catch {
//     return null;
//   }
// }

// function readRoleProfilesMap() {
//   try {
//     const parsed = JSON.parse(localStorage.getItem(ROLE_PROFILES_KEY) || '{}');
//     return parsed && typeof parsed === 'object' ? parsed : {};
//   } catch {
//     return {};
//   }
// }

// function saveRoleProfile(roleKey, userObj) {
//   if (!roleKey || !userObj || typeof userObj !== 'object') return;
//   const normalizedRole = String(roleKey).toLowerCase();
//   try {
//     const map = readRoleProfilesMap();
//     map[normalizedRole] = {
//       ...(map[normalizedRole] || {}),
//       ...userObj,
//       role: normalizedRole,
//     };
//     localStorage.setItem(ROLE_PROFILES_KEY, JSON.stringify(map));
//   } catch {
//     // ignore storage errors
//   }
// }

// function getRoleProfile(roleKey) {
//   if (!roleKey) return null;
//   const normalizedRole = String(roleKey).toLowerCase();
//   const map = readRoleProfilesMap();
//   return map[normalizedRole] || null;
// }

// function persistStoredUser(nextUser) {
//   if (!nextUser || typeof nextUser !== 'object') return;
//   const roleKey = String(nextUser.role || 'customer').toLowerCase();
//   saveRoleProfile(roleKey, nextUser);
//   try {
//     if (localStorage.getItem('user') !== null) {
//       localStorage.setItem('user', JSON.stringify(nextUser));
//     } else if (sessionStorage.getItem('user') !== null) {
//       sessionStorage.setItem('user', JSON.stringify(nextUser));
//     } else {
//       localStorage.setItem('user', JSON.stringify(nextUser));
//     }
//   } catch {
//     // ignore storage errors
//   }
// }

// function emitProfileUpdated(userObj) {
//   if (!userObj) return;
//   persistStoredUser(userObj);
//   window.dispatchEvent(new CustomEvent(PROFILE_UPDATED_EVENT, { detail: userObj }));
// }

// function buildAuthHeaders(token, isMultipart = false) {
//   const headers = {};
//   if (!isMultipart) headers['Content-Type'] = 'application/json';
//   if (token) headers.Authorization = `Bearer ${token}`;
//   return headers;
// }

// function extractToken(payload) {
//   if (!payload || typeof payload !== 'object') return '';
//   return (
//     payload.token ||
//     payload.accessToken ||
//     payload.jwt ||
//     payload.data?.token ||
//     payload.data?.accessToken ||
//     payload.data?.jwt ||
//     payload.data?.tokens?.accessToken ||
//     payload.tokens?.accessToken ||
//     ''
//   );
// }

// function extractUser(payload, fallback = {}) {
//   const rawUser =
//     payload?.user ||
//     payload?.customer ||
//     payload?.data?.user ||
//     payload?.data?.customer ||
//     payload?.data ||
//     (payload?.email || payload?.id || payload?._id ? payload : null);

//   if (rawUser && typeof rawUser === 'object' && !Array.isArray(rawUser)) {
//     const mergedName =
//       rawUser.name ||
//       rawUser.full_name ||
//       rawUser.fullName ||
//       [rawUser.first_name || rawUser.firstName, rawUser.last_name || rawUser.lastName]
//         .filter(Boolean)
//         .join(' ') ||
//       fallback.name ||
//       '';
//     const mergedAvatar = resolveMediaUrl(
//       rawUser.avatar ||
//         rawUser.avatar_url ||
//         rawUser.photo_url ||
//         rawUser.profile_image ||
//         rawUser.profileImage ||
//         rawUser.image ||
//         fallback.avatar ||
//         fallback.avatar_url ||
//         ''
//     );
//     return {
//       ...fallback,
//       ...rawUser,
//       name: mergedName,
//       avatar: mergedAvatar,
//       avatar_url: mergedAvatar,
//       role: String(rawUser.role || fallback.role || 'customer').toLowerCase(),
//     };
//   }
//   const fallbackAvatar = resolveMediaUrl(
//     fallback.avatar || fallback.avatar_url || fallback.photo_url || fallback.image || ''
//   );
//   return {
//     ...fallback,
//     avatar: fallbackAvatar,
//     avatar_url: fallbackAvatar,
//     role: String(fallback.role || 'customer').toLowerCase(),
//   };
// }

// function matchesRole(userObj, targetRole) {
//   if (!userObj) return false;
//   const uRole = String(userObj.role || '').toLowerCase();
//   if (!uRole) return false;
//   if (targetRole === 'customer') {
//     return ['customer', 'user', 'client'].includes(uRole);
//   }
//   return uRole === targetRole;
// }

// function resolveUserForRole(targetRole, authUser) {
//   const normalizedTarget = String(targetRole || 'customer').toLowerCase();
//   const stored = getStoredUser();
//   const savedForRole = getRoleProfile(normalizedTarget);

//   if (matchesRole(authUser, normalizedTarget)) {
//     return { ...(savedForRole || {}), ...authUser, role: normalizedTarget };
//   }
//   if (matchesRole(stored, normalizedTarget)) {
//     return { ...(savedForRole || {}), ...stored, role: normalizedTarget };
//   }
//   if (savedForRole) {
//     return { ...savedForRole, role: normalizedTarget };
//   }
//   if (normalizedTarget === 'customer') {
//     return {
//       name: 'Customer Account',
//       email: 'customer@resto.com',
//       role: 'customer',
//     };
//   }
//   return {
//     name: PORTALS[normalizedTarget]?.roleName || 'User',
//     email: `${normalizedTarget}@resto.com`,
//     role: normalizedTarget,
//   };
// }

// function normalizeCartItem(item, index = 0) {
//   const rawId =
//     item.menu_item_id ?? item.menuItemId ?? item.id ?? item._id ?? `item-${index}`;
//   const qty = Math.max(1, Number(item.qty ?? item.quantity ?? 1));
//   const price = Number(item.price ?? item.unit_price ?? 0);
//   return {
//     ...item,
//     id: rawId,
//     menu_item_id: item.menu_item_id ?? item.menuItemId ?? rawId,
//     name: item.name || item.title || 'Dish',
//     price,
//     qty,
//     image: resolveMediaUrl(item.image || item.image_url) || '/assets/food-placeholders/food-burger.png',
//   };
// }

// function formatEtb(amount) {
//   const num = Number(amount || 0);
//   const formatted = Number.isInteger(num)
//     ? num.toLocaleString('en-US')
//     : num.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
//   return `ETB ${formatted}`;
// }

// function hasValidCustomerSession(contextUser) {
//   const token = getAuthToken();
//   if (!token) return false;
//   const activeUser = contextUser || getStoredUser();
//   if (
//     activeUser?.role &&
//     !['customer', 'user', 'client'].includes(String(activeUser.role).toLowerCase())
//   ) {
//     return false;
//   }
//   return true;
// }

// async function authRequest(path, body) {
//   let res;
//   try {
//     res = await fetch(`${API_BASE}${path}`, {
//       method: 'POST',
//       headers: { 'Content-Type': 'application/json' },
//       body: JSON.stringify(body),
//     });
//   } catch {
//     throw new Error('Cannot reach the server. Is the backend running?');
//   }
//   const json = await res.json().catch(() => ({}));
//   if (!res.ok) {
//     const err = new Error(
//       res.status === 409
//         ? json.message || 'An account with this email or phone already exists. Please log in.'
//         : json.message || json.error || `Request failed (${res.status})`
//     );
//     err.status = res.status;
//     throw err;
//   }
//   return json;
// }

// async function fetchDbCart(token) {
//   if (!token) return null;
//   const res = await fetch(`${API_BASE}/cart`, {
//     headers: buildAuthHeaders(token),
//   });
//   if (res.status === 404 || res.status === 401) return null;
//   if (!res.ok) return null;
//   const json = await res.json().catch(() => ({}));
//   const raw =
//     json?.data?.items ||
//     json?.items ||
//     json?.cart ||
//     (Array.isArray(json?.data) ? json.data : []);
//   if (!Array.isArray(raw)) return [];
//   return raw.map(normalizeCartItem);
// }

// async function saveDbCart(token, items) {
//   if (!token) return false;
//   const res = await fetch(`${API_BASE}/cart`, {
//     method: 'PUT',
//     headers: buildAuthHeaders(token),
//     body: JSON.stringify({
//       items: items.map((item, idx) => {
//         const norm = normalizeCartItem(item, idx);
//         return {
//           menu_item_id: norm.menu_item_id,
//           name: norm.name,
//           price: norm.price,
//           qty: norm.qty,
//           image: norm.image,
//         };
//       }),
//     }),
//   });
//   return res.ok;
// }

// // ==========================================
// // ORDERING WORKFLOW DB HELPERS
// // ==========================================
// function formatRelativeTime(raw) {
//   if (!raw) return 'Just now';
//   if (typeof raw === 'string' && raw.endsWith('ago')) return raw;
//   const d = new Date(raw);
//   if (Number.isNaN(d.getTime())) return String(raw);
//   const diffSec = Math.max(0, Math.floor((Date.now() - d.getTime()) / 1000));
//   if (diffSec < 60) return 'Just now';
//   if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
//   if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
//   return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
// }

// function normalizeOrderRecord(raw, index = 0) {
//   const id = raw.id ?? raw.order_id ?? raw.orderId ?? raw._id ?? `ORD-${1000 + index}`;
//   const rawItems =
//     raw.items ||
//     raw.order_items ||
//     raw.orderItems ||
//     raw.products ||
//     [];
//   const items = Array.isArray(rawItems)
//     ? rawItems.map((it, i) => ({
//         id: it.id ?? it.menu_item_id ?? `${id}-item-${i}`,
//         name: it.name || it.title || it.item_name || 'Dish',
//         qty: Math.max(1, Number(it.qty ?? it.quantity ?? 1)),
//         price: Number(it.price ?? it.unit_price ?? 0),
//         image:
//           resolveMediaUrl(it.image || it.image_url || it.thumbnail || it.photo) ||
//           '/assets/food-placeholders/food-burger.png',
//       }))
//     : [];

//   return {
//     id,
//     orderNumber: raw.order_number || raw.orderNumber || String(id),
//     status: String(raw.status || raw.order_status || 'Processing').trim(),
//     paymentMethod: raw.payment_method || raw.paymentMethod || 'telebirr',
//     paymentStatus: raw.payment_status || raw.paymentStatus || 'Verified',
//     paymentReference: raw.payment_reference || raw.paymentReference || '',
//     address: raw.delivery_address || raw.address || 'Bole Medhanialem, Addis Ababa',
//     total: Number(raw.total ?? raw.total_amount ?? raw.amount ?? 0),
//     createdAt: formatRelativeTime(raw.created_at || raw.createdAt || raw.date || new Date().toISOString()),
//     items,
//   };
// }

// async function fetchDbOrders(token, user) {
//   const params = new URLSearchParams();
//   const uid = user?.id ?? user?.userId ?? user?._id;
//   if (uid != null) params.set('userId', String(uid));
//   const query = params.toString() ? `?${params.toString()}` : '';
//   const endpoints = [`/orders/my${query}`, `/orders${query}`, `/customer/orders${query}`];

//   for (const ep of endpoints) {
//     try {
//       const res = await fetch(`${API_BASE}${ep}`, {
//         credentials: 'include',
//         headers: buildAuthHeaders(token),
//       });
//       if (res.status === 404 || res.status === 401 || res.status === 403) continue;
//       if (!res.ok) continue;
//       const json = await res.json().catch(() => ({}));
//       const list = Array.isArray(json)
//         ? json
//         : Array.isArray(json?.data)
//         ? json.data
//         : Array.isArray(json?.orders)
//         ? json.orders
//         : Array.isArray(json?.data?.orders)
//         ? json.data.orders
//         : [];
//       return list.map(normalizeOrderRecord);
//     } catch {
//       // try next endpoint
//     }
//   }
//   return [];
// }

// async function verifyAndCreateOrderInDb(token, payload) {
//   const {
//     items,
//     subtotal,
//     deliveryFee,
//     total,
//     address,
//     paymentMethod,
//     bankAccount,
//     transactionRef,
//     payerPhone,
//     receiptFile,
//   } = payload;

//   let verifiedRef = String(transactionRef || '').trim().toUpperCase().replace(/\s+/g, '');

//   if (paymentMethod === 'telebirr' || paymentMethod === 'cbe_birr') {
//     const check = validatePaymentReference(paymentMethod, verifiedRef);
//     if (!check.ok) {
//       throw new Error(check.message);
//     }
//     verifiedRef = check.cleaned;
//   } else if (paymentMethod === 'bank_transfer') {
//     if (!receiptFile && !verifiedRef) {
//       throw new Error('Please upload a bank transfer receipt or enter a valid reference number.');
//     }
//     if (verifiedRef) {
//       const check = validatePaymentReference('bank_transfer', verifiedRef);
//       if (!check.ok) {
//         throw new Error(check.message);
//       }
//       verifiedRef = check.cleaned;
//     } else {
//       verifiedRef = `RCP-${Date.now().toString().slice(-8)}`;
//     }
//   } else if (paymentMethod === 'cash') {
//     verifiedRef = `CASH-${Date.now().toString().slice(-8)}`;
//   }

//   const verifyEndpoints = ['/payments/verify', '/orders/verify-payment'];
//   for (const ep of verifyEndpoints) {
//     try {
//       const res = await fetch(`${API_BASE}${ep}`, {
//         method: 'POST',
//         credentials: 'include',
//         headers: buildAuthHeaders(token, false),
//         body: JSON.stringify({
//           method: paymentMethod,
//           amount: total,
//           reference: verifiedRef,
//           phone: payerPhone,
//           bank: bankAccount?.id,
//           hasReceipt: Boolean(receiptFile),
//         }),
//       });
//       if (res.status === 404 || res.status === 405) continue;
//       const json = await res.json().catch(() => ({}));
//       if (!res.ok) {
//         throw new Error(json.message || json.error || 'Payment verification failed.');
//       }
//       if (json.verified === false) {
//         throw new Error(json.message || 'Payment reference could not be verified.');
//       }
//       verifiedRef = json.reference || json.transactionId || verifiedRef;
//       break;
//     } catch (err) {
//       if (err?.message && !err.message.includes('Failed to fetch') && !err.message.includes('404')) {
//         throw err;
//       }
//     }
//   }

//   const orderBody = {
//     items: items.map((it) => ({
//       menu_item_id: it.menu_item_id ?? it.id,
//       name: it.name,
//       qty: it.qty,
//       quantity: it.qty,
//       price: it.price,
//       image: it.image,
//     })),
//     subtotal,
//     delivery_fee: deliveryFee,
//     total,
//     delivery_address: address,
//     payment_method: paymentMethod,
//     payment_reference: verifiedRef,
//     payment_status: paymentMethod === 'cash' ? 'Pay on Delivery' : 'Verified',
//     bank_account: bankAccount || null,
//   };

//   const createEndpoints = ['/orders', '/customer/orders'];
//   for (const ep of createEndpoints) {
//     try {
//       let res;
//       if (receiptFile) {
//         const formData = new FormData();
//         formData.append('receipt', receiptFile);
//         formData.append('payload', JSON.stringify(orderBody));
//         Object.entries(orderBody).forEach(([k, v]) => {
//           formData.append(k, typeof v === 'object' && v !== null ? JSON.stringify(v) : String(v));
//         });
//         res = await fetch(`${API_BASE}${ep}`, {
//           method: 'POST',
//           credentials: 'include',
//           headers: buildAuthHeaders(token, true),
//           body: formData,
//         });
//       } else {
//         res = await fetch(`${API_BASE}${ep}`, {
//           method: 'POST',
//           credentials: 'include',
//           headers: buildAuthHeaders(token, false),
//           body: JSON.stringify(orderBody),
//         });
//       }
//       if (res.status === 404 || res.status === 405) continue;
//       const json = await res.json().catch(() => ({}));
//       if (!res.ok) {
//         throw new Error(json.message || json.error || 'Could not place order.');
//       }
//       const createdRaw = json?.order || json?.data?.order || json?.data || json;
//       const normalized = normalizeOrderRecord(
//         {
//           ...orderBody,
//           ...createdRaw,
//           items: createdRaw?.items || orderBody.items,
//           total: createdRaw?.total ?? total,
//         },
//         0
//       );
//       writeCachedOrders([normalized, ...readCachedOrders().filter((o) => o.id !== normalized.id)]);
//       saveLastConfirmedOrder(normalized);
//       return normalized;
//     } catch (err) {
//       if (err?.message && !err.message.includes('Failed to fetch') && !err.message.includes('404')) {
//         throw err;
//       }
//     }
//   }

//   const fallbackOrder = normalizeOrderRecord(
//     {
//       id: `ORD-${Date.now().toString().slice(-6)}`,
//       status: 'Processing',
//       payment_method: paymentMethod,
//       payment_reference: verifiedRef,
//       payment_status: orderBody.payment_status,
//       delivery_address: address,
//       total,
//       created_at: new Date().toISOString(),
//       items: orderBody.items,
//     },
//     0
//   );
//   writeCachedOrders([fallbackOrder, ...readCachedOrders().filter((o) => o.id !== fallbackOrder.id)]);
//   saveLastConfirmedOrder(fallbackOrder);
//   return fallbackOrder;
// }

// // ==========================================
// // DATABASE PROFILE, SETTINGS & NOTIFICATION HELPERS
// // ==========================================
// function normalizeNotification(item, index = 0) {
//   const id = item.id ?? item._id ?? item.notification_id ?? `notif-${index}`;
//   const isRead = Boolean(
//     item.read ?? item.is_read ?? item.isRead ?? (item.read_at ? true : false)
//   );
//   return {
//     id,
//     title: item.title || item.subject || item.type || 'Notification',
//     text: item.text || item.message || item.body || item.description || '',
//     time: formatRelativeTime(item.time || item.created_at || item.createdAt),
//     path: item.path || item.link || item.url || item.action_url || null,
//     read: isRead,
//   };
// }

// async function fetchDbNotifications(token, role, user) {
//   const params = new URLSearchParams();
//   if (role) params.set('role', String(role).toLowerCase());
//   const uid = user?.id ?? user?.userId ?? user?._id;
//   if (uid != null) params.set('userId', String(uid));

//   const query = params.toString() ? `?${params.toString()}` : '';
//   const endpoints = [`/notifications${query}`, `/user-notifications${query}`];

//   for (const ep of endpoints) {
//     try {
//       const res = await fetch(`${API_BASE}${ep}`, {
//         credentials: 'include',
//         headers: buildAuthHeaders(token),
//       });
//       if (res.status === 404 || res.status === 401 || res.status === 403) continue;
//       if (!res.ok) continue;
//       const json = await res.json().catch(() => ({}));
//       const list = Array.isArray(json)
//         ? json
//         : Array.isArray(json?.data)
//         ? json.data
//         : Array.isArray(json?.notifications)
//         ? json.notifications
//         : Array.isArray(json?.data?.notifications)
//         ? json.data.notifications
//         : [];
//       return list.map(normalizeNotification);
//     } catch {
//       // try next endpoint
//     }
//   }
//   return [];
// }

// async function persistNotificationRead(token, id) {
//   if (!id || String(id).startsWith('notif-')) return;
//   const attempts = [
//     { path: `/notifications/${id}/read`, method: 'PATCH' },
//     { path: `/notifications/${id}`, method: 'PATCH', body: { is_read: true, read: true } },
//     { path: `/notifications/${id}/read`, method: 'POST' },
//   ];
//   for (const att of attempts) {
//     try {
//       const res = await fetch(`${API_BASE}${att.path}`, {
//         method: att.method,
//         credentials: 'include',
//         headers: buildAuthHeaders(token),
//         body: att.body ? JSON.stringify(att.body) : undefined,
//       });
//       if (res.ok) return;
//       if (res.status !== 404 && res.status !== 405) return;
//     } catch {
//       return;
//     }
//   }
// }

// async function persistAllNotificationsRead(token, role, user) {
//   const body = {
//     role: role ? String(role).toLowerCase() : undefined,
//     userId: user?.id ?? user?.userId ?? user?._id,
//   };
//   const attempts = [
//     { path: '/notifications/read-all', method: 'PATCH' },
//     { path: '/notifications/mark-all-read', method: 'PATCH' },
//     { path: '/notifications/mark-all-read', method: 'POST' },
//     { path: '/notifications/read-all', method: 'POST' },
//   ];
//   for (const att of attempts) {
//     try {
//       const res = await fetch(`${API_BASE}${att.path}`, {
//         method: att.method,
//         credentials: 'include',
//         headers: buildAuthHeaders(token),
//         body: JSON.stringify(body),
//       });
//       if (res.ok) return;
//       if (res.status !== 404 && res.status !== 405) return;
//     } catch {
//       return;
//     }
//   }
// }

// async function persistNotificationDelete(token, id) {
//   if (!id || String(id).startsWith('notif-')) return;
//   try {
//     await fetch(`${API_BASE}/notifications/${id}`, {
//       method: 'DELETE',
//       credentials: 'include',
//       headers: buildAuthHeaders(token),
//     });
//   } catch {
//     // ignore network error
//   }
// }

// async function fetchDbProfile(token, targetRole, fallbackUser) {
//   const params = targetRole ? `?role=${encodeURIComponent(String(targetRole).toLowerCase())}` : '';
//   const endpoints = [`/users/me${params}`, `/auth/me${params}`, `/profile${params}`];
//   for (const ep of endpoints) {
//     try {
//       const res = await fetch(`${API_BASE}${ep}`, {
//         credentials: 'include',
//         headers: buildAuthHeaders(token),
//       });
//       if (res.status === 404 || res.status === 401 || res.status === 403) continue;
//       if (!res.ok) continue;
//       const json = await res.json().catch(() => ({}));
//       const profile = extractUser(json, fallbackUser || {});
//       if (profile && (profile.id || profile.email || profile.name)) {
//         return profile;
//       }
//     } catch {
//       // try next endpoint
//     }
//   }
//   return fallbackUser || null;
// }

// async function updateDbProfileSettings(token, updates, currentProfile) {
//   const endpoints = [
//     { path: '/users/me', method: 'PATCH' },
//     { path: '/users/me', method: 'PUT' },
//     { path: '/auth/me', method: 'PATCH' },
//     { path: '/auth/me', method: 'PUT' },
//     { path: '/users/settings', method: 'PUT' },
//     { path: '/users/settings', method: 'PATCH' },
//     { path: '/profile', method: 'PATCH' },
//     { path: '/profile', method: 'PUT' },
//   ];

//   for (const ep of endpoints) {
//     try {
//       const res = await fetch(`${API_BASE}${ep.path}`, {
//         method: ep.method,
//         credentials: 'include',
//         headers: buildAuthHeaders(token, false),
//         body: JSON.stringify(updates),
//       });
//       if (res.status === 404 || res.status === 405) continue;
//       const json = await res.json().catch(() => ({}));
//       if (!res.ok) {
//         if (res.status === 400 || res.status === 422) continue;
//         throw new Error(json.message || json.error || 'Failed to save settings');
//       }
//       return extractUser(json, {
//         ...(currentProfile || {}),
//         ...updates,
//         settings: {
//           ...(currentProfile?.settings || {}),
//           ...(updates?.settings || {}),
//         },
//       });
//     } catch (err) {
//       if (err?.message && !err.message.includes('Failed to fetch')) {
//         throw err;
//       }
//     }
//   }

//   return {
//     ...(currentProfile || {}),
//     ...updates,
//     settings: {
//       ...(currentProfile?.settings || {}),
//       ...(updates?.settings || {}),
//     },
//   };
// }

// async function uploadAvatarToDb(token, file, currentProfile) {
//   const formData = new FormData();
//   formData.append('avatar', file);
//   formData.append('image', file);

//   const multipartEndpoints = [
//     { path: '/users/me/avatar', method: 'POST' },
//     { path: '/users/me/avatar', method: 'PUT' },
//     { path: '/users/me/avatar', method: 'PATCH' },
//     { path: '/profile/avatar', method: 'POST' },
//     { path: '/profile/avatar', method: 'PUT' },
//     { path: '/users/me', method: 'PATCH' },
//     { path: '/users/me', method: 'PUT' },
//     { path: '/auth/me', method: 'PATCH' },
//   ];

//   for (const ep of multipartEndpoints) {
//     try {
//       const res = await fetch(`${API_BASE}${ep.path}`, {
//         method: ep.method,
//         credentials: 'include',
//         headers: buildAuthHeaders(token, true),
//         body: formData,
//       });
//       if (res.status === 404 || res.status === 405) continue;
//       const json = await res.json().catch(() => ({}));
//       if (!res.ok) {
//         if (res.status === 400 || res.status === 415) continue;
//         throw new Error(json.message || json.error || 'Failed to upload avatar');
//       }
//       const extracted = extractUser(json, currentProfile || {});
//       const uploadedUrl = resolveMediaUrl(
//         json?.avatar ||
//           json?.avatar_url ||
//           json?.url ||
//           json?.image ||
//           json?.data?.avatar ||
//           json?.data?.avatar_url ||
//           json?.data?.url ||
//           extracted?.avatar ||
//           extracted?.avatar_url ||
//           ''
//       );
//       return {
//         ...currentProfile,
//         ...extracted,
//         avatar: uploadedUrl || currentProfile?.avatar || '',
//         avatar_url: uploadedUrl || currentProfile?.avatar_url || '',
//       };
//     } catch (err) {
//       if (err?.message && !err.message.includes('Failed to fetch')) {
//         throw err;
//       }
//     }
//   }

//   const dataUrl = await new Promise((resolve, reject) => {
//     const reader = new FileReader();
//     reader.onload = () => resolve(String(reader.result || ''));
//     reader.onerror = () => reject(new Error('Failed to read image file'));
//     reader.readAsDataURL(file);
//   });

//   const jsonBodyEndpoints = [
//     { path: '/users/me/avatar', method: 'PUT' },
//     { path: '/users/me/avatar', method: 'PATCH' },
//     { path: '/users/me', method: 'PATCH' },
//     { path: '/users/me', method: 'PUT' },
//     { path: '/auth/me', method: 'PATCH' },
//   ];

//   for (const ep of jsonBodyEndpoints) {
//     try {
//       const res = await fetch(`${API_BASE}${ep.path}`, {
//         method: ep.method,
//         credentials: 'include',
//         headers: buildAuthHeaders(token, false),
//         body: JSON.stringify({ avatar: dataUrl, avatar_url: dataUrl, image: dataUrl }),
//       });
//       if (res.status === 404 || res.status === 405) continue;
//       const json = await res.json().catch(() => ({}));
//       if (!res.ok) continue;
//       const extracted = extractUser(json, currentProfile || {});
//       const savedUrl = resolveMediaUrl(
//         extracted?.avatar || extracted?.avatar_url || json?.avatar || json?.avatar_url || dataUrl
//       );
//       return {
//         ...currentProfile,
//         ...extracted,
//         avatar: savedUrl,
//         avatar_url: savedUrl,
//       };
//     } catch {
//       // try next
//     }
//   }

//   return {
//     ...currentProfile,
//     avatar: dataUrl,
//     avatar_url: dataUrl,
//   };
// }

// function useCurrentUserProfile(role) {
//   const auth = useAuth() || {};
//   const { user: authUser } = auth;
//   const targetRole = String(role || 'customer').toLowerCase();

//   const [profile, setProfile] = useState(() => {
//     const base = resolveUserForRole(targetRole, authUser);
//     return extractUser(base, { ...base, role: targetRole });
//   });

//   const syncUserState = useCallback(
//     (nextUser) => {
//       if (!nextUser) return;
//       const effectiveRole = String(nextUser.role || targetRole || 'customer').toLowerCase();
//       const normalized = extractUser(nextUser, {
//         ...(profile || {}),
//         ...nextUser,
//         role: effectiveRole,
//       });
//       if (effectiveRole === targetRole) {
//         setProfile(normalized);
//       }
//       emitProfileUpdated(normalized);
//       if (matchesRole(normalized, targetRole)) {
//         if (typeof auth?.setUser === 'function') auth.setUser(normalized);
//         if (typeof auth?.updateUser === 'function') auth.updateUser(normalized);
//       }
//     },
//     [auth, profile, targetRole]
//   );

//   const refreshProfile = useCallback(async () => {
//     const base = resolveUserForRole(targetRole, authUser);
//     if (base) {
//       setProfile((prev) => ({ ...(prev || {}), ...extractUser(base, base), role: targetRole }));
//     }
//     const token = getAuthToken();
//     const dbUser = await fetchDbProfile(token, targetRole, base);
//     if (dbUser && matchesRole(dbUser, targetRole)) {
//       const merged = extractUser(dbUser, {
//         ...(base || {}),
//         ...dbUser,
//         role: targetRole,
//       });
//       setProfile(merged);
//       saveRoleProfile(targetRole, merged);
//     }
//   }, [authUser, targetRole]);

//   useEffect(() => {
//     let active = true;
//     const base = resolveUserForRole(targetRole, authUser);
//     if (base) {
//       setProfile((prev) => ({ ...(prev || {}), ...extractUser(base, base), role: targetRole }));
//     }
//     const token = getAuthToken();
//     fetchDbProfile(token, targetRole, base).then((dbUser) => {
//       if (!active || !dbUser || !matchesRole(dbUser, targetRole)) return;
//       const merged = extractUser(dbUser, {
//         ...(base || {}),
//         ...dbUser,
//         role: targetRole,
//       });
//       setProfile(merged);
//       saveRoleProfile(targetRole, merged);
//     });

//     const handleExternalProfileUpdate = (e) => {
//       if (!active || !e?.detail || !matchesRole(e.detail, targetRole)) return;
//       setProfile((prev) => ({
//         ...(prev || {}),
//         ...extractUser(e.detail, e.detail),
//         role: targetRole,
//       }));
//     };

//     window.addEventListener(PROFILE_UPDATED_EVENT, handleExternalProfileUpdate);
//     return () => {
//       active = false;
//       window.removeEventListener(PROFILE_UPDATED_EVENT, handleExternalProfileUpdate);
//     };
//   }, [authUser, targetRole]);

//   const uploadAvatar = useCallback(
//     async (file) => {
//       if (!file) return null;
//       const token = getAuthToken();
//       const updated = await uploadAvatarToDb(
//         token,
//         file,
//         profile || resolveUserForRole(targetRole, authUser) || {}
//       );
//       if (updated) {
//         syncUserState({ ...updated, role: targetRole });
//       }
//       return updated;
//     },
//     [profile, authUser, targetRole, syncUserState]
//   );

//   const saveSettings = useCallback(
//     async (updates) => {
//       const token = getAuthToken();
//       const updated = await updateDbProfileSettings(
//         token,
//         updates,
//         profile || resolveUserForRole(targetRole, authUser) || {}
//       );
//       if (updated) {
//         syncUserState({ ...updated, role: targetRole });
//       }
//       return updated;
//     },
//     [profile, authUser, targetRole, syncUserState]
//   );

//   const displayName =
//     profile?.name ||
//     profile?.full_name ||
//     profile?.fullName ||
//     [profile?.first_name || profile?.firstName, profile?.last_name || profile?.lastName]
//       .filter(Boolean)
//       .join(' ') ||
//     profile?.username ||
//     (targetRole === 'customer' ? 'Customer Account' : PORTALS[targetRole]?.roleName || 'Account');

//   const displayRole = targetRole;
//   const avatarUrl = resolveMediaUrl(
//     profile?.avatar || profile?.avatar_url || profile?.photo_url || profile?.image || ''
//   );
//   const initials = getInitialsFromName(displayName, targetRole);

//   return {
//     profile,
//     displayName,
//     displayRole,
//     avatarUrl,
//     initials,
//     refreshProfile,
//     uploadAvatar,
//     saveSettings,
//   };
// }

// // ==========================================
// // 2. FULL-HEIGHT SIDEBAR WRAPPER (SCROLLABLE NAV FOR LONG PORTALS)
// // ==========================================
// function ResponsiveSidebar({ isOpen, onClose, children }) {
//   return (
//     <>
//       <aside className="hidden md:flex w-56 min-w-[14rem] max-w-[14rem] bg-white dark:bg-[#081226] border-r border-blue-100/80 dark:border-slate-800 px-3 py-3 flex-col justify-between shrink-0 h-screen sticky top-0 z-30 font-sans transition-colors duration-200">
//         {children}
//       </aside>

//       {isOpen && (
//         <div className="fixed inset-0 z-50 md:hidden flex items-stretch font-sans">
//           <div className="fixed inset-0 bg-[#07132A]/50 backdrop-blur-xs" onClick={onClose} />
//           <div className="relative w-60 max-w-[80vw] bg-white dark:bg-[#081226] p-3 flex flex-col justify-between h-screen shadow-2xl z-10 border-r border-blue-100/80 dark:border-slate-800">
//             <button
//               onClick={onClose}
//               type="button"
//               className="absolute top-2.5 right-2.5 p-1 text-gray-400 hover:text-gray-600 dark:hover:text-white rounded-lg cursor-pointer z-20"
//               aria-label="Close menu"
//             >
//               <X size={15} />
//             </button>
//             <div className="flex-1 min-h-0 flex flex-col justify-between h-full">{children}</div>
//           </div>
//         </div>
//       )}
//     </>
//   );
// }

// // ==========================================
// // 3. CUSTOMER SIDEBAR CONTENT
// // ==========================================
// export function CustomerSidebarContent({ onCloseMobile }) {
//   const navigate = useNavigate();
//   const location = useLocation();

//   const handleNav = (path) => {
//     navigate(path);
//     if (onCloseMobile) onCloseMobile();
//   };

//   return (
//     <div className="flex flex-col justify-between h-full min-h-0">
//       <div className="flex-1 min-h-0 flex flex-col space-y-2.5">
//         <div
//           onClick={() => handleNav('/customer')}
//           className="flex items-center gap-2.5 px-1.5 py-0.5 cursor-pointer shrink-0"
//         >
//           <div className="w-7 h-7 bg-[#1D4ED8] rounded-xl flex items-center justify-center text-white font-black shrink-0 shadow-xs">
//             <Utensils size={14} />
//           </div>
//           <div className="min-w-0">
//             <h1 className="font-black text-[#0B1E40] dark:text-white text-sm tracking-tight leading-tight truncate">
//               RestoDelight
//             </h1>
//             <span className="text-[10px] text-slate-400 font-medium truncate block leading-tight">
//               Good Food, Great Time
//             </span>
//           </div>
//         </div>

//         <nav className="flex-1 min-h-0 overflow-y-auto pr-0.5 space-y-0.5 scrollbar-thin">
//           {CUSTOMER_NAV.map((item) => {
//             const Icon = item.icon;
//             const isActive = isPathActive(location.pathname, item.path);
//             return (
//               <button
//                 key={item.label}
//                 type="button"
//                 onClick={() => handleNav(item.path)}
//                 className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
//                   isActive
//                     ? 'bg-[#1D4ED8] text-white shadow-xs'
//                     : 'text-[#0B1E40]/80 dark:text-slate-300 hover:bg-[#EFF6FF] dark:hover:bg-slate-800/70'
//                 }`}
//               >
//                 <Icon size={14} className="shrink-0" />
//                 <span className="truncate">{item.label}</span>
//               </button>
//             );
//           })}
//         </nav>
//       </div>

//       <div className="w-full bg-[#EFF6FF] dark:bg-slate-900 p-2.5 rounded-xl border border-blue-100 dark:border-slate-800 text-center space-y-1.5 shrink-0 mt-2">
//         <div className="w-6 h-6 bg-white dark:bg-[#0B1E40] text-[#1D4ED8] dark:text-blue-300 rounded-lg flex items-center justify-center mx-auto shadow-2xs">
//           <Gift size={13} />
//         </div>
//         <div className="space-y-0">
//           <h4 className="font-black text-[11px] text-[#0B1E40] dark:text-white leading-tight">Get 10% OFF</h4>
//           <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">on your first order</p>
//         </div>
//         <button
//           type="button"
//           onClick={() => handleNav('/customer/menu')}
//           className="w-full bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-bold text-[11px] py-1.5 rounded-lg transition-all shadow-xs cursor-pointer"
//         >
//           Order Now
//         </button>
//       </div>
//     </div>
//   );
// }

// // ==========================================
// // 4. STAFF SIDEBAR CONTENT (COMPLETE FOR ALL DASHBOARDS)
// // ==========================================
// export function StaffSidebarContent({ role, onCloseMobile }) {
//   const navigate = useNavigate();
//   const location = useLocation();
//   const auth = useAuth();
//   const portal = PORTALS[role];

//   if (!portal) return null;
//   const BrandIcon = portal.brandIcon;

//   const handleNav = (path) => {
//     navigate(path);
//     if (onCloseMobile) onCloseMobile();
//   };

//   const handleLogout = async () => {
//     try {
//       if (auth?.logout) await auth.logout();
//     } finally {
//       if (onCloseMobile) onCloseMobile();
//       navigate(role === 'customer' ? '/login' : '/admin', { replace: true });
//     }
//   };

//   return (
//     <div className="flex flex-col justify-between h-full min-h-0">
//       <div className="flex-1 min-h-0 flex flex-col space-y-2">
//         <div className="flex items-center gap-2.5 px-1.5 py-0.5 shrink-0">
//           <div className="w-7 h-7 bg-[#1D4ED8] rounded-xl flex items-center justify-center text-white font-black shrink-0 shadow-xs">
//             <BrandIcon size={14} />
//           </div>
//           <div className="min-w-0">
//             <h1 className="font-black text-[#0B1E40] dark:text-white text-sm tracking-tight leading-tight truncate">
//               {portal.brandName}
//             </h1>
//             <span className="text-[10px] text-slate-400 font-medium truncate block leading-tight">
//               {portal.roleName} Portal
//             </span>
//           </div>
//         </div>

//         <nav className="flex-1 min-h-0 overflow-y-auto pr-0.5 space-y-2 scrollbar-thin">
//           {portal.sections.map((section, idx) => (
//             <div key={idx} className="space-y-0.5">
//               {section.title && (
//                 <h3 className="text-[9.5px] font-black text-slate-400 dark:text-slate-400 tracking-wider px-2 uppercase leading-tight pt-0.5">
//                   {section.title}
//                 </h3>
//               )}
//               <div className="space-y-0.5">
//                 {section.items.map((item) => {
//                   const Icon = item.icon;
//                   const isActive = isPathActive(location.pathname, item.path);
//                   return (
//                     <button
//                       key={item.path}
//                       type="button"
//                       onClick={() => handleNav(item.path)}
//                       className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl text-[11.5px] font-bold transition-all cursor-pointer ${
//                         isActive
//                           ? 'bg-[#1D4ED8] text-white shadow-xs'
//                           : 'text-[#0B1E40]/80 dark:text-slate-300 hover:bg-[#EFF6FF] dark:hover:bg-slate-800/80 hover:text-[#0B1E40] dark:hover:text-white'
//                       }`}
//                     >
//                       <div className="flex items-center gap-2 min-w-0">
//                         <Icon size={13.5} className="shrink-0" />
//                         <span className="truncate">{item.label}</span>
//                       </div>
//                       <span className="text-xs opacity-60">›</span>
//                     </button>
//                   );
//                 })}
//               </div>
//             </div>
//           ))}
//         </nav>
//       </div>

//       <div className="pt-2 border-t border-blue-100/80 dark:border-slate-800 shrink-0 mt-1">
//         <button
//           type="button"
//           onClick={handleLogout}
//           className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-all cursor-pointer"
//         >
//           <LogOut size={14} className="shrink-0" />
//           <span>Logout</span>
//         </button>
//       </div>
//     </div>
//   );
// }

// // ==========================================
// // 4B. DATABASE NOTIFICATIONS, SETTINGS MODAL & ROLE PROFILE WITH DASHBOARD
// // ==========================================
// export function NotificationBell({ role = 'customer' }) {
//   const navigate = useNavigate();
//   const location = useLocation();
//   const { user } = useAuth() || {};
//   const wrapRef = useRef(null);
//   const [open, setOpen] = useState(false);
//   const [loading, setLoading] = useState(false);
//   const [items, setItems] = useState([]);

//   const loadNotifications = useCallback(async () => {
//     setLoading(true);
//     try {
//       const token = getAuthToken();
//       const activeUser = resolveUserForRole(role, user);
//       const rows = await fetchDbNotifications(token, role, activeUser);
//       setItems(rows);
//     } finally {
//       setLoading(false);
//     }
//   }, [role, user]);

//   useEffect(() => {
//     loadNotifications();
//   }, [loadNotifications]);

//   useEffect(() => {
//     const handleSync = () => loadNotifications();
//     window.addEventListener(NOTIFICATIONS_UPDATED_EVENT, handleSync);
//     return () => window.removeEventListener(NOTIFICATIONS_UPDATED_EVENT, handleSync);
//   }, [loadNotifications]);

//   useEffect(() => {
//     setOpen(false);
//   }, [location.pathname]);

//   useEffect(() => {
//     if (!open) return;
//     loadNotifications();
//     const handleOutside = (e) => {
//       if (wrapRef.current && wrapRef.current.contains(e.target)) return;
//       setOpen(false);
//     };
//     document.addEventListener('pointerdown', handleOutside, true);
//     return () => document.removeEventListener('pointerdown', handleOutside, true);
//   }, [open, loadNotifications]);

//   const unread = items.filter((n) => !n.read).length;

//   const markAllRead = async () => {
//     setItems((prev) => prev.map((n) => ({ ...n, read: true })));
//     await persistAllNotificationsRead(getAuthToken(), role, resolveUserForRole(role, user));
//     window.dispatchEvent(new CustomEvent(NOTIFICATIONS_UPDATED_EVENT));
//   };

//   const removeItem = async (id) => {
//     setItems((prev) => prev.filter((n) => n.id !== id));
//     await persistNotificationDelete(getAuthToken(), id);
//     window.dispatchEvent(new CustomEvent(NOTIFICATIONS_UPDATED_EVENT));
//   };

//   const handleItemClick = async (n) => {
//     setItems((prev) => prev.map((x) => (x.id === n.id ? { ...x, read: true } : x)));
//     setOpen(false);
//     await persistNotificationRead(getAuthToken(), n.id);
//     window.dispatchEvent(new CustomEvent(NOTIFICATIONS_UPDATED_EVENT));
//     if (n.path) navigate(n.path);
//   };

//   return (
//     <div ref={wrapRef} className="relative">
//       <button
//         type="button"
//         onClick={() => setOpen((v) => !v)}
//         aria-label="Notifications"
//         className="relative p-2 text-[#0B1E40] dark:text-slate-200 hover:bg-[#EFF6FF] dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
//       >
//         <Bell size={18} />
//         {unread > 0 && (
//           <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 bg-rose-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
//             {unread}
//           </span>
//         )}
//       </button>

//       {open && (
//         <div className="fixed top-[66px] right-[3px] z-50 w-72 max-w-[calc(100vw-6px)] bg-white dark:bg-[#081226] border border-blue-100 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden font-sans">
//           <div className="flex items-center justify-between px-3 py-2.5 border-b border-blue-100/80 dark:border-slate-800">
//             <h4 className="font-extrabold text-xs text-[#0B1E40] dark:text-white flex items-center gap-1.5">
//               <Bell size={13} className="text-[#1D4ED8]" /> Notifications
//               {unread > 0 && (
//                 <span className="bg-[#1D4ED8] text-white text-[9px] font-black px-1.5 py-0.5 rounded-full">
//                   {unread}
//                 </span>
//               )}
//             </h4>
//             <div className="flex items-center gap-2">
//               <button
//                 type="button"
//                 onClick={loadNotifications}
//                 aria-label="Refresh notifications"
//                 className="p-1 rounded-lg text-slate-400 hover:text-[#1D4ED8] hover:bg-blue-50 dark:hover:bg-slate-800 cursor-pointer"
//               >
//                 <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
//               </button>
//               {unread > 0 && (
//                 <button
//                   type="button"
//                   onClick={markAllRead}
//                   className="text-[10px] font-bold text-[#1D4ED8] hover:underline cursor-pointer"
//                 >
//                   Mark all read
//                 </button>
//               )}
//               <button
//                 type="button"
//                 onClick={() => setOpen(false)}
//                 aria-label="Close notifications"
//                 className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-blue-50 dark:hover:bg-slate-800 cursor-pointer"
//               >
//                 <X size={14} />
//               </button>
//             </div>
//           </div>

//           <div className="max-h-80 overflow-y-auto divide-y divide-blue-50 dark:divide-slate-800/60 scrollbar-thin">
//             {loading && items.length === 0 ? (
//               <p className="text-[11px] text-slate-400 py-6 text-center">Loading notifications...</p>
//             ) : items.length === 0 ? (
//               <p className="text-[11px] text-slate-400 py-6 text-center">No notifications.</p>
//             ) : (
//               items.map((n) => (
//                 <div
//                   key={n.id}
//                   className={`flex items-start transition-colors hover:bg-[#F8FAFF] dark:hover:bg-slate-800/60 ${
//                     n.read ? '' : 'bg-[#EFF6FF]/70 dark:bg-blue-950/20'
//                   }`}
//                 >
//                   <button
//                     type="button"
//                     onClick={() => handleItemClick(n)}
//                     className="flex-1 min-w-0 text-left px-3 py-2.5 flex items-start gap-2 cursor-pointer"
//                   >
//                     <span
//                       className={`mt-1.5 w-1.5 h-1.5 rounded-full shrink-0 ${
//                         n.read ? 'bg-transparent' : 'bg-[#1D4ED8]'
//                       }`}
//                     />
//                     <div className="min-w-0 flex-1">
//                       <div className="flex items-center justify-between gap-2">
//                         <span className="font-bold text-[11px] text-[#0B1E40] dark:text-white truncate">
//                           {n.title}
//                         </span>
//                         <span className="text-[9px] text-slate-400 shrink-0">{n.time}</span>
//                       </div>
//                       <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-snug">{n.text}</p>
//                     </div>
//                   </button>

//                   {n.read && (
//                     <button
//                       type="button"
//                       onClick={() => removeItem(n.id)}
//                       aria-label="Dismiss notification"
//                       className="mt-2 mr-2 p-1 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-blue-50 dark:hover:bg-slate-800 cursor-pointer shrink-0"
//                     >
//                       <X size={12} />
//                     </button>
//                   )}
//                 </div>
//               ))
//             )}
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }

// function AccountSettingsModal({
//   isOpen,
//   onClose,
//   profile,
//   displayName,
//   displayRole,
//   avatarUrl,
//   initials,
//   onUploadAvatar,
//   onSaveSettings,
// }) {
//   const { isDarkMode, toggleTheme } = useTheme() || {};
//   const modalFileRef = useRef(null);

//   const [name, setName] = useState('');
//   const [phone, setPhone] = useState('');
//   const [emailNotifications, setEmailNotifications] = useState(true);
//   const [pushNotifications, setPushNotifications] = useState(true);
//   const [orderUpdates, setOrderUpdates] = useState(true);
//   const [saving, setSaving] = useState(false);
//   const [uploading, setUploading] = useState(false);
//   const [statusMsg, setStatusMsg] = useState('');
//   const [errorMsg, setErrorMsg] = useState('');

//   useEffect(() => {
//     if (!isOpen) return;
//     setName(profile?.name || profile?.full_name || displayName || '');
//     setPhone(profile?.phone || profile?.phone_number || '');
//     setEmailNotifications(profile?.settings?.emailNotifications ?? profile?.email_notifications ?? true);
//     setPushNotifications(profile?.settings?.pushNotifications ?? profile?.push_notifications ?? true);
//     setOrderUpdates(profile?.settings?.orderUpdates ?? profile?.order_updates ?? true);
//     setStatusMsg('');
//     setErrorMsg('');
//   }, [isOpen, profile, displayName]);

//   if (!isOpen) return null;

//   const handleFilePick = async (e) => {
//     const file = e.target.files?.[0];
//     e.target.value = '';
//     if (!file) return;
//     setUploading(true);
//     setErrorMsg('');
//     setStatusMsg('');
//     try {
//       await onUploadAvatar(file);
//       setStatusMsg('Avatar image updated.');
//     } catch (err) {
//       setErrorMsg(err?.message || 'Failed to update avatar.');
//     } finally {
//       setUploading(false);
//     }
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setSaving(true);
//     setErrorMsg('');
//     setStatusMsg('');
//     try {
//       await onSaveSettings({
//         name: name.trim(),
//         full_name: name.trim(),
//         phone: phone.trim(),
//         role: displayRole,
//         dark_mode: Boolean(isDarkMode),
//         email_notifications: Boolean(emailNotifications),
//         push_notifications: Boolean(pushNotifications),
//         order_updates: Boolean(orderUpdates),
//         settings: {
//           darkMode: Boolean(isDarkMode),
//           emailNotifications: Boolean(emailNotifications),
//           pushNotifications: Boolean(pushNotifications),
//           orderUpdates: Boolean(orderUpdates),
//         },
//       });
//       setStatusMsg('Settings saved.');
//     } catch (err) {
//       setErrorMsg(err?.message || 'Could not save settings.');
//     } finally {
//       setSaving(false);
//     }
//   };

//   return (
//     <div className="fixed inset-0 z-50 flex items-center justify-center p-4 font-sans">
//       <div className="fixed inset-0 bg-[#07132A]/50 backdrop-blur-xs" onClick={onClose} />
//       <div className="relative z-10 w-full max-w-md rounded-2xl bg-white dark:bg-[#081226] border border-blue-100 dark:border-slate-800 shadow-2xl overflow-hidden">
//         <div className="px-4 py-3.5 border-b border-blue-100/80 dark:border-slate-800 flex items-center justify-between">
//           <div>
//             <h3 className="text-sm font-extrabold text-[#0B1E40] dark:text-white">Account & Settings</h3>
//             <p className="text-[10px] text-slate-500 dark:text-slate-400 capitalize">{displayRole} preferences</p>
//           </div>
//           <button
//             type="button"
//             onClick={onClose}
//             className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-blue-50 dark:hover:bg-slate-800 cursor-pointer"
//           >
//             <X size={16} />
//           </button>
//         </div>

//         <form onSubmit={handleSubmit} className="p-4 space-y-4">
//           {errorMsg && (
//             <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs font-bold">
//               {errorMsg}
//             </div>
//           )}
//           {statusMsg && (
//             <div className="p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/30 text-[#1D4ED8] dark:text-blue-300 text-xs font-bold">
//               {statusMsg}
//             </div>
//           )}

//           <div className="flex items-center gap-3 p-3 rounded-xl bg-[#F4F7FC] dark:bg-slate-900/60 border border-blue-100/80 dark:border-slate-800">
//             <input
//               ref={modalFileRef}
//               type="file"
//               accept="image/*"
//               onChange={handleFilePick}
//               className="hidden"
//             />
//             {avatarUrl ? (
//               <img
//                 src={avatarUrl}
//                 alt={displayName}
//                 className="w-14 h-14 rounded-2xl object-cover shrink-0 border border-blue-100 dark:border-slate-700"
//               />
//             ) : (
//               <div className="w-14 h-14 rounded-2xl bg-[#1D4ED8] text-white font-black text-sm flex items-center justify-center shrink-0">
//                 {initials}
//               </div>
//             )}
//             <div className="flex-1 min-w-0 space-y-1.5">
//               <div className="text-xs font-extrabold text-[#0B1E40] dark:text-white truncate">{displayName}</div>
//               <button
//                 type="button"
//                 disabled={uploading}
//                 onClick={() => modalFileRef.current?.click()}
//                 className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-60 text-white text-[11px] font-bold transition-colors cursor-pointer"
//               >
//                 <Camera size={12} />
//                 <span>{uploading ? 'Uploading...' : 'Set Avatar Image'}</span>
//               </button>
//             </div>
//           </div>

//           <div className="space-y-2.5">
//             <div>
//               <label className="block text-[11px] font-bold text-[#0B1E40] dark:text-slate-300 mb-1">
//                 First & Last Name
//               </label>
//               <input
//                 type="text"
//                 value={name}
//                 onChange={(e) => setName(e.target.value)}
//                 placeholder="First Last"
//                 className="w-full px-3 py-2 rounded-xl border border-blue-100 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-[#0B1E40] dark:text-white focus:outline-none focus:border-[#1D4ED8]"
//               />
//             </div>

//             <div>
//               <label className="block text-[11px] font-bold text-[#0B1E40] dark:text-slate-300 mb-1">
//                 Phone Number
//               </label>
//               <input
//                 type="text"
//                 value={phone}
//                 onChange={(e) => setPhone(e.target.value)}
//                 placeholder="+251..."
//                 className="w-full px-3 py-2 rounded-xl border border-blue-100 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-[#0B1E40] dark:text-white focus:outline-none focus:border-[#1D4ED8]"
//               />
//             </div>
//           </div>

//           <div className="space-y-2 pt-1 border-t border-blue-100/80 dark:border-slate-800 text-xs">
//             <label className="flex items-center justify-between py-1 cursor-pointer">
//               <span className="font-bold text-[#0B1E40] dark:text-slate-200">Dark Theme</span>
//               <input
//                 type="checkbox"
//                 checked={Boolean(isDarkMode)}
//                 onChange={() => toggleTheme && toggleTheme()}
//                 className="accent-[#1D4ED8] w-4 h-4 cursor-pointer"
//               />
//             </label>

//             <label className="flex items-center justify-between py-1 cursor-pointer">
//               <span className="font-bold text-[#0B1E40] dark:text-slate-200">Order & Activity Alerts</span>
//               <input
//                 type="checkbox"
//                 checked={Boolean(orderUpdates)}
//                 onChange={(e) => setOrderUpdates(e.target.checked)}
//                 className="accent-[#1D4ED8] w-4 h-4 cursor-pointer"
//               />
//             </label>

//             <label className="flex items-center justify-between py-1 cursor-pointer">
//               <span className="font-bold text-[#0B1E40] dark:text-slate-200">Push Notifications</span>
//               <input
//                 type="checkbox"
//                 checked={Boolean(pushNotifications)}
//                 onChange={(e) => setPushNotifications(e.target.checked)}
//                 className="accent-[#1D4ED8] w-4 h-4 cursor-pointer"
//               />
//             </label>

//             <label className="flex items-center justify-between py-1 cursor-pointer">
//               <span className="font-bold text-[#0B1E40] dark:text-slate-200">Email Notifications</span>
//               <input
//                 type="checkbox"
//                 checked={Boolean(emailNotifications)}
//                 onChange={(e) => setEmailNotifications(e.target.checked)}
//                 className="accent-[#1D4ED8] w-4 h-4 cursor-pointer"
//               />
//             </label>
//           </div>

//           <div className="flex items-center justify-end gap-2 pt-2">
//             <button
//               type="button"
//               onClick={onClose}
//               className="px-3.5 py-2 rounded-xl border border-blue-100 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-slate-800 cursor-pointer"
//             >
//               Close
//             </button>
//             <button
//               type="submit"
//               disabled={saving}
//               className="px-4 py-2 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer"
//             >
//               {saving ? 'Saving...' : 'Save Settings'}
//             </button>
//           </div>
//         </form>
//       </div>
//     </div>
//   );
// }

// export function ProfileBadge({ role = 'customer' }) {
//   const navigate = useNavigate();
//   const location = useLocation();
//   const auth = useAuth();
//   const wrapRef = useRef(null);
//   const fileInputRef = useRef(null);
//   const [menuOpen, setMenuOpen] = useState(false);
//   const [settingsModalOpen, setSettingsModalOpen] = useState(false);
//   const [uploadingAvatar, setUploadingAvatar] = useState(false);

//   const normalizedRole = String(role || 'customer').toLowerCase();
//   const {
//     profile,
//     displayName,
//     displayRole,
//     avatarUrl,
//     initials,
//     refreshProfile,
//     uploadAvatar,
//     saveSettings,
//   } = useCurrentUserProfile(normalizedRole);
//   const portal = PORTALS[normalizedRole];

//   const dashboardRoute =
//     normalizedRole === 'customer'
//       ? '/customer'
//       : portal?.dashboardPath || `/${normalizedRole}/dashboard`;

//   const profileRoute =
//     normalizedRole === 'customer'
//       ? '/customer/profile'
//       : portal?.profilePath || `/${normalizedRole}/settings`;

//   useEffect(() => {
//     setMenuOpen(false);
//   }, [location.pathname]);

//   useEffect(() => {
//     if (!menuOpen) return;
//     refreshProfile();
//     const handleOutside = (e) => {
//       if (wrapRef.current && wrapRef.current.contains(e.target)) return;
//       setMenuOpen(false);
//     };
//     document.addEventListener('pointerdown', handleOutside, true);
//     return () => document.removeEventListener('pointerdown', handleOutside, true);
//   }, [menuOpen, refreshProfile]);

//   const handleAvatarChange = async (e) => {
//     const file = e.target.files?.[0];
//     e.target.value = '';
//     if (!file) return;
//     setUploadingAvatar(true);
//     try {
//       await uploadAvatar(file);
//     } finally {
//       setUploadingAvatar(false);
//     }
//   };

//   const handleLogout = async () => {
//     setMenuOpen(false);
//     try {
//       if (auth?.logout) await auth.logout();
//     } finally {
//       navigate(normalizedRole === 'customer' ? '/login' : '/admin', { replace: true });
//     }
//   };

//   return (
//     <div ref={wrapRef} className="relative flex items-center gap-2 pl-2 border-l border-blue-100 dark:border-slate-800">
//       <input
//         ref={fileInputRef}
//         type="file"
//         accept="image/*"
//         onChange={handleAvatarChange}
//         className="hidden"
//       />

//       <button
//         type="button"
//         onClick={() => setMenuOpen((v) => !v)}
//         className="flex items-center gap-2 rounded-xl py-1 px-1.5 hover:bg-[#EFF6FF] dark:hover:bg-slate-800 transition-colors cursor-pointer text-left"
//       >
//         {avatarUrl ? (
//           <img
//             src={avatarUrl}
//             alt={displayName}
//             className="w-8 h-8 rounded-xl object-cover shrink-0 border border-blue-100 dark:border-slate-700"
//           />
//         ) : (
//           <div className="w-8 h-8 rounded-xl bg-[#1D4ED8] text-white font-bold text-xs flex items-center justify-center shrink-0">
//             {initials}
//           </div>
//         )}
//         <div className="hidden sm:flex flex-col leading-tight min-w-0">
//           <span className="text-xs font-bold text-[#0B1E40] dark:text-slate-200 truncate max-w-[130px]">
//             {displayName}
//           </span>
//           <span className="text-[10px] font-semibold capitalize text-slate-400">
//             {displayRole}
//           </span>
//         </div>
//         <ChevronDown size={14} className="hidden sm:block text-slate-400 shrink-0" />
//       </button>

//       {menuOpen && (
//         <div className="absolute right-0 top-12 z-50 w-60 rounded-2xl bg-white dark:bg-[#081226] border border-blue-100 dark:border-slate-800 shadow-2xl overflow-hidden py-1.5 font-sans">
//           <div className="px-3.5 py-2.5 border-b border-blue-100/80 dark:border-slate-800 flex items-center gap-2.5">
//             {avatarUrl ? (
//               <img
//                 src={avatarUrl}
//                 alt={displayName}
//                 className="w-9 h-9 rounded-xl object-cover shrink-0 border border-blue-100 dark:border-slate-700"
//               />
//             ) : (
//               <div className="w-9 h-9 rounded-xl bg-[#1D4ED8] text-white font-bold text-xs flex items-center justify-center shrink-0">
//                 {initials}
//               </div>
//             )}
//             <div className="min-w-0 flex-1">
//               <div className="text-xs font-extrabold text-[#0B1E40] dark:text-white truncate">
//                 {displayName}
//               </div>
//               <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
//                 {profile?.email || `${displayRole} account`}
//               </div>
//             </div>
//           </div>

//           <button
//             type="button"
//             onClick={() => {
//               setMenuOpen(false);
//               navigate(dashboardRoute);
//             }}
//             className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-bold text-[#0B1E40] dark:text-slate-200 hover:bg-[#F4F7FC] dark:hover:bg-slate-800/70 transition-colors cursor-pointer"
//           >
//             <LayoutDashboard size={14} className="text-[#1D4ED8] shrink-0" />
//             <span>My Dashboard</span>
//           </button>

//           <button
//             type="button"
//             disabled={uploadingAvatar}
//             onClick={() => fileInputRef.current?.click()}
//             className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-bold text-[#0B1E40] dark:text-slate-200 hover:bg-[#F4F7FC] dark:hover:bg-slate-800/70 transition-colors cursor-pointer disabled:opacity-60"
//           >
//             <Camera size={14} className="text-[#1D4ED8] shrink-0" />
//             <span>{uploadingAvatar ? 'Uploading avatar...' : 'Change Avatar Image'}</span>
//           </button>

//           <button
//             type="button"
//             onClick={() => {
//               setMenuOpen(false);
//               navigate(profileRoute);
//             }}
//             className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-bold text-[#0B1E40] dark:text-slate-200 hover:bg-[#F4F7FC] dark:hover:bg-slate-800/70 transition-colors cursor-pointer"
//           >
//             <User size={14} className="text-[#1D4ED8] shrink-0" />
//             <span>My Profile</span>
//           </button>

//           <button
//             type="button"
//             onClick={() => {
//               setMenuOpen(false);
//               setSettingsModalOpen(true);
//             }}
//             className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-bold text-[#0B1E40] dark:text-slate-200 hover:bg-[#F4F7FC] dark:hover:bg-slate-800/70 transition-colors cursor-pointer"
//           >
//             <SettingsIcon size={14} className="text-slate-400 shrink-0" />
//             <span>Settings</span>
//           </button>

//           <div className="my-1 border-t border-blue-100/80 dark:border-slate-800" />

//           <button
//             type="button"
//             onClick={handleLogout}
//             className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
//           >
//             <LogOut size={14} className="shrink-0" />
//             <span>Logout</span>
//           </button>
//         </div>
//       )}

//       <AccountSettingsModal
//         isOpen={settingsModalOpen}
//         onClose={() => setSettingsModalOpen(false)}
//         profile={profile}
//         displayName={displayName}
//         displayRole={displayRole}
//         avatarUrl={avatarUrl}
//         initials={initials}
//         onUploadAvatar={uploadAvatar}
//         onSaveSettings={saveSettings}
//       />
//     </div>
//   );
// }

// // ==========================================
// // 5. CUSTOMER HEADER (NAVIGATES TO FULL-PAGE CART)
// // ==========================================
// export function CustomerHeader({ onOpenCart, onOpenMobileMenu }) {
//   const navigate = useNavigate();
//   const { isDarkMode, toggleTheme } = useTheme();
//   const { cart } = useCart();

//   const totalItemsCount = cart
//     ? cart.reduce((sum, item) => sum + Number(item.qty ?? item.quantity ?? 1), 0)
//     : 0;

//   const handleCartClick = () => {
//     if (typeof onOpenCart === 'function') {
//       onOpenCart();
//     } else {
//       navigate('/customer/cart');
//     }
//   };

//   return (
//     <header className="h-16 bg-white dark:bg-[#081226] border-b border-blue-100/80 dark:border-slate-800 px-4 sm:px-6 flex items-center justify-between shrink-0 sticky top-0 z-20 font-sans">
//       <div className="flex items-center gap-3">
//         <button
//           onClick={onOpenMobileMenu}
//           type="button"
//           className="md:hidden p-2 text-[#0B1E40] dark:text-slate-200 hover:bg-[#EFF6FF] dark:hover:bg-slate-800 rounded-lg cursor-pointer"
//           aria-label="Open sidebar"
//         >
//           <MenuIcon size={20} />
//         </button>
//         <div className="relative hidden sm:block w-64">
//           <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
//           <input
//             type="text"
//             placeholder="Search food, drinks..."
//             className="w-full pl-9 pr-4 py-1.5 text-xs bg-[#F4F7FC] dark:bg-slate-900 border border-blue-100 dark:border-slate-700 rounded-xl text-[#0B1E40] dark:text-white placeholder-slate-400 focus:outline-none focus:border-[#1D4ED8] transition-colors"
//           />
//         </div>
//       </div>

//       <div className="flex items-center gap-2 sm:gap-3">
//         <button
//           onClick={toggleTheme}
//           type="button"
//           className="p-2 text-[#0B1E40] dark:text-slate-200 hover:bg-[#EFF6FF] dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
//         >
//           {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
//         </button>

//         <NotificationBell role="customer" />

//         <button
//           onClick={handleCartClick}
//           data-cart-toggle
//           type="button"
//           className="relative p-2 text-[#0B1E40] dark:text-slate-200 hover:bg-[#EFF6FF] dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
//         >
//           <ShoppingBag size={18} />
//           {totalItemsCount > 0 && (
//             <span className="absolute top-1 right-1 w-4 h-4 bg-[#1D4ED8] text-white text-[9px] font-bold rounded-full flex items-center justify-center">
//               {totalItemsCount}
//             </span>
//           )}
//         </button>

//         <ProfileBadge role="customer" />
//       </div>
//     </header>
//   );
// }

// // ==========================================
// // 6. PORTAL HEADER
// // ==========================================
// export function PortalHeader({ title, subtitle, roleName, onOpenMobileMenu }) {
//   const { isDarkMode, toggleTheme } = useTheme();
//   const normalizedRole = String(roleName || 'admin').toLowerCase();

//   return (
//     <header className="h-16 bg-white dark:bg-[#081226] border-b border-blue-100/80 dark:border-slate-800 px-4 sm:px-6 flex items-center justify-between shrink-0 sticky top-0 z-20 font-sans">
//       <div className="flex items-center gap-3">
//         <button
//           onClick={onOpenMobileMenu}
//           type="button"
//           className="md:hidden p-2 text-[#0B1E40] dark:text-slate-200 hover:bg-[#EFF6FF] dark:hover:bg-slate-800 rounded-lg cursor-pointer"
//           aria-label="Open sidebar"
//         >
//           <MenuIcon size={20} />
//         </button>
//         <div>
//           <h2 className="font-extrabold text-sm text-[#0B1E40] dark:text-white uppercase tracking-wider leading-none">
//             {title}
//           </h2>
//           <span className="text-[10px] text-slate-400 font-medium leading-none block mt-1">{subtitle}</span>
//         </div>
//       </div>

//       <div className="flex items-center gap-2 sm:gap-3">
//         <button
//           onClick={toggleTheme}
//           type="button"
//           className="p-2 text-[#0B1E40] dark:text-slate-200 hover:bg-[#EFF6FF] dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
//         >
//           {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
//         </button>

//         <NotificationBell role={normalizedRole} />

//         <ProfileBadge role={normalizedRole} />
//       </div>
//     </header>
//   );
// }

// // ==========================================
// // 7. STEP-BY-STEP FULL BROWSER PAGES
// // Cart -> Account -> Checkout -> Payment -> Confirmation -> My Orders
// // ==========================================
// function OrderStepBar({ currentStep }) {
//   const navigate = useNavigate();

//   return (
//     <div className="bg-white dark:bg-[#0B1E40] rounded-2xl border border-blue-100 dark:border-blue-900/50 p-3 sm:p-4 shadow-2xs overflow-x-auto">
//       <div className="flex items-center justify-between gap-2 min-w-[540px]">
//         {FLOW_STEPS.map((st, idx) => {
//           const isCompleted = st.num < currentStep;
//           const isCurrent = st.num === currentStep;
//           return (
//             <React.Fragment key={st.num}>
//               <button
//                 type="button"
//                 onClick={() => navigate(st.path)}
//                 className="flex items-center gap-2 text-left cursor-pointer shrink-0"
//               >
//                 <span
//                   className={`w-6 h-6 rounded-full text-[11px] font-black flex items-center justify-center transition-colors ${
//                     isCurrent
//                       ? 'bg-[#1D4ED8] text-white ring-4 ring-[#1D4ED8]/20'
//                       : isCompleted
//                       ? 'bg-[#0B1E40] dark:bg-[#1E40AF] text-white'
//                       : 'bg-[#EFF6FF] dark:bg-[#081226] text-slate-400'
//                   }`}
//                 >
//                   {isCompleted ? '✓' : st.num}
//                 </span>
//                 <span
//                   className={`text-xs font-extrabold ${
//                     isCurrent
//                       ? 'text-[#1D4ED8] dark:text-blue-300'
//                       : isCompleted
//                       ? 'text-[#0B1E40] dark:text-white'
//                       : 'text-slate-400'
//                   }`}
//                 >
//                   {st.label}
//                 </span>
//               </button>
//               {idx < FLOW_STEPS.length - 1 && (
//                 <div
//                   className={`h-0.5 flex-1 rounded-full ${
//                     st.num < currentStep ? 'bg-[#1D4ED8]' : 'bg-blue-100 dark:bg-blue-950'
//                   }`}
//                 />
//               )}
//             </React.Fragment>
//           );
//         })}
//       </div>
//     </div>
//   );
// }


// export function CustomerCartPage() {
//   const navigate = useNavigate();
//   const auth = useAuth() || {};
//   const { cart = [], updateQty, removeItem, clearCart } = useCart() || {};

//   const items = cart.map((it, i) => normalizeCartItem(it, i));
//   const subtotal = items.reduce((sum, it) => sum + it.price * it.qty, 0);
//   const deliveryFee = items.length > 0 ? 50 : 0;
//   const total = subtotal + deliveryFee;

//   const handleNextStep = () => {
//     const existingDraft = readPaymentDraft() || {};
//     const draft = {
//       ...existingDraft,
//       items,
//       subtotal,
//       deliveryFee,
//       total,
//       deliveryLabel: existingDraft.deliveryLabel || 'Home',
//       deliveryAddress:
//         existingDraft.deliveryAddress ||
//         auth?.user?.address ||
//         getStoredUser()?.address ||
//         'Bole Medhanialem, Addis Ababa',
//       paymentMethod: existingDraft.paymentMethod || 'telebirr',
//     };
//     writePaymentDraft(draft);

//     if (!hasValidCustomerSession(auth?.user)) {
//       writeResume({ ...draft, savedAt: Date.now() });
//       navigate('/customer/auth', { state: { ...draft, returnTo: '/customer/checkout' } });
//       return;
//     }
//     navigate('/customer/checkout', { state: draft });
//   };

//   return (
//     <div className="min-h-screen w-full bg-[#F4F7FC] dark:bg-[#081226] p-4 sm:p-6 font-sans">
//       <div className="max-w-5xl mx-auto space-y-5">
//         <OrderStepBar currentStep={1} />

//         <div className="flex items-center justify-between gap-3">
//           <div className="flex items-center gap-2.5">
//             <button
//               type="button"
//               onClick={() => navigate('/customer/menu')}
//               className="p-2 rounded-xl bg-white dark:bg-[#0B1E40] border border-blue-100 dark:border-blue-900/60 text-[#0B1E40] dark:text-white hover:bg-[#EFF6FF] cursor-pointer"
//               aria-label="Back to menu"
//             >
//               <ArrowLeft size={16} />
//             </button>
//             <div>
//               <h1 className="text-lg font-black text-[#0B1E40] dark:text-white">Step 1: Cart</h1>
//               <p className="text-xs text-slate-500 dark:text-blue-200/75">
//                 Review added menu dishes and proceed step by step
//               </p>
//             </div>
//           </div>

//           {items.length > 0 && typeof clearCart === 'function' && (
//             <button
//               type="button"
//               onClick={clearCart}
//               className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-[#0B1E40] border border-blue-100 dark:border-blue-900/60 text-xs font-bold text-rose-600 hover:bg-rose-50 cursor-pointer"
//             >
//               <Trash2 size={14} />
//               <span>Clear Cart</span>
//             </button>
//           )}
//         </div>

//         {items.length === 0 ? (
//           <div className="bg-white dark:bg-[#0B1E40] rounded-2xl border border-blue-100 dark:border-blue-900/50 p-12 text-center space-y-3">
//             <ShoppingBag size={28} className="mx-auto text-[#1D4ED8] dark:text-blue-300" />
//             <div className="text-sm font-black text-[#0B1E40] dark:text-white">Your cart is empty</div>
//             <p className="text-xs text-slate-500 dark:text-blue-200/75">
//               Add items from the menu to begin the step-by-step order flow.
//             </p>
//             <button
//               type="button"
//               onClick={() => navigate('/customer/menu')}
//               className="px-5 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-extrabold cursor-pointer"
//             >
//               Browse Menu
//             </button>
//           </div>
//         ) : (
//           <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
//             <div className="lg:col-span-8 space-y-3">
//               {items.map((item) => (
//                 <div
//                   key={item.id}
//                   className="bg-white dark:bg-[#0B1E40] rounded-2xl border border-blue-100 dark:border-blue-900/50 p-3.5 flex items-center justify-between gap-4 shadow-2xs"
//                 >
//                   <div className="flex items-center gap-3.5 min-w-0">
//                     <img
//                       src={item.image}
//                       alt={item.name}
//                       className="w-16 h-16 rounded-xl object-cover shrink-0 border border-blue-100 dark:border-blue-900/50"
//                     />
//                     <div className="min-w-0">
//                       <div className="text-sm font-extrabold text-[#0B1E40] dark:text-white truncate">
//                         {item.name}
//                       </div>
//                       <div className="text-xs font-bold text-[#1D4ED8] dark:text-blue-300 mt-0.5">
//                         {formatEtb(item.price * item.qty)}
//                       </div>
//                     </div>
//                   </div>

//                   <div className="flex items-center gap-2 shrink-0">
//                     <button
//                       type="button"
//                       onClick={() => updateQty && updateQty(item.id, item.qty - 1)}
//                       className="w-7 h-7 rounded-lg bg-[#EFF6FF] dark:bg-[#081226] text-[#1D4ED8] dark:text-blue-300 flex items-center justify-center cursor-pointer"
//                     >
//                       <Minus size={14} />
//                     </button>
//                     <span className="w-6 text-center text-xs font-black text-[#0B1E40] dark:text-white">
//                       {item.qty}
//                     </span>
//                     <button
//                       type="button"
//                       onClick={() => updateQty && updateQty(item.id, item.qty + 1)}
//                       className="w-7 h-7 rounded-lg bg-[#EFF6FF] dark:bg-[#081226] text-[#1D4ED8] dark:text-blue-300 flex items-center justify-center cursor-pointer"
//                     >
//                       <Plus size={14} />
//                     </button>
//                     <button
//                       type="button"
//                       onClick={() => removeItem && removeItem(item.id)}
//                       className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer ml-1"
//                     >
//                       <Trash2 size={15} />
//                     </button>
//                   </div>
//                 </div>
//               ))}
//             </div>

//             <div className="lg:col-span-4">
//               <div className="bg-white dark:bg-[#0B1E40] rounded-2xl border border-blue-100 dark:border-blue-900/50 p-5 space-y-4 shadow-2xs">
//                 <h2 className="text-sm font-black text-[#0B1E40] dark:text-white">Order Summary</h2>
//                 <div className="space-y-2 text-xs">
//                   <div className="flex justify-between text-slate-500 dark:text-blue-200/80">
//                     <span>Subtotal</span>
//                     <span className="font-bold text-[#0B1E40] dark:text-white">{formatEtb(subtotal)}</span>
//                   </div>
//                   <div className="flex justify-between text-slate-500 dark:text-blue-200/80">
//                     <span>Delivery Fee</span>
//                     <span className="font-bold text-[#0B1E40] dark:text-white">{formatEtb(deliveryFee)}</span>
//                   </div>
//                   <div className="pt-2.5 border-t border-blue-100 dark:border-blue-900/50 flex justify-between text-sm font-black text-[#0B1E40] dark:text-white">
//                     <span>Total</span>
//                     <span>{formatEtb(total)}</span>
//                   </div>
//                 </div>

//                 <button
//                   type="button"
//                   onClick={handleNextStep}
//                   className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-extrabold py-3 shadow-sm cursor-pointer"
//                 >
//                   <span>Proceed to Checkout</span>
//                   <ArrowRight size={14} />
//                 </button>
//               </div>
//             </div>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }

// export function CustomerAuthPage() {
//   const navigate = useNavigate();
//   const location = useLocation();
//   const auth = useAuth() || {};
//   const draft = location.state || readPaymentDraft() || readResume() || {};

//   const [tab, setTab] = useState('login');
//   const [name, setName] = useState('');
//   const [email, setEmail] = useState('');
//   const [phone, setPhone] = useState('');
//   const [password, setPassword] = useState('');
//   const [showPassword, setShowPassword] = useState(false);
//   const [rememberMe, setRememberMe] = useState(true);
//   const [loading, setLoading] = useState(false);
//   const [errorMsg, setErrorMsg] = useState('');

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setErrorMsg('');
//     setLoading(true);
//     try {
//       const endpoint = tab === 'signup' ? '/auth/register' : '/auth/login';
//       const body =
//         tab === 'signup'
//           ? {
//               name: name.trim() || email.split('@')[0],
//               email: email.trim(),
//               phone: phone.trim(),
//               password,
//               role: 'customer',
//             }
//           : { email: email.trim(), password };

//       const res = await authRequest(endpoint, body);
//       const token = extractToken(res);
//       const userObj = extractUser(res, {
//         email: email.trim(),
//         name: name.trim() || email.split('@')[0],
//         phone: phone.trim(),
//         role: 'customer',
//       });

//       if (token) {
//         const storage = rememberMe ? localStorage : sessionStorage;
//         storage.setItem('token', token);
//         storage.setItem('user', JSON.stringify(userObj));
//       } else {
//         persistStoredUser(userObj);
//       }

//       emitProfileUpdated(userObj);
//       if (typeof auth?.setUser === 'function') auth.setUser(userObj);
//       clearResume();

//       const nextPath = draft.returnTo || '/customer/checkout';
//       navigate(nextPath, { replace: true, state: draft });
//     } catch (err) {
//       setErrorMsg(err?.message || 'Authentication failed.');
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="min-h-screen w-full bg-[#F4F7FC] dark:bg-[#081226] p-4 sm:p-6 font-sans">
//       <div className="max-w-3xl mx-auto space-y-5">
//         <OrderStepBar currentStep={2} />

//         <div className="bg-white dark:bg-[#0B1E40] rounded-2xl border border-blue-100 dark:border-blue-900/50 p-6 space-y-5 shadow-2xs">
//           <div className="flex items-center justify-between">
//             <div className="flex items-center gap-3">
//               <div className="w-10 h-10 rounded-xl bg-[#1D4ED8] text-white flex items-center justify-center">
//                 <UtensilsCrossed size={20} />
//               </div>
//               <div>
//                 <h1 className="text-lg font-black text-[#0B1E40] dark:text-white">
//                   Step 2: {tab === 'signup' ? 'Sign Up' : 'Login'}
//                 </h1>
//                 <p className="text-xs text-slate-500 dark:text-blue-200/75">
//                   Sign in to continue to Checkout and Payment
//                 </p>
//               </div>
//             </div>
//             <button
//               type="button"
//               onClick={() => navigate('/customer/cart')}
//               className="text-xs font-bold text-[#1D4ED8] dark:text-blue-300 hover:underline cursor-pointer"
//             >
//               Back to Cart
//             </button>
//           </div>

//           <div className="grid grid-cols-2 p-1 rounded-xl bg-[#EFF6FF] dark:bg-[#081226]">
//             <button
//               type="button"
//               onClick={() => {
//                 setTab('login');
//                 setErrorMsg('');
//               }}
//               className={`py-2 rounded-lg text-xs font-extrabold cursor-pointer ${
//                 tab === 'login' ? 'bg-[#1D4ED8] text-white' : 'text-[#0B1E40] dark:text-slate-300'
//               }`}
//             >
//               Login
//             </button>
//             <button
//               type="button"
//               onClick={() => {
//                 setTab('signup');
//                 setErrorMsg('');
//               }}
//               className={`py-2 rounded-lg text-xs font-extrabold cursor-pointer ${
//                 tab === 'signup' ? 'bg-[#1D4ED8] text-white' : 'text-[#0B1E40] dark:text-slate-300'
//               }`}
//             >
//               Sign Up
//             </button>
//           </div>

//           {errorMsg && (
//             <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-300 text-xs font-bold">
//               {errorMsg}
//             </div>
//           )}

//           <form onSubmit={handleSubmit} className="space-y-4">
//             {tab === 'signup' && (
//               <div>
//                 <label className="block text-xs font-bold text-[#0B1E40] dark:text-white mb-1">
//                   Full Name
//                 </label>
//                 <div className="relative">
//                   <User size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
//                   <input
//                     type="text"
//                     required
//                     value={name}
//                     onChange={(e) => setName(e.target.value)}
//                     placeholder="First Last"
//                     className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-blue-100 dark:border-blue-900 bg-[#F4F7FC] dark:bg-[#081226] text-xs text-[#0B1E40] dark:text-white"
//                   />
//                 </div>
//               </div>
//             )}

//             <div>
//               <label className="block text-xs font-bold text-[#0B1E40] dark:text-white mb-1">
//                 Email Address
//               </label>
//               <div className="relative">
//                 <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
//                 <input
//                   type="email"
//                   required
//                   value={email}
//                   onChange={(e) => setEmail(e.target.value)}
//                   placeholder="you@example.com"
//                   className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-blue-100 dark:border-blue-900 bg-[#F4F7FC] dark:bg-[#081226] text-xs text-[#0B1E40] dark:text-white"
//                 />
//               </div>
//             </div>

//             {tab === 'signup' && (
//               <div>
//                 <label className="block text-xs font-bold text-[#0B1E40] dark:text-white mb-1">
//                   Phone Number
//                 </label>
//                 <div className="relative">
//                   <Phone size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
//                   <input
//                     type="tel"
//                     value={phone}
//                     onChange={(e) => setPhone(e.target.value)}
//                     placeholder="+251 9..."
//                     className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-blue-100 dark:border-blue-900 bg-[#F4F7FC] dark:bg-[#081226] text-xs text-[#0B1E40] dark:text-white"
//                   />
//                 </div>
//               </div>
//             )}

//             <div>
//               <label className="block text-xs font-bold text-[#0B1E40] dark:text-white mb-1">
//                 Password
//               </label>
//               <div className="relative">
//                 <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
//                 <input
//                   type={showPassword ? 'text' : 'password'}
//                   required
//                   value={password}
//                   onChange={(e) => setPassword(e.target.value)}
//                   placeholder="Password"
//                   className="w-full pl-9 pr-9 py-2.5 rounded-xl border border-blue-100 dark:border-blue-900 bg-[#F4F7FC] dark:bg-[#081226] text-xs text-[#0B1E40] dark:text-white"
//                 />
//                 <button
//                   type="button"
//                   onClick={() => setShowPassword((v) => !v)}
//                   className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 cursor-pointer"
//                 >
//                   {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
//                 </button>
//               </div>
//             </div>

//             <label className="flex items-center gap-2 text-xs font-semibold text-[#0B1E40] dark:text-slate-300 cursor-pointer">
//               <input
//                 type="checkbox"
//                 checked={rememberMe}
//                 onChange={(e) => setRememberMe(e.target.checked)}
//                 className="accent-[#1D4ED8] rounded cursor-pointer"
//               />
//               <span>Remember Me</span>
//             </label>

//             <button
//               type="submit"
//               disabled={loading}
//               className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-extrabold py-3 cursor-pointer"
//             >
//               <span>
//                 {loading
//                   ? 'Please wait...'
//                   : tab === 'signup'
//                   ? 'Sign Up & Continue'
//                   : 'Login & Continue'}
//               </span>
//               <ArrowRight size={14} />
//             </button>
//           </form>
//         </div>
//       </div>
//     </div>
//   );
// }







// export function CustomerCheckoutPage() {
//   const navigate = useNavigate();
//   const location = useLocation();
//   const auth = useAuth() || {};
//   const { cart = [] } = useCart() || {};

//   const draft = location.state || readPaymentDraft() || {};
//   const items =
//     Array.isArray(draft.items) && draft.items.length > 0
//       ? draft.items.map((it, i) => normalizeCartItem(it, i))
//       : cart.map((it, i) => normalizeCartItem(it, i));

//   const subtotal =
//     typeof draft.subtotal === 'number'
//       ? draft.subtotal
//       : items.reduce((sum, it) => sum + it.price * it.qty, 0);
//   const deliveryFee = typeof draft.deliveryFee === 'number' ? draft.deliveryFee : items.length > 0 ? 50 : 0;
//   const total = typeof draft.total === 'number' ? draft.total : subtotal + deliveryFee;

//   const [deliveryLabel, setDeliveryLabel] = useState(draft.deliveryLabel || 'Home');
//   const [deliveryAddress, setDeliveryAddress] = useState(
//     draft.deliveryAddress ||
//       auth?.user?.address ||
//       getStoredUser()?.address ||
//       'Bole Medhanialem, Addis Ababa'
//   );
//   const [paymentMethod, setPaymentMethod] = useState(draft.paymentMethod || 'telebirr');

//   const handleGoToPayment = (e) => {
//     e.preventDefault();
//     const nextDraft = {
//       items,
//       subtotal,
//       deliveryFee,
//       total,
//       deliveryLabel,
//       deliveryAddress,
//       paymentMethod,
//     };
//     writePaymentDraft(nextDraft);
//     navigate('/customer/payment', { state: nextDraft });
//   };

//   return (
//     <div className="min-h-screen w-full bg-[#F4F7FC] dark:bg-[#081226] p-4 sm:p-6 font-sans">
//       <div className="max-w-5xl mx-auto space-y-5">
//         <OrderStepBar currentStep={3} />

//         <div className="flex items-center gap-2.5">
//           <button
//             type="button"
//             onClick={() => navigate('/customer/cart')}
//             className="p-2 rounded-xl bg-white dark:bg-[#0B1E40] border border-blue-100 dark:border-blue-900/60 text-[#0B1E40] dark:text-white cursor-pointer"
//           >
//             <ArrowLeft size={16} />
//           </button>
//           <div>
//             <h1 className="text-lg font-black text-[#0B1E40] dark:text-white">Step 3: Checkout</h1>
//             <p className="text-xs text-slate-500 dark:text-blue-200/75">
//               Confirm delivery address, order items, and payment method
//             </p>
//           </div>
//         </div>

//         <form onSubmit={handleGoToPayment} className="grid grid-cols-1 lg:grid-cols-12 gap-5">
//           <div className="lg:col-span-7 space-y-4">
//             <div className="bg-white dark:bg-[#0B1E40] rounded-2xl border border-blue-100 dark:border-blue-900/50 p-4 space-y-3 shadow-2xs">
//               <div className="text-xs font-extrabold text-[#0B1E40] dark:text-white flex items-center gap-1.5">
//                 <MapPin size={14} className="text-[#1D4ED8] dark:text-blue-300" />
//                 <span>Delivery Address</span>
//               </div>
//               <div className="flex gap-2">
//                 {['Home', 'Work', 'Other'].map((tag) => (
//                   <button
//                     key={tag}
//                     type="button"
//                     onClick={() => setDeliveryLabel(tag)}
//                     className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
//                       deliveryLabel === tag
//                         ? 'bg-[#1D4ED8] text-white'
//                         : 'bg-[#EFF6FF] dark:bg-[#081226] text-[#0B1E40] dark:text-slate-300'
//                     }`}
//                   >
//                     {tag}
//                   </button>
//                 ))}
//               </div>
//               <input
//                 type="text"
//                 required
//                 value={deliveryAddress}
//                 onChange={(e) => setDeliveryAddress(e.target.value)}
//                 placeholder="Enter full delivery address"
//                 className="w-full px-3 py-2.5 rounded-xl border border-blue-100 dark:border-blue-900 bg-[#F4F7FC] dark:bg-[#081226] text-xs text-[#0B1E40] dark:text-white"
//               />
//             </div>

//             <div className="bg-white dark:bg-[#0B1E40] rounded-2xl border border-blue-100 dark:border-blue-900/50 p-4 space-y-2.5 shadow-2xs">
//               <div className="text-xs font-extrabold text-[#0B1E40] dark:text-white">Payment Method</div>
//               {[
//                 { id: 'telebirr', label: 'Telebirr', sub: 'Pay with Telebirr' },
//                 { id: 'cbe_birr', label: 'CBE Birr', sub: 'Pay with CBE Birr' },
//                 { id: 'cash', label: 'Cash', sub: 'Pay with cash on delivery' },
//                 { id: 'bank_transfer', label: 'Bank Transfer', sub: 'CBE / Awash Bank transfer receipt' },
//               ].map((pm) => {
//                 const active = paymentMethod === pm.id;
//                 return (
//                   <button
//                     key={pm.id}
//                     type="button"
//                     onClick={() => setPaymentMethod(pm.id)}
//                     className={`w-full flex items-center justify-between p-3 rounded-xl border text-left cursor-pointer ${
//                       active
//                         ? 'border-[#1D4ED8] bg-[#EFF6FF] dark:bg-[#1E40AF]/40'
//                         : 'border-blue-100 dark:border-blue-900/50'
//                     }`}
//                   >
//                     <div>
//                       <div className="text-xs font-extrabold text-[#0B1E40] dark:text-white">{pm.label}</div>
//                       <div className="text-[11px] text-slate-500 dark:text-blue-200/75">{pm.sub}</div>
//                     </div>
//                   </button>
//                 );
//               })}
//             </div>

//             <button
//               type="submit"
//               disabled={items.length === 0}
//               className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-50 text-white text-xs font-extrabold py-3 shadow-sm cursor-pointer"
//             >
//               <span>Continue to Payment</span>
//               <ArrowRight size={14} />
//             </button>
//           </div>

//           <div className="lg:col-span-5">
//             <div className="bg-white dark:bg-[#0B1E40] rounded-2xl border border-blue-100 dark:border-blue-900/50 p-4 space-y-3 shadow-2xs">
//               <div className="text-xs font-extrabold text-[#0B1E40] dark:text-white">Order Summary</div>
//               <div className="space-y-2.5 max-h-72 overflow-y-auto">
//                 {items.map((it) => (
//                   <div key={it.id} className="flex items-center justify-between gap-2 text-xs">
//                     <div className="flex items-center gap-2.5 min-w-0">
//                       <img
//                         src={it.image}
//                         alt={it.name}
//                         className="w-10 h-10 rounded-lg object-cover shrink-0 border border-blue-100 dark:border-blue-900/50"
//                       />
//                       <div className="min-w-0">
//                         <div className="font-bold text-[#0B1E40] dark:text-white truncate">{it.name}</div>
//                         <div className="text-[11px] text-slate-500 dark:text-blue-200/75">Qty: {it.qty}</div>
//                       </div>
//                     </div>
//                     <span className="font-bold text-[#0B1E40] dark:text-white shrink-0">
//                       {formatEtb(it.price * it.qty)}
//                     </span>
//                   </div>
//                 ))}
//               </div>
//               <div className="pt-2.5 border-t border-blue-100 dark:border-blue-900/50 space-y-1.5 text-xs">
//                 <div className="flex justify-between text-slate-500 dark:text-blue-200/80">
//                   <span>Subtotal</span>
//                   <span>{formatEtb(subtotal)}</span>
//                 </div>
//                 <div className="flex justify-between text-slate-500 dark:text-blue-200/80">
//                   <span>Delivery Fee</span>
//                   <span>{formatEtb(deliveryFee)}</span>
//                 </div>
//                 <div className="flex justify-between pt-1 text-sm font-black text-[#0B1E40] dark:text-white">
//                   <span>Total</span>
//                   <span>{formatEtb(total)}</span>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </form>
//       </div>
//     </div>
//   );
// }

// export function CustomerPaymentPage() {
//   const navigate = useNavigate();
//   const location = useLocation();
//   const auth = useAuth() || {};
//   const { cart = [], clearCart } = useCart() || {};

//   const draft = location.state || readPaymentDraft() || {};
//   const pageItems =
//     Array.isArray(draft.items) && draft.items.length > 0
//       ? draft.items.map((it, i) => normalizeCartItem(it, i))
//       : cart.map((it, i) => normalizeCartItem(it, i));

//   const subtotal =
//     typeof draft.subtotal === 'number'
//       ? draft.subtotal
//       : pageItems.reduce((sum, it) => sum + it.price * it.qty, 0);
//   const deliveryFee =
//     typeof draft.deliveryFee === 'number'
//       ? draft.deliveryFee
//       : pageItems.length > 0
//       ? 50
//       : 0;
//   const total = typeof draft.total === 'number' ? draft.total : subtotal + deliveryFee;
//   const address =
//     draft.deliveryAddress ||
//     auth?.user?.address ||
//     getStoredUser()?.address ||
//     'Bole Medhanialem, Addis Ababa';

//   const [paymentMethod, setPaymentMethod] = useState(draft.paymentMethod || 'telebirr');
//   const [selectedBankId, setSelectedBankId] = useState(BANK_ACCOUNTS[0].id);
//   const [payerPhone, setPayerPhone] = useState(auth?.user?.phone || getStoredUser()?.phone || '');
//   const [transactionRef, setTransactionRef] = useState('');
//   const [receiptFile, setReceiptFile] = useState(null);
//   const [receiptPreview, setReceiptPreview] = useState('');
//   const [submitting, setSubmitting] = useState(false);
//   const [errorMsg, setErrorMsg] = useState('');

//   const selectedBank =
//     BANK_ACCOUNTS.find((b) => b.id === selectedBankId) || BANK_ACCOUNTS[0];

//   const handleReceiptChange = (e) => {
//     const file = e.target.files?.[0];
//     e.target.value = '';
//     if (!file) return;
//     setReceiptFile(file);
//     setErrorMsg('');
//     if (file.type.startsWith('image/')) {
//       const reader = new FileReader();
//       reader.onload = () => setReceiptPreview(String(reader.result || ''));
//       reader.readAsDataURL(file);
//     } else {
//       setReceiptPreview('');
//     }
//   };

//   const handlePayNow = async (e) => {
//     e.preventDefault();
//     setErrorMsg('');

//     if (pageItems.length === 0) {
//       setErrorMsg('No items found for payment. Add items from the menu first.');
//       return;
//     }

//     setSubmitting(true);
//     try {
//       const token = getAuthToken();
//       const createdOrder = await verifyAndCreateOrderInDb(token, {
//         items: pageItems,
//         subtotal,
//         deliveryFee,
//         total,
//         address,
//         paymentMethod,
//         bankAccount: paymentMethod === 'bank_transfer' ? selectedBank : null,
//         transactionRef,
//         payerPhone: payerPhone.trim(),
//         receiptFile,
//       });

//       if (typeof clearCart === 'function') {
//         await clearCart();
//       }
//       clearPaymentDraft();
//       window.dispatchEvent(new CustomEvent(ORDERS_UPDATED_EVENT, { detail: createdOrder }));
//       navigate('/customer/order-confirmation', { replace: true, state: { order: createdOrder } });
//     } catch (err) {
//       setErrorMsg(err?.message || 'Payment verification failed.');
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   return (
//     <div className="min-h-screen w-full bg-[#F4F7FC] dark:bg-[#081226] p-4 sm:p-6 font-sans">
//       <div className="max-w-5xl mx-auto space-y-5">
//         <OrderStepBar currentStep={4} />

//         <div className="flex items-center justify-between gap-3">
//           <div className="flex items-center gap-2.5">
//             <button
//               type="button"
//               onClick={() => navigate('/customer/checkout')}
//               className="p-2 rounded-xl bg-white dark:bg-[#0B1E40] border border-blue-100 dark:border-blue-900/60 text-[#0B1E40] dark:text-white hover:bg-[#EFF6FF] dark:hover:bg-[#1E40AF]/40 transition-colors cursor-pointer"
//               aria-label="Back to checkout"
//             >
//               <ArrowLeft size={16} />
//             </button>
//             <div>
//               <h1 className="text-lg font-black text-[#0B1E40] dark:text-white">Step 4: Payment</h1>
//               <p className="text-xs text-slate-600 dark:text-blue-200/80">
//                 Complete payment to proceed to Order Confirmation and My Orders
//               </p>
//             </div>
//           </div>
//         </div>

//         <div className="rounded-2xl bg-gradient-to-r from-[#0B1E40] via-[#1E40AF] to-[#1D4ED8] text-white p-5 flex items-center justify-between shadow-md">
//           <div>
//             <div className="text-[11px] font-bold uppercase tracking-wider text-blue-100">Total Amount</div>
//             <div className="text-2xl font-black mt-0.5">{formatEtb(total)}</div>
//             <div className="text-xs text-blue-100 mt-1 flex items-center gap-1.5">
//               <MapPin size={13} />
//               <span>{address}</span>
//             </div>
//           </div>
//           <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
//             <Wallet size={22} />
//           </div>
//         </div>

//         <form onSubmit={handlePayNow} className="grid grid-cols-1 md:grid-cols-12 gap-5">
//           <div className="md:col-span-7 space-y-4">
//             <div className="bg-white dark:bg-[#0B1E40] rounded-2xl p-4 border border-blue-100 dark:border-blue-900/50 space-y-2.5 shadow-2xs">
//               <div className="text-xs font-extrabold text-[#0B1E40] dark:text-white">
//                 Choose Payment Method
//               </div>

//               {[
//                 { id: 'telebirr', label: 'Telebirr', sub: 'Pay with Telebirr' },
//                 { id: 'cbe_birr', label: 'CBE Birr', sub: 'Pay with CBE Birr' },
//                 { id: 'cash', label: 'Cash', sub: 'Pay with cash on delivery' },
//                 { id: 'bank_transfer', label: 'Bank Transfer', sub: 'CBE / Awash Bank transfer receipt' },
//               ].map((m) => {
//                 const selected = paymentMethod === m.id;
//                 return (
//                   <button
//                     key={m.id}
//                     type="button"
//                     onClick={() => {
//                       setPaymentMethod(m.id);
//                       setErrorMsg('');
//                     }}
//                     className={`w-full flex items-center justify-between p-3 rounded-xl border text-left transition-all cursor-pointer ${
//                       selected
//                         ? 'border-[#1D4ED8] bg-[#EFF6FF] dark:bg-[#1E40AF]/40'
//                         : 'border-blue-100/80 dark:border-blue-900/40 bg-white dark:bg-[#081226]/60 hover:bg-[#F8FAFF] dark:hover:bg-[#1E40AF]/20'
//                     }`}
//                   >
//                     <div className="flex items-center gap-3">
//                       <span
//                         className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
//                           selected ? 'border-[#1D4ED8]' : 'border-slate-400'
//                         }`}
//                       >
//                         {selected && <span className="w-2 h-2 rounded-full bg-[#1D4ED8]" />}
//                       </span>
//                       <div>
//                         <div className="text-xs font-extrabold text-[#0B1E40] dark:text-white flex items-center gap-1.5">
//                           {m.id === 'cash' && <Banknote size={14} className="text-[#1D4ED8] dark:text-blue-300" />}
//                           <span>{m.label}</span>
//                         </div>
//                         <div className="text-[11px] text-slate-500 dark:text-blue-200/75">{m.sub}</div>
//                       </div>
//                     </div>
//                   </button>
//                 );
//               })}
//             </div>

//             {errorMsg && (
//               <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-300 text-xs font-bold">
//                 {errorMsg}
//               </div>
//             )}

//             <div className="bg-white dark:bg-[#0B1E40] rounded-2xl p-4 border border-blue-100 dark:border-blue-900/50 space-y-3 shadow-2xs">
//               {paymentMethod === 'cash' ? (
//                 <div className="space-y-1 text-xs">
//                   <div className="font-extrabold text-[#0B1E40] dark:text-white flex items-center gap-1.5">
//                     <Banknote size={15} className="text-[#1D4ED8] dark:text-blue-300" />
//                     <span>Cash Payment</span>
//                   </div>
//                   <p className="text-slate-600 dark:text-blue-100/80">
//                     Pay <span className="font-extrabold text-[#0B1E40] dark:text-white">{formatEtb(total)}</span> in cash when your order arrives. No transaction reference is required.
//                   </p>
//                 </div>
//               ) : (
//                 <>
//                   {paymentMethod === 'bank_transfer' && (
//                     <div className="space-y-2.5">
//                       <div className="grid grid-cols-2 gap-2">
//                         {BANK_ACCOUNTS.map((bank) => (
//                           <button
//                             key={bank.id}
//                             type="button"
//                             onClick={() => setSelectedBankId(bank.id)}
//                             className={`p-2.5 rounded-xl border text-left text-xs font-bold cursor-pointer ${
//                               selectedBankId === bank.id
//                                 ? 'border-[#1D4ED8] bg-[#EFF6FF] dark:bg-[#1E40AF]/40 text-[#1D4ED8] dark:text-white'
//                                 : 'border-blue-100 dark:border-blue-900/50 text-[#0B1E40] dark:text-blue-100'
//                             }`}
//                           >
//                             {bank.id === 'cbe_bank' ? 'CBE Bank' : 'Awash Bank'}
//                           </button>
//                         ))}
//                       </div>

//                       <div className="p-3 rounded-xl bg-[#F4F7FC] dark:bg-[#081226] border border-blue-100 dark:border-blue-900/50 space-y-1 text-xs">
//                         <div className="font-extrabold text-[#0B1E40] dark:text-white">{selectedBank.label}</div>
//                         <div className="text-slate-600 dark:text-blue-200/80">
//                           Account Name:{' '}
//                           <span className="font-bold text-[#0B1E40] dark:text-white">{selectedBank.accountName}</span>
//                         </div>
//                         <div className="text-slate-600 dark:text-blue-200/80">
//                           Account Number:{' '}
//                           <span className="font-black text-[#1D4ED8] dark:text-blue-300 select-all">
//                             {selectedBank.accountNumber}
//                           </span>
//                         </div>
//                       </div>

//                       <div>
//                         <label className="block text-xs font-bold text-[#0B1E40] dark:text-white mb-1">
//                           Upload Payment Receipt
//                         </label>
//                         <label className="flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl border border-dashed border-[#1D4ED8]/60 bg-[#F4F7FC] dark:bg-[#081226] hover:bg-[#EFF6FF] dark:hover:bg-[#1E40AF]/20 cursor-pointer text-center">
//                           <Upload size={16} className="text-[#1D4ED8] dark:text-blue-300" />
//                           <span className="text-xs font-bold text-[#0B1E40] dark:text-white">
//                             {receiptFile ? receiptFile.name : 'Choose receipt image or PDF'}
//                           </span>
//                           <input
//                             type="file"
//                             accept="image/*,application/pdf"
//                             onChange={handleReceiptChange}
//                             className="hidden"
//                           />
//                         </label>
//                         {receiptPreview && (
//                           <img
//                             src={receiptPreview}
//                             alt="Receipt preview"
//                             className="w-full h-28 object-cover rounded-xl border border-blue-100 dark:border-blue-900/50 mt-2"
//                           />
//                         )}
//                       </div>
//                     </div>
//                   )}

//                   {(paymentMethod === 'telebirr' || paymentMethod === 'cbe_birr') && (
//                     <div>
//                       <label className="block text-xs font-bold text-[#0B1E40] dark:text-white mb-1">
//                         {paymentMethod === 'telebirr' ? 'Telebirr Phone Number' : 'CBE Birr Phone Number'}
//                       </label>
//                       <input
//                         type="tel"
//                         required
//                         value={payerPhone}
//                         onChange={(e) => setPayerPhone(e.target.value)}
//                         placeholder="+251 9..."
//                         className="w-full px-3 py-2 rounded-xl border border-blue-100 dark:border-blue-900/60 bg-[#F4F7FC] dark:bg-[#081226] text-xs text-[#0B1E40] dark:text-white focus:outline-none focus:border-[#1D4ED8]"
//                       />
//                     </div>
//                   )}

//                   <div>
//                     <label className="block text-xs font-bold text-[#0B1E40] dark:text-white mb-1">
//                       {paymentMethod === 'telebirr'
//                         ? 'Transaction Reference (10 chars, e.g. CG84K2M91P)'
//                         : paymentMethod === 'cbe_birr'
//                         ? 'Transaction Reference (FT + 10–12 chars, e.g. FT2633689104)'
//                         : 'Transfer Reference (8–16 chars, e.g. FT2633690142)'}
//                     </label>
//                     <input
//                       type="text"
//                       required={paymentMethod === 'telebirr' || paymentMethod === 'cbe_birr'}
//                       value={transactionRef}
//                       onChange={(e) => setTransactionRef(e.target.value)}
//                       placeholder={paymentMethod === 'telebirr' ? 'CG84K2M91P' : 'FT2633689104'}
//                       className="w-full px-3 py-2 rounded-xl border border-blue-100 dark:border-blue-900/60 bg-[#F4F7FC] dark:bg-[#081226] text-xs font-semibold uppercase text-[#0B1E40] dark:text-white focus:outline-none focus:border-[#1D4ED8]"
//                     />
//                   </div>
//                 </>
//               )}

//               <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-blue-200/75 pt-1">
//                 <ShieldCheck size={14} className="text-[#1D4ED8] dark:text-blue-300 shrink-0" />
//                 <span>Payment is verified before creating your order.</span>
//               </div>

//               <button
//                 type="submit"
//                 disabled={submitting || pageItems.length === 0}
//                 className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-50 text-white text-xs font-extrabold py-3 shadow-sm transition-colors cursor-pointer"
//               >
//                 <span>
//                   {submitting
//                     ? 'Verifying Payment...'
//                     : paymentMethod === 'cash'
//                     ? 'Pay Now (Cash) →'
//                     : 'Pay Now →'}
//                 </span>
//               </button>
//             </div>
//           </div>

//           <div className="md:col-span-5">
//             <div className="bg-white dark:bg-[#0B1E40] rounded-2xl p-4 border border-blue-100 dark:border-blue-900/50 space-y-3 shadow-2xs">
//               <div className="flex items-center justify-between">
//                 <span className="text-xs font-extrabold text-[#0B1E40] dark:text-white">Order Summary</span>
//                 <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#1D4ED8] dark:text-blue-300">
//                   <ShoppingBag size={12} />
//                   {pageItems.length} {pageItems.length === 1 ? 'item' : 'items'}
//                 </span>
//               </div>

//               <div className="space-y-2.5 max-h-64 overflow-y-auto">
//                 {pageItems.map((item) => (
//                   <div key={item.id} className="flex items-center justify-between gap-2 text-xs">
//                     <div className="flex items-center gap-2.5 min-w-0">
//                       <img
//                         src={item.image}
//                         alt={item.name}
//                         className="w-10 h-10 rounded-lg object-cover shrink-0 border border-blue-100 dark:border-blue-900/50"
//                       />
//                       <div className="min-w-0">
//                         <div className="font-bold text-[#0B1E40] dark:text-white truncate">{item.name}</div>
//                         <div className="text-[11px] text-slate-500 dark:text-blue-200/75">Qty: {item.qty}</div>
//                       </div>
//                     </div>
//                     <span className="font-bold text-[#0B1E40] dark:text-white shrink-0">
//                       {formatEtb(item.price * item.qty)}
//                     </span>
//                   </div>
//                 ))}
//               </div>

//               <div className="pt-2.5 border-t border-blue-100 dark:border-blue-900/50 space-y-1.5 text-xs">
//                 <div className="flex justify-between text-slate-500 dark:text-blue-200/80">
//                   <span>Subtotal</span>
//                   <span>{formatEtb(subtotal)}</span>
//                 </div>
//                 <div className="flex justify-between text-slate-500 dark:text-blue-200/80">
//                   <span>Delivery Fee</span>
//                   <span>{formatEtb(deliveryFee)}</span>
//                 </div>
//                 <div className="flex justify-between pt-1 text-sm font-black text-[#0B1E40] dark:text-white">
//                   <span>Total</span>
//                   <span>{formatEtb(total)}</span>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </form>
//       </div>
//     </div>
//   );
// }

// export function CustomerOrderConfirmationPage() {
//   const navigate = useNavigate();
//   const location = useLocation();
//   const order = location.state?.order || readLastConfirmedOrder() || readCachedOrders()[0] || null;

//   return (
//     <div className="min-h-screen w-full bg-[#F4F7FC] dark:bg-[#081226] p-4 sm:p-6 font-sans">
//       <div className="max-w-3xl mx-auto space-y-5">
//         <OrderStepBar currentStep={5} />

//         <div className="bg-white dark:bg-[#0B1E40] rounded-2xl border border-blue-100 dark:border-blue-900/50 p-6 sm:p-8 text-center space-y-4 shadow-2xs">
//           <div className="w-14 h-14 rounded-2xl bg-[#EFF6FF] dark:bg-[#1E40AF]/40 text-[#1D4ED8] dark:text-blue-300 flex items-center justify-center mx-auto">
//             <CheckCircle2 size={30} />
//           </div>

//           <div>
//             <h1 className="text-xl font-black text-[#0B1E40] dark:text-white">
//               Step 5: Order & Payment Confirmed
//             </h1>
//             <p className="text-xs text-slate-500 dark:text-blue-200/75 mt-1">
//               Your order has been created and added to My Orders.
//             </p>
//           </div>

//           {order && (
//             <div className="text-left bg-[#F4F7FC] dark:bg-[#081226] rounded-2xl border border-blue-100 dark:border-blue-900/50 p-4 space-y-2.5 text-xs">
//               <div className="flex justify-between">
//                 <span className="text-slate-500 dark:text-blue-200/75">Order Number</span>
//                 <span className="font-black text-[#0B1E40] dark:text-white">#{order.orderNumber}</span>
//               </div>
//               <div className="flex justify-between">
//                 <span className="text-slate-500 dark:text-blue-200/75">Payment Status</span>
//                 <span className="font-extrabold text-[#1D4ED8] dark:text-blue-300">
//                   {order.paymentStatus || 'Verified'}
//                 </span>
//               </div>
//               <div className="flex justify-between">
//                 <span className="text-slate-500 dark:text-blue-200/75">Delivery Address</span>
//                 <span className="font-bold text-[#0B1E40] dark:text-white">{order.address}</span>
//               </div>
//               <div className="flex justify-between pt-2 border-t border-blue-100 dark:border-blue-900/50 text-sm font-black text-[#0B1E40] dark:text-white">
//                 <span>Total Paid</span>
//                 <span>{formatEtb(order.total)}</span>
//               </div>
//             </div>
//           )}

//           <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
//             <button
//               type="button"
//               onClick={() => navigate('/customer/orders', { state: { newOrder: order } })}
//               className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-extrabold cursor-pointer"
//             >
//               <span>Step 6: Go to My Orders</span>
//               <ArrowRight size={14} />
//             </button>
//             <button
//               type="button"
//               onClick={() => navigate('/customer/menu')}
//               className="w-full sm:w-auto px-5 py-3 rounded-xl bg-white dark:bg-[#081226] border border-blue-200 dark:border-blue-900 text-[#0B1E40] dark:text-white text-xs font-bold cursor-pointer"
//             >
//               Back to Menu
//             </button>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// export function OrdersPageView() {
//   const navigate = useNavigate();
//   const location = useLocation();
//   const { user } = useAuth() || {};

//   const [orders, setOrders] = useState(() => {
//     const incoming = location.state?.newOrder;
//     const cached = readCachedOrders();
//     return incoming ? [incoming, ...cached.filter((o) => o.id !== incoming.id)] : cached;
//   });
//   const [loading, setLoading] = useState(false);

//   const loadOrders = useCallback(async () => {
//     setLoading(true);
//     try {
//       const token = getAuthToken();
//       const activeUser = resolveUserForRole('customer', user);
//       const dbList = await fetchDbOrders(token, activeUser);
//       setOrders((prev) => {
//         if (dbList.length > 0) {
//           writeCachedOrders(dbList);
//           return dbList;
//         }
//         return prev;
//       });
//     } finally {
//       setLoading(false);
//     }
//   }, [user]);

//   useEffect(() => {
//     loadOrders();
//   }, [loadOrders]);

//   useEffect(() => {
//     const handleSync = (e) => {
//       const created = e?.detail;
//       if (created && created.id) {
//         setOrders((prev) => {
//           const next = [created, ...prev.filter((o) => o.id !== created.id)];
//           writeCachedOrders(next);
//           return next;
//         });
//       }
//       loadOrders();
//     };
//     window.addEventListener(ORDERS_UPDATED_EVENT, handleSync);
//     return () => window.removeEventListener(ORDERS_UPDATED_EVENT, handleSync);
//   }, [loadOrders]);

//   return (
//     <div className="min-h-screen w-full bg-[#F4F7FC] dark:bg-[#081226] p-4 sm:p-6 font-sans">
//       <div className="max-w-5xl mx-auto space-y-5">
//         <OrderStepBar currentStep={6} />

//         <div className="flex items-center justify-between">
//           <div>
//             <h1 className="text-lg font-black text-[#0B1E40] dark:text-white">My Orders</h1>
//             <p className="text-xs text-slate-500 dark:text-blue-200/75">
//               Your placed orders and live delivery status
//             </p>
//           </div>
//           <button
//             type="button"
//             onClick={loadOrders}
//             className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-[#0B1E40] border border-blue-100 dark:border-blue-900/50 text-xs font-bold text-[#0B1E40] dark:text-white hover:bg-[#EFF6FF] cursor-pointer"
//           >
//             <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
//             <span>Refresh</span>
//           </button>
//         </div>

//         {orders.length === 0 ? (
//           <div className="bg-white dark:bg-[#0B1E40] rounded-2xl border border-blue-100 dark:border-blue-900/50 p-10 text-center space-y-3">
//             <Package size={24} className="mx-auto text-slate-400" />
//             <div className="text-sm font-bold text-[#0B1E40] dark:text-white">No orders found</div>
//             <button
//               type="button"
//               onClick={() => navigate('/customer/menu')}
//               className="px-4 py-2 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-bold cursor-pointer"
//             >
//               Browse Menu
//             </button>
//           </div>
//         ) : (
//           <div className="space-y-3">
//             {orders.map((ord) => (
//               <div
//                 key={ord.id}
//                 className="bg-white dark:bg-[#0B1E40] rounded-2xl border border-blue-100 dark:border-blue-900/50 p-4 space-y-3 shadow-2xs"
//               >
//                 <div className="flex items-center justify-between gap-2">
//                   <div>
//                     <div className="text-xs font-black text-[#0B1E40] dark:text-white">#{ord.orderNumber}</div>
//                     <div className="text-[11px] text-slate-400">{ord.createdAt}</div>
//                   </div>
//                   <span className="px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-[#EFF6FF] dark:bg-[#1E40AF]/40 text-[#1D4ED8] dark:text-blue-200">
//                     {ord.status}
//                   </span>
//                 </div>

//                 <div className="divide-y divide-blue-50 dark:divide-blue-900/40">
//                   {ord.items.map((food) => (
//                     <div key={food.id} className="py-2 flex items-center justify-between gap-3 text-xs">
//                       <div className="flex items-center gap-2.5 min-w-0">
//                         <img
//                           src={food.image}
//                           alt={food.name}
//                           className="w-11 h-11 rounded-xl object-cover shrink-0 border border-blue-100 dark:border-blue-900/50"
//                         />
//                         <div className="min-w-0">
//                           <div className="font-bold text-[#0B1E40] dark:text-white truncate">{food.name}</div>
//                           <div className="text-[11px] text-slate-500 dark:text-blue-200/75">Qty: {food.qty}</div>
//                         </div>
//                       </div>
//                       <span className="font-bold text-[#0B1E40] dark:text-blue-100 shrink-0">
//                         {formatEtb(food.price * food.qty)}
//                       </span>
//                     </div>
//                   ))}
//                 </div>

//                 <div className="pt-2.5 border-t border-blue-100 dark:border-blue-900/50 flex items-center justify-between text-xs">
//                   <div className="font-black text-[#0B1E40] dark:text-white">{formatEtb(ord.total)}</div>
//                   <button
//                     type="button"
//                     onClick={() => navigate(`/customer/track?orderId=${encodeURIComponent(ord.id)}`)}
//                     className="inline-flex items-center gap-1 font-bold text-[#1D4ED8] dark:text-blue-300 hover:underline cursor-pointer"
//                   >
//                     <span>Track Order</span>
//                     <ArrowRight size={13} />
//                   </button>
//                 </div>
//               </div>
//             ))}
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }

// // ==========================================
// // 8. PORTAL LAYOUTS & APP LAYOUT
// // ==========================================
// export function CustomerLayout({ children }) {
//   const navigate = useNavigate();
//   const [mobileOpen, setMobileOpen] = useState(false);

//   return (
//     <div className="min-h-screen flex bg-[#F4F7FC] dark:bg-[#081226] text-[#0B1E40] dark:text-white">
//       <ResponsiveSidebar isOpen={mobileOpen} onClose={() => setMobileOpen(false)}>
//         <CustomerSidebarContent onCloseMobile={() => setMobileOpen(false)} />
//       </ResponsiveSidebar>

//       <div className="flex-1 min-w-0 flex flex-col">
//         <CustomerHeader
//           onOpenCart={() => navigate('/customer/cart')}
//           onOpenMobileMenu={() => setMobileOpen(true)}
//         />
//         <main className="flex-1 min-w-0">{children || <Outlet />}</main>
//       </div>
//     </div>
//   );
// }

// export function StaffLayout({ role, children }) {
//   const [mobileOpen, setMobileOpen] = useState(false);
//   const portal = PORTALS[role];

//   return (
//     <div className="min-h-screen flex bg-[#F4F7FC] dark:bg-[#081226] text-[#0B1E40] dark:text-white">
//       <ResponsiveSidebar isOpen={mobileOpen} onClose={() => setMobileOpen(false)}>
//         <StaffSidebarContent role={role} onCloseMobile={() => setMobileOpen(false)} />
//       </ResponsiveSidebar>

//       <div className="flex-1 min-w-0 flex flex-col">
//         <PortalHeader
//           title={portal?.portalTitle || 'Portal'}
//           subtitle={portal?.subtitle || ''}
//           roleName={portal?.roleName || role}
//           onOpenMobileMenu={() => setMobileOpen(true)}
//         />
//         <main className="flex-1 min-w-0">{children || <Outlet />}</main>
//       </div>
//     </div>
//   );
// }

// export function AdminLayout({ children }) {
//   return <StaffLayout role="admin">{children}</StaffLayout>;
// }

// export function CashierLayout({ children }) {
//   return <StaffLayout role="cashier">{children}</StaffLayout>;
// }

// export function KitchenLayout({ children }) {
//   return <StaffLayout role="kitchen">{children}</StaffLayout>;
// }

// export function ManagerLayout({ children }) {
//   return <StaffLayout role="manager">{children}</StaffLayout>;
// }

// export function WaiterLayout({ children }) {
//   return <StaffLayout role="waiter">{children}</StaffLayout>;
// }

// export function AppLayout({ role }) {
//   const { user } = useAuth() || {};
//   const location = useLocation();

//   const resolvedRole = (() => {
//     if (role && PORTALS[role]) return role;
//     if (role === 'customer') return 'customer';
//     const path = location.pathname;
//     if (path.startsWith('/admin')) return 'admin';
//     if (path.startsWith('/cashier')) return 'cashier';
//     if (path.startsWith('/kitchen')) return 'kitchen';
//     if (path.startsWith('/manager')) return 'manager';
//     if (path.startsWith('/waiter')) return 'waiter';
//     if (path.startsWith('/customer')) return 'customer';
//     const uRole = String(user?.role || getStoredUser()?.role || 'customer').toLowerCase();
//     return PORTALS[uRole] ? uRole : 'customer';
//   })();

//   if (resolvedRole === 'customer') {
//     return (
//       <ThemeLayout>
//         <CustomerLayout>
//           <Outlet />
//         </CustomerLayout>
//       </ThemeLayout>
//     );
//   }

//   return (
//     <ThemeLayout>
//       <StaffLayout role={resolvedRole}>
//         <Outlet />
//       </StaffLayout>
//     </ThemeLayout>
//   );
// }

// export {
//   readResume,
//   clearResume,
//   extractToken,
//   extractUser,
//   hasValidCustomerSession,
//   authRequest,
//   fetchDbCart,
//   saveDbCart,
//   getInitialsFromName,
// };











// import React, { useState, useEffect, useRef, useCallback } from 'react';
// import { useNavigate, useLocation, Outlet } from 'react-router-dom';
// import {
//   Home,
//   Utensils,
//   Grid,
//   Tag,
//   ShoppingBag,
//   Heart,
//   Clock,
//   User,
//   BookOpen,
//   HelpCircle,
//   Gift,
//   Search,
//   Bell,
//   X,
//   Minus,
//   Plus,
//   Trash2,
//   CreditCard,
//   ArrowRight,
//   CheckCircle2,
//   LayoutDashboard,
//   ChefHat,
//   Receipt,
//   Users,
//   Sun,
//   Moon,
//   UtensilsCrossed,
//   Settings as SettingsIcon,
//   Calendar,
//   UserCheck,
//   UserCog,
//   Boxes,
//   Truck,
//   BarChart3,
//   History,
//   Store,
//   DollarSign,
//   FileText,
//   AlertTriangle,
//   Menu as MenuIcon,
//   CheckSquare,
//   RotateCcw,
//   Printer,
//   LogOut,
//   ChevronDown,
//   Camera,
//   RefreshCw,
//   ArrowLeft,
//   MapPin,
//   ShieldCheck,
//   Upload,
//   Package,
//   Eye,
//   EyeOff,
//   Lock,
//   Mail,
//   Phone,
//   Banknote,
//   Wallet,
// } from 'lucide-react';
// import { useCart } from '../../context/CartContext';
// import { useAuth } from '../../context/AuthContext';
// import { useTheme } from '../../context/ThemeContext';
// import ThemeLayout from './ThemeLayout';

// // ==========================================
// // 1. PORTAL CONFIG (roles + paths match App.jsx)
// // ==========================================
// const PORTALS = {
//   admin: {
//     roleName: 'Admin',
//     portalTitle: 'Admin Portal',
//     subtitle: 'System Overview & Administration',
//     brandName: 'RestoAdmin',
//     brandIcon: UtensilsCrossed,
//     dashboardPath: '/admin/panel/dashboard',
//     profilePath: '/admin/panel/settings',
//     settingsPath: '/admin/panel/settings',
//     sections: [
//       {
//         title: null,
//         items: [
//           { label: 'Dashboard', icon: LayoutDashboard, path: '/admin/panel/dashboard' },
//         ],
//       },
//       {
//         title: 'MANAGEMENT',
//         items: [
//           { label: 'Users & Roles', icon: Users, path: '/admin/panel/users-and-roles' },
//           { label: 'Restaurants', icon: Store, path: '/admin/panel/restaurants' },
//           { label: 'Menu Management', icon: UtensilsCrossed, path: '/admin/panel/menu-management' },
//           { label: 'Table Management', icon: Grid, path: '/admin/panel/table-management' },
//           { label: 'Order Management', icon: Receipt, path: '/admin/panel/order-management' },
//           { label: 'Reservation Management', icon: Calendar, path: '/admin/panel/reservation-management' },
//           { label: 'Customer Management', icon: UserCheck, path: '/admin/panel/customer-management' },
//           { label: 'Employee Management', icon: UserCog, path: '/admin/panel/employee-management' },
//           { label: 'Inventory Management', icon: Boxes, path: '/admin/panel/inventory-management' },
//           { label: 'Supplier Management', icon: Truck, path: '/admin/panel/supplier-management' },
//           { label: 'Delivery Management', icon: Truck, path: '/admin/panel/delivery-management' },
//           { label: 'Payment Management', icon: DollarSign, path: '/admin/panel/payment-management' },
//         ],
//       },
//       {
//         title: 'ANALYTICS & REPORTS',
//         items: [
//           { label: 'Reports & Analytics', icon: BarChart3, path: '/admin/panel/reports-and-analytics' },
//           { label: 'Logs & Activity', icon: History, path: '/admin/panel/logs-and-activity' },
//         ],
//       },
//       {
//         title: 'OTHER',
//         items: [
//           { label: 'Settings', icon: SettingsIcon, path: '/admin/panel/settings' },
//         ],
//       },
//     ],
//   },

//   cashier: {
//     roleName: 'Cashier',
//     portalTitle: 'Cashier Portal',
//     subtitle: 'POS Billing & Transactions',
//     brandName: 'RestoCashier',
//     brandIcon: DollarSign,
//     dashboardPath: '/cashier/dashboard',
//     profilePath: '/cashier/settings',
//     settingsPath: '/cashier/settings',
//     sections: [
//       {
//         title: null,
//         items: [
//           { label: 'Dashboard', icon: LayoutDashboard, path: '/cashier/dashboard' },
//         ],
//       },
//       {
//         title: 'BILLING & ORDERS',
//         items: [
//           { label: 'New Bill', icon: Plus, path: '/cashier/new-bill' },
//           { label: 'Active Bills', icon: FileText, path: '/cashier/active-bills' },
//           { label: 'Hold Bills', icon: Clock, path: '/cashier/hold-bills' },
//           { label: 'Order History', icon: History, path: '/cashier/order-history' },
//         ],
//       },
//       {
//         title: 'PAYMENTS',
//         items: [
//           { label: 'Payment History', icon: CreditCard, path: '/cashier/payment-history' },
//           { label: 'Refunds', icon: RotateCcw, path: '/cashier/refunds' },
//           { label: 'Receipts', icon: Printer, path: '/cashier/receipts' },
//         ],
//       },
//       {
//         title: 'REPORTS',
//         items: [
//           { label: 'Sales Summary', icon: BarChart3, path: '/cashier/sales-summary' },
//           { label: 'Daily Cash Report', icon: FileText, path: '/cashier/daily-cash-report' },
//         ],
//       },
//       {
//         title: 'OTHER',
//         items: [
//           { label: 'Customers', icon: Users, path: '/cashier/customers' },
//           { label: 'Settings', icon: SettingsIcon, path: '/cashier/settings' },
//         ],
//       },
//     ],
//   },

//   kitchen: {
//     roleName: 'Kitchen',
//     portalTitle: 'Kitchen Portal',
//     subtitle: 'Live Kitchen Order Management',
//     brandName: 'RestoKitchen',
//     brandIcon: ChefHat,
//     dashboardPath: '/kitchen/dashboard',
//     profilePath: '/kitchen/settings',
//     settingsPath: '/kitchen/settings',
//     sections: [
//       {
//         title: null,
//         items: [
//           { label: 'Dashboard', icon: LayoutDashboard, path: '/kitchen/dashboard' },
//         ],
//       },
//       {
//         title: 'KITCHEN OPERATIONS',
//         items: [
//           { label: 'Incoming Orders', icon: Calendar, path: '/kitchen/incoming-orders' },
//           { label: 'In Progress', icon: Utensils, path: '/kitchen/in-progress' },
//           { label: 'Ready to Serve', icon: CheckCircle2, path: '/kitchen/ready-to-serve' },
//           { label: 'Completed Orders', icon: CheckSquare, path: '/kitchen/completed-orders' },
//         ],
//       },
//       {
//         title: 'INVENTORY',
//         items: [
//           { label: 'Ingredients', icon: Boxes, path: '/kitchen/ingredients' },
//           { label: 'Stock Alerts', icon: AlertTriangle, path: '/kitchen/stock-alerts' },
//         ],
//       },
//       {
//         title: 'REPORTS',
//         items: [
//           { label: 'Kitchen Reports', icon: FileText, path: '/kitchen/reports' },
//           { label: 'Performance', icon: BarChart3, path: '/kitchen/performance' },
//         ],
//       },
//       {
//         title: 'OTHER',
//         items: [
//           { label: 'Settings', icon: SettingsIcon, path: '/kitchen/settings' },
//         ],
//       },
//     ],
//   },

//   manager: {
//     roleName: 'Manager',
//     portalTitle: 'Manager Portal',
//     subtitle: 'Operations & Staff Planning',
//     brandName: 'RestoManager',
//     brandIcon: UserCheck,
//     dashboardPath: '/manager/dashboard',
//     profilePath: '/manager/settings',
//     settingsPath: '/manager/settings',
//     sections: [
//       {
//         title: null,
//         items: [
//           { label: 'Dashboard', icon: LayoutDashboard, path: '/manager/dashboard' },
//         ],
//       },
//       {
//         title: 'OPERATIONS',
//         items: [
//           { label: 'Orders', icon: Receipt, path: '/manager/orders' },
//           { label: 'Table Management', icon: Grid, path: '/manager/table-management' },
//           { label: 'Inventory Management', icon: Boxes, path: '/manager/inventory-management' },
//           { label: 'Reservations', icon: Calendar, path: '/manager/reservations' },
//           { label: 'Menu Management', icon: UtensilsCrossed, path: '/manager/menu-management' },
//           { label: 'Employees', icon: UserCog, path: '/manager/employees' },
//           { label: 'Customers', icon: UserCheck, path: '/manager/customers' },
//           { label: 'Suppliers', icon: Truck, path: '/manager/suppliers' },
//         ],
//       },
//       {
//         title: 'REPORTS',
//         items: [
//           { label: 'Reports', icon: FileText, path: '/manager/reports' },
//           { label: 'Sales & Revenue', icon: DollarSign, path: '/manager/sales-and-revenue' },
//           { label: 'Refunds', icon: RotateCcw, path: '/manager/refunds' },
//           { label: 'Analytics', icon: BarChart3, path: '/manager/analytics' },
//           { label: 'Activity Log', icon: History, path: '/manager/activity-log' },
//         ],
//       },
//       {
//         title: 'OTHER',
//         items: [
//           { label: 'Settings', icon: SettingsIcon, path: '/manager/settings' },
//         ],
//       },
//     ],
//   },

//   waiter: {
//     roleName: 'Waiter',
//     portalTitle: 'Waiter Portal',
//     subtitle: 'Table Service & Ordering',
//     brandName: 'RestoWaiter',
//     brandIcon: Utensils,
//     dashboardPath: '/waiter/dashboard',
//     profilePath: '/waiter/profile',
//     settingsPath: '/waiter/settings',
//     sections: [
//       {
//         title: null,
//         items: [
//           { label: 'Dashboard', icon: LayoutDashboard, path: '/waiter/dashboard' },
//         ],
//       },
//       {
//         title: 'ORDER MANAGEMENT',
//         items: [
//           { label: 'My Tables', icon: Grid, path: '/waiter/my-tables' },
//           { label: 'New Order', icon: Plus, path: '/waiter/new-order' },
//           { label: 'Orders', icon: Receipt, path: '/waiter/orders' },
//           { label: 'Order History', icon: History, path: '/waiter/order-history' },
//         ],
//       },
//       {
//         title: 'TABLE MANAGEMENT',
//         items: [
//           { label: 'Tables', icon: Grid, path: '/waiter/tables' },
//           { label: 'Reservations', icon: Calendar, path: '/waiter/reservations' },
//         ],
//       },
//       {
//         title: 'CUSTOMER',
//         items: [
//           { label: 'Customers', icon: Users, path: '/waiter/customers' },
//           { label: 'Customer Requests', icon: Bell, path: '/waiter/customer-requests' },
//         ],
//       },
//       {
//         title: 'OTHER',
//         items: [
//           { label: 'Notifications', icon: Bell, path: '/waiter/notifications' },
//           { label: 'My Profile', icon: User, path: '/waiter/profile' },
//           { label: 'Settings', icon: SettingsIcon, path: '/waiter/settings' },
//         ],
//       },
//     ],
//   },
// };

// const CUSTOMER_NAV = [
//   { label: 'Home', icon: Home, path: '/customer' },
//   { label: 'Browse Menu', icon: Utensils, path: '/customer/menu' },
//   { label: 'Categories', icon: Grid, path: '/customer/categories' },
//   { label: 'Offers & Deals', icon: Tag, path: '/customer/offers' },
//   { label: 'My Orders', icon: ShoppingBag, path: '/customer/orders' },
//   { label: 'Favorites', icon: Heart, path: '/customer/favorites' },
//   { label: 'Track Order', icon: Clock, path: '/customer/track' },
//   { label: 'Profile', icon: User, path: '/customer/profile' },
//   { label: 'Address Book', icon: BookOpen, path: '/customer/address' },
//   { label: 'Help & Support', icon: HelpCircle, path: '/customer/help' },
// ];

// const FLOW_STEPS = [
//   { num: 1, label: 'Cart', path: '/customer/cart' },
//   { num: 2, label: 'Account', path: '/customer/auth' },
//   { num: 3, label: 'Checkout', path: '/customer/checkout' },
//   { num: 4, label: 'Payment', path: '/customer/payment' },
//   { num: 5, label: 'Confirmed', path: '/customer/order-confirmation' },
//   { num: 6, label: 'My Orders', path: '/customer/orders' },
// ];

// const isPathActive = (current, itemPath) =>
//   current === itemPath || (itemPath !== '/customer' && current.startsWith(itemPath + '/'));

// // ==========================================
// // SHARED AUTH, CART, ORDER & PAYMENT HELPERS
// // ==========================================
// const RAW_API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
// const API_BASE = RAW_API.endsWith('/api') ? RAW_API : `${RAW_API.replace(/\/+$/, '')}/api`;
// const API_ORIGIN = API_BASE.replace(/\/api\/?$/, '');
// const RESUME_KEY = 'resto_resume_checkout';
// const PAYMENT_DRAFT_KEY = 'resto_payment_draft';
// const LAST_ORDER_KEY = 'resto_last_confirmed_order';
// const ORDERS_CACHE_KEY = 'resto_my_orders_cache';
// const ROLE_PROFILES_KEY = 'resto_role_profiles';
// const PROFILE_UPDATED_EVENT = 'resto:profile-updated';
// const NOTIFICATIONS_UPDATED_EVENT = 'resto:notifications-updated';
// const ORDERS_UPDATED_EVENT = 'resto:orders-updated';

// const BANK_ACCOUNTS = [
//   {
//     id: 'cbe_bank',
//     label: 'Commercial Bank of Ethiopia (CBE)',
//     accountName: 'RestoAdmin Hospitality PLC',
//     accountNumber: '1000482910472',
//     branch: 'Bole Medhanialem Branch',
//   },
//   {
//     id: 'awash_bank',
//     label: 'Awash Bank',
//     accountName: 'RestoAdmin Hospitality PLC',
//     accountNumber: '01308192044500',
//     branch: 'Addis Ababa Main',
//   },
// ];

// function getInitialsFromName(rawName, fallbackRole = 'customer') {
//   const cleaned = String(rawName || '').trim();
//   if (cleaned) {
//     const parts = cleaned.split(/\s+/).filter(Boolean);
//     if (parts.length >= 2) {
//       const firstInitial = parts[0][0] || '';
//       const lastInitial = parts[parts.length - 1][0] || '';
//       return `${firstInitial}${lastInitial}`.toUpperCase();
//     }
//     if (parts[0].length >= 2) {
//       return parts[0].slice(0, 2).toUpperCase();
//     }
//     return parts[0][0].toUpperCase();
//   }
//   return fallbackRole === 'customer' ? 'CU' : String(fallbackRole || 'U').slice(0, 2).toUpperCase();
// }

// function validatePaymentReference(method, rawRef) {
//   const cleaned = String(rawRef || '').trim().toUpperCase().replace(/\s+/g, '');
//   if (method === 'telebirr') {
//     if (!/^[A-Z0-9]{10}$/.test(cleaned)) {
//       return {
//         ok: false,
//         cleaned,
//         message: 'Telebirr reference must be 10 alphanumeric characters (e.g. CG84K2M91P).',
//       };
//     }
//     return { ok: true, cleaned };
//   }
//   if (method === 'cbe_birr') {
//     if (!/^FT[A-Z0-9]{10,12}$/.test(cleaned)) {
//       return {
//         ok: false,
//         cleaned,
//         message: 'CBE Birr reference must start with FT followed by 10–12 characters (e.g. FT2633689104).',
//       };
//     }
//     return { ok: true, cleaned };
//   }
//   if (method === 'bank_transfer') {
//     if (!/^[A-Z0-9]{8,16}$/.test(cleaned)) {
//       return {
//         ok: false,
//         cleaned,
//         message: 'Bank transfer reference must be 8–16 alphanumeric characters (e.g. FT2633690142).',
//       };
//     }
//     return { ok: true, cleaned };
//   }
//   return { ok: true, cleaned };
// }

// function resolveMediaUrl(url) {
//   if (!url || typeof url !== 'string') return '';
//   const trimmed = url.trim();
//   if (!trimmed) return '';
//   if (
//     trimmed.startsWith('http://') ||
//     trimmed.startsWith('https://') ||
//     trimmed.startsWith('data:') ||
//     trimmed.startsWith('blob:')
//   ) {
//     return trimmed;
//   }
//   const cleanPath = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
//   return `${API_ORIGIN}${cleanPath}`;
// }

// function readResume() {
//   try {
//     return JSON.parse(sessionStorage.getItem(RESUME_KEY) || 'null');
//   } catch {
//     return null;
//   }
// }

// function writeResume(data) {
//   try {
//     sessionStorage.setItem(RESUME_KEY, JSON.stringify(data));
//   } catch {
//     // ignore storage errors
//   }
// }

// function clearResume() {
//   try {
//     sessionStorage.removeItem(RESUME_KEY);
//   } catch {
//     // ignore storage errors
//   }
// }

// function writePaymentDraft(data) {
//   try {
//     sessionStorage.setItem(PAYMENT_DRAFT_KEY, JSON.stringify(data));
//   } catch {
//     // ignore storage errors
//   }
// }

// function readPaymentDraft() {
//   try {
//     return JSON.parse(sessionStorage.getItem(PAYMENT_DRAFT_KEY) || 'null');
//   } catch {
//     return null;
//   }
// }

// function clearPaymentDraft() {
//   try {
//     sessionStorage.removeItem(PAYMENT_DRAFT_KEY);
//   } catch {
//     // ignore storage errors
//   }
// }

// function readCachedOrders() {
//   try {
//     const parsed = JSON.parse(localStorage.getItem(ORDERS_CACHE_KEY) || '[]');
//     return Array.isArray(parsed) ? parsed : [];
//   } catch {
//     return [];
//   }
// }

// function writeCachedOrders(list) {
//   try {
//     localStorage.setItem(ORDERS_CACHE_KEY, JSON.stringify(list.slice(0, 40)));
//   } catch {
//     // ignore storage errors
//   }
// }

// function saveLastConfirmedOrder(order) {
//   try {
//     sessionStorage.setItem(LAST_ORDER_KEY, JSON.stringify(order));
//   } catch {
//     // ignore storage errors
//   }
// }

// function readLastConfirmedOrder() {
//   try {
//     return JSON.parse(sessionStorage.getItem(LAST_ORDER_KEY) || 'null');
//   } catch {
//     return null;
//   }
// }

// function getAuthToken() {
//   return (
//     localStorage.getItem('token') ||
//     localStorage.getItem('accessToken') ||
//     localStorage.getItem('authToken') ||
//     sessionStorage.getItem('token') ||
//     sessionStorage.getItem('accessToken') ||
//     ''
//   );
// }

// function getStoredUser() {
//   try {
//     return JSON.parse(
//       localStorage.getItem('user') || sessionStorage.getItem('user') || 'null'
//     );
//   } catch {
//     return null;
//   }
// }

// function readRoleProfilesMap() {
//   try {
//     const parsed = JSON.parse(localStorage.getItem(ROLE_PROFILES_KEY) || '{}');
//     return parsed && typeof parsed === 'object' ? parsed : {};
//   } catch {
//     return {};
//   }
// }

// function saveRoleProfile(roleKey, userObj) {
//   if (!roleKey || !userObj || typeof userObj !== 'object') return;
//   const normalizedRole = String(roleKey).toLowerCase();
//   try {
//     const map = readRoleProfilesMap();
//     map[normalizedRole] = {
//       ...(map[normalizedRole] || {}),
//       ...userObj,
//       role: normalizedRole,
//     };
//     localStorage.setItem(ROLE_PROFILES_KEY, JSON.stringify(map));
//   } catch {
//     // ignore storage errors
//   }
// }

// function getRoleProfile(roleKey) {
//   if (!roleKey) return null;
//   const normalizedRole = String(roleKey).toLowerCase();
//   const map = readRoleProfilesMap();
//   return map[normalizedRole] || null;
// }

// function persistStoredUser(nextUser) {
//   if (!nextUser || typeof nextUser !== 'object') return;
//   const roleKey = String(nextUser.role || 'customer').toLowerCase();
//   saveRoleProfile(roleKey, nextUser);
//   try {
//     if (localStorage.getItem('user') !== null) {
//       localStorage.setItem('user', JSON.stringify(nextUser));
//     } else if (sessionStorage.getItem('user') !== null) {
//       sessionStorage.setItem('user', JSON.stringify(nextUser));
//     } else {
//       localStorage.setItem('user', JSON.stringify(nextUser));
//     }
//   } catch {
//     // ignore storage errors
//   }
// }

// function emitProfileUpdated(userObj) {
//   if (!userObj) return;
//   persistStoredUser(userObj);
//   window.dispatchEvent(new CustomEvent(PROFILE_UPDATED_EVENT, { detail: userObj }));
// }

// function buildAuthHeaders(token, isMultipart = false) {
//   const headers = {};
//   if (!isMultipart) headers['Content-Type'] = 'application/json';
//   if (token) headers.Authorization = `Bearer ${token}`;
//   return headers;
// }

// function extractToken(payload) {
//   if (!payload || typeof payload !== 'object') return '';
//   return (
//     payload.token ||
//     payload.accessToken ||
//     payload.jwt ||
//     payload.data?.token ||
//     payload.data?.accessToken ||
//     payload.data?.jwt ||
//     payload.data?.tokens?.accessToken ||
//     payload.tokens?.accessToken ||
//     ''
//   );
// }

// function extractUser(payload, fallback = {}) {
//   const rawUser =
//     payload?.user ||
//     payload?.customer ||
//     payload?.data?.user ||
//     payload?.data?.customer ||
//     payload?.data ||
//     (payload?.email || payload?.id || payload?._id ? payload : null);

//   if (rawUser && typeof rawUser === 'object' && !Array.isArray(rawUser)) {
//     const mergedName =
//       rawUser.name ||
//       rawUser.full_name ||
//       rawUser.fullName ||
//       [rawUser.first_name || rawUser.firstName, rawUser.last_name || rawUser.lastName]
//         .filter(Boolean)
//         .join(' ') ||
//       fallback.name ||
//       '';
//     const mergedAvatar = resolveMediaUrl(
//       rawUser.avatar ||
//         rawUser.avatar_url ||
//         rawUser.photo_url ||
//         rawUser.profile_image ||
//         rawUser.profileImage ||
//         rawUser.image ||
//         fallback.avatar ||
//         fallback.avatar_url ||
//         ''
//     );
//     return {
//       ...fallback,
//       ...rawUser,
//       name: mergedName,
//       avatar: mergedAvatar,
//       avatar_url: mergedAvatar,
//       role: String(rawUser.role || fallback.role || 'customer').toLowerCase(),
//     };
//   }
//   const fallbackAvatar = resolveMediaUrl(
//     fallback.avatar || fallback.avatar_url || fallback.photo_url || fallback.image || ''
//   );
//   return {
//     ...fallback,
//     avatar: fallbackAvatar,
//     avatar_url: fallbackAvatar,
//     role: String(fallback.role || 'customer').toLowerCase(),
//   };
// }

// function matchesRole(userObj, targetRole) {
//   if (!userObj) return false;
//   const uRole = String(userObj.role || '').toLowerCase();
//   if (!uRole) return false;
//   if (targetRole === 'customer') {
//     return ['customer', 'user', 'client'].includes(uRole);
//   }
//   return uRole === targetRole;
// }

// function resolveUserForRole(targetRole, authUser) {
//   const normalizedTarget = String(targetRole || 'customer').toLowerCase();
//   const stored = getStoredUser();
//   const savedForRole = getRoleProfile(normalizedTarget);

//   if (matchesRole(authUser, normalizedTarget)) {
//     return { ...(savedForRole || {}), ...authUser, role: normalizedTarget };
//   }
//   if (matchesRole(stored, normalizedTarget)) {
//     return { ...(savedForRole || {}), ...stored, role: normalizedTarget };
//   }
//   if (savedForRole) {
//     return { ...savedForRole, role: normalizedTarget };
//   }
//   if (normalizedTarget === 'customer') {
//     return {
//       name: 'Customer Account',
//       email: 'customer@resto.com',
//       role: 'customer',
//     };
//   }
//   return {
//     name: PORTALS[normalizedTarget]?.roleName || 'User',
//     email: `${normalizedTarget}@resto.com`,
//     role: normalizedTarget,
//   };
// }

// function normalizeCartItem(item, index = 0) {
//   const rawId =
//     item.menu_item_id ?? item.menuItemId ?? item.id ?? item._id ?? `item-${index}`;
//   const qty = Math.max(1, Number(item.qty ?? item.quantity ?? 1));
//   const price = Number(item.price ?? item.unit_price ?? 0);
//   return {
//     ...item,
//     id: rawId,
//     menu_item_id: item.menu_item_id ?? item.menuItemId ?? rawId,
//     name: item.name || item.title || 'Dish',
//     price,
//     qty,
//     image: resolveMediaUrl(item.image || item.image_url) || '/assets/food-placeholders/food-burger.png',
//   };
// }

// function formatEtb(amount) {
//   const num = Number(amount || 0);
//   const formatted = Number.isInteger(num)
//     ? num.toLocaleString('en-US')
//     : num.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
//   return `ETB ${formatted}`;
// }

// function hasValidCustomerSession(contextUser) {
//   const token = getAuthToken();
//   if (!token) return false;
//   const activeUser = contextUser || getStoredUser();
//   if (
//     activeUser?.role &&
//     !['customer', 'user', 'client'].includes(String(activeUser.role).toLowerCase())
//   ) {
//     return false;
//   }
//   return true;
// }

// async function authRequest(path, body) {
//   let res;
//   try {
//     res = await fetch(`${API_BASE}${path}`, {
//       method: 'POST',
//       headers: { 'Content-Type': 'application/json' },
//       body: JSON.stringify(body),
//     });
//   } catch {
//     throw new Error('Cannot reach the server. Is the backend running?');
//   }
//   const json = await res.json().catch(() => ({}));
//   if (!res.ok) {
//     const err = new Error(
//       res.status === 409
//         ? json.message || 'An account with this email or phone already exists. Please log in.'
//         : json.message || json.error || `Request failed (${res.status})`
//     );
//     err.status = res.status;
//     throw err;
//   }
//   return json;
// }

// async function fetchDbCart(token) {
//   if (!token) return null;
//   const res = await fetch(`${API_BASE}/cart`, {
//     headers: buildAuthHeaders(token),
//   });
//   if (res.status === 404 || res.status === 401) return null;
//   if (!res.ok) return null;
//   const json = await res.json().catch(() => ({}));
//   const raw =
//     json?.data?.items ||
//     json?.items ||
//     json?.cart ||
//     (Array.isArray(json?.data) ? json.data : []);
//   if (!Array.isArray(raw)) return [];
//   return raw.map(normalizeCartItem);
// }

// async function saveDbCart(token, items) {
//   if (!token) return false;
//   const res = await fetch(`${API_BASE}/cart`, {
//     method: 'PUT',
//     headers: buildAuthHeaders(token),
//     body: JSON.stringify({
//       items: items.map((item, idx) => {
//         const norm = normalizeCartItem(item, idx);
//         return {
//           menu_item_id: norm.menu_item_id,
//           name: norm.name,
//           price: norm.price,
//           qty: norm.qty,
//           image: norm.image,
//         };
//       }),
//     }),
//   });
//   return res.ok;
// }

// // ==========================================
// // ==========================================
// // ORDERING WORKFLOW DB HELPERS
// // ==========================================
// const ORDER_SESSION_TIMEOUT_MS = 30 * 60 * 1000;
// const ORDER_ACTIVITY_KEY = 'resto_last_activity_at';

// function getActiveSessionToken(explicitToken) {
//   const token =
//     explicitToken ||
//     localStorage.getItem('token') ||
//     sessionStorage.getItem('token') ||
//     '';
//   if (!token) return '';

//   const rawLast =
//     localStorage.getItem(ORDER_ACTIVITY_KEY) ||
//     sessionStorage.getItem(ORDER_ACTIVITY_KEY);
//   const lastActivity = rawLast ? Number(rawLast) : 0;

//   // Treat missing or >30-minute-old activity timestamp as expired
//   if (!Number.isFinite(lastActivity) || lastActivity <= 0) {
//     return '';
//   }
//   if (Date.now() - lastActivity >= ORDER_SESSION_TIMEOUT_MS) {
//     ['token', 'user', ORDER_ACTIVITY_KEY].forEach((k) => {
//       localStorage.removeItem(k);
//       sessionStorage.removeItem(k);
//     });
//     window.dispatchEvent(new CustomEvent('resto:session-expired'));
//     return '';
//   }

//   return token;
// }

// function touchOrderSessionActivity() {
//   const now = String(Date.now());
//   if (localStorage.getItem('token') || localStorage.getItem('user')) {
//     localStorage.setItem(ORDER_ACTIVITY_KEY, now);
//   }
//   if (sessionStorage.getItem('token') || sessionStorage.getItem('user')) {
//     sessionStorage.setItem(ORDER_ACTIVITY_KEY, now);
//   }
// }

// function formatRelativeTime(raw) {
//   if (!raw) return 'Just now';
//   if (typeof raw === 'string' && raw.endsWith('ago')) return raw;
//   const d = new Date(raw);
//   if (Number.isNaN(d.getTime())) return String(raw);
//   const diffSec = Math.max(0, Math.floor((Date.now() - d.getTime()) / 1000));
//   if (diffSec < 60) return 'Just now';
//   if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
//   if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
//   return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
// }

// function normalizeOrderRecord(raw, index = 0) {
//   const id = raw.id ?? raw.order_id ?? raw.orderId ?? raw._id ?? `ORD-${1000 + index}`;
//   const rawItems =
//     raw.items ||
//     raw.order_items ||
//     raw.orderItems ||
//     raw.products ||
//     [];
//   const items = Array.isArray(rawItems)
//     ? rawItems.map((it, i) => ({
//         id: it.id ?? it.menu_item_id ?? `${id}-item-${i}`,
//         name: it.name || it.title || it.item_name || 'Dish',
//         qty: Math.max(1, Number(it.qty ?? it.quantity ?? 1)),
//         price: Number(it.price ?? it.unit_price ?? 0),
//         image:
//           resolveMediaUrl(it.image || it.image_url || it.thumbnail || it.photo) ||
//           '/assets/food-placeholders/food-burger.png',
//       }))
//     : [];

//   return {
//     id,
//     orderNumber: raw.order_number || raw.orderNumber || String(id),
//     status: String(raw.status || raw.order_status || 'Processing').trim(),
//     paymentMethod: raw.payment_method || raw.paymentMethod || 'telebirr',
//     paymentStatus: raw.payment_status || raw.paymentStatus || 'Verified',
//     paymentReference: raw.payment_reference || raw.paymentReference || '',
//     address: raw.delivery_address || raw.address || 'Bole Medhanialem, Addis Ababa',
//     total: Number(raw.total ?? raw.total_amount ?? raw.amount ?? 0),
//     createdAt: formatRelativeTime(raw.created_at || raw.createdAt || raw.date || new Date().toISOString()),
//     items,
//   };
// }

// async function fetchDbOrders(token, user) {
//   const activeToken = getActiveSessionToken(token);
//   if (!activeToken) return [];

//   const params = new URLSearchParams();
//   const uid = user?.id ?? user?.userId ?? user?._id;
//   if (uid != null) params.set('userId', String(uid));
//   const query = params.toString() ? `?${params.toString()}` : '';

//   try {
//     const res = await fetch(`${API_BASE}/orders${query}`, {
//       credentials: 'include',
//       headers: buildAuthHeaders(activeToken),
//     });
//     if (!res.ok) return [];
//     const json = await res.json().catch(() => ({}));
//     const list = Array.isArray(json)
//       ? json
//       : Array.isArray(json?.data)
//       ? json.data
//       : Array.isArray(json?.orders)
//       ? json.orders
//       : Array.isArray(json?.data?.orders)
//       ? json.data.orders
//       : [];
//     touchOrderSessionActivity();
//     return list.map(normalizeOrderRecord);
//   } catch {
//     return [];
//   }
// }

// async function verifyAndCreateOrderInDb(token, payload) {
//   const activeToken = getActiveSessionToken(token);
//   if (!activeToken) {
//     throw new Error('Authentication required or 30-minute session expired. Please sign in again.');
//   }

//   const {
//     items,
//     subtotal,
//     deliveryFee,
//     total,
//     address,
//     paymentMethod,
//     bankAccount,
//     transactionRef,
//     payerPhone,
//     receiptFile,
//   } = payload;

//   let verifiedRef = String(transactionRef || '').trim().toUpperCase().replace(/\s+/g, '');

//   if (paymentMethod === 'telebirr' || paymentMethod === 'cbe_birr') {
//     const check = validatePaymentReference(paymentMethod, verifiedRef);
//     if (!check.ok) {
//       throw new Error(check.message);
//     }
//     verifiedRef = check.cleaned;
//   } else if (paymentMethod === 'bank_transfer') {
//     if (!receiptFile && !verifiedRef) {
//       throw new Error('Please upload a bank transfer receipt or enter a valid reference number.');
//     }
//     if (verifiedRef) {
//       const check = validatePaymentReference('bank_transfer', verifiedRef);
//       if (!check.ok) {
//         throw new Error(check.message);
//       }
//       verifiedRef = check.cleaned;
//     } else {
//       verifiedRef = `RCP-${Date.now().toString().slice(-8)}`;
//     }
//   } else if (paymentMethod === 'cash') {
//     verifiedRef = `CASH-${Date.now().toString().slice(-8)}`;
//   }

//   // Only call /payments/verify if a receipt or explicit reference needs pre-verification
//   if (paymentMethod !== 'cash' && (receiptFile || verifiedRef)) {
//     try {
//       const res = await fetch(`${API_BASE}/payments/verify`, {
//         method: 'POST',
//         credentials: 'include',
//         headers: buildAuthHeaders(activeToken, false),
//         body: JSON.stringify({
//           method: paymentMethod,
//           amount: total,
//           reference: verifiedRef,
//           phone: payerPhone,
//           bank: bankAccount?.id,
//           hasReceipt: Boolean(receiptFile),
//         }),
//       });
//       if (res.status !== 404 && res.status !== 405) {
//         const json = await res.json().catch(() => ({}));
//         if (!res.ok) {
//           throw new Error(json.message || json.error || 'Payment verification failed.');
//         }
//         if (json.verified === false) {
//           throw new Error(json.message || 'Payment reference could not be verified.');
//         }
//         verifiedRef = json.reference || json.transactionId || verifiedRef;
//       }
//     } catch (err) {
//       if (err?.message && !err.message.includes('Failed to fetch')) {
//         throw err;
//       }
//     }
//   }

//   const orderBody = {
//     items: items.map((it) => ({
//       menu_item_id: it.menu_item_id ?? it.id,
//       name: it.name,
//       qty: it.qty,
//       quantity: it.qty,
//       price: it.price,
//       image: it.image,
//     })),
//     subtotal,
//     delivery_fee: deliveryFee,
//     total,
//     delivery_address: address,
//     payment_method: paymentMethod,
//     payment_reference: verifiedRef,
//     payment_status: paymentMethod === 'cash' ? 'Pay on Delivery' : 'Verified',
//     bank_account: bankAccount || null,
//   };

//   let res;
//   if (receiptFile) {
//     const formData = new FormData();
//     formData.append('receipt', receiptFile);
//     formData.append('payload', JSON.stringify(orderBody));
//     Object.entries(orderBody).forEach(([k, v]) => {
//       formData.append(k, typeof v === 'object' && v !== null ? JSON.stringify(v) : String(v));
//     });
//     res = await fetch(`${API_BASE}/orders`, {
//       method: 'POST',
//       credentials: 'include',
//       headers: buildAuthHeaders(activeToken, true),
//       body: formData,
//     });
//   } else {
//     res = await fetch(`${API_BASE}/orders`, {
//       method: 'POST',
//       credentials: 'include',
//       headers: buildAuthHeaders(activeToken, false),
//       body: JSON.stringify(orderBody),
//     });
//   }

//   const json = await res.json().catch(() => ({}));
//   if (!res.ok) {
//     throw new Error(json.message || json.error || 'Could not place order.');
//   }

//   touchOrderSessionActivity();
//   const createdRaw = json?.order || json?.data?.order || json?.data || json;
//   const normalized = normalizeOrderRecord(
//     {
//       ...orderBody,
//       ...createdRaw,
//       items: createdRaw?.items || orderBody.items,
//       total: createdRaw?.total ?? total,
//     },
//     0
//   );
//   writeCachedOrders([normalized, ...readCachedOrders().filter((o) => o.id !== normalized.id)]);
//   saveLastConfirmedOrder(normalized);
//   return normalized;
// }

// // ==========================================
// // DATABASE PROFILE, SETTINGS & NOTIFICATION HELPERS
// // ==========================================
// function normalizeNotification(item, index = 0) {
//   const id = item.id ?? item._id ?? item.notification_id ?? `notif-${index}`;
//   const isRead = Boolean(
//     item.read ?? item.is_read ?? item.isRead ?? (item.read_at ? true : false)
//   );
//   return {
//     id,
//     title: item.title || item.subject || item.type || 'Notification',
//     text: item.text || item.message || item.body || item.description || '',
//     time: formatRelativeTime(item.time || item.created_at || item.createdAt),
//     path: item.path || item.link || item.url || item.action_url || null,
//     read: isRead,
//   };
// }

// async function fetchDbNotifications(token, role, user) {
//   const activeToken = getActiveSessionToken(token);
//   if (!activeToken) return [];

//   const params = new URLSearchParams();
//   if (role) params.set('role', String(role).toLowerCase());
//   const uid = user?.id ?? user?.userId ?? user?._id;
//   if (uid != null) params.set('userId', String(uid));
//   const query = params.toString() ? `?${params.toString()}` : '';

//   try {
//     const res = await fetch(`${API_BASE}/notifications${query}`, {
//       credentials: 'include',
//       headers: buildAuthHeaders(activeToken),
//     });
//     if (!res.ok) return [];
//     const json = await res.json().catch(() => ({}));
//     const list = Array.isArray(json)
//       ? json
//       : Array.isArray(json?.data)
//       ? json.data
//       : Array.isArray(json?.notifications)
//       ? json.notifications
//       : Array.isArray(json?.data?.notifications)
//       ? json.data.notifications
//       : [];
//     return list.map(normalizeNotification);
//   } catch {
//     return [];
//   }
// }

// async function persistNotificationRead(token, id) {
//   const activeToken = getActiveSessionToken(token);
//   if (!activeToken || !id || String(id).startsWith('notif-')) return;
//   try {
//     await fetch(`${API_BASE}/notifications/${id}/read`, {
//       method: 'PATCH',
//       credentials: 'include',
//       headers: buildAuthHeaders(activeToken),
//     });
//   } catch {
//     // ignore network error
//   }
// }

// async function persistAllNotificationsRead(token, role, user) {
//   const activeToken = getActiveSessionToken(token);
//   if (!activeToken) return;
//   const body = {
//     role: role ? String(role).toLowerCase() : undefined,
//     userId: user?.id ?? user?.userId ?? user?._id,
//   };
//   try {
//     await fetch(`${API_BASE}/notifications/read-all`, {
//       method: 'PATCH',
//       credentials: 'include',
//       headers: buildAuthHeaders(activeToken),
//       body: JSON.stringify(body),
//     });
//   } catch {
//     // ignore network error
//   }
// }

// async function persistNotificationDelete(token, id) {
//   const activeToken = getActiveSessionToken(token);
//   if (!activeToken || !id || String(id).startsWith('notif-')) return;
//   try {
//     await fetch(`${API_BASE}/notifications/${id}`, {
//       method: 'DELETE',
//       credentials: 'include',
//       headers: buildAuthHeaders(activeToken),
//     });
//   } catch {
//     // ignore network error
//   }
// }

// async function fetchDbProfile(token, targetRole, fallbackUser) {
//   const activeToken = getActiveSessionToken(token);
//   if (!activeToken) return fallbackUser || null;

//   const params = targetRole
//     ? `?role=${encodeURIComponent(String(targetRole).toLowerCase())}`
//     : '';
//   try {
//     const res = await fetch(`${API_BASE}/auth/me${params}`, {
//       credentials: 'include',
//       headers: buildAuthHeaders(activeToken),
//     });
//     if (!res.ok) return fallbackUser || null;
//     const json = await res.json().catch(() => ({}));
//     const profile = extractUser(json, fallbackUser || {});
//     if (profile && (profile.id || profile.email || profile.name)) {
//       return profile;
//     }
//   } catch {
//     // ignore network error
//   }
//   return fallbackUser || null;
// }



// async function updateDbProfileSettings(token, updates, currentProfile) {
//   const endpoints = [
//     { path: '/users/me', method: 'PATCH' },
//     { path: '/users/me', method: 'PUT' },
//     { path: '/auth/me', method: 'PATCH' },
//     { path: '/auth/me', method: 'PUT' },
//     { path: '/users/settings', method: 'PUT' },
//     { path: '/users/settings', method: 'PATCH' },
//     { path: '/profile', method: 'PATCH' },
//     { path: '/profile', method: 'PUT' },
//   ];

//   for (const ep of endpoints) {
//     try {
//       const res = await fetch(`${API_BASE}${ep.path}`, {
//         method: ep.method,
//         credentials: 'include',
//         headers: buildAuthHeaders(token, false),
//         body: JSON.stringify(updates),
//       });
//       if (res.status === 404 || res.status === 405) continue;
//       const json = await res.json().catch(() => ({}));
//       if (!res.ok) {
//         if (res.status === 400 || res.status === 422) continue;
//         throw new Error(json.message || json.error || 'Failed to save settings');
//       }
//       return extractUser(json, {
//         ...(currentProfile || {}),
//         ...updates,
//         settings: {
//           ...(currentProfile?.settings || {}),
//           ...(updates?.settings || {}),
//         },
//       });
//     } catch (err) {
//       if (err?.message && !err.message.includes('Failed to fetch')) {
//         throw err;
//       }
//     }
//   }

//   return {
//     ...(currentProfile || {}),
//     ...updates,
//     settings: {
//       ...(currentProfile?.settings || {}),
//       ...(updates?.settings || {}),
//     },
//   };
// }

// async function uploadAvatarToDb(token, file, currentProfile) {
//   const formData = new FormData();
//   formData.append('avatar', file);
//   formData.append('image', file);

//   const multipartEndpoints = [
//     { path: '/users/me/avatar', method: 'POST' },
//     { path: '/users/me/avatar', method: 'PUT' },
//     { path: '/users/me/avatar', method: 'PATCH' },
//     { path: '/profile/avatar', method: 'POST' },
//     { path: '/profile/avatar', method: 'PUT' },
//     { path: '/users/me', method: 'PATCH' },
//     { path: '/users/me', method: 'PUT' },
//     { path: '/auth/me', method: 'PATCH' },
//   ];

//   for (const ep of multipartEndpoints) {
//     try {
//       const res = await fetch(`${API_BASE}${ep.path}`, {
//         method: ep.method,
//         credentials: 'include',
//         headers: buildAuthHeaders(token, true),
//         body: formData,
//       });
//       if (res.status === 404 || res.status === 405) continue;
//       const json = await res.json().catch(() => ({}));
//       if (!res.ok) {
//         if (res.status === 400 || res.status === 415) continue;
//         throw new Error(json.message || json.error || 'Failed to upload avatar');
//       }
//       const extracted = extractUser(json, currentProfile || {});
//       const uploadedUrl = resolveMediaUrl(
//         json?.avatar ||
//           json?.avatar_url ||
//           json?.url ||
//           json?.image ||
//           json?.data?.avatar ||
//           json?.data?.avatar_url ||
//           json?.data?.url ||
//           extracted?.avatar ||
//           extracted?.avatar_url ||
//           ''
//       );
//       return {
//         ...currentProfile,
//         ...extracted,
//         avatar: uploadedUrl || currentProfile?.avatar || '',
//         avatar_url: uploadedUrl || currentProfile?.avatar_url || '',
//       };
//     } catch (err) {
//       if (err?.message && !err.message.includes('Failed to fetch')) {
//         throw err;
//       }
//     }
//   }

//   const dataUrl = await new Promise((resolve, reject) => {
//     const reader = new FileReader();
//     reader.onload = () => resolve(String(reader.result || ''));
//     reader.onerror = () => reject(new Error('Failed to read image file'));
//     reader.readAsDataURL(file);
//   });

//   const jsonBodyEndpoints = [
//     { path: '/users/me/avatar', method: 'PUT' },
//     { path: '/users/me/avatar', method: 'PATCH' },
//     { path: '/users/me', method: 'PATCH' },
//     { path: '/users/me', method: 'PUT' },
//     { path: '/auth/me', method: 'PATCH' },
//   ];

//   for (const ep of jsonBodyEndpoints) {
//     try {
//       const res = await fetch(`${API_BASE}${ep.path}`, {
//         method: ep.method,
//         credentials: 'include',
//         headers: buildAuthHeaders(token, false),
//         body: JSON.stringify({ avatar: dataUrl, avatar_url: dataUrl, image: dataUrl }),
//       });
//       if (res.status === 404 || res.status === 405) continue;
//       const json = await res.json().catch(() => ({}));
//       if (!res.ok) continue;
//       const extracted = extractUser(json, currentProfile || {});
//       const savedUrl = resolveMediaUrl(
//         extracted?.avatar || extracted?.avatar_url || json?.avatar || json?.avatar_url || dataUrl
//       );
//       return {
//         ...currentProfile,
//         ...extracted,
//         avatar: savedUrl,
//         avatar_url: savedUrl,
//       };
//     } catch {
//       // try next
//     }
//   }

//   return {
//     ...currentProfile,
//     avatar: dataUrl,
//     avatar_url: dataUrl,
//   };
// }

// function useCurrentUserProfile(role) {
//   const auth = useAuth() || {};
//   const { user: authUser } = auth;
//   const targetRole = String(role || 'customer').toLowerCase();

//   const [profile, setProfile] = useState(() => {
//     const base = resolveUserForRole(targetRole, authUser);
//     return extractUser(base, { ...base, role: targetRole });
//   });

//   const syncUserState = useCallback(
//     (nextUser) => {
//       if (!nextUser) return;
//       const effectiveRole = String(nextUser.role || targetRole || 'customer').toLowerCase();
//       const normalized = extractUser(nextUser, {
//         ...(profile || {}),
//         ...nextUser,
//         role: effectiveRole,
//       });
//       if (effectiveRole === targetRole) {
//         setProfile(normalized);
//       }
//       emitProfileUpdated(normalized);
//       if (matchesRole(normalized, targetRole)) {
//         if (typeof auth?.setUser === 'function') auth.setUser(normalized);
//         if (typeof auth?.updateUser === 'function') auth.updateUser(normalized);
//       }
//     },
//     [auth, profile, targetRole]
//   );

//   const refreshProfile = useCallback(async () => {
//     const base = resolveUserForRole(targetRole, authUser);
//     if (base) {
//       setProfile((prev) => ({ ...(prev || {}), ...extractUser(base, base), role: targetRole }));
//     }
//     const token = getAuthToken();
//     const dbUser = await fetchDbProfile(token, targetRole, base);
//     if (dbUser && matchesRole(dbUser, targetRole)) {
//       const merged = extractUser(dbUser, {
//         ...(base || {}),
//         ...dbUser,
//         role: targetRole,
//       });
//       setProfile(merged);
//       saveRoleProfile(targetRole, merged);
//     }
//   }, [authUser, targetRole]);

//   useEffect(() => {
//     let active = true;
//     const base = resolveUserForRole(targetRole, authUser);
//     if (base) {
//       setProfile((prev) => ({ ...(prev || {}), ...extractUser(base, base), role: targetRole }));
//     }
//     const token = getAuthToken();
//     fetchDbProfile(token, targetRole, base).then((dbUser) => {
//       if (!active || !dbUser || !matchesRole(dbUser, targetRole)) return;
//       const merged = extractUser(dbUser, {
//         ...(base || {}),
//         ...dbUser,
//         role: targetRole,
//       });
//       setProfile(merged);
//       saveRoleProfile(targetRole, merged);
//     });

//     const handleExternalProfileUpdate = (e) => {
//       if (!active || !e?.detail || !matchesRole(e.detail, targetRole)) return;
//       setProfile((prev) => ({
//         ...(prev || {}),
//         ...extractUser(e.detail, e.detail),
//         role: targetRole,
//       }));
//     };

//     window.addEventListener(PROFILE_UPDATED_EVENT, handleExternalProfileUpdate);
//     return () => {
//       active = false;
//       window.removeEventListener(PROFILE_UPDATED_EVENT, handleExternalProfileUpdate);
//     };
//   }, [authUser, targetRole]);

//   const uploadAvatar = useCallback(
//     async (file) => {
//       if (!file) return null;
//       const token = getAuthToken();
//       const updated = await uploadAvatarToDb(
//         token,
//         file,
//         profile || resolveUserForRole(targetRole, authUser) || {}
//       );
//       if (updated) {
//         syncUserState({ ...updated, role: targetRole });
//       }
//       return updated;
//     },
//     [profile, authUser, targetRole, syncUserState]
//   );

//   const saveSettings = useCallback(
//     async (updates) => {
//       const token = getAuthToken();
//       const updated = await updateDbProfileSettings(
//         token,
//         updates,
//         profile || resolveUserForRole(targetRole, authUser) || {}
//       );
//       if (updated) {
//         syncUserState({ ...updated, role: targetRole });
//       }
//       return updated;
//     },
//     [profile, authUser, targetRole, syncUserState]
//   );

//   const displayName =
//     profile?.name ||
//     profile?.full_name ||
//     profile?.fullName ||
//     [profile?.first_name || profile?.firstName, profile?.last_name || profile?.lastName]
//       .filter(Boolean)
//       .join(' ') ||
//     profile?.username ||
//     (targetRole === 'customer' ? 'Customer Account' : PORTALS[targetRole]?.roleName || 'Account');

//   const displayRole = targetRole;
//   const avatarUrl = resolveMediaUrl(
//     profile?.avatar || profile?.avatar_url || profile?.photo_url || profile?.image || ''
//   );
//   const initials = getInitialsFromName(displayName, targetRole);

//   return {
//     profile,
//     displayName,
//     displayRole,
//     avatarUrl,
//     initials,
//     refreshProfile,
//     uploadAvatar,
//     saveSettings,
//   };
// }

// // ==========================================
// // 2. FULL-HEIGHT SIDEBAR WRAPPER (SCROLLABLE NAV FOR LONG PORTALS)
// // ==========================================
// function ResponsiveSidebar({ isOpen, onClose, children }) {
//   return (
//     <>
//       <aside className="hidden md:flex w-56 min-w-[14rem] max-w-[14rem] bg-white dark:bg-[#081226] border-r border-blue-100/80 dark:border-slate-800 px-3 py-3 flex-col justify-between shrink-0 h-screen sticky top-0 z-30 font-sans transition-colors duration-200">
//         {children}
//       </aside>

//       {isOpen && (
//         <div className="fixed inset-0 z-50 md:hidden flex items-stretch font-sans">
//           <div className="fixed inset-0 bg-[#07132A]/50 backdrop-blur-xs" onClick={onClose} />
//           <div className="relative w-60 max-w-[80vw] bg-white dark:bg-[#081226] p-3 flex flex-col justify-between h-screen shadow-2xl z-10 border-r border-blue-100/80 dark:border-slate-800">
//             <button
//               onClick={onClose}
//               type="button"
//               className="absolute top-2.5 right-2.5 p-1 text-gray-400 hover:text-gray-600 dark:hover:text-white rounded-lg cursor-pointer z-20"
//               aria-label="Close menu"
//             >
//               <X size={15} />
//             </button>
//             <div className="flex-1 min-h-0 flex flex-col justify-between h-full">{children}</div>
//           </div>
//         </div>
//       )}
//     </>
//   );
// }

// // ==========================================
// // 3. CUSTOMER SIDEBAR CONTENT
// // ==========================================
// export function CustomerSidebarContent({ onCloseMobile }) {
//   const navigate = useNavigate();
//   const location = useLocation();

//   const handleNav = (path) => {
//     navigate(path);
//     if (onCloseMobile) onCloseMobile();
//   };

//   return (
//     <div className="flex flex-col justify-between h-full min-h-0">
//       <div className="flex-1 min-h-0 flex flex-col space-y-2.5">
//         <div
//           onClick={() => handleNav('/customer')}
//           className="flex items-center gap-2.5 px-1.5 py-0.5 cursor-pointer shrink-0"
//         >
//           <div className="w-7 h-7 bg-[#1D4ED8] rounded-xl flex items-center justify-center text-white font-black shrink-0 shadow-xs">
//             <Utensils size={14} />
//           </div>
//           <div className="min-w-0">
//             <h1 className="font-black text-[#0B1E40] dark:text-white text-sm tracking-tight leading-tight truncate">
//               RestoDelight
//             </h1>
//             <span className="text-[10px] text-slate-400 font-medium truncate block leading-tight">
//               Good Food, Great Time
//             </span>
//           </div>
//         </div>

//         <nav className="flex-1 min-h-0 overflow-y-auto pr-0.5 space-y-0.5 scrollbar-thin">
//           {CUSTOMER_NAV.map((item) => {
//             const Icon = item.icon;
//             const isActive = isPathActive(location.pathname, item.path);
//             return (
//               <button
//                 key={item.label}
//                 type="button"
//                 onClick={() => handleNav(item.path)}
//                 className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
//                   isActive
//                     ? 'bg-[#1D4ED8] text-white shadow-xs'
//                     : 'text-[#0B1E40]/80 dark:text-slate-300 hover:bg-[#EFF6FF] dark:hover:bg-slate-800/70'
//                 }`}
//               >
//                 <Icon size={14} className="shrink-0" />
//                 <span className="truncate">{item.label}</span>
//               </button>
//             );
//           })}
//         </nav>
//       </div>

//       <div className="w-full bg-[#EFF6FF] dark:bg-slate-900 p-2.5 rounded-xl border border-blue-100 dark:border-slate-800 text-center space-y-1.5 shrink-0 mt-2">
//         <div className="w-6 h-6 bg-white dark:bg-[#0B1E40] text-[#1D4ED8] dark:text-blue-300 rounded-lg flex items-center justify-center mx-auto shadow-2xs">
//           <Gift size={13} />
//         </div>
//         <div className="space-y-0">
//           <h4 className="font-black text-[11px] text-[#0B1E40] dark:text-white leading-tight">Get 10% OFF</h4>
//           <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">on your first order</p>
//         </div>
//         <button
//           type="button"
//           onClick={() => handleNav('/customer/menu')}
//           className="w-full bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-bold text-[11px] py-1.5 rounded-lg transition-all shadow-xs cursor-pointer"
//         >
//           Order Now
//         </button>
//       </div>
//     </div>
//   );
// }

// // ==========================================
// // 4. STAFF SIDEBAR CONTENT (COMPLETE FOR ALL DASHBOARDS)
// // ==========================================
// export function StaffSidebarContent({ role, onCloseMobile }) {
//   const navigate = useNavigate();
//   const location = useLocation();
//   const auth = useAuth();
//   const portal = PORTALS[role];

//   if (!portal) return null;
//   const BrandIcon = portal.brandIcon;

//   const handleNav = (path) => {
//     navigate(path);
//     if (onCloseMobile) onCloseMobile();
//   };

//   const handleLogout = async () => {
//     try {
//       if (auth?.logout) await auth.logout();
//     } finally {
//       if (onCloseMobile) onCloseMobile();
//       navigate(role === 'customer' ? '/login' : '/admin', { replace: true });
//     }
//   };

//   return (
//     <div className="flex flex-col justify-between h-full min-h-0">
//       <div className="flex-1 min-h-0 flex flex-col space-y-2">
//         <div className="flex items-center gap-2.5 px-1.5 py-0.5 shrink-0">
//           <div className="w-7 h-7 bg-[#1D4ED8] rounded-xl flex items-center justify-center text-white font-black shrink-0 shadow-xs">
//             <BrandIcon size={14} />
//           </div>
//           <div className="min-w-0">
//             <h1 className="font-black text-[#0B1E40] dark:text-white text-sm tracking-tight leading-tight truncate">
//               {portal.brandName}
//             </h1>
//             <span className="text-[10px] text-slate-400 font-medium truncate block leading-tight">
//               {portal.roleName} Portal
//             </span>
//           </div>
//         </div>

//         <nav className="flex-1 min-h-0 overflow-y-auto pr-0.5 space-y-2 scrollbar-thin">
//           {portal.sections.map((section, idx) => (
//             <div key={idx} className="space-y-0.5">
//               {section.title && (
//                 <h3 className="text-[9.5px] font-black text-slate-400 dark:text-slate-400 tracking-wider px-2 uppercase leading-tight pt-0.5">
//                   {section.title}
//                 </h3>
//               )}
//               <div className="space-y-0.5">
//                 {section.items.map((item) => {
//                   const Icon = item.icon;
//                   const isActive = isPathActive(location.pathname, item.path);
//                   return (
//                     <button
//                       key={item.path}
//                       type="button"
//                       onClick={() => handleNav(item.path)}
//                       className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl text-[11.5px] font-bold transition-all cursor-pointer ${
//                         isActive
//                           ? 'bg-[#1D4ED8] text-white shadow-xs'
//                           : 'text-[#0B1E40]/80 dark:text-slate-300 hover:bg-[#EFF6FF] dark:hover:bg-slate-800/80 hover:text-[#0B1E40] dark:hover:text-white'
//                       }`}
//                     >
//                       <div className="flex items-center gap-2 min-w-0">
//                         <Icon size={13.5} className="shrink-0" />
//                         <span className="truncate">{item.label}</span>
//                       </div>
//                       <span className="text-xs opacity-60">›</span>
//                     </button>
//                   );
//                 })}
//               </div>
//             </div>
//           ))}
//         </nav>
//       </div>

//       <div className="pt-2 border-t border-blue-100/80 dark:border-slate-800 shrink-0 mt-1">
//         <button
//           type="button"
//           onClick={handleLogout}
//           className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-all cursor-pointer"
//         >
//           <LogOut size={14} className="shrink-0" />
//           <span>Logout</span>
//         </button>
//       </div>
//     </div>
//   );
// }

// // ==========================================
// // 4B. DATABASE NOTIFICATIONS, SETTINGS MODAL & ROLE PROFILE WITH DASHBOARD
// // ==========================================
// export function NotificationBell({ role = 'customer' }) {
//   const navigate = useNavigate();
//   const location = useLocation();
//   const { user } = useAuth() || {};
//   const wrapRef = useRef(null);
//   const [open, setOpen] = useState(false);
//   const [loading, setLoading] = useState(false);
//   const [items, setItems] = useState([]);

//   const loadNotifications = useCallback(async () => {
//     setLoading(true);
//     try {
//       const token = getAuthToken();
//       const activeUser = resolveUserForRole(role, user);
//       const rows = await fetchDbNotifications(token, role, activeUser);
//       setItems(rows);
//     } finally {
//       setLoading(false);
//     }
//   }, [role, user]);

//   useEffect(() => {
//     loadNotifications();
//   }, [loadNotifications]);

//   useEffect(() => {
//     const handleSync = () => loadNotifications();
//     window.addEventListener(NOTIFICATIONS_UPDATED_EVENT, handleSync);
//     return () => window.removeEventListener(NOTIFICATIONS_UPDATED_EVENT, handleSync);
//   }, [loadNotifications]);

//   useEffect(() => {
//     setOpen(false);
//   }, [location.pathname]);

//   useEffect(() => {
//     if (!open) return;
//     loadNotifications();
//     const handleOutside = (e) => {
//       if (wrapRef.current && wrapRef.current.contains(e.target)) return;
//       setOpen(false);
//     };
//     document.addEventListener('pointerdown', handleOutside, true);
//     return () => document.removeEventListener('pointerdown', handleOutside, true);
//   }, [open, loadNotifications]);

//   const unread = items.filter((n) => !n.read).length;

//   const markAllRead = async () => {
//     setItems((prev) => prev.map((n) => ({ ...n, read: true })));
//     await persistAllNotificationsRead(getAuthToken(), role, resolveUserForRole(role, user));
//     window.dispatchEvent(new CustomEvent(NOTIFICATIONS_UPDATED_EVENT));
//   };

//   const removeItem = async (id) => {
//     setItems((prev) => prev.filter((n) => n.id !== id));
//     await persistNotificationDelete(getAuthToken(), id);
//     window.dispatchEvent(new CustomEvent(NOTIFICATIONS_UPDATED_EVENT));
//   };

//   const handleItemClick = async (n) => {
//     setItems((prev) => prev.map((x) => (x.id === n.id ? { ...x, read: true } : x)));
//     setOpen(false);
//     await persistNotificationRead(getAuthToken(), n.id);
//     window.dispatchEvent(new CustomEvent(NOTIFICATIONS_UPDATED_EVENT));
//     if (n.path) navigate(n.path);
//   };

//   return (
//     <div ref={wrapRef} className="relative">
//       <button
//         type="button"
//         onClick={() => setOpen((v) => !v)}
//         aria-label="Notifications"
//         className="relative p-2 text-[#0B1E40] dark:text-slate-200 hover:bg-[#EFF6FF] dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
//       >
//         <Bell size={18} />
//         {unread > 0 && (
//           <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 bg-rose-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
//             {unread}
//           </span>
//         )}
//       </button>

//       {open && (
//         <div className="fixed top-[66px] right-[3px] z-50 w-72 max-w-[calc(100vw-6px)] bg-white dark:bg-[#081226] border border-blue-100 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden font-sans">
//           <div className="flex items-center justify-between px-3 py-2.5 border-b border-blue-100/80 dark:border-slate-800">
//             <h4 className="font-extrabold text-xs text-[#0B1E40] dark:text-white flex items-center gap-1.5">
//               <Bell size={13} className="text-[#1D4ED8]" /> Notifications
//               {unread > 0 && (
//                 <span className="bg-[#1D4ED8] text-white text-[9px] font-black px-1.5 py-0.5 rounded-full">
//                   {unread}
//                 </span>
//               )}
//             </h4>
//             <div className="flex items-center gap-2">
//               <button
//                 type="button"
//                 onClick={loadNotifications}
//                 aria-label="Refresh notifications"
//                 className="p-1 rounded-lg text-slate-400 hover:text-[#1D4ED8] hover:bg-blue-50 dark:hover:bg-slate-800 cursor-pointer"
//               >
//                 <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
//               </button>
//               {unread > 0 && (
//                 <button
//                   type="button"
//                   onClick={markAllRead}
//                   className="text-[10px] font-bold text-[#1D4ED8] hover:underline cursor-pointer"
//                 >
//                   Mark all read
//                 </button>
//               )}
//               <button
//                 type="button"
//                 onClick={() => setOpen(false)}
//                 aria-label="Close notifications"
//                 className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-blue-50 dark:hover:bg-slate-800 cursor-pointer"
//               >
//                 <X size={14} />
//               </button>
//             </div>
//           </div>

//           <div className="max-h-80 overflow-y-auto divide-y divide-blue-50 dark:divide-slate-800/60 scrollbar-thin">
//             {loading && items.length === 0 ? (
//               <p className="text-[11px] text-slate-400 py-6 text-center">Loading notifications...</p>
//             ) : items.length === 0 ? (
//               <p className="text-[11px] text-slate-400 py-6 text-center">No notifications.</p>
//             ) : (
//               items.map((n) => (
//                 <div
//                   key={n.id}
//                   className={`flex items-start transition-colors hover:bg-[#F8FAFF] dark:hover:bg-slate-800/60 ${
//                     n.read ? '' : 'bg-[#EFF6FF]/70 dark:bg-blue-950/20'
//                   }`}
//                 >
//                   <button
//                     type="button"
//                     onClick={() => handleItemClick(n)}
//                     className="flex-1 min-w-0 text-left px-3 py-2.5 flex items-start gap-2 cursor-pointer"
//                   >
//                     <span
//                       className={`mt-1.5 w-1.5 h-1.5 rounded-full shrink-0 ${
//                         n.read ? 'bg-transparent' : 'bg-[#1D4ED8]'
//                       }`}
//                     />
//                     <div className="min-w-0 flex-1">
//                       <div className="flex items-center justify-between gap-2">
//                         <span className="font-bold text-[11px] text-[#0B1E40] dark:text-white truncate">
//                           {n.title}
//                         </span>
//                         <span className="text-[9px] text-slate-400 shrink-0">{n.time}</span>
//                       </div>
//                       <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-snug">{n.text}</p>
//                     </div>
//                   </button>

//                   {n.read && (
//                     <button
//                       type="button"
//                       onClick={() => removeItem(n.id)}
//                       aria-label="Dismiss notification"
//                       className="mt-2 mr-2 p-1 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-blue-50 dark:hover:bg-slate-800 cursor-pointer shrink-0"
//                     >
//                       <X size={12} />
//                     </button>
//                   )}
//                 </div>
//               ))
//             )}
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }

// function AccountSettingsModal({
//   isOpen,
//   onClose,
//   profile,
//   displayName,
//   displayRole,
//   avatarUrl,
//   initials,
//   onUploadAvatar,
//   onSaveSettings,
// }) {
//   const { isDarkMode, toggleTheme } = useTheme() || {};
//   const modalFileRef = useRef(null);

//   const [name, setName] = useState('');
//   const [phone, setPhone] = useState('');
//   const [emailNotifications, setEmailNotifications] = useState(true);
//   const [pushNotifications, setPushNotifications] = useState(true);
//   const [orderUpdates, setOrderUpdates] = useState(true);
//   const [saving, setSaving] = useState(false);
//   const [uploading, setUploading] = useState(false);
//   const [statusMsg, setStatusMsg] = useState('');
//   const [errorMsg, setErrorMsg] = useState('');

//   useEffect(() => {
//     if (!isOpen) return;
//     setName(profile?.name || profile?.full_name || displayName || '');
//     setPhone(profile?.phone || profile?.phone_number || '');
//     setEmailNotifications(profile?.settings?.emailNotifications ?? profile?.email_notifications ?? true);
//     setPushNotifications(profile?.settings?.pushNotifications ?? profile?.push_notifications ?? true);
//     setOrderUpdates(profile?.settings?.orderUpdates ?? profile?.order_updates ?? true);
//     setStatusMsg('');
//     setErrorMsg('');
//   }, [isOpen, profile, displayName]);

//   if (!isOpen) return null;

//   const handleFilePick = async (e) => {
//     const file = e.target.files?.[0];
//     e.target.value = '';
//     if (!file) return;
//     setUploading(true);
//     setErrorMsg('');
//     setStatusMsg('');
//     try {
//       await onUploadAvatar(file);
//       setStatusMsg('Avatar image updated.');
//     } catch (err) {
//       setErrorMsg(err?.message || 'Failed to update avatar.');
//     } finally {
//       setUploading(false);
//     }
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setSaving(true);
//     setErrorMsg('');
//     setStatusMsg('');
//     try {
//       await onSaveSettings({
//         name: name.trim(),
//         full_name: name.trim(),
//         phone: phone.trim(),
//         role: displayRole,
//         dark_mode: Boolean(isDarkMode),
//         email_notifications: Boolean(emailNotifications),
//         push_notifications: Boolean(pushNotifications),
//         order_updates: Boolean(orderUpdates),
//         settings: {
//           darkMode: Boolean(isDarkMode),
//           emailNotifications: Boolean(emailNotifications),
//           pushNotifications: Boolean(pushNotifications),
//           orderUpdates: Boolean(orderUpdates),
//         },
//       });
//       setStatusMsg('Settings saved.');
//     } catch (err) {
//       setErrorMsg(err?.message || 'Could not save settings.');
//     } finally {
//       setSaving(false);
//     }
//   };

//   return (
//     <div className="fixed inset-0 z-50 flex items-center justify-center p-4 font-sans">
//       <div className="fixed inset-0 bg-[#07132A]/50 backdrop-blur-xs" onClick={onClose} />
//       <div className="relative z-10 w-full max-w-md rounded-2xl bg-white dark:bg-[#081226] border border-blue-100 dark:border-slate-800 shadow-2xl overflow-hidden">
//         <div className="px-4 py-3.5 border-b border-blue-100/80 dark:border-slate-800 flex items-center justify-between">
//           <div>
//             <h3 className="text-sm font-extrabold text-[#0B1E40] dark:text-white">Account & Settings</h3>
//             <p className="text-[10px] text-slate-500 dark:text-slate-400 capitalize">{displayRole} preferences</p>
//           </div>
//           <button
//             type="button"
//             onClick={onClose}
//             className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-blue-50 dark:hover:bg-slate-800 cursor-pointer"
//           >
//             <X size={16} />
//           </button>
//         </div>

//         <form onSubmit={handleSubmit} className="p-4 space-y-4">
//           {errorMsg && (
//             <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs font-bold">
//               {errorMsg}
//             </div>
//           )}
//           {statusMsg && (
//             <div className="p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/30 text-[#1D4ED8] dark:text-blue-300 text-xs font-bold">
//               {statusMsg}
//             </div>
//           )}

//           <div className="flex items-center gap-3 p-3 rounded-xl bg-[#F4F7FC] dark:bg-slate-900/60 border border-blue-100/80 dark:border-slate-800">
//             <input
//               ref={modalFileRef}
//               type="file"
//               accept="image/*"
//               onChange={handleFilePick}
//               className="hidden"
//             />
//             {avatarUrl ? (
//               <img
//                 src={avatarUrl}
//                 alt={displayName}
//                 className="w-14 h-14 rounded-2xl object-cover shrink-0 border border-blue-100 dark:border-slate-700"
//               />
//             ) : (
//               <div className="w-14 h-14 rounded-2xl bg-[#1D4ED8] text-white font-black text-sm flex items-center justify-center shrink-0">
//                 {initials}
//               </div>
//             )}
//             <div className="flex-1 min-w-0 space-y-1.5">
//               <div className="text-xs font-extrabold text-[#0B1E40] dark:text-white truncate">{displayName}</div>
//               <button
//                 type="button"
//                 disabled={uploading}
//                 onClick={() => modalFileRef.current?.click()}
//                 className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-60 text-white text-[11px] font-bold transition-colors cursor-pointer"
//               >
//                 <Camera size={12} />
//                 <span>{uploading ? 'Uploading...' : 'Set Avatar Image'}</span>
//               </button>
//             </div>
//           </div>

//           <div className="space-y-2.5">
//             <div>
//               <label className="block text-[11px] font-bold text-[#0B1E40] dark:text-slate-300 mb-1">
//                 First & Last Name
//               </label>
//               <input
//                 type="text"
//                 value={name}
//                 onChange={(e) => setName(e.target.value)}
//                 placeholder="First Last"
//                 className="w-full px-3 py-2 rounded-xl border border-blue-100 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-[#0B1E40] dark:text-white focus:outline-none focus:border-[#1D4ED8]"
//               />
//             </div>

//             <div>
//               <label className="block text-[11px] font-bold text-[#0B1E40] dark:text-slate-300 mb-1">
//                 Phone Number
//               </label>
//               <input
//                 type="text"
//                 value={phone}
//                 onChange={(e) => setPhone(e.target.value)}
//                 placeholder="+251..."
//                 className="w-full px-3 py-2 rounded-xl border border-blue-100 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-[#0B1E40] dark:text-white focus:outline-none focus:border-[#1D4ED8]"
//               />
//             </div>
//           </div>

//           <div className="space-y-2 pt-1 border-t border-blue-100/80 dark:border-slate-800 text-xs">
//             <label className="flex items-center justify-between py-1 cursor-pointer">
//               <span className="font-bold text-[#0B1E40] dark:text-slate-200">Dark Theme</span>
//               <input
//                 type="checkbox"
//                 checked={Boolean(isDarkMode)}
//                 onChange={() => toggleTheme && toggleTheme()}
//                 className="accent-[#1D4ED8] w-4 h-4 cursor-pointer"
//               />
//             </label>

//             <label className="flex items-center justify-between py-1 cursor-pointer">
//               <span className="font-bold text-[#0B1E40] dark:text-slate-200">Order & Activity Alerts</span>
//               <input
//                 type="checkbox"
//                 checked={Boolean(orderUpdates)}
//                 onChange={(e) => setOrderUpdates(e.target.checked)}
//                 className="accent-[#1D4ED8] w-4 h-4 cursor-pointer"
//               />
//             </label>

//             <label className="flex items-center justify-between py-1 cursor-pointer">
//               <span className="font-bold text-[#0B1E40] dark:text-slate-200">Push Notifications</span>
//               <input
//                 type="checkbox"
//                 checked={Boolean(pushNotifications)}
//                 onChange={(e) => setPushNotifications(e.target.checked)}
//                 className="accent-[#1D4ED8] w-4 h-4 cursor-pointer"
//               />
//             </label>

//             <label className="flex items-center justify-between py-1 cursor-pointer">
//               <span className="font-bold text-[#0B1E40] dark:text-slate-200">Email Notifications</span>
//               <input
//                 type="checkbox"
//                 checked={Boolean(emailNotifications)}
//                 onChange={(e) => setEmailNotifications(e.target.checked)}
//                 className="accent-[#1D4ED8] w-4 h-4 cursor-pointer"
//               />
//             </label>
//           </div>

//           <div className="flex items-center justify-end gap-2 pt-2">
//             <button
//               type="button"
//               onClick={onClose}
//               className="px-3.5 py-2 rounded-xl border border-blue-100 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-slate-800 cursor-pointer"
//             >
//               Close
//             </button>
//             <button
//               type="submit"
//               disabled={saving}
//               className="px-4 py-2 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer"
//             >
//               {saving ? 'Saving...' : 'Save Settings'}
//             </button>
//           </div>
//         </form>
//       </div>
//     </div>
//   );
// }

// export function ProfileBadge({ role = 'customer' }) {
//   const navigate = useNavigate();
//   const location = useLocation();
//   const auth = useAuth();
//   const wrapRef = useRef(null);
//   const fileInputRef = useRef(null);
//   const [menuOpen, setMenuOpen] = useState(false);
//   const [settingsModalOpen, setSettingsModalOpen] = useState(false);
//   const [uploadingAvatar, setUploadingAvatar] = useState(false);

//   const normalizedRole = String(role || 'customer').toLowerCase();
//   const {
//     profile,
//     displayName,
//     displayRole,
//     avatarUrl,
//     initials,
//     refreshProfile,
//     uploadAvatar,
//     saveSettings,
//   } = useCurrentUserProfile(normalizedRole);
//   const portal = PORTALS[normalizedRole];

//   const dashboardRoute =
//     normalizedRole === 'customer'
//       ? '/customer'
//       : portal?.dashboardPath || `/${normalizedRole}/dashboard`;

//   const profileRoute =
//     normalizedRole === 'customer'
//       ? '/customer/profile'
//       : portal?.profilePath || `/${normalizedRole}/settings`;

//   useEffect(() => {
//     setMenuOpen(false);
//   }, [location.pathname]);

//   useEffect(() => {
//     if (!menuOpen) return;
//     refreshProfile();
//     const handleOutside = (e) => {
//       if (wrapRef.current && wrapRef.current.contains(e.target)) return;
//       setMenuOpen(false);
//     };
//     document.addEventListener('pointerdown', handleOutside, true);
//     return () => document.removeEventListener('pointerdown', handleOutside, true);
//   }, [menuOpen, refreshProfile]);

//   const handleAvatarChange = async (e) => {
//     const file = e.target.files?.[0];
//     e.target.value = '';
//     if (!file) return;
//     setUploadingAvatar(true);
//     try {
//       await uploadAvatar(file);
//     } finally {
//       setUploadingAvatar(false);
//     }
//   };

//   const handleLogout = async () => {
//     setMenuOpen(false);
//     try {
//       if (auth?.logout) await auth.logout();
//     } finally {
//       navigate(normalizedRole === 'customer' ? '/login' : '/admin', { replace: true });
//     }
//   };

//   return (
//     <div ref={wrapRef} className="relative flex items-center gap-2 pl-2 border-l border-blue-100 dark:border-slate-800">
//       <input
//         ref={fileInputRef}
//         type="file"
//         accept="image/*"
//         onChange={handleAvatarChange}
//         className="hidden"
//       />

//       <button
//         type="button"
//         onClick={() => setMenuOpen((v) => !v)}
//         className="flex items-center gap-2 rounded-xl py-1 px-1.5 hover:bg-[#EFF6FF] dark:hover:bg-slate-800 transition-colors cursor-pointer text-left"
//       >
//         {avatarUrl ? (
//           <img
//             src={avatarUrl}
//             alt={displayName}
//             className="w-8 h-8 rounded-xl object-cover shrink-0 border border-blue-100 dark:border-slate-700"
//           />
//         ) : (
//           <div className="w-8 h-8 rounded-xl bg-[#1D4ED8] text-white font-bold text-xs flex items-center justify-center shrink-0">
//             {initials}
//           </div>
//         )}
//         <div className="hidden sm:flex flex-col leading-tight min-w-0">
//           <span className="text-xs font-bold text-[#0B1E40] dark:text-slate-200 truncate max-w-[130px]">
//             {displayName}
//           </span>
//           <span className="text-[10px] font-semibold capitalize text-slate-400">
//             {displayRole}
//           </span>
//         </div>
//         <ChevronDown size={14} className="hidden sm:block text-slate-400 shrink-0" />
//       </button>

//       {menuOpen && (
//         <div className="absolute right-0 top-12 z-50 w-60 rounded-2xl bg-white dark:bg-[#081226] border border-blue-100 dark:border-slate-800 shadow-2xl overflow-hidden py-1.5 font-sans">
//           <div className="px-3.5 py-2.5 border-b border-blue-100/80 dark:border-slate-800 flex items-center gap-2.5">
//             {avatarUrl ? (
//               <img
//                 src={avatarUrl}
//                 alt={displayName}
//                 className="w-9 h-9 rounded-xl object-cover shrink-0 border border-blue-100 dark:border-slate-700"
//               />
//             ) : (
//               <div className="w-9 h-9 rounded-xl bg-[#1D4ED8] text-white font-bold text-xs flex items-center justify-center shrink-0">
//                 {initials}
//               </div>
//             )}
//             <div className="min-w-0 flex-1">
//               <div className="text-xs font-extrabold text-[#0B1E40] dark:text-white truncate">
//                 {displayName}
//               </div>
//               <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
//                 {profile?.email || `${displayRole} account`}
//               </div>
//             </div>
//           </div>

//           <button
//             type="button"
//             onClick={() => {
//               setMenuOpen(false);
//               navigate(dashboardRoute);
//             }}
//             className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-bold text-[#0B1E40] dark:text-slate-200 hover:bg-[#F4F7FC] dark:hover:bg-slate-800/70 transition-colors cursor-pointer"
//           >
//             <LayoutDashboard size={14} className="text-[#1D4ED8] shrink-0" />
//             <span>My Dashboard</span>
//           </button>

//           <button
//             type="button"
//             disabled={uploadingAvatar}
//             onClick={() => fileInputRef.current?.click()}
//             className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-bold text-[#0B1E40] dark:text-slate-200 hover:bg-[#F4F7FC] dark:hover:bg-slate-800/70 transition-colors cursor-pointer disabled:opacity-60"
//           >
//             <Camera size={14} className="text-[#1D4ED8] shrink-0" />
//             <span>{uploadingAvatar ? 'Uploading avatar...' : 'Change Avatar Image'}</span>
//           </button>

//           <button
//             type="button"
//             onClick={() => {
//               setMenuOpen(false);
//               navigate(profileRoute);
//             }}
//             className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-bold text-[#0B1E40] dark:text-slate-200 hover:bg-[#F4F7FC] dark:hover:bg-slate-800/70 transition-colors cursor-pointer"
//           >
//             <User size={14} className="text-[#1D4ED8] shrink-0" />
//             <span>My Profile</span>
//           </button>

//           <button
//             type="button"
//             onClick={() => {
//               setMenuOpen(false);
//               setSettingsModalOpen(true);
//             }}
//             className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-bold text-[#0B1E40] dark:text-slate-200 hover:bg-[#F4F7FC] dark:hover:bg-slate-800/70 transition-colors cursor-pointer"
//           >
//             <SettingsIcon size={14} className="text-slate-400 shrink-0" />
//             <span>Settings</span>
//           </button>

//           <div className="my-1 border-t border-blue-100/80 dark:border-slate-800" />

//           <button
//             type="button"
//             onClick={handleLogout}
//             className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
//           >
//             <LogOut size={14} className="shrink-0" />
//             <span>Logout</span>
//           </button>
//         </div>
//       )}

//       <AccountSettingsModal
//         isOpen={settingsModalOpen}
//         onClose={() => setSettingsModalOpen(false)}
//         profile={profile}
//         displayName={displayName}
//         displayRole={displayRole}
//         avatarUrl={avatarUrl}
//         initials={initials}
//         onUploadAvatar={uploadAvatar}
//         onSaveSettings={saveSettings}
//       />
//     </div>
//   );
// }

// // ==========================================
// // 5. CUSTOMER HEADER (NAVIGATES TO FULL-PAGE CART)
// // ==========================================
// export function CustomerHeader({ onOpenCart, onOpenMobileMenu }) {
//   const navigate = useNavigate();
//   const { isDarkMode, toggleTheme } = useTheme();
//   const { cart } = useCart();

//   const totalItemsCount = cart
//     ? cart.reduce((sum, item) => sum + Number(item.qty ?? item.quantity ?? 1), 0)
//     : 0;

//   const handleCartClick = () => {
//     if (typeof onOpenCart === 'function') {
//       onOpenCart();
//     } else {
//       navigate('/customer/cart');
//     }
//   };

//   return (
//     <header className="h-16 bg-white dark:bg-[#081226] border-b border-blue-100/80 dark:border-slate-800 px-4 sm:px-6 flex items-center justify-between shrink-0 sticky top-0 z-20 font-sans">
//       <div className="flex items-center gap-3">
//         <button
//           onClick={onOpenMobileMenu}
//           type="button"
//           className="md:hidden p-2 text-[#0B1E40] dark:text-slate-200 hover:bg-[#EFF6FF] dark:hover:bg-slate-800 rounded-lg cursor-pointer"
//           aria-label="Open sidebar"
//         >
//           <MenuIcon size={20} />
//         </button>
//         <div className="relative hidden sm:block w-64">
//           <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
//           <input
//             type="text"
//             placeholder="Search food, drinks..."
//             className="w-full pl-9 pr-4 py-1.5 text-xs bg-[#F4F7FC] dark:bg-slate-900 border border-blue-100 dark:border-slate-700 rounded-xl text-[#0B1E40] dark:text-white placeholder-slate-400 focus:outline-none focus:border-[#1D4ED8] transition-colors"
//           />
//         </div>
//       </div>

//       <div className="flex items-center gap-2 sm:gap-3">
//         <button
//           onClick={toggleTheme}
//           type="button"
//           className="p-2 text-[#0B1E40] dark:text-slate-200 hover:bg-[#EFF6FF] dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
//         >
//           {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
//         </button>

//         <NotificationBell role="customer" />

//         <button
//           onClick={handleCartClick}
//           data-cart-toggle
//           type="button"
//           className="relative p-2 text-[#0B1E40] dark:text-slate-200 hover:bg-[#EFF6FF] dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
//         >
//           <ShoppingBag size={18} />
//           {totalItemsCount > 0 && (
//             <span className="absolute top-1 right-1 w-4 h-4 bg-[#1D4ED8] text-white text-[9px] font-bold rounded-full flex items-center justify-center">
//               {totalItemsCount}
//             </span>
//           )}
//         </button>

//         <ProfileBadge role="customer" />
//       </div>
//     </header>
//   );
// }

// // ==========================================
// // 6. PORTAL HEADER
// // ==========================================
// export function PortalHeader({ title, subtitle, roleName, onOpenMobileMenu }) {
//   const { isDarkMode, toggleTheme } = useTheme();
//   const normalizedRole = String(roleName || 'admin').toLowerCase();

//   return (
//     <header className="h-16 bg-white dark:bg-[#081226] border-b border-blue-100/80 dark:border-slate-800 px-4 sm:px-6 flex items-center justify-between shrink-0 sticky top-0 z-20 font-sans">
//       <div className="flex items-center gap-3">
//         <button
//           onClick={onOpenMobileMenu}
//           type="button"
//           className="md:hidden p-2 text-[#0B1E40] dark:text-slate-200 hover:bg-[#EFF6FF] dark:hover:bg-slate-800 rounded-lg cursor-pointer"
//           aria-label="Open sidebar"
//         >
//           <MenuIcon size={20} />
//         </button>
//         <div>
//           <h2 className="font-extrabold text-sm text-[#0B1E40] dark:text-white uppercase tracking-wider leading-none">
//             {title}
//           </h2>
//           <span className="text-[10px] text-slate-400 font-medium leading-none block mt-1">{subtitle}</span>
//         </div>
//       </div>

//       <div className="flex items-center gap-2 sm:gap-3">
//         <button
//           onClick={toggleTheme}
//           type="button"
//           className="p-2 text-[#0B1E40] dark:text-slate-200 hover:bg-[#EFF6FF] dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
//         >
//           {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
//         </button>

//         <NotificationBell role={normalizedRole} />

//         <ProfileBadge role={normalizedRole} />
//       </div>
//     </header>
//   );
// }

// // ==========================================
// // 7. STEP-BY-STEP FULL BROWSER PAGES
// // Cart -> Account -> Checkout -> Payment -> Confirmation -> My Orders
// // ==========================================
// function OrderStepBar({ currentStep }) {
//   const navigate = useNavigate();

//   return (
//     <div className="bg-white dark:bg-[#0B1E40] rounded-2xl border border-blue-100 dark:border-blue-900/50 p-3 sm:p-4 shadow-2xs overflow-x-auto">
//       <div className="flex items-center justify-between gap-2 min-w-[540px]">
//         {FLOW_STEPS.map((st, idx) => {
//           const isCompleted = st.num < currentStep;
//           const isCurrent = st.num === currentStep;
//           return (
//             <React.Fragment key={st.num}>
//               <button
//                 type="button"
//                 onClick={() => navigate(st.path)}
//                 className="flex items-center gap-2 text-left cursor-pointer shrink-0"
//               >
//                 <span
//                   className={`w-6 h-6 rounded-full text-[11px] font-black flex items-center justify-center transition-colors ${
//                     isCurrent
//                       ? 'bg-[#1D4ED8] text-white ring-4 ring-[#1D4ED8]/20'
//                       : isCompleted
//                       ? 'bg-[#0B1E40] dark:bg-[#1E40AF] text-white'
//                       : 'bg-[#EFF6FF] dark:bg-[#081226] text-slate-400'
//                   }`}
//                 >
//                   {isCompleted ? '✓' : st.num}
//                 </span>
//                 <span
//                   className={`text-xs font-extrabold ${
//                     isCurrent
//                       ? 'text-[#1D4ED8] dark:text-blue-300'
//                       : isCompleted
//                       ? 'text-[#0B1E40] dark:text-white'
//                       : 'text-slate-400'
//                   }`}
//                 >
//                   {st.label}
//                 </span>
//               </button>
//               {idx < FLOW_STEPS.length - 1 && (
//                 <div
//                   className={`h-0.5 flex-1 rounded-full ${
//                     st.num < currentStep ? 'bg-[#1D4ED8]' : 'bg-blue-100 dark:bg-blue-950'
//                   }`}
//                 />
//               )}
//             </React.Fragment>
//           );
//         })}
//       </div>
//     </div>
//   );
// }


// export function CustomerCartPage() {
//   const navigate = useNavigate();
//   const auth = useAuth() || {};
//   const { cart = [], updateQty, removeItem, clearCart } = useCart() || {};

//   const items = cart.map((it, i) => normalizeCartItem(it, i));
//   const subtotal = items.reduce((sum, it) => sum + it.price * it.qty, 0);
//   const deliveryFee = items.length > 0 ? 50 : 0;
//   const total = subtotal + deliveryFee;

//   const handleNextStep = () => {
//     const existingDraft = readPaymentDraft() || {};
//     const draft = {
//       ...existingDraft,
//       items,
//       subtotal,
//       deliveryFee,
//       total,
//       deliveryLabel: existingDraft.deliveryLabel || 'Home',
//       deliveryAddress:
//         existingDraft.deliveryAddress ||
//         auth?.user?.address ||
//         getStoredUser()?.address ||
//         'Bole Medhanialem, Addis Ababa',
//       paymentMethod: existingDraft.paymentMethod || 'telebirr',
//     };
//     writePaymentDraft(draft);

//     if (!hasValidCustomerSession(auth?.user)) {
//       writeResume({ ...draft, savedAt: Date.now() });
//       navigate('/customer/auth', { state: { ...draft, returnTo: '/customer/checkout' } });
//       return;
//     }
//     navigate('/customer/checkout', { state: draft });
//   };

//   return (
//     <div className="min-h-screen w-full bg-[#F4F7FC] dark:bg-[#081226] p-4 sm:p-6 font-sans">
//       <div className="max-w-5xl mx-auto space-y-5">
//         <OrderStepBar currentStep={1} />

//         <div className="flex items-center justify-between gap-3">
//           <div className="flex items-center gap-2.5">
//             <button
//               type="button"
//               onClick={() => navigate('/customer/menu')}
//               className="p-2 rounded-xl bg-white dark:bg-[#0B1E40] border border-blue-100 dark:border-blue-900/60 text-[#0B1E40] dark:text-white hover:bg-[#EFF6FF] cursor-pointer"
//               aria-label="Back to menu"
//             >
//               <ArrowLeft size={16} />
//             </button>
//             <div>
//               <h1 className="text-lg font-black text-[#0B1E40] dark:text-white">Step 1: Cart</h1>
//               <p className="text-xs text-slate-500 dark:text-blue-200/75">
//                 Review added menu dishes and proceed step by step
//               </p>
//             </div>
//           </div>

//           {items.length > 0 && typeof clearCart === 'function' && (
//             <button
//               type="button"
//               onClick={clearCart}
//               className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-[#0B1E40] border border-blue-100 dark:border-blue-900/60 text-xs font-bold text-rose-600 hover:bg-rose-50 cursor-pointer"
//             >
//               <Trash2 size={14} />
//               <span>Clear Cart</span>
//             </button>
//           )}
//         </div>

//         {items.length === 0 ? (
//           <div className="bg-white dark:bg-[#0B1E40] rounded-2xl border border-blue-100 dark:border-blue-900/50 p-12 text-center space-y-3">
//             <ShoppingBag size={28} className="mx-auto text-[#1D4ED8] dark:text-blue-300" />
//             <div className="text-sm font-black text-[#0B1E40] dark:text-white">Your cart is empty</div>
//             <p className="text-xs text-slate-500 dark:text-blue-200/75">
//               Add items from the menu to begin the step-by-step order flow.
//             </p>
//             <button
//               type="button"
//               onClick={() => navigate('/customer/menu')}
//               className="px-5 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-extrabold cursor-pointer"
//             >
//               Browse Menu
//             </button>
//           </div>
//         ) : (
//           <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
//             <div className="lg:col-span-8 space-y-3">
//               {items.map((item) => (
//                 <div
//                   key={item.id}
//                   className="bg-white dark:bg-[#0B1E40] rounded-2xl border border-blue-100 dark:border-blue-900/50 p-3.5 flex items-center justify-between gap-4 shadow-2xs"
//                 >
//                   <div className="flex items-center gap-3.5 min-w-0">
//                     <img
//                       src={item.image}
//                       alt={item.name}
//                       className="w-16 h-16 rounded-xl object-cover shrink-0 border border-blue-100 dark:border-blue-900/50"
//                     />
//                     <div className="min-w-0">
//                       <div className="text-sm font-extrabold text-[#0B1E40] dark:text-white truncate">
//                         {item.name}
//                       </div>
//                       <div className="text-xs font-bold text-[#1D4ED8] dark:text-blue-300 mt-0.5">
//                         {formatEtb(item.price * item.qty)}
//                       </div>
//                     </div>
//                   </div>

//                   <div className="flex items-center gap-2 shrink-0">
//                     <button
//                       type="button"
//                       onClick={() => updateQty && updateQty(item.id, item.qty - 1)}
//                       className="w-7 h-7 rounded-lg bg-[#EFF6FF] dark:bg-[#081226] text-[#1D4ED8] dark:text-blue-300 flex items-center justify-center cursor-pointer"
//                     >
//                       <Minus size={14} />
//                     </button>
//                     <span className="w-6 text-center text-xs font-black text-[#0B1E40] dark:text-white">
//                       {item.qty}
//                     </span>
//                     <button
//                       type="button"
//                       onClick={() => updateQty && updateQty(item.id, item.qty + 1)}
//                       className="w-7 h-7 rounded-lg bg-[#EFF6FF] dark:bg-[#081226] text-[#1D4ED8] dark:text-blue-300 flex items-center justify-center cursor-pointer"
//                     >
//                       <Plus size={14} />
//                     </button>
//                     <button
//                       type="button"
//                       onClick={() => removeItem && removeItem(item.id)}
//                       className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer ml-1"
//                     >
//                       <Trash2 size={15} />
//                     </button>
//                   </div>
//                 </div>
//               ))}
//             </div>

//             <div className="lg:col-span-4">
//               <div className="bg-white dark:bg-[#0B1E40] rounded-2xl border border-blue-100 dark:border-blue-900/50 p-5 space-y-4 shadow-2xs">
//                 <h2 className="text-sm font-black text-[#0B1E40] dark:text-white">Order Summary</h2>
//                 <div className="space-y-2 text-xs">
//                   <div className="flex justify-between text-slate-500 dark:text-blue-200/80">
//                     <span>Subtotal</span>
//                     <span className="font-bold text-[#0B1E40] dark:text-white">{formatEtb(subtotal)}</span>
//                   </div>
//                   <div className="flex justify-between text-slate-500 dark:text-blue-200/80">
//                     <span>Delivery Fee</span>
//                     <span className="font-bold text-[#0B1E40] dark:text-white">{formatEtb(deliveryFee)}</span>
//                   </div>
//                   <div className="pt-2.5 border-t border-blue-100 dark:border-blue-900/50 flex justify-between text-sm font-black text-[#0B1E40] dark:text-white">
//                     <span>Total</span>
//                     <span>{formatEtb(total)}</span>
//                   </div>
//                 </div>

//                 <button
//                   type="button"
//                   onClick={handleNextStep}
//                   className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-extrabold py-3 shadow-sm cursor-pointer"
//                 >
//                   <span>Proceed to Checkout</span>
//                   <ArrowRight size={14} />
//                 </button>
//               </div>
//             </div>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }

// export function CustomerAuthPage() {
//   const navigate = useNavigate();
//   const location = useLocation();
//   const auth = useAuth() || {};
//   const draft = location.state || readPaymentDraft() || readResume() || {};

//   const [tab, setTab] = useState('login');
//   const [name, setName] = useState('');
//   const [email, setEmail] = useState('');
//   const [phone, setPhone] = useState('');
//   const [password, setPassword] = useState('');
//   const [showPassword, setShowPassword] = useState(false);
//   const [rememberMe, setRememberMe] = useState(true);
//   const [loading, setLoading] = useState(false);
//   const [errorMsg, setErrorMsg] = useState('');

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setErrorMsg('');
//     setLoading(true);
//     try {
//       const endpoint = tab === 'signup' ? '/auth/register' : '/auth/login';
//       const body =
//         tab === 'signup'
//           ? {
//               name: name.trim() || email.split('@')[0],
//               email: email.trim(),
//               phone: phone.trim(),
//               password,
//               role: 'customer',
//             }
//           : { email: email.trim(), password };

//       const res = await authRequest(endpoint, body);
//       const token = extractToken(res);
//       const userObj = extractUser(res, {
//         email: email.trim(),
//         name: name.trim() || email.split('@')[0],
//         phone: phone.trim(),
//         role: 'customer',
//       });

//       const primaryStorage = rememberMe ? localStorage : sessionStorage;
//       const secondaryStorage = rememberMe ? sessionStorage : localStorage;

//       if (token) {
//         secondaryStorage.removeItem('token');
//         secondaryStorage.removeItem('user');
//         primaryStorage.setItem('token', token);
//         primaryStorage.setItem('user', JSON.stringify(userObj));
//       } else {
//         secondaryStorage.removeItem('user');
//         primaryStorage.setItem('user', JSON.stringify(userObj));
//       }

//       touchSessionActivity();
//       emitProfileUpdated(userObj);
//       if (typeof auth?.setUser === 'function') auth.setUser(userObj);
//       clearResume();

//       const rawReturnTo =
//         typeof draft?.returnTo === 'string' && draft.returnTo.startsWith('/customer/')
//           ? draft.returnTo
//           : '/customer/checkout';

//       navigate(rawReturnTo, { replace: true, state: draft });
//     } catch (err) {
//       setErrorMsg(err?.message || 'Authentication failed.');
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="min-h-screen w-full bg-[#F4F7FC] dark:bg-[#081226] p-4 sm:p-6 font-sans">
//       <div className="max-w-3xl mx-auto space-y-5">
//         <OrderStepBar currentStep={2} />

//         <div className="bg-white dark:bg-[#0B1E40] rounded-2xl border border-blue-100 dark:border-blue-900/50 p-6 space-y-5 shadow-2xs">
//           <div className="flex items-center justify-between">
//             <div className="flex items-center gap-3">
//               <div className="w-10 h-10 rounded-xl bg-[#1D4ED8] text-white flex items-center justify-center">
//                 <UtensilsCrossed size={20} />
//               </div>
//               <div>
//                 <h1 className="text-lg font-black text-[#0B1E40] dark:text-white">
//                   Step 2: {tab === 'signup' ? 'Sign Up' : 'Login'}
//                 </h1>
//                 <p className="text-xs text-slate-500 dark:text-blue-200/75">
//                   Sign in to continue to Checkout and Payment
//                 </p>
//               </div>
//             </div>
//             <button
//               type="button"
//               onClick={() => navigate('/customer/cart')}
//               className="text-xs font-bold text-[#1D4ED8] dark:text-blue-300 hover:underline cursor-pointer"
//             >
//               Back to Cart
//             </button>
//           </div>

//           <div className="grid grid-cols-2 p-1 rounded-xl bg-[#EFF6FF] dark:bg-[#081226]">
//             <button
//               type="button"
//               onClick={() => {
//                 setTab('login');
//                 setErrorMsg('');
//               }}
//               className={`py-2 rounded-lg text-xs font-extrabold cursor-pointer ${
//                 tab === 'login' ? 'bg-[#1D4ED8] text-white' : 'text-[#0B1E40] dark:text-slate-300'
//               }`}
//             >
//               Login
//             </button>
//             <button
//               type="button"
//               onClick={() => {
//                 setTab('signup');
//                 setErrorMsg('');
//               }}
//               className={`py-2 rounded-lg text-xs font-extrabold cursor-pointer ${
//                 tab === 'signup' ? 'bg-[#1D4ED8] text-white' : 'text-[#0B1E40] dark:text-slate-300'
//               }`}
//             >
//               Sign Up
//             </button>
//           </div>

//           {errorMsg && (
//             <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-300 text-xs font-bold">
//               {errorMsg}
//             </div>
//           )}

//           <form onSubmit={handleSubmit} className="space-y-4">
//             {tab === 'signup' && (
//               <div>
//                 <label className="block text-xs font-bold text-[#0B1E40] dark:text-white mb-1">
//                   Full Name
//                 </label>
//                 <div className="relative">
//                   <User size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
//                   <input
//                     type="text"
//                     required
//                     value={name}
//                     onChange={(e) => setName(e.target.value)}
//                     placeholder="First Last"
//                     className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-blue-100 dark:border-blue-900 bg-[#F4F7FC] dark:bg-[#081226] text-xs text-[#0B1E40] dark:text-white"
//                   />
//                 </div>
//               </div>
//             )}

//             <div>
//               <label className="block text-xs font-bold text-[#0B1E40] dark:text-white mb-1">
//                 Email Address
//               </label>
//               <div className="relative">
//                 <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
//                 <input
//                   type="email"
//                   required
//                   value={email}
//                   onChange={(e) => setEmail(e.target.value)}
//                   placeholder="you@example.com"
//                   className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-blue-100 dark:border-blue-900 bg-[#F4F7FC] dark:bg-[#081226] text-xs text-[#0B1E40] dark:text-white"
//                 />
//               </div>
//             </div>

//             {tab === 'signup' && (
//               <div>
//                 <label className="block text-xs font-bold text-[#0B1E40] dark:text-white mb-1">
//                   Phone Number
//                 </label>
//                 <div className="relative">
//                   <Phone size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
//                   <input
//                     type="tel"
//                     value={phone}
//                     onChange={(e) => setPhone(e.target.value)}
//                     placeholder="+251 9..."
//                     className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-blue-100 dark:border-blue-900 bg-[#F4F7FC] dark:bg-[#081226] text-xs text-[#0B1E40] dark:text-white"
//                   />
//                 </div>
//               </div>
//             )}

//             <div>
//               <label className="block text-xs font-bold text-[#0B1E40] dark:text-white mb-1">
//                 Password
//               </label>
//               <div className="relative">
//                 <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
//                 <input
//                   type={showPassword ? 'text' : 'password'}
//                   required
//                   value={password}
//                   onChange={(e) => setPassword(e.target.value)}
//                   placeholder="Password"
//                   className="w-full pl-9 pr-9 py-2.5 rounded-xl border border-blue-100 dark:border-blue-900 bg-[#F4F7FC] dark:bg-[#081226] text-xs text-[#0B1E40] dark:text-white"
//                 />
//                 <button
//                   type="button"
//                   onClick={() => setShowPassword((v) => !v)}
//                   className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 cursor-pointer"
//                 >
//                   {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
//                 </button>
//               </div>
//             </div>

//             <label className="flex items-center gap-2 text-xs font-semibold text-[#0B1E40] dark:text-slate-300 cursor-pointer">
//               <input
//                 type="checkbox"
//                 checked={rememberMe}
//                 onChange={(e) => setRememberMe(e.target.checked)}
//                 className="accent-[#1D4ED8] rounded cursor-pointer"
//               />
//               <span>Remember Me</span>
//             </label>

//             <button
//               type="submit"
//               disabled={loading}
//               className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-extrabold py-3 cursor-pointer"
//             >
//               <span>
//                 {loading
//                   ? 'Please wait...'
//                   : tab === 'signup'
//                   ? 'Sign Up & Continue'
//                   : 'Login & Continue'}
//               </span>
//               <ArrowRight size={14} />
//             </button>
//           </form>
//         </div>
//       </div>
//     </div>
//   );
// }
// export function CustomerCheckoutPage() {
//   const navigate = useNavigate();
//   const location = useLocation();
//   const auth = useAuth() || {};
//   const { cart = [] } = useCart() || {};

//   const draft = location.state || readPaymentDraft() || {};
//   const items =
//     Array.isArray(draft.items) && draft.items.length > 0
//       ? draft.items.map((it, i) => normalizeCartItem(it, i))
//       : cart.map((it, i) => normalizeCartItem(it, i));

//   const subtotal =
//     typeof draft.subtotal === 'number'
//       ? draft.subtotal
//       : items.reduce((sum, it) => sum + it.price * it.qty, 0);
//   const deliveryFee = typeof draft.deliveryFee === 'number' ? draft.deliveryFee : items.length > 0 ? 50 : 0;
//   const total = typeof draft.total === 'number' ? draft.total : subtotal + deliveryFee;

//   const [deliveryLabel, setDeliveryLabel] = useState(draft.deliveryLabel || 'Home');
//   const [deliveryAddress, setDeliveryAddress] = useState(
//     draft.deliveryAddress ||
//       auth?.user?.address ||
//       getStoredUser()?.address ||
//       'Bole Medhanialem, Addis Ababa'
//   );
//   const [paymentMethod, setPaymentMethod] = useState(draft.paymentMethod || 'telebirr');

//   const handleGoToPayment = (e) => {
//     e.preventDefault();
//     const nextDraft = {
//       items,
//       subtotal,
//       deliveryFee,
//       total,
//       deliveryLabel,
//       deliveryAddress,
//       paymentMethod,
//     };
//     writePaymentDraft(nextDraft);
//     navigate('/customer/payment', { state: nextDraft });
//   };

//   return (
//     <div className="min-h-screen w-full bg-[#F4F7FC] dark:bg-[#081226] p-4 sm:p-6 font-sans">
//       <div className="max-w-5xl mx-auto space-y-5">
//         <OrderStepBar currentStep={3} />

//         <div className="flex items-center gap-2.5">
//           <button
//             type="button"
//             onClick={() => navigate('/customer/cart')}
//             className="p-2 rounded-xl bg-white dark:bg-[#0B1E40] border border-blue-100 dark:border-blue-900/60 text-[#0B1E40] dark:text-white cursor-pointer"
//           >
//             <ArrowLeft size={16} />
//           </button>
//           <div>
//             <h1 className="text-lg font-black text-[#0B1E40] dark:text-white">Step 3: Checkout</h1>
//             <p className="text-xs text-slate-500 dark:text-blue-200/75">
//               Confirm delivery address, order items, and payment method
//             </p>
//           </div>
//         </div>

//         <form onSubmit={handleGoToPayment} className="grid grid-cols-1 lg:grid-cols-12 gap-5">
//           <div className="lg:col-span-7 space-y-4">
//             <div className="bg-white dark:bg-[#0B1E40] rounded-2xl border border-blue-100 dark:border-blue-900/50 p-4 space-y-3 shadow-2xs">
//               <div className="text-xs font-extrabold text-[#0B1E40] dark:text-white flex items-center gap-1.5">
//                 <MapPin size={14} className="text-[#1D4ED8] dark:text-blue-300" />
//                 <span>Delivery Address</span>
//               </div>
//               <div className="flex gap-2">
//                 {['Home', 'Work', 'Other'].map((tag) => (
//                   <button
//                     key={tag}
//                     type="button"
//                     onClick={() => setDeliveryLabel(tag)}
//                     className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
//                       deliveryLabel === tag
//                         ? 'bg-[#1D4ED8] text-white'
//                         : 'bg-[#EFF6FF] dark:bg-[#081226] text-[#0B1E40] dark:text-slate-300'
//                     }`}
//                   >
//                     {tag}
//                   </button>
//                 ))}
//               </div>
//               <input
//                 type="text"
//                 required
//                 value={deliveryAddress}
//                 onChange={(e) => setDeliveryAddress(e.target.value)}
//                 placeholder="Enter full delivery address"
//                 className="w-full px-3 py-2.5 rounded-xl border border-blue-100 dark:border-blue-900 bg-[#F4F7FC] dark:bg-[#081226] text-xs text-[#0B1E40] dark:text-white"
//               />
//             </div>

//             <div className="bg-white dark:bg-[#0B1E40] rounded-2xl border border-blue-100 dark:border-blue-900/50 p-4 space-y-2.5 shadow-2xs">
//               <div className="text-xs font-extrabold text-[#0B1E40] dark:text-white">Payment Method</div>
//               {[
//                 { id: 'telebirr', label: 'Telebirr', sub: 'Pay with Telebirr' },
//                 { id: 'cbe_birr', label: 'CBE Birr', sub: 'Pay with CBE Birr' },
//                 { id: 'cash', label: 'Cash', sub: 'Pay with cash on delivery' },
//                 { id: 'bank_transfer', label: 'Bank Transfer', sub: 'CBE / Awash Bank transfer receipt' },
//               ].map((pm) => {
//                 const active = paymentMethod === pm.id;
//                 return (
//                   <button
//                     key={pm.id}
//                     type="button"
//                     onClick={() => setPaymentMethod(pm.id)}
//                     className={`w-full flex items-center justify-between p-3 rounded-xl border text-left cursor-pointer ${
//                       active
//                         ? 'border-[#1D4ED8] bg-[#EFF6FF] dark:bg-[#1E40AF]/40'
//                         : 'border-blue-100 dark:border-blue-900/50'
//                     }`}
//                   >
//                     <div>
//                       <div className="text-xs font-extrabold text-[#0B1E40] dark:text-white">{pm.label}</div>
//                       <div className="text-[11px] text-slate-500 dark:text-blue-200/75">{pm.sub}</div>
//                     </div>
//                   </button>
//                 );
//               })}
//             </div>

//             <button
//               type="submit"
//               disabled={items.length === 0}
//               className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-50 text-white text-xs font-extrabold py-3 shadow-sm cursor-pointer"
//             >
//               <span>Continue to Payment</span>
//               <ArrowRight size={14} />
//             </button>
//           </div>

//           <div className="lg:col-span-5">
//             <div className="bg-white dark:bg-[#0B1E40] rounded-2xl border border-blue-100 dark:border-blue-900/50 p-4 space-y-3 shadow-2xs">
//               <div className="text-xs font-extrabold text-[#0B1E40] dark:text-white">Order Summary</div>
//               <div className="space-y-2.5 max-h-72 overflow-y-auto">
//                 {items.map((it) => (
//                   <div key={it.id} className="flex items-center justify-between gap-2 text-xs">
//                     <div className="flex items-center gap-2.5 min-w-0">
//                       <img
//                         src={it.image}
//                         alt={it.name}
//                         className="w-10 h-10 rounded-lg object-cover shrink-0 border border-blue-100 dark:border-blue-900/50"
//                       />
//                       <div className="min-w-0">
//                         <div className="font-bold text-[#0B1E40] dark:text-white truncate">{it.name}</div>
//                         <div className="text-[11px] text-slate-500 dark:text-blue-200/75">Qty: {it.qty}</div>
//                       </div>
//                     </div>
//                     <span className="font-bold text-[#0B1E40] dark:text-white shrink-0">
//                       {formatEtb(it.price * it.qty)}
//                     </span>
//                   </div>
//                 ))}
//               </div>
//               <div className="pt-2.5 border-t border-blue-100 dark:border-blue-900/50 space-y-1.5 text-xs">
//                 <div className="flex justify-between text-slate-500 dark:text-blue-200/80">
//                   <span>Subtotal</span>
//                   <span>{formatEtb(subtotal)}</span>
//                 </div>
//                 <div className="flex justify-between text-slate-500 dark:text-blue-200/80">
//                   <span>Delivery Fee</span>
//                   <span>{formatEtb(deliveryFee)}</span>
//                 </div>
//                 <div className="flex justify-between pt-1 text-sm font-black text-[#0B1E40] dark:text-white">
//                   <span>Total</span>
//                   <span>{formatEtb(total)}</span>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </form>
//       </div>
//     </div>
//   );
// }

// export function CustomerPaymentPage() {
//   const navigate = useNavigate();
//   const location = useLocation();
//   const auth = useAuth() || {};
//   const { cart = [], clearCart } = useCart() || {};

//   const draft = location.state || readPaymentDraft() || {};
//   const pageItems =
//     Array.isArray(draft.items) && draft.items.length > 0
//       ? draft.items.map((it, i) => normalizeCartItem(it, i))
//       : cart.map((it, i) => normalizeCartItem(it, i));

//   const subtotal =
//     typeof draft.subtotal === 'number'
//       ? draft.subtotal
//       : pageItems.reduce((sum, it) => sum + it.price * it.qty, 0);
//   const deliveryFee =
//     typeof draft.deliveryFee === 'number'
//       ? draft.deliveryFee
//       : pageItems.length > 0
//       ? 50
//       : 0;
//   const total = typeof draft.total === 'number' ? draft.total : subtotal + deliveryFee;
//   const address =
//     draft.deliveryAddress ||
//     auth?.user?.address ||
//     getStoredUser()?.address ||
//     'Bole Medhanialem, Addis Ababa';

//   const [paymentMethod, setPaymentMethod] = useState(draft.paymentMethod || 'telebirr');
//   const [selectedBankId, setSelectedBankId] = useState(BANK_ACCOUNTS[0].id);
//   const [payerPhone, setPayerPhone] = useState(auth?.user?.phone || getStoredUser()?.phone || '');
//   const [transactionRef, setTransactionRef] = useState('');
//   const [receiptFile, setReceiptFile] = useState(null);
//   const [receiptPreview, setReceiptPreview] = useState('');
//   const [submitting, setSubmitting] = useState(false);
//   const [errorMsg, setErrorMsg] = useState('');

//   const selectedBank =
//     BANK_ACCOUNTS.find((b) => b.id === selectedBankId) || BANK_ACCOUNTS[0];

//   const handleReceiptChange = (e) => {
//     const file = e.target.files?.[0];
//     e.target.value = '';
//     if (!file) return;
//     setReceiptFile(file);
//     setErrorMsg('');
//     if (file.type.startsWith('image/')) {
//       const reader = new FileReader();
//       reader.onload = () => setReceiptPreview(String(reader.result || ''));
//       reader.readAsDataURL(file);
//     } else {
//       setReceiptPreview('');
//     }
//   };

//   const handlePayNow = async (e) => {
//     e.preventDefault();
//     setErrorMsg('');

//     if (pageItems.length === 0) {
//       setErrorMsg('No items found for payment. Add items from the menu first.');
//       return;
//     }

//     setSubmitting(true);
//     try {
//       const token = getAuthToken();
//       const createdOrder = await verifyAndCreateOrderInDb(token, {
//         items: pageItems,
//         subtotal,
//         deliveryFee,
//         total,
//         address,
//         paymentMethod,
//         bankAccount: paymentMethod === 'bank_transfer' ? selectedBank : null,
//         transactionRef,
//         payerPhone: payerPhone.trim(),
//         receiptFile,
//       });

//       if (typeof clearCart === 'function') {
//         await clearCart();
//       }
//       clearPaymentDraft();
//       window.dispatchEvent(new CustomEvent(ORDERS_UPDATED_EVENT, { detail: createdOrder }));
//       navigate('/customer/order-confirmation', { replace: true, state: { order: createdOrder } });
//     } catch (err) {
//       setErrorMsg(err?.message || 'Payment verification failed.');
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   return (
//     <div className="min-h-screen w-full bg-[#F4F7FC] dark:bg-[#081226] p-4 sm:p-6 font-sans">
//       <div className="max-w-5xl mx-auto space-y-5">
//         <OrderStepBar currentStep={4} />

//         <div className="flex items-center justify-between gap-3">
//           <div className="flex items-center gap-2.5">
//             <button
//               type="button"
//               onClick={() => navigate('/customer/checkout')}
//               className="p-2 rounded-xl bg-white dark:bg-[#0B1E40] border border-blue-100 dark:border-blue-900/60 text-[#0B1E40] dark:text-white hover:bg-[#EFF6FF] dark:hover:bg-[#1E40AF]/40 transition-colors cursor-pointer"
//               aria-label="Back to checkout"
//             >
//               <ArrowLeft size={16} />
//             </button>
//             <div>
//               <h1 className="text-lg font-black text-[#0B1E40] dark:text-white">Step 4: Payment</h1>
//               <p className="text-xs text-slate-600 dark:text-blue-200/80">
//                 Complete payment to proceed to Order Confirmation and My Orders
//               </p>
//             </div>
//           </div>
//         </div>

//         <div className="rounded-2xl bg-gradient-to-r from-[#0B1E40] via-[#1E40AF] to-[#1D4ED8] text-white p-5 flex items-center justify-between shadow-md">
//           <div>
//             <div className="text-[11px] font-bold uppercase tracking-wider text-blue-100">Total Amount</div>
//             <div className="text-2xl font-black mt-0.5">{formatEtb(total)}</div>
//             <div className="text-xs text-blue-100 mt-1 flex items-center gap-1.5">
//               <MapPin size={13} />
//               <span>{address}</span>
//             </div>
//           </div>
//           <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
//             <Wallet size={22} />
//           </div>
//         </div>

//         <form onSubmit={handlePayNow} className="grid grid-cols-1 md:grid-cols-12 gap-5">
//           <div className="md:col-span-7 space-y-4">
//             <div className="bg-white dark:bg-[#0B1E40] rounded-2xl p-4 border border-blue-100 dark:border-blue-900/50 space-y-2.5 shadow-2xs">
//               <div className="text-xs font-extrabold text-[#0B1E40] dark:text-white">
//                 Choose Payment Method
//               </div>

//               {[
//                 { id: 'telebirr', label: 'Telebirr', sub: 'Pay with Telebirr' },
//                 { id: 'cbe_birr', label: 'CBE Birr', sub: 'Pay with CBE Birr' },
//                 { id: 'cash', label: 'Cash', sub: 'Pay with cash on delivery' },
//                 { id: 'bank_transfer', label: 'Bank Transfer', sub: 'CBE / Awash Bank transfer receipt' },
//               ].map((m) => {
//                 const selected = paymentMethod === m.id;
//                 return (
//                   <button
//                     key={m.id}
//                     type="button"
//                     onClick={() => {
//                       setPaymentMethod(m.id);
//                       setErrorMsg('');
//                     }}
//                     className={`w-full flex items-center justify-between p-3 rounded-xl border text-left transition-all cursor-pointer ${
//                       selected
//                         ? 'border-[#1D4ED8] bg-[#EFF6FF] dark:bg-[#1E40AF]/40'
//                         : 'border-blue-100/80 dark:border-blue-900/40 bg-white dark:bg-[#081226]/60 hover:bg-[#F8FAFF] dark:hover:bg-[#1E40AF]/20'
//                     }`}
//                   >
//                     <div className="flex items-center gap-3">
//                       <span
//                         className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
//                           selected ? 'border-[#1D4ED8]' : 'border-slate-400'
//                         }`}
//                       >
//                         {selected && <span className="w-2 h-2 rounded-full bg-[#1D4ED8]" />}
//                       </span>
//                       <div>
//                         <div className="text-xs font-extrabold text-[#0B1E40] dark:text-white flex items-center gap-1.5">
//                           {m.id === 'cash' && <Banknote size={14} className="text-[#1D4ED8] dark:text-blue-300" />}
//                           <span>{m.label}</span>
//                         </div>
//                         <div className="text-[11px] text-slate-500 dark:text-blue-200/75">{m.sub}</div>
//                       </div>
//                     </div>
//                   </button>
//                 );
//               })}
//             </div>

//             {errorMsg && (
//               <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-300 text-xs font-bold">
//                 {errorMsg}
//               </div>
//             )}

//             <div className="bg-white dark:bg-[#0B1E40] rounded-2xl p-4 border border-blue-100 dark:border-blue-900/50 space-y-3 shadow-2xs">
//               {paymentMethod === 'cash' ? (
//                 <div className="space-y-1 text-xs">
//                   <div className="font-extrabold text-[#0B1E40] dark:text-white flex items-center gap-1.5">
//                     <Banknote size={15} className="text-[#1D4ED8] dark:text-blue-300" />
//                     <span>Cash Payment</span>
//                   </div>
//                   <p className="text-slate-600 dark:text-blue-100/80">
//                     Pay <span className="font-extrabold text-[#0B1E40] dark:text-white">{formatEtb(total)}</span> in cash when your order arrives. No transaction reference is required.
//                   </p>
//                 </div>
//               ) : (
//                 <>
//                   {paymentMethod === 'bank_transfer' && (
//                     <div className="space-y-2.5">
//                       <div className="grid grid-cols-2 gap-2">
//                         {BANK_ACCOUNTS.map((bank) => (
//                           <button
//                             key={bank.id}
//                             type="button"
//                             onClick={() => setSelectedBankId(bank.id)}
//                             className={`p-2.5 rounded-xl border text-left text-xs font-bold cursor-pointer ${
//                               selectedBankId === bank.id
//                                 ? 'border-[#1D4ED8] bg-[#EFF6FF] dark:bg-[#1E40AF]/40 text-[#1D4ED8] dark:text-white'
//                                 : 'border-blue-100 dark:border-blue-900/50 text-[#0B1E40] dark:text-blue-100'
//                             }`}
//                           >
//                             {bank.id === 'cbe_bank' ? 'CBE Bank' : 'Awash Bank'}
//                           </button>
//                         ))}
//                       </div>

//                       <div className="p-3 rounded-xl bg-[#F4F7FC] dark:bg-[#081226] border border-blue-100 dark:border-blue-900/50 space-y-1 text-xs">
//                         <div className="font-extrabold text-[#0B1E40] dark:text-white">{selectedBank.label}</div>
//                         <div className="text-slate-600 dark:text-blue-200/80">
//                           Account Name:{' '}
//                           <span className="font-bold text-[#0B1E40] dark:text-white">{selectedBank.accountName}</span>
//                         </div>
//                         <div className="text-slate-600 dark:text-blue-200/80">
//                           Account Number:{' '}
//                           <span className="font-black text-[#1D4ED8] dark:text-blue-300 select-all">
//                             {selectedBank.accountNumber}
//                           </span>
//                         </div>
//                       </div>

//                       <div>
//                         <label className="block text-xs font-bold text-[#0B1E40] dark:text-white mb-1">
//                           Upload Payment Receipt
//                         </label>
//                         <label className="flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl border border-dashed border-[#1D4ED8]/60 bg-[#F4F7FC] dark:bg-[#081226] hover:bg-[#EFF6FF] dark:hover:bg-[#1E40AF]/20 cursor-pointer text-center">
//                           <Upload size={16} className="text-[#1D4ED8] dark:text-blue-300" />
//                           <span className="text-xs font-bold text-[#0B1E40] dark:text-white">
//                             {receiptFile ? receiptFile.name : 'Choose receipt image or PDF'}
//                           </span>
//                           <input
//                             type="file"
//                             accept="image/*,application/pdf"
//                             onChange={handleReceiptChange}
//                             className="hidden"
//                           />
//                         </label>
//                         {receiptPreview && (
//                           <img
//                             src={receiptPreview}
//                             alt="Receipt preview"
//                             className="w-full h-28 object-cover rounded-xl border border-blue-100 dark:border-blue-900/50 mt-2"
//                           />
//                         )}
//                       </div>
//                     </div>
//                   )}

//                   {(paymentMethod === 'telebirr' || paymentMethod === 'cbe_birr') && (
//                     <div>
//                       <label className="block text-xs font-bold text-[#0B1E40] dark:text-white mb-1">
//                         {paymentMethod === 'telebirr' ? 'Telebirr Phone Number' : 'CBE Birr Phone Number'}
//                       </label>
//                       <input
//                         type="tel"
//                         required
//                         value={payerPhone}
//                         onChange={(e) => setPayerPhone(e.target.value)}
//                         placeholder="+251 9..."
//                         className="w-full px-3 py-2 rounded-xl border border-blue-100 dark:border-blue-900/60 bg-[#F4F7FC] dark:bg-[#081226] text-xs text-[#0B1E40] dark:text-white focus:outline-none focus:border-[#1D4ED8]"
//                       />
//                     </div>
//                   )}

//                   <div>
//                     <label className="block text-xs font-bold text-[#0B1E40] dark:text-white mb-1">
//                       {paymentMethod === 'telebirr'
//                         ? 'Transaction Reference (10 chars, e.g. CG84K2M91P)'
//                         : paymentMethod === 'cbe_birr'
//                         ? 'Transaction Reference (FT + 10–12 chars, e.g. FT2633689104)'
//                         : 'Transfer Reference (8–16 chars, e.g. FT2633690142)'}
//                     </label>
//                     <input
//                       type="text"
//                       required={paymentMethod === 'telebirr' || paymentMethod === 'cbe_birr'}
//                       value={transactionRef}
//                       onChange={(e) => setTransactionRef(e.target.value)}
//                       placeholder={paymentMethod === 'telebirr' ? 'CG84K2M91P' : 'FT2633689104'}
//                       className="w-full px-3 py-2 rounded-xl border border-blue-100 dark:border-blue-900/60 bg-[#F4F7FC] dark:bg-[#081226] text-xs font-semibold uppercase text-[#0B1E40] dark:text-white focus:outline-none focus:border-[#1D4ED8]"
//                     />
//                   </div>
//                 </>
//               )}

//               <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-blue-200/75 pt-1">
//                 <ShieldCheck size={14} className="text-[#1D4ED8] dark:text-blue-300 shrink-0" />
//                 <span>Payment is verified before creating your order.</span>
//               </div>

//               <button
//                 type="submit"
//                 disabled={submitting || pageItems.length === 0}
//                 className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-50 text-white text-xs font-extrabold py-3 shadow-sm transition-colors cursor-pointer"
//               >
//                 <span>
//                   {submitting
//                     ? 'Verifying Payment...'
//                     : paymentMethod === 'cash'
//                     ? 'Pay Now (Cash) →'
//                     : 'Pay Now →'}
//                 </span>
//               </button>
//             </div>
//           </div>

//           <div className="md:col-span-5">
//             <div className="bg-white dark:bg-[#0B1E40] rounded-2xl p-4 border border-blue-100 dark:border-blue-900/50 space-y-3 shadow-2xs">
//               <div className="flex items-center justify-between">
//                 <span className="text-xs font-extrabold text-[#0B1E40] dark:text-white">Order Summary</span>
//                 <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#1D4ED8] dark:text-blue-300">
//                   <ShoppingBag size={12} />
//                   {pageItems.length} {pageItems.length === 1 ? 'item' : 'items'}
//                 </span>
//               </div>

//               <div className="space-y-2.5 max-h-64 overflow-y-auto">
//                 {pageItems.map((item) => (
//                   <div key={item.id} className="flex items-center justify-between gap-2 text-xs">
//                     <div className="flex items-center gap-2.5 min-w-0">
//                       <img
//                         src={item.image}
//                         alt={item.name}
//                         className="w-10 h-10 rounded-lg object-cover shrink-0 border border-blue-100 dark:border-blue-900/50"
//                       />
//                       <div className="min-w-0">
//                         <div className="font-bold text-[#0B1E40] dark:text-white truncate">{item.name}</div>
//                         <div className="text-[11px] text-slate-500 dark:text-blue-200/75">Qty: {item.qty}</div>
//                       </div>
//                     </div>
//                     <span className="font-bold text-[#0B1E40] dark:text-white shrink-0">
//                       {formatEtb(item.price * item.qty)}
//                     </span>
//                   </div>
//                 ))}
//               </div>

//               <div className="pt-2.5 border-t border-blue-100 dark:border-blue-900/50 space-y-1.5 text-xs">
//                 <div className="flex justify-between text-slate-500 dark:text-blue-200/80">
//                   <span>Subtotal</span>
//                   <span>{formatEtb(subtotal)}</span>
//                 </div>
//                 <div className="flex justify-between text-slate-500 dark:text-blue-200/80">
//                   <span>Delivery Fee</span>
//                   <span>{formatEtb(deliveryFee)}</span>
//                 </div>
//                 <div className="flex justify-between pt-1 text-sm font-black text-[#0B1E40] dark:text-white">
//                   <span>Total</span>
//                   <span>{formatEtb(total)}</span>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </form>
//       </div>
//     </div>
//   );
// }

// export function CustomerOrderConfirmationPage() {
//   const navigate = useNavigate();
//   const location = useLocation();
//   const order = location.state?.order || readLastConfirmedOrder() || readCachedOrders()[0] || null;

//   return (
//     <div className="min-h-screen w-full bg-[#F4F7FC] dark:bg-[#081226] p-4 sm:p-6 font-sans">
//       <div className="max-w-3xl mx-auto space-y-5">
//         <OrderStepBar currentStep={5} />

//         <div className="bg-white dark:bg-[#0B1E40] rounded-2xl border border-blue-100 dark:border-blue-900/50 p-6 sm:p-8 text-center space-y-4 shadow-2xs">
//           <div className="w-14 h-14 rounded-2xl bg-[#EFF6FF] dark:bg-[#1E40AF]/40 text-[#1D4ED8] dark:text-blue-300 flex items-center justify-center mx-auto">
//             <CheckCircle2 size={30} />
//           </div>

//           <div>
//             <h1 className="text-xl font-black text-[#0B1E40] dark:text-white">
//               Step 5: Order & Payment Confirmed
//             </h1>
//             <p className="text-xs text-slate-500 dark:text-blue-200/75 mt-1">
//               Your order has been created and added to My Orders.
//             </p>
//           </div>

//           {order && (
//             <div className="text-left bg-[#F4F7FC] dark:bg-[#081226] rounded-2xl border border-blue-100 dark:border-blue-900/50 p-4 space-y-2.5 text-xs">
//               <div className="flex justify-between">
//                 <span className="text-slate-500 dark:text-blue-200/75">Order Number</span>
//                 <span className="font-black text-[#0B1E40] dark:text-white">#{order.orderNumber}</span>
//               </div>
//               <div className="flex justify-between">
//                 <span className="text-slate-500 dark:text-blue-200/75">Payment Status</span>
//                 <span className="font-extrabold text-[#1D4ED8] dark:text-blue-300">
//                   {order.paymentStatus || 'Verified'}
//                 </span>
//               </div>
//               <div className="flex justify-between">
//                 <span className="text-slate-500 dark:text-blue-200/75">Delivery Address</span>
//                 <span className="font-bold text-[#0B1E40] dark:text-white">{order.address}</span>
//               </div>
//               <div className="flex justify-between pt-2 border-t border-blue-100 dark:border-blue-900/50 text-sm font-black text-[#0B1E40] dark:text-white">
//                 <span>Total Paid</span>
//                 <span>{formatEtb(order.total)}</span>
//               </div>
//             </div>
//           )}

//           <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
//             <button
//               type="button"
//               onClick={() => navigate('/customer/orders', { state: { newOrder: order } })}
//               className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-extrabold cursor-pointer"
//             >
//               <span>Step 6: Go to My Orders</span>
//               <ArrowRight size={14} />
//             </button>
//             <button
//               type="button"
//               onClick={() => navigate('/customer/menu')}
//               className="w-full sm:w-auto px-5 py-3 rounded-xl bg-white dark:bg-[#081226] border border-blue-200 dark:border-blue-900 text-[#0B1E40] dark:text-white text-xs font-bold cursor-pointer"
//             >
//               Back to Menu
//             </button>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// export function OrdersPageView() {
//   const navigate = useNavigate();
//   const location = useLocation();
//   const { user } = useAuth() || {};

//   const [orders, setOrders] = useState(() => {
//     const incoming = location.state?.newOrder;
//     const cached = readCachedOrders();
//     return incoming ? [incoming, ...cached.filter((o) => o.id !== incoming.id)] : cached;
//   });
//   const [loading, setLoading] = useState(false);

//   const loadOrders = useCallback(async () => {
//     setLoading(true);
//     try {
//       const token = getAuthToken();
//       const activeUser = resolveUserForRole('customer', user);
//       const dbList = await fetchDbOrders(token, activeUser);
//       setOrders((prev) => {
//         if (dbList.length > 0) {
//           writeCachedOrders(dbList);
//           return dbList;
//         }
//         return prev;
//       });
//     } finally {
//       setLoading(false);
//     }
//   }, [user]);

//   useEffect(() => {
//     loadOrders();
//   }, [loadOrders]);

//   useEffect(() => {
//     const handleSync = (e) => {
//       const created = e?.detail;
//       if (created && created.id) {
//         setOrders((prev) => {
//           const next = [created, ...prev.filter((o) => o.id !== created.id)];
//           writeCachedOrders(next);
//           return next;
//         });
//       }
//       loadOrders();
//     };
//     window.addEventListener(ORDERS_UPDATED_EVENT, handleSync);
//     return () => window.removeEventListener(ORDERS_UPDATED_EVENT, handleSync);
//   }, [loadOrders]);

//   return (
//     <div className="min-h-screen w-full bg-[#F4F7FC] dark:bg-[#081226] p-4 sm:p-6 font-sans">
//       <div className="max-w-5xl mx-auto space-y-5">
//         <OrderStepBar currentStep={6} />

//         <div className="flex items-center justify-between">
//           <div>
//             <h1 className="text-lg font-black text-[#0B1E40] dark:text-white">My Orders</h1>
//             <p className="text-xs text-slate-500 dark:text-blue-200/75">
//               Your placed orders and live delivery status
//             </p>
//           </div>
//           <button
//             type="button"
//             onClick={loadOrders}
//             className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-[#0B1E40] border border-blue-100 dark:border-blue-900/50 text-xs font-bold text-[#0B1E40] dark:text-white hover:bg-[#EFF6FF] cursor-pointer"
//           >
//             <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
//             <span>Refresh</span>
//           </button>
//         </div>

//         {orders.length === 0 ? (
//           <div className="bg-white dark:bg-[#0B1E40] rounded-2xl border border-blue-100 dark:border-blue-900/50 p-10 text-center space-y-3">
//             <Package size={24} className="mx-auto text-slate-400" />
//             <div className="text-sm font-bold text-[#0B1E40] dark:text-white">No orders found</div>
//             <button
//               type="button"
//               onClick={() => navigate('/customer/menu')}
//               className="px-4 py-2 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-bold cursor-pointer"
//             >
//               Browse Menu
//             </button>
//           </div>
//         ) : (
//           <div className="space-y-3">
//             {orders.map((ord) => (
//               <div
//                 key={ord.id}
//                 className="bg-white dark:bg-[#0B1E40] rounded-2xl border border-blue-100 dark:border-blue-900/50 p-4 space-y-3 shadow-2xs"
//               >
//                 <div className="flex items-center justify-between gap-2">
//                   <div>
//                     <div className="text-xs font-black text-[#0B1E40] dark:text-white">#{ord.orderNumber}</div>
//                     <div className="text-[11px] text-slate-400">{ord.createdAt}</div>
//                   </div>
//                   <span className="px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-[#EFF6FF] dark:bg-[#1E40AF]/40 text-[#1D4ED8] dark:text-blue-200">
//                     {ord.status}
//                   </span>
//                 </div>

//                 <div className="divide-y divide-blue-50 dark:divide-blue-900/40">
//                   {ord.items.map((food) => (
//                     <div key={food.id} className="py-2 flex items-center justify-between gap-3 text-xs">
//                       <div className="flex items-center gap-2.5 min-w-0">
//                         <img
//                           src={food.image}
//                           alt={food.name}
//                           className="w-11 h-11 rounded-xl object-cover shrink-0 border border-blue-100 dark:border-blue-900/50"
//                         />
//                         <div className="min-w-0">
//                           <div className="font-bold text-[#0B1E40] dark:text-white truncate">{food.name}</div>
//                           <div className="text-[11px] text-slate-500 dark:text-blue-200/75">Qty: {food.qty}</div>
//                         </div>
//                       </div>
//                       <span className="font-bold text-[#0B1E40] dark:text-blue-100 shrink-0">
//                         {formatEtb(food.price * food.qty)}
//                       </span>
//                     </div>
//                   ))}
//                 </div>

//                 <div className="pt-2.5 border-t border-blue-100 dark:border-blue-900/50 flex items-center justify-between text-xs">
//                   <div className="font-black text-[#0B1E40] dark:text-white">{formatEtb(ord.total)}</div>
//                   <button
//                     type="button"
//                     onClick={() => navigate(`/customer/track?orderId=${encodeURIComponent(ord.id)}`)}
//                     className="inline-flex items-center gap-1 font-bold text-[#1D4ED8] dark:text-blue-300 hover:underline cursor-pointer"
//                   >
//                     <span>Track Order</span>
//                     <ArrowRight size={13} />
//                   </button>
//                 </div>
//               </div>
//             ))}
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }

// // ==========================================
// // 8. PORTAL LAYOUTS & APP LAYOUT
// // ==========================================
// export function CustomerLayout({ children }) {
//   const navigate = useNavigate();
//   const [mobileOpen, setMobileOpen] = useState(false);

//   return (
//     <div className="min-h-screen flex bg-[#F4F7FC] dark:bg-[#081226] text-[#0B1E40] dark:text-white">
//       <ResponsiveSidebar isOpen={mobileOpen} onClose={() => setMobileOpen(false)}>
//         <CustomerSidebarContent onCloseMobile={() => setMobileOpen(false)} />
//       </ResponsiveSidebar>

//       <div className="flex-1 min-w-0 flex flex-col">
//         <CustomerHeader
//           onOpenCart={() => navigate('/customer/cart')}
//           onOpenMobileMenu={() => setMobileOpen(true)}
//         />
//         <main className="flex-1 min-w-0">{children || <Outlet />}</main>
//       </div>
//     </div>
//   );
// }

// export function StaffLayout({ role, children }) {
//   const [mobileOpen, setMobileOpen] = useState(false);
//   const portal = PORTALS[role];

//   return (
//     <div className="min-h-screen flex bg-[#F4F7FC] dark:bg-[#081226] text-[#0B1E40] dark:text-white">
//       <ResponsiveSidebar isOpen={mobileOpen} onClose={() => setMobileOpen(false)}>
//         <StaffSidebarContent role={role} onCloseMobile={() => setMobileOpen(false)} />
//       </ResponsiveSidebar>

//       <div className="flex-1 min-w-0 flex flex-col">
//         <PortalHeader
//           title={portal?.portalTitle || 'Portal'}
//           subtitle={portal?.subtitle || ''}
//           roleName={portal?.roleName || role}
//           onOpenMobileMenu={() => setMobileOpen(true)}
//         />
//         <main className="flex-1 min-w-0">{children || <Outlet />}</main>
//       </div>
//     </div>
//   );
// }

// export function AdminLayout({ children }) {
//   return <StaffLayout role="admin">{children}</StaffLayout>;
// }

// export function CashierLayout({ children }) {
//   return <StaffLayout role="cashier">{children}</StaffLayout>;
// }

// export function KitchenLayout({ children }) {
//   return <StaffLayout role="kitchen">{children}</StaffLayout>;
// }

// export function ManagerLayout({ children }) {
//   return <StaffLayout role="manager">{children}</StaffLayout>;
// }

// export function WaiterLayout({ children }) {
//   return <StaffLayout role="waiter">{children}</StaffLayout>;
// }

// export function AppLayout({ role }) {
//   const { user } = useAuth() || {};
//   const location = useLocation();

//   const resolvedRole = (() => {
//     if (role && PORTALS[role]) return role;
//     if (role === 'customer') return 'customer';
//     const path = location.pathname;
//     if (path.startsWith('/admin')) return 'admin';
//     if (path.startsWith('/cashier')) return 'cashier';
//     if (path.startsWith('/kitchen')) return 'kitchen';
//     if (path.startsWith('/manager')) return 'manager';
//     if (path.startsWith('/waiter')) return 'waiter';
//     if (path.startsWith('/customer')) return 'customer';
//     const uRole = String(user?.role || getStoredUser()?.role || 'customer').toLowerCase();
//     return PORTALS[uRole] ? uRole : 'customer';
//   })();

//   if (resolvedRole === 'customer') {
//     return (
//       <ThemeLayout>
//         <CustomerLayout>
//           <Outlet />
//         </CustomerLayout>
//       </ThemeLayout>
//     );
//   }

//   return (
//     <ThemeLayout>
//       <StaffLayout role={resolvedRole}>
//         <Outlet />
//       </StaffLayout>
//     </ThemeLayout>
//   );
// }

// export {
//   readResume,
//   clearResume,
//   extractToken,
//   extractUser,
//   hasValidCustomerSession,
//   authRequest,
//   fetchDbCart,
//   saveDbCart,
//   getInitialsFromName,
// };













import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useLocation, Outlet } from 'react-router-dom';
import {
  Home,
  Utensils,
  Grid,
  Tag,
  ShoppingBag,
  Heart,
  Clock,
  User,
  BookOpen,
  HelpCircle,
  Gift,
  Search,
  Bell,
  X,
  Minus,
  Plus,
  Trash2,
  CreditCard,
  ArrowRight,
  CheckCircle2,
  LayoutDashboard,
  ChefHat,
  Receipt,
  Users,
  Sun,
  Moon,
  UtensilsCrossed,
  Settings as SettingsIcon,
  Calendar,
  UserCheck,
  UserCog,
  Boxes,
  Truck,
  BarChart3,
  History,
  Store,
  DollarSign,
  FileText,
  AlertTriangle,
  Menu as MenuIcon,
  CheckSquare,
  RotateCcw,
  Printer,
  LogOut,
  ChevronDown,
  Camera,
  RefreshCw,
  ArrowLeft,
  MapPin,
  ShieldCheck,
  Upload,
  Package,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Phone,
  Banknote,
  Wallet,
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import ThemeLayout from './ThemeLayout';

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
    dashboardPath: '/admin/panel/dashboard',
    profilePath: '/admin/panel/settings',
    settingsPath: '/admin/panel/settings',
    sections: [
      {
        title: null,
        items: [
          { label: 'Dashboard', icon: LayoutDashboard, path: '/admin/panel/dashboard' },
        ],
      },
      {
        title: 'MANAGEMENT',
        items: [
          { label: 'Users & Roles', icon: Users, path: '/admin/panel/users-and-roles' },
          { label: 'Restaurants', icon: Store, path: '/admin/panel/restaurants' },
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
        items: [
          { label: 'Settings', icon: SettingsIcon, path: '/admin/panel/settings' },
        ],
      },
    ],
  },

  cashier: {
    roleName: 'Cashier',
    portalTitle: 'Cashier Portal',
    subtitle: 'POS Billing & Transactions',
    brandName: 'RestoCashier',
    brandIcon: DollarSign,
    dashboardPath: '/cashier/dashboard',
    profilePath: '/cashier/settings',
    settingsPath: '/cashier/settings',
    sections: [
      {
        title: null,
        items: [
          { label: 'Dashboard', icon: LayoutDashboard, path: '/cashier/dashboard' },
        ],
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
    dashboardPath: '/kitchen/dashboard',
    profilePath: '/kitchen/settings',
    settingsPath: '/kitchen/settings',
    sections: [
      {
        title: null,
        items: [
          { label: 'Dashboard', icon: LayoutDashboard, path: '/kitchen/dashboard' },
        ],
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
        items: [
          { label: 'Settings', icon: SettingsIcon, path: '/kitchen/settings' },
        ],
      },
    ],
  },

  manager: {
    roleName: 'Manager',
    portalTitle: 'Manager Portal',
    subtitle: 'Operations & Staff Planning',
    brandName: 'RestoManager',
    brandIcon: UserCheck,
    dashboardPath: '/manager/dashboard',
    profilePath: '/manager/settings',
    settingsPath: '/manager/settings',
    sections: [
      {
        title: null,
        items: [
          { label: 'Dashboard', icon: LayoutDashboard, path: '/manager/dashboard' },
        ],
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
          { label: 'Refunds', icon: RotateCcw, path: '/manager/refunds' },
          { label: 'Analytics', icon: BarChart3, path: '/manager/analytics' },
          { label: 'Activity Log', icon: History, path: '/manager/activity-log' },
        ],
      },
      {
        title: 'OTHER',
        items: [
          { label: 'Settings', icon: SettingsIcon, path: '/manager/settings' },
        ],
      },
    ],
  },

  waiter: {
    roleName: 'Waiter',
    portalTitle: 'Waiter Portal',
    subtitle: 'Table Service & Ordering',
    brandName: 'RestoWaiter',
    brandIcon: Utensils,
    dashboardPath: '/waiter/dashboard',
    profilePath: '/waiter/profile',
    settingsPath: '/waiter/settings',
    sections: [
      {
        title: null,
        items: [
          { label: 'Dashboard', icon: LayoutDashboard, path: '/waiter/dashboard' },
        ],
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

const FLOW_STEPS = [
  { num: 1, label: 'Cart', path: '/customer/cart' },
  { num: 2, label: 'Login', path: '/customer/auth' },
  { num: 3, label: 'Payment', path: '/customer/payment' },
  { num: 4, label: 'Complete', path: '/customer/order-confirmation' },
];

const isPathActive = (current, itemPath) =>
  current === itemPath || (itemPath !== '/customer' && current.startsWith(itemPath + '/'));

// ==========================================
// SHARED AUTH, CART, ORDER & PAYMENT HELPERS
// ==========================================
const RAW_API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const API_BASE = RAW_API.endsWith('/api') ? RAW_API : `${RAW_API.replace(/\/+$/, '')}/api`;
const API_ORIGIN = API_BASE.replace(/\/api\/?$/, '');
const RESUME_KEY = 'resto_resume_checkout';
const PAYMENT_DRAFT_KEY = 'resto_payment_draft';
const LAST_ORDER_KEY = 'resto_last_confirmed_order';
const ORDERS_CACHE_KEY = 'resto_my_orders_cache';
const ROLE_PROFILES_KEY = 'resto_role_profiles';
const PROFILE_UPDATED_EVENT = 'resto:profile-updated';
const NOTIFICATIONS_UPDATED_EVENT = 'resto:notifications-updated';
const ORDERS_UPDATED_EVENT = 'resto:orders-updated';

const BANK_ACCOUNTS = [
  {
    id: 'cbe_bank',
    label: 'Commercial Bank of Ethiopia (CBE)',
    accountName: 'RestoAdmin Hospitality PLC',
    accountNumber: '1000482910472',
    branch: 'Bole Medhanialem Branch',
  },
  {
    id: 'awash_bank',
    label: 'Awash Bank',
    accountName: 'RestoAdmin Hospitality PLC',
    accountNumber: '01308192044500',
    branch: 'Addis Ababa Main',
  },
];

function getInitialsFromName(rawName, fallbackRole = 'customer') {
  const cleaned = String(rawName || '').trim();
  if (cleaned) {
    const parts = cleaned.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      const firstInitial = parts[0][0] || '';
      const lastInitial = parts[parts.length - 1][0] || '';
      return `${firstInitial}${lastInitial}`.toUpperCase();
    }
    if (parts[0].length >= 2) {
      return parts[0].slice(0, 2).toUpperCase();
    }
    return parts[0][0].toUpperCase();
  }
  return fallbackRole === 'customer' ? 'CU' : String(fallbackRole || 'U').slice(0, 2).toUpperCase();
}

function validatePaymentReference(method, rawRef) {
  const cleaned = String(rawRef || '').trim().toUpperCase().replace(/\s+/g, '');
  if (method === 'telebirr') {
    if (!/^[A-Z0-9]{10}$/.test(cleaned)) {
      return {
        ok: false,
        cleaned,
        message: 'Telebirr reference must be 10 alphanumeric characters (e.g. CG84K2M91P).',
      };
    }
    return { ok: true, cleaned };
  }
  if (method === 'cbe_birr') {
    if (!/^FT[A-Z0-9]{10,12}$/.test(cleaned)) {
      return {
        ok: false,
        cleaned,
        message: 'CBE Birr reference must start with FT followed by 10–12 characters (e.g. FT2633689104).',
      };
    }
    return { ok: true, cleaned };
  }
  if (method === 'bank_transfer') {
    if (!/^[A-Z0-9]{8,16}$/.test(cleaned)) {
      return {
        ok: false,
        cleaned,
        message: 'Bank transfer reference must be 8–16 alphanumeric characters (e.g. FT2633690142).',
      };
    }
    return { ok: true, cleaned };
  }
  return { ok: true, cleaned };
}

function resolveMediaUrl(url) {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:')
  ) {
    return trimmed;
  }
  const cleanPath = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return `${API_ORIGIN}${cleanPath}`;
}

function readResume() {
  try {
    return JSON.parse(sessionStorage.getItem(RESUME_KEY) || 'null');
  } catch {
    return null;
  }
}

function writeResume(data) {
  try {
    sessionStorage.setItem(RESUME_KEY, JSON.stringify(data));
  } catch {
    // ignore storage errors
  }
}

function clearResume() {
  try {
    sessionStorage.removeItem(RESUME_KEY);
  } catch {
    // ignore storage errors
  }
}

function writePaymentDraft(data) {
  try {
    sessionStorage.setItem(PAYMENT_DRAFT_KEY, JSON.stringify(data));
  } catch {
    // ignore storage errors
  }
}

function readPaymentDraft() {
  try {
    return JSON.parse(sessionStorage.getItem(PAYMENT_DRAFT_KEY) || 'null');
  } catch {
    return null;
  }
}

function clearPaymentDraft() {
  try {
    sessionStorage.removeItem(PAYMENT_DRAFT_KEY);
  } catch {
    // ignore storage errors
  }
}

function readCachedOrders() {
  try {
    const parsed = JSON.parse(localStorage.getItem(ORDERS_CACHE_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeCachedOrders(list) {
  try {
    localStorage.setItem(ORDERS_CACHE_KEY, JSON.stringify(list.slice(0, 40)));
  } catch {
    // ignore storage errors
  }
}

function saveLastConfirmedOrder(order) {
  try {
    sessionStorage.setItem(LAST_ORDER_KEY, JSON.stringify(order));
  } catch {
    // ignore storage errors
  }
}

function readLastConfirmedOrder() {
  try {
    return JSON.parse(sessionStorage.getItem(LAST_ORDER_KEY) || 'null');
  } catch {
    return null;
  }
}

function getAuthToken() {
  return (
    localStorage.getItem('token') ||
    localStorage.getItem('accessToken') ||
    localStorage.getItem('authToken') ||
    sessionStorage.getItem('token') ||
    sessionStorage.getItem('accessToken') ||
    ''
  );
}

function getStoredUser() {
  try {
    return JSON.parse(
      localStorage.getItem('user') || sessionStorage.getItem('user') || 'null'
    );
  } catch {
    return null;
  }
}

function readRoleProfilesMap() {
  try {
    const parsed = JSON.parse(localStorage.getItem(ROLE_PROFILES_KEY) || '{}');
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveRoleProfile(roleKey, userObj) {
  if (!roleKey || !userObj || typeof userObj !== 'object') return;
  const normalizedRole = String(roleKey).toLowerCase();
  try {
    const map = readRoleProfilesMap();
    map[normalizedRole] = {
      ...(map[normalizedRole] || {}),
      ...userObj,
      role: normalizedRole,
    };
    localStorage.setItem(ROLE_PROFILES_KEY, JSON.stringify(map));
  } catch {
    // ignore storage errors
  }
}

function getRoleProfile(roleKey) {
  if (!roleKey) return null;
  const normalizedRole = String(roleKey).toLowerCase();
  const map = readRoleProfilesMap();
  return map[normalizedRole] || null;
}

function persistStoredUser(nextUser) {
  if (!nextUser || typeof nextUser !== 'object') return;
  const roleKey = String(nextUser.role || 'customer').toLowerCase();
  saveRoleProfile(roleKey, nextUser);
  try {
    if (localStorage.getItem('user') !== null) {
      localStorage.setItem('user', JSON.stringify(nextUser));
    } else if (sessionStorage.getItem('user') !== null) {
      sessionStorage.setItem('user', JSON.stringify(nextUser));
    } else {
      localStorage.setItem('user', JSON.stringify(nextUser));
    }
  } catch {
    // ignore storage errors
  }
}

function emitProfileUpdated(userObj) {
  if (!userObj) return;
  persistStoredUser(userObj);
  window.dispatchEvent(new CustomEvent(PROFILE_UPDATED_EVENT, { detail: userObj }));
}

function buildAuthHeaders(token, isMultipart = false) {
  const headers = {};
  if (!isMultipart) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

function extractToken(payload) {
  if (!payload || typeof payload !== 'object') return '';
  return (
    payload.token ||
    payload.accessToken ||
    payload.jwt ||
    payload.data?.token ||
    payload.data?.accessToken ||
    payload.data?.jwt ||
    payload.data?.tokens?.accessToken ||
    payload.tokens?.accessToken ||
    ''
  );
}

function extractUser(payload, fallback = {}) {
  const rawUser =
    payload?.user ||
    payload?.customer ||
    payload?.data?.user ||
    payload?.data?.customer ||
    payload?.data ||
    (payload?.email || payload?.id || payload?._id ? payload : null);

  if (rawUser && typeof rawUser === 'object' && !Array.isArray(rawUser)) {
    const mergedName =
      rawUser.name ||
      rawUser.full_name ||
      rawUser.fullName ||
      [rawUser.first_name || rawUser.firstName, rawUser.last_name || rawUser.lastName]
        .filter(Boolean)
        .join(' ') ||
      fallback.name ||
      '';
    const mergedAvatar = resolveMediaUrl(
      rawUser.avatar ||
        rawUser.avatar_url ||
        rawUser.photo_url ||
        rawUser.profile_image ||
        rawUser.profileImage ||
        rawUser.image ||
        fallback.avatar ||
        fallback.avatar_url ||
        ''
    );
    return {
      ...fallback,
      ...rawUser,
      name: mergedName,
      avatar: mergedAvatar,
      avatar_url: mergedAvatar,
      role: String(rawUser.role || fallback.role || 'customer').toLowerCase(),
    };
  }
  const fallbackAvatar = resolveMediaUrl(
    fallback.avatar || fallback.avatar_url || fallback.photo_url || fallback.image || ''
  );
  return {
    ...fallback,
    avatar: fallbackAvatar,
    avatar_url: fallbackAvatar,
    role: String(fallback.role || 'customer').toLowerCase(),
  };
}

function matchesRole(userObj, targetRole) {
  if (!userObj) return false;
  const uRole = String(userObj.role || '').toLowerCase();
  if (!uRole) return false;
  if (targetRole === 'customer') {
    return ['customer', 'user', 'client'].includes(uRole);
  }
  return uRole === targetRole;
}

function resolveUserForRole(targetRole, authUser) {
  const normalizedTarget = String(targetRole || 'customer').toLowerCase();
  const stored = getStoredUser();
  const savedForRole = getRoleProfile(normalizedTarget);

  if (matchesRole(authUser, normalizedTarget)) {
    return { ...(savedForRole || {}), ...authUser, role: normalizedTarget };
  }
  if (matchesRole(stored, normalizedTarget)) {
    return { ...(savedForRole || {}), ...stored, role: normalizedTarget };
  }
  if (savedForRole) {
    return { ...savedForRole, role: normalizedTarget };
  }
  if (normalizedTarget === 'customer') {
    return {
      name: 'Customer Account',
      email: 'customer@resto.com',
      role: 'customer',
    };
  }
  return {
    name: PORTALS[normalizedTarget]?.roleName || 'User',
    email: `${normalizedTarget}@resto.com`,
    role: normalizedTarget,
  };
}

function normalizeCartItem(item, index = 0) {
  const rawId =
    item.menu_item_id ?? item.menuItemId ?? item.id ?? item._id ?? `item-${index}`;
  const qty = Math.max(1, Number(item.qty ?? item.quantity ?? 1));
  const price = Number(item.price ?? item.unit_price ?? 0);
  return {
    ...item,
    id: rawId,
    menu_item_id: item.menu_item_id ?? item.menuItemId ?? rawId,
    name: item.name || item.title || 'Dish',
    price,
    qty,
    image: resolveMediaUrl(item.image || item.image_url) || '/assets/food-placeholders/food-burger.png',
  };
}

function formatEtb(amount) {
  const num = Number(amount || 0);
  const formatted = Number.isInteger(num)
    ? num.toLocaleString('en-US')
    : num.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
  return `ETB ${formatted}`;
}

function hasValidCustomerSession(contextUser) {
  const token = getAuthToken();
  if (!token) return false;
  const activeUser = contextUser || getStoredUser();
  if (
    activeUser?.role &&
    !['customer', 'user', 'client'].includes(String(activeUser.role).toLowerCase())
  ) {
    return false;
  }
  return true;
}

async function authRequest(path, body) {
  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error('Cannot reach the server. Is the backend running?');
  }
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(
      res.status === 409
        ? json.message || 'An account with this email or phone already exists. Please log in.'
        : json.message || json.error || `Request failed (${res.status})`
    );
    err.status = res.status;
    throw err;
  }
  return json;
}

async function fetchDbCart(token) {
  if (!token) return null;
  const res = await fetch(`${API_BASE}/cart`, {
    headers: buildAuthHeaders(token),
  });
  if (res.status === 404 || res.status === 401) return null;
  if (!res.ok) return null;
  const json = await res.json().catch(() => ({}));
  const raw =
    json?.data?.items ||
    json?.items ||
    json?.cart ||
    (Array.isArray(json?.data) ? json.data : []);
  if (!Array.isArray(raw)) return [];
  return raw.map(normalizeCartItem);
}

async function saveDbCart(token, items) {
  if (!token) return false;
  const res = await fetch(`${API_BASE}/cart`, {
    method: 'PUT',
    headers: buildAuthHeaders(token),
    body: JSON.stringify({
      items: items.map((item, idx) => {
        const norm = normalizeCartItem(item, idx);
        return {
          menu_item_id: norm.menu_item_id,
          name: norm.name,
          price: norm.price,
          qty: norm.qty,
          image: norm.image,
        };
      }),
    }),
  });
  return res.ok;
}

// ==========================================
// ==========================================
// ORDERING WORKFLOW DB HELPERS
// ==========================================
const ORDER_SESSION_TIMEOUT_MS = 30 * 60 * 1000;
const ORDER_ACTIVITY_KEY = 'resto_last_activity_at';

function getActiveSessionToken(explicitToken) {
  const token =
    explicitToken ||
    localStorage.getItem('token') ||
    sessionStorage.getItem('token') ||
    '';
  if (!token) return '';

  const rawLast =
    localStorage.getItem(ORDER_ACTIVITY_KEY) ||
    sessionStorage.getItem(ORDER_ACTIVITY_KEY);
  const lastActivity = rawLast ? Number(rawLast) : 0;

  // Treat missing or >30-minute-old activity timestamp as expired
  if (!Number.isFinite(lastActivity) || lastActivity <= 0) {
    return '';
  }
  if (Date.now() - lastActivity >= ORDER_SESSION_TIMEOUT_MS) {
    ['token', 'user', ORDER_ACTIVITY_KEY].forEach((k) => {
      localStorage.removeItem(k);
      sessionStorage.removeItem(k);
    });
    window.dispatchEvent(new CustomEvent('resto:session-expired'));
    return '';
  }

  return token;
}

function touchOrderSessionActivity() {
  const now = String(Date.now());
  if (localStorage.getItem('token') || localStorage.getItem('user')) {
    localStorage.setItem(ORDER_ACTIVITY_KEY, now);
  }
  if (sessionStorage.getItem('token') || sessionStorage.getItem('user')) {
    sessionStorage.setItem(ORDER_ACTIVITY_KEY, now);
  }
}

function formatRelativeTime(raw) {
  if (!raw) return 'Just now';
  if (typeof raw === 'string' && raw.endsWith('ago')) return raw;
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return String(raw);
  const diffSec = Math.max(0, Math.floor((Date.now() - d.getTime()) / 1000));
  if (diffSec < 60) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function normalizeOrderRecord(raw, index = 0) {
  const id = raw.id ?? raw.order_id ?? raw.orderId ?? raw._id ?? `ORD-${1000 + index}`;
  const rawPaymentStatus =
    raw.payment?.payment_status ||
    raw.payment?.status ||
    raw.payment_status ||
    raw.paymentStatus;
  const rawItems =
    raw.items ||
    raw.order_items ||
    raw.orderItems ||
    raw.products ||
    [];
  const items = Array.isArray(rawItems)
    ? rawItems.map((it, i) => ({
        id: it.id ?? it.menu_item_id ?? `${id}-item-${i}`,
        name: it.name || it.title || it.item_name || 'Dish',
        qty: Math.max(1, Number(it.qty ?? it.quantity ?? 1)),
        price: Number(it.price ?? it.unit_price ?? 0),
        image:
          resolveMediaUrl(it.image || it.image_url || it.thumbnail || it.photo) ||
          '/assets/food-placeholders/food-burger.png',
      }))
    : [];

  return {
    id,
    orderNumber: raw.order_number || raw.orderNumber || String(id),
    status: String(raw.status || raw.order_status || 'Processing').trim(),
    paymentMethod: raw.payment_method || raw.paymentMethod || 'telebirr',
    paymentStatus:
      rawPaymentStatus === 'pending'
        ? 'Pending confirmation'
        : rawPaymentStatus === 'pay_at_restaurant'
          ? 'Pay on delivery'
          : rawPaymentStatus === 'completed'
            ? 'Paid'
            : rawPaymentStatus || 'Pending',
    paymentReference: raw.payment_reference || raw.paymentReference || '',
    address: raw.delivery_address || raw.address || 'Bole Medhanialem, Addis Ababa',
    total: Number(raw.total ?? raw.total_amount ?? raw.amount ?? 0),
    createdAt: formatRelativeTime(raw.created_at || raw.createdAt || raw.date || new Date().toISOString()),
    items,
  };
}

async function fetchDbOrders(token, user) {
  const activeToken = getActiveSessionToken(token);
  if (!activeToken) return [];

  const params = new URLSearchParams();
  const uid = user?.id ?? user?.userId ?? user?._id;
  if (uid != null) params.set('userId', String(uid));
  const query = params.toString() ? `?${params.toString()}` : '';

  try {
    const res = await fetch(`${API_BASE}/orders${query}`, {
      credentials: 'include',
      headers: buildAuthHeaders(activeToken),
    });
    if (!res.ok) return [];
    const json = await res.json().catch(() => ({}));
    const list = Array.isArray(json)
      ? json
      : Array.isArray(json?.data)
      ? json.data
      : Array.isArray(json?.orders)
      ? json.orders
      : Array.isArray(json?.data?.orders)
      ? json.data.orders
      : [];
    touchOrderSessionActivity();
    return list.map(normalizeOrderRecord);
  } catch {
    return [];
  }
}

async function verifyAndCreateOrderInDb(token, payload) {
  const activeToken = getActiveSessionToken(token);
  if (!activeToken) {
    throw new Error('Authentication required or 30-minute session expired. Please sign in again.');
  }

  const {
    items,
    subtotal,
    deliveryFee,
    total,
    address,
    paymentMethod,
    bankAccount,
    transactionRef,
    payerPhone,
    receiptFile,
  } = payload;

  let verifiedRef = String(transactionRef || '').trim().toUpperCase().replace(/\s+/g, '');

  if (paymentMethod === 'telebirr' || paymentMethod === 'cbe_birr') {
    const check = validatePaymentReference(paymentMethod, verifiedRef);
    if (!check.ok) {
      throw new Error(check.message);
    }
    verifiedRef = check.cleaned;
  } else if (paymentMethod === 'bank_transfer') {
    if (!receiptFile && !verifiedRef) {
      throw new Error('Please upload a bank transfer receipt or enter a valid reference number.');
    }
    if (verifiedRef) {
      const check = validatePaymentReference('bank_transfer', verifiedRef);
      if (!check.ok) {
        throw new Error(check.message);
      }
      verifiedRef = check.cleaned;
    } else {
      verifiedRef = `RCP-${Date.now().toString().slice(-8)}`;
    }
  } else if (paymentMethod === 'cash') {
    verifiedRef = `CASH-${Date.now().toString().slice(-8)}`;
  }

  // Only call /payments/verify if a receipt or explicit reference needs pre-verification
  if (paymentMethod !== 'cash' && (receiptFile || verifiedRef)) {
    try {
      const res = await fetch(`${API_BASE}/payments/verify`, {
        method: 'POST',
        credentials: 'include',
        headers: buildAuthHeaders(activeToken, false),
        body: JSON.stringify({
          method: paymentMethod,
          amount: total,
          reference: verifiedRef,
          phone: payerPhone,
          bank: bankAccount?.id,
          hasReceipt: Boolean(receiptFile),
        }),
      });
      if (res.status !== 404 && res.status !== 405) {
        const json = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(json.message || json.error || 'Payment verification failed.');
        }
        if (json.verified === false) {
          throw new Error(json.message || 'Payment reference could not be verified.');
        }
        verifiedRef = json.reference || json.transactionId || verifiedRef;
      }
    } catch (err) {
      if (err?.message && !err.message.includes('Failed to fetch')) {
        throw err;
      }
    }
  }

  const orderBody = {
    orderType: 'delivery',
    items: items.map((it) => ({
      menu_item_id: it.menu_item_id ?? it.id,
      name: it.name,
      qty: it.qty,
      quantity: it.qty,
      price: it.price,
      image: it.image,
    })),
    subtotal,
    delivery_fee: deliveryFee,
    total,
    delivery: { address, phone: payerPhone },
    delivery_address: address,
    payment_method: paymentMethod === 'bank_transfer' ? 'mobile_banking' : paymentMethod,
    transaction_reference: verifiedRef,
    bank_account: bankAccount || null,
  };

  if (receiptFile) {
    throw new Error('This backend cannot store uploaded receipts yet. Remove the receipt and submit the transaction reference instead.');
  }

  const res = await fetch(`${API_BASE}/orders`, {
    method: 'POST',
    credentials: 'include',
    headers: buildAuthHeaders(activeToken, false),
    body: JSON.stringify(orderBody),
  });

  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json.message || json.error || 'Could not place order.');
  }

  touchOrderSessionActivity();
  const createdRaw = json?.order || json?.data?.order || json?.data || json;
  const normalized = normalizeOrderRecord(
    {
      ...orderBody,
      ...createdRaw,
      items: createdRaw?.items || orderBody.items,
      total: createdRaw?.total ?? total,
    },
    0
  );
  writeCachedOrders([normalized, ...readCachedOrders().filter((o) => o.id !== normalized.id)]);
  saveLastConfirmedOrder(normalized);
  return normalized;
}

// ==========================================
// DATABASE PROFILE, SETTINGS & NOTIFICATION HELPERS
// ==========================================
function normalizeNotification(item, index = 0) {
  const id = item.id ?? item._id ?? item.notification_id ?? `notif-${index}`;
  const isRead = Boolean(
    item.read ?? item.is_read ?? item.isRead ?? (item.read_at ? true : false)
  );
  return {
    id,
    title: item.title || item.subject || item.type || 'Notification',
    text: item.text || item.message || item.body || item.description || '',
    time: formatRelativeTime(item.time || item.created_at || item.createdAt),
    path: item.path || item.link || item.url || item.action_url || null,
    read: isRead,
  };
}

async function fetchDbNotifications(token, role, user) {
  const activeToken = getActiveSessionToken(token);
  if (!activeToken) return [];

  const params = new URLSearchParams();
  if (role) params.set('role', String(role).toLowerCase());
  const uid = user?.id ?? user?.userId ?? user?._id;
  if (uid != null) params.set('userId', String(uid));
  const query = params.toString() ? `?${params.toString()}` : '';

  try {
    const res = await fetch(`${API_BASE}/notifications${query}`, {
      credentials: 'include',
      headers: buildAuthHeaders(activeToken),
    });
    if (!res.ok) return [];
    const json = await res.json().catch(() => ({}));
    const list = Array.isArray(json)
      ? json
      : Array.isArray(json?.data)
      ? json.data
      : Array.isArray(json?.notifications)
      ? json.notifications
      : Array.isArray(json?.data?.notifications)
      ? json.data.notifications
      : [];
    return list.map(normalizeNotification);
  } catch {
    return [];
  }
}

async function persistNotificationRead(token, id) {
  const activeToken = getActiveSessionToken(token);
  if (!activeToken || !id || String(id).startsWith('notif-')) return;
  try {
    await fetch(`${API_BASE}/notifications/${id}/read`, {
      method: 'PATCH',
      credentials: 'include',
      headers: buildAuthHeaders(activeToken),
    });
  } catch {
    // ignore network error
  }
}

async function persistAllNotificationsRead(token, role, user) {
  const activeToken = getActiveSessionToken(token);
  if (!activeToken) return;
  const body = {
    role: role ? String(role).toLowerCase() : undefined,
    userId: user?.id ?? user?.userId ?? user?._id,
  };
  try {
    await fetch(`${API_BASE}/notifications/read-all`, {
      method: 'PATCH',
      credentials: 'include',
      headers: buildAuthHeaders(activeToken),
      body: JSON.stringify(body),
    });
  } catch {
    // ignore network error
  }
}

async function persistNotificationDelete(token, id) {
  const activeToken = getActiveSessionToken(token);
  if (!activeToken || !id || String(id).startsWith('notif-')) return;
  try {
    await fetch(`${API_BASE}/notifications/${id}`, {
      method: 'DELETE',
      credentials: 'include',
      headers: buildAuthHeaders(activeToken),
    });
  } catch {
    // ignore network error
  }
}

async function fetchDbProfile(token, targetRole, fallbackUser) {
  const activeToken = getActiveSessionToken(token);
  if (!activeToken) return fallbackUser || null;

  const params = targetRole
    ? `?role=${encodeURIComponent(String(targetRole).toLowerCase())}`
    : '';
  try {
    const res = await fetch(`${API_BASE}/auth/me${params}`, {
      credentials: 'include',
      headers: buildAuthHeaders(activeToken),
    });
    if (!res.ok) return fallbackUser || null;
    const json = await res.json().catch(() => ({}));
    const profile = extractUser(json, fallbackUser || {});
    if (profile && (profile.id || profile.email || profile.name)) {
      return profile;
    }
  } catch {
    // ignore network error
  }
  return fallbackUser || null;
}



async function updateDbProfileSettings(token, updates, currentProfile) {
  const endpoints = [
    { path: '/users/me', method: 'PATCH' },
    { path: '/users/me', method: 'PUT' },
    { path: '/auth/me', method: 'PATCH' },
    { path: '/auth/me', method: 'PUT' },
    { path: '/users/settings', method: 'PUT' },
    { path: '/users/settings', method: 'PATCH' },
    { path: '/profile', method: 'PATCH' },
    { path: '/profile', method: 'PUT' },
  ];

  for (const ep of endpoints) {
    try {
      const res = await fetch(`${API_BASE}${ep.path}`, {
        method: ep.method,
        credentials: 'include',
        headers: buildAuthHeaders(token, false),
        body: JSON.stringify(updates),
      });
      if (res.status === 404 || res.status === 405) continue;
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status === 400 || res.status === 422) continue;
        throw new Error(json.message || json.error || 'Failed to save settings');
      }
      return extractUser(json, {
        ...(currentProfile || {}),
        ...updates,
        settings: {
          ...(currentProfile?.settings || {}),
          ...(updates?.settings || {}),
        },
      });
    } catch (err) {
      if (err?.message && !err.message.includes('Failed to fetch')) {
        throw err;
      }
    }
  }

  return {
    ...(currentProfile || {}),
    ...updates,
    settings: {
      ...(currentProfile?.settings || {}),
      ...(updates?.settings || {}),
    },
  };
}

async function uploadAvatarToDb(token, file, currentProfile) {
  const formData = new FormData();
  formData.append('avatar', file);
  formData.append('image', file);

  const multipartEndpoints = [
    { path: '/users/me/avatar', method: 'POST' },
    { path: '/users/me/avatar', method: 'PUT' },
    { path: '/users/me/avatar', method: 'PATCH' },
    { path: '/profile/avatar', method: 'POST' },
    { path: '/profile/avatar', method: 'PUT' },
    { path: '/users/me', method: 'PATCH' },
    { path: '/users/me', method: 'PUT' },
    { path: '/auth/me', method: 'PATCH' },
  ];

  for (const ep of multipartEndpoints) {
    try {
      const res = await fetch(`${API_BASE}${ep.path}`, {
        method: ep.method,
        credentials: 'include',
        headers: buildAuthHeaders(token, true),
        body: formData,
      });
      if (res.status === 404 || res.status === 405) continue;
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status === 400 || res.status === 415) continue;
        throw new Error(json.message || json.error || 'Failed to upload avatar');
      }
      const extracted = extractUser(json, currentProfile || {});
      const uploadedUrl = resolveMediaUrl(
        json?.avatar ||
          json?.avatar_url ||
          json?.url ||
          json?.image ||
          json?.data?.avatar ||
          json?.data?.avatar_url ||
          json?.data?.url ||
          extracted?.avatar ||
          extracted?.avatar_url ||
          ''
      );
      return {
        ...currentProfile,
        ...extracted,
        avatar: uploadedUrl || currentProfile?.avatar || '',
        avatar_url: uploadedUrl || currentProfile?.avatar_url || '',
      };
    } catch (err) {
      if (err?.message && !err.message.includes('Failed to fetch')) {
        throw err;
      }
    }
  }

  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.readAsDataURL(file);
  });

  const jsonBodyEndpoints = [
    { path: '/users/me/avatar', method: 'PUT' },
    { path: '/users/me/avatar', method: 'PATCH' },
    { path: '/users/me', method: 'PATCH' },
    { path: '/users/me', method: 'PUT' },
    { path: '/auth/me', method: 'PATCH' },
  ];

  for (const ep of jsonBodyEndpoints) {
    try {
      const res = await fetch(`${API_BASE}${ep.path}`, {
        method: ep.method,
        credentials: 'include',
        headers: buildAuthHeaders(token, false),
        body: JSON.stringify({ avatar: dataUrl, avatar_url: dataUrl, image: dataUrl }),
      });
      if (res.status === 404 || res.status === 405) continue;
      const json = await res.json().catch(() => ({}));
      if (!res.ok) continue;
      const extracted = extractUser(json, currentProfile || {});
      const savedUrl = resolveMediaUrl(
        extracted?.avatar || extracted?.avatar_url || json?.avatar || json?.avatar_url || dataUrl
      );
      return {
        ...currentProfile,
        ...extracted,
        avatar: savedUrl,
        avatar_url: savedUrl,
      };
    } catch {
      // try next
    }
  }

  return {
    ...currentProfile,
    avatar: dataUrl,
    avatar_url: dataUrl,
  };
}

function useCurrentUserProfile(role) {
  const auth = useAuth() || {};
  const { user: authUser } = auth;
  const targetRole = String(role || 'customer').toLowerCase();

  const [profile, setProfile] = useState(() => {
    const base = resolveUserForRole(targetRole, authUser);
    return extractUser(base, { ...base, role: targetRole });
  });

  const syncUserState = useCallback(
    (nextUser) => {
      if (!nextUser) return;
      const effectiveRole = String(nextUser.role || targetRole || 'customer').toLowerCase();
      const normalized = extractUser(nextUser, {
        ...(profile || {}),
        ...nextUser,
        role: effectiveRole,
      });
      if (effectiveRole === targetRole) {
        setProfile(normalized);
      }
      emitProfileUpdated(normalized);
      if (matchesRole(normalized, targetRole)) {
        if (typeof auth?.setUser === 'function') auth.setUser(normalized);
        if (typeof auth?.updateUser === 'function') auth.updateUser(normalized);
      }
    },
    [auth, profile, targetRole]
  );

  const refreshProfile = useCallback(async () => {
    const base = resolveUserForRole(targetRole, authUser);
    if (base) {
      setProfile((prev) => ({ ...(prev || {}), ...extractUser(base, base), role: targetRole }));
    }
    const token = getAuthToken();
    const dbUser = await fetchDbProfile(token, targetRole, base);
    if (dbUser && matchesRole(dbUser, targetRole)) {
      const merged = extractUser(dbUser, {
        ...(base || {}),
        ...dbUser,
        role: targetRole,
      });
      setProfile(merged);
      saveRoleProfile(targetRole, merged);
    }
  }, [authUser, targetRole]);

  useEffect(() => {
    let active = true;
    const base = resolveUserForRole(targetRole, authUser);
    if (base) {
      setProfile((prev) => ({ ...(prev || {}), ...extractUser(base, base), role: targetRole }));
    }
    const token = getAuthToken();
    fetchDbProfile(token, targetRole, base).then((dbUser) => {
      if (!active || !dbUser || !matchesRole(dbUser, targetRole)) return;
      const merged = extractUser(dbUser, {
        ...(base || {}),
        ...dbUser,
        role: targetRole,
      });
      setProfile(merged);
      saveRoleProfile(targetRole, merged);
    });

    const handleExternalProfileUpdate = (e) => {
      if (!active || !e?.detail || !matchesRole(e.detail, targetRole)) return;
      setProfile((prev) => ({
        ...(prev || {}),
        ...extractUser(e.detail, e.detail),
        role: targetRole,
      }));
    };

    window.addEventListener(PROFILE_UPDATED_EVENT, handleExternalProfileUpdate);
    return () => {
      active = false;
      window.removeEventListener(PROFILE_UPDATED_EVENT, handleExternalProfileUpdate);
    };
  }, [authUser, targetRole]);

  const uploadAvatar = useCallback(
    async (file) => {
      if (!file) return null;
      const token = getAuthToken();
      const updated = await uploadAvatarToDb(
        token,
        file,
        profile || resolveUserForRole(targetRole, authUser) || {}
      );
      if (updated) {
        syncUserState({ ...updated, role: targetRole });
      }
      return updated;
    },
    [profile, authUser, targetRole, syncUserState]
  );

  const saveSettings = useCallback(
    async (updates) => {
      const token = getAuthToken();
      const updated = await updateDbProfileSettings(
        token,
        updates,
        profile || resolveUserForRole(targetRole, authUser) || {}
      );
      if (updated) {
        syncUserState({ ...updated, role: targetRole });
      }
      return updated;
    },
    [profile, authUser, targetRole, syncUserState]
  );

  const displayName =
    profile?.name ||
    profile?.full_name ||
    profile?.fullName ||
    [profile?.first_name || profile?.firstName, profile?.last_name || profile?.lastName]
      .filter(Boolean)
      .join(' ') ||
    profile?.username ||
    (targetRole === 'customer' ? 'Customer Account' : PORTALS[targetRole]?.roleName || 'Account');

  const displayRole = targetRole;
  const avatarUrl = resolveMediaUrl(
    profile?.avatar || profile?.avatar_url || profile?.photo_url || profile?.image || ''
  );
  const initials = getInitialsFromName(displayName, targetRole);

  return {
    profile,
    displayName,
    displayRole,
    avatarUrl,
    initials,
    refreshProfile,
    uploadAvatar,
    saveSettings,
  };
}

// ==========================================
// 2. FULL-HEIGHT SIDEBAR WRAPPER (SCROLLABLE NAV FOR LONG PORTALS)
// ==========================================
function ResponsiveSidebar({ isOpen, onClose, children, variant = 'staff' }) {
  const isCustomer = variant === 'customer';

  return (
    <>
      <aside
        className={`hidden md:flex ${
          isCustomer
            ? 'w-[11.125rem] min-w-[11.125rem] max-w-[11.125rem] bg-[#241B17] border-[#382B25]'
            : 'w-56 min-w-[14rem] max-w-[14rem] bg-white dark:bg-[#081226] border-blue-100/80 dark:border-slate-800'
        } border-r px-3 py-3 flex-col justify-between shrink-0 h-screen sticky top-0 z-30 font-sans transition-colors duration-200`}
      >
        {children}
      </aside>

      {isOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex items-stretch font-sans">
          <div className="fixed inset-0 bg-[#07132A]/50 backdrop-blur-xs" onClick={onClose} />
          <div
            className={`relative w-60 max-w-[80vw] ${
              isCustomer
                ? 'bg-[#241B17] border-[#382B25]'
                : 'bg-white dark:bg-[#081226] border-blue-100/80 dark:border-slate-800'
            } p-3 flex flex-col justify-between h-screen shadow-2xl z-10 border-r`}
          >
            <button
              onClick={onClose}
              type="button"
              className="absolute top-2.5 right-2.5 p-1 text-gray-400 hover:text-gray-600 dark:hover:text-white rounded-lg cursor-pointer z-20"
              aria-label="Close menu"
            >
              <X size={15} />
            </button>
            <div className="flex-1 min-h-0 flex flex-col justify-between h-full">{children}</div>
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
    <div className="flex flex-col justify-between h-full min-h-0">
      <div className="flex-1 min-h-0 flex flex-col space-y-2.5">
        <div
          onClick={() => handleNav('/customer')}
          className="flex items-center gap-2.5 px-1.5 py-0.5 cursor-pointer shrink-0"
        >
          <div className="w-8 h-8 bg-[#FD711D] rounded-xl flex items-center justify-center text-white font-black shrink-0 shadow-xs">
            <ChefHat size={17} />
          </div>
          <div className="min-w-0">
            <h1 className="font-black text-white text-sm tracking-tight leading-tight truncate">
              Tasty<span className="text-[#FD711D]">Bite</span>
            </h1>
            <span className="text-[10px] text-white/70 font-medium truncate block leading-tight">
              Restaurant
            </span>
          </div>
        </div>

        <nav className="flex-1 min-h-0 overflow-y-auto pr-0.5 space-y-0.5 scrollbar-thin">
          {CUSTOMER_NAV.map((item) => {
            const Icon = item.icon;
            const isActive = isPathActive(location.pathname, item.path);
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => handleNav(item.path)}
                className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#FD711D] text-white shadow-xs'
                    : 'text-white/85 hover:bg-white/10'
                }`}
              >
                <Icon size={14} className="shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="w-full bg-white/5 p-2.5 rounded-xl border border-white/10 text-center space-y-1.5 shrink-0 mt-2">
        <div className="w-6 h-6 bg-white/10 text-[#FD711D] rounded-lg flex items-center justify-center mx-auto shadow-2xs">
          <Gift size={13} />
        </div>
        <div className="space-y-0">
          <h4 className="font-black text-[11px] text-white leading-tight">Good Food, Good Mood!</h4>
          <p className="text-[10px] text-white/65 leading-tight">Order your favorites</p>
        </div>
        <button
          type="button"
          onClick={() => handleNav('/customer/menu')}
          className="w-full bg-[#FD711D] hover:bg-[#E85C0C] text-white font-bold text-[11px] py-1.5 rounded-lg transition-all shadow-xs cursor-pointer"
        >
          Order Now
        </button>
      </div>
    </div>
  );
}

// ==========================================
// 4. STAFF SIDEBAR CONTENT (COMPLETE FOR ALL DASHBOARDS)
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
      navigate(role === 'customer' ? '/login' : '/admin', { replace: true });
    }
  };

  return (
    <div className="flex flex-col justify-between h-full min-h-0">
      <div className="flex-1 min-h-0 flex flex-col space-y-2">
        <div className="flex items-center gap-2.5 px-1.5 py-0.5 shrink-0">
          <div className="w-7 h-7 bg-[#1D4ED8] rounded-xl flex items-center justify-center text-white font-black shrink-0 shadow-xs">
            <BrandIcon size={14} />
          </div>
          <div className="min-w-0">
            <h1 className="font-black text-[#0B1E40] dark:text-white text-sm tracking-tight leading-tight truncate">
              {portal.brandName}
            </h1>
            <span className="text-[10px] text-slate-400 font-medium truncate block leading-tight">
              {portal.roleName} Portal
            </span>
          </div>
        </div>

        <nav className="flex-1 min-h-0 overflow-y-auto pr-0.5 space-y-2 scrollbar-thin">
          {portal.sections.map((section, idx) => (
            <div key={idx} className="space-y-0.5">
              {section.title && (
                <h3 className="text-[9.5px] font-black text-slate-400 dark:text-slate-400 tracking-wider px-2 uppercase leading-tight pt-0.5">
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
                      className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl text-[11.5px] font-bold transition-all cursor-pointer ${
                        isActive
                          ? 'bg-[#1D4ED8] text-white shadow-xs'
                          : 'text-[#0B1E40]/80 dark:text-slate-300 hover:bg-[#EFF6FF] dark:hover:bg-slate-800/80 hover:text-[#0B1E40] dark:hover:text-white'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <Icon size={13.5} className="shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </div>
                      <span className="text-xs opacity-60">›</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      <div className="pt-2 border-t border-blue-100/80 dark:border-slate-800 shrink-0 mt-1">
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-all cursor-pointer"
        >
          <LogOut size={14} className="shrink-0" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
}

// ==========================================
// 4B. DATABASE NOTIFICATIONS, SETTINGS MODAL & ROLE PROFILE WITH DASHBOARD
// ==========================================
export function NotificationBell({ role = 'customer' }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth() || {};
  const wrapRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState([]);

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const token = getAuthToken();
      const activeUser = resolveUserForRole(role, user);
      const rows = await fetchDbNotifications(token, role, activeUser);
      setItems(rows);
    } finally {
      setLoading(false);
    }
  }, [role, user]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  useEffect(() => {
    const handleSync = () => loadNotifications();
    window.addEventListener(NOTIFICATIONS_UPDATED_EVENT, handleSync);
    return () => window.removeEventListener(NOTIFICATIONS_UPDATED_EVENT, handleSync);
  }, [loadNotifications]);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!open) return;
    loadNotifications();
    const handleOutside = (e) => {
      if (wrapRef.current && wrapRef.current.contains(e.target)) return;
      setOpen(false);
    };
    document.addEventListener('pointerdown', handleOutside, true);
    return () => document.removeEventListener('pointerdown', handleOutside, true);
  }, [open, loadNotifications]);

  const unread = items.filter((n) => !n.read).length;

  const markAllRead = async () => {
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
    await persistAllNotificationsRead(getAuthToken(), role, resolveUserForRole(role, user));
    window.dispatchEvent(new CustomEvent(NOTIFICATIONS_UPDATED_EVENT));
  };

  const removeItem = async (id) => {
    setItems((prev) => prev.filter((n) => n.id !== id));
    await persistNotificationDelete(getAuthToken(), id);
    window.dispatchEvent(new CustomEvent(NOTIFICATIONS_UPDATED_EVENT));
  };

  const handleItemClick = async (n) => {
    setItems((prev) => prev.map((x) => (x.id === n.id ? { ...x, read: true } : x)));
    setOpen(false);
    await persistNotificationRead(getAuthToken(), n.id);
    window.dispatchEvent(new CustomEvent(NOTIFICATIONS_UPDATED_EVENT));
    if (n.path) navigate(n.path);
  };

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Notifications"
        className="relative p-2 text-[#0B1E40] dark:text-slate-200 hover:bg-[#EFF6FF] dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
      >
        <Bell size={18} />
        {unread > 0 && (
          <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 bg-rose-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
            {unread}
          </span>
        )}
      </button>

      {open && (
        <div className="fixed top-[66px] right-[3px] z-50 w-72 max-w-[calc(100vw-6px)] bg-white dark:bg-[#081226] border border-blue-100 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden font-sans">
          <div className="flex items-center justify-between px-3 py-2.5 border-b border-blue-100/80 dark:border-slate-800">
            <h4 className="font-extrabold text-xs text-[#0B1E40] dark:text-white flex items-center gap-1.5">
              <Bell size={13} className="text-[#1D4ED8]" /> Notifications
              {unread > 0 && (
                <span className="bg-[#1D4ED8] text-white text-[9px] font-black px-1.5 py-0.5 rounded-full">
                  {unread}
                </span>
              )}
            </h4>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={loadNotifications}
                aria-label="Refresh notifications"
                className="p-1 rounded-lg text-slate-400 hover:text-[#1D4ED8] hover:bg-blue-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
              </button>
              {unread > 0 && (
                <button
                  type="button"
                  onClick={markAllRead}
                  className="text-[10px] font-bold text-[#1D4ED8] hover:underline cursor-pointer"
                >
                  Mark all read
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close notifications"
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-blue-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X size={14} />
              </button>
            </div>
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-blue-50 dark:divide-slate-800/60 scrollbar-thin">
            {loading && items.length === 0 ? (
              <p className="text-[11px] text-slate-400 py-6 text-center">Loading notifications...</p>
            ) : items.length === 0 ? (
              <p className="text-[11px] text-slate-400 py-6 text-center">No notifications.</p>
            ) : (
              items.map((n) => (
                <div
                  key={n.id}
                  className={`flex items-start transition-colors hover:bg-[#F8FAFF] dark:hover:bg-slate-800/60 ${
                    n.read ? '' : 'bg-[#EFF6FF]/70 dark:bg-blue-950/20'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleItemClick(n)}
                    className="flex-1 min-w-0 text-left px-3 py-2.5 flex items-start gap-2 cursor-pointer"
                  >
                    <span
                      className={`mt-1.5 w-1.5 h-1.5 rounded-full shrink-0 ${
                        n.read ? 'bg-transparent' : 'bg-[#1D4ED8]'
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-[11px] text-[#0B1E40] dark:text-white truncate">
                          {n.title}
                        </span>
                        <span className="text-[9px] text-slate-400 shrink-0">{n.time}</span>
                      </div>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-snug">{n.text}</p>
                    </div>
                  </button>

                  {n.read && (
                    <button
                      type="button"
                      onClick={() => removeItem(n.id)}
                      aria-label="Dismiss notification"
                      className="mt-2 mr-2 p-1 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-blue-50 dark:hover:bg-slate-800 cursor-pointer shrink-0"
                    >
                      <X size={12} />
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function AccountSettingsModal({
  isOpen,
  onClose,
  profile,
  displayName,
  displayRole,
  avatarUrl,
  initials,
  onUploadAvatar,
  onSaveSettings,
}) {
  const { isDarkMode, toggleTheme } = useTheme() || {};
  const modalFileRef = useRef(null);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [pushNotifications, setPushNotifications] = useState(true);
  const [orderUpdates, setOrderUpdates] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setName(profile?.name || profile?.full_name || displayName || '');
    setPhone(profile?.phone || profile?.phone_number || '');
    setEmailNotifications(profile?.settings?.emailNotifications ?? profile?.email_notifications ?? true);
    setPushNotifications(profile?.settings?.pushNotifications ?? profile?.push_notifications ?? true);
    setOrderUpdates(profile?.settings?.orderUpdates ?? profile?.order_updates ?? true);
    setStatusMsg('');
    setErrorMsg('');
  }, [isOpen, profile, displayName]);

  if (!isOpen) return null;

  const handleFilePick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    setErrorMsg('');
    setStatusMsg('');
    try {
      await onUploadAvatar(file);
      setStatusMsg('Avatar image updated.');
    } catch (err) {
      setErrorMsg(err?.message || 'Failed to update avatar.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg('');
    setStatusMsg('');
    try {
      await onSaveSettings({
        name: name.trim(),
        full_name: name.trim(),
        phone: phone.trim(),
        role: displayRole,
        dark_mode: Boolean(isDarkMode),
        email_notifications: Boolean(emailNotifications),
        push_notifications: Boolean(pushNotifications),
        order_updates: Boolean(orderUpdates),
        settings: {
          darkMode: Boolean(isDarkMode),
          emailNotifications: Boolean(emailNotifications),
          pushNotifications: Boolean(pushNotifications),
          orderUpdates: Boolean(orderUpdates),
        },
      });
      setStatusMsg('Settings saved.');
    } catch (err) {
      setErrorMsg(err?.message || 'Could not save settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 font-sans">
      <div className="fixed inset-0 bg-[#07132A]/50 backdrop-blur-xs" onClick={onClose} />
      <div className="relative z-10 w-full max-w-md rounded-2xl bg-white dark:bg-[#081226] border border-blue-100 dark:border-slate-800 shadow-2xl overflow-hidden">
        <div className="px-4 py-3.5 border-b border-blue-100/80 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-extrabold text-[#0B1E40] dark:text-white">Account & Settings</h3>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 capitalize">{displayRole} preferences</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-blue-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          {errorMsg && (
            <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs font-bold">
              {errorMsg}
            </div>
          )}
          {statusMsg && (
            <div className="p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/30 text-[#1D4ED8] dark:text-blue-300 text-xs font-bold">
              {statusMsg}
            </div>
          )}

          <div className="flex items-center gap-3 p-3 rounded-xl bg-[#F4F7FC] dark:bg-slate-900/60 border border-blue-100/80 dark:border-slate-800">
            <input
              ref={modalFileRef}
              type="file"
              accept="image/*"
              onChange={handleFilePick}
              className="hidden"
            />
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={displayName}
                className="w-14 h-14 rounded-2xl object-cover shrink-0 border border-blue-100 dark:border-slate-700"
              />
            ) : (
              <div className="w-14 h-14 rounded-2xl bg-[#1D4ED8] text-white font-black text-sm flex items-center justify-center shrink-0">
                {initials}
              </div>
            )}
            <div className="flex-1 min-w-0 space-y-1.5">
              <div className="text-xs font-extrabold text-[#0B1E40] dark:text-white truncate">{displayName}</div>
              <button
                type="button"
                disabled={uploading}
                onClick={() => modalFileRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-60 text-white text-[11px] font-bold transition-colors cursor-pointer"
              >
                <Camera size={12} />
                <span>{uploading ? 'Uploading...' : 'Set Avatar Image'}</span>
              </button>
            </div>
          </div>

          <div className="space-y-2.5">
            <div>
              <label className="block text-[11px] font-bold text-[#0B1E40] dark:text-slate-300 mb-1">
                First & Last Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="First Last"
                className="w-full px-3 py-2 rounded-xl border border-blue-100 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-[#0B1E40] dark:text-white focus:outline-none focus:border-[#1D4ED8]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#0B1E40] dark:text-slate-300 mb-1">
                Phone Number
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+251..."
                className="w-full px-3 py-2 rounded-xl border border-blue-100 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-[#0B1E40] dark:text-white focus:outline-none focus:border-[#1D4ED8]"
              />
            </div>
          </div>

          <div className="space-y-2 pt-1 border-t border-blue-100/80 dark:border-slate-800 text-xs">
            <label className="flex items-center justify-between py-1 cursor-pointer">
              <span className="font-bold text-[#0B1E40] dark:text-slate-200">Dark Theme</span>
              <input
                type="checkbox"
                checked={Boolean(isDarkMode)}
                onChange={() => toggleTheme && toggleTheme()}
                className="accent-[#1D4ED8] w-4 h-4 cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between py-1 cursor-pointer">
              <span className="font-bold text-[#0B1E40] dark:text-slate-200">Order & Activity Alerts</span>
              <input
                type="checkbox"
                checked={Boolean(orderUpdates)}
                onChange={(e) => setOrderUpdates(e.target.checked)}
                className="accent-[#1D4ED8] w-4 h-4 cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between py-1 cursor-pointer">
              <span className="font-bold text-[#0B1E40] dark:text-slate-200">Push Notifications</span>
              <input
                type="checkbox"
                checked={Boolean(pushNotifications)}
                onChange={(e) => setPushNotifications(e.target.checked)}
                className="accent-[#1D4ED8] w-4 h-4 cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between py-1 cursor-pointer">
              <span className="font-bold text-[#0B1E40] dark:text-slate-200">Email Notifications</span>
              <input
                type="checkbox"
                checked={Boolean(emailNotifications)}
                onChange={(e) => setEmailNotifications(e.target.checked)}
                className="accent-[#1D4ED8] w-4 h-4 cursor-pointer"
              />
            </label>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-xl border border-blue-100 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              Close
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-60 text-white text-xs font-bold transition-colors cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save Settings'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function ProfileBadge({ role = 'customer' }) {
  const navigate = useNavigate();
  const location = useLocation();
  const auth = useAuth();
  const wrapRef = useRef(null);
  const fileInputRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const normalizedRole = String(role || 'customer').toLowerCase();
  const {
    profile,
    displayName,
    displayRole,
    avatarUrl,
    initials,
    refreshProfile,
    uploadAvatar,
    saveSettings,
  } = useCurrentUserProfile(normalizedRole);
  const portal = PORTALS[normalizedRole];

  const dashboardRoute =
    normalizedRole === 'customer'
      ? '/customer'
      : portal?.dashboardPath || `/${normalizedRole}/dashboard`;

  const profileRoute =
    normalizedRole === 'customer'
      ? '/customer/profile'
      : portal?.profilePath || `/${normalizedRole}/settings`;

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    refreshProfile();
    const handleOutside = (e) => {
      if (wrapRef.current && wrapRef.current.contains(e.target)) return;
      setMenuOpen(false);
    };
    document.addEventListener('pointerdown', handleOutside, true);
    return () => document.removeEventListener('pointerdown', handleOutside, true);
  }, [menuOpen, refreshProfile]);

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingAvatar(true);
    try {
      await uploadAvatar(file);
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleLogout = async () => {
    setMenuOpen(false);
    try {
      if (auth?.logout) await auth.logout();
    } finally {
      navigate(normalizedRole === 'customer' ? '/login' : '/admin', { replace: true });
    }
  };

  return (
    <div ref={wrapRef} className="relative flex items-center gap-2 pl-2 border-l border-blue-100 dark:border-slate-800">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleAvatarChange}
        className="hidden"
      />

      <button
        type="button"
        onClick={() => setMenuOpen((v) => !v)}
        className="flex items-center gap-2 rounded-xl py-1 px-1.5 hover:bg-[#EFF6FF] dark:hover:bg-slate-800 transition-colors cursor-pointer text-left"
      >
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt={displayName}
            className="w-8 h-8 rounded-xl object-cover shrink-0 border border-blue-100 dark:border-slate-700"
          />
        ) : (
          <div className="w-8 h-8 rounded-xl bg-[#1D4ED8] text-white font-bold text-xs flex items-center justify-center shrink-0">
            {initials}
          </div>
        )}
        <div className="hidden sm:flex flex-col leading-tight min-w-0">
          <span className="text-xs font-bold text-[#0B1E40] dark:text-slate-200 truncate max-w-[130px]">
            {displayName}
          </span>
          <span className="text-[10px] font-semibold capitalize text-slate-400">
            {displayRole}
          </span>
        </div>
        <ChevronDown size={14} className="hidden sm:block text-slate-400 shrink-0" />
      </button>

      {menuOpen && (
        <div className="absolute right-0 top-12 z-50 w-60 rounded-2xl bg-white dark:bg-[#081226] border border-blue-100 dark:border-slate-800 shadow-2xl overflow-hidden py-1.5 font-sans">
          <div className="px-3.5 py-2.5 border-b border-blue-100/80 dark:border-slate-800 flex items-center gap-2.5">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={displayName}
                className="w-9 h-9 rounded-xl object-cover shrink-0 border border-blue-100 dark:border-slate-700"
              />
            ) : (
              <div className="w-9 h-9 rounded-xl bg-[#1D4ED8] text-white font-bold text-xs flex items-center justify-center shrink-0">
                {initials}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <div className="text-xs font-extrabold text-[#0B1E40] dark:text-white truncate">
                {displayName}
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                {profile?.email || `${displayRole} account`}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              navigate(dashboardRoute);
            }}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-bold text-[#0B1E40] dark:text-slate-200 hover:bg-[#F4F7FC] dark:hover:bg-slate-800/70 transition-colors cursor-pointer"
          >
            <LayoutDashboard size={14} className="text-[#1D4ED8] shrink-0" />
            <span>My Dashboard</span>
          </button>

          <button
            type="button"
            disabled={uploadingAvatar}
            onClick={() => fileInputRef.current?.click()}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-bold text-[#0B1E40] dark:text-slate-200 hover:bg-[#F4F7FC] dark:hover:bg-slate-800/70 transition-colors cursor-pointer disabled:opacity-60"
          >
            <Camera size={14} className="text-[#1D4ED8] shrink-0" />
            <span>{uploadingAvatar ? 'Uploading avatar...' : 'Change Avatar Image'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              navigate(profileRoute);
            }}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-bold text-[#0B1E40] dark:text-slate-200 hover:bg-[#F4F7FC] dark:hover:bg-slate-800/70 transition-colors cursor-pointer"
          >
            <User size={14} className="text-[#1D4ED8] shrink-0" />
            <span>My Profile</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              setSettingsModalOpen(true);
            }}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-bold text-[#0B1E40] dark:text-slate-200 hover:bg-[#F4F7FC] dark:hover:bg-slate-800/70 transition-colors cursor-pointer"
          >
            <SettingsIcon size={14} className="text-slate-400 shrink-0" />
            <span>Settings</span>
          </button>

          <div className="my-1 border-t border-blue-100/80 dark:border-slate-800" />

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
          >
            <LogOut size={14} className="shrink-0" />
            <span>Logout</span>
          </button>
        </div>
      )}

      <AccountSettingsModal
        isOpen={settingsModalOpen}
        onClose={() => setSettingsModalOpen(false)}
        profile={profile}
        displayName={displayName}
        displayRole={displayRole}
        avatarUrl={avatarUrl}
        initials={initials}
        onUploadAvatar={uploadAvatar}
        onSaveSettings={saveSettings}
      />
    </div>
  );
}

// ==========================================
// 5. CUSTOMER HEADER (NAVIGATES TO FULL-PAGE CART)
// ==========================================
export function CustomerHeader({ onOpenCart, onOpenMobileMenu }) {
  const navigate = useNavigate();
  const { isDarkMode, toggleTheme } = useTheme();
  const { cart } = useCart();

  const totalItemsCount = cart
    ? cart.reduce((sum, item) => sum + Number(item.qty ?? item.quantity ?? 1), 0)
    : 0;

  const handleCartClick = () => {
    if (typeof onOpenCart === 'function') {
      onOpenCart();
    } else {
      navigate('/customer/cart');
    }
  };

  return (
    <header className="h-16 bg-white dark:bg-[#081226] border-b border-blue-100/80 dark:border-slate-800 px-4 sm:px-6 flex items-center justify-between shrink-0 sticky top-0 z-20 font-sans">
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobileMenu}
          type="button"
          className="md:hidden p-2 text-[#0B1E40] dark:text-slate-200 hover:bg-[#EFF6FF] dark:hover:bg-slate-800 rounded-lg cursor-pointer"
          aria-label="Open sidebar"
        >
          <MenuIcon size={20} />
        </button>
        <div className="relative hidden sm:block w-64 sm:w-[min(31.25rem,48vw)]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search for delicious food..."
            className="w-full pl-9 pr-4 py-2 text-xs bg-[#F4F2F9] dark:bg-slate-900 border border-transparent dark:border-slate-700 rounded-full text-[#0B1E40] dark:text-white placeholder-slate-400 focus:outline-none focus:border-[#FD711D] transition-colors"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <button
          onClick={toggleTheme}
          type="button"
          className="p-2 text-[#0B1E40] dark:text-slate-200 hover:bg-[#EFF6FF] dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
        >
          {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <NotificationBell role="customer" />

        <button
          onClick={handleCartClick}
          data-cart-toggle
          type="button"
          className="relative p-2 text-[#0B1E40] dark:text-slate-200 hover:bg-[#EFF6FF] dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
        >
          <ShoppingBag size={18} />
          {totalItemsCount > 0 && (
            <span className="absolute top-1 right-1 w-4 h-4 bg-[#1D4ED8] text-white text-[9px] font-bold rounded-full flex items-center justify-center">
              {totalItemsCount}
            </span>
          )}
        </button>

        <ProfileBadge role="customer" />
      </div>
    </header>
  );
}

// ==========================================
// 6. PORTAL HEADER
// ==========================================
export function PortalHeader({ title, subtitle, roleName, onOpenMobileMenu }) {
  const { isDarkMode, toggleTheme } = useTheme();
  const normalizedRole = String(roleName || 'admin').toLowerCase();

  return (
    <header className="h-16 bg-white dark:bg-[#081226] border-b border-blue-100/80 dark:border-slate-800 px-4 sm:px-6 flex items-center justify-between shrink-0 sticky top-0 z-20 font-sans">
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobileMenu}
          type="button"
          className="md:hidden p-2 text-[#0B1E40] dark:text-slate-200 hover:bg-[#EFF6FF] dark:hover:bg-slate-800 rounded-lg cursor-pointer"
          aria-label="Open sidebar"
        >
          <MenuIcon size={20} />
        </button>
        <div>
          <h2 className="font-extrabold text-sm text-[#0B1E40] dark:text-white uppercase tracking-wider leading-none">
            {title}
          </h2>
          <span className="text-[10px] text-slate-400 font-medium leading-none block mt-1">{subtitle}</span>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <button
          onClick={toggleTheme}
          type="button"
          className="p-2 text-[#0B1E40] dark:text-slate-200 hover:bg-[#EFF6FF] dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
        >
          {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <NotificationBell role={normalizedRole} />

        <ProfileBadge role={normalizedRole} />
      </div>
    </header>
  );
}

// ==========================================
// 7. STEP-BY-STEP FULL BROWSER PAGES
// Cart -> Account -> Checkout -> Payment -> Confirmation -> My Orders
// ==========================================
function OrderStepBar({ currentStep }) {
  const navigate = useNavigate();
  const activeStep = currentStep >= 5 ? 4 : currentStep >= 3 ? 3 : currentStep;

  return (
    <div className="bg-white dark:bg-[#0B1E40] rounded-2xl border border-blue-100 dark:border-blue-900/50 p-3 sm:p-4 shadow-2xs">
      <div className="flex items-center justify-between gap-2">
        {FLOW_STEPS.map((st, idx) => {
          const isCompleted = st.num < activeStep;
          const isCurrent = st.num === activeStep;
          return (
            <React.Fragment key={st.num}>
              <button
                type="button"
                onClick={() => navigate(st.path)}
                className="flex items-center gap-2 text-left cursor-pointer shrink-0"
              >
                <span
                  className={`w-6 h-6 rounded-full text-[11px] font-black flex items-center justify-center transition-colors ${
                    isCurrent
                      ? 'bg-[#FD711D] text-white ring-4 ring-[#FD711D]/20'
                      : isCompleted
                      ? 'bg-[#FD711D] text-white'
                      : 'bg-[#EFF6FF] dark:bg-[#081226] text-slate-400'
                  }`}
                >
                  {isCompleted ? '✓' : st.num}
                </span>
                <span
                  className={`text-xs font-extrabold ${
                    isCurrent
                      ? 'text-[#FD711D]'
                      : isCompleted
                      ? 'text-[#0B1E40] dark:text-white'
                      : 'text-slate-400'
                  }`}
                >
                  {st.label}
                </span>
              </button>
              {idx < FLOW_STEPS.length - 1 && (
                <div
                  className={`h-0.5 flex-1 rounded-full ${
                    st.num < activeStep ? 'bg-[#FD711D]' : 'bg-blue-100 dark:bg-blue-950'
                  }`}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}


export function CustomerCartPage() {
  const navigate = useNavigate();
  const auth = useAuth() || {};
  const { cart = [], updateQty, removeItem, clearCart } = useCart() || {};

  const items = cart.map((it, i) => normalizeCartItem(it, i));
  const subtotal = items.reduce((sum, it) => sum + it.price * it.qty, 0);
  const deliveryFee = items.length > 0 ? 50 : 0;
  const total = subtotal + deliveryFee;

  const handleNextStep = () => {
    const existingDraft = readPaymentDraft() || {};
    const draft = {
      ...existingDraft,
      items,
      subtotal,
      deliveryFee,
      total,
      deliveryLabel: existingDraft.deliveryLabel || 'Home',
      deliveryAddress:
        existingDraft.deliveryAddress ||
        auth?.user?.address ||
        getStoredUser()?.address ||
        'Bole Medhanialem, Addis Ababa',
      paymentMethod: existingDraft.paymentMethod || 'telebirr',
    };
    writePaymentDraft(draft);

    if (!hasValidCustomerSession(auth?.user)) {
      writeResume({ ...draft, savedAt: Date.now() });
      navigate('/customer/auth', { state: { ...draft, returnTo: '/customer/checkout' } });
      return;
    }
    navigate('/customer/checkout', { state: draft });
  };

  return (
    <div className="min-h-screen w-full bg-[#F4F7FC] dark:bg-[#081226] p-4 sm:p-6 font-sans">
      <div className="max-w-6xl mx-auto space-y-5">
        <OrderStepBar currentStep={1} />

        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => navigate('/customer/menu')}
              className="p-2 rounded-xl bg-white dark:bg-[#0B1E40] border border-blue-100 dark:border-blue-900/60 text-[#0B1E40] dark:text-white hover:bg-[#EFF6FF] cursor-pointer"
              aria-label="Back to menu"
            >
              <ArrowLeft size={16} />
            </button>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-[#0B1E40] dark:text-white flex items-center gap-2">
                <ShoppingBag size={21} className="text-[#1D4ED8] dark:text-blue-300" />
                Your Cart
              </h1>
              <p className="text-xs text-slate-500 dark:text-blue-200/75">
                Review your items before checkout
              </p>
            </div>
          </div>

          {items.length > 0 && typeof clearCart === 'function' && (
            <button
              type="button"
              onClick={clearCart}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-[#0B1E40] border border-blue-100 dark:border-blue-900/60 text-xs font-bold text-rose-600 hover:bg-rose-50 cursor-pointer"
            >
              <Trash2 size={14} />
              <span>Clear Cart</span>
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="bg-white dark:bg-[#0B1E40] rounded-2xl border border-blue-100 dark:border-blue-900/50 p-12 text-center space-y-3">
            <ShoppingBag size={28} className="mx-auto text-[#1D4ED8] dark:text-blue-300" />
            <div className="text-sm font-black text-[#0B1E40] dark:text-white">Your cart is empty</div>
            <p className="text-xs text-slate-500 dark:text-blue-200/75">
              Add items from the menu to begin the step-by-step order flow.
            </p>
            <button
              type="button"
              onClick={() => navigate('/customer/menu')}
              className="px-5 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-extrabold cursor-pointer"
            >
              Browse Menu
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-8 space-y-3">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="bg-white dark:bg-[#0B1E40] rounded-2xl border border-blue-100 dark:border-blue-900/50 p-3.5 flex items-center justify-between gap-4 shadow-2xs"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-16 h-16 rounded-xl object-cover shrink-0 border border-blue-100 dark:border-blue-900/50"
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-extrabold text-[#0B1E40] dark:text-white truncate">
                        {item.name}
                      </div>
                      <div className="text-xs font-bold text-[#1D4ED8] dark:text-blue-300 mt-0.5">
                        {formatEtb(item.price * item.qty)}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => updateQty && updateQty(item.id, item.qty - 1)}
                      className="w-7 h-7 rounded-lg bg-[#EFF6FF] dark:bg-[#081226] text-[#1D4ED8] dark:text-blue-300 flex items-center justify-center cursor-pointer"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="w-6 text-center text-xs font-black text-[#0B1E40] dark:text-white">
                      {item.qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQty && updateQty(item.id, item.qty + 1)}
                      className="w-7 h-7 rounded-lg bg-[#EFF6FF] dark:bg-[#081226] text-[#1D4ED8] dark:text-blue-300 flex items-center justify-center cursor-pointer"
                    >
                      <Plus size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeItem && removeItem(item.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer ml-1"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="lg:col-span-4">
              <div className="bg-white dark:bg-[#0B1E40] rounded-2xl border border-blue-100 dark:border-blue-900/50 p-5 space-y-4 shadow-2xs">
                <h2 className="text-sm font-black text-[#0B1E40] dark:text-white">Order Summary</h2>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between text-slate-500 dark:text-blue-200/80">
                    <span>Subtotal</span>
                    <span className="font-bold text-[#0B1E40] dark:text-white">{formatEtb(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-slate-500 dark:text-blue-200/80">
                    <span>Delivery Fee</span>
                    <span className="font-bold text-[#0B1E40] dark:text-white">{formatEtb(deliveryFee)}</span>
                  </div>
                  <div className="flex justify-between text-slate-500 dark:text-blue-200/80">
                    <span>Discount</span>
                    <span className="font-bold text-emerald-600">- {formatEtb(0)}</span>
                  </div>
                  <div className="pt-2.5 border-t border-blue-100 dark:border-blue-900/50 flex justify-between text-sm font-black text-[#0B1E40] dark:text-white">
                    <span>Total</span>
                    <span>{formatEtb(total)}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleNextStep}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-extrabold py-3 shadow-sm cursor-pointer"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function CustomerAuthPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const auth = useAuth() || {};
  const draft = location.state || readPaymentDraft() || readResume() || {};

  const [tab, setTab] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    try {
      const endpoint = tab === 'signup' ? '/auth/register' : '/auth/login';
      const body =
        tab === 'signup'
          ? {
              fullName: name.trim(),
              email: email.trim(),
              phone: phone.trim(),
              password,
            }
          : { email: email.trim(), password };

      const res = await authRequest(endpoint, body);
      const token = extractToken(res);
      const userObj = extractUser(res, {
        email: email.trim(),
        name: name.trim() || email.split('@')[0],
        phone: phone.trim(),
        role: 'customer',
      });
      if (!token) {
        throw new Error('The server did not return an authentication token.');
      }
      if (!matchesRole(userObj, 'customer')) {
        throw new Error('This account is not a customer account.');
      }

      const primaryStorage = rememberMe ? localStorage : sessionStorage;
      const secondaryStorage = rememberMe ? sessionStorage : localStorage;

      if (token) {
        secondaryStorage.removeItem('token');
        secondaryStorage.removeItem('user');
        primaryStorage.setItem('token', token);
        primaryStorage.setItem('user', JSON.stringify(userObj));
      } else {
        secondaryStorage.removeItem('user');
        primaryStorage.setItem('user', JSON.stringify(userObj));
      }

      touchOrderSessionActivity();
      emitProfileUpdated(userObj);
      if (typeof auth?.setUser === 'function') auth.setUser(userObj);
      clearResume();

      const rawReturnTo =
        typeof draft?.returnTo === 'string' && draft.returnTo.startsWith('/customer/')
          ? draft.returnTo
          : '/customer/checkout';

      navigate(rawReturnTo, { replace: true, state: draft });
    } catch (err) {
      setErrorMsg(err?.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#F4F7FC] dark:bg-[#081226] p-4 sm:p-6 font-sans">
      <div className="max-w-xl mx-auto space-y-5">
        <OrderStepBar currentStep={2} />

        <div className="bg-white dark:bg-[#0B1E40] rounded-2xl border border-blue-100 dark:border-blue-900/50 p-6 space-y-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#1D4ED8] text-white flex items-center justify-center">
                <Lock size={20} />
              </div>
              <div>
                <h1 className="text-lg font-black text-[#0B1E40] dark:text-white">
                  Authentication Required
                </h1>
                <p className="text-xs text-slate-500 dark:text-blue-200/75">
                  Please sign in or create an account to continue with checkout
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate('/customer/cart')}
              className="text-xs font-bold text-[#1D4ED8] dark:text-blue-300 hover:underline cursor-pointer"
            >
              Back to Cart
            </button>
          </div>

          <div className="grid grid-cols-2 p-1 rounded-xl bg-[#EFF6FF] dark:bg-[#081226]">
            <button
              type="button"
              onClick={() => {
                setTab('login');
                setErrorMsg('');
              }}
              className={`py-2 rounded-lg text-xs font-extrabold cursor-pointer ${
                tab === 'login' ? 'bg-[#1D4ED8] text-white' : 'text-[#0B1E40] dark:text-slate-300'
              }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('signup');
                setErrorMsg('');
              }}
              className={`py-2 rounded-lg text-xs font-extrabold cursor-pointer ${
                tab === 'signup' ? 'bg-[#1D4ED8] text-white' : 'text-[#0B1E40] dark:text-slate-300'
              }`}
            >
              Register
            </button>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-300 text-xs font-bold">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {tab === 'signup' && (
              <div>
                <label className="block text-xs font-bold text-[#0B1E40] dark:text-white mb-1">
                  Full Name
                </label>
                <div className="relative">
                  <User size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="First Last"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-blue-100 dark:border-blue-900 bg-[#F4F7FC] dark:bg-[#081226] text-xs text-[#0B1E40] dark:text-white"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-[#0B1E40] dark:text-white mb-1">
                Email Address
              </label>
              <div className="relative">
                <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-blue-100 dark:border-blue-900 bg-[#F4F7FC] dark:bg-[#081226] text-xs text-[#0B1E40] dark:text-white"
                />
              </div>
            </div>

            {tab === 'signup' && (
              <div>
                <label className="block text-xs font-bold text-[#0B1E40] dark:text-white mb-1">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+251 9..."
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-blue-100 dark:border-blue-900 bg-[#F4F7FC] dark:bg-[#081226] text-xs text-[#0B1E40] dark:text-white"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-[#0B1E40] dark:text-white mb-1">
                Password
              </label>
              <div className="relative">
                <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  className="w-full pl-9 pr-9 py-2.5 rounded-xl border border-blue-100 dark:border-blue-900 bg-[#F4F7FC] dark:bg-[#081226] text-xs text-[#0B1E40] dark:text-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 cursor-pointer"
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs font-semibold text-[#0B1E40] dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="accent-[#1D4ED8] rounded cursor-pointer"
              />
              <span>Remember Me</span>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-extrabold py-3 cursor-pointer"
            >
              <span>
                {loading
                  ? 'Please wait...'
                  : tab === 'signup'
                  ? 'Sign Up & Continue'
                  : 'Login & Continue'}
              </span>
              <ArrowRight size={14} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
export function CustomerCheckoutPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const auth = useAuth() || {};
  const { cart = [] } = useCart() || {};

  const draft = location.state || readPaymentDraft() || {};
  const items =
    Array.isArray(draft.items) && draft.items.length > 0
      ? draft.items.map((it, i) => normalizeCartItem(it, i))
      : cart.map((it, i) => normalizeCartItem(it, i));

  const subtotal =
    typeof draft.subtotal === 'number'
      ? draft.subtotal
      : items.reduce((sum, it) => sum + it.price * it.qty, 0);
  const deliveryFee = typeof draft.deliveryFee === 'number' ? draft.deliveryFee : items.length > 0 ? 50 : 0;
  const total = typeof draft.total === 'number' ? draft.total : subtotal + deliveryFee;

  const [deliveryLabel, setDeliveryLabel] = useState(draft.deliveryLabel || 'Home');
  const [deliveryAddress, setDeliveryAddress] = useState(
    draft.deliveryAddress ||
      auth?.user?.address ||
      getStoredUser()?.address ||
      'Bole Medhanialem, Addis Ababa'
  );
  const [paymentMethod, setPaymentMethod] = useState(draft.paymentMethod || 'telebirr');

  const handleGoToPayment = (e) => {
    e.preventDefault();
    const nextDraft = {
      items,
      subtotal,
      deliveryFee,
      total,
      deliveryLabel,
      deliveryAddress,
      paymentMethod,
    };
    writePaymentDraft(nextDraft);
    navigate('/customer/payment', { state: nextDraft });
  };

  return (
    <div className="min-h-screen w-full bg-[#F4F7FC] dark:bg-[#081226] p-4 sm:p-6 font-sans">
      <div className="max-w-5xl mx-auto space-y-5">
        <OrderStepBar currentStep={3} />

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate('/customer/cart')}
            className="p-2 rounded-xl bg-white dark:bg-[#0B1E40] border border-blue-100 dark:border-blue-900/60 text-[#0B1E40] dark:text-white cursor-pointer"
          >
            <ArrowLeft size={16} />
          </button>
          <div>
            <h1 className="text-lg font-black text-[#0B1E40] dark:text-white">Step 3: Checkout</h1>
            <p className="text-xs text-slate-500 dark:text-blue-200/75">
              Confirm delivery address, order items, and payment method
            </p>
          </div>
        </div>

        <form onSubmit={handleGoToPayment} className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 space-y-4">
            <div className="bg-white dark:bg-[#0B1E40] rounded-2xl border border-blue-100 dark:border-blue-900/50 p-4 space-y-3 shadow-2xs">
              <div className="text-xs font-extrabold text-[#0B1E40] dark:text-white flex items-center gap-1.5">
                <MapPin size={14} className="text-[#1D4ED8] dark:text-blue-300" />
                <span>Delivery Address</span>
              </div>
              <div className="flex gap-2">
                {['Home', 'Work', 'Other'].map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setDeliveryLabel(tag)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                      deliveryLabel === tag
                        ? 'bg-[#1D4ED8] text-white'
                        : 'bg-[#EFF6FF] dark:bg-[#081226] text-[#0B1E40] dark:text-slate-300'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
              <input
                type="text"
                required
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                placeholder="Enter full delivery address"
                className="w-full px-3 py-2.5 rounded-xl border border-blue-100 dark:border-blue-900 bg-[#F4F7FC] dark:bg-[#081226] text-xs text-[#0B1E40] dark:text-white"
              />
            </div>

            <div className="bg-white dark:bg-[#0B1E40] rounded-2xl border border-blue-100 dark:border-blue-900/50 p-4 space-y-2.5 shadow-2xs">
              <div className="text-xs font-extrabold text-[#0B1E40] dark:text-white">Payment Method</div>
              {[
                { id: 'telebirr', label: 'Telebirr', sub: 'Pay with Telebirr' },
                { id: 'cbe_birr', label: 'CBE Birr', sub: 'Pay with CBE Birr' },
                { id: 'cash', label: 'Cash', sub: 'Pay with cash on delivery' },
                { id: 'bank_transfer', label: 'Bank Transfer', sub: 'CBE / Awash Bank transfer receipt' },
              ].map((pm) => {
                const active = paymentMethod === pm.id;
                return (
                  <button
                    key={pm.id}
                    type="button"
                    onClick={() => setPaymentMethod(pm.id)}
                    className={`w-full flex items-center justify-between p-3 rounded-xl border text-left cursor-pointer ${
                      active
                        ? 'border-[#1D4ED8] bg-[#EFF6FF] dark:bg-[#1E40AF]/40'
                        : 'border-blue-100 dark:border-blue-900/50'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-extrabold text-[#0B1E40] dark:text-white">{pm.label}</div>
                      <div className="text-[11px] text-slate-500 dark:text-blue-200/75">{pm.sub}</div>
                    </div>
                  </button>
                );
              })}
            </div>

            <button
              type="submit"
              disabled={items.length === 0}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-50 text-white text-xs font-extrabold py-3 shadow-sm cursor-pointer"
            >
              <span>Continue to Payment</span>
              <ArrowRight size={14} />
            </button>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-white dark:bg-[#0B1E40] rounded-2xl border border-blue-100 dark:border-blue-900/50 p-4 space-y-3 shadow-2xs">
              <div className="text-xs font-extrabold text-[#0B1E40] dark:text-white">Order Summary</div>
              <div className="space-y-2.5 max-h-72 overflow-y-auto">
                {items.map((it) => (
                  <div key={it.id} className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={it.image}
                        alt={it.name}
                        className="w-10 h-10 rounded-lg object-cover shrink-0 border border-blue-100 dark:border-blue-900/50"
                      />
                      <div className="min-w-0">
                        <div className="font-bold text-[#0B1E40] dark:text-white truncate">{it.name}</div>
                        <div className="text-[11px] text-slate-500 dark:text-blue-200/75">Qty: {it.qty}</div>
                      </div>
                    </div>
                    <span className="font-bold text-[#0B1E40] dark:text-white shrink-0">
                      {formatEtb(it.price * it.qty)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="pt-2.5 border-t border-blue-100 dark:border-blue-900/50 space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-500 dark:text-blue-200/80">
                  <span>Subtotal</span>
                  <span>{formatEtb(subtotal)}</span>
                </div>
                <div className="flex justify-between text-slate-500 dark:text-blue-200/80">
                  <span>Delivery Fee</span>
                  <span>{formatEtb(deliveryFee)}</span>
                </div>
                <div className="flex justify-between pt-1 text-sm font-black text-[#0B1E40] dark:text-white">
                  <span>Total</span>
                  <span>{formatEtb(total)}</span>
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export function CustomerPaymentPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const auth = useAuth() || {};
  const { cart = [], clearCart } = useCart() || {};

  const draft = location.state || readPaymentDraft() || {};
  const pageItems =
    Array.isArray(draft.items) && draft.items.length > 0
      ? draft.items.map((it, i) => normalizeCartItem(it, i))
      : cart.map((it, i) => normalizeCartItem(it, i));

  const subtotal =
    typeof draft.subtotal === 'number'
      ? draft.subtotal
      : pageItems.reduce((sum, it) => sum + it.price * it.qty, 0);
  const deliveryFee =
    typeof draft.deliveryFee === 'number'
      ? draft.deliveryFee
      : pageItems.length > 0
      ? 50
      : 0;
  const total = typeof draft.total === 'number' ? draft.total : subtotal + deliveryFee;
  const address =
    draft.deliveryAddress ||
    auth?.user?.address ||
    getStoredUser()?.address ||
    'Bole Medhanialem, Addis Ababa';

  const [paymentMethod, setPaymentMethod] = useState(draft.paymentMethod || 'telebirr');
  const [selectedBankId, setSelectedBankId] = useState(BANK_ACCOUNTS[0].id);
  const [payerPhone, setPayerPhone] = useState(auth?.user?.phone || getStoredUser()?.phone || '');
  const [transactionRef, setTransactionRef] = useState('');
  const [receiptFile, setReceiptFile] = useState(null);
  const [receiptPreview, setReceiptPreview] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const selectedBank =
    BANK_ACCOUNTS.find((b) => b.id === selectedBankId) || BANK_ACCOUNTS[0];

  const handleReceiptChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setReceiptFile(file);
    setErrorMsg('');
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => setReceiptPreview(String(reader.result || ''));
      reader.readAsDataURL(file);
    } else {
      setReceiptPreview('');
    }
  };

  const handlePayNow = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (pageItems.length === 0) {
      setErrorMsg('No items found for payment. Add items from the menu first.');
      return;
    }

    setSubmitting(true);
    try {
      const token = getAuthToken();
      const createdOrder = await verifyAndCreateOrderInDb(token, {
        items: pageItems,
        subtotal,
        deliveryFee,
        total,
        address,
        paymentMethod,
        bankAccount: paymentMethod === 'bank_transfer' ? selectedBank : null,
        transactionRef,
        payerPhone: payerPhone.trim(),
        receiptFile,
      });

      if (typeof clearCart === 'function') {
        await clearCart();
      }
      clearPaymentDraft();
      window.dispatchEvent(new CustomEvent(ORDERS_UPDATED_EVENT, { detail: createdOrder }));
      navigate('/customer/order-confirmation', { replace: true, state: { order: createdOrder } });
    } catch (err) {
      setErrorMsg(err?.message || 'Payment verification failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#F4F7FC] dark:bg-[#081226] p-4 sm:p-6 font-sans">
      <div className="max-w-5xl mx-auto space-y-5">
        <OrderStepBar currentStep={4} />

        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => navigate('/customer/checkout')}
              className="p-2 rounded-xl bg-white dark:bg-[#0B1E40] border border-blue-100 dark:border-blue-900/60 text-[#0B1E40] dark:text-white hover:bg-[#EFF6FF] dark:hover:bg-[#1E40AF]/40 transition-colors cursor-pointer"
              aria-label="Back to checkout"
            >
              <ArrowLeft size={16} />
            </button>
            <div>
              <h1 className="text-lg font-black text-[#0B1E40] dark:text-white">Choose Payment Method</h1>
              <p className="text-xs text-slate-600 dark:text-blue-200/80">
                Select your preferred payment method to complete your order
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-gradient-to-r from-[#0B1E40] via-[#1E40AF] to-[#1D4ED8] text-white p-5 flex items-center justify-between shadow-md">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-blue-100">Total Amount</div>
            <div className="text-2xl font-black mt-0.5">{formatEtb(total)}</div>
            <div className="text-xs text-blue-100 mt-1 flex items-center gap-1.5">
              <MapPin size={13} />
              <span>{address}</span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
            <Wallet size={22} />
          </div>
        </div>

        <form onSubmit={handlePayNow} className="grid grid-cols-1 md:grid-cols-12 gap-5">
          <div className="md:col-span-7 space-y-4">
            <div className="bg-white dark:bg-[#0B1E40] rounded-2xl p-4 border border-blue-100 dark:border-blue-900/50 space-y-2.5 shadow-2xs">
              <div className="text-xs font-extrabold text-[#0B1E40] dark:text-white">
                Choose Payment Method
              </div>

              {[
                { id: 'telebirr', label: 'Telebirr', sub: 'Pay with Telebirr' },
                { id: 'cbe_birr', label: 'CBE Birr', sub: 'Pay with CBE Birr' },
                { id: 'cash', label: 'Cash', sub: 'Pay with cash on delivery' },
                { id: 'bank_transfer', label: 'Bank Transfer', sub: 'CBE / Awash Bank transfer receipt' },
              ].map((m) => {
                const selected = paymentMethod === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setPaymentMethod(m.id);
                      setErrorMsg('');
                    }}
                    className={`w-full flex items-center justify-between p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      selected
                        ? 'border-[#1D4ED8] bg-[#EFF6FF] dark:bg-[#1E40AF]/40'
                        : 'border-blue-100/80 dark:border-blue-900/40 bg-white dark:bg-[#081226]/60 hover:bg-[#F8FAFF] dark:hover:bg-[#1E40AF]/20'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                          selected ? 'border-[#1D4ED8]' : 'border-slate-400'
                        }`}
                      >
                        {selected && <span className="w-2 h-2 rounded-full bg-[#1D4ED8]" />}
                      </span>
                      <div>
                        <div className="text-xs font-extrabold text-[#0B1E40] dark:text-white flex items-center gap-1.5">
                          {m.id === 'cash' && <Banknote size={14} className="text-[#1D4ED8] dark:text-blue-300" />}
                          <span>{m.label}</span>
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-blue-200/75">{m.sub}</div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-300 text-xs font-bold">
                {errorMsg}
              </div>
            )}

            <div className="bg-white dark:bg-[#0B1E40] rounded-2xl p-4 border border-blue-100 dark:border-blue-900/50 space-y-3 shadow-2xs">
              {paymentMethod === 'cash' ? (
                <div className="space-y-1 text-xs">
                  <div className="font-extrabold text-[#0B1E40] dark:text-white flex items-center gap-1.5">
                    <Banknote size={15} className="text-[#1D4ED8] dark:text-blue-300" />
                    <span>Cash Payment</span>
                  </div>
                  <p className="text-slate-600 dark:text-blue-100/80">
                    Pay <span className="font-extrabold text-[#0B1E40] dark:text-white">{formatEtb(total)}</span> in cash when your order arrives. No transaction reference is required.
                  </p>
                </div>
              ) : (
                <>
                  {paymentMethod === 'bank_transfer' && (
                    <div className="space-y-2.5">
                      <div className="grid grid-cols-2 gap-2">
                        {BANK_ACCOUNTS.map((bank) => (
                          <button
                            key={bank.id}
                            type="button"
                            onClick={() => setSelectedBankId(bank.id)}
                            className={`p-2.5 rounded-xl border text-left text-xs font-bold cursor-pointer ${
                              selectedBankId === bank.id
                                ? 'border-[#1D4ED8] bg-[#EFF6FF] dark:bg-[#1E40AF]/40 text-[#1D4ED8] dark:text-white'
                                : 'border-blue-100 dark:border-blue-900/50 text-[#0B1E40] dark:text-blue-100'
                            }`}
                          >
                            {bank.id === 'cbe_bank' ? 'CBE Bank' : 'Awash Bank'}
                          </button>
                        ))}
                      </div>

                      <div className="p-3 rounded-xl bg-[#F4F7FC] dark:bg-[#081226] border border-blue-100 dark:border-blue-900/50 space-y-1 text-xs">
                        <div className="font-extrabold text-[#0B1E40] dark:text-white">{selectedBank.label}</div>
                        <div className="text-slate-600 dark:text-blue-200/80">
                          Account Name:{' '}
                          <span className="font-bold text-[#0B1E40] dark:text-white">{selectedBank.accountName}</span>
                        </div>
                        <div className="text-slate-600 dark:text-blue-200/80">
                          Account Number:{' '}
                          <span className="font-black text-[#1D4ED8] dark:text-blue-300 select-all">
                            {selectedBank.accountNumber}
                          </span>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-[#0B1E40] dark:text-white mb-1">
                          Upload Payment Receipt
                        </label>
                        <label className="flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl border border-dashed border-[#1D4ED8]/60 bg-[#F4F7FC] dark:bg-[#081226] hover:bg-[#EFF6FF] dark:hover:bg-[#1E40AF]/20 cursor-pointer text-center">
                          <Upload size={16} className="text-[#1D4ED8] dark:text-blue-300" />
                          <span className="text-xs font-bold text-[#0B1E40] dark:text-white">
                            {receiptFile ? receiptFile.name : 'Choose receipt image or PDF'}
                          </span>
                          <input
                            type="file"
                            accept="image/*,application/pdf"
                            onChange={handleReceiptChange}
                            className="hidden"
                          />
                        </label>
                        {receiptPreview && (
                          <img
                            src={receiptPreview}
                            alt="Receipt preview"
                            className="w-full h-28 object-cover rounded-xl border border-blue-100 dark:border-blue-900/50 mt-2"
                          />
                        )}
                      </div>
                    </div>
                  )}

                  {(paymentMethod === 'telebirr' || paymentMethod === 'cbe_birr') && (
                    <div>
                      <label className="block text-xs font-bold text-[#0B1E40] dark:text-white mb-1">
                        {paymentMethod === 'telebirr' ? 'Telebirr Phone Number' : 'CBE Birr Phone Number'}
                      </label>
                      <input
                        type="tel"
                        required
                        value={payerPhone}
                        onChange={(e) => setPayerPhone(e.target.value)}
                        placeholder="+251 9..."
                        className="w-full px-3 py-2 rounded-xl border border-blue-100 dark:border-blue-900/60 bg-[#F4F7FC] dark:bg-[#081226] text-xs text-[#0B1E40] dark:text-white focus:outline-none focus:border-[#1D4ED8]"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-bold text-[#0B1E40] dark:text-white mb-1">
                      {paymentMethod === 'telebirr'
                        ? 'Transaction Reference (10 chars, e.g. CG84K2M91P)'
                        : paymentMethod === 'cbe_birr'
                        ? 'Transaction Reference (FT + 10–12 chars, e.g. FT2633689104)'
                        : 'Transfer Reference (8–16 chars, e.g. FT2633690142)'}
                    </label>
                    <input
                      type="text"
                      required={paymentMethod === 'telebirr' || paymentMethod === 'cbe_birr'}
                      value={transactionRef}
                      onChange={(e) => setTransactionRef(e.target.value)}
                      placeholder={paymentMethod === 'telebirr' ? 'CG84K2M91P' : 'FT2633689104'}
                      className="w-full px-3 py-2 rounded-xl border border-blue-100 dark:border-blue-900/60 bg-[#F4F7FC] dark:bg-[#081226] text-xs font-semibold uppercase text-[#0B1E40] dark:text-white focus:outline-none focus:border-[#1D4ED8]"
                    />
                  </div>
                </>
              )}

              <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-blue-200/75 pt-1">
                <ShieldCheck size={14} className="text-[#1D4ED8] dark:text-blue-300 shrink-0" />
                <span>Payment is verified before creating your order.</span>
              </div>

              <button
                type="submit"
                disabled={submitting || pageItems.length === 0}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-50 text-white text-xs font-extrabold py-3 shadow-sm transition-colors cursor-pointer"
              >
                <span>
                  {submitting
                    ? 'Verifying Payment...'
                    : paymentMethod === 'cash'
                    ? 'Pay Now (Cash) →'
                    : 'Pay Now →'}
                </span>
              </button>
            </div>
          </div>

          <div className="md:col-span-5">
            <div className="bg-white dark:bg-[#0B1E40] rounded-2xl p-4 border border-blue-100 dark:border-blue-900/50 space-y-3 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-[#0B1E40] dark:text-white">Order Summary</span>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#1D4ED8] dark:text-blue-300">
                  <ShoppingBag size={12} />
                  {pageItems.length} {pageItems.length === 1 ? 'item' : 'items'}
                </span>
              </div>

              <div className="space-y-2.5 max-h-64 overflow-y-auto">
                {pageItems.map((item) => (
                  <div key={item.id} className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-10 h-10 rounded-lg object-cover shrink-0 border border-blue-100 dark:border-blue-900/50"
                      />
                      <div className="min-w-0">
                        <div className="font-bold text-[#0B1E40] dark:text-white truncate">{item.name}</div>
                        <div className="text-[11px] text-slate-500 dark:text-blue-200/75">Qty: {item.qty}</div>
                      </div>
                    </div>
                    <span className="font-bold text-[#0B1E40] dark:text-white shrink-0">
                      {formatEtb(item.price * item.qty)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-2.5 border-t border-blue-100 dark:border-blue-900/50 space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-500 dark:text-blue-200/80">
                  <span>Subtotal</span>
                  <span>{formatEtb(subtotal)}</span>
                </div>
                <div className="flex justify-between text-slate-500 dark:text-blue-200/80">
                  <span>Delivery Fee</span>
                  <span>{formatEtb(deliveryFee)}</span>
                </div>
                <div className="flex justify-between pt-1 text-sm font-black text-[#0B1E40] dark:text-white">
                  <span>Total</span>
                  <span>{formatEtb(total)}</span>
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export function CustomerOrderConfirmationPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const order = location.state?.order || readLastConfirmedOrder() || readCachedOrders()[0] || null;

  return (
    <div className="min-h-screen w-full bg-[#F4F7FC] dark:bg-[#081226] p-4 sm:p-6 font-sans">
      <div className="max-w-3xl mx-auto space-y-5">
        <OrderStepBar currentStep={5} />

        <div className="bg-white dark:bg-[#0B1E40] rounded-2xl border border-blue-100 dark:border-blue-900/50 p-6 sm:p-8 text-center space-y-4 shadow-2xs">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle2 size={30} />
          </div>

          <div>
            <h1 className="text-2xl font-black text-emerald-700">
              Order submitted successfully
            </h1>
            <p className="text-xs text-slate-500 dark:text-blue-200/75 mt-1">
              Your order has been received and is being prepared.
            </p>
          </div>

          {order && (
            <div className="text-left bg-[#F4F7FC] dark:bg-[#081226] rounded-2xl border border-blue-100 dark:border-blue-900/50 p-4 space-y-2.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-blue-200/75">Order Number</span>
                <span className="font-black text-[#0B1E40] dark:text-white">#{order.orderNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-blue-200/75">Payment Status</span>
                <span className="font-extrabold text-[#1D4ED8] dark:text-blue-300">
                  {order.paymentStatus || 'Verified'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-blue-200/75">Delivery Address</span>
                <span className="font-bold text-[#0B1E40] dark:text-white">{order.address}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-blue-200/75">Payment Method</span>
                <span className="font-bold text-[#0B1E40] dark:text-white">
                  {order.paymentMethod || order.payment_method || 'Online payment'}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-blue-100 dark:border-blue-900/50 text-sm font-black text-[#0B1E40] dark:text-white">
                <span>Order Total</span>
                <span>{formatEtb(order.total ?? order.totalAmount ?? order.total_amount)}</span>
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('/customer/orders', { state: { newOrder: order } })}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-extrabold cursor-pointer"
            >
              <span>Track Order</span>
              <ArrowRight size={14} />
            </button>
            <button
              type="button"
              onClick={() => navigate('/customer/menu')}
              className="w-full sm:w-auto px-5 py-3 rounded-xl bg-white dark:bg-[#081226] border border-blue-200 dark:border-blue-900 text-[#0B1E40] dark:text-white text-xs font-bold cursor-pointer"
            >
              Back to Menu
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function OrdersPageView() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth() || {};

  const [orders, setOrders] = useState(() => {
    const incoming = location.state?.newOrder;
    const cached = readCachedOrders();
    return incoming ? [incoming, ...cached.filter((o) => o.id !== incoming.id)] : cached;
  });
  const [loading, setLoading] = useState(false);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const token = getAuthToken();
      const activeUser = resolveUserForRole('customer', user);
      const dbList = await fetchDbOrders(token, activeUser);
      setOrders((prev) => {
        if (dbList.length > 0) {
          writeCachedOrders(dbList);
          return dbList;
        }
        return prev;
      });
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  useEffect(() => {
    const handleSync = (e) => {
      const created = e?.detail;
      if (created && created.id) {
        setOrders((prev) => {
          const next = [created, ...prev.filter((o) => o.id !== created.id)];
          writeCachedOrders(next);
          return next;
        });
      }
      loadOrders();
    };
    window.addEventListener(ORDERS_UPDATED_EVENT, handleSync);
    return () => window.removeEventListener(ORDERS_UPDATED_EVENT, handleSync);
  }, [loadOrders]);

  return (
    <div className="min-h-screen w-full bg-[#F4F7FC] dark:bg-[#081226] p-4 sm:p-6 font-sans">
      <div className="max-w-5xl mx-auto space-y-5">
        <OrderStepBar currentStep={6} />

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-black text-[#0B1E40] dark:text-white">My Orders</h1>
            <p className="text-xs text-slate-500 dark:text-blue-200/75">
              Your placed orders and live delivery status
            </p>
          </div>
          <button
            type="button"
            onClick={loadOrders}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-[#0B1E40] border border-blue-100 dark:border-blue-900/50 text-xs font-bold text-[#0B1E40] dark:text-white hover:bg-[#EFF6FF] cursor-pointer"
          >
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>
        </div>

        {orders.length === 0 ? (
          <div className="bg-white dark:bg-[#0B1E40] rounded-2xl border border-blue-100 dark:border-blue-900/50 p-10 text-center space-y-3">
            <Package size={24} className="mx-auto text-slate-400" />
            <div className="text-sm font-bold text-[#0B1E40] dark:text-white">No orders found</div>
            <button
              type="button"
              onClick={() => navigate('/customer/menu')}
              className="px-4 py-2 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-bold cursor-pointer"
            >
              Browse Menu
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map((ord) => (
              <div
                key={ord.id}
                className="bg-white dark:bg-[#0B1E40] rounded-2xl border border-blue-100 dark:border-blue-900/50 p-4 space-y-3 shadow-2xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-black text-[#0B1E40] dark:text-white">#{ord.orderNumber}</div>
                    <div className="text-[11px] text-slate-400">{ord.createdAt}</div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-[#EFF6FF] dark:bg-[#1E40AF]/40 text-[#1D4ED8] dark:text-blue-200">
                    {ord.status}
                  </span>
                </div>

                <div className="divide-y divide-blue-50 dark:divide-blue-900/40">
                  {ord.items.map((food) => (
                    <div key={food.id} className="py-2 flex items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={food.image}
                          alt={food.name}
                          className="w-11 h-11 rounded-xl object-cover shrink-0 border border-blue-100 dark:border-blue-900/50"
                        />
                        <div className="min-w-0">
                          <div className="font-bold text-[#0B1E40] dark:text-white truncate">{food.name}</div>
                          <div className="text-[11px] text-slate-500 dark:text-blue-200/75">Qty: {food.qty}</div>
                        </div>
                      </div>
                      <span className="font-bold text-[#0B1E40] dark:text-blue-100 shrink-0">
                        {formatEtb(food.price * food.qty)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-2.5 border-t border-blue-100 dark:border-blue-900/50 flex items-center justify-between text-xs">
                  <div className="font-black text-[#0B1E40] dark:text-white">{formatEtb(ord.total)}</div>
                  <button
                    type="button"
                    onClick={() => navigate(`/customer/track?orderId=${encodeURIComponent(ord.id)}`)}
                    className="inline-flex items-center gap-1 font-bold text-[#1D4ED8] dark:text-blue-300 hover:underline cursor-pointer"
                  >
                    <span>Track Order</span>
                    <ArrowRight size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ==========================================
// 8. PORTAL LAYOUTS & APP LAYOUT
// ==========================================
export function CustomerLayout({ children }) {
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-[#F6F5FA] dark:bg-[#081226] text-[#0B1E40] dark:text-white">
      <ResponsiveSidebar
        isOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        variant="customer"
      >
        <CustomerSidebarContent onCloseMobile={() => setMobileOpen(false)} />
      </ResponsiveSidebar>

      <div className="flex-1 min-w-0 flex flex-col">
        <CustomerHeader
          onOpenCart={() => navigate('/customer/cart')}
          onOpenMobileMenu={() => setMobileOpen(true)}
        />
        <main className="flex-1 min-w-0">{children || <Outlet />}</main>
      </div>
    </div>
  );
}

export function CustomerFlowLayout() {
  const navigate = useNavigate();
  const { cart = [] } = useCart() || {};
  const itemCount = cart.reduce(
    (sum, item) => sum + Number(item.qty ?? item.quantity ?? 1),
    0
  );

  return (
    <div className="customer-flow-theme min-h-screen bg-[#FCFCFE] text-[#151522]">
      <style>{`
        .customer-flow-theme {
          background-color: #fffaf5;
          background-image:
            radial-gradient(circle at 2% 12%, rgba(253, 113, 29, 0.1) 0 42px, transparent 43px),
            radial-gradient(circle at 98% 82%, rgba(34, 197, 94, 0.08) 0 54px, transparent 55px);
        }
        .customer-flow-theme main > div.min-h-screen {
          background-color: #fffaf5 !important;
          background-image:
            radial-gradient(circle at 0% 12%, rgba(253, 113, 29, 0.08) 0 48px, transparent 49px),
            radial-gradient(circle at 100% 88%, rgba(34, 197, 94, 0.07) 0 58px, transparent 59px);
        }
        .customer-flow-theme [class*="dark:bg-[#0B1E40]"] { background-color: #ffffff !important; }
        .customer-flow-theme [class*="dark:bg-[#081226]"] { background-color: #fffaf5 !important; }
        .customer-flow-theme [class*="dark:bg-[#1E40AF]"] { background-color: #fff1e6 !important; }
        .customer-flow-theme [class*="dark:bg-blue-950"] { background-color: #f1e4dc !important; }
        .customer-flow-theme [class*="dark:text-white"] { color: #172033 !important; }
        .customer-flow-theme [class*="dark:text-slate-300"] { color: #475569 !important; }
        .customer-flow-theme [class*="dark:text-blue-300"] { color: #EA580C !important; }
        .customer-flow-theme [class*="dark:text-blue-100"] { color: #475569 !important; }
        .customer-flow-theme [class*="dark:text-blue-200"] { color: #64748b !important; }
        .customer-flow-theme [class*="dark:border-blue-"] { border-color: #f1e4dc !important; }
        .customer-flow-theme [class*="dark:hover:bg-[#1E40AF]"]:hover { background-color: #fff1e6 !important; }
        .customer-flow-theme input,
        .customer-flow-theme textarea {
          color-scheme: light;
        }
        .customer-flow-theme [class*="rounded-2xl"][class*="border"] {
          box-shadow: 0 10px 28px rgba(73, 45, 28, 0.06);
        }
        .customer-flow-theme [class*="bg-[#1D4ED8]"] { background-color: #FD711D !important; }
        .customer-flow-theme [class*="hover:bg-[#1E40AF]"]:hover { background-color: #E85C0C !important; }
        .customer-flow-theme [class*="text-[#1D4ED8]"] { color: #FD711D !important; }
        .customer-flow-theme [class*="border-[#1D4ED8]"] { border-color: #FD711D !important; }
        .customer-flow-theme [class*="focus:border-[#1D4ED8]"]:focus { border-color: #FD711D !important; }
        .customer-flow-theme [class*="ring-[#1D4ED8]"] { --tw-ring-color: #FD711D !important; }
        .customer-flow-theme [class*="accent-[#1D4ED8]"] { accent-color: #FD711D !important; }
        .customer-flow-theme [class*="bg-[#EFF6FF]"] { background-color: #FFF4EA !important; }
        .customer-flow-theme [class*="bg-[#F4F7FC]"] { background-color: #FCFCFE !important; }
        .customer-flow-theme [class*="border-blue-100"] { border-color: #F1E4DC !important; }
        .customer-flow-theme [class*="from-[#0B1E40]"] { background-image: linear-gradient(110deg, #FB8C36, #FD711D) !important; }
      `}</style>
      <header className="h-12 bg-[#131313] text-white px-4 sm:px-6 flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate('/customer')}
          className="flex items-center gap-2 cursor-pointer"
          aria-label="TastyBite home"
        >
          <span className="w-8 h-8 rounded-full bg-[#FD711D]/15 text-[#FD711D] flex items-center justify-center">
            <ChefHat size={22} />
          </span>
          <span className="leading-none text-left">
            <span className="block text-sm font-black">
              Tasty<span className="text-[#FD711D]">Bite</span>
            </span>
            <span className="block text-[9px] text-white/70">Restaurant</span>
          </span>
        </button>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/customer/cart')}
            className="relative p-2 text-white hover:text-[#FD711D] cursor-pointer"
            aria-label={`Cart, ${itemCount} items`}
          >
            <ShoppingBag size={19} />
            {itemCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 rounded-full bg-[#FD711D] text-white text-[9px] font-bold flex items-center justify-center">
                {itemCount}
              </span>
            )}
          </button>
          <ProfileBadge role="customer" />
        </div>
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  );
}

export function StaffLayout({ role, children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const portal = PORTALS[role];

  return (
    <div className="min-h-screen flex bg-[#F4F7FC] dark:bg-[#081226] text-[#0B1E40] dark:text-white">
      <ResponsiveSidebar isOpen={mobileOpen} onClose={() => setMobileOpen(false)}>
        <StaffSidebarContent role={role} onCloseMobile={() => setMobileOpen(false)} />
      </ResponsiveSidebar>

      <div className="flex-1 min-w-0 flex flex-col">
        <PortalHeader
          title={portal?.portalTitle || 'Portal'}
          subtitle={portal?.subtitle || ''}
          roleName={portal?.roleName || role}
          onOpenMobileMenu={() => setMobileOpen(true)}
        />
        <main className="flex-1 min-w-0">{children || <Outlet />}</main>
      </div>
    </div>
  );
}

export function AdminLayout({ children }) {
  return <StaffLayout role="admin">{children}</StaffLayout>;
}

export function CashierLayout({ children }) {
  return <StaffLayout role="cashier">{children}</StaffLayout>;
}

export function KitchenLayout({ children }) {
  return <StaffLayout role="kitchen">{children}</StaffLayout>;
}

export function ManagerLayout({ children }) {
  return <StaffLayout role="manager">{children}</StaffLayout>;
}

export function WaiterLayout({ children }) {
  return <StaffLayout role="waiter">{children}</StaffLayout>;
}

export function AppLayout({ role }) {
  const { user } = useAuth() || {};
  const location = useLocation();

  const resolvedRole = (() => {
    if (role && PORTALS[role]) return role;
    if (role === 'customer') return 'customer';
    const path = location.pathname;
    if (path.startsWith('/admin')) return 'admin';
    if (path.startsWith('/cashier')) return 'cashier';
    if (path.startsWith('/kitchen')) return 'kitchen';
    if (path.startsWith('/manager')) return 'manager';
    if (path.startsWith('/waiter')) return 'waiter';
    if (path.startsWith('/customer')) return 'customer';
    const uRole = String(user?.role || getStoredUser()?.role || 'customer').toLowerCase();
    return PORTALS[uRole] ? uRole : 'customer';
  })();

  if (resolvedRole === 'customer') {
    return (
      <ThemeLayout>
        <CustomerLayout>
          <Outlet />
        </CustomerLayout>
      </ThemeLayout>
    );
  }

  return (
    <ThemeLayout>
      <StaffLayout role={resolvedRole}>
        <Outlet />
      </StaffLayout>
    </ThemeLayout>
  );
}

export {
  readResume,
  clearResume,
  extractToken,
  extractUser,
  hasValidCustomerSession,
  authRequest,
  fetchDbCart,
  saveDbCart,
  getInitialsFromName,
};




