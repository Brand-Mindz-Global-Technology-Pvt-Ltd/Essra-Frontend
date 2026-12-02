import { home } from '@/data/home.data';

export default function ProductBenefitsSection() {
  return (
    <div className="relative z-10" aria-label="Product benefits">
      <div className="mx-auto w-full max-w-[1360px] px-6 sm:px-10 lg:px-14 xl:px-16">
        <ul className="m-0 grid list-none grid-cols-2 gap-x-4 gap-y-5 py-5 sm:py-6 md:grid-cols-4 md:gap-6 lg:py-7">
          {home.benefits.map(({ label, image, icon: Icon }) => (
            <li
              key={label}
              className="flex items-center justify-center gap-3 font-usp text-[1.125rem] leading-tight font-medium text-usp sm:text-[1.375rem] lg:text-[1.625rem]"
            >
              {image ? (
                <img
                  src={image}
                  alt=""
                  width="38"
                  height="38"
                  className="h-8 w-8 flex-none object-contain sm:h-9 sm:w-9 lg:h-10 lg:w-10"
                />
              ) : (
                <Icon
                  size={38}
                  strokeWidth={1.4}
                  className="h-8 w-8 flex-none text-maroon sm:h-9 sm:w-9 lg:h-10 lg:w-10"
                  aria-hidden="true"
                />
              )}
              <span>{label}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
