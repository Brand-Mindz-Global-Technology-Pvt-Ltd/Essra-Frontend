import { useSearchParams } from 'react-router-dom';
import CategoryCard from '@/components/ui/CategoryCard';
import { useEffect, useState } from 'react';
import { catalogClient } from '@/lib/http/catalogClient';
import { home } from '@/data/home.data';

export default function ShopByCategorySection() {
  const [params] = useSearchParams();
  const [state, setState] = useState({ items: [], loading: true, error: '' });
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    const refresh = () => setRevision(value => value + 1);
    window.addEventListener('focus', refresh);
    window.addEventListener('essra:catalog-updated', refresh);
    return () => {
      window.removeEventListener('focus', refresh);
      window.removeEventListener('essra:catalog-updated', refresh);
    };
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    Promise.resolve().then(() => {
      if (controller.signal.aborted) throw new DOMException('Cancelled', 'AbortError');
      return catalogClient.categories(controller.signal);
    }).then(items => {
      if (!controller.signal.aborted) setState({ items, loading: false, error: '' });
    }).catch(error => {
      if (!controller.signal.aborted) setState({ items: [], loading: false, error: error.message });
    });
    return () => controller.abort();
  }, [revision]);
  return (
    <section
      className="shop-categories border-b border-line/60 bg-section-warm bg-linear-to-b from-section-warm to-cream py-10 sm:py-12"
      aria-labelledby="categories-heading"
    >
      <div className="mx-auto w-full max-w-[var(--page-max)] px-6 sm:px-10 lg:px-14 xl:px-16">
        <h2
          id="categories-heading"
          className="flex items-center justify-center gap-4 font-sans text-sm font-bold tracking-[0.2em] text-brand-red uppercase sm:gap-6 sm:text-base"
        >
          <span className="h-px w-8 bg-accent-red sm:w-14" aria-hidden="true" />
          <span>{home.categoryHeading}</span>
          <span className="h-px w-8 bg-accent-red sm:w-14" aria-hidden="true" />
        </h2>

        {state.loading && <p role="status" className="pt-7 text-center text-sm">Loading categories...</p>}
        {state.error && <div role="alert" className="pt-7 text-center text-sm text-brand-red"><p>{state.error}</p><button type="button" onClick={() => setRevision(value => value + 1)} className="mt-2 underline">Try again</button></div>}
        {!state.loading && !state.error && !state.items.length && <p className="pt-7 text-center text-sm text-body">Categories will be available soon.</p>}
        <div className="shop-categories-grid grid grid-cols-2 gap-4 pt-7 sm:grid-cols-4 lg:grid-cols-8 lg:gap-3">
          {state.items.map((category) => (
            <CategoryCard
              key={category.slug}
              category={category}
              active={category.slug === params.get('category')}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
