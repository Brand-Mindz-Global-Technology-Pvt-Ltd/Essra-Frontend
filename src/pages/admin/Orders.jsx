import ResourcePage from './ResourcePage';

const paymentMethods = {
  cashfree: 'Online payment',
  cash_on_delivery: 'Cash on delivery',
};

const paymentStatusStyles = {
  paid: 'border-green-200 bg-green-50 text-green-800',
  unpaid: 'border-amber-200 bg-amber-50 text-amber-800',
  pending: 'border-amber-200 bg-amber-50 text-amber-800',
  failed: 'border-red-200 bg-red-50 text-red-800',
  cancelled: 'border-gray-200 bg-gray-50 text-gray-700',
  refunded: 'border-blue-200 bg-blue-50 text-blue-800',
};

function renderOrderCell(key, order) {
  if (key === 'paymentMethod') {
    const method = String(order.paymentMethod || '').toLowerCase();
    return paymentMethods[method] || order.paymentMethod || 'Not recorded';
  }

  if (key === 'paymentStatus') {
    const status = String(order.paymentStatus || '').trim();
    const style = paymentStatusStyles[status.toLowerCase()] || 'border-gray-200 bg-gray-50 text-gray-700';
    return (
      <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${style}`}>
        {status ? status.charAt(0).toUpperCase() + status.slice(1) : 'Not recorded'}
      </span>
    );
  }

  return order[key] ?? 'Not recorded';
}

export default function Orders() {
  return <ResourcePage resource="orders" renderCell={renderOrderCell} />;
}
