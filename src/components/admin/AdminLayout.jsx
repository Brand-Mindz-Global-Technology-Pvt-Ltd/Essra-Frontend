import { Home, ChevronRight } from 'lucide-react';
import { adminClasses } from '@/styles/admin.classes';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

export default function AdminLayout({
  activePage,
  onNavigate,
  onBeforeLeave,
  children,
}) {
  return (
    <div className={adminClasses('bm-app')}>
      <Sidebar
        activePage={activePage}
        onNavigate={onNavigate}
        onBeforeLeave={onBeforeLeave}
      />
      <main className={adminClasses('bm-main')}>
        <Topbar title={activePage} onNavigate={onNavigate} />
        <div className={adminClasses('bm-content')}>
          <div className={adminClasses('bm-breadcrumb')}>
            <Home size={15} aria-hidden="true" />
            <ChevronRight
              className="text-[#68635f]"
              size={15}
              aria-hidden="true"
            />
            <span>{activePage}</span>
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
