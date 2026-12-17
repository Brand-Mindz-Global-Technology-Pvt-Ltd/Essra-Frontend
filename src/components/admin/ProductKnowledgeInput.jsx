import { useState } from 'react';
import CategoryImageInput from './CategoryImageInput';

const empty = {
  faqs: [],
  faqIntroduction: '',
  ingredients: [],
  ingredientDeclaration: '',
  compositionSource: '',
  allergenInformation: '',
  nutritionBasis: '',
  nutritionNote: '',
  nutritionSource: '',
  nutrition: [],
  preparation: [],
  productInformation: [],
};
const inputClass =
  'min-w-0 w-full rounded-lg border border-[#e8dec8] bg-white p-2 text-sm';
export default function ProductKnowledgeInput({
  name,
  value,
  disabled,
  onBusyChange,
}) {
  const [data, setData] = useState({ ...empty, ...value });
  const [uploading, setUploading] = useState(false);
  const locked = disabled || uploading;
  const update = (key, next) =>
    setData((current) => ({ ...current, [key]: next }));
  const changeRow = (key, index, field, next) =>
    setData((current) => ({
      ...current,
      [key]: current[key].map((row, i) =>
        i === index ? { ...row, [field]: next } : row,
      ),
    }));
  return (
    <div className="grid min-w-0 grid-cols-1 gap-5">
      <input type="hidden" name={name} value={JSON.stringify(data)} />
      <p className="text-xs text-stone-600">
        Shown in the four tabs under “All You Need to Know”. Use verified label
        information. Empty content displays an information-unavailable message;
        no health or allergen claims are generated.
      </p>
      <fieldset disabled={locked} className="grid min-w-0 grid-cols-1 gap-3">
        <legend className="mb-2 font-semibold">
          Ingredients tab: circular photos (up to 20)
        </legend>
        {data.ingredients.map((row, index) => (
          <div key={index} className="grid gap-2 rounded-lg border p-3">
            <label>
              Ingredient {index + 1} name
              <input
                aria-label={`Ingredient ${index + 1} name`}
                required
                maxLength={100}
                value={row.name}
                onChange={(event) =>
                  changeRow('ingredients', index, 'name', event.target.value)
                }
                className={inputClass}
              />
            </label>
            <CategoryImageInput
              key={`${index}-${row.image}`}
              name={`${name}_ingredient_${index}`}
              value={row.image}
              required
              disabled={locked}
              onChange={(image) =>
                changeRow('ingredients', index, 'image', image)
              }
              onBusyChange={(busy) => {
                setUploading(busy);
                onBusyChange?.(busy);
              }}
            />
            <button
              type="button"
              onClick={() =>
                update(
                  'ingredients',
                  data.ingredients.filter((_, i) => i !== index),
                )
              }
              className="justify-self-start text-sm text-red-700 underline"
            >
              Remove ingredient
            </button>
          </div>
        ))}
        <button
          type="button"
          disabled={data.ingredients.length >= 20}
          onClick={() =>
            update('ingredients', [
              ...data.ingredients,
              { name: '', image: '' },
            ])
          }
          className="justify-self-start rounded border px-3 py-2 text-sm"
        >
          Add ingredient
        </button>
      </fieldset>
      <fieldset disabled={locked} className="grid min-w-0 grid-cols-1 gap-3">
        <legend className="mb-2 font-semibold">
          Ingredients tab: declaration side panel
        </legend>
        {[
          ['ingredientDeclaration', 'Ingredient Declaration', 2000],
          ['compositionSource', 'Composition & Source', 2000],
          ['allergenInformation', 'Allergen Information (pink panel)', 1500],
        ].map(([key, label, max]) => (
          <label key={key}>
            {label}
            <textarea
              rows={3}
              maxLength={max}
              value={data[key]}
              onChange={(event) => update(key, event.target.value)}
              className={inputClass}
            />
          </label>
        ))}
      </fieldset>
      <p className="text-xs text-stone-600">
        Nutrition is saved only for this product. Use Energy (with kcal),
        Dietary Fibre and Protein row labels to populate the three headline
        figures automatically.
      </p>
      <label>
        Nutrition status / reference note
        <textarea
          disabled={locked}
          maxLength={1000}
          value={data.nutritionNote}
          onChange={(event) => update('nutritionNote', event.target.value)}
          className={inputClass}
        />
        <span className="text-xs text-stone-500">
          Shown beneath the table. Keep the provisional notice until the client
          confirms the product label.
        </span>
      </label>
      <label>
        Nutrition source (HTTPS URL)
        <input
          type="url"
          disabled={locked}
          value={data.nutritionSource}
          maxLength={2000}
          onChange={(event) => update('nutritionSource', event.target.value)}
          className={inputClass}
        />
      </label>
      <label>
        Nutritional values: serving / measurement basis
        <input
          disabled={locked}
          maxLength={150}
          placeholder="For example: per 100g, as stated on the pack"
          value={data.nutritionBasis}
          onChange={(event) => update('nutritionBasis', event.target.value)}
          className={inputClass}
        />
      </label>
      <label>
        Product FAQ introduction
        <textarea disabled={locked} maxLength={500} value={data.faqIntroduction} onChange={event => update('faqIntroduction', event.target.value)} className={inputClass} />
        <span className="text-xs text-stone-500">Shown beside the FAQ heading below reviews on this product's details page. Add verified questions and answers below. The section stays hidden until questions are saved.</span>
      </label>
      {[
        ['faqs', 'Product details FAQ: questions and answers (up to 20)', 20],
        ['nutrition', 'Nutritional Values tab', 30],
        ['preparation', 'Preparation tab: illustrated steps in order', 12],
        ['productInformation', 'Product Information tab', 30],
      ].map(([key, label, max]) => (
        <fieldset key={key} disabled={locked} className="grid min-w-0 grid-cols-1 gap-3">
          <legend className="mb-2 font-semibold">{label}</legend>
          {data[key].map((row, index) => (
            <div key={index} className="grid gap-2 rounded-lg border p-3">
              <label>
                {key === 'faqs' ? 'Question' : key === 'preparation' ? 'Step heading' : 'Label'}
                <input
                  required
                  maxLength={150}
                  value={row.label}
                  onChange={(event) =>
                    changeRow(key, index, 'label', event.target.value)
                  }
                  className={inputClass}
                />
              </label>
              {key === 'preparation' && (
                <>
                  <label>
                    Step illustration
                    <select
                      value={row.illustration || ''}
                      onChange={(event) =>
                        changeRow(
                          key,
                          index,
                          'illustration',
                          event.target.value,
                        )
                      }
                      className={inputClass}
                    >
                      <option value="">No preset illustration</option>
                      <option value="mix">Dosa: mix batter</option>
                      <option value="cook">Dosa: spread &amp; cook</option>
                      <option value="serve">Dosa: flip &amp; serve</option>
                    </select>
                  </label>
                  <p className="text-xs text-stone-500">
                    Use the dosa presets only for dosa preparation. Upload a
                    product-specific image below to override the preset.
                  </p>
                  <CategoryImageInput
                    key={`${index}-${row.image || ''}`}
                    name={`${name}_step_${index}`}
                    value={row.image || ''}
                    disabled={locked}
                    onChange={(image) => changeRow(key, index, 'image', image)}
                    onBusyChange={(busy) => {
                      setUploading(busy);
                      onBusyChange?.(busy);
                    }}
                  />
                  {row.image && (
                    <button
                      type="button"
                      onClick={() => changeRow(key, index, 'image', '')}
                      className="justify-self-start text-sm text-red-700 underline"
                    >
                      Remove step image
                    </button>
                  )}
                </>
              )}
              <label>
                {key === 'faqs' ? 'Answer' : key === 'preparation' ? 'Instructions' : 'Value'}
                <textarea
                  required
                  maxLength={2000}
                  value={row.value}
                  onChange={(event) =>
                    changeRow(key, index, 'value', event.target.value)
                  }
                  className={inputClass}
                />
              </label>
              <button
                type="button"
                onClick={() =>
                  update(
                    key,
                    data[key].filter((_, i) => i !== index),
                  )
                }
                className="justify-self-start text-red-700 underline"
              >
                Remove row
              </button>
            </div>
          ))}
          <button
            type="button"
            disabled={data[key].length >= max}
            onClick={() =>
              update(key, [...data[key], { label: '', value: '' }])
            }
            className="justify-self-start rounded border px-3 py-2 text-sm"
          >
            Add {key === 'faqs' ? 'FAQ' : key === 'preparation' ? 'step' : 'row'}
          </button>
        </fieldset>
      ))}
    </div>
  );
}
