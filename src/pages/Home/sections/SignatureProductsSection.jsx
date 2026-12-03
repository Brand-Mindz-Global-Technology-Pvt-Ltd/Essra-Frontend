import { useId, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { home } from '@/data/home.data';

export default function SignatureProductsSection() {
  const items = home.signature;
  const panelId = useId();
  const [activeIndex, setActiveIndex] = useState(0);
  const current = items[activeIndex] || items[0];

  function handlePrev() {
    setActiveIndex((prev) => Math.max(0, prev - 1));
  }

  function handleNext() {
    setActiveIndex((prev) => Math.min(items.length - 1, prev + 1));
  }

  return (
    <section
      className="bg-signature-bg pt-10 pb-4 sm:pt-8"
      aria-label="Signature products"
    >
      <div className="mx-auto w-full max-w-[var(--page-max)] px-6 sm:px-10 lg:px-14 xl:px-16">
        <article
          id={panelId}
          className="grid overflow-hidden rounded-[14px] bg-signature-bg lg:mx-8 lg:h-[520px] lg:grid-cols-[62%_38%] xl:h-[560px]"
        >
          <div className="relative h-[260px] bg-beige/30 sm:h-[340px] lg:h-full">
            <img
              src={current.image}
              alt={current.imageAlt}
              width="900"
              height="640"
              loading="lazy"
              className="h-full w-full object-cover lg:absolute lg:inset-0"
            />
          </div>

          <div
            aria-live="polite"
            aria-atomic="true"
            className="relative flex flex-col rounded-b-[14px] border border-signature-border bg-section-warm p-7 sm:p-9 lg:rounded-l-none lg:rounded-r-[14px] lg:px-8 lg:py-8 xl:px-14 xl:py-10"
          >
            <div>
              <p className="flex items-center gap-2 font-signature-copy text-xs font-semibold tracking-[0.14em] text-brand-red uppercase">
                <span
                  className="h-px w-5 flex-none bg-accent-red"
                  aria-hidden="true"
                />
                <span>{current.eyebrow}</span>
              </p>

              <p className="mt-6 max-w-[320px] font-signature-copy text-sm leading-[1.6] text-signature-copy xl:mt-8">
                {current.description}
              </p>
            </div>

            <div className="mt-8 flex items-start gap-4 border-y border-signature-divider py-4 lg:absolute lg:inset-x-8 lg:top-[58%] lg:mt-0 xl:inset-x-14">
              <span className="font-serif text-base leading-snug font-semibold text-accent-red">
                {current.number}
              </span>
              <p className="max-w-[170px] font-signature-copy text-sm leading-relaxed text-signature-copy">
                {current.benefit}
              </p>
            </div>
          </div>
        </article>

        {items.length > 1 && (
          <div className="mt-3 flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous signature product"
              aria-controls={panelId}
              disabled={activeIndex === 0}
              className="grid h-9 w-9 place-items-center rounded-full border border-signature-nav-border bg-paper text-ink shadow-[0_2px_3px_rgba(37,35,31,0.15)] transition-colors enabled:hover:bg-ink enabled:hover:text-paper focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand-red disabled:cursor-default disabled:text-ink/40 disabled:opacity-60"
            >
              <ChevronLeft size={18} strokeWidth={2.2} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next signature product"
              aria-controls={panelId}
              disabled={activeIndex === items.length - 1}
              className="grid h-9 w-9 place-items-center rounded-full border border-signature-nav-border bg-paper text-ink shadow-[0_2px_3px_rgba(37,35,31,0.15)] transition-colors enabled:hover:bg-ink enabled:hover:text-paper focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand-red disabled:cursor-default disabled:text-ink/40 disabled:opacity-60"
            >
              <ChevronRight size={18} strokeWidth={2.2} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
