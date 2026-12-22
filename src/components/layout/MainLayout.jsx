import { Navigate, Outlet, useSearchParams } from 'react-router-dom';
import { policyPaths } from '@/data/policyLinks';
import AnnouncementBar from './AnnouncementBar';
import Header from './Header';
import Footer from './Footer';
import ShopPanels from '@/components/common/ShopPanels';
import ScrollToTop from '@/components/common/ScrollToTop';

export default function MainLayout() {
  const [params] = useSearchParams();
  const policyKey = params.get('policy');
  if (params.get('view') === 'checkout') return <Navigate to="/checkout" replace />;
  const legacyPolicy = Object.hasOwn(policyPaths, policyKey)
    ? policyPaths[policyKey]
    : policyKey === 'retailer'
      ? '/contact'
      : null;
  if (legacyPolicy) return <Navigate to={legacyPolicy} replace />;
  return (
    <>
      <ScrollToTop />
      <a
        className="fixed top-3 left-3 z-50 -translate-y-[160%] rounded-[0.65rem] bg-paper px-5 py-3 text-maroon transition-transform focus:translate-y-0 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-maroon"
        href="#main-content"
      >
        Skip to content
      </a>
      <AnnouncementBar />
      <Header />
      <main id="main-content" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
      <ShopPanels />
    </>
  );
}
