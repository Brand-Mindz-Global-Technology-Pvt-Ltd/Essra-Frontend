import { BrowserRouter } from 'react-router-dom';
import AppRoutes from '@/routes/AppRoutes';
import ErrorBoundary from '@/components/common/ErrorBoundary';
import ShopProvider from '@/components/common/ShopProvider';
import AuthProvider from '@/components/common/AuthProvider';
import { CookieConsentProvider } from '@/components/common/CookieConsent';

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AuthProvider>
          <ShopProvider>
            <CookieConsentProvider>
              <AppRoutes />
            </CookieConsentProvider>
          </ShopProvider>
        </AuthProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
