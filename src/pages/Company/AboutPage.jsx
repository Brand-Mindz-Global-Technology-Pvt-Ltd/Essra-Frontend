import { Link } from 'react-router-dom';
import { ChevronRight, Compass, Sunrise, UserRound } from 'lucide-react';
import SEO from '@/components/common/SEO';
import journeyPhoto from '@/assets/home/Group 1437256993.webp';
import GoldenJourneySection from './sections/GoldenJourneySection';

export default function AboutPage() {
  return (
    <div className="bg-[#fbfbf9] font-manrope text-[#202020]">
      <SEO
        title="About Us | ESSRA"
        description="Discover ESSRA’s journey, rooted in South Indian culinary heritage and traditional flavours for everyday goodness."
      />
      <nav
        aria-label="Breadcrumb"
        className="mx-auto flex min-h-[60px] w-full max-w-[var(--page-max)] items-center gap-2 px-6 text-[13px] sm:px-7"
      >
        <Link
          to="/"
          aria-label="Home"
          className="text-[#741b1e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#bf0013]"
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
        <span aria-current="page">About Us</span>
      </nav>
      <section
        aria-labelledby="about-journey-heading"
        className="bg-[linear-gradient(to_bottom,#fbf9f7_0%,#fbfbf9_100%)] pt-8 pb-12 sm:pt-10 sm:pb-14"
      >
        <div className="mx-auto w-full max-w-[var(--page-max)] px-6 sm:px-10 lg:px-14 xl:px-16">
          <header className="flex flex-col justify-between gap-4 border-b border-[#e8dec8] pb-5 sm:flex-row sm:items-end">
            <div>
              <p className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.12em] text-[#8c1116] before:h-px before:w-4 before:bg-[#8c1116]">
                SOUTH INDIAN CULINARY HERITAGE
              </p>
              <h1
                id="about-journey-heading"
                className="mt-2 font-dm-text text-[clamp(1.9rem,3vw,2.75rem)] leading-tight"
              >
                Our Journey at <em className="text-[#e91d23]">ESSRA</em>
              </h1>
            </div>
            <p className="font-dm-text text-[clamp(2.75rem,4.8vw,4.25rem)] leading-none italic text-[#e91d23]">
              Since 1990
            </p>
          </header>
          <div className="mt-9 grid items-center gap-10 md:grid-cols-[0.82fr_1.05fr] lg:gap-14 xl:gap-16">
            <div className="min-w-0">
              <h2 className="font-dm-text text-[clamp(1.7rem,2.5vw,2.5rem)] leading-[1.28]">
                From Traditional Flavours
                <br className="hidden lg:block" /> to{' '}
                <em className="text-[#e91d23]">Everyday Goodness.</em>
              </h2>
              <div className="mt-4 space-y-4 text-sm leading-[1.7] text-[#68635f] lg:text-[15px]">
                <p>
                  ESSRA’s journey began with a passion for authentic South
                  Indian flavours and a commitment to quality food. Building on
                  decades of experience in food preparation and manufacturing,
                  our products bring together traditional recipes, carefully
                  selected ingredients and modern convenience.
                </p>
                <p>
                  From authentic masala blends to ready-to-cook mixes and
                  everyday pantry essentials, our purpose is to make traditional
                  food simple and accessible for today’s families.
                </p>
              </div>
              <blockquote className="mt-3 border-t border-[#e8dec8] pt-3 font-dm-text text-xl italic text-[#bf0013] lg:text-[22px]">
                “Healthy. Nutritive. Truly Delicious.”
              </blockquote>
            </div>
            <div className="relative mr-3 mb-5 ml-3 md:ml-0">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-3 -right-3 bottom-3 left-3 rounded-t-[24px] border border-[#d9bd87]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-3 -left-3 h-[40%] w-[35%] rounded-bl-[22px] border-b-2 border-l-2 border-[#d7b7b8]"
              />
              <img
                src={journeyPhoto}
                alt="Traditional Indian spices and fresh ingredients arranged on a light wooden surface"
                width="900"
                height="650"
                className="relative h-[310px] w-full rounded-t-[24px] rounded-bl-[24px] object-cover sm:h-[380px] md:h-[390px] xl:h-[460px]"
              />
              <div className="absolute -bottom-5 left-4 flex max-w-[calc(100%_-_1rem)] items-center gap-4 rounded-[10px] border border-[#e3816e] bg-[#cf1d22] px-5 py-3 text-white sm:left-7">
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#c6a15b"
                  strokeWidth="1.2"
                  aria-hidden="true"
                  className="shrink-0"
                >
                  <circle cx="12" cy="12" r="10" />
                  <path d="m12 4 3 5 5 3-5 3-3 5-3-5-5-3 5-3 3-5Z" />
                  <circle cx="12" cy="12" r="3.5" />
                </svg>
                <div>
                  <p className="text-[9px] font-bold tracking-[0.15em] text-[#d8b46c]">
                    EST. 1990
                  </p>
                  <p className="font-dm-text text-sm leading-snug sm:text-base">
                    100% Natural &amp; Stone-Milled
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section
        aria-labelledby="about-purpose-heading"
        className="bg-[linear-gradient(to_bottom,#fbf9f7_0%,#fbfbf9_100%)] px-6 pt-8 pb-10 sm:px-10 sm:pb-12 lg:px-14 xl:px-16"
      >
        <div className="mx-auto w-full max-w-[var(--page-max)]">
          <h2
            id="about-purpose-heading"
            className="text-center font-dm-text text-[clamp(1.9rem,3vw,2.75rem)] leading-tight text-[#202020]"
          >
            Our Purpose. <em className="text-[#e91d23]">Our Promise.</em>
          </h2>
          <div className="mx-auto mt-8 grid max-w-[1200px] gap-7 md:mt-10 md:grid-cols-2 md:gap-0">
            <article className="min-w-0 border-b border-[#eeece7] pb-7 md:border-r md:border-b-0 md:pr-10 md:pb-0 lg:pr-12">
              <Compass
                size={23}
                strokeWidth={1.6}
                aria-hidden="true"
                className="mb-4 text-[#e91d23]"
              />
              <h3 className="font-dm-text text-2xl leading-tight text-[#202020]">
                Our Mission
              </h3>
              <p className="mt-3 text-[13px] leading-[1.55] text-[#68635f] lg:text-sm">
                To help families enjoy wholesome, authentic Indian meals every
                day by crafting 100% natural, preservative-free staples and
                ready-to-cook mixes. We bring traditional flavours, quality
                ingredients and everyday convenience together, making nutritious
                home cooking simple and enjoyable.
              </p>
            </article>
            <article className="min-w-0 md:pl-10 lg:pl-12">
              <Sunrise
                size={23}
                strokeWidth={1.6}
                aria-hidden="true"
                className="mb-4 text-[#e91d23]"
              />
              <h3 className="font-dm-text text-2xl leading-tight text-[#202020]">
                Our Vision
              </h3>
              <p className="mt-3 text-[13px] leading-[1.55] text-[#68635f] lg:text-sm">
                To be Europe’s most trusted bridge to traditional Indian
                nourishment by supporting local farmers, preserving traditional
                stone-milling practices and making honest food accessible. We
                aspire to bring the richness of Indian food traditions into
                every home.
              </p>
            </article>
          </div>
        </div>
      </section>
      <section
        aria-labelledby="about-founders-heading"
        className="bg-[linear-gradient(to_bottom,#fbf9f7_0%,#fbfbf9_100%)] px-6 pt-8 pb-12 sm:px-10 sm:pb-16"
      >
        <h2
          id="about-founders-heading"
          className="text-center font-dm-text text-[clamp(1.9rem,3vw,2.75rem)] leading-tight text-[#202020]"
        >
          Meet Our <em className="text-[#e91d23]">Founders</em>
        </h2>
        <div className="mx-auto mt-10 grid max-w-[740px] justify-center gap-7 sm:mt-16 sm:grid-cols-2 sm:gap-[46px]">
          {[
            { name: 'V. S. Ravindran', role: 'FOUNDER' },
            { name: 'R. Indira', role: 'CO - FOUNDER' },
          ].map((founder) => (
            <figure
              key={founder.name}
              className="relative w-full max-w-[347px] overflow-hidden rounded-[22px] border border-[#e8dec8] bg-white p-[13px] pb-9"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 right-0 h-32 w-32 bg-[repeating-radial-gradient(circle_at_100%_0%,transparent_0px,transparent_28px,#eee6dc_29px,transparent_30px)]"
              />
              <div
                role="img"
                aria-label={`Portrait of ${founder.name} to be supplied`}
                className="relative flex h-[380px] w-full items-center justify-center rounded-[28px] bg-[linear-gradient(to_bottom,#e4d6c7_0%,#cbb9a6_100%)] sm:h-[425px]"
              >
                <UserRound
                  size={100}
                  strokeWidth={1}
                  className="text-[#8c7560]/50"
                  aria-hidden="true"
                />
              </div>
              <figcaption className="relative mt-3 px-1.5">
                <div className="flex items-center justify-between gap-4">
                  <h3 className="font-dm-text text-[23px] leading-tight text-[#242021]">
                    {founder.name}
                  </h3>
                  <span
                    aria-hidden="true"
                    className="mt-4 h-px w-8 shrink-0 bg-[#dec2c3]"
                  />
                </div>
                <p className="mt-1.5 font-manrope text-xs font-semibold tracking-[0.12em] text-[#bf0013]">
                  {founder.role}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>
        <div className="mx-auto mt-10 grid max-w-[850px] gap-7 border-t border-[#dfcda8] pt-5 md:grid-cols-[0.75fr_1.1fr] md:gap-10">
          <figure className="min-w-0">
            <span
              aria-hidden="true"
              className="block h-16 font-dm-text text-[76px] leading-none text-[#c32928]"
            >
              “
            </span>
            <blockquote className="mt-2 max-w-[330px] font-dm-text text-[clamp(1.5rem,2.2vw,1.85rem)] leading-[1.2] italic text-[#bf0013]">
              Healthy food should never compromise on taste..
            </blockquote>
            <figcaption className="mt-5 text-[10px] font-bold tracking-[0.12em] text-[#5a534e]">
              – SHARED LEADERSHIP &amp; HERITAGE
            </figcaption>
          </figure>
          <div className="space-y-4 text-[13px] leading-[1.7] text-[#5a534e]">
            <p>
              The journey began in 1990 when Mr. V. S. Ravindran entered the
              food manufacturing industry with a vision to bring authentic South
              Indian flavours into everyday kitchens.
            </p>
            <p>
              Starting with traditional masala powders and over 50 spice blends,
              he built a reputation for purity, aroma and consistent quality.
            </p>
            <p>
              In 2005, he established Siva Sakthi Food Products, marking an
              important milestone in the company’s manufacturing journey.
            </p>
            <p>
              With years of industry experience and a commitment to traditional
              food preparation, ESSRA continues to bring authentic flavours and
              modern convenience together.
            </p>
          </div>
        </div>
      </section>
      <GoldenJourneySection />
    </div>
  );
}
