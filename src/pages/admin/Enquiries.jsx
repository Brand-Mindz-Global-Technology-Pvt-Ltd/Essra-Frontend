import { useEffect, useState } from 'react';
import { Download, Eye, Mail, Plus, RefreshCw } from 'lucide-react';
import AdminDialog from '@/components/admin/AdminDialog';
import DataState from '@/components/admin/DataState';
import { adminClient } from '@/lib/http/adminClient';
import { adminClasses } from '@/styles/admin.classes';

const statuses = ['New', 'In Progress', 'Resolved', 'Closed'];
const dateTime = (value) => value ? new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value)) : '—';
const fieldClass = 'min-h-10 w-full rounded-lg border border-[#e8dec8] bg-white px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-[#bf0013]';

export default function Enquiries() {
  const [tab, setTab] = useState('inbox');
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  const [selected, setSelected] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState('');
  const [draftStatus, setDraftStatus] = useState('New');
  const [draftNote, setDraftNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const [departments, setDepartments] = useState([]);
  const [departmentBusy, setDepartmentBusy] = useState(false);
  const [departmentError, setDepartmentError] = useState('');
  const [departmentDraft, setDepartmentDraft] = useState(null);
  const [departmentEditorOpen, setDepartmentEditorOpen] = useState(false);
  const [departmentValues, setDepartmentValues] = useState({ name: '', description: '', sortOrder: 0, active: true });

  useEffect(() => {
    if (tab !== 'inbox') return;
    const controller = new AbortController();
    Promise.resolve().then(() => {
      if (controller.signal.aborted) return null;
      setLoading(true);
      return adminClient.enquiryList({ page, pageSize: 20, search, status }, controller.signal);
    })
      .then((result) => { if (!controller.signal.aborted) { setData(result); setError(''); } })
      .catch((cause) => { if (!controller.signal.aborted) setError(cause.message); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [tab, page, search, status, revision]);

  useEffect(() => {
    if (tab !== 'departments') return;
    const controller = new AbortController();
    Promise.resolve().then(() => {
      if (controller.signal.aborted) return null;
      setDepartmentBusy(true);
      return adminClient.enquiryDepartments(controller.signal);
    })
      .then((result) => { if (!controller.signal.aborted) { setDepartments(result.items || []); setDepartmentError(''); } })
      .catch((cause) => { if (!controller.signal.aborted) setDepartmentError(cause.message); })
      .finally(() => { if (!controller.signal.aborted) setDepartmentBusy(false); });
    return () => controller.abort();
  }, [tab, revision]);

  const selectedId = selected?.id;
  useEffect(() => {
    if (!selectedId) return;
    const controller = new AbortController();
    Promise.resolve().then(() => {
      if (controller.signal.aborted) return null;
      setDetail(null);
      setDetailLoading(true);
      return adminClient.enquiryDetails(selectedId, controller.signal);
    })
      .then((result) => { if (!controller.signal.aborted) { setDetail(result); setDraftStatus(result.status); setDraftNote(result.adminNote || ''); setDetailError(''); } })
      .catch((cause) => { if (!controller.signal.aborted) setDetailError(cause.message); })
      .finally(() => { if (!controller.signal.aborted) setDetailLoading(false); });
    return () => controller.abort();
  }, [selectedId, revision]);

  async function saveDetail(event) {
    event.preventDefault();
    if (!detail || saving) return;
    setSaving(true);
    setDetailError('');
    try {
      await adminClient.updateEnquiry(detail.id, { status: draftStatus, adminNote: draftNote, expectedRevision: detail.revision });
      setNotice('Enquiry updated.');
      setSelected(null);
      setRevision((value) => value + 1);
    } catch (cause) { setDetailError(cause.message); }
    finally { setSaving(false); }
  }

  async function downloadAttachment() {
    if (!detail?.hasAttachment) return;
    try {
      const blob = await adminClient.enquiryAttachment(detail.id);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = detail.attachmentFilename || 'enquiry-attachment';
      anchor.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (cause) { setDetailError(cause.message); }
  }

  function editDepartment(item = null) {
    setDepartmentEditorOpen(true);
    setDepartmentDraft(item);
    setDepartmentValues(item ? { name: item.name, description: item.description, sortOrder: item.sortOrder, active: item.active } : { name: '', description: '', sortOrder: departments.length * 10 + 10, active: true });
    setDepartmentError('');
  }
  async function saveDepartment(event) {
    event.preventDefault();
    setDepartmentBusy(true);
    setDepartmentError('');
    try {
      await adminClient.saveEnquiryDepartment({ ...departmentValues, ...(departmentDraft ? { expectedRevision: departmentDraft.revision } : {}) }, departmentDraft?.id);
      setDepartmentEditorOpen(false);
      setRevision((value) => value + 1);
    } catch (cause) { setDepartmentError(cause.message); }
    finally { setDepartmentBusy(false); }
  }

  const items = data?.items || [];
  return (
    <div className={adminClasses('bm-listing-page')}>
      <div className={adminClasses('bm-page-heading')}>
        <div><h2>Enquiries</h2><p>Review customer messages and keep enquiry subjects up to date.</p></div>
        <button type="button" className={adminClasses('bm-outline-button')} onClick={() => setRevision((value) => value + 1)}><RefreshCw size={15} /> Refresh</button>
      </div>
      <section className={adminClasses('bm-panel')}>
        {notice && <p role="status" className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-800">{notice}</p>}
        <div className="mb-5 flex flex-wrap gap-2 border-b border-[#e8dec8] pb-3" role="tablist" aria-label="Enquiry management">
          {[['inbox', 'Customer enquiries'], ['departments', 'Form subjects']].map(([id, label]) => <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={`rounded-full px-4 py-2 text-sm font-semibold ${tab === id ? 'bg-[#6e2125] text-white' : 'text-[#5a534e] hover:bg-[#fbf9f2]'}`}>{label}</button>)}
        </div>
        {tab === 'inbox' ? <>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <strong>All enquiries <span className="ml-2 rounded-full bg-[#fbf9f2] px-3 py-1 text-xs font-normal text-[#bf0013]">{loading || error ? '—' : `${data?.total || 0} records`}</span></strong>
            <div className="flex flex-wrap gap-2">
              <input aria-label="Search enquiries" className={fieldClass + ' w-64'} placeholder="Name, email, phone or order" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} />
              <select aria-label="Filter enquiries by status" className={fieldClass + ' w-auto'} value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }}><option value="">All statuses</option>{statuses.map((value) => <option key={value}>{value}</option>)}</select>
            </div>
          </div>
          <DataState loading={loading} error={error ? { message: error } : null} onRetry={() => setRevision((value) => value + 1)}>
            <div className={adminClasses('bm-table-scroll')}><table className={adminClasses('bm-table')}>
              <thead><tr>{['Customer', 'Subject', 'Order', 'Received', 'Status', 'Action'].map((heading) => <th key={heading}>{heading}</th>)}</tr></thead>
              <tbody>{items.length ? items.map((item) => <tr key={item.id}>
                <td><strong>{item.name}</strong><br /><span className="text-xs text-[#68635f]">{item.email}</span></td>
                <td>{item.department}</td><td>{item.orderReference || '—'}</td><td>{dateTime(item.createdAt)}</td>
                <td><span className="rounded-full bg-[#fbf9f2] px-2.5 py-1 text-xs">{item.status}</span></td>
                <td><button type="button" className="inline-flex items-center gap-1 rounded-lg border border-[#e8dec8] px-3 py-2 text-sm" aria-label={`View enquiry from ${item.name}`} onClick={() => setSelected(item)}><Eye size={15} /> View</button></td>
              </tr>) : <tr><td colSpan={6} className="py-8 text-center text-sm text-[#68635f]">No enquiries found.</td></tr>}</tbody>
            </table></div>
            <div className="mt-4 flex items-center justify-between text-sm"><span>Showing {items.length ? (page - 1) * 20 + 1 : 0}–{(page - 1) * 20 + items.length} of {data?.total || 0}</span><div className="flex items-center gap-2"><button className={adminClasses('bm-outline-button')} disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>Previous</button><span>{page}</span><button className={adminClasses('bm-outline-button')} disabled={page * 20 >= (data?.total || 0)} onClick={() => setPage((value) => value + 1)}>Next</button></div></div>
          </DataState>
        </> : <>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><h3 className="font-semibold">Contact form subjects</h3><p className="text-sm text-[#68635f]">Active subjects appear in the customer contact form.</p></div><button type="button" className={adminClasses('bm-primary-button')} onClick={() => editDepartment()}><Plus size={16} /> Add subject</button></div>
          {departmentError && <p role="alert" className="mb-3 text-sm text-[#bf0013]">{departmentError}</p>}
          <DataState loading={departmentBusy && !departments.length} error={departmentError && !departments.length ? { message: departmentError } : null} onRetry={() => setRevision((value) => value + 1)}>
            <div className={adminClasses('bm-table-scroll')}><table className={adminClasses('bm-table')}><thead><tr><th>Subject</th><th>Description</th><th>Order</th><th>Visibility</th><th>Action</th></tr></thead><tbody>
              {departments.map((item) => <tr key={item.id}><td className="font-semibold">{item.name}</td><td>{item.description || '—'}</td><td>{item.sortOrder}</td><td>{item.active ? 'Active' : 'Hidden'}</td><td><button type="button" className="rounded-lg border border-[#e8dec8] px-3 py-2 text-sm" onClick={() => editDepartment(item)}>Edit</button></td></tr>)}
              {!departments.length && <tr><td colSpan={5} className="py-8 text-center">No subjects configured.</td></tr>}
            </tbody></table></div>
          </DataState>
          {departmentEditorOpen && <DepartmentDialog item={departmentDraft} values={departmentValues} setValues={setDepartmentValues} onClose={() => { setDepartmentEditorOpen(false); setDepartmentError(''); }} onSave={saveDepartment} busy={departmentBusy} error={departmentError} />}
        </>}
      </section>
      {selected && <AdminDialog title="Customer enquiry" onClose={() => setSelected(null)} busy={saving} wide>
        {detailLoading || detail?.id !== selectedId ? <p role="status">Loading enquiry…</p> : detailError && !detail ? <p role="alert">{detailError}</p> : detail && <form onSubmit={saveDetail} className="grid gap-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Info label="Customer" value={detail.name} /><Info label="Email" value={detail.email} /><Info label="Phone" value={detail.phone} /><Info label="Subject" value={detail.department} /><Info label="Order reference" value={detail.orderReference || 'Not provided'} /><Info label="Received" value={dateTime(detail.createdAt)} />
          </div>
          <div><p className="mb-2 text-sm font-semibold">Message</p><p className="whitespace-pre-wrap rounded-lg border border-[#e8dec8] bg-[#fbf9f2] p-4 text-sm leading-relaxed">{detail.message}</p></div>
          <div className="flex flex-wrap items-center justify-between gap-3 text-sm"><span className="inline-flex items-center gap-2"><Mail size={15} /> Notification email: {detail.notificationStatus}</span>{detail.hasAttachment && <button type="button" className="inline-flex items-center gap-2 rounded-lg border border-[#e8dec8] px-3 py-2" onClick={downloadAttachment}><Download size={15} /> Download {detail.attachmentFilename}</button>}</div>
          {detail.events?.length > 0 && <div><p className="mb-2 text-sm font-semibold">Status history</p><ul className="grid gap-1 text-xs text-[#68635f]">{detail.events.map((event, index) => <li key={`${event.createdAt}:${index}`}>{event.previousStatus} → {event.nextStatus} by {event.updatedBy} · {dateTime(event.createdAt)}</li>)}</ul></div>}
          <div className="grid gap-4 sm:grid-cols-2"><label className="grid gap-2 text-sm font-medium">Status<select className={fieldClass} value={draftStatus} onChange={(event) => setDraftStatus(event.target.value)}>{statuses.map((value) => <option key={value}>{value}</option>)}</select></label><label className="grid gap-2 text-sm font-medium sm:col-span-2">Internal note<textarea className={fieldClass} rows={4} maxLength={5000} value={draftNote} onChange={(event) => setDraftNote(event.target.value)} placeholder="Private note for ESSRA staff" /></label></div>
          {detailError && <p role="alert" className="text-sm text-[#bf0013]">{detailError}</p>}
          <div className="flex justify-end"><button type="submit" disabled={saving} className={adminClasses('bm-primary-button')}>{saving ? 'Saving…' : 'Save enquiry'}</button></div>
        </form>}
      </AdminDialog>}
    </div>
  );
}

function Info({ label, value }) { return <div className="min-w-0"><p className="text-xs uppercase tracking-wide text-[#68635f]">{label}</p><p className="break-words text-sm">{value}</p></div>; }

function DepartmentDialog({ item, values, setValues, onClose, onSave, busy, error }) {
  return <AdminDialog title={item ? 'Edit enquiry subject' : 'Add enquiry subject'} onClose={onClose} busy={busy}>
    <form onSubmit={onSave} className="grid gap-4">
      <label className="grid gap-2 text-sm font-medium">Subject name<input className={fieldClass} required minLength={2} maxLength={100} value={values.name} onChange={(event) => setValues((old) => ({ ...old, name: event.target.value }))} /></label>
      <label className="grid gap-2 text-sm font-medium">Description<textarea className={fieldClass} rows={3} maxLength={300} value={values.description} onChange={(event) => setValues((old) => ({ ...old, description: event.target.value }))} /></label>
      <label className="grid gap-2 text-sm font-medium">Display order<input className={fieldClass} type="number" min="0" max="65535" value={values.sortOrder} onChange={(event) => setValues((old) => ({ ...old, sortOrder: Number(event.target.value) }))} /></label>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={values.active} onChange={(event) => setValues((old) => ({ ...old, active: event.target.checked }))} /> Show on contact form</label>
      {error && <p role="alert" className="text-sm text-[#bf0013]">{error}</p>}
      <div className="flex justify-end gap-2"><button type="button" className={adminClasses('bm-outline-button')} onClick={onClose} disabled={busy}>Cancel</button><button type="submit" className={adminClasses('bm-primary-button')} disabled={busy}>{busy ? 'Saving…' : 'Save subject'}</button></div>
    </form>
  </AdminDialog>;
}
