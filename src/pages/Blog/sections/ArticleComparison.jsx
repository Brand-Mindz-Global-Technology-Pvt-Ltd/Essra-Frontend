export default function ArticleComparison({ comparison }) {
  if (!comparison) return null;

  return (
    <section aria-labelledby="article-comparison" className="mt-9">
      <h2 id="article-comparison" className="font-dm-text text-[25px] leading-[1.3] font-normal tracking-normal text-[#252522]">
        {comparison.heading}
      </h2>
      <p className="mt-3">{comparison.introduction}</p>
      <div className="mt-[14px] overflow-hidden rounded-[10px] border border-[#e5dacb] bg-white">
        <div role="region" aria-labelledby="article-comparison" tabIndex={0} className="overflow-x-auto focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#741b1e]">
          <table className="w-full min-w-[620px] table-fixed border-collapse text-left text-[12px] leading-[1.5] tracking-normal">
            <caption className="sr-only">{comparison.heading}</caption>
            <colgroup><col className="w-[25%]" /><col className="w-[34%]" /><col className="w-[41%]" /></colgroup>
            <thead className="bg-[#f2ebdf] text-[#252522]">
              <tr>
                {comparison.columns.map((column, index) => (
                  <th key={column} scope="col" className={`px-5 py-[14px] text-[11px] font-semibold first:pl-7 sm:first:pl-14 ${index === 2 ? 'text-[#741b1e]' : ''}`}>
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {comparison.rows.map(([feature, traditional, readyMix]) => (
                <tr key={feature} className="border-t border-[#e5dacb] even:bg-[#f8f5f0]">
                  <th scope="row" className="py-3 pr-5 pl-7 font-normal text-[#252522] sm:pl-14">{feature}</th>
                  <td className="px-5 py-3">{traditional}</td>
                  <td className="px-5 py-3 text-[#252522]">{readyMix}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
