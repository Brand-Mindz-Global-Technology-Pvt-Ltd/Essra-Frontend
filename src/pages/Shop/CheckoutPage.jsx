import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowLeft,
  Check,
  ChevronRight,
  Landmark,
  LockKeyhole,
  MapPin,
  Plus,
  QrCode,
  ShieldCheck,
  Truck,
  WalletCards,
} from 'lucide-react';
import SEO from '@/components/common/SEO';
import { useAuth } from '@/hooks/AuthContext';
import { useShop } from '@/hooks/ShopContext';
import { accountClient } from '@/lib/http/accountClient';
import { formatPrice } from '@/utils/catalog';

const addressFields = [
  { name: 'name', label: 'Full name', autoComplete: 'shipping name' },
  { name: 'phone', label: 'Phone number', type: 'tel', autoComplete: 'shipping tel' },
  { name: 'address', label: 'Street address', autoComplete: 'shipping street-address', wide: true },
  { name: 'city', label: 'City', autoComplete: 'shipping address-level2' },
  { name: 'region', label: 'State / region', autoComplete: 'shipping address-level1' },
  { name: 'postalCode', label: 'Postal code', autoComplete: 'shipping postal-code' },
  { name: 'country', label: 'Country', autoComplete: 'shipping country-name' },
];

const paymentOptions = [
  { id: 'upi', title: 'UPI', detail: 'Google Pay, PhonePe, Paytm, BHIM', Icon: QrCode },
  { id: 'netbanking', title: 'Net Banking', detail: 'HDFC, ICICI, SBI, Axis & all major banks', Icon: Landmark },
  { id: 'wallets', title: 'Wallets', detail: 'Amazon Pay, PhonePe Wallet, MobiKwik', Icon: WalletCards },
];

function addressText(address) {
  return [address.line1, address.line2, address.landmark]
    .filter(Boolean)
    .join(', ');
}

export default function CheckoutPage() {
  const { user } = useAuth();
  const {
    cart,
    products,
    reloadCatalog,
    appliedCoupon,
    selectedCouponCode,
    couponBusy,
    couponError,
    couponNeedsRefresh,
    applyCoupon,
    removeCoupon,
  } = useShop();
  const navigate = useNavigate();
  const [requestId] = useState(() => crypto.randomUUID());
  const [details, setDetails] = useState(() => ({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
  }));
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState('');
  const [usingNewAddress, setUsingNewAddress] = useState(false);
  const [previousSavedAddressId, setPreviousSavedAddressId] = useState('');
  const [billingSameAsShipping, setBillingSameAsShipping] = useState(true);
  const [billingDetails, setBillingDetails] = useState({});
  const [paymentMode, setPaymentMode] = useState('upi');
  const [addressError, setAddressError] = useState('');
  const [paymentConfig, setPaymentConfig] = useState({ cashfreeEnabled: false });
  const [paymentConfigLoading, setPaymentConfigLoading] = useState(true);
  const [paymentConfigRevision, setPaymentConfigRevision] = useState(0);
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');
  const [couponCode, setCouponCode] = useState(selectedCouponCode || '');
  const [couponMessage, setCouponMessage] = useState('');
  const newAddressRef = useRef(false);

  const items = useMemo(
    () => products.filter((product) => cart[product.id]),
    [cart, products],
  );
  const priced = items.every(
    (item) => typeof item.price === 'number' && Number.isFinite(item.price),
  );
  const subtotal =
    items.reduce(
      (sum, item) => sum + Math.round((item.price || 0) * 100) * cart[item.id],
      0,
    ) / 100;
  const total = appliedCoupon?.total ?? subtotal;

  useEffect(() => {
    if (!user) {
      navigate(`/login?redirect=${encodeURIComponent('/checkout')}`, {
        replace: true,
      });
      return;
    }
    const controller = new AbortController();
    accountClient
      .profile(controller.signal)
      .then((data) => {
        if (controller.signal.aborted || data.user.id !== user.id) return;
        const addresses = data.addresses.filter(
          (address) => address.addressType === 'Shipping',
        );
        setSavedAddresses(addresses);
        const defaultAddress = addresses.find((address) => address.isDefault);
        if (defaultAddress && !newAddressRef.current) {
          setSelectedAddress(defaultAddress.id);
          setDetails((current) => ({
            ...current,
            name: defaultAddress.recipient,
            phone: defaultAddress.phone,
            address: addressText(defaultAddress),
            city: defaultAddress.city,
            region: defaultAddress.region,
            postalCode: defaultAddress.postalCode,
            country: defaultAddress.country,
          }));
        }
      })
      .catch((requestError) => {
        if (!controller.signal.aborted && requestError?.name !== 'AbortError')
          setAddressError(
            'Saved addresses could not be loaded. Enter your delivery address below.',
          );
      });
    return () => controller.abort();
  }, [navigate, user]);

  useEffect(() => {
    const controller = new AbortController();
    accountClient
      .paymentConfig(controller.signal)
      .then((config) => {
        if (!controller.signal.aborted) setPaymentConfig(config);
      })
      .catch((requestError) => {
        if (controller.signal.aborted || requestError?.name === 'AbortError') return;
        setPaymentConfig({
          cashfreeEnabled: false,
          message:
            'Online payment availability could not be confirmed. Please try again before placing an order.',
        });
      })
      .finally(() => {
        if (!controller.signal.aborted) setPaymentConfigLoading(false);
      });
    return () => controller.abort();
  }, [paymentConfigRevision]);

  function chooseAddress(address) {
    setSelectedAddress(address.id);
    setUsingNewAddress(false);
    setDetails((current) => ({
      ...current,
      name: address.recipient,
      phone: address.phone,
      address: addressText(address),
      city: address.city,
      region: address.region,
      postalCode: address.postalCode,
      country: address.country,
    }));
  }

  function startNewAddress() {
    const fallbackAddressId = savedAddresses.find((address) => address.isDefault)?.id || savedAddresses[0]?.id || '';
    setPreviousSavedAddressId(selectedAddress || fallbackAddressId);
    newAddressRef.current = true;
    setSelectedAddress('');
    setUsingNewAddress(true);
    setDetails({
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      address: '',
      city: '',
      region: '',
      postalCode: '',
      country: 'India',
    });
  }

  function returnToSavedAddress() {
    const address =
      savedAddresses.find((item) => item.id === previousSavedAddressId) ||
      savedAddresses.find((item) => item.isDefault) ||
      savedAddresses[0];
    if (address) chooseAddress(address);
  }

  async function placeOrder(event) {
    event.preventDefault();
    const requiredAddressFields = ['name', 'phone', 'address', 'city', 'region', 'postalCode', 'country'];
    if (requiredAddressFields.some((field) => !String(details[field] || '').trim())) {
      setError('Please complete your delivery address before continuing.');
      return;
    }
    if (
      !billingSameAsShipping &&
      requiredAddressFields.some((field) => !String(billingDetails[field] || '').trim())
    ) {
      setError('Please complete your billing address before continuing.');
      return;
    }
    if (
      placing ||
      !priced ||
      couponBusy ||
      couponNeedsRefresh ||
      paymentConfigLoading ||
      !paymentConfig.cashfreeEnabled
    )
      return;
    setPlacing(true);
    setError('');
    try {
      const order = await accountClient.placeOrder({
        requestId,
        expectedTotal: total,
        ...(appliedCoupon ? { couponCode: appliedCoupon.couponCode } : {}),
        paymentMethod: 'cashfree',
        delivery: { ...details, email: user.email },
        billingSameAsShipping,
        ...(billingSameAsShipping
          ? {}
          : { billingAddress: { ...billingDetails, email: user.email } }),
        items: items.map((item) => ({
          productId: item.id,
          quantity: cart[item.id],
        })),
      });
      const attempt = await accountClient.createCashfreeOrder(order.id, paymentMode);
      if (!attempt.paymentSessionId)
        throw new Error(
          'Secure payment could not be started. Check your order status before trying again.',
        );
      let sdk = window.Cashfree;
      if (!sdk) {
        await new Promise((resolve, reject) => {
          const script = document.createElement('script');
          script.src = 'https://sdk.cashfree.com/js/v3/cashfree.js';
          script.async = true;
          script.onload = resolve;
          script.onerror = () =>
            reject(new Error('Secure checkout could not be loaded. Please try again.'));
          document.head.appendChild(script);
        });
        sdk = window.Cashfree;
      }
      if (!sdk) throw new Error('Secure payment is unavailable. Please try again.');
      if (!['production', 'sandbox'].includes(attempt.environment))
        throw new Error('Secure payment configuration is unavailable. Please contact support.');
      const cashfree = sdk({ mode: attempt.environment });
      await cashfree.checkout({
        paymentSessionId: attempt.paymentSessionId,
        redirectTarget: '_self',
      });
    } catch (requestError) {
      if (['PRICE_CHANGED', 'PRODUCT_UNAVAILABLE'].includes(requestError.code))
        reloadCatalog();
      if (requestError.status === 401)
        navigate(`/login?redirect=${encodeURIComponent('/checkout')}`);
      else setError(requestError.message);
    } finally {
      setPlacing(false);
    }
  }

  async function submitCoupon() {
    setCouponMessage('');
    try {
      if (!applyCoupon) throw new Error('Coupons are unavailable right now.');
      const quote = await applyCoupon(couponCode);
      setCouponMessage(`Coupon ${quote.couponCode} applied.`);
    } catch (couponApplyError) {
      setCouponMessage(couponApplyError.message);
    }
  }

  if (!user) return null;

  return (
    <div className="bg-[#fbfaf8] font-manrope text-ink">
      <SEO
        title="Checkout | ESSRA"
        description="Review your delivery details and securely complete your ESSRA order."
      />
      <nav
        aria-label="Breadcrumb"
        className="mx-auto flex min-h-11 w-full max-w-[var(--page-max)] items-center gap-2 px-5 text-sm sm:px-8"
      >
        <Link to="/" aria-label="Home" className="text-maroon focus-visible:outline-2 focus-visible:outline-brand-red">
          <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12 2 1 12h4v10h5v-7h4v7h5V12h4L12 2Z" />
          </svg>
        </Link>
        <ChevronRight size={14} className="text-[#bd9e95]" aria-hidden="true" />
        <Link to="/?view=cart" className="text-maroon hover:underline">Shopping Cart</Link>
        <ChevronRight size={14} className="text-[#bd9e95]" aria-hidden="true" />
        <span aria-current="page">Checkout</span>
      </nav>

      <header className="px-5 pb-8 pt-8 text-center sm:px-8 sm:pt-10">
        <h1 className="font-dm-text text-[clamp(2.15rem,4vw,3.4rem)] leading-tight">
          Complete Your <em className="text-brand-red">Order.</em>
        </h1>
        <p className="mt-3 text-sm text-body sm:text-base">
          You’re just one step away from bringing authentic flavours home.
        </p>
      </header>

      <form
        onSubmit={placeOrder}
        className="mx-auto grid w-[min(var(--page-max),_calc(100%_-_2rem))] gap-7 pb-16 sm:w-[calc(100%_-_3rem)] lg:grid-cols-[1.15fr_0.85fr] lg:items-start"
      >
        <div className="space-y-6">
          <section className="rounded-xl border border-product-border bg-white p-5 shadow-sm sm:p-7" aria-labelledby="shipping-heading">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <h2 id="shipping-heading" className="font-dm-text text-2xl">Shipping Address</h2>
              <div className="flex flex-wrap gap-2">
                {usingNewAddress && savedAddresses.length > 0 && (
                  <button type="button" onClick={returnToSavedAddress} className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-product-border px-4 text-sm font-semibold text-maroon hover:bg-cream">
                    <ArrowLeft size={16} /> Choose Saved Address
                  </button>
                )}
                {!usingNewAddress && savedAddresses.length > 0 && (
                  <button type="button" onClick={startNewAddress} className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-maroon px-4 text-sm font-semibold text-maroon hover:bg-cream">
                    <Plus size={16} /> Add New Address
                  </button>
                )}
              </div>
            </div>
            {addressError && <p role="status" className="mb-4 rounded-lg bg-cream p-3 text-sm text-body">{addressError}</p>}
            {savedAddresses.length > 0 && !usingNewAddress && (
              <div className="grid gap-3">
                {savedAddresses.map((address) => {
                  const selected = selectedAddress === address.id;
                  return (
                    <button
                      type="button"
                      key={address.id}
                      onClick={() => chooseAddress(address)}
                      aria-pressed={selected}
                      className={`w-full rounded-lg border p-4 text-left transition-colors ${selected ? 'border-maroon bg-[#fcf4f3]' : 'border-product-border bg-white hover:border-maroon/50'}`}
                    >
                      <span className="flex items-start gap-3">
                        <span className={`mt-1 grid size-5 shrink-0 place-items-center rounded-full border ${selected ? 'border-maroon bg-maroon text-white' : 'border-[#a89a92]'}`}>
                          {selected && <Check size={13} strokeWidth={3} />}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center justify-between gap-3 font-semibold text-ink">
                            <span>{address.label || 'Address'}</span>
                            {address.isDefault && <span className="text-xs font-medium text-maroon">Default</span>}
                          </span>
                          <span className="mt-2 block text-sm font-medium">{address.recipient}</span>
                          <span className="mt-1 block text-sm leading-relaxed text-body">
                            {addressText(address)}<br />
                            {address.city}, {address.region} – {address.postalCode}, {address.country}
                          </span>
                          <span className="mt-1 block text-sm text-body">{address.phone}</span>
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
            {(usingNewAddress || savedAddresses.length === 0) && (
              <div className="grid gap-4 sm:grid-cols-2">
                {addressFields.map((field) => (
                  <label key={field.name} className={`grid gap-2 text-sm font-medium ${field.wide ? 'sm:col-span-2' : ''}`}>
                    {field.label}
                    <input
                      name={field.name}
                      type={field.type || 'text'}
                      autoComplete={field.autoComplete}
                      required
                      maxLength={field.name === 'address' ? 250 : 100}
                      value={details[field.name] || ''}
                      onChange={(event) => setDetails((current) => ({ ...current, [field.name]: event.target.value }))}
                      className="h-12 min-w-0 rounded-lg border border-product-border bg-[#fbfaf8] px-3 font-normal focus-visible:outline-2 focus-visible:outline-brand-red"
                    />
                  </label>
                ))}
              </div>
            )}
            <p className="mt-4 text-sm text-body">Contact email: <span className="font-medium text-ink">{user.email}</span></p>
            {savedAddresses.length > 3 && !usingNewAddress && <Link to="/profile?tab=addresses" className="mt-4 inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-maroon hover:underline"><MapPin size={16} /> Manage saved addresses <ArrowRight size={15} /></Link>}
          </section>

          <section className="rounded-xl border border-product-border bg-white p-5 shadow-sm sm:p-7" aria-labelledby="billing-heading">
            <h2 id="billing-heading" className="font-dm-text text-2xl">Billing Address</h2>
            <label className="mt-4 flex min-h-11 cursor-pointer items-center gap-3 text-sm sm:text-base">
              <input
                type="checkbox"
                checked={billingSameAsShipping}
                onChange={(event) => {
                  const same = event.target.checked;
                  setBillingSameAsShipping(same);
                  if (!same) {
                    setBillingDetails({
                      name: details.name || user?.name || '',
                      phone: details.phone || user?.phone || '',
                      address: details.address || '',
                      city: details.city || '',
                      region: details.region || '',
                      postalCode: details.postalCode || '',
                      country: details.country || 'India',
                    });
                  }
                  setError('');
                }}
                className="size-5 accent-[#762329] focus-visible:outline-2 focus-visible:outline-brand-red"
              />
              Billing address is the same as shipping address.
            </label>
            {!billingSameAsShipping && (
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {addressFields.map((field) => (
                  <label key={`billing-${field.name}`} className={`grid gap-2 text-sm font-medium ${field.wide ? 'sm:col-span-2' : ''}`}>
                    {field.label}
                    <input
                      name={`billing-${field.name}`}
                      type={field.type || 'text'}
                      autoComplete={field.autoComplete.replace('shipping', 'billing')}
                      required
                      maxLength={field.name === 'address' ? 250 : 100}
                      value={billingDetails[field.name] || ''}
                      onChange={(event) => setBillingDetails((current) => ({ ...current, [field.name]: event.target.value }))}
                      className="h-12 min-w-0 rounded-lg border border-product-border bg-[#fbfaf8] px-3 font-normal focus-visible:outline-2 focus-visible:outline-brand-red"
                    />
                  </label>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-xl border border-product-border bg-white p-5 shadow-sm sm:p-7" aria-labelledby="payment-heading">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id="payment-heading" className="font-dm-text text-2xl">Payment Method</h2>
              <span className="inline-flex items-center gap-2 text-sm text-body"><ShieldCheck size={17} className="text-green-700" /> 100% Secure Gateway</span>
            </div>
            <fieldset className="mt-5 space-y-2">
              <legend className="sr-only">Choose a Cashfree payment method</legend>
              {paymentOptions.map(({ id, title, detail, Icon }) => {
                const selected = paymentMode === id;
                return (
                  <label
                    key={id}
                    className={`flex min-h-[66px] cursor-pointer items-center gap-3 rounded-lg border px-3.5 py-3 transition-colors sm:px-4 ${selected ? 'border-maroon bg-[#fcf4f3]' : 'border-product-border bg-white hover:border-maroon/50'}`}
                  >
                    <input
                      type="radio"
                      name="cashfree-payment-mode"
                      value={id}
                      checked={selected}
                      onChange={() => setPaymentMode(id)}
                      disabled={placing || paymentConfigLoading || !paymentConfig.cashfreeEnabled}
                      className="size-4 shrink-0 accent-[#762329] focus-visible:outline-2 focus-visible:outline-brand-red"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold">{title}</span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-body">{detail}</span>
                    </span>
                    <Icon size={19} className={`shrink-0 ${selected ? 'text-maroon' : 'text-[#776c66]'}`} aria-hidden="true" />
                  </label>
                );
              })}
            </fieldset>
            <p className="mt-4 flex items-start gap-2 text-sm leading-relaxed text-body"><LockKeyhole size={15} className="mt-0.5 shrink-0 text-maroon" /> Secure payments powered by <span className="font-semibold text-ink">Cashfree Payments.</span> You’ll be redirected to complete payment securely.</p>
            {!paymentConfigLoading && !paymentConfig.cashfreeEnabled && (
              <div className="mt-4 rounded-lg border border-[#ead7c1] bg-[#fff9f2] p-4 text-sm text-body" role="status">
                <p>{paymentConfig.message || 'Online payment is currently unavailable.'}</p>
                <button type="button" onClick={() => { setPaymentConfigLoading(true); setPaymentConfigRevision((revision) => revision + 1); }} className="mt-2 font-semibold text-brand-red underline underline-offset-4">Check again</button>
              </div>
            )}
          </section>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-6" aria-label="Order summary">
          <section className="rounded-xl border border-product-border bg-[#f6f2ec] p-5 shadow-sm sm:p-7">
            <div className="flex items-center justify-between gap-3 border-b border-product-border pb-4">
              <h2 className="font-dm-text text-2xl">Order Summary</h2>
              <Link to="/?view=cart" className="text-sm font-medium text-maroon underline underline-offset-4">Edit Cart</Link>
            </div>
            {items.length ? (
              <ul className="divide-y divide-product-border">
                {items.map((item) => (
                  <li key={item.id} className="flex items-center gap-3 py-3.5">
                    <img src={item.image} alt="" width="58" height="66" className="h-16 w-14 shrink-0 object-contain" />
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold">{item.name}</p>
                      <p className="mt-1 text-xs text-body">{item.weight ? `${item.weight} · ` : ''}Qty: {cart[item.id]}</p>
                    </div>
                    <p className="shrink-0 text-sm font-semibold">{formatPrice(item.price == null ? null : item.price * cart[item.id])}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="py-5 text-sm text-body">Your cart is empty. <Link to="/shop" className="font-semibold text-maroon underline">Continue shopping</Link></p>
            )}

            {items.length > 0 && (
              <>
                <div className="flex gap-2 border-y border-product-border py-3">
                  <label className="sr-only" htmlFor="checkout-coupon">Coupon code</label>
                  <input id="checkout-coupon" value={couponCode} onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); if (couponCode.trim() && !couponBusy) submitCoupon(); } }} onChange={(event) => { setCouponCode(event.target.value); setCouponMessage(''); }} placeholder="Enter coupon code" maxLength={100} className="h-11 min-w-0 flex-1 rounded-lg border border-product-border bg-white px-3 text-sm" />
                  {appliedCoupon ? <button type="button" onClick={() => { removeCoupon(); setCouponMessage(''); }} className="rounded-lg border border-maroon px-4 text-sm font-semibold text-maroon">Remove</button> : <button type="button" onClick={submitCoupon} disabled={!couponCode.trim() || couponBusy} className="rounded-lg border border-maroon px-4 text-sm font-semibold text-maroon disabled:opacity-50">{couponBusy ? 'Applying…' : 'Apply'}</button>}
                </div>
                {(couponMessage || couponError) && <p role={couponError ? 'alert' : 'status'} className="mt-2 text-sm text-body">{couponError || couponMessage}</p>}
                {couponNeedsRefresh && <p role="alert" className="mt-2 text-sm text-brand-red">Your cart changed. Reapply the coupon or remove it to continue.</p>}
                <dl className="space-y-2.5 pt-4 text-sm">
                  <div className="flex justify-between gap-4"><dt className="text-body">Subtotal</dt><dd className="font-medium">{priced ? formatPrice(appliedCoupon?.subtotal ?? subtotal) : 'To be confirmed'}</dd></div>
                  {appliedCoupon && <div className="flex justify-between gap-4"><dt className="text-body">Discount</dt><dd className="font-medium">−{formatPrice(appliedCoupon.discount)}</dd></div>}
                  <div className="flex justify-between gap-4"><dt className="text-body">Shipping</dt><dd className="font-medium">{formatPrice(0)}</dd></div>
                </dl>
                <div className="mt-3 border-t border-product-border pt-4">
                  <p className="flex items-center justify-between gap-4 text-xl font-bold"><span>Total</span><span>{priced ? formatPrice(total) : 'To be confirmed'}</span></p>
                  <p className="mt-2 text-xs leading-relaxed text-body">Final payable amount is confirmed by the secure payment provider before payment.</p>
                </div>
                {error && <p role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
                <button type="submit" disabled={placing || !priced || couponBusy || couponNeedsRefresh || paymentConfigLoading || !paymentConfig.cashfreeEnabled} className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-maroon px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-deep-red disabled:cursor-not-allowed disabled:opacity-50">
                  <LockKeyhole size={16} />
                  {placing ? 'Preparing secure payment…' : paymentConfigLoading ? 'Checking payment…' : paymentConfig.cashfreeEnabled ? `Pay Securely – ${formatPrice(total)}` : 'Online payment unavailable'}
                </button>
                <p className="mt-3 text-center text-xs leading-relaxed text-body">By placing your order, you agree to ESSRA Foods’ <Link to="/terms-and-conditions" className="text-maroon underline underline-offset-2">Terms &amp; Conditions</Link> and <Link to="/privacy-policy" className="text-maroon underline underline-offset-2">Privacy Policy</Link>.</p>
              </>
            )}
          </section>

          <section className="rounded-xl border border-product-border bg-[#f2ece5] p-5 sm:p-6" aria-labelledby="delivery-info-heading">
            <div className="flex items-start gap-3">
              <Truck size={22} className="mt-0.5 shrink-0 text-maroon" aria-hidden="true" />
              <div>
                <h2 id="delivery-info-heading" className="font-dm-text text-xl">Delivery Information</h2>
                <p className="mt-2 text-sm font-semibold text-maroon">Delivery details are saved with your order.</p>
                <p className="mt-1 text-sm leading-relaxed text-body">We’ll use the selected address for fulfilment and share delivery updates with your account.</p>
              </div>
            </div>
          </section>
        </aside>
      </form>
    </div>
  );
}
