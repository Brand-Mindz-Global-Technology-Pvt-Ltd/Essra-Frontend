import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Heart, ShoppingCart } from 'lucide-react';
import { useShop } from '@/hooks/ShopContext';
import CatalogState from '@/components/common/CatalogState';
import { formatPrice, pricePerKg } from '@/utils/catalog';

function RecommendationCard({ product, wishlist, toggleWishlist, addToCart }) {
  const wished = wishlist.includes(product.id);
  const unitPrice = pricePerKg(product);
  return (
    <article className="flex w-[220px] shrink-0 snap-start flex-col overflow-hidden rounded-[8px] border border-[#e8e1d8] bg-white transition-colors hover:border-[#b99c8c] sm:w-[260px]">
      <div className="relative bg-white">
        <Link
          to={`/products/${product.slug}`}
          aria-label={`View ${product.name}`}
          className="grid h-[252px] place-items-center px-9 pt-2.5 pb-2 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#74252a]"
        >
          <img
            src={product.image}
            alt={product.imageAlt || product.name}
            width="160"
            height="190"
            loading="lazy"
            decoding="async"
            className="h-full max-h-[230px] w-full object-contain"
          />
        </Link>
        <button
          type="button"
          aria-label={`${wished ? 'Remove' : 'Save'} ${product.name} ${wished ? 'from' : 'to'} wishlist`}
          aria-pressed={wished}
          onClick={() => toggleWishlist(product.id)}
          className="absolute top-1.5 right-1.5 grid size-8 place-items-center rounded-full text-[#686761] hover:text-[#bf0013] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#74252a]"
        >
          <Heart
            size={15}
            strokeWidth={1.6}
            fill={wished ? '#74252a' : 'none'}
            className={wished ? 'text-[#74252a]' : ''}
            aria-hidden="true"
          />
        </button>
        {product.inStock === false && (
          <span className="absolute top-2 left-2 rounded bg-white/95 px-1.5 py-1 font-dm-sans text-[8px] text-stone-500">
            OUT OF STOCK
          </span>
        )}
      </div>
      <div className="flex min-h-[108px] flex-1 flex-col bg-[radial-gradient(ellipse_at_50%_0%,rgba(253,247,236,0.13)_0%,rgba(198,161,91,0)_70%),linear-gradient(rgba(255,252,249,0.2),rgba(255,252,249,0.2))] px-3 pt-1.5 pb-3">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="min-w-0 font-dm-text text-[19px] leading-6 font-normal text-[#282722]">
            <Link
              to={`/products/${product.slug}`}
              className="hover:text-[#bf0013] focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              {product.name}
            </Link>
          </h3>
          {product.weight && (
            <span className="shrink-0 font-dm-sans text-[10px] text-[#76726b]">
              {product.weight}
            </span>
          )}
        </div>
        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <div className="font-manrope">
            <p className="text-[16px] leading-6 font-semibold text-[#252522]">
              {formatPrice(product.price)}
            </p>
            {unitPrice != null && (
              <p className="mt-0.5 text-[11px] leading-4 text-[#77716b]">
                {formatPrice(unitPrice)} / 1kg
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => addToCart(product.id)}
            disabled={product.inStock === false}
            aria-label={
              product.inStock === false
                ? `${product.name} is out of stock`
                : `Add ${product.name} to cart`
            }
            className="grid size-10 shrink-0 place-items-center rounded-[7px] bg-[#ffeded] text-[#e60019] transition-colors hover:bg-[#74252a] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#74252a] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ShoppingCart size={22} strokeWidth={1.6} aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}

export default function RelatedProductsSection({ product }) {
  const {
    products: catalog,
    catalogLoading,
    catalogError,
    reloadCatalog,
    wishlist = [],
    addToCart,
    toggleWishlist,
  } = useShop();
  const products = useMemo(() => {
    const seen = new Set();
    const related = (catalog || []).filter((item) => {
      if (
        !item.id ||
        !item.slug ||
        item.id === product.id ||
        item.status === 'Inactive' ||
        seen.has(item.id)
      )
        return false;
      seen.add(item.id);
      return true;
    });
    const sameCategory = (item) =>
      Boolean(
        (product.categoryId && item.categoryId === product.categoryId) ||
        (product.category && item.category === product.category),
      );
    return related
      .sort(
        (a, b) =>
          Number(sameCategory(b)) - Number(sameCategory(a)) ||
          Number(b.inStock !== false) - Number(a.inStock !== false),
      )
      .slice(0, 8);
  }, [catalog, product.id, product.categoryId, product.category]);
  const track = useRef(null);
  const [edges, setEdges] = useState({ previous: false, next: false });
  function updateEdges() {
    const node = track.current;
    if (!node) return;
    const next = {
      previous: node.scrollLeft > 1,
      next: node.scrollLeft + node.clientWidth < node.scrollWidth - 1,
    };
    setEdges((current) =>
      current.previous === next.previous && current.next === next.next
        ? current
        : next,
    );
  }
  useEffect(() => {
    updateEdges();
    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(updateEdges)
        : null;
    if (track.current) observer?.observe(track.current);
    window.addEventListener('resize', updateEdges);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', updateEdges);
    };
  }, [products, catalogLoading, catalogError]);
  function move(direction) {
    const node = track.current,
      card = node?.firstElementChild;
    if (!card) return;
    node.scrollBy({
      left: direction * (card.getBoundingClientRect().width + 20),
      behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
        ? 'auto'
        : 'smooth',
    });
  }
  if (!catalogLoading && !catalogError && !products.length) return null;
  const arrowClass =
    'grid size-[30px] place-items-center rounded-full border border-[#e4d6c5] text-[#302924] hover:bg-[#f4ece5] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#74252a] disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent';
  return (
    <section
      aria-labelledby="related-products-heading"
      className="mx-auto mt-8 w-[calc(100%_-_3rem)] max-w-[1320px] pb-10 sm:pb-12"
    >
      <div className="relative mb-6 flex min-h-9 items-center justify-center gap-3 pr-20 sm:pr-0">
        <h2
          id="related-products-heading"
          className="text-center font-dm-text text-[27px] leading-[1.2] font-normal text-[#252522] sm:text-[32px]"
        >
          You May Also <em className="font-normal text-[#f01823]">Like</em>
        </h2>
        <div className="absolute right-0 flex gap-3">
          <button
            type="button"
            aria-label="Previous recommended products"
            aria-controls="related-products-track"
            disabled={!edges.previous}
            onClick={() => move(-1)}
            className={arrowClass}
          >
            <ChevronLeft size={14} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Next recommended products"
            aria-controls="related-products-track"
            disabled={!edges.next}
            onClick={() => move(1)}
            className={arrowClass}
          >
            <ChevronRight size={14} aria-hidden="true" />
          </button>
        </div>
      </div>
      <CatalogState
        loading={catalogLoading}
        error={catalogError}
        reload={reloadCatalog}
      />
      {!catalogLoading && !catalogError && (
        <div
          id="related-products-track"
          ref={track}
          role="region"
          aria-label="Recommended products"
          aria-roledescription="carousel"
          tabIndex={0}
          onScroll={updateEdges}
          className="flex snap-x snap-mandatory gap-5 overflow-x-auto pb-1 [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#74252a] [&::-webkit-scrollbar]:hidden"
        >
          {products.map((item) => (
            <RecommendationCard
              key={item.id}
              product={item}
              wishlist={wishlist}
              toggleWishlist={toggleWishlist}
              addToCart={addToCart}
            />
          ))}
        </div>
      )}
    </section>
  );
}
