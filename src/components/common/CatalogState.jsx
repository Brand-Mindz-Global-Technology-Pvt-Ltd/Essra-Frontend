export default function CatalogState({ loading, error, reload }) {
  if (loading)
    return (
      <p role="status" className="py-8 text-center text-sm text-body">
        Loading products�
      </p>
    );
  if (error)
    return (
      <div role="alert" className="py-8 text-center text-sm text-brand-red">
        <p>{error}</p>
        <button
          type="button"
          onClick={reload}
          className="mt-3 font-semibold underline"
        >
          Try again
        </button>
      </div>
    );
  return null;
}
