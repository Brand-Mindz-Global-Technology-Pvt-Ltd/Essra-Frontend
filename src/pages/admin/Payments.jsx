import { useEffect, useState } from 'react';
import { RefreshCw, Search, ShieldAlert } from 'lucide-react';
import DataState from '@/components/admin/DataState';
import { adminClient } from '@/lib/http/adminClient';
import { adminClasses } from '@/styles/admin.classes';

const money = (value, currency = 'INR') => new Intl.NumberFormat('en-IN', { style: 'currency', currency }).format(Number(value || 0));
const date = (value) => value ? new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value)) : '—';

export default function Payments() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    adminClient.paymentList({ page, pageSize: 20, search, status }, controller.signal)
      .then((payments) => { if (!controller.signal.aborted) { setData(payments); setError(''); setLoading(false); } })
      .catch((cause) => { if (!controller.signal.aborted) { setError(cause.message); setLoading(false); } });
    return () => controller.abort();
  }, [page, search, status, revision]);

  async function recheck(id) {
    setBusy(id); setNotice(''); setError('');
    try { const result = await adminClient.recheckPayment(id); setNotice(`Provider status checked: ${result.status}.`); setRevision((value) => value + 1); }
    catch (cause) { setError(cause.message); }
    finally { setBusy(''); }
  }

  async function reconcile() {
    setBusy('batch'); setNotice(''); setError('');
    try { const result = await adminClient.reconcilePayments(10); setNotice(`Reconciliation checked ${result.checked} payment attempt${result.checked === 1 ? '' : 's'}.`); setRevision((value) => value + 1); }
    catch (cause) { setError(cause.message); }
    finally { setBusy(''); }
  }

  return <section className={adminClasses('bm-page')}>
    <header className="mb-6"><h1 className="font-dm-text text-3xl text-ink">Payments</h1><p className="mt-2 text-body">Online payment attempts linked to customer orders. Sandbox test payments are clearly marked and excluded from real financial totals.</p></header>
    <div className="mb-5 flex flex-wrap items-center gap-3 rounded-xl border border-product-border bg-white p-4">
      <label className="relative min-w-56 flex-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-body" size={17}/><input aria-label="Search payments" value={search} onChange={(event) => { setPage(1); setSearch(event.target.value); }} placeholder="Order, customer or provider ID" className="min-h-10 w-full rounded-lg border border-product-border pl-9 pr-3"/></label>
      <select aria-label="Payment status" value={status} onChange={(event) => { setPage(1); setStatus(event.target.value); }} className="min-h-10 rounded-lg border border-product-border px-3"><option value="">All statuses</option>{['Creating','Pending','Unknown','Paid','Failed','Expired'].map((value) => <option key={value}>{value}</option>)}</select>
      <button disabled={busy === 'batch'} onClick={reconcile} className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-product-border px-3 disabled:opacity-50"><RefreshCw size={15}/>{busy === 'batch' ? 'Checking' : 'Reconcile pending'}</button>
    </div>
    {notice && <p role="status" className="mb-4 text-sm text-green-700">{notice}</p>}
    {error ? <DataState title="Payments could not be loaded" message={error} onRetry={() => setRevision((value) => value + 1)} /> : loading && !data ? <DataState loading title="Loading payments" /> : !data?.items?.length ? <DataState title="No payment attempts" message="Customer online payment attempts appear here after checkout is enabled." /> : <div className="overflow-x-auto rounded-xl border border-product-border bg-white"><table className="w-full min-w-[1000px] text-left text-sm"><thead className="bg-section-warm text-xs uppercase text-body"><tr>{['Order / Customer','Provider order','Environment','Amount','Status','Captured / refunded','Reconciliation','Created','Action'].map((heading) => <th className="px-4 py-3" key={heading}>{heading}</th>)}</tr></thead><tbody className="divide-y divide-product-border">{data.items.map((row) => <tr key={row.paymentId}><td className="px-4 py-3"><strong>{row.orderNumber}</strong><span className="block text-xs text-body">{row.customerName} · {row.customerEmail}</span></td><td className="px-4 py-3 font-mono text-xs">{row.providerOrderId}</td><td className="px-4 py-3">{row.paymentEnvironment === 'sandbox' ? <span className="rounded-full bg-amber-100 px-2 py-1 text-xs font-semibold text-amber-900">Test payment</span> : row.paymentEnvironment === 'production' ? 'Production' : 'Unknown'}</td><td className="px-4 py-3">{money(row.amount, row.currency)}</td><td className="px-4 py-3">{row.paymentStatus}{row.failureReason && <span className="block max-w-40 text-xs text-brand-red">{row.failureReason}</span>}</td><td className="px-4 py-3">{money(row.grossPaid, row.currency)}<span className="block text-xs text-body">Refunded {money(row.refunded, row.currency)}</span></td><td className="px-4 py-3">{row.reconciliationStatus === 'Review' ? <span className="inline-flex items-center gap-1 text-brand-red"><ShieldAlert size={14}/> Review</span> : row.reconciliationStatus}</td><td className="px-4 py-3">{date(row.transactionDate)}</td><td className="px-4 py-3"><button disabled={busy === row.paymentId} onClick={() => recheck(row.paymentId)} className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-product-border px-3 disabled:opacity-50"><RefreshCw size={14}/>{busy === row.paymentId ? 'Checking' : 'Recheck'}</button></td></tr>)}</tbody></table><div className="flex items-center justify-between border-t border-product-border p-4 text-sm"><span>{data.total} attempts</span><div className="flex gap-2"><button disabled={page <= 1} onClick={() => setPage((value) => value - 1)} className="rounded border px-3 py-2 disabled:opacity-40">Previous</button><span className="px-2 py-2">{page}</span><button disabled={page * data.pageSize >= data.total} onClick={() => setPage((value) => value + 1)} className="rounded border px-3 py-2 disabled:opacity-40">Next</button></div></div></div>}
    <p className="mt-4 text-xs text-body">A successful provider payment is not by itself proof of fulfillment; review flagged, duplicate or late captures before taking order action.</p>
  </section>;
}
