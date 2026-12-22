import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { CheckCircle2, LogIn, X } from 'lucide-react';
import useProductCatalog from '@/hooks/useProductCatalog';
import { ShopContext } from '@/hooks/ShopContext';
import { useAuth } from '@/hooks/AuthContext';
import { accountClient } from '@/lib/http/accountClient';
import { readStore, STORE_KEY } from '@/utils/storage';
const emptyStore = { cart: {}, wishlist: [] };

export default function ShopProvider({ children, catalogApi }) {
  const { pathname } = useLocation();
  const catalogEnabled = !/^\/admin(?:\/|$)/.test(pathname);
  const {
    products,
    loading: catalogLoading,
    error: catalogError,
    reload: reloadCatalog,
  } = useProductCatalog(catalogApi, { enabled: catalogEnabled });
  const auth = useAuth();
  const navigate = useNavigate();
  const cartRequest = useRef(false);
  const [store, setStore] = useState(() => ({ ...emptyStore, ownerId: null }));
  const [notice, setNotice] = useState(null);
  const storeRef = useRef(store);
  const [storageError, setStorageError] = useState(false);

  const [couponState, setCouponState] = useState(null);
  const [couponBusy, setCouponBusy] = useState(false);
  const [couponError, setCouponError] = useState('');
  const couponRequest = useRef(0);

  const commitStore = useCallback((next) => {
    if (typeof next === 'function') next = next(storeRef.current);
    if(next.ownerId !== storeRef.current.ownerId || Object.keys(next.cart || {}).length === 0) { couponRequest.current++;setCouponState(null);setCouponBusy(false);setCouponError(''); }
    storeRef.current = next;
    setStore(next);
    try {
      if (next.ownerId) localStorage.setItem(STORE_KEY, JSON.stringify(next));
      else localStorage.removeItem(STORE_KEY);
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }, []);

  useEffect(() => {
    if (auth.checking) return;
    const ownerId = auth.user?.id || null;
    if (!ownerId) {
      commitStore({ ...emptyStore, ownerId: null });
      return;
    }
    if (!catalogEnabled || catalogLoading || catalogError) return;
    commitStore({
      ...readStore(
        products.map((product) => product.id),
        ownerId,
      ),
      ownerId,
    });
  }, [
    auth.checking,
    auth.user?.id,
    commitStore,
    products,
    catalogLoading,
    catalogError,
    catalogEnabled,
  ]);

  const visibleStore =
    !auth.checking && auth.user?.id && store.ownerId === auth.user.id
      ? store
      : emptyStore;

  const couponKey = JSON.stringify([auth.user?.id || null, Object.entries(visibleStore.cart).sort(([a],[b])=>a.localeCompare(b)).map(([id,quantity])=>[id,quantity,products.find(product=>product.id===id)?.price])]);
  const currentCouponKey = useRef(couponKey);
  useLayoutEffect(() => { currentCouponKey.current = couponKey; }, [couponKey]);
  const selectedCouponCode = couponState?.ownerId === auth.user?.id ? couponState?.quote.couponCode || '' : '';
  const appliedCoupon = couponState?.key === couponKey ? couponState.quote : null;
  const couponNeedsRefresh = Boolean(couponState && couponState.ownerId === auth.user?.id && couponState.key !== couponKey);
  function removeCoupon() { couponRequest.current++; setCouponState(null); setCouponError(''); setCouponBusy(false); }
  async function applyCoupon(code) {
    if (!await canChangeCart()) throw new Error('Please log in before applying a coupon.');
    const request = ++couponRequest.current;
    const key = couponKey;
    setCouponBusy(true); setCouponError('');
    try {
      const quote = await accountClient.quoteOrder({couponCode:code.trim(),items:Object.entries(visibleStore.cart).map(([productId,quantity])=>({productId,quantity}))});
      if (request !== couponRequest.current || currentCouponKey.current !== key) throw new Error('Your cart changed. Apply the coupon again.');
      if (!Number.isFinite(quote.subtotal) || !Number.isFinite(quote.discount) || !Number.isFinite(quote.total) || quote.discount < 0 || quote.total < 0 || Math.round(quote.total*100)+Math.round(quote.discount*100)!==Math.round(quote.subtotal*100) || quote.currency !== 'INR') throw new Error('The coupon total could not be confirmed.');
      const cartCents = Object.entries(visibleStore.cart).reduce((sum,[id,quantity])=>sum+Math.round(Number(products.find(product=>product.id===id)?.price)*100)*quantity,0);
      if(Math.round(quote.subtotal*100)!==cartCents) { reloadCatalog();throw new Error('Product prices changed. Review the updated cart and apply the coupon again.'); }
      setCouponState({key,ownerId:auth.user.id,quote});
      return quote;
    } catch(error) {
      if (request === couponRequest.current) { setCouponState(null); setCouponError(error.message); }
      throw error;
    } finally { if(request === couponRequest.current) setCouponBusy(false); }
  }
  async function canChangeCart() {
    if (auth.checking || auth.busy) {
      setNotice({
        message: 'Please wait while we check your account.',
        kind: 'waiting',
      });
      return false;
    }
    if (!auth.user) {
      setNotice(null);
      navigate('/login');
      return false;
    }
    try {
      const user = await auth.refreshUser();
      return user?.id === auth.user.id;
    } catch (error) {
      if (error.status === 401) {
        setNotice(null);
        navigate('/login');
      } else
        setNotice({
          message: 'We could not verify your session. Please try again.',
          kind: 'waiting',
        });
      return false;
    }
  }
  async function addToCart(id, quantity = 1) {
    const product = products.find((p) => p.id === id);
    if (
      !product ||
      cartRequest.current ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > 99
    )
      return false;
    cartRequest.current = true;
    try {
      if (!(await canChangeCart())) return false;
      if (!product.inStock) {
        setNotice({ message: 'This product is out of stock.' });
        return false;
      }
      if ((storeRef.current.cart[id] || 0) + quantity > 99) {
        setNotice({
          message: `You already have the maximum quantity of ${product.name}.`,
        });
        return false;
      }
      commitStore((current) => ({
        ...current,
        cart: { ...current.cart, [id]: (current.cart[id] || 0) + quantity },
      }));
      setNotice({ message: `${product.name} added to your cart.` });
      return true;
    } finally {
      cartRequest.current = false;
    }
  }
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 5000);
    return () => clearTimeout(timer);
  }, [notice]);
  async function setQuantity(id, quantity) {
    if (
      !products.some((product) => product.id === id) ||
      !Number.isInteger(quantity)
    )
      return;
    if (quantity > (storeRef.current.cart[id] || 0)) {
      if (cartRequest.current) return;
      cartRequest.current = true;
      try {
        if (!(await canChangeCart())) return;
      } finally {
        cartRequest.current = false;
      }
    }
    const cart = { ...storeRef.current.cart };
    if (quantity <= 0) delete cart[id];
    else cart[id] = Math.min(quantity, 99);
    commitStore({ ...storeRef.current, cart });
  }
  async function toggleWishlist(id) {
    if (!products.some((product) => product.id === id) || cartRequest.current)
      return;
    cartRequest.current = true;
    try {
      if (!(await canChangeCart())) return;
      commitStore((current) => ({
        ...current,
        wishlist: current.wishlist.includes(id)
          ? current.wishlist.filter((item) => item !== id)
          : [...current.wishlist, id],
      }));
    } finally {
      cartRequest.current = false;
    }
  }
  const clearCart = useCallback((ownerId) =>
    commitStore((current) =>
      current.ownerId === ownerId ? { ...current, cart: {} } : current,
    ), [commitStore]);
  return (
    <ShopContext.Provider
      value={{
        products,
        catalogLoading,
        catalogError,
        reloadCatalog,
        appliedCoupon, selectedCouponCode, couponBusy, couponError, couponNeedsRefresh, applyCoupon, removeCoupon,
        ...visibleStore,
        addToCart,
        setQuantity,
        clearCart,
        toggleWishlist,
        storageError,
        cartNotice: notice?.message || '',
        cartCount: Object.values(visibleStore.cart).reduce(
          (sum, quantity) => sum + quantity,
          0,
        ),
      }}
    >
      {children}
      {notice && (
        <div
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className="fixed right-4 bottom-5 left-4 z-[100] flex items-start gap-3 rounded-xl border border-product-border bg-paper p-4 font-sans text-sm text-product-name shadow-xl sm:left-auto sm:w-[380px]"
        >
          {notice.kind ? (
            <LogIn
              className="mt-0.5 flex-none text-brand-red"
              size={21}
              aria-hidden="true"
            />
          ) : (
            <CheckCircle2
              className="mt-0.5 flex-none text-[#173828]"
              size={21}
              aria-hidden="true"
            />
          )}
          <div className="flex-1">
            <p>{notice.message}</p>
            {notice.kind !== 'waiting' && (
              <Link
                to="/?view=cart"
                className="mt-1 inline-block font-semibold text-brand-red underline underline-offset-4"
                onClick={() => setNotice(null)}
              >
                View cart
              </Link>
            )}
          </div>
          <button
            type="button"
            aria-label="Dismiss cart notification"
            className="rounded p-1 text-body"
            onClick={() => setNotice(null)}
          >
            <X size={17} />
          </button>
        </div>
      )}
    </ShopContext.Provider>
  );
}
