import { useEffect, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { home } from '@/data/home.data';
import comboBackdrop from '@/assets/home/masterpiece_commercial_fmcg_food_advertising_backdrop_photography_on_a_warm 1.webp';

export default function ComboOffersSection() {
  const offers = home.offers;
  const [activeIndex, setActiveIndex] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(true);
  const [hidden, setHidden] = useState(false);
  const current = offers[activeIndex] || offers[0];

  useEffect(() => {
    const media = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const updateMotion = () => setReducedMotion(media?.matches ?? false);
    const updateVisibility = () => setHidden(document.hidden);
    updateMotion();
    updateVisibility();
    media?.addEventListener?.('change', updateMotion);
    document.addEventListener('visibilitychange', updateVisibility);
    return () => {
      media?.removeEventListener?.('change', updateMotion);
      document.removeEventListener('visibilitychange', updateVisibility);
    };
  }, []);

  useEffect(() => {
    if (reducedMotion || hidden || offers.length < 2) return;
    const timer = window.setTimeout(() => {
      setActiveIndex((index) => (index + 1) % offers.length);
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [activeIndex, reducedMotion, hidden, offers.length]);

  function handlePrev() {
    setActiveIndex((prev) => (prev === 0 ? offers.length - 1 : prev - 1));
  }

  function handleNext() {
    setActiveIndex((prev) => (prev === offers.length - 1 ? 0 : prev + 1));
  }

  return (
    <section
      className="relative overflow-hidden bg-cream pt-6 pb-10 sm:pt-7 sm:pb-12 lg:pt-8 lg:pb-14"
      aria-labelledby="combo-offers-heading"
    >
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[76%] bg-cover bg-top sm:h-[78%]"
        style={{ backgroundImage: `url(${comboBackdrop})` }}
        aria-hidden="true"
      />
      <div className="relative z-10 mx-auto w-full max-w-[var(--page-max)] px-6 sm:px-10 lg:px-14 xl:px-16">
        <h2
          id="combo-offers-heading"
          className="text-center font-combo-heading text-[1.75rem] leading-[1.1] font-normal text-combo-title sm:text-[2.25rem] lg:text-[2.5rem]"
        >
          In The
          <span className="mt-0.5 block font-combo-heading text-[2.4rem] leading-[1.08] font-normal italic text-accent-red sm:text-[3.1rem] lg:text-[3.5rem]">
            Combo Offers
          </span>
        </h2>

        <div
          className="relative mx-auto mt-8 max-w-[980px] sm:mt-10"
          role="region"
          aria-roledescription="carousel"
          aria-label="Combo offers"
          aria-live="off"
        >
          <div className="relative">
            <article className="relative flex min-h-[340px] items-center overflow-hidden rounded-2xl bg-[#24160e] shadow-[0_8px_24px_rgba(37,35,31,0.06)] sm:min-h-[380px] lg:min-h-[410px]">
              {offers.map((offer, index) => (
                <img
                  key={offer.id}
                  src={offer.image}
                  alt={index === activeIndex ? offer.imageAlt : ''}
                  aria-hidden={index !== activeIndex}
                  width="1200"
                  height="600"
                  loading="lazy"
                  className={`absolute inset-0 h-full w-full object-cover object-right transition-opacity duration-700 motion-reduce:transition-none ${index === activeIndex ? 'opacity-100' : 'opacity-0'}`}
                />
              ))}
              <div
                className="absolute inset-0 bg-gradient-to-r from-[#21130b]/65 via-[#28180e]/30 via-[40%] to-transparent to-[65%]"
                aria-hidden="true"
              />

              <div className="relative z-10 max-w-[540px] px-7 py-9 sm:px-11 sm:py-11 lg:px-14">
                <p className="mb-6 font-offer text-sm font-extrabold tracking-[0.03em] text-offer-eyebrow uppercase sm:text-base lg:text-lg">
                  {current.eyebrow}
                </p>

                <h3 className="font-offer text-2xl leading-[1.12] font-bold tracking-[-0.01em] text-paper uppercase sm:text-[2rem] lg:text-[2.35rem]">
                  {current.titleLead}{' '}
                  <span className="text-offer-title">
                    {current.titleAccent}
                  </span>
                  <span className="block">{current.titleLine2}</span>
                </h3>

                <div className="mt-5 inline-flex flex-wrap items-center gap-2.5 rounded-xl border border-offer-box-border bg-black/35 px-4 py-2.5 backdrop-blur-xs sm:gap-3.5">
                  <span className="font-offer text-sm font-semibold text-offer-copy sm:text-base">
                    {current.highlight}
                  </span>
                  <span className="rounded-md border border-offer-button-border bg-offer-action px-3 py-1 font-offer text-xs font-bold tracking-wider text-paper uppercase sm:text-sm">
                    {current.badgeText}
                  </span>
                </div>

                <div>
                  <Link
                    to={current.buttonUrl}
                    className="mt-6 inline-flex min-h-[44px] items-center gap-2.5 rounded-full border border-offer-button-border bg-offer-action px-6 py-2.5 font-offer text-xs font-bold tracking-wider text-paper uppercase shadow-sm transition-colors hover:bg-deep-red focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-paper sm:text-sm"
                  >
                    <span>{current.buttonText}</span>
                    <ArrowRight
                      size={16}
                      strokeWidth={2.2}
                      aria-hidden="true"
                    />
                  </Link>
                </div>
              </div>
            </article>

            {offers.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous combo offer"
                  className="absolute top-1/2 -left-[22px] z-20 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full text-combo-title transition-transform hover:scale-105 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent-red"
                >
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-paper shadow-[0_2px_5px_rgba(0,0,0,0.12)]">
                    <ChevronLeft
                      size={13}
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next combo offer"
                  className="absolute top-1/2 -right-[22px] z-20 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full text-combo-title transition-transform hover:scale-105 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent-red"
                >
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-paper shadow-[0_2px_5px_rgba(0,0,0,0.12)]">
                    <ChevronRight
                      size={13}
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  </span>
                </button>
              </>
            )}
          </div>

          {offers.length > 1 && (
            <div
              className="mt-6 flex items-center justify-center gap-2.5"
              role="tablist"
              aria-label="Choose combo offer"
            >
              {offers.map((offer, idx) => (
                <button
                  key={offer.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeIndex}
                  aria-label={`Show offer ${idx + 1}`}
                  onClick={() => setActiveIndex(idx)}
                  className={`h-2.5 w-2.5 rounded-full transition-all focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent-red ${
                    idx === activeIndex
                      ? 'bg-accent-red'
                      : 'bg-ink/20 hover:bg-ink/40'
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
