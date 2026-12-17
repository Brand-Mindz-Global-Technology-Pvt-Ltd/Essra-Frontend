import ProductHighlights from '@/components/ui/ProductHighlights';
export default function ProductBadgePreview({ values }) {
  return (
    <section className="rounded-lg border border-[#e8dec8] bg-[#fbfbf9] p-4" aria-label="Product details badge preview">
      <h3 className="text-sm font-semibold">Product details page: icon highlights preview</h3>
      <p className="mt-1 text-xs text-stone-500">Shown below the gallery and above All You Need to Know. Enter preparation minutes, recipe text and servings to show all three icons. Preparation and recipe values are hidden when blank. The servings icon shows Not specified until a verified count is saved.</p>
      <div aria-live="polite"><ProductHighlights product={values} /></div>
      {(values.deliveryText || values.shippingText) && (
        <div className="mt-3 space-y-1 text-xs text-stone-600">
          <p className="font-semibold">Delivery messages below the purchase buttons</p>
          {values.deliveryText && <p>{values.deliveryText}</p>}
          {values.shippingText && <p>{values.shippingText}</p>}
        </div>
      )}
    </section>
  );
}
