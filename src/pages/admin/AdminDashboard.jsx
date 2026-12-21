import { useCallback, useRef, useState } from 'react';

import AdminLayout from '../../components/admin/AdminLayout';

import Dashboard from './Dashboard';
import Customers from './Customers';
import Categories from './Categories';
import Products from './Products';
import Orders from './Orders';
import Offers from './Offers';
import Enquiries from './Enquiries';
import Blogs from './Blogs';
import Settings from './Settings';
import Payments from './Payments';
import AdminAuthProvider from '@/components/admin/AdminAuthProvider';
import { useAdminAuth } from '@/hooks/AdminAuthContext';
import AdminLogin from './AdminLogin';

export default function AdminDashboard() {
  return (
    <AdminAuthProvider>
      <AdminAccess />
    </AdminAuthProvider>
  );
}

function AdminAccess() {
  const { admin, checking } = useAdminAuth();
  if (checking)
    return (
      <main
        className="grid min-h-screen place-items-center bg-[#fbfbf9]"
        role="status"
      >
        Checking admin session…
      </main>
    );
  if (!admin) return <AdminLogin />;
  return <AdminWorkspace />;
}

export function AdminWorkspace() {
  const [activePage, setActivePage] = useState(() => new URLSearchParams(window.location.search).get('view') === 'payments' ? 'Payments' : 'Dashboard');
  const leaveGuard = useRef(null);
  const registerLeaveGuard = useCallback((guard) => {
    leaveGuard.current = guard;
    return () => {
      if (leaveGuard.current === guard) leaveGuard.current = null;
    };
  }, []);
  const canLeave = () => !leaveGuard.current || leaveGuard.current();
  const navigate = (page) => {
    if (page === activePage || !canLeave()) return;
    setActivePage(page);
    const url = new URL(window.location.href);
    if (page === 'Payments') url.searchParams.set('view', 'payments');
    else url.searchParams.delete('view');
    window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
  };

  const pages = {
    Dashboard: <Dashboard onNavigate={navigate} />,
    Customers: <Customers registerLeaveGuard={registerLeaveGuard} />,
    Category: <Categories />,
    Products: <Products />,
    Orders: <Orders />,
    Payments: <Payments />,
    Offers: <Offers />,
    Enquiries: <Enquiries />,
    Blog: <Blogs />,
    Settings: <Settings />,
  };

  return (
    <AdminLayout
      activePage={activePage}
      onNavigate={navigate}
      onBeforeLeave={canLeave}
    >
      {pages[activePage] || <Dashboard onNavigate={navigate} />}
    </AdminLayout>
  );
}
