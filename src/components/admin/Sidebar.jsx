import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/AuthContext';
import { adminClasses } from '@/styles/admin.classes';
import { useState } from 'react';
import {
  LayoutDashboard,
  Users,
  Grid2X2,
  Package,
  ShoppingCart,
  Boxes,
  UserRound,
  SlidersHorizontal,
  LogOut,
  ChevronDown,
  ChevronRight,
  X,
} from 'lucide-react';

const primaryItems = [
  { label: 'Dashboard', icon: LayoutDashboard },
  { label: 'Customers', icon: Users },
  { label: 'Orders', icon: ShoppingCart },
  { label: 'Category', icon: Grid2X2 },
  { label: 'Products', icon: Package },
  { label: 'Inventory', icon: Boxes },
];

const cmsItems = [
  { label: 'Banners' },
  { label: 'Pages' },
  { label: 'Testimonials' },
];

export default function Sidebar({ activePage, onNavigate }) {
  const navigate = useNavigate();
  const { user, logout, busy } = useAuth();
  const [logoutError, setLogoutError] = useState('');
  async function signOut() {
    setLogoutError('');
    try {
      if (user) await logout();
      navigate('/login');
    } catch (error) {
      setLogoutError(error.message);
    }
  }
  const [cmsExpanded, setCmsExpanded] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const go = (page) => {
    onNavigate(page);
    setMobileOpen(false);
  };

  const isCmsActive = cmsItems.some((item) => item.label === activePage);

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
          <span className={adminClasses('bm-brand')}>ESSRA</span>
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
              `bm-nav-link ${isCmsActive ? 'is-active' : ''}`,
            )}
            onClick={() => setCmsExpanded((value) => !value)}
            aria-expanded={cmsExpanded}
          >
            <Grid2X2 size={22} strokeWidth={1.9} />
            <span>CMS</span>
            {cmsExpanded ? (
              <ChevronDown
                className={adminClasses('bm-nav-trailing')}
                size={19}
              />
            ) : (
              <ChevronRight
                className={adminClasses('bm-nav-trailing')}
                size={19}
              />
            )}
          </button>

          {cmsExpanded && (
            <div className={adminClasses('bm-subnav')}>
              {cmsItems.map((item) => (
                <button
                  key={item.label}
                  className={adminClasses(
                    `bm-subnav-link ${activePage === item.label ? 'is-active' : ''}`,
                  )}
                  onClick={() => go(item.label)}
                >
                  <span className={adminClasses('bm-subnav-dot')} />
                  {item.label}
                </button>
              ))}
            </div>
          )}

          <button
            className={adminClasses(
              `bm-nav-link ${activePage === 'Profile' ? 'is-active' : ''}`,
            )}
            onClick={() => go('Profile')}
          >
            <UserRound size={22} strokeWidth={1.9} />
            <span>Profile</span>
          </button>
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
            <p role="alert" className="mt-2 text-sm text-red-700">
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
