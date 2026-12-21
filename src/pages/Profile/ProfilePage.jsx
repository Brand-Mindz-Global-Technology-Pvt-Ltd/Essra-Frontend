import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import {
  UserRound,
  ReceiptText,
  MapPin,
  ShoppingBag,
  LogOut,
  Plus,
  Camera,
  Trash2,
  Pencil,
  Check,
  MessageCircle,
} from 'lucide-react';
import { useAuth } from '@/hooks/AuthContext';
import { accountClient } from '@/lib/http/accountClient';
import { prepareProfileImage } from '@/utils/profileImage';
import SEO from '@/components/common/SEO';
import { customerDate, customerPurchases } from '@/utils/customerList';
import MobileChange from './MobileChange';
import OrderDetails from './OrderDetails';

const inputClass =
  'h-12 w-full min-w-0 rounded-lg border border-product-border bg-cream px-3 text-base text-ink focus-visible:outline-2 focus-visible:outline-brand-red read-only:bg-product-border/20 read-only:text-body';
const primaryClass =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-action-red px-6 py-2.5 text-sm font-semibold text-paper hover:bg-deep-red disabled:cursor-wait disabled:opacity-50';
const secondaryClass =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-product-border bg-paper px-5 py-2.5 text-sm font-semibold text-deep-red hover:bg-cream disabled:opacity-50';

const purchaseAmounts = (rows) => customerPurchases(rows).replace(/\bINR (?=-?\d)/g, '\u20b9');

function useAccountData(kind, page, revision, userId) {
  const key = `${userId}:${kind}:${page}:${revision}`;
  const [state, setState] = useState({ key: null, data: null, error: null });
  useEffect(() => {
    if (!userId) return;
    const controller = new AbortController();
    const request =
      kind === 'profile'
        ? accountClient.profile(controller.signal)
        : kind === 'summary' ? accountClient.summary(controller.signal) : accountClient.orders(page, controller.signal);
    request
      .then((data) => {
        if (
          kind === 'profile' &&
          (data?.user?.id !== userId || !Array.isArray(data.addresses))
        )
          throw new Error('Your account details could not be loaded.');
        if (
          kind === 'orders' &&
          (!Array.isArray(data?.items) || !Number.isInteger(data.total))
        )
          throw new Error('Your orders could not be loaded.');
        if (kind === 'summary' && (data?.customerId !== userId || !Array.isArray(data.purchaseTotals))) throw new Error('Your purchase summary could not be loaded.');
        if (!controller.signal.aborted) setState({ key, data, error: null });
      })
      .catch((error) => {
        if (!controller.signal.aborted) setState({ key, data: null, error });
      });
    return () => controller.abort();
  }, [key, kind, page, userId]);
  return state.key === key
    ? { ...state, loading: false }
    : { data: null, error: null, loading: true };
}

function LoadState({ state, onRetry, children }) {
  if (state.loading)
    return (
      <p role="status" className="py-10 text-sm text-body">
        Loading your account…
      </p>
    );
  if (state.error)
    return (
      <div
        role="alert"
        className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-800"
      >
        <p>{state.error.message}</p>
        <button
          type="button"
          className="mt-3 font-semibold underline underline-offset-4"
          onClick={onRetry}
        >
          Try again
        </button>
      </div>
    );
  return children;
}

function DetailsForm({ user, onSaved }) {
  const [name, setName] = useState(user.name);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function save(event) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      await accountClient.update({ name: name.trim() });
      await onSaved();
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <form
      onSubmit={save}
      aria-label="Account details"
      aria-busy={busy}
      className="mt-7 grid gap-5 sm:grid-cols-2"
    >
      <label className="grid gap-2 text-sm font-medium">
        Full name
        <input
          name="name"
          autoComplete="name"
          required
          maxLength={100}
          pattern=".*\S.*"
          value={name}
          onChange={(event) => setName(event.target.value)}
          disabled={busy}
          className={inputClass}
        />
      </label>
      <label className="grid gap-2 text-sm font-medium">
        Phone number
        <input
          name="phone"
          type="tel"
          autoComplete="tel"
          required
          maxLength={30}
          value={user.phone || ''}
          readOnly
          disabled={busy}
          className={inputClass}
        />
      </label>
      <div className="sm:col-span-2">
        <MobileChange onSaved={onSaved} />
      </div>
      <label className="grid gap-2 text-sm font-medium">
        Email address
        <input
          type="email"
          value={user.email}
          readOnly
          className={inputClass}
        />
      </label>
      {error && (
        <p role="alert" className="text-sm text-red-700 sm:col-span-2">
          {error}
        </p>
      )}
      <div className="pt-2 sm:col-span-2">
        <button type="submit" disabled={busy} className={primaryClass}>
          {busy ? 'Saving…' : 'Save changes'}
        </button>
      </div>
    </form>
  );
}

const addressFields = [
  ['label', 'Address label', '', 40],
  ['recipient', 'Recipient name', 'shipping name', 100],
  ['phone', 'Phone number', 'shipping tel', 30],
  ['line1', 'Address line 1', 'shipping address-line1', 200],
  ['line2', 'Address line 2 (optional)', 'shipping address-line2', 200],
  ['landmark', 'Landmark (optional)', 'off', 150],
  ['city', 'City', 'shipping address-level2', 100],
  ['region', 'State / region', 'shipping address-level1', 100],
  ['postalCode', 'Postal code', 'shipping postal-code', 20],
  ['country', 'Country', 'shipping country-name', 100],
];

function AddressForm({ address, onSaved, onCancel }) {
  const [values, setValues] = useState(() =>
    Object.fromEntries(
      addressFields.map(([name]) => [name, address?.[name] || '']),
    ),
  );
  const [addressType, setAddressType] = useState(
    address?.addressType ?? (address?.id ? '' : 'Shipping'),
  );
  const [isDefault, setIsDefault] = useState(Boolean(address?.isDefault));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function save(event) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      await accountClient.saveAddress(
        {
          ...Object.fromEntries(
            Object.entries(values).map(([key, value]) => [key, value.trim()]),
          ),
          isDefault,
          ...(addressType ? { addressType } : {}),
        },
        address?.id,
      );
      onSaved();
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <form
      aria-label={address?.id ? 'Edit address' : 'Add address'}
      onSubmit={save}
      aria-busy={busy}
      className="mt-6 rounded-xl border border-product-border bg-section-warm p-5 sm:p-6"
    >
      <h3 className="font-dm-text text-xl text-ink">
        {address?.id ? 'Edit address' : 'Add an address'}
      </h3>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="grid gap-2 text-sm font-medium">
          Address type
          <select
            aria-label="Address type"
            value={addressType}
            onChange={(e) => setAddressType(e.target.value)}
            disabled={busy}
            className={inputClass}
          >
            {address?.id && !address.addressType && (
              <option value="">Unclassified (existing)</option>
            )}
            <option value="Billing">Billing</option>
            <option value="Shipping">Shipping</option>
          </select>
        </label>
        {addressFields.map(([name, label, autoComplete, maxLength]) => (
          <label
            key={name}
            className={`grid gap-2 text-sm font-medium ${name === 'line1' || name === 'line2' ? 'sm:col-span-2' : ''}`}
          >
            {label}
            <input
              name={name}
              type={name === 'phone' ? 'tel' : 'text'}
              autoComplete={autoComplete || 'off'}
              maxLength={maxLength}
              required={!['line2', 'landmark', 'postalCode'].includes(name)}
              pattern={
                ['line2', 'landmark', 'postalCode'].includes(name)
                  ? undefined
                  : '.*\\S.*'
              }
              value={values[name]}
              onChange={(event) =>
                setValues((current) => ({
                  ...current,
                  [name]: event.target.value,
                }))
              }
              disabled={busy}
              className={inputClass}
            />
          </label>
        ))}
      </div>
      <label className="mt-5 flex items-center gap-3 text-sm">
        <input
          type="checkbox"
          checked={isDefault}
          onChange={(event) => setIsDefault(event.target.checked)}
          disabled={busy || Boolean(address?.isDefault)}
          className="h-4 w-4 accent-brand-red"
        />
        Use as my default {addressType === 'Billing' ? 'billing' : 'delivery'}{' '}
        address
      </label>
      {error && (
        <p role="alert" className="mt-4 text-sm text-red-700">
          {error}
        </p>
      )}
      <div className="mt-6 flex flex-wrap gap-3">
        <button type="submit" disabled={busy} className={primaryClass}>
          {busy ? 'Saving…' : 'Save address'}
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={onCancel}
          className={secondaryClass}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

function Orders({ state, page, onPage, onRetry }) {
  const [selectedOrder, setSelectedOrder] = useState(null);
  const data = state.data;
  function money(value, currency) {
    try {
      return new Intl.NumberFormat(undefined, {
        style: 'currency',
        currency,
      }).format(Number(value));
    } catch {
      return `${value} ${currency}`;
    }
  }
  if (selectedOrder)
    return (
      <OrderDetails
        orderId={selectedOrder}
        onBack={() => setSelectedOrder(null)}
      />
    );
  return (
    <LoadState state={state} onRetry={onRetry}>
      {data &&
        (data.items.length ? (
          <>
            <div className="mt-6 space-y-4">
              {data.items.map((order) => (
                <article
                  key={order.id}
                  className="rounded-xl border border-product-border bg-section-warm p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <h3 className="font-semibold text-product-name">
                        Order {order.number}
                      </h3>
                      <p className="mt-1 text-xs text-body">
                        {new Date(order.createdAt).toLocaleDateString(
                          undefined,
                          { year: 'numeric', month: 'short', day: 'numeric' },
                        )}
                      </p>
                    </div>
                    <span className="rounded-full border border-product-border bg-paper px-3 py-1 text-xs font-semibold text-deep-red">
                      {order.status}
                    </span>
                  </div>
                  <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                    {[
                      ['Order channel',order.channelLabel || order.channel || 'Unverified'],
                      ['Payment status',order.paymentStatus === 'test_paid' ? 'Test payment succeeded' : order.paymentStatus || 'Not recorded'],
                      ['Payment environment',order.paymentEnvironment || 'Not recorded'],
                      ['Invoice',order.invoiceNumber || (order.testPayment ? 'Not issued for a test payment' : `INV-${order.number}`)],
                      ['Tracking number',order.trackingNumber || 'Not recorded'],
                      ['Shipped',order.shippedAt ? customerDate(order.shippedAt) : 'Not recorded'],
                      ['Delivered',order.deliveredAt ? customerDate(order.deliveredAt) : 'Not recorded'],
                    ].map(([title,value]) => <div key={title}><dt className="text-xs text-body">{title}</dt><dd className="mt-1 break-words text-ink">{value}</dd></div>)}
                  </dl>
                  <ul className="mt-4 space-y-2 text-sm text-body">
                    {(Array.isArray(order.items) ? order.items : []).map(
                      (item, index) => (
                        <li key={index}>
                          {item.name}{' '}
                          <span className="text-ink">× {item.quantity}</span>
                        </li>
                      ),
                    )}
                  </ul>
                  <p className="mt-4 border-t border-product-border pt-3 text-right font-price font-semibold text-ink">
                    {money(order.total, order.currency)}
                  </p>
                  <button
                    type="button"
                    aria-label={`View order ${order.number}`}
                    onClick={() => setSelectedOrder(order.id)}
                    className="mt-4 inline-flex min-h-10 items-center rounded-full border border-product-border bg-paper px-5 text-sm font-semibold text-brand-red hover:bg-cream"
                  >
                    View order details
                  </button>
                </article>
              ))}
            </div>
            <div className="mt-5 flex items-center justify-between gap-3 text-sm">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => onPage(page - 1)}
                className={secondaryClass}
              >
                Previous
              </button>
              <span>Page {page}</span>
              <button
                type="button"
                disabled={page * data.pageSize >= data.total}
                onClick={() => onPage(page + 1)}
                className={secondaryClass}
              >
                Next
              </button>
            </div>
          </>
        ) : (
          <div className="py-12 text-center">
            <ShoppingBag
              size={36}
              className="mx-auto text-deep-red"
              strokeWidth={1.5}
            />
            <h3 className="mt-4 font-dm-text text-2xl text-ink">
              Your first order awaits.
            </h3>
            <p className="mt-2 text-sm text-body">You have no orders yet.</p>
            <Link
              to="/?shop=all#featured-products"
              className={`${primaryClass} mt-6`}
            >
              Explore products
            </Link>
          </div>
        ))}
    </LoadState>
  );
}

export default function ProfilePage() {
  const auth = useAuth();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const requestedTab = params.get('tab');
  const tab = ['details', 'addresses', 'summary', 'orders'].includes(requestedTab)
    ? requestedTab
    : 'details';
  function setTab(value) {
    setParams((previous) => {
      const next = new URLSearchParams(previous);
      next.set('tab', value);
      return next;
    });
  }
  const [revision, setRevision] = useState(0);
  const [page, setPage] = useState(1);
  const [editor, setEditor] = useState(null);
  const [removing, setRemoving] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const profile = useAccountData('profile', 1, revision, auth.user?.id);
  const orders = useAccountData('orders', page, revision, auth.user?.id);
  const summary = useAccountData('summary', 1, revision, tab === 'summary' ? auth.user?.id : null);
  const reload = () => setRevision((value) => value + 1);
  async function changed(text) {
    setMessage(text);
    setError('');
    reload();
    await auth.refreshUser();
  }
  async function photo(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file || busy) return;
    setBusy(true);
    setError('');
    setMessage('');
    try {
      await accountClient.uploadAvatar(await prepareProfileImage(file));
      await changed('Profile photo updated.');
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }
  async function removePhoto() {
    setBusy(true);
    setError('');
    try {
      await accountClient.removeAvatar();
      await changed('Profile photo removed.');
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }
  async function removeAddress(id) {
    setBusy(true);
    setError('');
    try {
      await accountClient.removeAddress(id);
      setRemoving(null);
      await changed('Address removed.');
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }
  async function logout() {
    setError('');
    try {
      await auth.logout();
      navigate('/login', { replace: true });
    } catch (error) {
      setError(error.message);
    }
  }
  if (auth.checking)
    return (
      <div className="px-6 py-20 text-center text-body" role="status">
        Checking your session…
      </div>
    );
  if (!auth.user) return <Navigate to="/login?redirect=%2Fprofile" replace />;
  const user = profile.data?.user || auth.user;
  const initials = user.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
  return (
    <section className="min-h-[65vh] bg-linear-to-b from-section-warm to-cream py-10 font-manrope text-ink sm:py-14">
      <SEO title="My account" noIndex />
      <div className="mx-auto w-full max-w-[var(--page-max)] px-6 sm:px-10 lg:px-14 xl:px-16">
        <p className="text-xs font-semibold tracking-[0.16em] text-brand-red uppercase">
          Your ESSRA account
        </p>
        <h1 className="mt-3 font-dm-text text-4xl font-normal sm:text-5xl">
          A little more <em className="text-accent-red">about you.</em>
        </h1>
        <p className="mt-3 text-sm text-body">
          Your details, saved addresses and orders, all in one place.
        </p>
        <Link
          to="/contact#contact-form"
          state={{ contact: { name: user.name, email: user.email, phone: user.phone } }}
          className={`${secondaryClass} mt-4 w-fit`}
        >
          <MessageCircle size={17} aria-hidden="true" /> Contact us about an enquiry
        </Link>
        <div className="mt-8 grid items-start gap-6 lg:grid-cols-[290px_minmax(0,1fr)]">
          <aside className="rounded-2xl border border-product-border bg-paper p-6 shadow-[0_6px_24px_rgb(37_35_31/0.04)]">
            <div className="mx-auto grid h-24 w-24 place-items-center overflow-hidden rounded-full border border-product-border bg-cream">
              {user.avatar ? (
                <img
                  src={user.avatar}
                  alt={`${user.name}'s profile`}
                  width="96"
                  height="96"
                  className="h-full w-full object-cover"
                />
              ) : (
                <span
                  aria-label="Profile initials"
                  className="font-dm-text text-3xl text-deep-red"
                >
                  {initials}
                </span>
              )}
            </div>
            <p className="mt-4 break-words text-center font-semibold text-product-name">
              {user.name}
            </p>
            <p className="mt-1 break-all text-center text-xs text-body">
              {user.email}
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded px-1 py-2 text-xs font-semibold text-brand-red focus-within:outline-2 focus-within:outline-brand-red">
                <Camera size={14} /> {busy ? 'Updating…' : 'Change photo'}
                <input
                  aria-label="Upload profile photo"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={photo}
                  disabled={busy || profile.loading}
                  className="sr-only"
                />
              </label>
              {user.avatar && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={removePhoto}
                  className="text-xs font-semibold text-body"
                >
                  Remove photo
                </button>
              )}
            </div>
            <p className="text-center text-[11px] text-body">
              JPEG, PNG or WebP, up to 5 MB.
            </p>
            <nav
              aria-label="Account sections"
              className="mt-6 grid gap-2 border-t border-product-border pt-5"
            >
              {[
                ['details', 'Account details', UserRound],
                ['addresses', 'Addresses', MapPin],
                ['summary', 'Purchase summary', ReceiptText],
                ['orders', 'My orders', ShoppingBag],
              ].map(([id, label, Icon]) => (
                <button
                  type="button"
                  key={id}
                  aria-current={tab === id ? 'page' : undefined}
                  onClick={() => {
                    setTab(id);
                    setEditor(null);
                    setRemoving(null);
                  }}
                  className={`flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-semibold transition-colors ${tab === id ? 'bg-cream text-brand-red' : 'text-body hover:bg-cream'}`}
                >
                  <Icon size={18} />
                  {label}
                </button>
              ))}
            </nav>
            <button
              type="button"
              onClick={logout}
              disabled={auth.busy || busy}
              className="mt-5 flex min-h-11 w-full items-center gap-3 rounded-lg border border-product-border px-3 py-2 text-sm font-semibold text-deep-red hover:bg-cream disabled:opacity-50"
            >
              <LogOut size={18} />
              {auth.busy ? 'Logging out…' : 'Log out'}
            </button>
          </aside>
          <div className="min-w-0 rounded-2xl border border-product-border bg-paper p-6 shadow-[0_6px_24px_rgb(37_35_31/0.04)] sm:p-8">
            {message && (
              <p
                role="status"
                className="mb-5 flex items-center gap-2 rounded-lg border border-product-border bg-cream p-3 text-sm text-product-name"
              >
                <Check size={17} />
                {message}
              </p>
            )}
            {error && (
              <p
                role="alert"
                className="mb-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800"
              >
                {error}
              </p>
            )}
            <h2 className="font-dm-text text-3xl font-normal text-ink">
              {tab === 'details'
                ? 'Account details'
                : tab === 'addresses'
                  ? 'Your addresses'
                  : tab === 'summary' ? 'Purchase summary' : 'My orders'}
            </h2>
            {tab === 'details' && (
              <LoadState state={profile} onRetry={reload}>
                {profile.data && (
                  <>
                  <dl aria-label="Customer information" className="mt-6 grid gap-4 rounded-xl border border-product-border bg-cream p-4 sm:grid-cols-2">
                    {[
                      ['Customer ID', profile.data.user.customerCode || 'Not assigned'],
                      ['Customer type', profile.data.user.customerType || 'Unverified'],
                      ['Registration source', profile.data.user.registrationSource || 'Unverified'],
                      ['Registration date', customerDate(profile.data.user.createdAt)],
                      ['Account status', profile.data.user.status || 'Not recorded'],
                    ].map(([title,value]) => <div key={title}><dt className="text-xs text-body">{title}</dt><dd className="mt-1 break-words text-sm font-semibold text-ink">{value}</dd></div>)}
                  </dl>
                  <DetailsForm
                    key={`${profile.data.user.name}:${profile.data.user.phone}`}
                    user={profile.data.user}
                    onSaved={() => changed('Your details have been saved.')}
                  />
                  </>
                )}
              </LoadState>
            )}
            {tab === 'summary' && (
              <LoadState state={summary} onRetry={reload}>
                {summary.data && <>
                  <dl className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {[
                      ['Total order count', summary.data.totalOrders],
                      ['Total spend', purchaseAmounts(summary.data.purchaseTotals)],
                      ['Online orders', summary.data.onlineOrders],
                      ['Offline orders', summary.data.offlineOrders],
                      ['Other / unverified orders', summary.data.unverifiedOrders],
                      ['Last purchase', customerDate(summary.data.lastPurchaseAt)],
                      ['Cancelled orders', summary.data.cancelledOrders],
                      ['Refunded amount', purchaseAmounts(summary.data.refundedAmounts ?? null)],
                    ].map(([title,value]) => <div key={title} className="min-w-0 rounded-xl border border-product-border bg-cream p-4"><dt className="text-xs text-body">{title}</dt><dd className="mt-2 break-words font-semibold text-deep-red">{value ?? 'Not recorded'}</dd></div>)}
                  </dl>
                  <p className="mt-5 text-xs leading-relaxed text-body">Total spend is completed payments minus completed refunds. Pending or failed payments are excluded. Amounts remain separate for each currency; incomplete financial history is shown as unavailable.</p>
                </>}
              </LoadState>
            )}
            {tab === 'addresses' && (
              <LoadState state={profile} onRetry={reload}>
                {profile.data && (
                  <>
                    <p className="mt-3 text-sm text-body">
                      Keep your delivery details ready for your next order.
                    </p>
                    {!editor && (
                      <button
                        type="button"
                        onClick={() => setEditor({})}
                        disabled={profile.data.addresses.length >= 10}
                        className={`${secondaryClass} mt-5`}
                      >
                        <Plus size={17} />
                        Add address
                      </button>
                    )}
                    {editor && (
                      <AddressForm
                        address={editor}
                        onCancel={() => setEditor(null)}
                        onSaved={() => {
                          setEditor(null);
                          changed('Address saved.').catch((error) =>
                            setError(error.message),
                          );
                        }}
                      />
                    )}
                    {!profile.data.addresses.length && !editor && (
                      <p className="py-10 text-center text-sm text-body">
                        You have no saved addresses yet.
                      </p>
                    )}
                    <div className="mt-5 grid gap-4 xl:grid-cols-2">
                      {profile.data.addresses.map((address) => (
                        <article
                          key={address.id}
                          className="rounded-xl border border-product-border bg-section-warm p-5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="font-semibold text-product-name">
                              {address.label}
                            </h3>
                            {address.isDefault && (
                              <span className="rounded-full bg-cream px-3 py-1 text-xs font-semibold text-deep-red">
                                Default
                                {address.addressType
                                  ? ` ${address.addressType.toLowerCase()}`
                                  : ''}
                              </span>
                            )}
                          </div>
                          <address className="mt-3 text-sm leading-relaxed text-body not-italic">
                            <p className="font-medium text-ink">
                              {address.recipient}
                            </p>
                            <p>{address.line1}</p>
                            {address.landmark && <p>Landmark: {address.landmark}</p>}
                            {address.line2 && <p>{address.line2}</p>}
                            <p>
                              {address.city}, {address.region}{' '}
                              {address.postalCode}
                            </p>
                            <p>{address.country}</p>
                            <p className="mt-2">{address.phone}</p>
                          </address>
                          {removing === address.id ? (
                            <div className="mt-4 border-t border-product-border pt-3 text-sm">
                              <p>Remove this address?</p>
                              <div className="mt-2 flex gap-4">
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => removeAddress(address.id)}
                                  className="font-semibold text-brand-red"
                                >
                                  {busy ? 'Removing…' : 'Yes, remove'}
                                </button>
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => setRemoving(null)}
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="mt-4 flex gap-5">
                              <button
                                type="button"
                                onClick={() => setEditor(address)}
                                disabled={busy}
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-red"
                              >
                                <Pencil size={14} />
                                Edit
                              </button>
                              <button
                                type="button"
                                aria-label={`Remove ${address.label} address`}
                                onClick={() => setRemoving(address.id)}
                                disabled={busy}
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-body"
                              >
                                <Trash2 size={14} />
                                Remove
                              </button>
                            </div>
                          )}
                        </article>
                      ))}
                    </div>
                  </>
                )}
              </LoadState>
            )}
            {tab === 'orders' && (
              <Orders
                state={orders}
                page={page}
                onPage={setPage}
                onRetry={reload}
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
