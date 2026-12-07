export default function DataState({
  loading,
  error,
  onRetry,
  empty = false,
  children,
}) {
  if (loading)
    return (
      <p role="status" className="p-6 text-sm text-[#68635f]">
        Loading live data…
      </p>
    );
  if (error)
    return (
      <div
        role="alert"
        className="my-4 rounded-lg border border-[#e8dec8] bg-[#fff4f2] p-4 text-sm text-[#bf0013]"
      >
        <p>{error.message}</p>
        {onRetry && (
          <button
            type="button"
            className="mt-2 font-semibold underline underline-offset-4"
            onClick={onRetry}
          >
            Try again
          </button>
        )}
      </div>
    );
  if (empty)
    return (
      <p role="status" className="p-6 text-center text-sm text-[#68635f]">
        No records found.
      </p>
    );
  return children;
}
