import { BadgeCheck, Star } from 'lucide-react';

function ReviewStars({ rating }) {
  return (
    <span
      className="inline-flex gap-0.5 text-[#f5a000]"
      aria-label={`${rating} out of 5 stars`}
    >
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          key={index}
          size={15}
          strokeWidth={1.5}
          fill={index < Math.round(rating) ? 'currentColor' : 'none'}
          aria-hidden="true"
        />
      ))}
    </span>
  );
}

export default function ProductReviewsSection({
  product,
  onWriteReview,
  summary,
  onLoadMore,
  loadingMore = false,
  loadMoreError,
}) {
  const reviews = (
    Array.isArray(product.reviews) ? product.reviews : []
  ).filter(
    (review) =>
      review &&
      Number.isInteger(review.rating) &&
      review.rating >= 1 &&
      review.rating <= 5 &&
      typeof review.comment === 'string' &&
      review.comment.trim(),
  );
  const total = summary?.total ?? reviews.length;
  const average = summary
    ? Number(summary.average || 0)
    : total
      ? reviews.reduce((sum, review) => sum + review.rating, 0) / total
      : 0;
  const verifiedCount =
    summary?.verifiedCount ??
    reviews.filter((review) => review.verifiedBuyer === true).length;
  const canWrite = typeof onWriteReview === 'function';

  return (
    <section
      id="product-reviews"
      aria-labelledby="product-reviews-heading"
      className="mx-auto mt-12 w-[calc(100%_-_3rem)] max-w-[1320px] pb-10 font-poppins sm:pb-14"
    >
      <h2
        id="product-reviews-heading"
        className="font-dm-text text-[29px] leading-[1.2] font-normal tracking-[-0.015em] text-[#252522] sm:text-[34px]"
      >
        Goodness They{' '}
        <em className="font-normal text-[#f01823]">Come Back For.</em>
      </h2>
      <div className="mt-7 grid grid-cols-1 items-start gap-7 md:grid-cols-[320px_minmax(0,1fr)] md:gap-9">
        <div>
          <div className="rounded-[11px] border border-[#e4d9ca] bg-[#fcfaf7] px-5 py-4">
            <p className="flex items-baseline gap-2 text-[#62514e]">
              <span className="font-jakarta text-[40px] leading-[1.4] font-semibold text-[#252522]">
                {total ? average.toFixed(1) : '\u2014'}
              </span>
              <span className="text-[11px]">Out of 5</span>
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2 border-b border-[#e4d9ca] pb-3">
              <ReviewStars rating={average} />
              <span className="text-[10px] text-[#62514e]">
                {verifiedCount} Verified{' '}
                {verifiedCount === 1 ? 'Review' : 'Reviews'}
              </span>
            </div>
            <ul aria-label="Rating distribution" className="mt-2 space-y-1">
              {[5, 4, 3, 2, 1].map((rating) => {
                const count =
                  summary?.distribution?.[rating] ??
                  reviews.filter((review) => review.rating === rating).length;
                return (
                  <li
                    key={rating}
                    className="grid grid-cols-[26px_minmax(0,1fr)_26px] items-center gap-2 text-[10px] text-[#62514e]"
                  >
                    <span className="inline-flex items-center gap-1">
                      {rating}
                      <Star
                        size={10}
                        fill="#f5a000"
                        stroke="#f5a000"
                        aria-hidden="true"
                      />
                    </span>
                    <div
                      role="meter"
                      aria-valuemin={0}
                      aria-valuemax={total || 1}
                      aria-valuenow={count}
                      aria-label={`${rating} stars: ${count} reviews`}
                      className="h-[6px] w-full overflow-hidden rounded-full bg-[#eae5dd]"
                    >
                      <div
                        aria-hidden="true"
                        className="h-full bg-[#74252a]"
                        style={{
                          width: `${total ? Math.min(100, (count / total) * 100) : 0}%`,
                        }}
                      />
                    </div>
                    <span className="text-right">{count}</span>
                  </li>
                );
              })}
            </ul>
          </div>
          <button
            type="button"
            disabled={!canWrite}
            onClick={onWriteReview}
            aria-describedby={
              !canWrite ? 'review-submission-status' : undefined
            }
            className="mt-3 min-h-10 w-full rounded-[11px] border border-[#8b3035] px-4 py-2 text-[12px] font-medium text-[#741b1e] hover:bg-[#f6eaea] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#741b1e] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-transparent"
          >
            Write a Review
          </button>
          {!canWrite && (
            <p
              id="review-submission-status"
              className="mt-2 text-[11px] leading-relaxed text-[#62514e]"
            >
              Review submissions are not open yet.
            </p>
          )}
        </div>
        <div>
          {total ? (
            <div
              role="region"
              aria-label="Customer reviews"
              tabIndex={0}
              dir="rtl"
              onScroll={(event) => {
                const node = event.currentTarget;
                if (node.scrollHeight - node.scrollTop - node.clientHeight < 80)
                  onLoadMore?.();
              }}
              className="max-h-[320px] overflow-y-auto overscroll-contain [scrollbar-color:#74252a_#eae5dd] [scrollbar-width:thin] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#74252a] sm:max-h-[300px]"
            >
              <div dir="ltr" className="pl-3 pr-1">
                <ol className="divide-y divide-[#e4d9ca]">
                  {reviews.map((review, index) => {
                    const date = review.createdAt
                      ? new Date(review.createdAt)
                      : null;
                    const validDate = date && !Number.isNaN(date.getTime());
                    return (
                      <li
                        key={review.id || index}
                        className="pb-3.5 not-first:pt-3.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e4d9ca] pb-2">
                          <h3 className="max-w-full break-words text-[12px] font-semibold text-[#252522]">
                            {typeof review.authorName === 'string' &&
                            review.authorName.trim()
                              ? review.authorName
                              : 'Customer'}
                          </h3>
                          {validDate && (
                            <time
                              dateTime={date.toISOString()}
                              className="text-[10px] text-[#62514e]"
                            >
                              {new Intl.DateTimeFormat('en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                                timeZone: 'UTC',
                              }).format(date)}
                            </time>
                          )}
                        </div>
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                          <ReviewStars rating={review.rating} />
                          {review.verifiedBuyer === true && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-medium text-[#24733a]">
                              <BadgeCheck size={12} aria-hidden="true" />
                              Verified Buyer
                            </span>
                          )}
                        </div>
                        <p className="mt-1 whitespace-pre-line break-words text-[12px] leading-[1.6] text-[#252522]">
                          {review.comment}
                        </p>
                      </li>
                    );
                  })}
                </ol>
                {loadingMore && (
                  <p role="status" className="py-3 text-xs text-[#62514e]">
                    Loading more reviews?
                  </p>
                )}
                {loadMoreError && (
                  <div role="alert" className="py-3 text-xs text-[#62514e]">
                    {loadMoreError}
                    <button
                      type="button"
                      onClick={onLoadMore}
                      className="ml-2 underline"
                    >
                      Retry loading reviews
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div
              role="status"
              className="border-y border-[#e4d9ca] py-7 text-[13px] leading-relaxed text-[#62514e]"
            >
              No customer reviews yet for {product.name}.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
