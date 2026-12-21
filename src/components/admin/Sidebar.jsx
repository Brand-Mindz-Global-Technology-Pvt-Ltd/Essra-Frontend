import { useNavigate } from 'react-router-dom';
import { useAdminAuth } from '@/hooks/AdminAuthContext';
import { adminClasses } from '@/styles/admin.classes';
import Brand from '@/components/common/Brand';
import { useState } from 'react';
import {
  LayoutDashboard,
  Users,
  Grid2X2,
  Package,
  ShoppingCart,
  CreditCard,
  SlidersHorizontal,
  Tag,
  MessageSquareText,
  FileText,
  LogOut,
  X,
} from 'lucide-react';

const primaryItems = [
  { label: 'Dashboard', icon: LayoutDashboard },
  { label: 'Customers', icon: Users },
  { label: 'Orders', icon: ShoppingCart },
  { label: 'Payments', icon: CreditCard },
  { label: 'Enquiries', icon: MessageSquareText },
  { label: 'Blog', icon: FileText },
  { label: 'Offers', icon: Tag },
  { label: 'Category', icon: Grid2X2 },
  { label: 'Products', icon: Package },
];

export default function Sidebar({ activePage, onNavigate, onBeforeLeave }) {
  const navigate = useNavigate();
  const { admin, logout, busy } = useAdminAuth();
  const [logoutError, setLogoutError] = useState('');
  async function signOut() {
    if (onBeforeLeave && !onBeforeLeave()) return;
    setLogoutError('');
    try {
      if (admin) await logout();
      navigate('/admin/login');
    } catch (error) {
      setLogoutError(error.message);
    }
  }
  const [mobileOpen, setMobileOpen] = useState(false);

  const go = (page) => {
    onNavigate(page);
    setMobileOpen(false);
  };

  return (
    <>
      <button
        className={adminClasses('bm-mobile-scrim')}
        aria-label="Close navigation"
        onClick={() => setMobileOpen(false)}
        hidden={!mobileOpen}
      />
      <aside
        className={adminClasses(
          `bm-sidebar ${mobileOpen ? 'bm-sidebar-open' : ''}`,
        )}
      >
        <div className={adminClasses('bm-brand-row')}>
          <Brand />
          <button
            className={adminClasses('bm-mobile-close')}
            onClick={() => setMobileOpen(false)}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <nav className={adminClasses('bm-nav')} aria-label="Admin navigation">
          {primaryItems.map(({ label, icon: Icon }) => (
            <button
              key={label}
              className={adminClasses(
                `bm-nav-link ${activePage === label ? 'is-active' : ''}`,
              )}
              onClick={() => go(label)}
            >
              <Icon size={22} strokeWidth={1.9} />
              <span>{label}</span>
            </button>
          ))}

          <button
            className={adminClasses(
              `bm-nav-link ${activePage === 'Settings' ? 'is-active' : ''}`,
            )}
            onClick={() => go('Settings')}
          >
            <SlidersHorizontal size={22} strokeWidth={1.9} />
            <span>Settings</span>
          </button>
        </nav>

        <div className={adminClasses('bm-sidebar-footer')}>
          <button
            className={adminClasses('bm-signout')}
            disabled={busy}
            onClick={signOut}
          >
            <LogOut size={22} />
            <span>{busy ? 'Signing out...' : 'Sign Out'}</span>
          </button>
          {logoutError && (
            <p role="alert" className="mt-2 text-sm text-[#bf0013]">
              {logoutError}
            </p>
          )}
        </div>
      </aside>

      <button
        className={adminClasses('bm-mobile-menu')}
        onClick={() => setMobileOpen(true)}
        aria-label="Open navigation"
      >
        <span />
        <span />
        <span />
      </button>
    </>
  );
}
