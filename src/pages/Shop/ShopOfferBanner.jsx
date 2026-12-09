import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { home } from '@/data/home.data';

export default function ShopOfferBanner() {
  const offer = home.offers[0];
  return (
    <section
      aria-labelledby="shop-offer-heading"
      className="relative mt-6 flex min-h-[320px] items-center overflow-hidden rounded-[14px] bg-[#24160e] sm:min-h-[350px] xl:min-h-[380px]"
    >
      <img
        src={offer.image}
        alt={offer.imageAlt}
        width="1400"
        height="600"
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover object-right"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-linear-to-r from-black/35 via-black/10 to-transparent sm:from-black/15 sm:via-transparent"
        aria-hidden="true"
      />
      <div className="relative w-full px-5 py-7 sm:w-[60%] sm:px-7 lg:px-8">
        <p className="mb-5 font-offer text-sm font-extrabold tracking-wide text-[#ffdd55] lg:text-lg">
          {offer.eyebrow}
        </p>
        <h2
          id="shop-offer-heading"
          className="font-offer text-[clamp(1.5rem,2.5vw,2.5rem)] font-extrabold leading-[1.2] text-white"
        >
          {offer.titleLead}{' '}
          <span className="text-[#fef3c7]">{offer.titleAccent}</span>
          <span className="block">{offer.titleLine2}</span>
        </h2>
        <div className="mt-4 inline-flex flex-wrap items-center gap-3 rounded-xl border border-[#83541a] bg-black/35 px-3 py-2 text-[#f5f5f5] sm:gap-5">
          <span className="font-offer text-sm font-bold lg:text-lg">
            {offer.highlight}
          </span>
          <strong className="rounded border border-[#f87171] bg-[#e31e24] px-3 font-offer text-lg leading-snug lg:text-2xl">
            {offer.badgeText}
          </strong>
        </div>
        <div>
          <Link
            to={offer.buttonUrl}
            className="mt-6 inline-flex min-h-11 items-center gap-3 rounded-full border border-[#f87171] bg-[#e31e24] px-6 py-2 font-manrope text-xs font-extrabold tracking-wide text-white transition-colors hover:bg-[#bf0013] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            {offer.buttonText}
            <ArrowRight size={18} strokeWidth={2} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
