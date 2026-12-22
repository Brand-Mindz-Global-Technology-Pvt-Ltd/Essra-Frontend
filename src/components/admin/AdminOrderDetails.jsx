import OrderFinancialRecords from './OrderFinancialRecords';
import { useEffect, useState } from 'react';
import { Download, Printer, RefreshCw } from 'lucide-react';
import AdminDialog from './AdminDialog';
import { adminClient } from '@/lib/http/adminClient';
import { printOrderInvoice } from '@/utils/orderInvoice';

const label = (value) =>
  value
    ? String(value)
        .replaceAll('_', ' ')
        .replace(/\b\w/g, (char) => char.toUpperCase())
    : 'Not recorded';
const date = (value) =>
  value ? new Date(value).toLocaleString() : 'Not recorded';
function Detail({ label: title, children }) {
  return (
    <div>
      <dt className="text-xs font-semibold text-stone-500">{title}</dt>
      <dd className="mt-1 break-words text-sm">{children || 'Not recorded'}</dd>
    </div>
  );
}
export default function AdminOrderDetails({ orderId, customerId, onClose }) {
  const [state, setState] = useState({});
  const [retry, setRetry] = useState(0);
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState('');
  const requestKey = `${customerId || ''}:${orderId}:${retry}`;
  useEffect(() => {
    const controller = new AbortController();
    Promise.resolve()
      .then(() => {
        if (controller.signal.aborted)
          throw new DOMException('Request cancelled', 'AbortError');
        return customerId
          ? adminClient.customerOrder(customerId, orderId, controller.signal)
          : adminClient.get('orders', {
              id: orderId,
              signal: controller.signal,
            });
      })
      .then((data) => {
        if (!controller.signal.aborted) setState({ data, requestKey });
      })
      .catch((error) => {
        if (!controller.signal.aborted)
          setState({ error: error.message, requestKey });
      });
    return () => controller.abort();
  }, [customerId, orderId, requestKey]);
  const current = state.requestKey === requestKey ? state : {};
  const order = current.data;
  const money = (value) =>
    value == null
      ? 'Not recorded'
      : new Intl.NumberFormat('en', {
          style: 'currency',
          currency: order.currency,
        }).format(value);
  const address = order?.shippingAddress;
  const billingAddress = order?.billingAddress;
  async function download() {
    setDownloading(true);
    setDownloadError('');
    try {
      const { downloadOrderInvoice } = await import('@/utils/orderInvoicePdf');
      await downloadOrderInvoice(order);
    } catch {
      setDownloadError(
        'The invoice could not be downloaded. Please try again or use Print invoice.',
      );
    } finally {
      setDownloading(false);
    }
  }
  return (
    <AdminDialog title="Order details & invoice" onClose={onClose} wide>
      {!order && !current.error && (
        <p role="status" className="py-8">
          Loading order details�
        </p>
      )}
      {current.error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm"
        >
          <p>{current.error}</p>
          <button
            type="button"
            onClick={() => setRetry((value) => value + 1)}
            className="mt-3 inline-flex items-center gap-2 font-semibold underline"
          >
            <RefreshCw size={16} />
            Try again
          </button>
        </div>
      )}
      {order && (
        <div className="space-y-6 text-sm">
          <header className="flex flex-wrap items-start justify-between gap-3 border-b border-stone-200 pb-4">
            <div className="min-w-0">
              <p className="break-all text-base font-bold">{order.number}</p>
              <p className="mt-1 text-stone-500">
                Placed {date(order.createdAt)}
              </p>
              <p className="mt-1 text-stone-500">
                Order Channel: {order.channelLabel || 'Unverified'}
              </p>
            </div>
            <span className="rounded-full bg-amber-50 px-4 py-2 font-semibold text-amber-900">
              Order status: {label(order.status)}
            </span>
          </header>
          <div className="grid gap-4 sm:grid-cols-2">
            <section className="rounded-xl border border-stone-200 p-4">
              <h3 className="mb-3 text-lg font-semibold">Customer details</h3>
              <dl className="grid gap-3">
                <Detail label="Name">{order.customer}</Detail>
                <Detail label="Account email">{order.email}</Detail>
                <Detail label="Contact email">
                  {address?.email || order.email}
                </Detail>
                <Detail label="Phone">{address?.phone || order.phone}</Detail>
              </dl>
            </section>
            <section className="rounded-xl border border-stone-200 p-4">
              <h3 className="mb-3 text-lg font-semibold">Delivery address</h3>
              {address ? (
                <address className="space-y-1 break-words not-italic">
                  <p className="font-semibold">
                    {address.recipient || address.name}
                  </p>
                  <p>{address.line1 || address.address}</p>
                  {address.line2 && <p>{address.line2}</p>}
                  <p>
                    {address.city}, {address.region}
                  </p>
                  <p>{address.postalCode}</p>
                  <p>{address.country}</p>
                  <p>{address.phone}</p>
                </address>
              ) : (
                <p>Not recorded</p>
              )}
            </section>
            <section className="rounded-xl border border-stone-200 p-4">
              <h3 className="mb-3 text-lg font-semibold">Billing address</h3>
              {billingAddress ? (
                <address className="space-y-1 break-words not-italic">
                  <p className="font-semibold">{billingAddress.recipient || billingAddress.name}</p>
                  <p>{billingAddress.line1 || billingAddress.address}</p>
                  {billingAddress.line2 && <p>{billingAddress.line2}</p>}
                  <p>{billingAddress.city}, {billingAddress.region}</p>
                  <p>{billingAddress.postalCode}</p>
                  <p>{billingAddress.country}</p>
                  <p>{billingAddress.phone}</p>
                </address>
              ) : (
                <p>Same as shipping address.</p>
              )}
            </section>
          </div>
          <section>
            <h3 className="mb-3 text-lg font-semibold">Products ordered</h3>
            <div className="overflow-x-auto rounded-xl border border-stone-200">
              <table className="w-full min-w-[620px] text-left">
                <thead className="bg-stone-50">
                  <tr>
                    {[
                      'Product',
                      'Quantity',
                      'Unit price',
                      'Line total',
                      'Status',
                    ].map((title) => (
                      <th
                        key={title}
                        className="px-4 py-3 text-xs font-semibold"
                      >
                        {title}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {order.items.map((item, index) => {
                    const product = item.image
                      ? { image: item.image, weight: item.weight }
                      : null;
                    return (
                      <tr
                        key={item.id || index}
                        className="border-t border-stone-200"
                      >
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            {product && (
                              <img
                                src={product.image}
                                alt=""
                                className="h-20 w-14 object-contain"
                              />
                            )}
                            <div>
                              <p className="font-semibold">{item.name}</p>
                              {product && (
                                <p className="mt-1 text-xs text-stone-500">
                                  {product.weight}
                                </p>
                              )}
                              <p className="mt-1 break-all text-xs text-stone-500">
                                SKU / Product ID:{' '}
                                {item.sku || item.productId || 'Not recorded'}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4">{item.quantity}</td>
                        <td className="px-4">{money(item.unitPrice)}</td>
                        <td className="px-4 font-semibold">
                          {money(item.lineTotal)}
                        </td>
                        <td className="px-4">
                          {label(order.status)}
                          <span className="mt-1 block text-xs text-stone-500">
                            Order-level status
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {!order.items.length && (
                <p className="p-4">No product details were recorded.</p>
              )}
            </div>
          </section>
          <div className="grid gap-4 sm:grid-cols-2">
            <section className="rounded-xl border border-stone-200 p-4">
              <h3 className="mb-3 text-lg font-semibold">Payment & delivery</h3>
              <dl className="grid grid-cols-2 gap-4">
                <Detail label="Payment method">
                  {order.paymentMethod === 'cash_on_delivery'
                    ? 'Cash on delivery'
                    : label(order.paymentMethod)}
                </Detail>
                <Detail label="Payment status">
                  {label(order.paymentStatus)}
                </Detail>
                <Detail label="Tracking number">{order.trackingNumber}</Detail>
                <Detail label="Last updated">{date(order.updatedAt)}</Detail>
                <Detail label="Shipped on">{date(order.shippedAt)}</Detail>
                <Detail label="Delivered on">{date(order.deliveredAt)}</Detail>
              </dl>
            </section>
            <section className="rounded-xl border border-stone-200 bg-stone-50 p-4">
              <h3 className="mb-3 text-lg font-semibold">Price breakdown</h3>
              <dl className="space-y-3">
                {[
                  ['Subtotal', 'subtotal'],
                  ['Shipping', 'shipping'],
                  ['Tax', 'tax'],
                  [order?.couponCode ? `Discount (${order.couponCode})` : 'Discount', 'discount'],
                ].map(([title, key]) => (
                  <div key={key} className="flex justify-between gap-4">
                    <dt>{title}</dt>
                    <dd>{money(order[key])}</dd>
                  </div>
                ))}
                <div className="flex justify-between gap-4 border-t border-stone-200 pt-3 text-lg font-bold">
                  <dt>Order total</dt>
                  <dd>{money(order.total)}</dd>
                </div>
              </dl>
              {order.paymentStatus !== 'paid' && (
                <p className="mt-3 text-xs text-stone-500">
                  Payment has not been recorded as paid.
                </p>
              )}
            </section>
          </div>
          <OrderFinancialRecords key={order.id} order={order} />
          {order.productIssues?.length > 0 && (
            <section className="border-t border-stone-200 pt-4">
              <h3 className="text-lg font-semibold">
                Customer product reports
              </h3>
              <p className="mt-1 text-xs text-stone-500">
                For manual support review. These reports do not approve refunds
                or replacements.
              </p>
              <ul className="mt-3 space-y-3">
                {order.productIssues.map((issue) => (
                  <li
                    key={issue.id}
                    className="rounded-lg border border-stone-200 p-3"
                  >
                    <p className="font-semibold">{issue.issueType}</p>
                    <p className="mt-1 whitespace-pre-wrap break-words text-sm">
                      {issue.description}
                    </p>
                    <p className="mt-2 break-all text-xs text-stone-500">
                      Reference: {issue.id} ? {date(issue.createdAt)}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {order.invoiceAvailable !== false && <section className="border-t border-stone-200 pt-4">
            <h3 className="text-lg font-semibold">Invoice</h3>
            <p className="mt-1 break-all text-xs text-stone-500">
              {order.invoiceNumber}
            </p>
            <div className="mt-3 flex flex-wrap gap-3">
              <button
                type="button"
                disabled={downloading}
                onClick={download}
                className="inline-flex items-center gap-2 rounded-lg bg-[#6e2125] px-4 py-3 font-semibold text-white"
              >
                <Download size={17} />
                {downloading ? 'Preparing PDF�' : 'Download invoice (PDF)'}
              </button>
              <button
                type="button"
                onClick={() => printOrderInvoice(order)}
                className="inline-flex items-center gap-2 rounded-lg border border-stone-300 px-4 py-3 font-semibold"
              >
                <Printer size={17} />
                Print invoice
              </button>
            </div>
            {downloadError && (
              <p role="alert" className="mt-3 text-red-700">
                {downloadError}
              </p>
            )}
          </section>}
        </div>
      )}
    </AdminDialog>
  );
}
