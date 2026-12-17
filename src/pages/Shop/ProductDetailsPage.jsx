import { useCallback, useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Forward,
  Heart,
  ShoppingCart,
  Send,
  Truck,
  Package,
  Star,
  Minus,
  Plus,
} from 'lucide-react';
import { useShop } from '@/hooks/ShopContext';
import { catalogClient } from '@/lib/http/catalogClient';
import { formatPrice } from '@/utils/catalog';
import ProductKnowledgeSection from './ProductKnowledgeSection';
import ProductReviews from './ProductReviews';
import RelatedProductsSection from './RelatedProductsSection';
import SEO from '@/components/common/SEO';
import ProductHighlights from '@/components/ui/ProductHighlights';

export default function ProductDetailsPage() {
  const { slug } = useParams();
  const [state, setState] = useState({});
  const [revision, setRevision] = useState(0);
  const updateReviewSummary = useCallback((id, summary) => {
    setState(current => current.product?.id === id && (current.product.rating !== summary.average || current.product.reviewCount !== summary.total)
      ? { ...current, product: { ...current.product, rating: summary.average, reviewCount: summary.total } }
      : current);
  }, []);
  const key = `${slug}:${revision}`;
  useEffect(() => {
    const controller = new AbortController();
    Promise.resolve()
      .then(() => {
        if (controller.signal.aborted)
          throw new DOMException('Cancelled', 'AbortError');
        return catalogClient.product(slug, controller.signal);
      })
      .then((product) => {
        if (!controller.signal.aborted) setState({ key, product });
      })
      .catch((error) => {
        if (!controller.signal.aborted) setState({ key, error });
      });
    return () => controller.abort();
  }, [slug, key]);
  const current = state.key === key ? state : {};
  return (
    <div className="bg-[#fbfbf9] font-manrope text-[#202020]">
      <SEO
        title={`${current.product?.name || 'Product details'} | ESSRA`}
        description={
          current.product?.description ||
          'Explore ESSRA products, pack sizes and preparation details.'
        }
      />
      <nav
        aria-label="Breadcrumb"
        className="flex min-h-[50px] items-center gap-2 bg-[#fbfbf9] px-6 text-[13px] sm:px-9"
      >
        <Link to="/" aria-label="Home" className="text-[#741b1e]">
          <svg
            width="21"
            height="21"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M12 2 1 12h4v10h5v-7h4v7h5V12h4L12 2Z" />
          </svg>
        </Link>
        <ChevronRight size={13} className="text-[#c9aaa3]" />
        <Link to="/shop" className="hover:underline">
          Product
        </Link>
        <ChevronRight size={13} className="text-[#c9aaa3]" />
        <span aria-current="page">Details</span>
      </nav>
      <section
        aria-label="Product details"
        className="bg-[linear-gradient(to_bottom,#fbf9f6,#fbfbf9)] pt-[26px] pb-8"
      >
        {!current.product && !current.error && (
          <p role="status" className="py-24 text-center">
            Loading product details...
          </p>
        )}
        {current.error && (
          <div role="alert" className="mx-auto max-w-xl px-6 py-24 text-center">
            <h1 className="font-dm-text text-3xl">
              {current.error.status === 404
                ? 'Product not found'
                : 'Unable to load this product'}
            </h1>
            <p className="mt-4 text-sm">{current.error.message}</p>
            <div className="mt-5 flex justify-center gap-5">
              <button
                type="button"
                onClick={() => setRevision((value) => value + 1)}
                className="font-semibold text-brand-red underline"
              >
                Try again
              </button>
              <Link to="/shop" className="font-semibold underline">
                Back to products
              </Link>
            </div>
          </div>
        )}
        {current.product && (
          <>
            <ProductOverview
              key={current.product.id}
              product={current.product}
            />
            <ProductHighlights product={current.product} />
            <ProductKnowledgeSection
              key={`${current.product.id}-knowledge`}
              knowledge={current.product.knowledge}
            />
            <ProductReviews key={`${current.product.id}-reviews`} product={current.product} onSummary={updateReviewSummary} />
            <ProductFaq key={`${current.product.id}-faq`} product={current.product} />
            <RelatedProductsSection key={`${current.product.id}-recommendations`} product={current.product} />
          </>
        )}
      </section>
    </div>
  );
}
function ProductOverview({ product }) {
  const { wishlist, addToCart, toggleWishlist } = useShop();
  const [params, setParams] = useSearchParams();
  const [index, setIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [busy, setBusy] = useState(false);
  const [purchaseError, setPurchaseError] = useState('');
  const [shareMessage, setShareMessage] = useState('');
  const images = product.gallery?.length ? product.gallery : [product.image];
  const variants = product.variants?.length ? product.variants : [product];
  const wished = wishlist.includes(product.id);
  const rating = Number.isFinite(product.rating) ? product.rating : null;
  async function purchase(buyNow) {
    if (busy || !product.inStock) return;
    setBusy(true);
    setPurchaseError('');
    try {
      const added = await addToCart(product.id, quantity);
      if (added && buyNow) {
        const next = new URLSearchParams(params);
        next.set('view', 'checkout');
        setParams(next, { preventScrollReset: true });
      }
    } catch (error) {
      setPurchaseError(
        error.message || 'Your cart could not be updated. Please try again.',
      );
    } finally {
      setBusy(false);
    }
  }
  async function share() {
    const url = `${window.location.origin}/products/${product.slug}`;
    try {
      if (navigator.share) await navigator.share({ title: product.name, url });
      else {
        await navigator.clipboard.writeText(url);
        setShareMessage('Product link copied.');
      }
    } catch (error) {
      if (error.name !== 'AbortError')
        setShareMessage(
          'Unable to share this product. Copy its address from your browser.',
        );
    }
  }
  return (
    <div className="mx-auto grid w-[calc(100%_-_3rem)] max-w-[1320px] gap-8 lg:w-[calc(100%_-_6rem)] lg:grid-cols-[1.2fr_1fr] lg:gap-10 xl:w-[calc(100%_-_6rem)]">
      <div className="min-w-0">
        <div className="relative aspect-[1.23/1] overflow-hidden rounded-[10px] bg-white">
          <img
            src={images[index]}
            alt={`${product.name} - photo ${index + 1}`}
            width="720"
            height="585"
            className={`h-full w-full ${product.gallery?.length ? 'object-cover' : 'object-contain p-5'}`}
            fetchPriority="high"
          />
          <button
            type="button"
            onClick={share}
            aria-label={`Share ${product.name}`}
            className="absolute top-2 right-2 grid size-[46px] place-items-center rounded-full bg-[#f5f2eb]/85 text-[#25231f] hover:bg-white"
          >
            <Forward size={23} strokeWidth={1.8} />
          </button>
          <button
            type="button"
            disabled={images.length < 2}
            onClick={() =>
              setIndex((value) => (value - 1 + images.length) % images.length)
            }
            aria-label="Previous product photo"
            className="absolute top-1/2 left-5 grid size-[34px] -translate-y-1/2 place-items-center rounded-full bg-white text-stone-700 shadow disabled:opacity-40"
          >
            <ChevronLeft size={22} strokeWidth={1.7} />
          </button>
          <button
            type="button"
            disabled={images.length < 2}
            onClick={() => setIndex((value) => (value + 1) % images.length)}
            aria-label="Next product photo"
            className="absolute top-1/2 right-5 grid size-[34px] -translate-y-1/2 place-items-center rounded-full bg-white text-stone-700 shadow disabled:opacity-40"
          >
            <ChevronRight size={22} strokeWidth={1.7} />
          </button>
        </div>
        <div
          className="mt-[18px] flex gap-4 overflow-x-auto pb-1 lg:gap-5"
          aria-label="Product photo thumbnails"
        >
          {images.map((image, i) => (
            <button
              key={i}
              type="button"
              aria-label={`View product photo ${i + 1}`}
              aria-pressed={i === index}
              onClick={() => setIndex(i)}
              className={`size-[68px] shrink-0 overflow-hidden border bg-white ${i === index ? 'border-[#8b3437]' : 'border-transparent hover:border-stone-300'}`}
            >
              <img
                src={image}
                alt=""
                loading="lazy"
                className={`h-full w-full ${product.gallery?.length ? 'object-cover' : 'object-contain'}`}
              />
            </button>
          ))}
        </div>
        {shareMessage && (
          <p role="status" className="mt-2 text-xs text-stone-600">
            {shareMessage}
          </p>
        )}
      </div>
      <div className="min-w-0 pt-0.5">
        <h1 className="font-dm-text text-[36px] sm:text-[44px] leading-[1.2] font-normal tracking-[-.02em]">
          {product.name}
        </h1>
        <div className="mt-1.5 flex flex-wrap items-center gap-2 border-b border-[#dedbd5] pb-3.5 text-[10px]">
          <span
            className="flex gap-px"
            aria-label={
              rating ? `${rating} out of 5 stars` : 'No customer rating yet'
            }
          >
            {Array.from({ length: 5 }, (_, i) => (
              <Star
                key={i}
                size={14}
                strokeWidth={1.5}
                fill={rating && i < Math.round(rating) ? '#f6a100' : 'none'}
                className={rating ? 'text-[#f6a100]' : 'text-stone-400'}
              />
            ))}
          </span>
          <span className={`text-[11px] text-[#605550] ${rating ? 'underline underline-offset-2' : ''}`}>
            {rating
              ? `${rating.toFixed(1)} (${product.reviewCount || 0} Customer Reviews)`
              : 'No customer reviews yet'}
          </span>
        </div>
        <p className="mt-7 font-poppins text-[14px] leading-[22px] font-normal text-[#5b4c47]">
          {product.description ||
            'Product information is being updated. Please check the pack for full details.'}
        </p>
        <div className="mt-7 flex flex-wrap items-baseline gap-x-2.5 gap-y-1 font-jakarta">
          <p className="text-[30px] leading-tight sm:text-[32px] font-semibold">
            MRP: {formatPrice(product.price)}
          </p>
          {product.originalPrice > product.price && (
            <span className="text-[14px] text-[#a0a6a1] line-through">
              {formatPrice(product.originalPrice)}
            </span>
          )}
          {product.priceNote && (
            <span className="text-[10px]">{product.priceNote}</span>
          )}
        </div>
        <div className="mt-5 w-full">
          <div className="grid grid-cols-[minmax(0,1fr)_120px] gap-4">
            <fieldset className="font-dm-sans">
              <legend className="mb-2 text-[13px] font-medium">
                Package Size
              </legend>
              <div className="grid grid-cols-2 gap-2">
                {variants.map((variant) => (
                  <Link
                    key={variant.id}
                    to={`/products/${variant.slug}`}
                    aria-current={
                      variant.id === product.id ? 'true' : undefined
                    }
                    preventScrollReset
                    className={`grid min-h-11 place-items-center rounded-[2px] border px-3 text-sm ${variant.id === product.id ? 'border-[#a44b4d] bg-[#f6dfe0] text-[#741b1e]' : 'border-[#e0d6ca] bg-white hover:border-[#a44b4d]'}`}
                  >
                    {variant.weight}
                  </Link>
                ))}
              </div>
            </fieldset>
            <div>
              <p className="mb-2 text-[13px] font-medium">Quantity</p>
              <div className="grid min-h-11 grid-cols-3 items-center rounded-[2px] border border-[#e0d6ca] bg-white">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  disabled={quantity <= 1 || busy}
                  onClick={() => setQuantity((value) => value - 1)}
                  className="grid h-full place-items-center disabled:opacity-35"
                >
                  <Minus size={13} />
                </button>
                <output aria-label="Quantity" className="text-center text-sm">
                  {quantity}
                </output>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  disabled={quantity >= 99 || busy}
                  onClick={() => setQuantity((value) => value + 1)}
                  className="grid h-full place-items-center disabled:opacity-35"
                >
                  <Plus size={13} />
                </button>
              </div>
            </div>
          </div>
          <div className="mt-7 grid grid-cols-[minmax(0,1fr)_88px] gap-4 sm:grid-cols-[minmax(0,1fr)_104px] sm:gap-5">
            <button
              type="button"
              disabled={!product.inStock || busy}
              onClick={() => purchase(false)}
              className="inline-flex min-h-11 items-center justify-center gap-2 bg-[#74252a] px-3 font-poppins text-sm font-normal text-white hover:bg-[#5d1b20] disabled:opacity-50"
            >
              <ShoppingCart size={15} />
              {!product.inStock
                ? 'Out of stock'
                : busy
                  ? 'Please wait...'
                  : 'Add to Cart'}
            </button>
            <button
              type="button"
              aria-label={`${wished ? 'Remove' : 'Save'} ${product.name} ${wished ? 'from' : 'to'} wishlist`}
              aria-pressed={wished}
              onClick={() => toggleWishlist(product.id)}
              className="grid min-h-11 place-items-center rounded-[2px] border border-[#e0d6ca] bg-white"
            >
              <Heart
                size={19}
                strokeWidth={1.7}
                fill={wished ? '#74252a' : 'none'}
                className={wished ? 'text-[#74252a]' : ''}
              />
            </button>
          </div>
          <button
            type="button"
            disabled={!product.inStock || busy}
            onClick={() => purchase(true)}
            className="mt-3.5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-[2px] border border-[#8a3034] font-poppins text-sm font-normal text-[#741b1e] hover:bg-[#f6dfe0] disabled:opacity-50"
          >
            Buy Now <Send size={13} />
          </button>
        </div>
        {purchaseError && (
          <p role="alert" className="mt-3 text-xs text-brand-red">
            {purchaseError}
          </p>
        )}
        {(product.deliveryText || product.shippingText) && (
          <div className="mt-7 space-y-2 text-[12px] text-[#66534c]">
            {product.deliveryText && (
              <p className="flex items-start gap-2">
                <Truck size={14} className="mt-px shrink-0 text-[#741b1e]" />
                {product.deliveryText}
              </p>
            )}
            {product.shippingText && (
              <p className="flex items-start gap-2">
                <Package size={14} className="mt-px shrink-0 text-[#741b1e]" />
                {product.shippingText}
              </p>
            )}
          </div>
        )}

      </div>
    </div>
  );
}

function ProductFaq({ product }) {
  const faqs = (product.knowledge?.faqs || []).filter(row => row.label?.trim() && row.value?.trim());
  const [expanded, setExpanded] = useState(0);
  if (!faqs.length) return null;
  return (
    <section aria-labelledby="product-faq-heading" className="mx-auto my-12 grid w-[calc(100%_-_3rem)] max-w-[1320px] gap-8 font-poppins md:grid-cols-[0.9fr_1.4fr] md:gap-16">
      <div>
        <h2 id="product-faq-heading" className="font-dm-text text-[30px] leading-tight text-[#252522] sm:text-[34px]">A Little More <em className="font-normal text-[#f01823]">to know</em></h2>
        <p className="mt-5 max-w-[390px] text-[12px] leading-5 text-[#62514e]">{product.knowledge.faqIntroduction || `A little more about ${product.name}. Find answers to your product questions below.`}</p>
      </div>
      <div className="border-t border-[#e4dacf]">
        {faqs.map((row, index) => (
          <div key={index} className="border-b border-[#e4dacf] py-3.5">
            <h3><button type="button" id={`product-faq-question-${index}`} aria-expanded={expanded === index} aria-controls={`product-faq-answer-${index}`} onClick={() => setExpanded(expanded === index ? null : index)} className="flex w-full items-start justify-between gap-5 text-left text-[13px] leading-5 font-semibold text-[#252522] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#74252a]">{row.label}<span aria-hidden="true" className="shrink-0 text-[20px] font-normal text-[#74252a]">{expanded === index ? '\u2212' : '+'}</span></button></h3>
            <div id={`product-faq-answer-${index}`} role="region" aria-labelledby={`product-faq-question-${index}`} hidden={expanded !== index} className="pt-2 text-[12px] leading-5 whitespace-pre-line break-words text-[#62514e]">{row.value}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
