import { useState } from 'react';
import {
  ChevronDown,
  Heart,
  ShoppingCart,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { products } from '@/data/products.data';
import { useShop } from '@/hooks/ShopContext';
import { formatPrice } from '@/utils/catalog';

const categories = [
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
const weights = ['100g', '250g', '500g', '1 Kg'];
function matchesCategory(product, category) {
  if (category === 'All Products') return true;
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
  const [selectedWeights, setWeights] = useState(['500g']);
  const [availability, setAvailability] = useState(['In Stock']);
  const [maximum, setMaximum] = useState(500);
  const [sort, setSort] = useState('default');
  const { wishlist, toggleWishlist, addToCart } = useShop();
  function toggle(setter, value) {
    setter((current) =>
      current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value],
    );
  }
  function toggleCategory(value) {
    if (value === 'All Products') setCategories(['All Products']);
    else
      setCategories((current) =>
        current.includes(value)
          ? current.filter((item) => item !== value)
          : [...current.filter((item) => item !== 'All Products'), value],
      );
  }
  function clear() {
    setCategories(['All Products']);
    setWeights([]);
    setAvailability([]);
    setMaximum(1000);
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
    ...(maximum < 1000
      ? [
          {
            label: `Up to ${formatPrice(maximum)}`,
            remove: () => setMaximum(1000),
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
              max="1000"
              step="10"
              value={maximum}
              onChange={(event) => setMaximum(Number(event.target.value))}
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
              Showing {visible.length ? `1–${visible.length}` : '0'} of{' '}
              {products.length} products
            </p>
            {chips.map(({ label, remove }) => (
              <button
                key={label}
                onClick={remove}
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
                onChange={(event) => setSort(event.target.value)}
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
            {visible.map((product) => (
              <article
                key={product.id}
                className="group flex h-full flex-col overflow-hidden rounded-xl border border-[#e8dec8] bg-white transition-colors hover:border-[#741b1e]"
              >
                <div className="relative flex h-[210px] items-center justify-center p-4 sm:h-[230px] xl:h-[250px]">
                  <img
                    src={product.image}
                    alt={product.imageAlt}
                    width="400"
                    height="420"
                    loading="lazy"
                    className="h-full w-full max-w-[190px] object-contain"
                  />
                  <button
                    onClick={() => toggleWishlist(product.id)}
                    aria-label={`${wishlist.includes(product.id) ? 'Remove' : 'Save'} ${product.name} ${wishlist.includes(product.id) ? 'from' : 'to'} wishlist`}
                    aria-pressed={wishlist.includes(product.id)}
                    className="absolute top-2 right-2 flex size-9 items-center justify-center text-[#68635f] hover:text-[#bf0013]"
                  >
                    <Heart
                      size={17}
                      fill={
                        wishlist.includes(product.id) ? 'currentColor' : 'none'
                      }
                    />
                  </button>
                </div>
                <div className="flex min-h-[116px] flex-1 flex-col bg-white bg-[radial-gradient(ellipse_at_50%_0%,rgba(253,247,236,0.13)_0%,rgba(198,161,91,0)_70%),linear-gradient(to_bottom,rgba(255,252,249,0.2)_0%,#fbfbf9_100%)] px-4 pt-2 pb-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-dm-display text-xl font-normal leading-tight text-[#242021] xl:text-[22px]">
                      {product.name}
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
                      <p className="mt-1 font-manrope text-xs tabular-nums text-[#8c827a]">
                        {formatPrice(
                          product.price /
                            (product.weight === '1 Kg'
                              ? 1
                              : Number.parseFloat(product.weight) / 1000),
                        )}{' '}
                        / 1kg
                      </p>
                    </div>
                    <button
                      onClick={() => addToCart(product.id)}
                      disabled={product.inStock === false}
                      aria-label={`Add ${product.name} to cart`}
                      className="flex size-[46px] shrink-0 items-center justify-center rounded-[10px] bg-[#fff0ee] text-[#bf0013] transition-colors hover:bg-[#741b1e] hover:text-white disabled:opacity-40"
                    >
                      <ShoppingCart size={28} strokeWidth={1.6} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
          {!visible.length && (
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
        </div>
      </div>
    </section>
  );
}
