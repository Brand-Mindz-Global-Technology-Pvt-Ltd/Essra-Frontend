import { Mail, MapPin, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { navigation } from '@/data/navigation.data';
import { site, supportLinks } from '@/data/site.data';
import Brand from '@/components/common/Brand';
import fssaiBadge from '@/assets/footer/Fssai.webp';
import paymentBadge from '@/assets/footer/Secure-payment.webp';
import labBadge from '@/assets/footer/Lab-veriified.webp';
import shippingBadge from '@/assets/footer/Allover-india-shipping.webp';
import preservativesBadge from '@/assets/footer/No-added.webp';

const trustBadges = [
  { image: fssaiBadge, label: 'FSSAI' },
  { image: paymentBadge, label: 'Secure payment' },
  { image: labBadge, label: 'Lab verified' },
  { image: shippingBadge, label: 'All over India shipping' },
  { image: preservativesBadge, label: 'No added preservatives' },
];

const FOOTER_SUPPORT_KEYS = [
  'privacy',
  'cookies',
  'terms',
  'refund',
  'shipping',
  'cancellation',
];

const FOOTER_LEGAL_KEYS = ['contact', 'about'];

export default function Footer() {
  const supportColumnLinks = FOOTER_SUPPORT_KEYS.map((key) =>
    supportLinks.find((item) => item.key === key),
  ).filter(Boolean);
  const legalLinks = supportLinks.filter((item) =>
    FOOTER_LEGAL_KEYS.includes(item.key),
  );

  return (
    <footer className="bg-maroon pt-14 font-footer text-white/70 sm:pt-16">
      <div className="mx-auto w-full max-w-[var(--page-max)] px-6 sm:px-10 lg:px-14 xl:px-16">
        <div className="grid grid-cols-1 gap-10 pb-12 sm:grid-cols-2 lg:grid-cols-[1.65fr_0.8fr_0.95fr_1.1fr] lg:gap-10 xl:gap-12">
          <div>
            <Brand variant="footer" />
            <p className="mt-5 max-w-[320px] font-footer text-xs leading-relaxed text-white/70">
              {site.description}
            </p>

            <div
              className="mt-6 flex flex-wrap items-center gap-1.5 sm:flex-nowrap sm:gap-2"
              aria-label="Quality and trust certifications"
            >
              {trustBadges.map(({ image, label }) => (
                <span
                  key={label}
                  className="inline-flex h-8 w-16 flex-none items-center justify-center rounded-md bg-white px-1.5 py-1"
                >
                  <img
                    src={image}
                    alt={label}
                    loading="lazy"
                    decoding="async"
                    className="max-h-6 max-w-full object-contain"
                  />
                </span>
              ))}
            </div>
          </div>

          <div>
            <h2 className="font-footer text-sm font-semibold text-white/70">
              Quick Links
            </h2>
            <ul className="mt-4 space-y-2.5 font-footer text-xs text-white/70">
              {navigation.map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.to}
                    className="transition-colors hover:text-paper hover:underline hover:underline-offset-4 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-paper"
                  >
                    {item.label === 'Blogs' ? 'Blog' : item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="font-footer text-sm font-semibold text-white/70">
              Customer Support
            </h2>
            <ul
              aria-label="Customer Support policies"
              className="mt-4 space-y-2.5 font-footer text-xs text-white/70"
            >
              {supportColumnLinks.map((item) => (
                <li key={item.key}>
                  <Link
                    to={item.to || `/?policy=${item.key}`}
                    className="transition-colors hover:text-paper hover:underline hover:underline-offset-4 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-paper"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="font-footer text-sm font-semibold text-white/70">
              Get In Touch
            </h2>
            <div className="mt-4 space-y-3 font-footer text-xs text-white/70">
              {site.phone && (
                <a
                  href={`tel:${site.phone.replace(/[^+\d]/g, '')}`}
                  className="flex items-center gap-2.5 transition-colors hover:text-paper hover:underline hover:underline-offset-4 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-paper"
                >
                  <Phone
                    size={14}
                    strokeWidth={1.8}
                    className="flex-none text-white/70"
                    aria-hidden="true"
                  />
                  <span>{site.phone}</span>
                </a>
              )}

              {site.email && (
                <a
                  href={`mailto:${site.email}`}
                  className="flex items-center gap-2.5 transition-colors hover:text-paper hover:underline hover:underline-offset-4 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-paper"
                >
                  <Mail
                    size={14}
                    strokeWidth={1.8}
                    className="flex-none text-white/70"
                    aria-hidden="true"
                  />
                  <span>{site.email}</span>
                </a>
              )}

              {site.address && (
                <address className="flex items-start gap-2.5 leading-relaxed not-italic">
                  <MapPin
                    size={14}
                    strokeWidth={1.8}
                    className="mt-0.5 flex-none text-white/70"
                    aria-hidden="true"
                  />
                  <span className="whitespace-pre-line">{site.address}</span>
                </address>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-paper/20 py-5 font-footer text-xs text-white/70 sm:flex-row sm:items-center sm:justify-between">
          <span>
            © 2026 ESSRA Foods Private Limited. All rights reserved.
            &ldquo;It&apos;s your healthy food&rdquo;.
          </span>

          <nav
            aria-label="Company links"
            className="flex flex-wrap items-center gap-6"
          >
            {legalLinks.map((item) => (
              <Link
                key={item.key}
                to={item.to || `/?policy=${item.key}`}
                className="transition-colors hover:text-paper hover:underline hover:underline-offset-4 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-paper"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}
