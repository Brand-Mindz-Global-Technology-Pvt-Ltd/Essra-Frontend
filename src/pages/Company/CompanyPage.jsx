import { Link } from 'react-router-dom';
import { ArrowRight, Mail, MapPin, Phone } from 'lucide-react';
import SEO from '@/components/common/SEO';
import { site } from '@/data/site.data';
import { home } from '@/data/home.data';

export default function CompanyPage({ mode }) {
  const contact = mode === 'contact';
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(site.email);
  return (
    <section className="min-h-[60vh] bg-linear-to-b from-section-warm to-cream py-12 font-manrope text-ink sm:py-16">
      <SEO title={contact ? 'Contact Us' : 'About Us'} />
      <div className="mx-auto w-full max-w-[var(--page-max)] px-6 sm:px-10 lg:px-14 xl:px-16">
        <p className="text-xs font-semibold tracking-[0.14em] text-brand-red uppercase">
          {contact ? 'Contact Us' : 'About ESSRA'}
        </p>
        <h1 className="mt-4 max-w-3xl font-dm-text text-4xl leading-tight sm:text-5xl">
          {contact ? (
            <>
              Get in touch <em className="text-accent-red">with ESSRA.</em>
            </>
          ) : (
            <>
              Tradition you can taste.{' '}
              <em className="text-accent-red">Quality you can trust.</em>
            </>
          )}
        </h1>
        {contact ? (
          <>
            <p className="mt-5 max-w-2xl text-sm leading-relaxed text-body">
              For product and order enquiries, reach our team using the contact
              details below.
            </p>
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {[
                {
                  title: 'Phone',
                  icon: Phone,
                  text: site.phone,
                  href: `tel:${site.phone.replace(/[^+\d]/g, '')}`,
                },
                {
                  title: 'Email',
                  icon: Mail,
                  text: site.email,
                  href: validEmail ? `mailto:${site.email}` : null,
                },
                { title: 'Address', icon: MapPin, text: site.address },
              ].map(({ title, icon: Icon, text, href }) => (
                <div
                  key={title}
                  className="rounded-2xl border border-product-border bg-paper p-7 shadow-[0_6px_20px_rgb(37_35_31/0.03)]"
                >
                  <Icon
                    size={24}
                    className="mb-5 text-brand-red"
                    aria-hidden="true"
                  />
                  <h2 className="font-dm-text text-2xl">{title}</h2>
                  {href ? (
                    <a
                      href={href}
                      className="mt-3 block break-words text-sm leading-relaxed text-deep-red underline-offset-4 hover:underline"
                    >
                      {text}
                    </a>
                  ) : (
                    <p className="mt-3 whitespace-pre-line break-words text-sm leading-relaxed text-body">
                      {text}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="mt-10 grid items-center gap-9 lg:grid-cols-2 lg:gap-14">
            <img
              src={home.introduction.image}
              alt={home.introduction.imageAlt}
              width="900"
              height="750"
              className="h-[300px] w-full rounded-tl-[100px] rounded-br-2xl object-cover sm:h-[400px]"
            />
            <div>
              <p className="text-base leading-relaxed text-body">
                {site.description}
              </p>
              <div className="mt-7 flex flex-wrap gap-4">
                <Link
                  to="/?shop=all#featured-products"
                  className="inline-flex min-h-12 items-center gap-3 rounded-full bg-action-red px-6 py-3 text-sm font-semibold text-paper hover:bg-deep-red"
                >
                  Explore Products
                  <ArrowRight size={18} />
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex min-h-12 items-center gap-3 rounded-full border border-product-border px-6 py-3 text-sm font-semibold text-deep-red hover:bg-signature-bg"
                >
                  Contact Us
                  <ArrowRight size={18} />
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
