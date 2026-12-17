import { adminClasses } from '@/styles/admin.classes';
import {
  Plus,
  Download,
  Pencil,
  Trash2,
  Eye,
  MessageSquareText,
} from 'lucide-react';
import DataState from '@/components/admin/DataState';

function display(value) {
  return value == null || typeof value === 'object' ? '—' : String(value);
}
function exportRows(title, columns, rows) {
  const cell = (value) =>
    `"${display(value)
      .replace(/^[=+@-]/, "'$&")
      .replaceAll('"', '""')}"`;
  const csv = [
    columns.map(([, label]) => cell(label)).join(','),
    ...rows.map((row) => columns.map(([key]) => cell(row[key])).join(',')),
  ].join('\r\n');
  const url = URL.createObjectURL(
    new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }),
  );
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${title.toLowerCase()}-page.csv`;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}
export default function ListingPage({
  title,
  columns,
  rows,
  addLabel,
  onAdd,
  onEdit,
  onDelete,
  onView,
  onReviews,
  loading,
  error,
  onRetry,
  search,
  onSearch,
  status,
  onStatus,
  statuses = [],
  page,
  pageSize,
  total,
  onPage,
  capabilities = {},
  extraFilters,
  renderCell,
  renderActions,
  numericColumns = [],
  notice,
  onExport,
  exportBusy = false,
  addPending = false,
  searchPlaceholder,
}) {
  return (
    <div className={adminClasses('bm-listing-page')}>
      <div className={adminClasses('bm-page-heading')}>
        <div>
          <h2>{title} Management</h2>
          <p>Manage and organize your {title.toLowerCase()} here.</p>
        </div>
        <div className={adminClasses('bm-heading-actions')}>
          <button
            type="button"
            className={adminClasses('bm-outline-button')}
            disabled={
              loading ||
              !!error ||
              exportBusy ||
              (onExport ? !total : !rows.length)
            }
            onClick={onExport || (() => exportRows(title, columns, rows))}
          >
            <Download size={16} />{' '}
            {exportBusy
              ? 'Exporting...'
              : onExport
                ? 'Export filtered customers'
                : 'Export page'}
          </button>
          {!onView && (
            <button
              type="button"
              className={adminClasses('bm-primary-button')}
              disabled={!capabilities.create || !onAdd || loading || !!error}
              title={
                addPending
                  ? 'Pending Section 1.2: customer creation is not implemented yet.'
                  : !capabilities.create
                    ? 'Creation is unavailable until the API grants permission and supplies editable fields.'
                    : undefined
              }
              onClick={onAdd}
            >
              <Plus size={17} /> Add {addLabel}
              {addPending ? ' (pending)' : ''}
            </button>
          )}
        </div>
      </div>
      <section
        className={adminClasses('bm-panel bm-listing-panel')}
        aria-busy={loading}
      >
        {notice}
        <div className={adminClasses('bm-list-toolbar')}>
          <div>
            <b>All {title}</b>
            <span className={adminClasses('bm-count-pill')}>
              {loading || error ? '—' : `${total} records`}
            </span>
          </div>
          <div className={`${adminClasses('bm-list-tools')} flex-wrap`}>
            <input
              aria-label={`Search ${title.toLowerCase()}`}
              value={search}
              onChange={(event) => onSearch(event.target.value)}
              placeholder={
                searchPlaceholder || `Search ${title.toLowerCase()}…`
              }
            />
            <select
              aria-label="Filter by status"
              disabled={!statuses.length}
              value={status}
              onChange={(event) => onStatus(event.target.value)}
              className="h-[38px] max-w-40 rounded-lg border border-[#e8dec8] bg-white px-2 text-sm"
            >
              <option value="">All statuses</option>
              {statuses.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
            {extraFilters}
          </div>
        </div>
        <DataState loading={loading} error={error} onRetry={onRetry}>
          <div className={adminClasses('bm-table-scroll')}>
            <table className={adminClasses('bm-table')}>
              <thead>
                <tr>
                  {columns.map(([key, label]) => (
                    <th
                      key={key}
                      className={
                        numericColumns.includes(key) ? 'text-right!' : undefined
                      }
                    >
                      {label}
                    </th>
                  ))}
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {rows.length ? (
                  rows.map((row) => (
                    <tr key={row.id}>
                      {columns.map(([key]) => (
                        <td
                          key={key}
                          className={
                            numericColumns.includes(key)
                              ? 'text-right! tabular-nums'
                              : undefined
                          }
                        >
                          {renderCell ? (
                            renderCell(key, row)
                          ) : key === 'image' && row[key] ? (
                            <img
                              src={row[key]}
                              alt={row.name || 'Category'}
                              loading="lazy"
                              className="h-12 w-12 rounded border object-contain"
                            />
                          ) : (
                            display(row[key])
                          )}
                        </td>
                      ))}
                      <td>
                        {renderActions ? (
                          renderActions(row)
                        ) : (
                          <>
                            <div className={adminClasses('bm-row-actions')}>
                              {onView && (
                                <button
                                  type="button"
                                  aria-label={`View order ${row.number}`}
                                  onClick={() => onView(row)}
                                >
                                  <Eye size={16} /> View
                                </button>
                              )}
                              {onReviews && (
                                <button
                                  type="button"
                                  aria-label={`Reviews for ${row.name}`}
                                  title="Review approvals"
                                  onClick={() => onReviews(row)}
                                >
                                  <MessageSquareText size={16} />
                                </button>
                              )}
                              {!onView && (
                                <>
                                  <button
                                    type="button"
                                    aria-label={`Edit ${display(row.name || row.title || row.id)}`}
                                    disabled={!capabilities.update}
                                    onClick={() => onEdit(row)}
                                  >
                                    <Pencil size={16} />
                                  </button>
                                  <button
                                    type="button"
                                    aria-label={`Delete ${display(row.name || row.title || row.id)}`}
                                    disabled={!capabilities.delete}
                                    onClick={() => onDelete(row)}
                                  >
                                    <Trash2 size={16} />
                                  </button>
                                </>
                              )}
                            </div>
                          </>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={columns.length + 1}
                      className={adminClasses('bm-empty-state')}
                    >
                      No records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className={adminClasses('bm-table-footer')}>
            <span>
              Showing {rows.length ? (page - 1) * pageSize + 1 : 0}–
              {rows.length ? (page - 1) * pageSize + rows.length : 0} of {total}{' '}
              records
            </span>
            <div>
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => onPage(page - 1)}
              >
                Previous
              </button>
              <span aria-current="page" className="px-2 py-1">
                {page}
              </span>
              <button
                type="button"
                disabled={page * pageSize >= total}
                onClick={() => onPage(page + 1)}
              >
                Next
              </button>
            </div>
          </div>
        </DataState>
      </section>
    </div>
  );
}
