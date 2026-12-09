import { Suspense, lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout';
import Loader from '@/components/common/Loader';
import SEO from '@/components/common/SEO';
import { policyNavigation } from '@/data/policyLinks';

const AdminDashboard = lazy(() => import('@/pages/admin/AdminDashboard'));

const Home = lazy(() => import('@/pages/Home/Home'));
const NotFound = lazy(() => import('@/pages/NotFound/NotFound'));
const AuthPage = lazy(() => import('@/pages/Auth/AuthPage'));
const ProfilePage = lazy(() => import('@/pages/Profile/ProfilePage'));
const CompanyPage = lazy(() => import('@/pages/Company/CompanyPage'));
const ContactPage = lazy(() => import('@/pages/Company/ContactPage'));
const ShopPage = lazy(() => import('@/pages/Shop/ShopPage'));
const ProductDetailsPage = lazy(
  () => import('@/pages/Shop/ProductDetailsPage'),
);
const PolicyPage = lazy(() => import('@/pages/Policies/PolicyPage'));

export default function AppRoutes() {
  return (
    <Suspense fallback={<Loader />}>
      <Routes>
        <Route path="admin" element={<AdminDashboard />} />
        <Route path="admin/login" element={<AdminDashboard />} />
        <Route path="admin/dashboard" element={<AdminDashboard />} />
        <Route element={<MainLayout />}>
          <Route
            index
            element={
              <>
                <SEO />
                <Home />
              </>
            }
          />
          <Route path="login" element={<AuthPage key="login" mode="login" />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="about" element={<CompanyPage mode="about" />} />
          <Route path="contact" element={<ContactPage />} />
          <Route path="shop" element={<ShopPage />} />
          <Route path="products/:slug" element={<ProductDetailsPage />} />
          {policyNavigation.map((page) => (
            <Route
              key={page.key}
              path={page.path.slice(1)}
              element={<PolicyPage policyKey={page.key} />}
            />
          ))}
          <Route
            path="signup"
            element={<AuthPage key="signup" mode="signup" />}
          />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
