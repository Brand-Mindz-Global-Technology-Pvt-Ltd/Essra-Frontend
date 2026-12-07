import { useRef } from 'react';
import { ChevronFirst, ChevronLast, Star } from 'lucide-react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { A11y, Keyboard } from 'swiper/modules';
import { home } from '@/data/home.data';
import 'swiper/css';

export default function TestimonialsSection() {
  const swiperRef = useRef(null);
  const content = home.testimonials;

  return (
    <section
      className="bg-section-warm bg-linear-to-b from-section-warm to-cream pt-14 pb-4 sm:pt-16 sm:pb-5 lg:pt-20 lg:pb-6"
      aria-labelledby="testimonials-heading"
    >
      <div className="mx-auto w-full max-w-[var(--page-max)] px-6 sm:px-10 lg:px-14 xl:px-16">
        <div className="flex items-center justify-between gap-4">
          <h2
            id="testimonials-heading"
            className="font-dm-text text-[2.2rem] leading-[1.12] font-normal tracking-[-0.015em] text-section-title sm:text-[2.75rem] lg:text-[3.1rem]"
          >
            {content.title}{' '}
            <em className="font-dm-text font-normal italic text-accent-red">
              {content.highlight}
            </em>
          </h2>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                const swiper = swiperRef.current;
                if (!swiper) return;
                if (swiper.isBeginning) {
                  swiper.slideTo(content.items.length - 1);
                } else {
                  swiper.slidePrev();
                }
              }}
              aria-label="Previous testimonial"
              className="grid h-10 w-10 place-items-center rounded-full border border-neutral-400 bg-transparent text-neutral-400 transition-colors hover:border-black hover:text-black focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand-red"
            >
              <ChevronFirst size={17} strokeWidth={1.8} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => {
                const swiper = swiperRef.current;
                if (!swiper) return;
                if (swiper.isEnd) {
                  swiper.slideTo(0);
                } else {
                  swiper.slideNext();
                }
              }}
              aria-label="Next testimonial"
              className="grid h-10 w-10 place-items-center rounded-full border border-neutral-400 bg-transparent text-neutral-400 transition-colors hover:border-black hover:text-black focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand-red"
            >
              <ChevronLast size={17} strokeWidth={1.8} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div
          className="mt-8 sm:mt-10"
          role="region"
          aria-roledescription="carousel"
          aria-label="Customer testimonials"
        >
          <Swiper
            className="pt-2! pb-6!"
            modules={[A11y, Keyboard]}
            keyboard={{ enabled: true, onlyInViewport: true }}
            spaceBetween={20}
            slidesPerView={1.15}
            breakpoints={{
              640: { slidesPerView: 2.1 },
              1024: { slidesPerView: 3.35 },
            }}
            onSwiper={(swiper) => {
              swiperRef.current = swiper;
            }}
            a11y={{ enabled: true, containerMessage: 'Customer testimonials' }}
          >
            {content.items.map((item) => (
              <SwiperSlide key={item.id} className="h-auto">
                <figure className="flex h-full flex-col justify-between rounded-2xl border border-line/80 bg-paper p-6 shadow-[0_10px_10px_-4px_rgba(37,35,31,0.24)] sm:p-7">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div
                        className="flex items-center gap-1"
                        aria-label={`${item.rating} out of 5 stars`}
                      >
                        {Array.from({ length: item.rating }).map((_, idx) => (
                          <Star
                            key={idx}
                            size={16}
                            className="fill-gold text-gold"
                            aria-hidden="true"
                          />
                        ))}
                      </div>
                      <svg
                        viewBox="0 0 24 24"
                        className="h-5 w-5 flex-none fill-current text-[#424242]"
                        aria-hidden="true"
                        focusable="false"
                      >
                        <path d="M10 3H5L1 11v10h9V11H6l4-8Zm13 0h-5l-4 8v10h9V11h-4l4-8Z" />
                      </svg>
                    </div>

                    <blockquote className="mt-5 font-usp text-base font-normal leading-[1.5] text-testimonial-copy sm:text-lg">
                      {item.quote}
                    </blockquote>
                  </div>

                  <figcaption className="mt-6">
                    <span className="block font-dm-display text-base font-normal text-testimonial-author">
                      {item.author}
                    </span>
                    <span className="mt-0.5 block font-dm-text text-xs italic text-testimonial-author">
                      {item.role}
                    </span>
                  </figcaption>
                </figure>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </div>
    </section>
  );
}
