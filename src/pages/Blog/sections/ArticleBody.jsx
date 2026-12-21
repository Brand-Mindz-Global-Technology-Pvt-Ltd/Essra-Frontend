import ArticlePreparation from './ArticlePreparation';
import ArticleComparison from './ArticleComparison';
import ArticleClosing from './ArticleClosing';
import ArticleFaq from './ArticleFaq';

export default function ArticleBody({ content, article }) {
  if (!content) return null;

  return (
    <div className="mx-auto w-full max-w-[960px] pb-10 font-poppins text-[15px] leading-[1.6] tracking-[0.015em] text-[#62514e] sm:pb-14">
      <div className="mx-0 mt-5 flex flex-col gap-3 border-y border-[#e5ddcf] py-2 sm:mx-[14px] md:flex-row md:items-center md:gap-6">
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-semibold tracking-normal text-[#252522]">
            {content.author}
          </p>
          <p className="mt-2 text-[12.5px] leading-[1.6]">
            {content.authorDescription}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-4 text-[11px] tracking-normal">
          <time dateTime={content.publishedAt}>{content.publishedLabel}</time>
          {content.readingMinutes > 0 && <span>{content.readingMinutes} min read</span>}
        </div>
      </div>

      <p className="mt-[18px] text-[16px] leading-6 text-[#252522]">{content.introduction}</p>
      {content.summary && <p className="mt-[18px]">{content.summary}</p>}

      {content.sections.map((section) => (
        <section
          key={section.id}
          aria-labelledby={section.id}
          className="mt-10 grid grid-cols-1 gap-4 md:mt-[42px] md:grid-cols-[225px_minmax(0,1fr)] md:gap-[26px]"
        >
          <h2
            id={section.id}
            className="font-dm-text text-[25px] leading-[1.24] font-normal tracking-normal text-[#252522] md:pt-4"
          >
            <span className="block">{section.heading}</span>
            <span className="inline-block">
              {section.headingContinuation}{' '}
              <em className="font-normal text-[#f01823]">{section.highlight}</em>
            </span>
          </h2>
          <div className="space-y-[18px]">
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </section>
      ))}
      <ArticlePreparation preparation={content.preparation} />
      <ArticleComparison comparison={content.comparison} />
      <ArticleClosing closing={content.closing} />
      {article && <ArticleFaq article={article} />}
    </div>
  );
}
