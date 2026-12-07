import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import SEO from '@/components/common/SEO';
import ShopCatalog from './ShopCatalog';

export default function ShopPage() {
  return (
    <div className="bg-[#fbfbf9] font-manrope text-[#202020]">
      <SEO
        title="Shop All | ESSRA"
        description="Discover authentic South Indian flavours and wholesome essentials from the ESSRA collection."
      />
      <nav
        aria-label="Breadcrumb"
        className="mx-auto flex min-h-10 w-full max-w-[var(--page-max)] items-center gap-2 px-6 text-sm sm:px-7"
      >
        <Link
          to="/"
          aria-label="Home"
          className="text-[#741b1e] focus-visible:outline-2 focus-visible:outline-brand-red"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M12 2 1 12h4v10h5v-7h4v7h5V12h4L12 2Z" />
          </svg>
        </Link>
        <ChevronRight size={12} className="text-[#c9aaa3]" aria-hidden="true" />
        <span aria-current="page">Shop All</span>
      </nav>
      <section
        aria-labelledby="shop-heading"
        className="bg-[#fbfbf9] bg-[linear-gradient(to_bottom,#fffcf9_0%,#fbf9f7_100%)] px-6 pt-5 pb-7 text-center sm:px-10"
      >
        <p className="flex items-center justify-center gap-3 text-[10px] font-bold tracking-[0.1em] text-[#bf0013] before:h-px before:w-7 before:bg-[#e91d23] after:h-px after:w-7 after:bg-[#e91d23]">
          THE ESSRA COLLECTION
        </p>
        <h1
          id="shop-heading"
          className="mt-4 font-dm-text text-[clamp(2rem,3.4vw,3rem)] leading-tight"
        >
          Explore Our <em className="text-[#e91d23]">Products.</em>
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#5a534e] sm:text-base">
          Discover authentic South Indian flavours and wholesome essentials.
        </p>
      </section>
      <ShopCatalog />
    </div>
  );
}
