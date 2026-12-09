import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Check,
  Heart,
  ShoppingCart,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import CatalogState from '@/components/common/CatalogState';
import { useShop } from '@/hooks/ShopContext';
import { formatPrice, pricePerKg } from '@/utils/catalog';
import ShopOfferBanner from './ShopOfferBanner';

const baseCategories = [
  'All Products',
  'Combo Offers',
  'Dosa',
  'Chutney’s',
  'One Pot Recipes',
  'Bhaji & Bonda Mix',
  'Samba Rava',
  'Flour Varieties',
  'Puttu Mix',
];
const baseWeights = ['100g', '250g', '500g', '1 Kg'];
function matchesCategory(product, category) {
  if (category === 'All Products') return true;
  if (product.categoryName === category) return true;
  if (category === 'Flour Varieties') return product.category === 'flours';
  return product.name.toLowerCase().includes(category.toLowerCase());
}
function FilterGroup({ title, options, selected, toggle }) {
  return (
    <details open className="group/filter border-t border-[#e1e1de] py-4">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-sm font-bold [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown
          size={15}
          strokeWidth={2}
          aria-hidden="true"
          className="shrink-0 text-[#68635f] transition-transform group-open/filter:rotate-180"
        />
      </summary>
      <div className="mt-3 grid gap-2.5">
        {options.map((option) => (
          <label
            key={option}
            className="flex cursor-pointer items-center gap-2 text-[13px] leading-snug"
          >
            <input
              type="checkbox"
              checked={selected.includes(option)}
              onChange={() => toggle(option)}
              className="size-3.5 accent-[#bf0013]"
            />
            {option}
          </label>
        ))}
      </div>
    </details>
  );
}
export default function ShopCatalog() {
  const [selectedCategories, setCategories] = useState(['All Products']);
  const [selectedWeights, setWeights] = useState([]);
  const [availability, setAvailability] = useState(['In Stock']);
  const [selectedMaximum, setMaximum] = useState(null);
  const [sort, setSort] = useState('default');
  const [page, setPage] = useState(1);
  const {
    wishlist,
    cart = {},
    toggleWishlist,
    addToCart,
    products,
    catalogLoading,
    catalogError,
    reloadCatalog,
  } = useShop();
  const categories = [
    ...new Set([
      ...baseCategories,
      ...products.map((product) => product.categoryName).filter(Boolean),
    ]),
  ];
  const weights = [
    ...new Set([...baseWeights, ...products.map((product) => product.weight)]),
  ];
  const priceLimit = Math.max(
    1000,
    ...products.map((product) => product.price),
  );
  const maximum = selectedMaximum ?? priceLimit;
  function toggle(setter, value) {
    setPage(1);
    setter((current) =>
      current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value],
    );
  }
  function toggleCategory(value) {
    setPage(1);
    if (value === 'All Products') setCategories(['All Products']);
    else
      setCategories((current) =>
        current.includes(value)
          ? current.filter((item) => item !== value)
          : [...current.filter((item) => item !== 'All Products'), value],
      );
  }
  function clear() {
    setPage(1);
    setCategories(['All Products']);
    setWeights([]);
    setAvailability([]);
    setMaximum(null);
  }
  const visible = products
    .filter(
      (product) =>
        (!selectedCategories.length ||
          selectedCategories.some((category) =>
            matchesCategory(product, category),
          )) &&
        (!selectedWeights.length || selectedWeights.includes(product.weight)) &&
        (!availability.length ||
          availability.includes(
            product.inStock === false ? 'Out of Stock' : 'In Stock',
          )) &&
        product.price <= maximum,
    )
    .sort((a, b) =>
      sort === 'price-asc'
        ? a.price - b.price
        : sort === 'price-desc'
          ? b.price - a.price
          : sort === 'name'
            ? a.name.localeCompare(b.name)
            : 0,
    );
  const pageSize = 12;
  const pageCount = Math.max(1, Math.ceil(visible.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const start = (currentPage - 1) * pageSize;
  const pageProducts = visible.slice(start, start + pageSize);
  const rangeText = `Showing ${visible.length ? `${start + 1}–${start + pageProducts.length}` : '0'} of ${visible.length} products`;
  const chips = [
    ...selectedCategories.map((label) => ({
      label,
      remove: () =>
        setCategories((items) => items.filter((item) => item !== label)),
    })),
    ...selectedWeights.map((label) => ({
      label,
      remove: () => toggle(setWeights, label),
    })),
    ...availability.map((label) => ({
      label,
      remove: () => toggle(setAvailability, label),
    })),
    ...(maximum < priceLimit
      ? [
          {
            label: `Up to ${formatPrice(maximum)}`,
            remove: () => setMaximum(null),
          },
        ]
      : []),
  ];
  return (
    <section aria-label="Shop products and filters" className="bg-[#fbf9f7]">
      <div className="mx-auto grid max-w-[var(--page-max)] gap-7 px-6 pt-7 pb-12 sm:px-10 lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-9 lg:px-14 xl:px-16">
        <aside aria-label="Product filters" className="text-[#202020]">
          <div className="mb-2 flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 font-footer text-[22px] font-bold text-[#002014]">
              <SlidersHorizontal size={20} className="text-[#bf0013]" />
              Filters
            </h2>
            <button
              onClick={clear}
              className="min-h-9 font-footer text-xs font-semibold tracking-wide text-[#97472e] hover:underline"
            >
              Clear All
            </button>
          </div>
          <FilterGroup
            title="Categories"
            options={categories}
            selected={selectedCategories}
            toggle={toggleCategory}
          />
          <FilterGroup
            title="Product Weight"
            options={weights}
            selected={selectedWeights}
            toggle={(value) => toggle(setWeights, value)}
          />
          <FilterGroup
            title="Availability"
            options={['In Stock', 'Out of Stock']}
            selected={availability}
            toggle={(value) => toggle(setAvailability, value)}
          />
          <details open className="group/price border-t border-[#e1e1de] py-4">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-sm font-bold [&::-webkit-details-marker]:hidden">
              Price Range{' '}
              <ChevronDown
                size={15}
                strokeWidth={2}
                aria-hidden="true"
                className="shrink-0 text-[#68635f] transition-transform group-open/price:rotate-180"
              />
            </summary>
            <input
              aria-label="Maximum price"
              type="range"
              min="0"
              max={priceLimit}
              step="10"
              value={maximum}
              onChange={(event) => {
                setMaximum(Number(event.target.value));
                setPage(1);
              }}
              className="mt-4 h-1 w-full accent-[#bf0013]"
            />
            <div className="mt-2 flex justify-between text-[10px] text-[#8c827a]">
              <span>₹0</span>
              <span>Up to {formatPrice(maximum)}</span>
            </div>
          </details>
        </aside>
        <div className="min-w-0">
          <div className="mb-6 flex flex-wrap items-center gap-2 border-b border-[#e1e1de] pb-3">
            <p aria-live="polite" className="mr-1 text-xs">
              {rangeText}
            </p>
            {chips.map(({ label, remove }) => (
              <button
                key={label}
                onClick={() => {
                  remove();
                  setPage(1);
                }}
                aria-label={`Remove ${label} filter`}
                className="inline-flex items-center gap-2 rounded-full border border-[#e6b6b8] bg-[#fff0ee] px-3 py-1 text-[10px] font-medium text-[#741b1e] hover:bg-[#f9ddda]"
              >
                {label}
                <X size={11} />
              </button>
            ))}
            <div className="relative ml-auto">
              <select
                aria-label="Sort products"
                value={sort}
                onChange={(event) => {
                  setSort(event.target.value);
                  setPage(1);
                }}
                className="appearance-none rounded-md border border-[#e8dec8] bg-white py-1.5 pr-8 pl-3 text-xs"
              >
                <option value="default">Sort By</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="name">Name: A–Z</option>
              </select>
              <ChevronDown
                size={14}
                strokeWidth={1.5}
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 text-[#68635f]"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-x-4 gap-y-5 min-[420px]:grid-cols-2 lg:grid-cols-4">
            {pageProducts.map((product) => (
              <article
                key={product.id}
                className={`group flex h-full flex-col overflow-hidden rounded-[10px] border border-[#e8dec8] bg-white transition-colors hover:border-[#555555] ${product.inStock === false ? 'opacity-45' : ''}`}
              >
                <div className="relative flex h-[210px] items-center justify-center p-4 sm:h-[230px] xl:h-[250px]">
                  {product.inStock === false && (
                    <span className="absolute top-2 left-2 z-10 rounded bg-[#f5f4f1] px-2 py-1 text-[10px] font-semibold text-[#68635f]">
                      OUT OF STOCK
                    </span>
                  )}
                  <Link
                    to={`/products/${product.slug}`}
                    className="flex h-full w-full items-center justify-center"
                  >
                    <img
                      src={product.image}
                      alt={product.imageAlt}
                      width="400"
                      height="420"
                      loading="lazy"
                      className="h-full w-full max-w-[190px] object-contain"
                    />
                  </Link>
                  <button
                    onClick={() => toggleWishlist(product.id)}
                    aria-label={`${wishlist.includes(product.id) ? 'Remove' : 'Save'} ${product.name} ${wishlist.includes(product.id) ? 'from' : 'to'} wishlist`}
                    aria-pressed={wishlist.includes(product.id)}
                    className={`absolute top-2 right-2 flex size-9 items-center justify-center hover:text-[#bf0013] ${wishlist.includes(product.id) ? 'text-[#741b1e]' : 'text-[#68635f]'}`}
                  >
                    <Heart
                      size={17}
                      fill={
                        wishlist.includes(product.id) ? 'currentColor' : 'none'
                      }
                    />
                  </button>
                </div>
                <div className="flex min-h-[112px] flex-1 flex-col bg-white bg-[radial-gradient(ellipse_at_50%_0%,rgba(253,247,236,0.13)_0%,rgba(198,161,91,0)_70%),linear-gradient(rgba(255,252,249,0.2),rgba(255,252,249,0.2))] px-4 pt-2 pb-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-dm-display text-xl font-normal leading-tight text-[#242021] xl:text-[22px]">
                      <Link
                        to={`/products/${product.slug}`}
                        className="hover:text-brand-red"
                      >
                        {product.name}
                      </Link>
                    </h3>
                    <span className="shrink-0 text-[11px] text-[#68635f]">
                      {product.weight}
                    </span>
                  </div>
                  <div className="mt-auto flex items-end justify-between gap-2 pt-3">
                    <div>
                      <p className="font-manrope text-lg font-semibold tabular-nums xl:text-xl">
                        {formatPrice(product.price)}
                      </p>
                      {pricePerKg(product) != null && (
                        <p className="mt-1 font-manrope text-xs tabular-nums text-[#8c827a]">
                          {formatPrice(pricePerKg(product))} / 1kg
                        </p>
                      )}
                    </div>
                    <button
                      onClick={() => addToCart(product.id)}
                      disabled={product.inStock === false}
                      aria-label={`Add ${product.name} to cart`}
                      className={`flex size-[46px] shrink-0 items-center justify-center rounded-[10px] transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${cart[product.id] ? 'bg-[#2f704c] text-white hover:bg-[#24583b]' : 'bg-[#fff0ee] text-[#bf0013] hover:bg-[#741b1e] hover:text-white'}`}
                    >
                      {cart[product.id] ? (
                        <Check size={24} aria-hidden="true" />
                      ) : (
                        <ShoppingCart
                          size={28}
                          strokeWidth={1.6}
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
          <CatalogState
            loading={catalogLoading}
            error={catalogError}
            reload={reloadCatalog}
          />
          {!catalogLoading && !catalogError && !visible.length && (
            <p
              role="status"
              className="py-12 text-center text-sm text-[#68635f]"
            >
              No products match these filters.{' '}
              <button
                onClick={clear}
                className="font-semibold text-[#bf0013] underline"
              >
                Clear filters
              </button>
            </p>
          )}
          <ShopOfferBanner />
          <div className="mt-7 flex flex-col items-center justify-between gap-4 border-t border-[#e1e1de] pt-5 sm:flex-row">
            <p className="text-xs text-[#68635f]">{rangeText}</p>
            <nav
              aria-label="Product pagination"
              className="flex items-center gap-2 sm:mr-auto sm:ml-auto"
            >
              <button
                type="button"
                aria-label="Previous product page"
                disabled={currentPage === 1}
                onClick={() => setPage(currentPage - 1)}
                className="flex size-9 items-center justify-center text-[#68635f] hover:text-[#bf0013] disabled:cursor-not-allowed disabled:opacity-35"
              >
                <ChevronLeft size={22} aria-hidden="true" />
              </button>
              {Array.from({ length: pageCount }, (_, index) => index + 1).map(
                (number) => (
                  <button
                    type="button"
                    key={number}
                    aria-label={`Product page ${number}`}
                    aria-current={number === currentPage ? 'page' : undefined}
                    onClick={() => setPage(number)}
                    className={`flex size-9 items-center justify-center rounded-full border text-xs transition-colors ${number === currentPage ? 'border-[#bf0013] bg-[#bf0013] text-white' : 'border-[#e1e1de] bg-white text-[#202020] hover:border-[#bf0013]'}`}
                  >
                    {number}
                  </button>
                ),
              )}
              <button
                type="button"
                aria-label="Next product page"
                disabled={currentPage === pageCount}
                onClick={() => setPage(currentPage + 1)}
                className="flex size-9 items-center justify-center text-[#68635f] hover:text-[#bf0013] disabled:cursor-not-allowed disabled:opacity-35"
              >
                <ChevronRight size={22} aria-hidden="true" />
              </button>
            </nav>
          </div>
        </div>
      </div>
    </section>
  );
}
