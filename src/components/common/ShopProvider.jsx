import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, LogIn, X } from 'lucide-react';
import { products } from '@/data/products.data';
import { ShopContext } from '@/hooks/ShopContext';
import { useAuth } from '@/hooks/AuthContext';
import { readStore, STORE_KEY } from '@/utils/storage';

export default function ShopProvider({ children }) {
  const auth = useAuth();
  const cartRequest = useRef(false);
  const [store, setStore] = useState(() =>
    readStore(products.map((p) => p.id)),
  );
  const [notice, setNotice] = useState(null);
  const storeRef = useRef(store);
  const [storageError, setStorageError] = useState(false);

  function commitStore(next) {
    if (typeof next === 'function') next = next(storeRef.current);
    storeRef.current = next;
    setStore(next);
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(next));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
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
      setNotice({
        message: 'Please log in to add products to your cart.',
        kind: 'login',
      });
      return false;
    }
    try {
      const user = await auth.refreshUser();
      return user?.id === auth.user.id;
    } catch (error) {
      setNotice(
        error.status === 401
          ? {
              message:
                'Your session has expired. Please log in to add products.',
              kind: 'login',
            }
          : {
              message: 'We could not verify your session. Please try again.',
              kind: 'waiting',
            },
      );
      return false;
    }
  }
  async function addToCart(id) {
    const product = products.find((p) => p.id === id);
    if (!product || cartRequest.current) return;
    cartRequest.current = true;
    try {
      if (!(await canChangeCart())) return;
      if ((storeRef.current.cart[id] || 0) >= 99) {
        setNotice({
          message: `You already have the maximum quantity of ${product.name}.`,
        });
        return;
      }
      commitStore((current) => ({
        ...current,
        cart: { ...current.cart, [id]: (current.cart[id] || 0) + 1 },
      }));
      setNotice({ message: `${product.name} added to your cart.` });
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
  function toggleWishlist(id) {
    if (!products.some((product) => product.id === id)) return;
    commitStore((current) => ({
      ...current,
      wishlist: current.wishlist.includes(id)
        ? current.wishlist.filter((item) => item !== id)
        : [...current.wishlist, id],
    }));
  }
  return (
    <ShopContext.Provider
      value={{
        ...store,
        addToCart,
        setQuantity,
        toggleWishlist,
        storageError,
        cartNotice: notice?.message || '',
        cartCount: Object.values(store.cart).reduce(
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
                to={notice.kind === 'login' ? '/login' : '/?view=cart'}
                className="mt-1 inline-block font-semibold text-brand-red underline underline-offset-4"
                onClick={() => setNotice(null)}
              >
                {notice.kind === 'login' ? 'Log in' : 'View cart'}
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
