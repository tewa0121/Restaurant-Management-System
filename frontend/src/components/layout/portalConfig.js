import {
  Home, Utensils, Grid, Tag, ShoppingBag, Heart, Clock, User, BookOpen, HelpCircle,
  Bell, CreditCard, CheckCircle2, LayoutDashboard, ChefHat, Receipt, Users,
  UtensilsCrossed, Settings as SettingsIcon, Calendar, UserCheck, UserCog, Boxes,
  Truck, BarChart3, History, DollarSign, FileText, AlertTriangle, CheckSquare,
  RotateCcw, Printer, Plus, ClipboardList, ArrowLeftRight, CalendarDays,
} from 'lucide-react';

// ==========================================
// PORTAL CONFIG (roles + paths match App.jsx)
// ==========================================
export const PORTALS = {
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
          { label: 'Menu Management', icon: UtensilsCrossed, path: '/admin/panel/menu-management' },
          { label: 'Table Management', icon: Grid, path: '/admin/panel/table-management' },
          { label: 'Order Management', icon: Receipt, path: '/admin/panel/order-management' },
          { label: 'Reservation Management', icon: Calendar, path: '/admin/panel/reservation-management' },
          { label: 'Customer Management', icon: UserCheck, path: '/admin/panel/customer-management' },
          { label: 'Employee Management', icon: UserCog, path: '/admin/panel/employee-management' },
          { label: 'Staff Schedule', icon: CalendarDays, path: '/admin/panel/staff-schedule' },
          { label: 'Inventory Management', icon: Boxes, path: '/admin/panel/inventory-management' },
          { label: 'Stock Movements', icon: ArrowLeftRight, path: '/admin/panel/stock-movements' },
          { label: 'Recipes', icon: BookOpen, path: '/admin/panel/recipes' },
          { label: 'Supplier Management', icon: Truck, path: '/admin/panel/supplier-management' },
          { label: 'Purchase Orders', icon: ClipboardList, path: '/admin/panel/purchase-orders' },
          { label: 'Delivery Management', icon: Truck, path: '/admin/panel/delivery-management' },
          { label: 'Payment Management', icon: DollarSign, path: '/admin/panel/payment-management' },
          { label: 'Refund Approvals', icon: RotateCcw, path: '/admin/panel/refund-approvals' },
          { label: 'Promo Codes', icon: Tag, path: '/admin/panel/promo-codes' },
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
          { label: 'My Shifts', icon: CalendarDays, path: '/cashier/my-shifts' },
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
          { label: 'Stock Movements', icon: ArrowLeftRight, path: '/kitchen/stock-movements' },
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
          { label: 'My Shifts', icon: CalendarDays, path: '/kitchen/my-shifts' },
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
          { label: 'Stock Movements', icon: ArrowLeftRight, path: '/manager/stock-movements' },
          { label: 'Recipes', icon: BookOpen, path: '/manager/recipes' },
          { label: 'Reservations', icon: Calendar, path: '/manager/reservations' },
          { label: 'Menu Management', icon: UtensilsCrossed, path: '/manager/menu-management' },
          { label: 'Employees', icon: UserCog, path: '/manager/employees' },
          { label: 'Staff Schedule', icon: CalendarDays, path: '/manager/staff-schedule' },
          { label: 'Customers', icon: UserCheck, path: '/manager/customers' },
          { label: 'Suppliers', icon: Truck, path: '/manager/suppliers' },
          { label: 'Purchase Orders', icon: ClipboardList, path: '/manager/purchase-orders' },
          { label: 'Refund Approvals', icon: RotateCcw, path: '/manager/refund-approvals' },
          { label: 'Promo Codes', icon: Tag, path: '/manager/promo-codes' },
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
          { label: 'My Shifts', icon: CalendarDays, path: '/waiter/my-shifts' },
          { label: 'Notifications', icon: Bell, path: '/waiter/notifications' },
          { label: 'My Profile', icon: User, path: '/waiter/profile' },
          { label: 'Settings', icon: SettingsIcon, path: '/waiter/settings' },
        ],
      },
    ],
  },
};

export const CUSTOMER_NAV = [
  { label: 'Home', icon: Home, path: '/customer' },
  { label: 'Browse Menu', icon: Utensils, path: '/customer/menu' },
  { label: 'Categories', icon: Grid, path: '/customer/categories' },
  { label: 'Offers & Deals', icon: Tag, path: '/customer/offers' },
  { label: 'Book a Table', icon: Calendar, path: '/customer/reservations' },
  { label: 'My Orders', icon: ShoppingBag, path: '/customer/orders' },
  { label: 'Favorites', icon: Heart, path: '/customer/favorites' },
  { label: 'Track Order', icon: Clock, path: '/customer/track' },
  { label: 'Profile', icon: User, path: '/customer/profile' },
  { label: 'Address Book', icon: BookOpen, path: '/customer/address' },
  { label: 'Help & Support', icon: HelpCircle, path: '/customer/help' },
];

// Links shown in the header profile menu (Sign out is added by UserBadge).
// Only the waiter and customer portals have a dedicated profile page.
export const PROFILE_MENU = {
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

// Where each role lands when a notification of a given type is clicked,
// and where its full notifications page lives (routes are declared in App.jsx).
export const NOTIFICATION_TARGETS = {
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
    reservation: '/reservations',
  },
};

export const isPathActive = (current, itemPath) =>
  current === itemPath || (itemPath !== '/customer' && current.startsWith(itemPath + '/'));

export const resolvePortalFromPath = (pathname = '') => {
  if (pathname.startsWith('/admin')) return 'admin';
  if (pathname.startsWith('/cashier')) return 'cashier';
  if (pathname.startsWith('/kitchen')) return 'kitchen';
  if (pathname.startsWith('/manager')) return 'manager';
  if (pathname.startsWith('/waiter')) return 'waiter';
  return 'customer';
};