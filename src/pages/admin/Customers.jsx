import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Eye, Pencil, History } from 'lucide-react';
import ListingPage from './ListingPage';
import useAdminData from '@/hooks/useAdminData';
import { adminResources } from '@/data/adminResources';
import { adminClient } from '@/lib/http/adminClient';
import {
  customerDate,
  customerPurchases,
  downloadCustomerCsv,
} from '@/utils/customerList';

const CustomerProfile = lazy(() => import('./CustomerProfile'));
const CustomerEditor = lazy(() => import('@/components/admin/CustomerEditor'));

export default function Customers({ registerLeaveGuard }) {
  const [profile, setProfile] = useState(null);
  const [profileRevision, setProfileRevision] = useState(0);
  const [editor, setEditor] = useState(null);
  const [success, setSuccess] = useState('');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [status, setStatus] = useState('');
  const [customerType, setType] = useState('');
  const [registrationSource, setSource] = useState('');
  const [page, setPage] = useState(1);
  const [exportState, setExportState] = useState({});
  const exportController = useRef(null);
  const queryKey = JSON.stringify({
    search,
    status,
    customerType,
    registrationSource,
  });
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);
  useEffect(() => () => exportController.current?.abort(), [queryKey]);
  const { data, error, loading, reload } = useAdminData('customers', {
    page,
    pageSize: 20,
    search: debouncedSearch,
    status,
    customerType,
    registrationSource,
  });
  useEffect(() => {
    window.addEventListener('essra:customer-financial-updated', reload);
    return () =>
      window.removeEventListener('essra:customer-financial-updated', reload);
  }, [reload]);
  const exporting = exportState.key === queryKey && exportState.busy;
  const exportError = exportState.key === queryKey ? exportState.error : null;
  async function exportCustomers() {
    if (exporting) return;
    const controller = new AbortController();
    exportController.current = controller;
    setExportState({ key: queryKey, busy: true });
    try {
      const blob = await adminClient.exportCustomers(
        { search, status, customerType, registrationSource },
        controller.signal,
      );
      if (!controller.signal.aborted) {
        downloadCustomerCsv(blob);
        setExportState({ key: queryKey, busy: false });
      }
    } catch (error) {
      if (!controller.signal.aborted)
        setExportState({ key: queryKey, busy: false, error: error.message });
    }
  }
  const change = (setter) => (value) => {
    setter(value);
    setPage(1);
  };
  const select = (label, value, setter, options) => (
    <select
      aria-label={label}
      value={value}
      onChange={(event) => change(setter)(event.target.value)}
      className="h-[38px] max-w-44 rounded-lg border border-[#e8dec8] bg-white px-2 text-sm"
    >
      <option value="">
        All {label === 'Customer type' ? 'types' : 'sources'}
      </option>
      {options.map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
  );
  return (
    <>
      {editor && (
        <Suspense fallback={<p role="status">Loading customer editor...</p>}>
          <CustomerEditor
            key={editor.id || 'new'}
            record={editor}
            onClose={() => setEditor(null)}
            onEditExisting={setEditor}
            onSaved={(message) => {
              setEditor(null);
              setSuccess(message);
              setProfileRevision((value) => value + 1);
              if (!editor.id && page !== 1) setPage(1);
              else reload();
            }}
          />
        </Suspense>
      )}
      {profile ? (
        <Suspense fallback={<p role="status">Loading customer profile...</p>}>
          <CustomerProfile
            registerLeaveGuard={registerLeaveGuard}
            key={profile.id}
            customerId={profile.id}
            initialSection={profile.section}
            revision={profileRevision}
            message={success}
            onBack={() => setProfile(null)}
            onEdit={(row) => {
              setSuccess('');
              setEditor(row);
            }}
          />
        </Suspense>
      ) : (
        <ListingPage
          {...adminResources.customers}
          addLabel="Customer"
          onAdd={() => {
            setSuccess('');
            setEditor({});
          }}
          rows={data?.items || []}
          total={data?.total || 0}
          page={page}
          pageSize={20}
          onPage={setPage}
          loading={loading}
          error={error}
          onRetry={reload}
          capabilities={{
            create: data?.capabilities?.create === true,
            update: data?.capabilities?.update === true,
            delete: false,
          }}
          search={search}
          onSearch={change(setSearch)}
          searchPlaceholder="ID, name, mobile or email"
          status={status}
          onStatus={change(setStatus)}
          statuses={data?.statuses || []}
          extraFilters={
            <>
              {select(
                'Customer type',
                customerType,
                setType,
                data?.customerTypes || [],
              )}
              {select(
                'Registration source',
                registrationSource,
                setSource,
                data?.registrationSources || [],
              )}
            </>
          }
          onExport={exportCustomers}
          exportBusy={exporting}
          numericColumns={['totalOrders', 'purchaseTotals']}
          notice={
            <div className="border-b border-[#e8dec8] px-5 py-4 text-xs leading-relaxed text-stone-600">
              {success && (
                <p role="status" className="mt-2 font-semibold text-green-800">
                  {success}
                </p>
              )}
              {(data?.limitations || []).map((message) => (
                <p key={message} className="mt-1">
                  {message}
                </p>
              ))}
              {exporting && (
                <p role="status" className="mt-2">
                  Exporting all matching customers, across every page...
                </p>
              )}
              {exportError && (
                <p role="alert" className="mt-2 text-[#bf0013]">
                  {exportError} Try Export again.
                </p>
              )}
            </div>
          }
          renderCell={(key, row) => {
            if (key === 'purchaseTotals')
              return (
                <span
                  className="inline-block max-w-80 whitespace-normal"
                  title={
                    row.unknownPaymentOrders
                      ? `${row.unknownPaymentOrders} orders have no recorded payment status and are excluded.`
                      : undefined
                  }
                >
                  {customerPurchases(row.purchaseTotals)}
                </span>
              );
            if (key === 'createdAt' || key === 'lastOrderAt')
              return customerDate(row[key]);
            if (key === 'customerType' || key === 'registrationSource')
              return row[key] || 'Unverified';
            return row[key] ?? 'Not recorded';
          }}
          renderActions={(row) => (
            <div className="flex gap-2">
              {[
                [Eye, 'View'],
                [Pencil, 'Edit'],
                [History, 'Order History'],
              ].map(([Icon, label]) => (
                <button
                  type="button"
                  key={label}
                  disabled={
                    label === 'Edit'
                      ? data?.capabilities?.update !== true
                      : label === 'View'
                        ? data?.capabilities?.view !== true
                        : data?.capabilities?.orderHistory !== true
                  }
                  onClick={() => {
                    setSuccess('');
                    if (label === 'Edit') setEditor(row);
                    else
                      setProfile({
                        id: row.id,
                        section:
                          label === 'Order History' ? 'orders' : 'information',
                      });
                  }}
                  aria-label={`${label} ${row.name}`}
                  title={
                    label === 'Edit'
                      ? 'Edit customer'
                      : label === 'View'
                        ? 'View customer profile'
                        : 'View customer order history'
                  }
                  className="inline-flex items-center gap-1 rounded border border-[#e8dec8] px-2 py-1 text-xs disabled:opacity-50"
                >
                  <Icon size={14} />
                  {label}
                </button>
              ))}
            </div>
          )}
        />
      )}
    </>
  );
}
