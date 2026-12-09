import { Clock3, CookingPot } from 'lucide-react';
export default function ProductBadgePreview({ values }) {
  const minutes = Number(values.preparationMinutes);
  const showPreparation = Boolean(
    values.preparationLabel?.trim() && Number.isFinite(minutes) && minutes > 0,
  );
  const showRecipe = Boolean(values.recipeLabel?.trim());
  return (
    <section
      className="rounded-lg border border-[#e8dec8] bg-[#fbfbf9] p-4"
      aria-label="Product details badge preview"
    >
      <h3 className="text-sm font-semibold">
        Product details page: badge preview
      </h3>
      <p className="mt-1 text-xs text-stone-500">
        This is how the saved preparation and recipe text will appear below the
        purchase buttons.
      </p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2" aria-live="polite">
        {showPreparation ? (
          <div className="flex min-h-[78px] items-center justify-center gap-3 bg-[#74252a] p-3 font-jakarta text-white">
            <Clock3 size={24} />
            <div>
              <p className="text-[15px]">{values.preparationLabel}</p>
              <p className="text-[13px] font-semibold">
                Approx. {minutes} mins
              </p>
            </div>
          </div>
        ) : (
          <p className="grid min-h-[78px] place-items-center rounded border border-dashed p-3 text-center text-xs text-stone-500">
            Preparation card hidden - enter its heading and minutes to show it.
          </p>
        )}
        {showRecipe ? (
          <div className="flex min-h-[78px] items-center justify-center gap-3 bg-[#74252a] p-3 text-white">
            <CookingPot size={25} />
            <p className="text-[15px]">{values.recipeLabel}</p>
          </div>
        ) : (
          <p className="grid min-h-[78px] place-items-center rounded border border-dashed p-3 text-center text-xs text-stone-500">
            Recipe card hidden - enter recipe card text to show it.
          </p>
        )}
      </div>
      {(values.deliveryText || values.shippingText) && (
        <div className="mt-3 space-y-1 text-xs text-stone-600">
          <p className="font-semibold">
            Delivery messages shown above the cards
          </p>
          {values.deliveryText && <p>{values.deliveryText}</p>}
          {values.shippingText && <p>{values.shippingText}</p>}
        </div>
      )}
    </section>
  );
}
