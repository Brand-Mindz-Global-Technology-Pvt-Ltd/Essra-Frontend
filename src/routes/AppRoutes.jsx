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
const AboutPage = lazy(() => import('@/pages/Company/AboutPage'));
const ContactPage = lazy(() => import('@/pages/Company/ContactPage'));
const ShopPage = lazy(() => import('@/pages/Shop/ShopPage'));
const CheckoutPage = lazy(() => import('@/pages/Shop/CheckoutPage'));
const ProductDetailsPage = lazy(
  () => import('@/pages/Shop/ProductDetailsPage'),
);
const BlogDetailsPage = lazy(() => import('@/pages/Blog/BlogDetailsPage'));
const PolicyPage = lazy(() => import('@/pages/Policies/PolicyPage'));
const PaymentReturnPage = lazy(() => import('@/pages/Payments/PaymentReturnPage'));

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
          <Route path="about" element={<AboutPage />} />
          <Route path="contact" element={<ContactPage />} />
          <Route path="payments/return" element={<PaymentReturnPage />} />
          <Route path="shop" element={<ShopPage />} />
          <Route path="checkout" element={<CheckoutPage />} />
          <Route path="products/:slug" element={<ProductDetailsPage />} />
          <Route path="blogs/:slug" element={<BlogDetailsPage />} />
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
