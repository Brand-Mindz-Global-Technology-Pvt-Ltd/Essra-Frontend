import { useState } from 'react';

import AdminLayout from '../../components/admin/AdminLayout';

import Dashboard from './Dashboard';
import Customers from './Customers';
import Categories from './Categories';
import Products from './Products';
import Orders from './Orders';
import Settings from './Settings';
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

function AdminWorkspace() {
  const [activePage, setActivePage] = useState('Dashboard');

  const pages = {
    Dashboard: <Dashboard onNavigate={setActivePage} />,
    Customers: <Customers />,
    Category: <Categories />,
    Products: <Products />,
    Orders: <Orders />,
    Settings: <Settings />,
  };

  return (
    <AdminLayout activePage={activePage} onNavigate={setActivePage}>
      {pages[activePage] || <Dashboard onNavigate={setActivePage} />}
    </AdminLayout>
  );
}
