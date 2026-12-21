import { useState } from 'react';
import {
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
} from 'lucide-react';
import { useShop } from '@/hooks/ShopContext';
import { formatPrice } from '@/utils/catalog';
import './CartSidebar.css';

export default function CartSidebar({ onCheckout, onClose }) {
  const { products, cart, setQuantity, addToCart, appliedCoupon, selectedCouponCode, couponBusy, couponError, couponNeedsRefresh, applyCoupon, removeCoupon } = useShop();
  const [coupon, setCoupon] = useState(selectedCouponCode || '');
  const [couponMessage, setCouponMessage] = useState('');
  const items = products.filter((item) => cart[item.id]);
  const priced = items.every((item) => Number.isFinite(item.price));
  const subtotal =
    items.reduce(
      (sum, item) => sum + Math.round((item.price || 0) * 100) * cart[item.id],
      0,
    ) / 100;
  const recommendations = products
    .filter(
      (item) =>
        !cart[item.id] && item.inStock !== false && Number.isFinite(item.price),
    )
    .slice(0, 2);
  const money = (value) => (priced ? formatPrice(value) : 'To be confirmed');
  return (
    <>
      <div className="cart-sidebar-content">
        {!items.length ? (
          <div className="cart-sidebar-empty">
            <ShoppingBag size={38} strokeWidth={1.5} />
            <h3>Your cart is waiting.</h3>
            <p>Explore the pantry and add a favourite.</p>
            <button onClick={onClose} type="button">
              Continue shopping <ArrowRight size={18} />
            </button>
          </div>
        ) : (
          <>
            <section
              className="cart-delivery"
              aria-label="Delivery information"
            >
              <Truck size={25} aria-hidden="true" />
              <div>
                <p>Goodness, delivered to your door.</p>
                <span>Review your delivery details at checkout.</span>
              </div>
              <div className="cart-delivery-rule" aria-hidden="true" />
            </section>
            <ul className="cart-sidebar-items">
              {items.map((item) => (
                <li key={item.id}>
                  <img src={item.image} alt="" width="76" height="102" />
                  <div className="cart-sidebar-item-details">
                    <h3>{item.name}</h3>
                    <p>
                      {item.weight && `${item.weight} · `}
                      {formatPrice(item.price)}
                    </p>
                    <div
                      className="cart-sidebar-quantity"
                      role="group"
                      aria-label={`${item.name} quantity`}
                    >
                      <button
                        type="button"
                        aria-label={`Decrease ${item.name} quantity`}
                        onClick={() => setQuantity(item.id, cart[item.id] - 1)}
                      >
                        <Minus size={19} />
                      </button>
                      <span aria-live="polite">{cart[item.id]}</span>
                      <button
                        type="button"
                        disabled={cart[item.id] >= 99}
                        aria-label={`Increase ${item.name} quantity`}
                        onClick={() => setQuantity(item.id, cart[item.id] + 1)}
                      >
                        <Plus size={19} />
                      </button>
                    </div>
                  </div>
                  <div className="cart-sidebar-item-end">
                    <button
                      type="button"
                      className="cart-sidebar-remove"
                      aria-label={`Remove ${item.name} from cart`}
                      onClick={() => setQuantity(item.id, 0)}
                    >
                      <Trash2 size={22} />
                    </button>
                    <strong>
                      {formatPrice(
                        Number.isFinite(item.price)
                          ? (Math.round(item.price * 100) * cart[item.id]) / 100
                          : null,
                      )}
                    </strong>
                  </div>
                </li>
              ))}
            </ul>
            <form
              className="cart-sidebar-coupon"
              onSubmit={async (event) => {
                event.preventDefault();
                setCouponMessage('');
                try { if(!applyCoupon) throw new Error('Coupons are unavailable. Please try again later.'); const quote=await applyCoupon(coupon); setCouponMessage(`Coupon ${quote.couponCode} applied.`); } catch(error) { setCouponMessage(error.message); }
              }}
            >
              <label>
                <Tag size={23} aria-hidden="true" />
                <span className="sr-only">Coupon code</span>
                <input
                  value={coupon}
                  onChange={(event) => {
                    setCoupon(event.target.value);
                    setCouponMessage('');
                  }}
                  placeholder="Enter coupon code"
                  maxLength={100}
                />
              </label>
              <button type="submit" disabled={!coupon.trim() || couponBusy}>
                {couponBusy ? 'Applying...' : 'Apply'}
              </button>
            </form>
            {appliedCoupon && <p className="cart-sidebar-feedback">{appliedCoupon.couponCode}: save {formatPrice(appliedCoupon.discount)} <button type="button" onClick={() => { removeCoupon();setCouponMessage(''); }}>Remove coupon</button></p>}
            {couponNeedsRefresh && <p role="status" className="cart-sidebar-feedback">Your cart changed. Reapply the coupon or remove it to continue. <button type="button" onClick={removeCoupon}>Remove coupon</button></p>}
            {couponError && <p role="alert" className="cart-sidebar-feedback">{couponError}</p>}
            {couponMessage && couponMessage !== couponError && (
              <p className="cart-sidebar-feedback" role="status">
                {couponMessage}
              </p>
            )}
            {recommendations.length > 0 && (
              <section
                className="cart-sidebar-recommendations"
                aria-labelledby="cart-pantry-title"
              >
                <h3 id="cart-pantry-title">Complete Your Pantry</h3>
                <ul>
                  {recommendations.map((item) => (
                    <li key={item.id}>
                      <img src={item.image} alt="" width="64" height="90" />
                      <div>
                        <h4>{item.name}</h4>
                        <p>{formatPrice(item.price)}</p>
                        <button
                          type="button"
                          onClick={() => addToCart(item.id)}
                          aria-label={`Add ${item.name} to cart`}
                        >
                          <Plus size={16} /> Add
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </>
        )}
      </div>
      {items.length > 0 && (
        <footer className="cart-sidebar-summary">
          <dl>
            <div>
              <dt>Subtotal</dt>
              <dd>{money(appliedCoupon?.subtotal ?? subtotal)}</dd>
            </div>
            <div>
              <dt>Estimated shipping</dt>
              <dd>{formatPrice(0)}</dd>
            </div>
            {appliedCoupon && <div><dt>Coupon discount</dt><dd>-{formatPrice(appliedCoupon.discount)}</dd></div>}
            <div className="cart-sidebar-total">
              <dt>Estimated total</dt>
              <dd>{money(appliedCoupon?.total ?? subtotal)}</dd>
            </div>
          </dl>
          <button type="button" disabled={!priced || couponBusy || couponNeedsRefresh} onClick={onCheckout}>
            Proceed to Checkout <ArrowRight size={22} />
          </button>
        </footer>
      )}
    </>
  );
}
