export default function ArticleHero({ article }) {
  return (
    <header className="mx-auto w-full max-w-[826px]">
      <p className="flex items-center justify-center gap-3 font-poppins text-[9px] leading-[14px] font-semibold tracking-[0.14em] text-[#bf0013]">
        <span aria-hidden="true" className="h-px w-[27px] bg-[#ec1421]" />
        THE ESSRA FOOD JOURNAL
        <span aria-hidden="true" className="h-px w-[27px] bg-[#ec1421]" />
      </p>
      <h1 id="article-heading" className="mt-2 text-center font-dm-text text-[34px] leading-[1.16] font-normal tracking-[-0.015em] text-[#242422] sm:text-[46px]">
        {article.heading}{' '}
        <em className="font-normal text-[#f01823]">{article.highlight}</em>
      </h1>
      <img
        src={article.image}
        alt={article.heroAlt}
        width="826"
        height="534"
        fetchPriority="high"
        decoding="async"
        className="mt-6 aspect-[826/534] w-full rounded-xl border-2 border-[#eee7da] object-cover object-center sm:mt-[23px]"
      />
    </header>
  );
}
