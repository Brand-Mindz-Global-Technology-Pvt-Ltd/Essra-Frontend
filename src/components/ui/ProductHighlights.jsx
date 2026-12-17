import { Clock3, CookingPot, UsersRound } from 'lucide-react';
export default function ProductHighlights({ product }) {
  const minutes = Number(product.preparationMinutes);
  const servings = Number(product.servings ?? product.knowledge?.servings);
  const preparationLabel = product.preparationLabel?.trim();
  const recipe = product.recipeLabel?.trim().replace(/\s+recipe$/i, '');
  const highlights = [
    Number.isInteger(minutes) && minutes > 0 && preparationLabel && { icon: Clock3, value: `${minutes} MIN`, label: preparationLabel === 'Preparation Time' ? 'Quick Preparation' : preparationLabel },
    recipe && { icon: CookingPot, value: recipe.toUpperCase(), label: 'Easy Cooking' },
    { icon: UsersRound, value: Number.isInteger(servings) && servings > 0 ? `${servings} ${servings === 1 ? 'PERSON' : 'PEOPLE'}` : 'Not specified', label: 'Servings' },
  ].filter(Boolean);
  if (highlights.length === 1 && highlights[0].value === 'Not specified') return null;
  return (
    <section aria-label="Product preparation, cooking and servings" className="mx-auto mt-7 w-full max-w-[1320px] px-5 pb-4 sm:px-8 lg:mt-8">
      <ul className="flex flex-wrap justify-center gap-y-5 bg-[#fffcf9] py-1 font-jakarta text-center sm:flex-nowrap">
        {highlights.map(({ icon: Icon, value, label }) => (
          <li key={label} className="flex min-w-[140px] flex-1 flex-col items-center px-3 py-1 sm:min-w-0 sm:border-l sm:border-[#eee5da] sm:first:border-l-0">
            <Icon size={25} strokeWidth={1.8} className="mb-2 text-[#710f1a]" aria-hidden="true" />
            <p className="text-[18px] leading-6 font-bold text-[#710f1a] sm:text-[21px]">{value}</p>
            <p className="mt-1 text-[14px] leading-6 text-[#252522] sm:text-[16px]">{label}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
