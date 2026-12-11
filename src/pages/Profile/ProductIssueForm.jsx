import { useState } from 'react';
import { accountClient } from '@/lib/http/accountClient';
export default function ProductIssueForm({ order }) {
  const [open, setOpen] = useState(false),
    [itemId, setItemId] = useState(''),
    [issueType, setIssueType] = useState('Quality'),
    [description, setDescription] = useState(''),
    [requestId] = useState(() => crypto.randomUUID()),
    [busy, setBusy] = useState(false),
    [result, setResult] = useState(null),
    [error, setError] = useState('');
  const items = order.items.filter((item) =>
    /^[a-f0-9-]{36}$/i.test(item.id || ''),
  );
  return (
    <section className="mt-6 rounded-xl border border-product-border p-5">
      <h4 className="font-semibold">Need help with a product?</h4>
      <p className="mt-2 text-sm">
        Reports are reviewed by support. Submitting a report does not approve a
        return, replacement or refund.
      </p>
      {!items.length ? (
        <a href="/contact" className="underline">
          Contact support about this order
        </a>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="mt-3 text-brand-red underline"
        >
          Report a product issue
        </button>
      )}
      {open && !result && (
        <form
          className="mt-4 grid gap-3"
          onSubmit={async (e) => {
            e.preventDefault();
            if (busy) return;
            setBusy(true);
            setError('');
            try {
              setResult(
                await accountClient.reportIssue(order.id, {
                  requestId,
                  itemId,
                  issueType,
                  description,
                }),
              );
            } catch (e) {
              setError(e.message);
            } finally {
              setBusy(false);
            }
          }}
        >
          <label>
            Product
            <select
              required
              value={itemId}
              onChange={(e) => setItemId(e.target.value)}
              className="ml-3 rounded border p-2"
            >
              <option value="">Choose product</option>
              {items.map((item) => (
                <option value={item.id} key={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Issue type
            <select
              value={issueType}
              onChange={(e) => setIssueType(e.target.value)}
              className="ml-3 rounded border p-2"
            >
              {['Quality', 'Damaged packaging', 'Wrong product', 'Other'].map(
                (type) => (
                  <option key={type}>{type}</option>
                ),
              )}
            </select>
          </label>
          <label>
            Description
            <textarea
              required
              minLength={10}
              maxLength={3000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-2 w-full rounded border p-3"
            />
          </label>
          <button
            disabled={busy}
            type="submit"
            className="rounded bg-deep-red p-3 text-white"
          >
            {busy ? 'Submitting…' : 'Send report for review'}
          </button>
        </form>
      )}
      {error && <p role="alert">{error}</p>}
      {result && (
        <p role="status" className="mt-3">
          {result.message} Support reference: {result.reference}
        </p>
      )}
    </section>
  );
}
