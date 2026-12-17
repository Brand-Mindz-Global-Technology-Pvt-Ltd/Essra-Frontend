import { useEffect, useState } from 'react';
import AdminDialog from './AdminDialog';
import { adminClient } from '@/lib/http/adminClient';

export default function AdminProductReviews({ product, onClose }) {
  const [status, setStatus] = useState('Pending'),
    [page, setPage] = useState(1),
    [revision, setRevision] = useState(0),
    [state, setState] = useState({}),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(''),
    [notice, setNotice] = useState('');
  const key = `${product.id}:${status}:${page}:${revision}`;
  useEffect(() => {
    const c = new AbortController();
    adminClient
      .productReviews(product.id, { status, page, pageSize: 10 }, c.signal)
      .then((data) => {
        if (!c.signal.aborted) setState({ key, data });
      })
      .catch((e) => {
        if (!c.signal.aborted) setState({ key, error: e.message });
      });
    return () => c.abort();
  }, [product.id, status, page, key]);
  const current = state.key === key ? state : {};
  async function moderate(review, next) {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      await adminClient.moderateProductReview(product.id, review.id, {
        status: next,
        expectedRevision: review.revision,
      });
      setNotice(
        next === 'Approved'
          ? 'Review approved and published.'
          : 'Review rejected and hidden from the website.',
      );
      setPage(1);
      setRevision((n) => n + 1);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <AdminDialog
      title={`Reviews: ${product.name}`}
      onClose={onClose}
      busy={busy}
    >
      <p className="mb-4 text-sm text-stone-600">
        Only approved reviews appear on this product. Verified Buyer is
        determined from delivered orders.
      </p>
      <label className="mb-4 flex items-center gap-3 text-sm">
        Status
        <select
          aria-label="Review status filter"
          disabled={busy}
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
            setError('');
          }}
          className="rounded border p-2"
        >
          <option value="Pending">Pending approval</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
          <option value="">All reviews</option>
        </select>
      </label>
      <button
        type="button"
        disabled={busy}
        onClick={() => {
          setError('');
          setRevision((n) => n + 1);
        }}
        className="mb-4 text-sm underline"
      >
        Refresh reviews
      </button>
      {notice && (
        <p role="status" className="mb-3 text-sm text-green-800">
          {notice}
        </p>
      )}
      {error && (
        <p role="alert" className="mb-3 text-sm text-red-700">
          {error}
        </p>
      )}
      {current.error ? (
        <div role="alert">
          {current.error}
          <button
            type="button"
            className="ml-3 underline"
            onClick={() => setRevision((n) => n + 1)}
          >
            Retry
          </button>
        </div>
      ) : !current.data ? (
        <p role="status">Loading reviews…</p>
      ) : (
        <>
          <p className="mb-3 text-xs text-stone-500">
            {current.data.total} reviews
          </p>
          {!current.data.items.length && (
            <p className="py-6 text-sm">No reviews with this status.</p>
          )}
          <ul className="space-y-4">
            {current.data.items.map((review) => (
              <li
                key={review.id}
                className="rounded-lg border border-[#e8dec8] p-4"
              >
                <div className="flex justify-between gap-3 text-sm">
                  <strong>{review.authorName}</strong>
                  <span>
                    {review.rating}/5 · {review.status}
                  </span>
                </div>
                <p className="mt-1 text-xs text-stone-500">
                  {new Date(review.createdAt).toLocaleDateString('en-GB', {
                    timeZone: 'UTC',
                  })}
                  {review.verifiedBuyer ? ' · Verified buyer' : ''}
                </p>
                <p className="my-3 whitespace-pre-line break-words text-sm">
                  {review.comment}
                </p>
                <div className="flex gap-3">
                  <button
                    type="button"
                    disabled={busy || review.status === 'Approved'}
                    onClick={() => moderate(review, 'Approved')}
                    className="rounded bg-[#74252a] px-3 py-2 text-xs text-white disabled:opacity-40"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    disabled={busy || review.status === 'Rejected'}
                    onClick={() => moderate(review, 'Rejected')}
                    className="rounded border px-3 py-2 text-xs disabled:opacity-40"
                  >
                    Reject
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-5 flex justify-end gap-4 text-sm">
            <button
              type="button"
              disabled={busy || page === 1}
              onClick={() => setPage((n) => n - 1)}
              className="disabled:opacity-40"
            >
              Previous
            </button>
            <span>Page {page}</span>
            <button
              type="button"
              disabled={
                busy || page * current.data.pageSize >= current.data.total
              }
              onClick={() => setPage((n) => n + 1)}
              className="disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </>
      )}
    </AdminDialog>
  );
}
