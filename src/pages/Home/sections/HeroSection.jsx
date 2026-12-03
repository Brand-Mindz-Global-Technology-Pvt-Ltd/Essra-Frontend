import { storefrontClasses } from '@/styles/storefront.classes';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { home } from '@/data/home.data';
import heroBackground from '@/assets/home/hero-bg-optimized.webp';
import ProductBenefitsSection from './ProductBenefitsSection';
import HeroImageCarousel from '@/components/ui/HeroImageCarousel';

export default function HeroSection() {
  const content = home.hero;

  return (
    <section className="home-hero relative overflow-hidden bg-cream bg-cover bg-center bg-no-repeat lg:bg-[length:100%_100%]">
      <img
        src={heroBackground}
        alt=""
        aria-hidden="true"
        className="pointer-events-none opacity-[10%] absolute inset-0 h-full w-full object-cover lg:object-fill"
      />
      <div className="home-hero-content relative z-10 mx-auto w-full max-w-[1440px] px-6 pt-7 pb-3 sm:px-10 sm:pt-9 sm:pb-4 lg:px-14 lg:pt-7 lg:pb-2 xl:px-16">
        <div className="home-hero-grid grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-6 xl:gap-10">
          <div className="lg:col-span-5 lg:pr-2">
            <div className="mb-4 flex items-center gap-3 sm:mb-5">
              <span
                className="h-[1.5px] w-6 flex-none bg-brand-red"
                aria-hidden="true"
              />
              <p className="text-[0.72rem] font-semibold tracking-[0.18em] text-brand-red uppercase">
                {content.eyebrow}
              </p>
            </div>

            <h1 className="max-w-[600px] font-serif text-[2.45rem] leading-[1.12] font-normal tracking-[-0.02em] text-ink sm:text-[3rem] lg:text-[3.1rem] xl:text-[3.5rem]">
              {content.title}{' '}
              <em className="font-serif font-normal italic text-accent-red">
                {content.highlight}
              </em>
            </h1>

            <p className="home-hero-description mt-5 mb-7 max-w-[465px] text-[0.94rem] leading-[1.64] text-body">
              {content.description}
            </p>

            <Link
              to={content.buttonUrl}
              className="home-hero-cta inline-flex min-h-[46px] items-center gap-2.5 rounded-full bg-action-red px-7 py-3 text-sm font-medium text-paper shadow-[0_6px_18px_rgba(191,0,19,0.22)] transition-colors hover:bg-deep-red focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-brand-red"
            >
              <span>{content.buttonText}</span>
              <ArrowRight size={17} strokeWidth={2} aria-hidden="true" />
            </Link>
          </div>

          <div className="home-hero-visual lg:col-span-7">
            <div className="home-hero-visual-inner relative mx-auto w-full max-w-[560px] lg:ml-auto lg:mr-0 lg:max-w-[620px] xl:max-w-[680px]">
              <div className="hero-image relative aspect-[1.32/1] overflow-hidden rounded-tl-[72px] rounded-tr-none rounded-br-none rounded-bl-none bg-beige shadow-[0_14px_38px_rgba(37,35,31,0.1)] sm:rounded-tl-[120px] lg:max-h-[calc(100svh-210px)] lg:rounded-tl-[155px] xl:rounded-tl-[175px]">
                <HeroImageCarousel slides={content.slides} />

                <div
                  aria-hidden="true"
                  className="home-hero-goodness pointer-events-none absolute right-3.5 bottom-3.5 flex h-[76px] w-[76px] flex-col items-center justify-center rounded-full border border-white/85 p-1.5 text-center text-paper ring-1 ring-white/55 ring-offset-[3px] ring-offset-transparent backdrop-blur-[2px] sm:right-4 sm:bottom-4 sm:h-[84px] sm:w-[84px] lg:h-[88px] lg:w-[88px]"
                >
                  <span className="font-serif text-[1.05rem] leading-none sm:text-[1.25rem]">
                    100%
                  </span>
                  <span className="mt-1 text-[0.42rem] leading-[1.2] font-medium tracking-[0.12em] uppercase sm:text-[0.48rem]">
                    Wholesome
                    <br />
                    Goodness
                  </span>
                </div>
              </div>

              <div
                aria-hidden="true"
                className="home-hero-pack pointer-events-none absolute bottom-3 -left-2 z-20 w-[118px] -rotate-[3deg] overflow-hidden rounded-xl bg-[#fdfaf3] shadow-[0_18px_36px_rgba(37,35,31,0.26)] sm:bottom-4 sm:-left-6 sm:w-[140px] lg:bottom-5 lg:-left-9 lg:w-[146px] xl:-left-10 xl:w-[154px]"
              >
                <div className="h-1.5 w-full bg-action-red" />

                <div className="flex flex-col items-center px-3 pt-2.5 pb-9 text-center sm:pt-3 sm:pb-11">
                  <span className="grid h-6 w-6 place-items-center rounded-full bg-action-red font-serif text-xs leading-none text-paper sm:h-7 sm:w-7 sm:text-sm">
                    E
                  </span>
                  <span className="mt-1.5 font-sans text-[0.78rem] font-bold tracking-[0.18em] text-maroon sm:text-[0.9rem]">
                    ESSRA
                  </span>
                  <span className="mt-0.5 text-[0.34rem] tracking-[0.12em] text-ink/70 uppercase sm:text-[0.4rem]">
                    It&apos;s your healthy food
                  </span>
                </div>

                <div className="relative bg-deep-red px-3 pt-2 pb-3 text-center sm:pb-3.5">
                  <div className="pointer-events-none absolute -top-7 left-1/2 h-14 w-[150%] -translate-x-1/2 rounded-t-[100%] bg-deep-red sm:-top-8 sm:h-16" />

                  <div className="relative z-10 mx-auto -mt-10 mb-2 h-14 w-14 overflow-hidden rounded-full border-[3px] border-white bg-cream shadow-sm sm:-mt-11 sm:mb-2 sm:h-[72px] sm:w-[72px] lg:h-[78px] lg:w-[78px]">
                    <img
                      src={content.image}
                      alt=""
                      className="h-full w-full object-cover object-top"
                    />
                  </div>

                  <div className="relative z-10">
                    <p className="font-serif text-[0.68rem] leading-tight text-white sm:text-[0.82rem]">
                      Whole Wheat
                    </p>
                    <p className="font-serif text-[0.82rem] leading-tight font-medium text-chapati-gold sm:text-[0.98rem]">
                      Chapati
                    </p>
                    <p className="mt-1 text-[0.38rem] tracking-[0.06em] text-white/90 sm:text-[0.44rem]">
                      Soft • Fresh • Wholesome
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <ProductBenefitsSection />
      <a
        href="#categories-heading"
        className={storefrontClasses(
          'hero-scroll-cue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red',
        )}
      >
        Scroll to discover
      </a>
    </section>
  );
}
