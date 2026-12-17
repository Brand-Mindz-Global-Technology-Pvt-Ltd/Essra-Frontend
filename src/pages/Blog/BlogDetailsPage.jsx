import { ChevronRight } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import SEO from '@/components/common/SEO';
import { blogArticles } from '@/data/blog.data';
import NotFound from '@/pages/NotFound/NotFound';
import ArticleHero from './sections/ArticleHero';
import ArticleBody from './sections/ArticleBody';
import RelatedArticles from './sections/RelatedArticles';

export default function BlogDetailsPage() {
  const { slug } = useParams();
  const article = blogArticles.find((item) => item.slug === slug);
  if (!article) return <NotFound />;

  return (
    <>
      <SEO title={`${article.heading} ${article.highlight} | ESSRA Food Journal`} description={article.description} />
      <nav aria-label="Breadcrumb" className="min-h-[50px] bg-[#fbfbf9] px-6 font-dm-sans text-[13px] text-[#242422] sm:px-[33px]">
        <ol className="flex min-h-[50px] flex-wrap items-center gap-2">
          <li>
            <Link to="/" aria-label="Home" className="inline-flex items-center py-3 text-[#741b1e] focus-visible:outline-2 focus-visible:outline-offset-4">
              <svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2 1 12h4v10h5v-7h4v7h5V12h4L12 2Z" /></svg>
            </Link>
          </li>
          <li aria-hidden="true"><ChevronRight size={13} className="text-[#c9aaa3]" /></li>
          <li><Link to="/#food-journal" className="inline-flex py-3 text-[#741b1e] hover:underline focus-visible:outline-2 focus-visible:outline-offset-4">Blogs</Link></li>
          <li aria-hidden="true"><ChevronRight size={13} className="text-[#c9aaa3]" /></li>
          <li aria-current="page">Article Details</li>
        </ol>
      </nav>
      <article aria-labelledby="article-heading" className="bg-[#faf9f6] px-5 pt-[10px] pb-3 sm:px-8">
        <ArticleHero article={article} />
        <ArticleBody content={article.content} article={article} />
      </article>
      <RelatedArticles currentSlug={article.slug} />
    </>
  );
}
