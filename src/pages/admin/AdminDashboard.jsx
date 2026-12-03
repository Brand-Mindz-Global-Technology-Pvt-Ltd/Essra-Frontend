import { useState } from 'react';

import AdminLayout from '../../components/admin/AdminLayout';

import Dashboard from './Dashboard';
import Customers from './Customers';
import Categories from './Categories';
import Products from './Products';
import Orders from './Orders';
import Inventory from './Inventory';
import Banners from './Banners';
import CMSPages from './CMSPages';
import Testimonials from './Testimonials';
import Profile from './Profile';
import Settings from './Settings';

export default function AdminDashboard() {
  const [activePage, setActivePage] = useState('Dashboard');

  const pages = {
    Dashboard: <Dashboard onNavigate={setActivePage} />,
    Customers: <Customers />,
    Category: <Categories />,
    Products: <Products />,
    Orders: <Orders />,
    Inventory: <Inventory />,
    Banners: <Banners />,
    Pages: <CMSPages />,
    Testimonials: <Testimonials />,
    Profile: <Profile />,
    Settings: <Settings />,
  };

  return (
    <AdminLayout activePage={activePage} onNavigate={setActivePage}>
      {pages[activePage] || <Dashboard onNavigate={setActivePage} />}
    </AdminLayout>
  );
}
