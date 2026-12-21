import { useEffect, useRef, useState } from 'react';
import { RefreshCw, Search, ShieldAlert, FlaskConical } from 'lucide-react';
import DataState from '@/components/admin/DataState';
import { adminClient } from '@/lib/http/adminClient';
import { adminClasses } from '@/styles/admin.classes';

const money = (value, currency = 'INR') => new Intl.NumberFormat('en-IN', { style: 'currency', currency }).format(Number(value || 0));
const date = (value) => value ? new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value)) : '—';

async function launchCashfree(paymentSessionId) {
  if (!window.Cashfree) {
    await new Promise((resolve, reject) => {
      const existing = document.querySelector('script[data-essra-cashfree-sdk]');
      if (existing) {
        existing.addEventListener('load', resolve, { once: true });
        existing.addEventListener('error', reject, { once: true });
        if (window.Cashfree) resolve();
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://sdk.cashfree.com/js/v3/cashfree.js';
      script.async = true;
      script.dataset.essraCashfreeSdk = 'true';
      script.onload = resolve;
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }
  if (!window.Cashfree) throw new Error('Cashfree checkout could not be loaded.');
  const cashfree = window.Cashfree({ mode: 'sandbox' });
  await cashfree.checkout({ paymentSessionId, redirectTarget: '_self' });
}

export default function Payments() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [data, setData] = useState(null);
  const [sandboxData, setSandboxData] = useState(null);
  const [sandboxConfig, setSandboxConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');
  const [notice, setNotice] = useState('');
  const returnedAttemptHandled = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      adminClient.paymentList({ page, pageSize: 20, search, status }, controller.signal),
      adminClient.sandboxPaymentConfig(controller.signal),
    ]).then(async ([payments, config]) => {
      if (controller.signal.aborted) return;
      setData(payments);
      setSandboxConfig(config);
      if (config.sandboxTestingEnabled) {
        const tests = await adminClient.sandboxPaymentList({ page: 1, pageSize: 20 }, controller.signal);
        if (!controller.signal.aborted) setSandboxData(tests);
      }
      if (!controller.signal.aborted) { setError(''); setLoading(false); }
    }).catch((cause) => { if (!controller.signal.aborted) { setError(cause.message); setLoading(false); } });
    return () => controller.abort();
  }, [page, search, status, revision]);

  async function refreshSandbox() {
    if (!sandboxConfig?.sandboxTestingEnabled) return;
    setSandboxData(await adminClient.sandboxPaymentList({ page: 1, pageSize: 20 }));
  }

  async function recheck(id, sandbox = false) {
    setBusy(id); setNotice(''); setError('');
    try {
      const result = sandbox ? await adminClient.recheckSandboxPayment(id) : await adminClient.recheckPayment(id);
      setNotice(`${sandbox ? 'Sandbox ' : ''}provider status checked: ${result.status}.`);
      if (sandbox) await refreshSandbox(); else setRevision((value) => value + 1);
    } catch (cause) { setError(cause.message); }
    finally { setBusy(''); }
  }

  async function reconcile() {
    setBusy('batch'); setNotice(''); setError('');
    try { const result = await adminClient.reconcilePayments(10); setNotice(`Reconciliation checked ${result.checked} payment attempt${result.checked === 1 ? '' : 's'}.`); setRevision((value) => value + 1); }
    catch (cause) { setError(cause.message); }
    finally { setBusy(''); }
  }

  async function startSandboxPayment(orderId = null) {
    setBusy('sandbox-create'); setNotice(''); setError('');
    try {
      const result = orderId
        ? await adminClient.retrySandboxPayment(orderId, crypto.randomUUID())
        : await adminClient.createSandboxPayment(crypto.randomUUID());
      if (!result.paymentSessionId) throw new Error(`Sandbox payment is ${result.status}. Recheck the attempt before retrying.`);
      await launchCashfree(result.paymentSessionId);
      setNotice('Cashfree sandbox checkout opened. This test does not create a customer order.');
      await refreshSandbox();
    } catch (cause) { setError(cause.message); }
    finally { setBusy(''); }
  }

  useEffect(() => {
    const attemptId = new URLSearchParams(window.location.search).get('sandboxAttemptId');
    if (!attemptId || !sandboxConfig?.sandboxTestingEnabled || returnedAttemptHandled.current) return;
    returnedAttemptHandled.current = true;
    const url = new URL(window.location.href);
    url.searchParams.delete('sandboxAttemptId');
    window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
    recheck(attemptId, true);
  // The return query is handled once after tester access is confirmed.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sandboxConfig]);

  return <section className={adminClasses('bm-page')}>
    <header className="mb-6"><h1 className="font-dm-text text-3xl text-ink">Payments</h1><p className="mt-2 text-body">Production payment history and restricted sandbox testing are shown separately.</p></header>
    {sandboxConfig?.sandboxTestingEnabled && <section aria-labelledby="sandbox-payments-title" className="mb-8 rounded-2xl border border-amber-300 bg-amber-50 p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex gap-3"><FlaskConical className="mt-1 shrink-0 text-amber-800"/><div><h2 id="sandbox-payments-title" className="text-xl font-semibold text-amber-950">TEST PAYMENT MODE · Cashfree Sandbox</h2><p className="mt-1 max-w-3xl text-sm text-amber-900">Restricted to approved administrators. Uses synthetic customer details and separate sandbox tables. These records do not create customer orders, trigger fulfilment or enter sales, spend, invoice or GST reports.</p><p className="mt-2 text-sm font-medium text-amber-950">Fixed test amount: {money(sandboxConfig.amount, sandboxConfig.currency)} · No real payment is collected.</p></div></div>
        <button disabled={busy === 'sandbox-create'} onClick={startSandboxPayment} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-amber-900 px-4 font-semibold text-white disabled:opacity-50">{busy === 'sandbox-create' ? 'Preparing sandbox…' : 'Start sandbox payment'}</button>
      </div>
        {sandboxData?.items?.length ? <div className="mt-5 overflow-x-auto rounded-xl border border-amber-200 bg-white"><table className="w-full min-w-[900px] text-left text-sm"><thead className="bg-amber-100 text-xs uppercase text-amber-950"><tr>{['Test order','Provider order','Amount','Status','Date','Action'].map((heading) => <th className="px-4 py-3" key={heading}>{heading}</th>)}</tr></thead><tbody className="divide-y divide-amber-100">{sandboxData.items.map((row) => <tr key={row.paymentId}><td className="px-4 py-3"><strong>{row.orderNumber}</strong><span className="block text-xs text-body">Synthetic test customer</span></td><td className="px-4 py-3 font-mono text-xs">{row.providerOrderId}</td><td className="px-4 py-3">{money(row.amount, row.currency)}</td><td className="px-4 py-3">{row.paymentStatus}{row.failureReason && <span className="block text-xs text-brand-red">{row.failureReason}</span>}</td><td className="px-4 py-3">{date(row.transactionDate)}</td><td className="px-4 py-3"><div className="flex gap-2"><button disabled={busy === row.paymentId} onClick={() => recheck(row.paymentId, true)} className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-product-border px-3 disabled:opacity-50"><RefreshCw size={14}/>{busy === row.paymentId ? 'Checking' : 'Recheck'}</button>{['Failed','Expired'].includes(row.paymentStatus) && <button disabled={Boolean(busy)} onClick={() => startSandboxPayment(row.sandboxOrderId)} className="min-h-9 rounded-lg border border-amber-700 px-3 text-amber-950 disabled:opacity-50">Retry this test order</button>}</div></td></tr>)}</tbody></table></div> : <p className="mt-4 text-sm text-amber-900">No sandbox test attempts yet.</p>}
    </section>}
    <div className="mb-5 flex flex-wrap items-center gap-3 rounded-xl border border-product-border bg-white p-4">
      <label className="relative min-w-56 flex-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-body" size={17}/><input aria-label="Search payments" value={search} onChange={(event) => { setPage(1); setSearch(event.target.value); }} placeholder="Order, customer or provider ID" className="min-h-10 w-full rounded-lg border border-product-border pl-9 pr-3"/></label>
      <select aria-label="Payment status" value={status} onChange={(event) => { setPage(1); setStatus(event.target.value); }} className="min-h-10 rounded-lg border border-product-border px-3"><option value="">All statuses</option>{['Creating','Pending','Unknown','Paid','Failed','Expired'].map((value) => <option key={value}>{value}</option>)}</select>
      <button disabled={busy === 'batch'} onClick={reconcile} className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-product-border px-3 disabled:opacity-50"><RefreshCw size={15}/>{busy === 'batch' ? 'Checking' : 'Reconcile pending'}</button>
    </div>
    {notice && <p role="status" className="mb-4 text-sm text-green-700">{notice}</p>}
    {error ? <DataState title="Payments could not be loaded" message={error} onRetry={() => setRevision((value) => value + 1)} /> : loading && !data ? <DataState loading title="Loading payments" /> : !data?.items?.length ? <DataState title="No production payment attempts" message="Public online payment attempts appear here only after production checkout is explicitly enabled." /> : <div className="overflow-x-auto rounded-xl border border-product-border bg-white"><table className="w-full min-w-[950px] text-left text-sm"><thead className="bg-section-warm text-xs uppercase text-body"><tr>{['Order / Customer','Provider order','Amount','Status','Captured / refunded','Reconciliation','Created','Action'].map((heading) => <th className="px-4 py-3" key={heading}>{heading}</th>)}</tr></thead><tbody className="divide-y divide-product-border">{data.items.map((row) => <tr key={row.paymentId}><td className="px-4 py-3"><strong>{row.orderNumber}</strong><span className="block text-xs text-body">{row.customerName} · {row.customerEmail}</span></td><td className="px-4 py-3 font-mono text-xs">{row.providerOrderId}</td><td className="px-4 py-3">{money(row.amount, row.currency)}</td><td className="px-4 py-3">{row.paymentStatus}{row.failureReason && <span className="block max-w-40 text-xs text-brand-red">{row.failureReason}</span>}</td><td className="px-4 py-3">{money(row.grossPaid, row.currency)}<span className="block text-xs text-body">Refunded {money(row.refunded, row.currency)}</span></td><td className="px-4 py-3">{row.reconciliationStatus === 'Review' ? <span className="inline-flex items-center gap-1 text-brand-red"><ShieldAlert size={14}/> Review</span> : row.reconciliationStatus}</td><td className="px-4 py-3">{date(row.transactionDate)}</td><td className="px-4 py-3"><button disabled={busy === row.paymentId} onClick={() => recheck(row.paymentId)} className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-product-border px-3 disabled:opacity-50"><RefreshCw size={14}/>{busy === row.paymentId ? 'Checking' : 'Recheck'}</button></td></tr>)}</tbody></table><div className="flex items-center justify-between border-t border-product-border p-4 text-sm"><span>{data.total} attempts</span><div className="flex gap-2"><button disabled={page <= 1} onClick={() => setPage((value) => value - 1)} className="rounded border px-3 py-2 disabled:opacity-40">Previous</button><span className="px-2 py-2">{page}</span><button disabled={page * data.pageSize >= data.total} onClick={() => setPage((value) => value + 1)} className="rounded border px-3 py-2 disabled:opacity-40">Next</button></div></div></div>}
    <p className="mt-4 text-xs text-body">A successful provider payment is not by itself proof of fulfillment; review flagged, duplicate or late captures before taking order action.</p>
  </section>;
}
