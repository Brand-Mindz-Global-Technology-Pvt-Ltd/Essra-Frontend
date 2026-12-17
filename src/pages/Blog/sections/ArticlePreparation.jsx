export default function ArticlePreparation({ preparation }) {
  if (!preparation) return null;

  return (
    <section aria-labelledby="article-preparation" className="mt-10">
      <h2 id="article-preparation" className="font-dm-text text-[25px] leading-[1.3] font-normal tracking-normal text-[#252522]">
        {preparation.heading}
      </h2>
      <p className="mt-3">{preparation.introduction}</p>
      <ol className="mt-5 list-decimal space-y-[18px] pl-7 text-[#252522] marker:font-semibold sm:pl-[42px]">
        {preparation.steps.map((step) => (
          <li key={step.title}>
            <strong className="font-semibold">{step.title}:</strong>{' '}
            {step.text}
          </li>
        ))}
      </ol>
    </section>
  );
}
