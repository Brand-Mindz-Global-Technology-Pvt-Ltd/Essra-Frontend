import ArticleShare from './ArticleShare';

export default function ArticleFaq({ article }) {
  const { faq = [], references = [], faqHeading, referencesHeading } = article.content;
  if (!faq.length && !references.length) return null;

  return (
    <div className="mt-6 sm:mx-[14px]">
      {faq.length > 0 && (
        <section aria-labelledby="article-faq-heading">
          <h2 id="article-faq-heading" className="font-dm-text text-[27px] leading-[1.3] font-normal tracking-normal text-[#252522]">
            {faqHeading || 'Frequently Asked Questions'}
          </h2>
          <ol className="mt-2 divide-y divide-[#e5ddcf]">
            {faq.map((item, index) => (
              <li key={item.question} className="py-3">
                <h3 className="text-[14px] leading-[1.6] font-semibold text-[#252522]">{index + 1}. {item.question}</h3>
                <p className="mt-1 text-[13px] leading-[1.45]">{item.answer}</p>
              </li>
            ))}
          </ol>
        </section>
      )}
      {references.length > 0 && (
        <section aria-labelledby="article-references-heading" className="mt-4 border-t border-[#e5ddcf] pt-4 pb-4">
          <h2 id="article-references-heading" className="text-[16px] font-semibold tracking-normal text-[#252522]">{referencesHeading || 'References'}</h2>
          <ul className="mt-3 space-y-1 text-[12px] leading-[1.6] tracking-normal text-[#741b1e]">
            {references.map((reference) => <li key={reference.url}><a href={reference.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-[#bf0013] focus-visible:outline-2 focus-visible:outline-offset-2">{reference.label}</a></li>)}
          </ul>
        </section>
      )}
      <ArticleShare title={`${article.heading} ${article.highlight}`.trim()} image={article.image} />
    </div>
  );
}
