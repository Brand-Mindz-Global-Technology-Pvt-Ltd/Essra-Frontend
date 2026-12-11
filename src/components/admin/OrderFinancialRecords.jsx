import { useEffect, useState } from 'react';
import { adminClient } from '@/lib/http/adminClient';
import { financialMoney } from '@/utils/customerList';
const empty = {
  kind: 'Payment',
  status: 'Completed',
  reference: '',
  amount: '',
  transactionAt: '',
  evidenceReference: '',
};
export default function OrderFinancialRecords({ order }) {
  const [open, setOpen] = useState(false),
    [data, setData] = useState(null),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false),
    [form, setForm] = useState(empty),
    [editing, setEditing] = useState(null),
    [evidence, setEvidence] = useState(''),
    [revision, setRevision] = useState(0),
    [notice, setNotice] = useState('');
  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    adminClient
      .orderFinancials(order.id, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) setData(result);
      })
      .catch((error) => {
        if (!controller.signal.aborted) setError(error.message);
      });
    return () => controller.abort();
  }, [order.id, open, revision]);
  const change = (event) =>
    setForm({ ...form, [event.target.name]: event.target.value });
  async function save(event) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const when = new Date(form.transactionAt + 'Z').toISOString();
      if (editing)
        await adminClient.updateOrderFinancial(order.id, editing, {
          status: form.status,
          transactionAt: when,
          evidenceReference: form.evidenceReference,
        });
      else
        await adminClient.recordOrderFinancial(order.id, {
          ...form,
          currency: order.currency,
          transactionAt: when,
        });
      setForm(empty);
      setEditing(null);
      setNotice(
        'Financial evidence saved. No payment or refund was initiated.',
      );
      setRevision((value) => value + 1);
      window.dispatchEvent(
        new window.Event('essra:customer-financial-updated'),
      );
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }
  async function reconcile(complete) {
    if (busy || !evidence.trim()) return;
    setBusy(true);
    setError('');
    try {
      await adminClient.reconcileOrderFinancial(order.id, {
        complete,
        evidenceReference: evidence,
      });
      setEvidence('');
      setNotice('Financial history verification saved.');
      setRevision((value) => value + 1);
      window.dispatchEvent(
        new window.Event('essra:customer-financial-updated'),
      );
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }
  const input = 'mt-1 w-full rounded-lg border border-stone-300 bg-white p-2';
  return (
    <details
      className="rounded-xl border border-stone-200 p-4"
      onToggle={(event) => {
        setError('');
        setOpen(event.currentTarget.open);
      }}
    >
      <summary className="cursor-pointer text-lg font-semibold">
        Verified payment and refund records
      </summary>
      <p className="mt-3 text-xs text-stone-600">
        Record existing transactions only. These controls do not collect
        payments or issue refunds. Legacy order status labels are not financial
        evidence.
      </p>
      {error && (
        <p role="alert" className="mt-3 text-red-700">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="mt-3 text-green-800">
          {notice}
        </p>
      )}
      {open && !data && !error && (
        <p role="status">Loading financial records...</p>
      )}
      {data && (
        <>
          <dl className="my-4 grid gap-3 sm:grid-cols-3">
            {[
              ['Gross Paid Amount', 'grossPaidAmount'],
              ['Refunded Amount', 'refundedAmount'],
              ['Net Spend', 'netSpend'],
            ].map(([label, key]) => (
              <div key={key}>
                <dt className="text-xs text-stone-500">{label}</dt>
                <dd>
                  {data.totals?.[key] == null
                    ? 'Unavailable ? financial history incomplete'
                    : financialMoney(order.currency, data.totals[key])}
                </dd>
              </div>
            ))}
          </dl>
          {data.totals && !data.totals.financialDataComplete && (
            <p className="my-3 text-xs text-stone-600">
              Verified records subtotal only: collected{' '}
              {financialMoney(
                order.currency,
                data.totals.verifiedGrossPaidAmount || '0.00',
              )}
              ; completed refunds{' '}
              {financialMoney(
                order.currency,
                data.totals.verifiedRefundedAmount || '0.00',
              )}
              . Additional historical transactions may be missing.
            </p>
          )}
          <p className="text-xs">
            History:{' '}
            {data.reconciliation?.complete
              ? 'Verified complete'
              : 'Incomplete / unverified'}
            .{' '}
            {data.reconciliation?.verifiedBy &&
              `Verified by ${data.reconciliation.verifiedBy}.`}
          </p>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr>
                  {[
                    'Reference',
                    'Kind',
                    'Amount',
                    'Status',
                    'Transaction (UTC)',
                    'Recorded by',
                    'Evidence',
                  ].map((label) => (
                    <th className="p-2" key={label}>
                      {label}
                    </th>
                  ))}
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {data.records.map((record) => (
                  <tr key={record.id}>
                    <td className="p-2">{record.reference}</td>
                    <td>{record.kind}</td>
                    <td>{financialMoney(record.currency, record.amount)}</td>
                    <td>{record.status}</td>
                    <td>{record.transactionAt}</td>
                    <td>{record.updatedBy}</td>
                    <td>{record.evidenceReference}</td>
                    <td>
                      {record.status === 'Pending' && (
                        <button
                          type="button"
                          disabled={busy}
                          className="underline"
                          onClick={() => {
                            setEditing(record.id);
                            setForm({
                              kind: record.kind,
                              status: 'Completed',
                              reference: record.reference,
                              amount: record.amount,
                              transactionAt: record.transactionAt.slice(0, 19),
                              evidenceReference: record.evidenceReference,
                            });
                          }}
                        >
                          Update pending record
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <form
            aria-label="Record existing financial transaction"
            onSubmit={save}
            className="mt-5 grid gap-3 sm:grid-cols-2"
          >
            <label>
              Kind
              <select
                name="kind"
                value={form.kind}
                onChange={change}
                disabled={busy || !!editing}
                className={input}
              >
                <option>Payment</option>
                <option>Refund</option>
              </select>
            </label>
            <label>
              Status
              <select
                name="status"
                value={form.status}
                onChange={change}
                disabled={busy}
                className={input}
              >
                {!editing && <option>Pending</option>}
                <option>Completed</option>
                <option>Failed</option>
              </select>
            </label>
            <label>
              Transaction reference
              <input
                required
                name="reference"
                maxLength={100}
                value={form.reference}
                onChange={change}
                disabled={busy || !!editing}
                className={input}
              />
            </label>
            <label>
              Amount ({order.currency})
              <input
                required
                name="amount"
                inputMode="decimal"
                pattern="(0|[1-9][0-9]*)([.][0-9]{1,2})?"
                placeholder="100.00"
                value={form.amount}
                onChange={change}
                disabled={busy || !!editing}
                className={input}
              />
            </label>
            <label>
              Transaction time (UTC)
              <input
                required
                type="datetime-local"
                step="1"
                name="transactionAt"
                value={form.transactionAt}
                onChange={change}
                disabled={busy}
                className={input}
              />
            </label>
            <label>
              Verification evidence reference
              <input
                required
                name="evidenceReference"
                maxLength={250}
                value={form.evidenceReference}
                onChange={change}
                disabled={busy}
                className={input}
              />
            </label>
            <button
              disabled={busy}
              className="rounded-lg bg-[#6e2125] p-3 text-white"
              type="submit"
            >
              {busy
                ? 'Saving...'
                : editing
                  ? 'Save verified status'
                  : 'Record existing transaction'}
            </button>
            {editing && (
              <button
                disabled={busy}
                type="button"
                onClick={() => {
                  setEditing(null);
                  setForm(empty);
                }}
              >
                Cancel update
              </button>
            )}
          </form>
          <div className="mt-5 border-t pt-4">
            <p className="text-xs">
              Confirm complete only after checking that every collected payment
              and completed refund is recorded, including historical
              transactions. A verified empty history means no money was
              collected or refunded.
            </p>
            <label className="mt-2 block">
              Reconciliation evidence
              <input
                value={evidence}
                onChange={(event) => setEvidence(event.target.value)}
                maxLength={250}
                className={input}
              />
            </label>
            <div className="mt-3 flex gap-3">
              <button
                type="button"
                disabled={busy || !evidence.trim()}
                className="rounded-lg border p-2"
                onClick={() => reconcile(true)}
              >
                Confirm financial history complete
              </button>
              <button
                type="button"
                disabled={busy || !evidence.trim()}
                className="rounded-lg border p-2"
                onClick={() => reconcile(false)}
              >
                Mark history incomplete
              </button>
            </div>
          </div>
        </>
      )}
    </details>
  );
}
