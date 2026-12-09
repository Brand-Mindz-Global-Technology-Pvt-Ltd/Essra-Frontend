import illustration from '@/assets/products/preparation/dosa-preparation.webp';

const positions = { mix: '0%', cook: '50%', serve: '100%' };
export default function ProductPreparation({ steps = [] }) {
  if (!steps.length)
    return (
      <p className="px-5 py-16 text-center text-sm text-stone-600">
        Preparation instructions for this product have not been added yet.
      </p>
    );
  return (
    <ol className="mx-auto grid max-w-[850px] gap-x-16 gap-y-8 px-5 pt-5 pb-2 sm:grid-cols-3 sm:px-4">
      {steps.map((step, index) => (
        <li key={index} className="min-w-0">
          {step.image ? (
            <img
              src={step.image}
              alt=""
              loading="lazy"
              className="mb-3 aspect-square w-full object-contain"
            />
          ) : positions[step.illustration] !== undefined ? (
            <div
              aria-hidden="true"
              className="mb-3 aspect-square w-full bg-size-[300%_100%] bg-no-repeat"
              style={{
                backgroundImage: `url(${illustration})`,
                backgroundPosition: positions[step.illustration],
              }}
            />
          ) : null}
          <p className="mb-2 text-[10px] font-medium text-[#ed161f]">
            STEP : {index + 1}
          </p>
          <p className="text-[11px] leading-[1.45] text-[#65534f]">
            <strong className="font-semibold uppercase">{step.label} : </strong>
            <span className="whitespace-pre-line">{step.value}</span>
          </p>
        </li>
      ))}
    </ol>
  );
}
