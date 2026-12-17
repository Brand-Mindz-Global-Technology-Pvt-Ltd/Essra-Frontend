import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import ProductReviewsSection from './ProductReviewsSection';
import { catalogClient } from '@/lib/http/catalogClient';
import { accountClient } from '@/lib/http/accountClient';

function ReviewForm({ product, onClose, onSubmitted }) {
  const dialog = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    const node = dialog.current;
    node.showModal();
    return () => node.close();
  }, []);
  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const values = new FormData(event.currentTarget);
    setBusy(true);
    setError('');
    try {
      const result = await accountClient.submitProductReview(product.id, {
        rating: Number(values.get('rating')),
        comment: String(values.get('comment')).trim(),
      });
      onSubmitted(result.message);
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }
  return (
    <dialog
      ref={dialog}
      aria-label={`Review ${product.name}`}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) onClose();
      }}
      className="m-auto max-h-[90dvh] w-[min(520px,calc(100%_-_2rem))] overflow-y-auto rounded-xl border border-[#e8dec8] bg-[#fffcf9] p-6 text-[#252522] shadow-xl backdrop:bg-black/50"
    >
      <div className="flex items-start justify-between gap-4">
        <h2 className="font-dm-text text-2xl">Review {product.name}</h2>
        <button
          type="button"
          aria-label="Close review form"
          disabled={busy}
          onClick={onClose}
          className="px-2 text-xl"
        >
          ×
        </button>
      </div>
      <p className="mt-3 text-sm text-stone-600">
        Your review will appear after approval. Only your first name is shown
        publicly.
      </p>
      <form onSubmit={submit} className="mt-5 grid gap-4" aria-busy={busy}>
        <label className="grid gap-2 text-sm">
          Rating
          <select
            name="rating"
            required
            disabled={busy}
            defaultValue=""
            className="rounded border border-[#e8dec8] bg-white p-2"
          >
            <option value="" disabled>
              Choose a rating
            </option>
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>
                {n} {n === 1 ? 'star' : 'stars'}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-2 text-sm">
          Your review
          <textarea
            name="comment"
            required
            minLength={10}
            maxLength={2000}
            rows={5}
            disabled={busy}
            className="rounded border border-[#e8dec8] bg-white p-3"
          />
        </label>
        <p className="text-xs text-stone-600">
          10–2,000 characters. Please leave out personal contact details.
        </p>
        {error && (
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={busy}
          className="min-h-11 rounded bg-[#74252a] px-4 text-sm text-white disabled:opacity-50"
        >
          {busy ? 'Sending…' : 'Send for approval'}
        </button>
      </form>
    </dialog>
  );
}
export default function ProductReviews({ product, onSummary }) {
  const [retry, setRetry] = useState(0),
    [state, setState] = useState({}),
    [open, setOpen] = useState(false),
    [message, setMessage] = useState('');
  const navigate = useNavigate(),
    location = useLocation(),
    key = `${product.id}:${retry}`;
  const request = useRef(null);
  useEffect(() => {
    const c = new AbortController();
    request.current = { key, controller: c, loading: false, page: 1 };
    catalogClient
      .reviews(product.id, 1, c.signal)
      .then((data) => {
        if (!c.signal.aborted) {
          setState({ key, data });
          onSummary?.(product.id, data.summary);
        }
      })
      .catch((error) => {
        if (!c.signal.aborted) setState({ key, error: error.message });
      });
    return () => c.abort();
  }, [product.id, key, onSummary]);
  useEffect(() => {
    const refresh = () => setRetry((n) => n + 1);
    window.addEventListener('focus', refresh);
    return () => window.removeEventListener('focus', refresh);
  }, []);
  const current = state.key === key ? state : {};
  async function loadMore() {
    const active = request.current;
    const data = current.data;
    if (
      !data ||
      !active ||
      active.key !== key ||
      active.loading ||
      data.page !== active.page ||
      data.page * data.pageSize >= data.summary.total
    )
      return;
    active.loading = true;
    setState((previous) =>
      previous.key === key
        ? { ...previous, loadingMore: true, moreError: '' }
        : previous,
    );
    try {
      const next = await catalogClient.reviews(
        product.id,
        data.page + 1,
        active.controller.signal,
      );
      if (active.controller.signal.aborted) return;
      active.page = next.page;
      setState((previous) => {
        if (previous.key !== key) return previous;
        const known = new Set(previous.data.items.map((item) => item.id));
        return {
          key,
          data: {
            ...next,
            items: [
              ...previous.data.items,
              ...next.items.filter((item) => !known.has(item.id)),
            ],
          },
        };
      });
      onSummary?.(product.id, next.summary);
    } catch (error) {
      if (!active.controller.signal.aborted)
        setState((previous) =>
          previous.key === key
            ? { ...previous, moreError: error.message }
            : previous,
        );
    } finally {
      active.loading = false;
      if (!active.controller.signal.aborted)
        setState((previous) =>
          previous.key === key ? { ...previous, loadingMore: false } : previous,
        );
    }
  }
  async function writeReview() {
    try {
      await accountClient.profile();
      setOpen(true);
      setMessage('');
    } catch (error) {
      if (error.status === 401)
        navigate(
          `/login?redirect=${encodeURIComponent(location.pathname + '#product-reviews')}`,
        );
      else setMessage(error.message);
    }
  }
  return (
    <div>
      {current.data ? (
        <>
          <ProductReviewsSection
            product={{ ...product, reviews: current.data.items }}
            summary={current.data.summary}
            onWriteReview={writeReview}
            onLoadMore={loadMore}
            loadingMore={current.loadingMore}
            loadMoreError={current.moreError}
          />
        </>
      ) : (
        <div className="mx-auto my-8 max-w-[1320px] px-6">
          {current.error ? (
            <>
              <p role="alert">{current.error}</p>
              <button
                type="button"
                onClick={() => setRetry((n) => n + 1)}
                className="mt-2 underline"
              >
                Retry reviews
              </button>
            </>
          ) : (
            <p role="status">Loading customer reviews…</p>
          )}
        </div>
      )}
      {message && (
        <p
          role="status"
          className="mx-auto mb-8 max-w-[1320px] px-6 text-sm text-[#24733a]"
        >
          {message}
        </p>
      )}
      {open && (
        <ReviewForm
          product={product}
          onClose={() => setOpen(false)}
          onSubmitted={(text) => {
            setOpen(false);
            setMessage(text);
          }}
        />
      )}
    </div>
  );
}
