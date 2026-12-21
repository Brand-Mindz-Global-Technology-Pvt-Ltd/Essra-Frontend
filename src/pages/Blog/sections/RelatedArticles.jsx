import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, ChevronFirst, ChevronLast } from 'lucide-react';
import { Link } from 'react-router-dom';
import { blogArticles } from '@/data/blog.data';
import { catalogClient } from '@/lib/http/catalogClient';

export default function RelatedArticles({ currentSlug }) {
  const [remoteArticles, setRemoteArticles] = useState([]);
  useEffect(() => {
    const controller = new AbortController();
    catalogClient.blogs(controller.signal).then(setRemoteArticles).catch(() => {});
    return () => controller.abort();
  }, []);
  const articles = useMemo(() => {
    const merged = new Map();
    for (const article of [...remoteArticles, ...blogArticles]) if (!merged.has(article.slug)) merged.set(article.slug, article);
    return [...merged.values()].filter((article) => article.relatedStory && article.slug !== currentSlug);
  }, [currentSlug, remoteArticles]);
  const track = useRef(null);
  const [edges, setEdges] = useState({ previous: false, next: false });

  function updateEdges() {
    const element = track.current;
    if (!element) return;
    setEdges({ previous: element.scrollLeft > 1, next: element.scrollLeft + element.clientWidth < element.scrollWidth - 1 });
  }

  useEffect(() => {
    updateEdges();
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateEdges) : null;
    if (track.current) observer?.observe(track.current);
    window.addEventListener('resize', updateEdges);
    return () => { observer?.disconnect(); window.removeEventListener('resize', updateEdges); };
  }, [articles]);

  function move(direction) {
    const element = track.current;
    const card = element?.firstElementChild;
    if (!card) return;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    element.scrollBy({ left: direction * (card.getBoundingClientRect().width + 24), behavior: reducedMotion ? 'auto' : 'smooth' });
  }

  if (!articles.length) return null;
  const arrowClass = 'inline-flex size-10 items-center justify-center rounded-full border border-[#555450] text-[#454440] transition-colors hover:bg-[#f0eae3] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#741b1e] disabled:cursor-default disabled:border-[#b7b6b2] disabled:text-[#aaa9a5] disabled:hover:bg-transparent';

  return (
    <section aria-labelledby="related-journal-heading" className="bg-[#faf9f6] px-5 pt-6 pb-8 sm:px-8">
      <div className="mx-auto w-full max-w-[1320px]">
        <div className="mb-6 flex items-center justify-between gap-4">
          <h2 id="related-journal-heading" className="font-dm-text text-[26px] leading-[1.2] font-normal text-[#252522] sm:text-[30px]">
            More From Our <em className="font-normal text-[#f01823]">Food Journal.</em>
          </h2>
          <div className="flex shrink-0 gap-4">
            <button type="button" aria-label="Previous journal articles" aria-controls="related-journal-track" disabled={!edges.previous} onClick={() => move(-1)} className={arrowClass}><ChevronFirst size={18} /></button>
            <button type="button" aria-label="Next journal articles" aria-controls="related-journal-track" disabled={!edges.next} onClick={() => move(1)} className={arrowClass}><ChevronLast size={18} /></button>
          </div>
        </div>
        <div id="related-journal-track" ref={track} role="region" aria-label="More food journal articles" tabIndex={0} onScroll={updateEdges} className="flex snap-x snap-mandatory gap-6 overflow-x-auto pb-1 [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#741b1e] [&::-webkit-scrollbar]:hidden">
          {articles.map((article) => (
            <article key={article.slug} className="flex w-[86%] shrink-0 snap-start flex-col overflow-hidden rounded-[11px] border border-[#e5dacb] bg-white sm:w-[calc((100%_-_24px)/2)] lg:w-[calc((100%_-_48px)/3)]">
              <Link to={`/blogs/${article.slug}`} aria-label={`Read ${article.title}`} className="block focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#741b1e]">
                <img src={article.image} alt={article.imageAlt} width="640" height="400" loading="lazy" decoding="async" className="aspect-[1.6] w-full object-cover" />
              </Link>
              <div className="flex flex-1 flex-col px-[19px] pt-2 pb-1 font-poppins">
                <time dateTime={article.publishedAt} className="text-right text-[10px] leading-5 text-[#62514e]">{article.publishedLabel}</time>
                <h3 className="mt-1 font-dm-text text-[17px] leading-[1.3] font-normal text-[#252522]"><Link to={`/blogs/${article.slug}`} className="hover:text-[#bf0013] focus-visible:outline-2 focus-visible:outline-offset-2">{article.title}</Link></h3>
                <p className="mt-2 line-clamp-2 text-[12px] leading-[1.5] text-[#62514e]">{article.description}</p>
                <div className="mt-auto pt-3"><Link to={`/blogs/${article.slug}`} className="flex min-h-9 items-center gap-1.5 border-t border-[#e5ddcf] text-[12px] font-semibold text-[#bf0013] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2" aria-label={`Read full story: ${article.title}`}>Read Full Story <ArrowRight size={13} aria-hidden="true" /></Link></div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
