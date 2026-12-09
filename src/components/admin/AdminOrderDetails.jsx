import { useEffect, useState } from 'react';
import AdminDialog from './AdminDialog';
import { adminClient } from '@/lib/http/adminClient';
import { printOrderInvoice } from '@/utils/orderInvoice';

export default function AdminOrderDetails({ orderId, onClose }) {
  const [state, setState] = useState({});
  useEffect(() => {
    const controller = new AbortController();
    adminClient
      .get('orders', { id: orderId, signal: controller.signal })
      .then((data) => setState({ data }))
      .catch((error) => {
        if (!controller.signal.aborted) setState({ error: error.message });
      });
    return () => controller.abort();
  }, [orderId]);
  const order = state.data;
  const money = (value) =>
    new Intl.NumberFormat('en', {
      style: 'currency',
      currency: order.currency,
    }).format(value);
  const address = order?.shippingAddress;
  return (
    <AdminDialog title="Order details & invoice" onClose={onClose}>
      {!order && !state.error && <p role="status">Loading order details…</p>}
      {state.error && <p role="alert">{state.error}</p>}
      {order && (
        <div className="space-y-4 text-sm">
          <p className="break-all font-semibold">{order.number}</p>
          <p>
            {new Date(order.createdAt).toLocaleString()} · {order.status}
          </p>
          <p>
            {order.customer}
            <br />
            {order.email}
          </p>
          <p>
            <strong>Payment:</strong>{' '}
            {order.paymentMethod === 'cash_on_delivery'
              ? 'Cash on delivery'
              : order.paymentMethod || 'Not recorded'}{' '}
            · {order.paymentStatus || 'Not recorded'}
          </p>
          {address && (
            <section>
              <h3 className="font-semibold">Delivery address</h3>
              <p>
                {[
                  address.recipient || address.name,
                  address.line1 || address.address,
                  address.line2,
                  address.city,
                  address.region,
                  address.postalCode,
                  address.country,
                  address.phone,
                ]
                  .filter(Boolean)
                  .join(', ')}
              </p>
            </section>
          )}
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Qty</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                {order.items.map((item) => (
                  <tr key={item.id} className="border-b border-stone-200">
                    <td className="py-3">
                      {item.name}
                      <br />
                      <span className="text-xs">
                        {money(item.unitPrice)} each
                      </span>
                    </td>
                    <td>{item.quantity}</td>
                    <td>{money(item.lineTotal)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-lg font-semibold">Total: {money(order.total)}</p>
          <section className="border-t border-stone-200 pt-4">
            <h3 className="font-semibold">Invoice</h3>
            <p className="break-all">{order.invoiceNumber}</p>
            <p className="mt-1 text-xs">
              Print or choose “Save as PDF” in the print dialog. Unpaid invoices
              are not payment receipts.
            </p>
            <button
              type="button"
              onClick={() => printOrderInvoice(order)}
              className="mt-3 rounded-lg bg-[#6e2125] px-4 py-2 font-semibold text-white"
            >
              Print / Save invoice
            </button>
          </section>
        </div>
      )}
    </AdminDialog>
  );
}
