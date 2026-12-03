import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, X } from 'lucide-react';
import { products } from '@/data/products.data';
import { ShopContext } from '@/hooks/ShopContext';
import { readStore, STORE_KEY } from '@/utils/storage';

export default function ShopProvider({ children }) {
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

  function addToCart(id) {
    const product = products.find((p) => p.id === id);
    if (!product) return;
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
  }
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 5000);
    return () => clearTimeout(timer);
  }, [notice]);
  function setQuantity(id, quantity) {
    if (
      !products.some((product) => product.id === id) ||
      !Number.isInteger(quantity)
    )
      return;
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
          <CheckCircle2
            className="mt-0.5 flex-none text-[#173828]"
            size={21}
            aria-hidden="true"
          />
          <div className="flex-1">
            <p>{notice.message}</p>
            <Link
              to="/?view=cart"
              className="mt-1 inline-block font-semibold text-brand-red underline underline-offset-4"
              onClick={() => setNotice(null)}
            >
              View cart
            </Link>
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
