import grindingPhoto from '@/assets/home/artisanal_stone_grinding_and_milling_process_fine_textured_vibrant_natural 1.webp';
import spicesPhoto from '@/assets/home/Group 1437256993.webp';
import productsPhoto from '@/assets/home/Group 1437257017.webp';
import familyPhoto from '@/assets/contact/Contact-banner.webp';

const milestones = [
  {
    id: 'roots',
    label: 'MILESTONE 01 · ROOTS',
    year: '1990',
    title: 'Where It All Began',
    description:
      'The journey begins with authentic South Indian masala powders.',
    image: grindingPhoto,
    alt: 'Traditional stone grinding of natural ingredients',
  },
  {
    id: 'craftsmanship',
    label: 'MILESTONE 02 · CRAFTSMANSHIP',
    title: 'Growing Through Quality',
    description:
      'Developing a diverse range of spice blends with a focus on consistency and taste.',
    image: spicesPhoto,
    alt: 'An arrangement of whole spices and fresh ingredients',
  },
  {
    id: 'foundation',
    label: 'MILESTONE 03 · FOUNDATION',
    year: '2005',
    title: 'A New Chapter',
    description: 'Siva Sakthi Food Products is established.',
    image: productsPhoto,
    alt: 'Packaged traditional ESSRA food products and ingredients',
  },
  {
    id: 'present-day',
    label: 'MILESTONE 04 · PRESENT DAY',
    title: 'Continuing the Legacy',
    description:
      'ESSRA brings traditional flavours and convenient food products to modern families.',
    image: familyPhoto,
    alt: 'A mother and child sharing traditional food at home',
  },
];

export default function GoldenJourneySection() {
  return (
    <section
      aria-labelledby="golden-journey-heading"
      className="overflow-hidden bg-[linear-gradient(to_bottom,#fffcf9_0%,#ffffff_100%)] px-6 pt-10 pb-12 font-manrope sm:px-10 sm:pt-12 lg:px-14 xl:px-16"
    >
      <div className="mx-auto w-full max-w-[1200px]">
        <header className="text-center">
          <p className="flex items-center justify-center gap-2 text-xs font-bold tracking-[0.1em] text-[#741b1e] before:h-px before:w-3 before:bg-[#741b1e]">
            THE GOLDEN JOURNEY
          </p>
          <h2
            id="golden-journey-heading"
            className="mt-4 font-dm-text text-[clamp(2rem,3.7vw,3.5rem)] leading-[1.2] text-[#202020]"
          >
            From Tradition to Trust{' '}
            <em className="text-[#e91d23]">Since 1990</em>
          </h2>
        </header>
        <div className="relative mt-12 sm:mt-16 lg:mt-20">
          <svg
            viewBox="0 0 1000 2000"
            preserveAspectRatio="none"
            fill="none"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hidden h-full w-full md:block"
          >
            <path
              d="M460 300 C650 340 810 435 775 620 C765 720 725 800 660 850 C460 980 180 1000 220 1190 C235 1320 330 1390 460 1430 C700 1500 800 1630 760 1800"
              stroke="#d4b476"
              strokeWidth="2.5"
              strokeDasharray="7 6"
              strokeLinecap="butt"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          <ol className="relative grid gap-14 md:gap-10 lg:gap-16">
            {milestones.map((milestone, index) => {
              const reversed = index % 2 === 1;
              return (
                <li
                  key={milestone.id}
                  className="relative grid items-center gap-7 md:min-h-[420px] md:grid-cols-2 md:gap-10 lg:min-h-[480px] lg:gap-16"
                >
                  <figure
                    className={`relative min-w-0 ${reversed ? 'md:order-2' : ''}`}
                  >
                    {milestone.year && (
                      <div
                        className={`relative ml-4 inline-block rounded-t-[20px] px-4 font-dm-text text-[clamp(2.5rem,4.5vw,4rem)] leading-[1.1] ${milestone.year === '1990' ? 'bg-[#cda65b] text-[#2c2108]' : 'bg-[#741b1e] text-white'}`}
                      >
                        <time dateTime={milestone.year}>{milestone.year}</time>
                      </div>
                    )}
                    {index === 1 && (
                      <p className="relative z-10 mb-2 flex items-baseline justify-end gap-3 pr-1 text-[#741b1e]">
                        <strong className="font-dm-text text-[clamp(2.75rem,4.5vw,4rem)] font-normal leading-none">
                          50+
                        </strong>
                        <span className="font-dm-text text-[clamp(1.25rem,2vw,1.65rem)] italic text-[#bf2c2b]">
                          Spice Blends
                        </span>
                      </p>
                    )}
                    {index === 3 && (
                      <p className="relative z-10 mb-3 text-right font-dm-text text-[clamp(2.75rem,4.5vw,4rem)] leading-none italic text-[#bf2c2b]">
                        Today
                      </p>
                    )}
                    <div
                      className={
                        index === 2
                          ? 'overflow-hidden rounded-tr-[22px] rounded-bl-[22px] border-2 border-[#b88f90] bg-white p-2'
                          : ''
                      }
                    >
                      <img
                        src={milestone.image}
                        alt={milestone.alt}
                        width="900"
                        height={index === 1 ? '900' : '550'}
                        loading="lazy"
                        className={
                          index === 1
                            ? 'ml-auto aspect-square h-auto w-[300px] max-w-full rounded-full border-2 border-[#ba9892] object-cover sm:w-[390px] lg:w-[450px]'
                            : `relative h-[250px] w-full object-cover sm:h-[320px] lg:h-[360px] ${index === 0 ? 'rounded-tr-[22px] rounded-br-[22px] rounded-tl-xl border-2 border-[#ad9155]' : index === 3 ? 'border-2 border-[#d4b476] object-[50%_60%]' : ''}`
                        }
                      />
                      {index === 2 && (
                        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-bl-[18px] border-t border-[#e8dec8] bg-[#fbf9f2] px-4 py-4">
                          <span className="font-dm-text text-lg italic text-[#741b1e] lg:text-xl">
                            Siva Sakthi Food Products
                          </span>
                          <span className="text-xs font-bold tracking-widest text-[#bf2c2b]">
                            EST. 2005
                          </span>
                        </div>
                      )}
                    </div>
                  </figure>
                  <div
                    className={`relative z-10 min-w-0 py-3 ${reversed ? 'md:order-1 md:text-right' : index === 0 ? 'md:pl-8 lg:pl-16 xl:pl-24' : 'md:pl-6 lg:pl-10'}`}
                  >
                    <p className="text-xs font-semibold tracking-[0.02em] text-[#bf2c2b] lg:text-sm">
                      {milestone.label}
                    </p>
                    <h3 className="mt-4 font-dm-text text-[clamp(1.7rem,2.5vw,2.6rem)] leading-tight text-[#202020]">
                      {milestone.title}
                    </h3>
                    <span
                      aria-hidden="true"
                      className={`mt-4 block h-0.5 w-12 ${reversed ? 'md:ml-auto' : ''} ${index === 0 || index === 3 ? 'bg-[#cda65b]' : 'bg-[#741b1e]'}`}
                    />
                    <p className="mt-4 text-[15px] leading-[1.65] text-[#68635f] lg:text-[17px]">
                      {milestone.description}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
