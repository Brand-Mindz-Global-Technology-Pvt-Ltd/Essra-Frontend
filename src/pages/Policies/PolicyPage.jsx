import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import SEO from '@/components/common/SEO';
import policyPages from '@/data/policies.data.json';
import { policyNavigation } from '@/data/policyLinks';

function PolicyBlocks({ blocks }) {
  const groups = [];
  for (const block of blocks) {
    if (block.type === 'list-item') {
      if (groups.at(-1)?.type !== 'list')
        groups.push({ type: 'list', items: [] });
      groups.at(-1).items.push(block.text);
    } else groups.push(block);
  }
  return groups.map((block, index) =>
    block.type === 'list' ? (
      <ul
        key={index}
        className="list-disc space-y-3 pl-5 marker:text-brand-red"
      >
        {block.items.map((text, i) => (
          <li key={i}>{text}</li>
        ))}
      </ul>
    ) : (
      <p key={index}>{block.text}</p>
    ),
  );
}

export default function PolicyPage({ policyKey }) {
  const policy = policyPages.find((page) => page.key === policyKey);
  if (!policy) return null;
  return (
    <section className="bg-linear-to-b from-section-warm to-cream py-9 font-manrope text-ink sm:py-14">
      <SEO title={`${policy.title} | ESSRA`} description={policy.intro[0]} />
      <div className="mx-auto w-full max-w-[var(--page-max)] px-6 sm:px-10 lg:px-14 xl:px-16">
        <Link
          to="/"
          className="inline-flex min-h-10 items-center gap-2 text-sm text-body hover:text-brand-red focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back to ESSRA
        </Link>
        <header className="mt-5 border-b border-product-border pb-7 sm:pb-10">
          <p className="text-xs font-semibold tracking-[0.14em] text-brand-red uppercase">
            ESSRA policies
          </p>
          <h1 className="mt-3 font-dm-text text-[clamp(2rem,4vw,3.5rem)] leading-tight">
            {policy.title}
          </h1>
        </header>
        <div className="mt-8 grid items-start gap-8 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-12">
          <aside className="rounded-2xl border border-product-border bg-paper p-5 lg:sticky lg:top-6">
            <nav aria-label="Policy pages" className="grid gap-1">
              <p className="mb-3 text-xs font-semibold tracking-[0.1em] text-brand-red uppercase">
                Our policies
              </p>
              {policyNavigation.map((page) => (
                <Link
                  key={page.key}
                  to={page.path}
                  aria-current={page.key === policy.key ? 'page' : undefined}
                  className={`rounded-lg px-3 py-2.5 text-sm leading-relaxed transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red ${page.key === policy.key ? 'bg-signature-bg font-semibold text-deep-red' : 'text-body hover:bg-cream hover:text-brand-red'}`}
                >
                  {page.title}
                </Link>
              ))}
            </nav>
            <Link
              to="/contact"
              className="mt-5 inline-flex min-h-10 items-center gap-2 border-t border-product-border pt-4 text-sm font-semibold text-brand-red"
            >
              Contact Us
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </aside>
          <article className="min-w-0 rounded-2xl border border-product-border bg-paper p-6 shadow-[0_6px_24px_rgb(37_35_31/0.03)] sm:p-9 lg:p-10">
            <div className="max-w-[75ch] space-y-5 text-sm leading-[1.85] text-body sm:text-base">
              {policy.intro.map((text, index) => (
                <p key={index}>{text}</p>
              ))}
              <nav
                aria-label="On this page"
                className="rounded-xl border border-product-border bg-section-warm p-5"
              >
                <p className="mb-3 text-xs font-semibold tracking-[0.1em] text-brand-red uppercase">
                  On this page
                </p>
                <ol className="grid gap-2 sm:grid-cols-2">
                  {policy.sections.map((section, index) => (
                    <li key={index}>
                      <a
                        href={`#${policy.key}-section-${index + 1}`}
                        className="text-sm text-deep-red underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-brand-red"
                      >
                        {section.heading}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
              {policy.sections.map((section, index) => (
                <section
                  key={index}
                  id={`${policy.key}-section-${index + 1}`}
                  className="scroll-mt-8 border-t border-product-border pt-6 first:border-0"
                >
                  <h2 className="mb-4 font-dm-text text-2xl font-normal leading-snug text-ink sm:text-[1.75rem]">
                    {section.heading}
                  </h2>
                  <div className="space-y-3">
                    <PolicyBlocks blocks={section.blocks} />
                  </div>
                </section>
              ))}
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
