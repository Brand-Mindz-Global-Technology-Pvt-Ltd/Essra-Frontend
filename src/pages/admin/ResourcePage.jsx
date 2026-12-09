import { useEffect, useState } from 'react';
import ListingPage from './ListingPage';
import useAdminData from '@/hooks/useAdminData';
import { adminClient } from '@/lib/http/adminClient';
import { adminResources } from '@/data/adminResources';
import AdminDialog from '@/components/admin/AdminDialog';
import RecordEditor from '@/components/admin/RecordEditor';
import AdminOrderDetails from '@/components/admin/AdminOrderDetails';

export default function ResourcePage({ resource }) {
  const schema = adminResources[resource];
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [editor, setEditor] = useState(null);
  const [viewedOrder, setViewedOrder] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [busy, setBusy] = useState(false);
  const [mutationError, setMutationError] = useState('');
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);
  const { data, error, loading, reload } = useAdminData(resource, {
    page,
    pageSize: 20,
    search: debouncedSearch,
    status,
  });
  const rows = data?.items || [];
  const fields = Array.isArray(data?.fields) ? data.fields : [];
  const capabilities = {
    create: data?.capabilities?.create === true && fields.length > 0,
    update: data?.capabilities?.update === true && fields.length > 0,
    delete: data?.capabilities?.delete === true,
  };
  async function remove() {
    if (busy) return;
    setBusy(true);
    setMutationError('');
    try {
      await adminClient.remove(resource, deleteTarget.id);
      if (['products', 'categories'].includes(resource))
        window.dispatchEvent(new window.Event('essra:catalog-updated'));
      setDeleteTarget(null);
      if (rows.length === 1 && page > 1) setPage(page - 1);
      else reload();
    } catch (error) {
      setMutationError(error.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <ListingPage
        {...schema}
        addLabel={schema.singular}
        rows={rows}
        total={data?.total || 0}
        page={page}
        pageSize={20}
        loading={loading}
        error={error}
        onRetry={reload}
        search={search}
        onSearch={(value) => {
          setSearch(value);
          setPage(1);
        }}
        status={status}
        onStatus={(value) => {
          setStatus(value);
          setPage(1);
        }}
        statuses={Array.isArray(data?.statuses) ? data.statuses : []}
        onPage={setPage}
        capabilities={capabilities}
        onAdd={() => setEditor({})}
        onEdit={setEditor}
        onView={resource === 'orders' ? setViewedOrder : undefined}
        onDelete={(row) => {
          setMutationError('');
          setDeleteTarget(row);
        }}
      />
      {viewedOrder && (
        <AdminOrderDetails
          orderId={viewedOrder.id}
          onClose={() => setViewedOrder(null)}
        />
      )}
      {editor && (
        <RecordEditor
          key={`${resource}:${editor.id || 'new'}`}
          resource={resource}
          title={`${editor.id == null ? 'Add' : 'Edit'} ${schema.singular}`}
          fields={fields}
          sections={data?.editorSections || []}
          record={editor}
          onClose={() => setEditor(null)}
          onSaved={() => {
            setEditor(null);
            reload();
          }}
        />
      )}
      {deleteTarget && (
        <AdminDialog
          title={`Delete ${schema.singular}?`}
          busy={busy}
          onClose={() => setDeleteTarget(null)}
        >
          <p className="text-sm">
            Delete this record? This action cannot be undone.
          </p>
          {mutationError && (
            <p role="alert" className="mt-3 text-sm text-[#bf0013]">
              {mutationError}
            </p>
          )}
          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              disabled={busy}
              onClick={() => setDeleteTarget(null)}
              className="rounded-lg border px-4 py-2"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={remove}
              className="rounded-lg bg-[#e61919] px-4 py-2 text-white"
            >
              {busy ? 'Deleting…' : 'Delete'}
            </button>
          </div>
        </AdminDialog>
      )}
    </>
  );
}
