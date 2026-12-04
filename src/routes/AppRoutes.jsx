import { Suspense, lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout';
import Loader from '@/components/common/Loader';
import SEO from '@/components/common/SEO';

const AdminDashboard = lazy(() => import('@/pages/admin/AdminDashboard'));

const Home = lazy(() => import('@/pages/Home/Home'));
const NotFound = lazy(() => import('@/pages/NotFound/NotFound'));
const AuthPage = lazy(() => import('@/pages/Auth/AuthPage'));
const ProfilePage = lazy(() => import('@/pages/Profile/ProfilePage'));

export default function AppRoutes() {
  return (
    <Suspense fallback={<Loader />}>
      <Routes>
        <Route path="admin" element={<AdminDashboard />} />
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
