export default function ProductNutrition({
  rows = [],
  basis = '',
  note = '',
  source = '',
}) {
  const energy = rows.find((row) => /^energy$/i.test(row.label.trim()));
  const fibre = rows.find((row) =>
    /^(dietary\s+)?fib(?:re|er)$/i.test(row.label.trim()),
  );
  const protein = rows.find((row) => /^protein$/i.test(row.label.trim()));
  const kcal = energy?.value.match(/([\d.,]+)\s*kcal\b/i)?.[1];
  const highlights = [
    kcal && {
      value: kcal,
      label: `kcal${basis ? ` ${basis.toLowerCase()}` : ''}`,
    },
    fibre && { value: fibre.value, label: 'Dietary Fibre' },
    protein && { value: protein.value, label: 'Protein' },
  ].filter(Boolean);
  return (
    <div className="mx-auto max-w-[802px] px-2 pt-9 pb-6 sm:pt-11 sm:pb-6">
      {rows.length ? (
        <>
          {highlights.length > 0 && (
            <div className="mx-auto mb-5 flex w-fit max-w-full flex-wrap justify-center gap-x-12 gap-y-4 border-b border-[#e2d6ca] pb-5 sm:gap-x-20">
              {highlights.map((item) => (
                <div key={item.label}>
                  <p className="font-dm-text text-[28px] leading-tight text-[#84272b]">
                    {item.value}
                  </p>
                  <p className="mt-1 text-[10px] text-[#614e49]">
                    {item.label}
                  </p>
                </div>
              ))}
            </div>
          )}
          <div className="overflow-hidden rounded-[10px] border border-[#e1d4c6]">
            <table className="w-full border-collapse text-left text-xs text-[#262323]">
              <caption className="sr-only">
                Product nutritional information{basis ? ` (${basis})` : ''}
              </caption>
              <thead className="bg-[#f6f2ec]">
                <tr>
                  <th scope="col" className="px-5 py-2 font-semibold">
                    Nutritional Information
                  </th>
                  <th
                    scope="col"
                    className="px-5 py-2 text-right text-[10px] font-normal text-[#614e49]"
                  >
                    {basis || 'Amount'}
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, index) => (
                  <tr
                    key={index}
                    className="border-t border-[#e1d4c6] odd:bg-white even:bg-[#f6f2ec]"
                  >
                    <th
                      scope="row"
                      className="px-5 py-2.5 font-normal sm:pl-[86px]"
                    >
                      {row.label}
                    </th>
                    <td className="px-5 py-2.5 text-right whitespace-pre-line sm:pr-[86px]">
                      {row.value}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {note && (
            <p className="mt-3 text-[11px] leading-relaxed text-[#614e49]">
              {note}
            </p>
          )}
          {source?.startsWith('https://') && (
            <a
              href={source}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-block text-[11px] text-[#84272b] underline"
            >
              Nutrition reference source
            </a>
          )}
        </>
      ) : (
        <p className="py-10 text-center text-sm text-stone-600">
          Nutritional information for this product has not been added yet.
        </p>
      )}
    </div>
  );
}
