import { home } from '@/data/home.data';

export default function BrandIntroductionSection() {
  const { introduction: intro } = home;

  return (
    <section
      className="bg-section-warm bg-linear-to-b from-section-warm to-cream pt-6 pb-14 sm:pt-7 sm:pb-16 lg:pt-8 lg:pb-20"
      aria-labelledby="brand-intro-heading"
    >
      <div className="mx-auto w-full max-w-[var(--page-max)] px-6 sm:px-10 lg:px-14 xl:px-16">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
          {/* Left — Image + floating badge */}
          <div className="relative">
            <div className="overflow-hidden rounded-tl-[140px] rounded-tr-none rounded-br-none rounded-bl-none">
              <img
                src={intro.image}
                alt={intro.imageAlt}
                width="900"
                height="750"
                loading="lazy"
                className="aspect-[1.2] w-full object-cover lg:aspect-auto lg:h-[clamp(380px,32vw,480px)]"
              />
            </div>

            {/* Badge — half overlapping image bottom-right */}
            {intro.badge && (
              <div className="absolute -right-3 bottom-8 z-10 flex h-[96px] w-[96px] -rotate-[10deg] flex-col items-center justify-center rounded-full border-4 border-cream bg-accent-red text-center sm:-right-5 sm:h-[100px] sm:w-[100px] lg:-right-10 lg:bottom-10">
                <span className="font-serif text-[0.7rem] text-paper">
                  Made with
                </span>
                <span className="font-serif text-xl leading-tight italic text-paper sm:text-[1.4rem]">
                  care
                </span>
                <span className="mt-0.5 text-[0.45rem] tracking-wider text-paper uppercase sm:text-[0.5rem]">
                  {intro.badgeSub}
                </span>
              </div>
            )}
          </div>

          {/* Right — Copy */}
          <div className="relative">
            {/* Decorative large E watermark */}
            <span
              className="pointer-events-none absolute -top-6 right-0 select-none font-serif text-[12rem] leading-none font-light text-line/30 sm:text-[14rem] lg:-top-10 lg:right-4 lg:text-[16rem]"
              aria-hidden="true"
            >
              E
            </span>

            {/* Eyebrow */}
            <p className="mb-4 flex items-center gap-3 font-sans text-xs font-semibold tracking-[0.14em] text-brand-red uppercase sm:text-sm">
              <span
                className="h-px w-5 flex-none bg-brand-red"
                aria-hidden="true"
              />
              {intro.eyebrow}
            </p>

            {/* Heading */}
            <h2
              id="brand-intro-heading"
              className="max-w-[520px] font-serif text-[2rem] leading-[1.15] font-normal tracking-[-0.01em] text-ink sm:text-[2.4rem] lg:text-[2.5rem]"
            >
              {intro.title}{' '}
              <em className="font-serif font-normal italic text-accent-red">
                {intro.highlight}
              </em>
            </h2>

            {/* Description */}
            <p className="mt-5 max-w-[520px] font-sans text-sm leading-relaxed text-body sm:text-[0.94rem]">
              {intro.description}
            </p>

            {/* Quote */}
            {intro.quote && (
              <blockquote className="mt-8 border-l border-brand-red py-0.5 pl-4 font-dm-text text-base font-normal leading-snug italic text-brand-red sm:text-lg">
                &ldquo;Less preparation hassle.More traditional flavours.
                <br />
                More variety on your table.&rdquo;
              </blockquote>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
