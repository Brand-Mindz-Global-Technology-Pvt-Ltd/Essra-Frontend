export default function IngredientCard({ item }) {
  return (
    <article className="group">
      <div className="overflow-hidden bg-beige/40">
        <img
          src={item.image}
          alt={item.imageAlt}
          width="260"
          height="180"
          loading="lazy"
          className="aspect-[4/3] w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>
      <h4 className="mt-2.5 font-serif text-sm leading-snug font-normal text-ingredient-name">
        {item.name}
      </h4>
      <p className="mt-1.5 font-sans text-[0.6875rem] leading-[1.5] text-body">
        {item.description}
      </p>
    </article>
  );
}
