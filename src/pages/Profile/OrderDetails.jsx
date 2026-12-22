import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Package, MapPin, CreditCard, Truck } from 'lucide-react';
import { accountClient } from '@/lib/http/accountClient';
import ProductIssueForm from './ProductIssueForm';
import { downloadOrderInvoice } from '@/utils/orderInvoicePdf';
import { printOrderInvoice } from '@/utils/orderInvoice';

function money(value, currency) {
  if (value == null || !Number.isFinite(Number(value))) return 'Not available';
  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency,
    }).format(Number(value));
  } catch {
    return `${value} ${currency}`;
  }
}
function date(value) {
  return value
    ? new Date(value).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : 'Not available';
}

export default function OrderDetails({ orderId, onBack }) {
  const [state, setState] = useState({ id: null, data: null, error: null });
  const [invoiceError, setInvoiceError] = useState('');
  const [downloading, setDownloading] = useState(false);
  const [retry, setRetry] = useState(0);
  const heading = useRef(null);
  useEffect(() => {
    const controller = new AbortController();
    accountClient
      .order(orderId, controller.signal)
      .then((data) => {
        if (data.id !== orderId || !Array.isArray(data.items))
          throw new Error('Order details could not be loaded.');
        if (!controller.signal.aborted)
          setState({ id: orderId, data, error: null });
      })
      .catch((error) => {
        if (!controller.signal.aborted)
          setState({ id: orderId, data: null, error });
      });
    return () => controller.abort();
  }, [orderId, retry]);
  useEffect(() => {
    if (state.id === orderId) heading.current?.focus();
  }, [state, orderId]);
  const data = state.id === orderId ? state.data : null;
  const address = data?.shippingAddress;
  const billingAddress = data?.billingAddress;
  return (
    <div className="mt-5">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex min-h-11 items-center gap-2 rounded px-1 text-sm font-semibold text-brand-red"
      >
        <ArrowLeft size={16} />
        Back to orders
      </button>
      {state.id !== orderId && (
        <p role="status" className="py-10 text-sm text-body">
          Loading order details…
        </p>
      )}
      {state.id === orderId && state.error && (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-800"
        >
          <p>{state.error.message}</p>
          <button
            type="button"
            onClick={() => {
              setState({ id: null, data: null, error: null });
              setRetry((value) => value + 1);
            }}
            className="mt-3 font-semibold underline"
          >
            Try again
          </button>
        </div>
      )}
      {data && (
        <>
          <ProductIssueForm key={data.id} order={data} />
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-b border-product-border pb-5">
            <div>
              <h3
                ref={heading}
                tabIndex={-1}
                className="font-dm-text text-2xl text-product-name"
              >
                Order {data.number}
              </h3>
              <p className="mt-2 text-sm text-body">
                Placed {date(data.createdAt)}
              </p>
            </div>
            <span className="rounded-full border border-product-border bg-cream px-4 py-2 text-sm font-semibold text-deep-red">
              {data.status}
            </span>
            <button
              type="button"
              disabled={data.invoiceAvailable === false}
              onClick={() => printOrderInvoice(data)}
              className="rounded-lg bg-deep-red px-4 py-2 text-sm font-semibold text-white"
            >
              Print / Save invoice
            </button>
            <button
              type="button"
              disabled={downloading || data.invoiceAvailable === false}
              onClick={async () => {
                if (downloading) return;
                setDownloading(true);
                setInvoiceError('');
                try {
                  await downloadOrderInvoice(data);
                } catch {
                  setInvoiceError('Invoice download failed. Please try again.');
                } finally {
                  setDownloading(false);
                }
              }}
              className="rounded-lg border border-product-border px-4 py-2 text-sm"
            >
              {downloading ? 'Downloading?' : 'Download invoice PDF'}
            </button>
            {data.invoiceAvailable === false && (
              <p role="status">An invoice is unavailable for this order.</p>
            )}
            {invoiceError && <p role="alert">{invoiceError}</p>}
          </div>
          <section className="mt-6" aria-label="Ordered items">
            <h4 className="flex items-center gap-2 font-semibold text-ink">
              <Package size={18} />
              Ordered items
            </h4>
            <div className="mt-4 overflow-x-auto rounded-xl border border-product-border">
              <table className="w-full min-w-[420px] text-left text-sm">
                <thead className="bg-cream text-body">
                  <tr>
                    <th className="px-4 py-3 font-medium">Product</th>
                    <th className="px-4 py-3 font-medium">Quantity</th>
                    <th className="px-4 py-3 text-right font-medium">
                      Unit price
                    </th>
                    <th className="px-4 py-3 text-right font-medium">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-product-border">
                  {data.items.map((item, index) => (
                    <tr key={item.id || index}>
                      <td className="px-4 py-4">
                        <p className="font-medium text-product-name">
                          {item.name}
                        </p>
                        {item.sku && (
                          <p className="mt-1 text-xs text-body">
                            SKU: {item.sku}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-4">{item.quantity}</td>
                      <td className="px-4 py-4 text-right font-price">
                        {money(item.unitPrice, data.currency)}
                      </td>
                      <td className="px-4 py-4 text-right font-price">
                        {money(item.lineTotal, data.currency)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!data.items.length && (
                <p className="p-5 text-sm text-body">
                  No item details are available for this order.
                </p>
              )}
            </div>
          </section>
          <div className="mt-6 grid items-start gap-5 xl:grid-cols-2">
            <div className="space-y-5">
              <section className="rounded-xl border border-product-border bg-section-warm p-5">
                <h4 className="flex items-center gap-2 font-semibold">
                  <MapPin size={18} />
                  Delivery address
                </h4>
                {address ? (
                  <address className="mt-4 text-sm leading-relaxed text-body not-italic">
                    <p className="font-medium text-ink">{address.recipient}</p>
                    <p>{address.line1}</p>
                    {address.line2 && <p>{address.line2}</p>}
                    <p>
                      {address.city}, {address.region} {address.postalCode}
                    </p>
                    <p>{address.country}</p>
                    {address.phone && <p className="mt-2">{address.phone}</p>}
                  </address>
                ) : (
                  <p className="mt-3 text-sm text-body">
                    No delivery address is available for this order.
                  </p>
                )}
              </section>
              <section className="rounded-xl border border-product-border bg-section-warm p-5">
                <h4 className="flex items-center gap-2 font-semibold">
                  <MapPin size={18} />
                  Billing address
                </h4>
                {billingAddress ? (
                  <address className="mt-4 text-sm leading-relaxed text-body not-italic">
                    <p className="font-medium text-ink">{billingAddress.recipient || billingAddress.name}</p>
                    <p>{billingAddress.line1 || billingAddress.address}</p>
                    {billingAddress.line2 && <p>{billingAddress.line2}</p>}
                    <p>{billingAddress.city}, {billingAddress.region} {billingAddress.postalCode}</p>
                    <p>{billingAddress.country}</p>
                    {billingAddress.phone && <p className="mt-2">{billingAddress.phone}</p>}
                  </address>
                ) : (
                  <p className="mt-3 text-sm text-body">Same as shipping address.</p>
                )}
              </section>
              <section className="rounded-xl border border-product-border bg-section-warm p-5">
                <h4 className="flex items-center gap-2 font-semibold">
                  <Truck size={18} />
                  Delivery information
                </h4>
                <dl className="mt-4 grid gap-3 text-sm">
                  <div className="flex justify-between gap-3">
                    <dt>Shipment status</dt>
                    <dd>
                      {data.deliveredAt
                        ? 'Delivered'
                        : data.shippedAt
                          ? 'Shipped'
                          : 'Shipment not recorded yet'}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt>Shipping provider</dt>
                    <dd>Not available</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-body">Tracking number</dt>
                    <dd className="break-all text-right">
                      {data.trackingNumber || 'Not available'}
                    </dd>
                  </div>
                  {data.shippedAt && (
                    <div className="flex justify-between gap-3">
                      <dt className="text-body">Shipped</dt>
                      <dd>{date(data.shippedAt)}</dd>
                    </div>
                  )}
                  {data.deliveredAt && (
                    <div className="flex justify-between gap-3">
                      <dt className="text-body">Delivered</dt>
                      <dd>{date(data.deliveredAt)}</dd>
                    </div>
                  )}
                </dl>
              </section>
            </div>
            <section className="rounded-xl border border-product-border bg-section-warm p-5">
              <h4 className="flex items-center gap-2 font-semibold">
                <CreditCard size={18} />
                Order summary
              </h4>
              <dl className="mt-4 space-y-3 text-sm">
                {[
                  ['Subtotal', data.subtotal],
                  ['Shipping', data.shipping],
                  ['Tax', data.tax],
                  [data.couponCode ? `Discount (${data.couponCode})` : 'Discount', data.discount],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-3">
                    <dt className="text-body">{label}</dt>
                    <dd className="font-price">
                      {money(value, data.currency)}
                    </dd>
                  </div>
                ))}
                <div className="flex justify-between gap-3 border-t border-product-border pt-4 font-semibold">
                  <dt>Total</dt>
                  <dd className="font-price">
                    {money(data.total, data.currency)}
                  </dd>
                </div>
                <div className="flex justify-between gap-3 border-t border-product-border pt-4">
                  <dt className="text-body">Payment status</dt>
                  <dd>{data.paymentStatus || 'Not available'}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-body">Payment method</dt>
                  <dd>
                    {data.paymentMethod === 'cash_on_delivery'
                      ? 'Cash on delivery'
                      : data.paymentMethod || 'Not available'}
                  </dd>
                </div>
              </dl>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
