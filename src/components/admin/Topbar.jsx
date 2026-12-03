import { useState } from 'react';
import { Search, UserRound, ChevronDown } from 'lucide-react';
import { adminClasses } from '@/styles/admin.classes';
import { useAuth } from '@/hooks/AuthContext';

const pages = [
  'Dashboard',
  'Customers',
  'Orders',
  'Category',
  'Products',
  'Inventory',
  'Banners',
  'Pages',
  'Testimonials',
  'Profile',
  'Settings',
];
export default function Topbar({ title, onNavigate }) {
  const [search, setSearch] = useState('');
  const { user } = useAuth();
  const matches = search.trim()
    ? pages.filter((page) =>
        page.toLowerCase().includes(search.trim().toLowerCase()),
      )
    : [];
  return (
    <header className={adminClasses('bm-topbar')}>
      <h1 className={adminClasses('bm-topbar-title')}>{title}</h1>
      <div className="relative min-w-0 flex-1 max-[760px]:order-3 max-[760px]:basis-full">
        <label className={adminClasses('bm-search')}>
          <span className={adminClasses('bm-search-icon')}>
            <Search size={19} />
          </span>
          <input
            type="search"
            placeholder="Search here…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Find an admin page"
            aria-controls="admin-page-results"
          />
        </label>
        {search.trim() && (
          <div
            id="admin-page-results"
            className="absolute inset-x-0 top-full z-40 mt-2 rounded-lg border border-[#e2e7ef] bg-white p-2 shadow-lg"
          >
            {matches.length ? (
              matches.map((page) => (
                <button
                  type="button"
                  key={page}
                  className="block w-full rounded px-3 py-2 text-left text-sm hover:bg-[#eef5ff]"
                  onClick={() => {
                    onNavigate(page);
                    setSearch('');
                  }}
                >
                  {page}
                </button>
              ))
            ) : (
              <p className="p-3 text-sm">No matching pages.</p>
            )}
          </div>
        )}
      </div>
      <div className={adminClasses('bm-topbar-actions')}>
        <button
          type="button"
          className={adminClasses('bm-admin-profile')}
          onClick={() => onNavigate('Profile')}
        >
          <UserRound
            className={adminClasses('bm-admin-avatar')}
            aria-hidden="true"
          />
          <span>{user?.name || 'Account'}</span>
          <ChevronDown size={16} />
        </button>
      </div>
    </header>
  );
}
