import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import { NotificationProvider } from './context/NotificationContext';
import { CartProvider } from './context/CartContext';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import ProtectedRoute from './routes/ProtectedRoute';
import ErrorBoundary from './components/common/ErrorBoundary';
import PageLoader from './components/common/PageLoader';

// --- LAYOUTS ---
import {
  AdminLayout,
  CashierLayout,
  KitchenLayout,
  ManagerLayout,
  WaiterLayout,
  CustomerLayout,
} from './components/layout/AppLayout';

// --- AUTH PAGES ---
import Login from './pages/auth/Login';
import SignUp from './pages/auth/SignUp';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';

// --- ADMIN PAGES ---
// import Restaurants from './pages/admin/Restaurants'; // hidden: single-restaurant system

// --- CASHIER PAGES ---

// --- KITCHEN PAGES ---

// --- MANAGER PAGES ---

// --- WAITER PAGES ---

// --- CUSTOMER PAGES ---
import Home from './pages/customer/Home';

// --- CODE-SPLIT PAGES (each is downloaded the first time it is opened) ---
const AdminDashboard = lazy(() => import('./pages/admin/Dashboard'));
const UsersAndRoles = lazy(() => import('./pages/admin/UsersAndRoles'));
const AdminMenuManagement = lazy(() => import('./pages/admin/MenuManagement'));
const AdminTableManagement = lazy(() => import('./pages/admin/TableManagement'));
const OrderManagement = lazy(() => import('./pages/admin/OrderManagement'));
const ReservationManagement = lazy(() => import('./pages/admin/ReservationManagement'));
const CustomerManagement = lazy(() => import('./pages/admin/CustomerManagement'));
const EmployeeManagement = lazy(() => import('./pages/admin/EmployeeManagement'));
const AdminInventoryManagement = lazy(() => import('./pages/admin/InventoryManagement'));
const SupplierManagement = lazy(() => import('./pages/admin/SupplierManagement'));
const DeliveryManagement = lazy(() => import('./pages/admin/DeliveryManagement'));
const PaymentManagement = lazy(() => import('./pages/admin/PaymentManagement'));
const ReportsAndAnalytics = lazy(() => import('./pages/admin/ReportsAndAnalytics'));
const LogsAndActivity = lazy(() => import('./pages/admin/LogsAndActivity'));
const Settings = lazy(() => import('./pages/admin/Settings'));
const CashierDashboard = lazy(() => import('./pages/cashier/Dashboard'));
const NewBill = lazy(() => import('./pages/cashier/NewBill'));
const ActiveBills = lazy(() => import('./pages/cashier/ActiveBills'));
const HoldBills = lazy(() => import('./pages/cashier/HoldBills'));
const OrderHistory = lazy(() => import('./pages/cashier/OrderHistory'));
const PaymentHistory = lazy(() => import('./pages/cashier/PaymentHistory'));
const Refunds = lazy(() => import('./pages/cashier/Refunds'));
const Receipts = lazy(() => import('./pages/cashier/Receipts'));
const SalesSummary = lazy(() => import('./pages/cashier/SalesSummary'));
const DailyCashReport = lazy(() => import('./pages/cashier/DailyCashReport'));
const Customers = lazy(() => import('./pages/cashier/Customers'));
const CashierSettings = lazy(() => import('./pages/cashier/Settings'));
const KitchenDashboard = lazy(() => import('./pages/kitchen/Dashboard'));
const IncomingOrders = lazy(() => import('./pages/kitchen/IncomingOrders'));
const InProgressOrders = lazy(() => import('./pages/kitchen/InProgressOrders'));
const ReadyToServe = lazy(() => import('./pages/kitchen/ReadyToServe'));
const CompletedOrders = lazy(() => import('./pages/kitchen/CompletedOrders'));
const Ingredients = lazy(() => import('./pages/kitchen/Ingredients'));
const StockAlerts = lazy(() => import('./pages/kitchen/StockAlerts'));
const KitchenReports = lazy(() => import('./pages/kitchen/KitchenReports'));
const Performance = lazy(() => import('./pages/kitchen/Performance'));
const KitchenSettings = lazy(() => import('./pages/kitchen/Settings'));
const ManagerDashboard = lazy(() => import('./pages/manager/Dashboard'));
const ManagerOrders = lazy(() => import('./pages/manager/Orders'));
const ManagerTableManagement = lazy(() => import('./pages/manager/TableManagement'));
const ManagerInventoryManagement = lazy(() => import('./pages/manager/InventoryManagement'));
const ManagerReservations = lazy(() => import('./pages/manager/Reservations'));
const ManagerMenuManagement = lazy(() => import('./pages/manager/MenuManagement'));
const ManagerEmployees = lazy(() => import('./pages/manager/Employees'));
const ManagerCustomers = lazy(() => import('./pages/manager/Customers'));
const ManagerSuppliers = lazy(() => import('./pages/manager/Suppliers'));
const ManagerReports = lazy(() => import('./pages/manager/Reports'));
const ManagerSalesAndRevenue = lazy(() => import('./pages/manager/SalesAndRevenue'));
const ManagerAnalytics = lazy(() => import('./pages/manager/Analytics'));
const ManagerSettings = lazy(() => import('./pages/manager/Settings'));
const ManagerActivityLog = lazy(() => import('./pages/manager/ActivityLog'));
const WaiterDashboard = lazy(() => import('./pages/waiter/Dashboard'));
const WaiterTables = lazy(() => import('./pages/waiter/MyTables'));
const WaiterNewOrder = lazy(() => import('./pages/waiter/NewOrder'));
const WaiterOrders = lazy(() => import('./pages/waiter/Orders'));
const WaiterOrderHistory = lazy(() => import('./pages/waiter/OrderHistory'));
const WaiterTablesGrid = lazy(() => import('./pages/waiter/Tables'));
const WaiterReservations = lazy(() => import('./pages/waiter/Reservations'));
const WaiterCustomers = lazy(() => import('./pages/waiter/Customers'));
const WaiterCustomerRequests = lazy(() => import('./pages/waiter/CustomerRequests'));
const WaiterNotifications = lazy(() => import('./pages/waiter/Notifications'));
const WaiterProfile = lazy(() => import('./pages/waiter/Profile'));
const WaiterSettings = lazy(() => import('./pages/waiter/Settings'));
const BrowseMenu = lazy(() => import('./pages/customer/BrowseMenu'));
const Categories = lazy(() => import('./pages/customer/Categories'));
const OffersAndDeals = lazy(() => import('./pages/customer/OffersAndDeals'));
const MyOrders = lazy(() => import('./pages/customer/MyOrders'));
const Favorites = lazy(() => import('./pages/customer/Favorites'));
const TrackOrder = lazy(() => import('./pages/customer/TrackOrder'));
const Profile = lazy(() => import('./pages/customer/Profile'));
const AddressBook = lazy(() => import('./pages/customer/AddressBook'));
const HelpSupport = lazy(() => import('./pages/customer/HelpSupport'));
const Cart = lazy(() => import('./pages/customer/Cart'));
const Checkout = lazy(() => import('./pages/customer/Checkout'));
const CustomerReservations = lazy(() => import('./pages/customer/Reservations'));

// --- Pages shared by several portals ---
const RefundApprovals = lazy(() => import('./pages/shared/RefundApprovals'));
const PromoCodes = lazy(() => import('./pages/shared/PromoCodes'));
const Recipes = lazy(() => import('./pages/shared/Recipes'));
const StockMovements = lazy(() => import('./pages/shared/StockMovements'));
const PurchaseOrders = lazy(() => import('./pages/shared/PurchaseOrders'));
const StaffScheduling = lazy(() => import('./pages/shared/StaffScheduling'));
const MyShifts = lazy(() => import('./pages/shared/MyShifts'));

export default function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <NotificationProvider>
          <CartProvider>
            <BrowserRouter
              future={{
                v7_startTransition: true,
                v7_relativeSplatPath: true,
              }}
            >
              <ErrorBoundary>
              <Suspense fallback={<PageLoader fullScreen />}>
              <Routes>
                {/* 1A. ROOT CUSTOMER ROUTES */}
                <Route path="/" element={<CustomerLayout />}>
                  <Route index element={<Home />} />
                  <Route path="menu" element={<BrowseMenu />} />
                  <Route path="categories" element={<Categories />} />
                  <Route path="offers" element={<OffersAndDeals />} />
                  <Route path="reservations" element={<CustomerReservations />} />
                  <Route path="orders" element={<MyOrders />} />
                  <Route path="favorites" element={<Favorites />} />
                  <Route path="track" element={<TrackOrder />} />
                  <Route path="track-order" element={<TrackOrder />} />
                  <Route path="profile" element={<Profile />} />
                  <Route path="address" element={<AddressBook />} />
                  <Route path="addresses" element={<AddressBook />} />
                  <Route path="help" element={<HelpSupport />} />
                  <Route path="notifications" element={<WaiterNotifications />} />
                  <Route path="cart" element={<Cart />} />
                  <Route path="checkout" element={<Checkout />} />
                </Route>

                {/* 1B. ALIAS FOR /customer/* ROUTES */}
                <Route path="/customer" element={<CustomerLayout />}>
                  <Route index element={<Home />} />
                  <Route path="menu" element={<BrowseMenu />} />
                  <Route path="categories" element={<Categories />} />
                  <Route path="offers" element={<OffersAndDeals />} />
                  <Route path="reservations" element={<CustomerReservations />} />
                  <Route path="orders" element={<MyOrders />} />
                  <Route path="favorites" element={<Favorites />} />
                  <Route path="track" element={<TrackOrder />} />
                  <Route path="track-order" element={<TrackOrder />} />
                  <Route path="profile" element={<Profile />} />
                  <Route path="address" element={<AddressBook />} />
                  <Route path="addresses" element={<AddressBook />} />
                  <Route path="help" element={<HelpSupport />} />
                  <Route path="notifications" element={<WaiterNotifications />} />
                  <Route path="cart" element={<Cart />} />
                  <Route path="checkout" element={<Checkout />} />
                </Route>

                {/* 2. AUTHENTICATION */}
                <Route path="/admin" element={<Login />} />
                <Route path="/login" element={<Navigate to="/admin" replace />} />
                <Route path="/signup" element={<SignUp />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password" element={<ResetPassword />} />

                {/* 3. ADMIN MANAGEMENT ROUTES */}
                <Route
                  element={
                    <ProtectedRoute
                      allowedRoles={['Super Administrator', 'superadmin', 'admin']}
                    />
                  }
                >
                  <Route path="/admin/panel" element={<AdminLayout />}>
                    <Route index element={<Navigate to="dashboard" replace />} />
                    <Route path="dashboard" element={<AdminDashboard />} />
                    <Route path="users-and-roles" element={<UsersAndRoles />} />
                    <Route path="menu-management" element={<AdminMenuManagement />} />
                    <Route path="table-management" element={<AdminTableManagement />} />
                    <Route path="order-management" element={<OrderManagement />} />
                    <Route path="reservation-management" element={<ReservationManagement />} />
                    <Route path="customer-management" element={<CustomerManagement />} />
                    <Route path="employee-management" element={<EmployeeManagement />} />
                    <Route path="staff-schedule" element={<StaffScheduling />} />
                    <Route path="inventory-management" element={<AdminInventoryManagement />} />
                    <Route path="stock-movements" element={<StockMovements />} />
                    <Route path="recipes" element={<Recipes />} />
                    <Route path="supplier-management" element={<SupplierManagement />} />
                    <Route path="purchase-orders" element={<PurchaseOrders />} />
                    <Route path="delivery-management" element={<DeliveryManagement />} />
                    <Route path="payment-management" element={<PaymentManagement />} />
                    <Route path="refund-approvals" element={<RefundApprovals />} />
                    <Route path="promo-codes" element={<PromoCodes />} />
                    <Route path="reports-and-analytics" element={<ReportsAndAnalytics />} />
                    <Route path="logs-and-activity" element={<LogsAndActivity />} />
                    <Route path="notifications" element={<WaiterNotifications />} />
                    {/* <Route path="restaurants" element={<Restaurants />} /> */}
                    <Route path="settings" element={<Settings />} />
                  </Route>
                </Route>

                {/* 4. CASHIER ROUTES */}
                <Route element={<ProtectedRoute allowedRoles={['Cashier', 'cashier']} />}>
                  <Route path="/cashier" element={<CashierLayout />}>
                    <Route index element={<Navigate to="dashboard" replace />} />
                    <Route path="dashboard" element={<CashierDashboard />} />
                    <Route path="new-bill" element={<NewBill />} />
                    <Route path="active-bills" element={<ActiveBills />} />
                    <Route path="hold-bills" element={<HoldBills />} />
                    <Route path="order-history" element={<OrderHistory />} />
                    <Route path="payment-history" element={<PaymentHistory />} />
                    <Route path="refunds" element={<Refunds />} />
                    <Route path="receipts" element={<Receipts />} />
                    <Route path="sales-summary" element={<SalesSummary />} />
                    <Route path="daily-cash-report" element={<DailyCashReport />} />
                    <Route path="my-shifts" element={<MyShifts />} />
                    <Route path="customers" element={<Customers />} />
                    <Route path="settings" element={<CashierSettings />} />
                    <Route path="notifications" element={<WaiterNotifications />} />
                  </Route>
                </Route>

                {/* 5. KITCHEN ROUTES */}
                <Route element={<ProtectedRoute allowedRoles={['Kitchen Staff', 'kitchen']} />}>
                  <Route path="/kitchen" element={<KitchenLayout />}>
                    <Route index element={<Navigate to="dashboard" replace />} />
                    <Route path="dashboard" element={<KitchenDashboard />} />
                    <Route path="incoming-orders" element={<IncomingOrders />} />
                    <Route path="in-progress" element={<InProgressOrders />} />
                    <Route path="ready-to-serve" element={<ReadyToServe />} />
                    <Route path="completed-orders" element={<CompletedOrders />} />
                    <Route path="ingredients" element={<Ingredients />} />
                    <Route path="stock-movements" element={<StockMovements />} />
                    <Route path="stock-alerts" element={<StockAlerts />} />
                    <Route path="reports" element={<KitchenReports />} />
                    <Route path="performance" element={<Performance />} />
                    <Route path="my-shifts" element={<MyShifts />} />
                    <Route path="settings" element={<KitchenSettings />} />
                    <Route path="notifications" element={<WaiterNotifications />} />
                  </Route>
                </Route>

                {/* 6. MANAGER ROUTES */}
                <Route
                  element={
                    <ProtectedRoute allowedRoles={['Restaurant Manager', 'manager']} />
                  }
                >
                  <Route path="/manager" element={<ManagerLayout />}>
                    <Route index element={<Navigate to="dashboard" replace />} />
                    <Route path="dashboard" element={<ManagerDashboard />} />
                    <Route path="orders" element={<ManagerOrders />} />
                    <Route path="table-management" element={<ManagerTableManagement />} />
                    <Route
                      path="inventory-management"
                      element={<ManagerInventoryManagement />}
                    />
                    <Route path="stock-movements" element={<StockMovements />} />
                    <Route path="recipes" element={<Recipes />} />
                    <Route path="reservations" element={<ManagerReservations />} />
                    <Route path="menu-management" element={<ManagerMenuManagement />} />
                    <Route path="employees" element={<ManagerEmployees />} />
                    <Route path="staff-schedule" element={<StaffScheduling />} />
                    <Route path="customers" element={<ManagerCustomers />} />
                    <Route path="suppliers" element={<ManagerSuppliers />} />
                    <Route path="purchase-orders" element={<PurchaseOrders />} />
                    <Route path="refund-approvals" element={<RefundApprovals />} />
                    <Route path="promo-codes" element={<PromoCodes />} />
                    <Route path="reports" element={<ManagerReports />} />
                    <Route path="sales-and-revenue" element={<ManagerSalesAndRevenue />} />
                    <Route path="analytics" element={<ManagerAnalytics />} />
                    <Route path="settings" element={<ManagerSettings />} />
                    <Route path="activity-log" element={<ManagerActivityLog />} />
                    <Route path="notifications" element={<WaiterNotifications />} />
                  </Route>
                </Route>

                {/* 7. WAITER ROUTES */}
                <Route element={<ProtectedRoute allowedRoles={['Waiter', 'waiter']} />}>
                  <Route path="/waiter" element={<WaiterLayout />}>
                    <Route index element={<Navigate to="dashboard" replace />} />
                    <Route path="dashboard" element={<WaiterDashboard />} />
                    <Route path="my-tables" element={<WaiterTables />} />
                    <Route path="new-order" element={<WaiterNewOrder />} />
                    <Route path="orders" element={<WaiterOrders />} />
                    <Route path="order-history" element={<WaiterOrderHistory />} />
                    <Route path="tables" element={<WaiterTablesGrid />} />
                    <Route path="reservations" element={<WaiterReservations />} />
                    <Route path="customers" element={<WaiterCustomers />} />
                    <Route path="customer-requests" element={<WaiterCustomerRequests />} />
                    <Route path="my-shifts" element={<MyShifts />} />
                    <Route path="notifications" element={<WaiterNotifications />} />
                    <Route path="profile" element={<WaiterProfile />} />
                    <Route path="settings" element={<WaiterSettings />} />
                  </Route>
                </Route>

                {/* Catch-all unknown routes redirect to Home */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
              </Suspense>
              </ErrorBoundary>
            </BrowserRouter>
          </CartProvider>
        </NotificationProvider>
      </ThemeProvider>
    </AuthProvider>
  );
}