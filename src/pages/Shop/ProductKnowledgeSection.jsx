import { useId, useState } from 'react';
import ProductNutrition from './ProductNutrition';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const tabs = [
  'Ingredients',
  'Nutritional Values',
  'Preparation',
  'Product Information',
];
export default function ProductKnowledgeSection({ knowledge = {} }) {
  const [active, setActive] = useState(0);
  const [page, setPage] = useState(0);
  const id = useId();
  const ingredients = knowledge.ingredients || [];
  const rows =
    [
      null,
      knowledge.nutrition,
      knowledge.preparation,
      knowledge.productInformation,
    ][active] || [];
  const hasPanel =
    knowledge.ingredientDeclaration ||
    knowledge.compositionSource ||
    knowledge.allergenInformation;
  return (
    <section
      aria-labelledby={`${id}-heading`}
      className="mx-auto mt-12 mb-6 w-[calc(100%-3rem)] max-w-[1026px] font-poppins"
    >
      <h2
        id={`${id}-heading`}
        className="mb-7 text-center font-dm-text text-[32px] leading-tight"
      >
        All You Need <em className="text-[#ed161f]">to Know.</em>
      </h2>
      <div className="rounded-[14px] bg-[#f0f0f0] px-3 pt-3 pb-4">
        <div
          role="tablist"
          aria-label="Product information"
          className="flex overflow-x-auto border-b border-[#e2d8ce] sm:justify-center"
        >
          {tabs.map((tab, index) => (
            <button
              key={tab}
              id={`${id}-tab-${index}`}
              role="tab"
              aria-selected={active === index}
              aria-controls={`${id}-panel`}
              tabIndex={active === index ? 0 : -1}
              onClick={() => setActive(index)}
              onKeyDown={(event) => {
                let next;
                if (event.key === 'ArrowRight')
                  next = (index + 1) % tabs.length;
                if (event.key === 'ArrowLeft')
                  next = (index + tabs.length - 1) % tabs.length;
                if (event.key === 'Home') next = 0;
                if (event.key === 'End') next = tabs.length - 1;
                if (next !== undefined) {
                  event.preventDefault();
                  setActive(next);
                  document.getElementById(`${id}-tab-${next}`)?.focus();
                }
              }}
              className={`shrink-0 border-b-2 px-4 py-2.5 text-[11px] font-medium tracking-[0.07em] uppercase sm:px-5 ${active === index ? 'border-[#86292c] text-[#86292c]' : 'border-transparent text-[#584442]'}`}
            >
              {tab}
            </button>
          ))}
        </div>
        <div
          id={`${id}-panel`}
          role="tabpanel"
          aria-labelledby={`${id}-tab-${active}`}
          tabIndex={0}
          className="min-h-[300px] pt-2"
        >
          {active === 0 ? (
            <div
              className={`grid gap-7 ${hasPanel ? 'lg:grid-cols-[2.1fr_1fr]' : ''}`}
            >
              <div>
                {ingredients.length ? (
                  <div className="grid grid-cols-2 gap-x-5 gap-y-5 px-2 sm:grid-cols-5">
                    {ingredients
                      .slice(page * 10, page * 10 + 10)
                      .map((item, index) => (
                        <figure
                          key={`${page}-${index}`}
                          className="text-center"
                        >
                          <img
                            src={item.image}
                            alt=""
                            loading="lazy"
                            className="mx-auto aspect-square w-full max-w-[105px] rounded-full object-cover"
                          />
                          <figcaption className="mt-2 text-xs font-semibold">
                            {item.name}
                          </figcaption>
                        </figure>
                      ))}
                  </div>
                ) : (
                  <p className="px-4 py-10 text-sm text-stone-600">
                    Ingredient details have not been added yet.
                  </p>
                )}
                {ingredients.length > 0 && (
                  <div className="mt-5 flex justify-center gap-5">
                    <button
                      type="button"
                      aria-label="Previous ingredients"
                      disabled={page === 0}
                      onClick={() => setPage(page - 1)}
                      className="grid size-10 place-items-center rounded-full border border-stone-200 bg-white shadow-md disabled:opacity-40"
                    >
                      <ChevronLeft size={18} />
                    </button>
                    <button
                      type="button"
                      aria-label="Next ingredients"
                      disabled={(page + 1) * 10 >= ingredients.length}
                      onClick={() => setPage(page + 1)}
                      className="grid size-10 place-items-center rounded-full border border-stone-200 bg-white shadow-md disabled:opacity-40"
                    >
                      <ChevronRight size={18} />
                    </button>
                  </div>
                )}
              </div>
              {hasPanel && (
                <aside className="self-start rounded-xl border border-[#e2d6c8] bg-[#fbf9f6] p-5 text-[11px] leading-relaxed text-[#57433f]">
                  {knowledge.ingredientDeclaration && (
                    <div>
                      <h3 className="mb-1 text-lg text-[#242424]">
                        Ingredient Declaration
                      </h3>
                      <p className="whitespace-pre-line text-xs text-[#242424]">
                        {knowledge.ingredientDeclaration}
                      </p>
                    </div>
                  )}
                  {knowledge.compositionSource && (
                    <div className="mt-2 border-y border-[#e4dacf] py-3">
                      <h4 className="mb-1 text-[10px] tracking-wide uppercase">
                        Composition &amp; Source
                      </h4>
                      <p className="whitespace-pre-line">
                        {knowledge.compositionSource}
                      </p>
                    </div>
                  )}
                  {knowledge.allergenInformation && (
                    <div className="mt-3 bg-[#f9dddd] p-3 text-[#3f4227]">
                      <h4 className="mb-1 text-xs font-semibold">
                        Allergen Information
                      </h4>
                      <p className="whitespace-pre-line text-[10px]">
                        {knowledge.allergenInformation}
                      </p>
                    </div>
                  )}
                </aside>
              )}
            </div>
          ) : active === 1 ? (
            <ProductNutrition
              rows={knowledge.nutrition}
              basis={knowledge.nutritionBasis}
              note={knowledge.nutritionNote}
              source={knowledge.nutritionSource}
            />
          ) : (
            <div className="mx-auto max-w-3xl px-4 py-5">
              {active === 1 && knowledge.nutritionBasis && (
                <p className="mb-4 text-sm text-stone-600">
                  {knowledge.nutritionBasis}
                </p>
              )}
              {rows.length ? (
                active === 2 ? (
                  <ol className="list-decimal space-y-5 pl-5">
                    {rows.map((row, index) => (
                      <li key={index}>
                        <h3 className="text-sm font-semibold">{row.label}</h3>
                        <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-stone-600">
                          {row.value}
                        </p>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <dl>
                    {rows.map((row, index) => (
                      <div
                        key={index}
                        className="grid grid-cols-2 gap-5 border-b border-stone-300 py-3 text-sm"
                      >
                        <dt className="font-semibold">{row.label}</dt>
                        <dd className="whitespace-pre-line text-stone-600">
                          {row.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                )
              ) : (
                <p className="py-6 text-sm text-stone-600">
                  This information has not been added yet.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
