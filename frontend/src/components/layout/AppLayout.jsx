import React, { useState, Suspense } from 'react';
import { useLocation, Outlet } from 'react-router-dom';
import ThemeLayout from './ThemeLayout';
import PageLoader from '../common/PageLoader';
import { PORTALS, resolvePortalFromPath } from './portalConfig';
import { ResponsiveSidebar, CustomerSidebarContent, StaffSidebarContent } from './Sidebars';
import { CustomerHeader, PortalHeader } from './Headers';
import { CustomerCartPanel } from './CustomerCartPanel';
import { NotificationBell } from './NotificationBell';
import { useRememberCustomerPage } from '../../utils/returnTo';

// Re-exported so existing imports keep working.
export {
  CustomerSidebarContent,
  StaffSidebarContent,
  CustomerHeader,
  PortalHeader,
  CustomerCartPanel,
  NotificationBell,
};

// ==========================================
// CUSTOMER LAYOUT
// ==========================================
export function CustomerLayout({ children, context }) {
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // So a customer who has to sign in is brought back to the page they were on.
  useRememberCustomerPage();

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
            onOpenCart={() => setIsCartOpen((v) => !v)}
            onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          />
          <main className="flex-1 overflow-y-auto p-4 sm:p-6 bg-gray-50 dark:bg-[#070D19] relative pointer-events-auto">
            {children || (
              <Suspense fallback={<PageLoader />}>
                <Outlet context={{ ...context, isCartOpen, setIsCartOpen }} />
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
// SHARED STAFF PORTAL LAYOUT
// ==========================================
function StaffPortalLayout({ role, children, context }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const portal = PORTALS[role] || PORTALS.admin;

  // On a phone the button opens the drawer; on a computer it hides/shows the sidebar.
  const handleMenuClick = () => {
    if (window.matchMedia('(min-width: 768px)').matches) setIsCollapsed((v) => !v);
    else setIsMobileMenuOpen(true);
  };

  return (
    <ThemeLayout>
      <div className="flex flex-row h-screen w-full overflow-hidden relative bg-[#F6F7FB] dark:bg-[#070D19] font-sans">
        <ResponsiveSidebar
          variant="staff"
          collapsed={isCollapsed}
          isOpen={isMobileMenuOpen}
          onClose={() => setIsMobileMenuOpen(false)}
        >
          <StaffSidebarContent role={role} onCloseMobile={() => setIsMobileMenuOpen(false)} />
        </ResponsiveSidebar>

        <div className="flex-1 flex flex-col min-w-0 h-screen relative overflow-hidden">
          <PortalHeader role={role} roleName={portal.roleName} onMenuClick={handleMenuClick} />
          <main className="flex-1 p-4 sm:p-6 overflow-y-auto bg-[#F6F7FB] dark:bg-[#070D19] text-gray-900 dark:text-slate-100">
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
// STAFF LAYOUTS + DEFAULT APPLAYOUT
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