import { Info, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { navigation } from '@/data/navigation.data';

const linkClass =
  'flex min-h-11 w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-ink transition-colors hover:bg-signature-bg hover:text-brand-red focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red';

export default function MobileMenu({ onNavigate }) {
  return (
    <div
      id="mobile-navigation"
      className="pointer-events-none absolute inset-x-0 top-full z-30"
    >
      <div className="mx-auto w-full max-w-[var(--page-max)] px-6 sm:px-10 lg:px-14 xl:px-16">
        <div className="pointer-events-auto mt-2 ml-auto max-h-[75dvh] w-[240px] max-w-full overflow-y-auto rounded-2xl border border-product-border bg-paper p-3 font-manrope text-ink shadow-[0_12px_30px_rgb(37_35_31/0.12)]">
          <nav
            aria-label="Mobile shopping navigation"
            className="mb-4 border-b border-product-border pb-3 lg:hidden"
          >
            {navigation.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                onClick={onNavigate}
                className={linkClass}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <nav aria-label="About and contact">
            <p className="px-3 pb-2 text-xs font-semibold tracking-[0.12em] text-brand-red uppercase">
              Discover ESSRA
            </p>
            <Link to="/about" onClick={onNavigate} className={linkClass}>
              <Info size={18} aria-hidden="true" />
              About Us
            </Link>
            <Link to="/contact" onClick={onNavigate} className={linkClass}>
              <Phone size={18} aria-hidden="true" />
              Contact Us
            </Link>
          </nav>
        </div>
      </div>
    </div>
  );
}
