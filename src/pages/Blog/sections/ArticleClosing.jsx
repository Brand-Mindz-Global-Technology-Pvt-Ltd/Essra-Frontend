export default function ArticleClosing({ closing }) {
  if (!closing) return null;
  const hasTips = closing.tipsHeading && closing.tips?.length;
  const hasModernSection = closing.modernHeading && closing.modernText;
  const hasFinalThoughts = closing.finalHeading && closing.finalText;
  if (!hasTips && !hasModernSection && !hasFinalThoughts) return null;

  return (
    <div className="mt-10 border-b border-[#e5ddcf] pb-5">
      {hasTips && <section aria-labelledby="article-crispy-tips">
        <h2 id="article-crispy-tips" className="font-dm-text text-[25px] leading-[1.3] font-normal tracking-normal text-[#252522]">
          {closing.tipsHeading}
        </h2>
        <ol className="mt-4 list-decimal space-y-[14px] pl-7 marker:font-semibold marker:text-[#252522] sm:pl-10">
          {closing.tips.map((tip) => (
            <li key={tip.title}>
              <strong className="font-semibold text-[#252522]">{tip.title} :</strong>{' '}
              {tip.text}
            </li>
          ))}
        </ol>
      </section>}

      {hasModernSection && <section aria-labelledby="article-modern-kitchens" className="mt-9 grid grid-cols-1 gap-4 md:grid-cols-[225px_minmax(0,1fr)] md:gap-[26px]">
        <h2 id="article-modern-kitchens" className="font-dm-text text-[24px] leading-[1.25] font-normal tracking-normal text-[#252522]">
          {closing.modernHeading}{' '}
          <em className="font-normal text-[#f01823]">{closing.modernHighlight}</em>
        </h2>
        <p>{closing.modernText}</p>
      </section>}

      {hasFinalThoughts && <section aria-labelledby="article-final-thoughts" className="mt-4">
        <h2 id="article-final-thoughts" className="font-dm-text text-[25px] leading-[1.3] font-normal tracking-normal text-[#252522]">
          {closing.finalHeading}
        </h2>
        <p className="mt-3">{closing.finalText}</p>
      </section>}
    </div>
  );
}
