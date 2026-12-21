import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Pencil } from 'lucide-react';
import { adminClient } from '@/lib/http/adminClient';
import { adminClasses } from '@/styles/admin.classes';
import DataState from '@/components/admin/DataState';
import AdminOrderDetails from '@/components/admin/AdminOrderDetails';
import { customerDate, customerPurchases } from '@/utils/customerList';

function useCustomerRequest(key, load) {
  const [state, setState] = useState({}),
    [retry, setRetry] = useState(0);
  const requestKey = `${key}:${retry}`;
  useEffect(() => {
    const controller = new AbortController();
    Promise.resolve()
      .then(() => {
        if (controller.signal.aborted)
          throw new DOMException('Cancelled', 'AbortError');
        return load(controller.signal);
      })
      .then((data) => {
        if (!controller.signal.aborted) setState({ key: requestKey, data });
      })
      .catch((error) => {
        if (!controller.signal.aborted) setState({ key: requestKey, error });
      });
    return () => controller.abort();
  }, [requestKey, load]);
  return {
    data: state.key === requestKey ? state.data : null,
    error: state.key === requestKey ? state.error : null,
    loading: state.key !== requestKey,
    reload: useCallback(() => setRetry((value) => value + 1), []),
  };
}
const label = (value) =>
  value
    ? String(value)
        .replaceAll('_', ' ')
        .replace(/\b\w/g, (char) => char.toUpperCase())
    : 'Not recorded';
const time = (value) =>
  value
    ? `${new Date(value).toLocaleString('en-GB', { timeZone: 'UTC' })} UTC`
    : 'Not recorded';
const country = (value) => {
  try {
    return /^[A-Z]{2}$/.test(value)
      ? new Intl.DisplayNames(['en'], { type: 'region' }).of(value)
      : value;
  } catch {
    return value;
  }
};
function Info({ title, value }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs font-semibold text-stone-500">{title}</dt>
      <dd className="mt-1 break-words text-sm">{value ?? 'Not recorded'}</dd>
    </div>
  );
}

function InternalNotes({ customer, onSaved, onDirty, onBusy }) {
  const [notes, setNotes] = useState(customer.notes),
    [busy, setBusy] = useState(false),
    [error, setError] = useState('');
  const submitting = useRef(false),
    dirty = notes !== customer.notes;
  useEffect(() => {
    onDirty(dirty);
    return () => onDirty(false);
  }, [dirty, onDirty]);
  async function save(event) {
    event.preventDefault();
    if (submitting.current || !dirty) return;
    submitting.current = true;
    setBusy(true);
    onBusy(true);
    setError('');
    try {
      await adminClient.saveCustomerNotes(
        customer.id,
        notes,
        customer.revision,
      );
      onSaved();
    } catch (error) {
      setError(error.message);
    } finally {
      submitting.current = false;
      setBusy(false);
      onBusy(false);
    }
  }
  return (
    <form onSubmit={save} className="mt-4 grid gap-3" aria-busy={busy}>
      <label className="grid gap-2 text-sm font-medium">
        Customer Notes (admin only)
        <textarea
          aria-label="Internal customer notes"
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          disabled={busy}
          maxLength={10000}
          rows={5}
          className="rounded-lg border border-[#e8dec8] p-3"
        />
      </label>
      <dl className="grid gap-3 sm:grid-cols-2">
        <Info title="Notes Updated By" value={customer.notesUpdatedBy} />
        <Info
          title="Notes Updated Date"
          value={time(customer.notesUpdatedAt)}
        />
      </dl>
      {error && (
        <p role="alert" className="text-sm text-[#bf0013]">
          {error} Reload customer information before retrying if the record
          changed.
        </p>
      )}
      <button
        type="submit"
        disabled={!dirty || busy}
        className={`${adminClasses('bm-primary-button')} justify-self-start`}
      >
        {busy ? 'Saving notes...' : 'Save Notes'}
      </button>
    </form>
  );
}

export default function CustomerProfile({
  customerId,
  initialSection = 'information',
  revision = 0,
  message,
  onBack,
  onEdit,
  registerLeaveGuard,
}) {
  const [page, setPage] = useState(1),
    [viewedOrder, setViewedOrder] = useState(null),
    [notesDirty, setNotesDirty] = useState(false),
    [notesBusy, setNotesBusy] = useState(false),
    [notesReset, setNotesReset] = useState(0),
    [notice, setNotice] = useState(null);
  const jumped = useRef(''),
    orderHeading = useRef(null);
  const loadCustomer = useCallback(
    async (signal) => {
      const data = await adminClient.get('customers', {
        id: customerId,
        signal,
      });
      if (data?.id !== customerId || !Array.isArray(data.addresses))
        throw Error('Customer information could not be loaded.');
      return data;
    },
    [customerId],
  );
  const loadSummary = useCallback(
    async (signal) => {
      const data = await adminClient.customerSummary(customerId, signal);
      if (
        data?.customerId !== customerId ||
        !Array.isArray(data.purchaseTotals) ||
        !Array.isArray(data.limitations)
      )
        throw Error('Customer purchase summary could not be loaded.');
      return data;
    },
    [customerId],
  );
  const loadOrders = useCallback(
    async (signal) => {
      const data = await adminClient.customerOrders(
        customerId,
        { page, pageSize: 20 },
        signal,
      );
      if (
        data?.customerId !== customerId ||
        !Array.isArray(data.items) ||
        !Number.isInteger(data.total)
      )
        throw Error('Customer order history could not be loaded.');
      return data;
    },
    [customerId, page],
  );
  const details = useCustomerRequest(`${customerId}:${revision}`, loadCustomer);
  const summary = useCustomerRequest(customerId, loadSummary);
  const orders = useCustomerRequest(`${customerId}:${page}`, loadOrders);
  const refreshFinancialSummary = summary.reload;
  useEffect(() => {
    window.addEventListener(
      'essra:customer-financial-updated',
      refreshFinancialSummary,
    );
    return () =>
      window.removeEventListener(
        'essra:customer-financial-updated',
        refreshFinancialSummary,
      );
  }, [refreshFinancialSummary]);
  const customer = details.data,
    totals = summary.data;
  useEffect(() => {
    const key = `${customerId}:${initialSection}`;
    if (customer && initialSection === 'orders' && jumped.current !== key) {
      jumped.current = key;
      orderHeading.current?.scrollIntoView?.({ block: 'start' });
      orderHeading.current?.focus({ preventScroll: true });
    }
  }, [customer, customerId, initialSection]);
  useEffect(() => {
    if (!notesDirty) return;
    const warn = (event) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [notesDirty]);
  const canLeave = useCallback(
    () =>
      !notesBusy &&
      (!notesDirty || window.confirm('Discard unsaved customer notes?')),
    [notesBusy, notesDirty],
  );
  useEffect(
    () => registerLeaveGuard?.(canLeave),
    [registerLeaveGuard, canLeave],
  );
  function leave(action) {
    if (!canLeave()) return;
    setNotesReset((value) => value + 1);
    action();
  }
  const reload = () => {
    if (
      !notesBusy &&
      (!notesDirty ||
        window.confirm('Discard notes and reload customer information?'))
    ) {
      setNotesReset((value) => value + 1);
      details.reload();
    }
  };
  const amount = (order) => {
    try {
      return new Intl.NumberFormat('en', {
        style: 'currency',
        currency: order.currency,
        currencyDisplay: 'code',
      }).format(order.total);
    } catch {
      return `${order.currency} ${order.total}`;
    }
  };
  const activeNotice = notice?.revision === revision ? notice.message : '';
  return (
    <div className="min-w-0" aria-label="Customer Profile">
      {viewedOrder && (
        <AdminOrderDetails
          customerId={customerId}
          orderId={viewedOrder}
          onClose={() => setViewedOrder(null)}
        />
      )}
      <button
        type="button"
        disabled={notesBusy}
        onClick={() => leave(onBack)}
        className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-[#6e2125]"
      >
        <ArrowLeft size={16} />
        Back to Customers
      </button>
      <div className={adminClasses('bm-page-heading')}>
        <div>
          <h2>Customer Profile</h2>
          <p>
            {customer?.name || 'Customer information, addresses and purchases'}
          </p>
        </div>
        {customer && (
          <button
            type="button"
            disabled={notesBusy}
            onClick={() => leave(() => onEdit(customer))}
            className={adminClasses('bm-primary-button')}
          >
            <Pencil size={16} />
            Edit Customer
          </button>
        )}
      </div>
      {customer && (
        <nav aria-label="Customer profile sections" className="mb-5 flex flex-wrap gap-2 rounded-lg border border-[#e8dec8] bg-white p-3">
          {[
            ['customer-information-heading', 'Customer Information'],
            ['saved-addresses-heading', 'Saved Addresses'],
            ['purchase-summary-heading', 'Purchase Summary'],
            ['customer-order-history-heading', 'Order History'],
            ['internal-notes-heading', 'Internal Notes'],
          ].map(([id, title]) => (
            <button key={id} type="button" aria-controls={id} onClick={() => {
              const heading = document.getElementById(id);
              heading?.scrollIntoView?.({ block: 'start', behavior: 'auto' });
              heading?.focus({ preventScroll: true });
            }} className="rounded-md border border-[#e8dec8] px-3 py-2 text-sm text-[#6e2125] hover:bg-[#fbf9f2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6e2125]">{title}</button>
          ))}
        </nav>
      )}
      {(message || activeNotice) && (
        <p
          role="status"
          className="mb-4 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800"
        >
          {activeNotice || message}
        </p>
      )}
      <DataState
        loading={details.loading}
        error={details.error}
        onRetry={reload}
      >
        {customer && (
          <div className="grid gap-5">
            <section
              className={adminClasses('bm-panel')}
              aria-labelledby="customer-information-heading"
            >
              <h3
                id="customer-information-heading"
                tabIndex={-1}
                className="text-lg font-semibold"
              >
                Customer Information
              </h3>
              <dl className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {[
                  ['Customer ID', customer.customerCode || 'Not assigned'],
                  ['Customer Name', customer.name],
                  ['Mobile Number', customer.phone],
                  ['Email Address', customer.email || 'Not provided'],
                  [
                    'Alternate Mobile Number',
                    customer.alternatePhone || 'Not provided',
                  ],
                  ['Customer Type', customer.customerType || 'Unverified'],
                  [
                    'Registration Source',
                    customer.registrationSource || 'Unverified',
                  ],
                  ['Registration Date', time(customer.createdAt)],
                  ['Customer Status', customer.status],
                  ['Created By', customer.createdBy],
                  ['Created Date', time(customer.createdAt)],
                  ['Updated By', customer.updatedBy],
                  ['Last Updated Date', time(customer.updatedAt)],
                ].map(([title, value]) => (
                  <Info key={title} title={title} value={value} />
                ))}
              </dl>
            </section>
            <section
              className={adminClasses('bm-panel')}
              aria-labelledby="saved-addresses-heading"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3
                  id="saved-addresses-heading"
                tabIndex={-1}
                  className="text-lg font-semibold"
                >
                  Saved Addresses
                </h3>
                <button
                  type="button"
                  disabled={notesBusy}
                  onClick={() => leave(() => onEdit(customer))}
                  className={adminClasses('bm-outline-button')}
                >
                  Manage addresses
                </button>
              </div>
              {['Billing', 'Shipping', null].map((type) => {
                const addresses = customer.addresses.filter(
                  (address) => (address.addressType || null) === type,
                );
                if (type === null && !addresses.length) return null;
                return (
                  <div key={type || 'unclassified'} className="mt-5">
                    <h4 className="text-sm font-semibold">
                      {type || 'Unclassified'} Addresses
                    </h4>
                    {type === null && (
                      <p className="mt-1 text-xs text-stone-500">
                        Historical address types have not been inferred or
                        reassigned.
                      </p>
                    )}
                    {addresses.length ? (
                      <div className="mt-3 grid gap-3 sm:grid-cols-2">
                        {addresses.map((address) => (
                          <address
                            key={address.id}
                            className={`rounded-lg border p-4 text-sm leading-relaxed not-italic ${address.isDefault ? 'border-[#b99462] bg-[#fbf9f2]' : 'border-[#e8dec8]'}`}
                          >
                            {address.isDefault && (
                              <p className="mb-2 font-semibold text-[#6e2125]">
                                Default {type || 'unclassified'} address
                              </p>
                            )}
                            <p className="font-semibold">{address.recipient}</p>
                            <p>{address.phone}</p>
                            <p>{address.line1}</p>
                            {address.line2 && <p>{address.line2}</p>}
                            {address.landmark && (
                              <p>Landmark: {address.landmark}</p>
                            )}
                            <p>
                              {address.city}, {address.region}
                            </p>
                            <p>{address.postalCode}</p>
                            <p>{country(address.country)}</p>
                          </address>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-2 text-sm text-stone-500">
                        No {type?.toLowerCase()} addresses saved.
                      </p>
                    )}
                  </div>
                );
              })}
            </section>
            <section
              className={adminClasses('bm-panel')}
              aria-labelledby="purchase-summary-heading"
            >
              <h3
                id="purchase-summary-heading"
                tabIndex={-1}
                className="text-lg font-semibold"
              >
                Purchase Summary
              </h3>
              <DataState
                loading={summary.loading}
                error={summary.error}
                onRetry={summary.reload}
              >
                {totals && (
                  <>
                    <dl className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {[
                        ['Total Order Count', totals.totalOrders],
                        [
                          'Gross Paid Amount',
                          customerPurchases(
                            totals.purchaseTotals.map((row) => ({
                              ...row,
                              amount: row.grossPaidAmount ?? null,
                            })),
                          ),
                        ],
                        [
                          'Total Spend',
                          customerPurchases(totals.purchaseTotals),
                        ],
                        [
                          'Online Orders',
                          totals.onlineOrders ??
                            'Unavailable — order channels not recorded',
                        ],
                        [
                          'Offline Orders',
                          totals.offlineOrders ??
                            'Unavailable — order channels not recorded',
                        ],
                        [
                          'Last Purchase Date',
                          customerDate(totals.lastPurchaseAt),
                        ],
                        ['Cancelled Orders', totals.cancelledOrders],
                        [
                          'Unverified Orders',
                          totals.unverifiedOrders ?? 'Unavailable',
                        ],
                        [
                          'Refunded Amount',
                          customerPurchases(totals.refundedAmounts ?? null),
                        ],
                      ].map(([title, value]) => (
                        <div
                          key={title}
                          className="rounded-lg border border-[#e8dec8] bg-[#fbfbf9] p-4"
                        >
                          <dt className="text-xs text-stone-500">{title}</dt>
                          <dd className="mt-2 break-words font-semibold text-[#6e2125]">
                            {value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                    <div className="mt-4 space-y-1 text-xs leading-relaxed text-stone-500">
                      {totals.limitations.map((text) => (
                        <p key={text}>{text}</p>
                      ))}
                    </div>
                  </>
                )}
              </DataState>
            </section>
            <section
              className={`${adminClasses('bm-panel')} min-w-0`}
              aria-labelledby="customer-order-history-heading"
            >
              <h3
                id="customer-order-history-heading"
                ref={orderHeading}
                tabIndex={-1}
                className="text-lg font-semibold"
              >
                Order History
              </h3>
              <DataState
                loading={orders.loading}
                error={orders.error}
                onRetry={orders.reload}
              >
                <div className={adminClasses('bm-table-scroll')}>
                  <table
                    className={`${adminClasses('bm-table')} min-w-[1050px]`}
                  >
                    <thead>
                      <tr>
                        {[
                          'Order ID',
                          'Order Date',
                          'Order Channel',
                          'Purchased Products',
                          'Order Amount',
                          'Payment Status',
                          'Order Status',
                          'Invoice',
                          'Tracking Details',
                        ].map((title) => (
                          <th
                            key={title}
                            scope="col"
                            className={
                              title === 'Order Amount'
                                ? 'text-right!'
                                : undefined
                            }
                          >
                            {title}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {orders.data?.items.length ? (
                        orders.data.items.map((order) => (
                          <tr key={order.id}>
                            <td>
                              <button
                                type="button"
                                onClick={() => setViewedOrder(order.id)}
                                className="text-[#6e2125] underline"
                                aria-label={`View order ${order.number}`}
                              >
                                {order.number}
                              </button>
                            </td>
                            <td>{customerDate(order.createdAt)}</td>
                            <td>
                              {order.channelLabel ||
                                order.channel ||
                                'Unverified'}
                            </td>
                            <td className="max-w-72 whitespace-normal!">
                              {order.items.length ? (
                                <ul>
                                  {order.items.map((item, index) => (
                                    <li key={item.id || index}>
                                      {item.name || 'Product name not recorded'}
                                      {item.quantity != null
                                        ? ` × ${item.quantity}`
                                        : ''}
                                    </li>
                                  ))}
                                </ul>
                              ) : (
                                'Products not recorded'
                              )}
                            </td>
                            <td className="text-right! tabular-nums">
                              {amount(order)}
                            </td>
                            <td>{label(order.paymentStatus)}</td>
                            <td>{label(order.status)}</td>
                            <td>
                              <button
                                type="button"
                                onClick={() => setViewedOrder(order.id)}
                                className="text-[#6e2125] underline"
                                aria-label={`Invoice ${order.number}`}
                              >
                                View / download
                              </button>
                            </td>
                            <td>
                              {order.trackingNumber || 'Not recorded'}
                              {order.shippedAt && (
                                <p className="text-xs">
                                  Shipped: {customerDate(order.shippedAt)}
                                </p>
                              )}
                              {order.deliveredAt && (
                                <p className="text-xs">
                                  Delivered: {customerDate(order.deliveredAt)}
                                </p>
                              )}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td
                            colSpan={9}
                            className={adminClasses('bm-empty-state')}
                          >
                            This customer has no orders.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
                <div className={adminClasses('bm-table-footer')}>
                  <span>
                    {orders.data?.total || 0} orders · Page {page}
                  </span>
                  <div>
                    <button
                      type="button"
                      disabled={page <= 1 || orders.loading}
                      onClick={() => setPage((value) => value - 1)}
                    >
                      Previous
                    </button>
                    <button
                      type="button"
                      disabled={
                        orders.loading || page * 20 >= (orders.data?.total || 0)
                      }
                      onClick={() => setPage((value) => value + 1)}
                    >
                      Next
                    </button>
                  </div>
                </div>
              </DataState>
            </section>
            <section
              className={adminClasses('bm-panel')}
              aria-labelledby="internal-notes-heading"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3
                  id="internal-notes-heading"
                tabIndex={-1}
                  className="text-lg font-semibold"
                >
                  Internal Notes
                </h3>
                <button
                  type="button"
                  disabled={notesBusy}
                  onClick={reload}
                  className="text-xs text-[#6e2125] underline"
                >
                  Reload customer information
                </button>
              </div>
              <p className="mt-2 text-xs text-stone-500">
                These notes and their audit metadata are available only to
                authorised administrators.
              </p>
              <InternalNotes
                key={`${customer.id}:${customer.revision}:${notesReset}`}
                customer={customer}
                onDirty={setNotesDirty}
                onBusy={setNotesBusy}
                onSaved={() => {
                  setNotice({ revision, message: 'Customer notes updated.' });
                  details.reload();
                }}
              />
            </section>
          </div>
        )}
      </DataState>
    </div>
  );
}
