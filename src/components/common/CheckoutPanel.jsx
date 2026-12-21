import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, LockKeyhole } from 'lucide-react';
import { useAuth } from '@/hooks/AuthContext';
import { useShop } from '@/hooks/ShopContext';
import { formatPrice } from '@/utils/catalog';
import { accountClient } from '@/lib/http/accountClient';
import { useNavigate } from 'react-router-dom';

const fields = [
  { name: 'name', label: 'Full name', autoComplete: 'shipping name' },
  {
    name: 'email',
    label: 'Email address',
    type: 'email',
    autoComplete: 'email',
  },
  { name: 'phone', label: 'Phone number', type: 'tel', autoComplete: 'tel' },
  {
    name: 'address',
    label: 'Street address',
    autoComplete: 'shipping street-address',
    wide: true,
  },
  { name: 'city', label: 'City', autoComplete: 'shipping address-level2' },
  {
    name: 'region',
    label: 'State / region',
    autoComplete: 'shipping address-level1',
  },
  {
    name: 'postalCode',
    label: 'Postal code',
    autoComplete: 'shipping postal-code',
  },
  { name: 'country', label: 'Country', autoComplete: 'shipping country-name' },
];

export default function CheckoutPanel({ onBack }) {
  const { user } = useAuth();
  return <CheckoutContent key={user?.id || 'guest'} onBack={onBack} />;
}
function CheckoutContent({ onBack }) {
  const { user } = useAuth();
  const { cart: liveCart, clearCart, products, reloadCatalog, appliedCoupon, couponBusy, couponNeedsRefresh, removeCoupon } = useShop();
  const navigate = useNavigate();
  const [requestId] = useState(() => crypto.randomUUID());
  const [placing, setPlacing] = useState(false);
  const [placed, setPlaced] = useState(null);
  const [paymentConfig, setPaymentConfig] = useState({ cashfreeEnabled: false, sandboxCheckoutEnabled: false });
  const [paymentMethod, setPaymentMethod] = useState('cash_on_delivery');
  const cart = placed?.cart || liveCart;
  const [error, setError] = useState('');
  const [details, setDetails] = useState(() => ({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
  }));
  const deliveryEdited = useRef(false);
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [addressError, setAddressError] = useState('');
  const [selectedAddress, setSelectedAddress] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    accountClient.paymentConfig(controller.signal).then(setPaymentConfig).catch(() => setPaymentConfig({ cashfreeEnabled: false, sandboxCheckoutEnabled: false }));
    return () => controller.abort();
  }, []);
  useEffect(() => {
    if (!user?.id) return;
    const controller = new AbortController();
    accountClient
      .profile(controller.signal)
      .then((data) => {
        if (controller.signal.aborted || data.user.id !== user.id) return;
        setSavedAddresses(
          data.addresses.filter((a) => a.addressType === 'Shipping'),
        );
        const address = data.addresses.find(
          (a) => a.addressType === 'Shipping' && a.isDefault,
        );
        if (address && !deliveryEdited.current) {
          setSelectedAddress(address.id);
          setDetails((current) => ({
            ...current,
            name: address.recipient,
            phone: address.phone,
            address: [address.line1, address.line2, address.landmark]
              .filter(Boolean)
              .join(', '),
            city: address.city,
            region: address.region,
            postalCode: address.postalCode,
            country: address.country,
          }));
        }
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setAddressError(
            'Saved addresses could not be loaded. You can enter a delivery address below.',
          );
      });
    return () => controller.abort();
  }, [user?.id]);
  function selectAddress(id) {
    deliveryEdited.current = true;
    setSelectedAddress(id);
    const address = savedAddresses.find((a) => a.id === id);
    if (address)
      setDetails((current) => ({
        ...current,
        name: address.recipient,
        phone: address.phone,
        address: [address.line1, address.line2, address.landmark]
          .filter(Boolean)
          .join(', '),
        city: address.city,
        region: address.region,
        postalCode: address.postalCode,
        country: address.country,
      }));
    else
      setDetails({
        name: user?.name || '',
        email: user?.email || '',
        phone: user?.phone || '',
      });
  }
  const [reviewing, setReviewing] = useState(false);
  const items = products.filter((product) => cart[product.id]);
  const priced = items.every(
    (item) => typeof item.price === 'number' && Number.isFinite(item.price),
  );
  const subtotal = items.reduce(
    (sum, item) => sum + (item.price || 0) * cart[item.id],
    0,
  );
  async function placeOrder() {
    if (placing || placed || couponBusy || couponNeedsRefresh) return;
    setPlacing(true);
    setError('');
    try {
      const checkout = {
        requestId,
        expectedTotal: appliedCoupon?.total ?? subtotal,
        ...(appliedCoupon ? {couponCode:appliedCoupon.couponCode} : {}),
        delivery: details,
        items: items.map((item) => ({
          productId: item.id,
          quantity: cart[item.id],
        })),
      };
      if (paymentMethod === 'cashfree' && paymentConfig.sandboxCheckoutEnabled && !paymentConfig.cashfreeEnabled) {
        const attempt = await accountClient.createSandboxCheckout(checkout);
        if (!attempt.paymentSessionId) throw new Error('The test payment session could not be started. Please check its status before retrying.');
        let sdk = window.Cashfree;
        if (!sdk) {
          await new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = 'https://sdk.cashfree.com/js/v3/cashfree.js';
            script.async = true;
            script.dataset.essraCashfreeSdk = 'true';
            script.onload = resolve;
            script.onerror = () => reject(new Error('Secure checkout could not be loaded. Please try again.'));
            document.head.appendChild(script);
          });
          sdk = window.Cashfree;
        }
        if (!sdk) throw new Error('Secure checkout is unavailable. Please try again.');
        await sdk({ mode: 'sandbox' }).checkout({ paymentSessionId: attempt.paymentSessionId, redirectTarget: '_self' });
        setPlaced({ number: 'Test payment', cart: { ...cart }, awaitingPayment: true, testMode: true });
        return;
      }
      const order = await accountClient.placeOrder({ ...checkout, paymentMethod });
      if (paymentMethod === 'cashfree') {
        const attempt = await accountClient.createCashfreeOrder(order.id);
        if (!attempt.paymentSessionId) throw new Error('The secure payment session could not be started. Please check order status before retrying.');
        let sdk = window.Cashfree;
        if (!sdk) {
          await new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = 'https://sdk.cashfree.com/js/v3/cashfree.js';
            script.async = true;
            script.onload = resolve;
            script.onerror = () => reject(new Error('Secure checkout could not be loaded. Please try again.'));
            document.head.appendChild(script);
          });
          sdk = window.Cashfree;
        }
        if (!sdk) throw new Error('Secure checkout is unavailable. Please try again.');
        const cashfree = sdk({ mode: attempt.environment });
        await cashfree.checkout({ paymentSessionId: attempt.paymentSessionId, redirectTarget: '_self' });
        setPlaced({ ...order, cart: { ...cart }, awaitingPayment: true });
      } else {
        setPlaced({ ...order, cart: { ...cart } });
        clearCart(user?.id);
      }
    } catch (error) {
      if (['PRICE_CHANGED', 'PRODUCT_UNAVAILABLE'].includes(error.code))
        reloadCatalog();
      if (error.status === 401)
        navigate('/login?redirect=' + encodeURIComponent('/?view=checkout'));
      else setError(error.message);
    } finally {
      setPlacing(false);
    }
  }
  if (!user)
    return (
      <div className="py-8 text-center">
        <p>Log in to continue checkout.</p>
        <button
          type="button"
          onClick={() =>
            navigate('/login?redirect=' + encodeURIComponent('/?view=checkout'))
          }
          className="mt-4 rounded-lg bg-deep-red px-5 py-3 text-white"
        >
          Log in to checkout
        </button>
      </div>
    );
  if (!items.length)
    return (
      <div className="py-8 text-center">
        <p className="font-dm-text text-2xl text-ink">Your cart is empty.</p>
        <button
          type="button"
          onClick={onBack}
          className="mt-4 font-semibold text-brand-red"
        >
          Back to cart
        </button>
      </div>
    );

  return (
    <div className="font-manrope">
      <button
        type="button"
        onClick={onBack}
        className="mb-6 inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-brand-red"
      >
        <ArrowLeft size={16} /> Back to cart
      </button>
      <div className="grid gap-7 lg:grid-cols-[1.15fr_1fr]">
        <div>
          <h3 className="font-dm-text text-2xl text-ink">
            {reviewing ? 'Review delivery details' : 'Delivery details'}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-body">
            {reviewing
              ? 'Check your details before continuing.'
              : 'Enter your contact information and delivery address.'}
          </p>
          {reviewing ? (
            <div className="mt-6 rounded-xl border border-product-border bg-cream p-5">
              <dl className="grid gap-4 text-sm">
                {fields.map((field) => (
                  <div key={field.name}>
                    <dt className="text-xs text-body">{field.label}</dt>
                    <dd className="mt-1 break-words font-medium text-ink">
                      {details[field.name]}
                    </dd>
                  </div>
                ))}
              </dl>
              <button
                type="button"
                disabled={Boolean(placed) || placing}
                onClick={() => setReviewing(false)}
                className="mt-5 font-semibold text-brand-red underline underline-offset-4"
              >
                Edit details
              </button>
            </div>
          ) : (
            <form
              className="mt-6 grid gap-4 sm:grid-cols-2"
              onSubmit={(event) => {
                event.preventDefault();
                setReviewing(true);
              }}
            >
              <label className="grid gap-2 text-sm sm:col-span-2">
                Saved shipping address
                <select
                  aria-label="Saved shipping address"
                  value={selectedAddress}
                  onChange={(e) => selectAddress(e.target.value)}
                  className="h-12 rounded-lg border border-product-border px-3"
                >
                  <option value="">Enter a new delivery address</option>
                  {savedAddresses.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.label} ? {a.line1}
                    </option>
                  ))}
                </select>
              </label>
              {addressError && (
                <p role="status" className="text-sm sm:col-span-2">
                  {addressError}
                </p>
              )}
              {fields.map((field) => (
                <label
                  key={field.name}
                  className={`grid gap-2 text-sm font-medium text-ink ${field.wide ? 'sm:col-span-2' : ''}`}
                >
                  {field.label}
                  <input
                    name={field.name}
                    type={field.type || 'text'}
                    autoComplete={field.autoComplete}
                    required={field.name !== 'postalCode'}
                    maxLength={field.name === 'address' ? 250 : 100}
                    value={details[field.name] || ''}
                    onChange={(event) => {
                      deliveryEdited.current = true;
                      setDetails((current) => ({
                        ...current,
                        [field.name]: event.target.value,
                      }));
                    }}
                    className="h-12 min-w-0 rounded-lg border border-product-border bg-cream px-3 text-base font-normal text-ink focus-visible:outline-2 focus-visible:outline-brand-red"
                  />
                </label>
              ))}
              <fieldset className="grid gap-3 rounded-xl border border-product-border p-4 sm:col-span-2">
                <legend className="px-1 text-sm font-semibold text-ink">Payment method</legend>
                <label className="flex items-start gap-3 text-sm"><input type="radio" name="paymentMethod" value="cash_on_delivery" checked={paymentMethod === 'cash_on_delivery'} onChange={() => setPaymentMethod('cash_on_delivery')} /> <span><strong>Cash on delivery</strong><span className="block text-body">Pay when your order arrives.</span></span></label>
                {(paymentConfig.cashfreeEnabled || paymentConfig.sandboxCheckoutEnabled) && <label className="flex items-start gap-3 text-sm"><input type="radio" name="paymentMethod" value="cashfree" checked={paymentMethod === 'cashfree'} onChange={() => setPaymentMethod('cashfree')} /> <span><strong>{paymentConfig.cashfreeEnabled ? 'Pay online' : 'Pay online · test'}</strong><span className="block text-body">Secure checkout with Cashfree. Your payment details stay with the payment provider.</span>{paymentConfig.sandboxCheckoutEnabled && !paymentConfig.cashfreeEnabled && <span className="mt-2 block rounded-lg border border-amber-300 bg-amber-50 p-3 text-amber-950"><strong>Test payment only.</strong> No real payment is collected, no customer order is created, and this test does not trigger shipping or change inventory. Your cart stays available after the test.</span>}</span></label>}
              </fieldset>
              <button
                type="submit"
                className="mt-2 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-action-red px-6 py-3 text-sm font-semibold text-white hover:bg-deep-red sm:col-span-2"
              >
                Review details <ArrowRight size={17} />
              </button>
            </form>
          )}
        </div>
        <aside
          className="self-start rounded-xl border border-product-border bg-section-warm p-5 sm:p-6"
          aria-label="Order summary"
        >
          <h3 className="font-dm-text text-2xl text-ink">Order summary</h3>
          <ul className="mt-5 divide-y divide-product-border">
            {items.map((item) => (
              <li
                key={item.id}
                className="flex items-center gap-3 py-4 first:pt-0"
              >
                <img
                  src={item.image}
                  alt=""
                  width="56"
                  height="64"
                  className="h-16 w-14 flex-none object-contain"
                />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-product-name">{item.name}</p>
                  <p className="mt-1 text-xs text-body">
                    Quantity: {cart[item.id]}
                  </p>
                </div>
                <p className="font-price text-sm font-semibold text-ink">
                  {formatPrice(
                    item.price == null ? null : item.price * cart[item.id],
                  )}
                </p>
              </li>
            ))}
          </ul>
          <div className="mt-3 border-t border-signature-divider pt-4 text-sm">
            <p className="flex justify-between gap-4 font-semibold text-ink">
              <span>Subtotal</span>
              <span className="font-price">
                {priced ? formatPrice(placed?.subtotal ?? appliedCoupon?.subtotal ?? subtotal) : 'To be confirmed'}
              </span>
            </p>
            {(placed?.discount || appliedCoupon?.discount) > 0 && <>
              <p className="mt-3 flex justify-between gap-4"><span>Coupon discount ({placed?.couponCode || appliedCoupon?.couponCode})</span><span>-{formatPrice(placed?.discount ?? appliedCoupon?.discount)}</span></p>
              <p className="mt-3 flex justify-between gap-4 font-semibold"><span>Order total</span><span>{formatPrice(placed?.total ?? appliedCoupon?.total)}</span></p>
            </>}
            {couponNeedsRefresh && <p role="alert" className="mt-3">Your cart changed. Return to your cart to reapply the coupon, or <button type="button" className="underline" onClick={removeCoupon}>remove coupon</button>.</p>}
            <p className="mt-3 leading-relaxed text-body">
              The displayed total is the amount payable on delivery.
            </p>
          </div>
          <div
            className="mt-5 rounded-lg border border-product-border bg-paper p-4 text-sm leading-relaxed text-body"
            role="status"
          >
            {placed
              ? placed.testMode ? 'Test checkout opened. This test does not create a customer order or clear your cart.' : placed.awaitingPayment ? `Order ${placed.number} created. Payment is being confirmed. You can check its status in your orders.` : `Order ${placed.number} placed. Payment is due on delivery. View it in your orders.`
              : paymentMethod === 'cashfree' && paymentConfig.sandboxCheckoutEnabled && !paymentConfig.cashfreeEnabled ? 'Test mode only: no live payment, order fulfilment or inventory update.' : paymentMethod === 'cashfree' ? 'Payment method: secure online checkout. Your order is confirmed only after payment verification.' : 'Payment method: Cash on delivery. Pay the displayed order total when your order arrives.'}
          </div>
          {error && (
            <p role="alert" className="mt-3 text-sm text-brand-red">
              {error}
            </p>
          )}
          {reviewing && (
            <button
              type="button"
              disabled={placing || Boolean(placed) || !priced || couponBusy || couponNeedsRefresh}
              onClick={placeOrder}
              className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-action-red px-6 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              <LockKeyhole size={16} />{' '}
              {placing
                ? 'Placing order…'
                : placed
                  ? 'Order placed'
                  : paymentMethod === 'cashfree' && paymentConfig.sandboxCheckoutEnabled && !paymentConfig.cashfreeEnabled ? 'Continue to test payment' : paymentMethod === 'cashfree' ? 'Continue to secure payment' : 'Place cash on delivery order'}
            </button>
          )}
        </aside>
      </div>
    </div>
  );
}
