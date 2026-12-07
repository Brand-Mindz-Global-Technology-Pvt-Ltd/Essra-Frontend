import { useState } from 'react';
import {
  IndianRupee,
  ShoppingCart,
  Users,
  Package,
  TrendingUp,
  ArrowUpRight,
  ClipboardList,
  Grid2X2,
} from 'lucide-react';
import { adminClasses } from '@/styles/admin.classes';
import useAdminData from '@/hooks/useAdminData';
import DataState from '@/components/admin/DataState';

const metrics = [
  { key: 'revenue', label: 'Total Revenue', icon: IndianRupee, tone: 'blue' },
  { key: 'orders', label: 'Total Orders', icon: ShoppingCart, tone: 'purple' },
  { key: 'customers', label: 'Total Customers', icon: Users, tone: 'orange' },
  { key: 'products', label: 'Total Products', icon: Package, tone: 'green' },
];
const quickActions = [
  {
    page: 'Products',
    label: 'View Products',
    description: 'Manage your products',
    icon: Package,
    tone: 'blue',
  },
  {
    page: 'Category',
    label: 'View Categories',
    description: 'Organize your products',
    icon: Grid2X2,
    tone: 'purple',
  },
  {
    page: 'Orders',
    label: 'View Orders',
    description: 'Track customer orders',
    icon: ClipboardList,
    tone: 'orange',
  },
  {
    page: 'Customers',
    label: 'View Customers',
    description: 'Manage your customers',
    icon: Users,
    tone: 'green',
  },
];
function amount(value, currency) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return '—';
  return new Intl.NumberFormat(
    undefined,
    currency && /^[A-Z]{3}$/.test(currency)
      ? { style: 'currency', currency }
      : {},
  ).format(value);
}
function SalesChart({ series, currency }) {
  const points = Array.isArray(series)
    ? series.filter(
        (point) =>
          typeof point.revenue === 'number' &&
          Number.isFinite(point.revenue) &&
          typeof point.label === 'string',
      )
    : [];
  if (!points.length)
    return (
      <p className="grid h-[222px] place-items-center text-sm text-[#68635f]">
        No sales data available.
      </p>
    );
  const max = Math.max(...points.map((p) => p.revenue), 1);
  const min = Math.min(...points.map((p) => p.revenue), 0);
  const range = max - min;
  const coordinates = points
    .map(
      (p, i) =>
        `${points.length === 1 ? 350 : (i / (points.length - 1)) * 700},${200 - ((p.revenue - min) / range) * 180}`,
    )
    .join(' ');
  return (
    <div className={adminClasses('bm-chart')}>
      <div className={adminClasses('bm-y-labels')}>
        {[1, 0.75, 0.5, 0.25, 0].map((fraction) => (
          <span key={fraction}>{amount(min + range * fraction, currency)}</span>
        ))}
      </div>
      <div className={adminClasses('bm-chart-area')}>
        {[0, 1, 2, 3, 4].map((value) => (
          <div key={value} className={adminClasses('bm-chart-gridline')} />
        ))}
        <svg
          viewBox="0 0 700 220"
          preserveAspectRatio="none"
          role="img"
          aria-label="Revenue for the selected period"
        >
          <polyline
            points={coordinates}
            fill="none"
            stroke="var(--color-accent-red)"
            strokeWidth="3"
            vectorEffect="non-scaling-stroke"
          />
          {points.length === 1 && (
            <circle cx="350" cy="20" r="4" fill="#bf0013" />
          )}
        </svg>
        <div className={adminClasses('bm-x-labels')}>
          {points
            .filter(
              (_, i) =>
                i === 0 ||
                i === points.length - 1 ||
                i % Math.max(1, Math.ceil(points.length / 6)) === 0,
            )
            .map((point, i) => (
              <span key={i}>{point.label}</span>
            ))}
        </div>
      </div>
    </div>
  );
}
export default function Dashboard({ onNavigate }) {
  const [period, setPeriod] = useState('30');
  const { data, loading, error, reload } = useAdminData('dashboard', {
    days: period,
  });
  const recentOrders = Array.isArray(data?.recentOrders)
    ? data.recentOrders
    : [];
  return (
    <div className={adminClasses('bm-dashboard')}>
      <div className={adminClasses('bm-welcome-row')}>
        <div>
          <h2>Store overview</h2>
          <p>Live activity and performance for your store.</p>
        </div>
        <select
          aria-label="Dashboard period"
          value={period}
          onChange={(event) => setPeriod(event.target.value)}
          className={adminClasses('bm-date-button')}
        >
          <option value="7">Last 7 days</option>
          <option value="30">Last 30 days</option>
          <option value="90">Last 90 days</option>
        </select>
      </div>
      {error && <DataState error={error} onRetry={reload} />}
      <div className={adminClasses('bm-stats-grid')} aria-busy={loading}>
        {metrics.map(({ key, label, icon: Icon, tone }) => (
          <section className={adminClasses('bm-stat-card')} key={key}>
            <div className={adminClasses('bm-stat-top')}>
              <span>{label}</span>
              <span className={adminClasses(`bm-stat-icon ${tone}`)}>
                <Icon size={20} />
              </span>
            </div>
            <strong>
              {loading
                ? '…'
                : amount(
                    data?.stats?.[key]?.value,
                    key === 'revenue' ? data?.currency : undefined,
                  )}
            </strong>
            {typeof data?.stats?.[key]?.change === 'number' && (
              <div className={adminClasses('bm-stat-change')}>
                <TrendingUp size={14} />
                {data.stats[key].change}%<span>vs previous period</span>
              </div>
            )}
          </section>
        ))}
      </div>
      <div className={adminClasses('bm-dashboard-grid')}>
        <section className={adminClasses('bm-panel')}>
          <div className={adminClasses('bm-panel-heading')}>
            <div>
              <h3>Sales Overview</h3>
              <p>Revenue performance over time</p>
            </div>
          </div>
          <div className={adminClasses('bm-chart-legend')}>
            <span>
              <i className="h-2 w-2 rounded-full bg-[#bf0013]" /> Revenue
            </span>
          </div>
          <DataState loading={loading} error={error}>
            <SalesChart series={data?.sales} currency={data?.currency} />
          </DataState>
        </section>
        <section className={adminClasses('bm-panel')}>
          <div className={adminClasses('bm-panel-heading')}>
            <div>
              <h3>Quick Actions</h3>
              <p>Manage your store faster</p>
            </div>
          </div>
          <div className={adminClasses('bm-quick-actions')}>
            {quickActions.map(
              ({ page, label, description, icon: Icon, tone }) => (
                <button
                  type="button"
                  key={page}
                  onClick={() => onNavigate(page)}
                >
                  <span className={adminClasses(`bm-quick-icon ${tone}`)}>
                    <Icon size={19} />
                  </span>
                  <span>
                    <b>{label}</b>
                    <small>{description}</small>
                  </span>
                  <span aria-hidden="true">›</span>
                </button>
              ),
            )}
          </div>
        </section>
      </div>
      <section className={adminClasses('bm-panel bm-recent-panel')}>
        <div className={adminClasses('bm-panel-heading')}>
          <div>
            <h3>Recent Orders</h3>
            <p>Latest customer orders from your store</p>
          </div>
          <button
            type="button"
            className={adminClasses('bm-text-button')}
            onClick={() => onNavigate('Orders')}
          >
            View all <ArrowUpRight size={15} />
          </button>
        </div>
        <DataState loading={loading} error={error} empty={!recentOrders.length}>
          <div className={adminClasses('bm-table-scroll')}>
            <table className={adminClasses('bm-table')}>
              <thead>
                <tr>
                  {['Order ID', 'Customer', 'Date', 'Amount', 'Status'].map(
                    (label) => (
                      <th key={label}>{label}</th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => (
                  <tr key={order.id}>
                    <td>{order.id}</td>
                    <td>{order.customer}</td>
                    <td>{order.date}</td>
                    <td>{amount(order.amount, order.currency || data?.currency)}</td>
                    <td>{order.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </DataState>
      </section>
    </div>
  );
}
