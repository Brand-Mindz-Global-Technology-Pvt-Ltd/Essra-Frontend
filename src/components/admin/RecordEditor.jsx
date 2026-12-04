import { useState } from 'react';
import { adminClasses } from '@/styles/admin.classes';
import AdminDialog from './AdminDialog';
import { adminClient } from '@/lib/http/adminClient';

export default function RecordEditor({
  resource,
  title,
  fields,
  record,
  onClose,
  onSaved,
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const safeFields = fields.filter(
    (field) =>
      /^[a-zA-Z][a-zA-Z0-9_]*$/.test(field.name) &&
      typeof field.label === 'string',
  );
  async function save(event) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    const values = Object.fromEntries(
      safeFields.map((field) => [
        field.name,
        field.type === 'number' && form.get(field.name) !== ''
          ? Number(form.get(field.name))
          : form.get(field.name),
      ]),
    );
    setBusy(true);
    setError('');
    try {
      await adminClient.save(resource, values, record?.id);
      onSaved();
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <AdminDialog title={title} onClose={onClose} busy={busy}>
      <form onSubmit={save} className="grid gap-4" aria-busy={busy}>
        {safeFields.map((field) => (
          <label key={field.name} className="grid gap-2 text-sm font-medium">
            {field.label}
            {field.type === 'select' ? (
              <select
                name={field.name}
                required={Boolean(field.required)}
                disabled={busy}
                defaultValue={record?.[field.name] ?? ''}
                className="rounded-lg border border-[#e1e6ee] bg-white p-3"
              >
                <option value="">Select {field.label}</option>
                {(field.options || []).map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            ) : field.type === 'textarea' ? (
              <textarea
                name={field.name}
                required={Boolean(field.required)}
                disabled={busy}
                defaultValue={record?.[field.name] ?? ''}
                rows={4}
                className="rounded-lg border border-[#e1e6ee] p-3"
              />
            ) : (
              <input
                name={field.name}
                type={
                  [
                    'text',
                    'email',
                    'tel',
                    'number',
                    'url',
                    'date',
                    'datetime-local',
                  ].includes(field.type)
                    ? field.type
                    : 'text'
                }
                step={field.type === 'number' ? 'any' : undefined}
                required={Boolean(field.required)}
                disabled={busy}
                defaultValue={record?.[field.name] ?? ''}
                className="rounded-lg border border-[#e1e6ee] p-3"
              />
            )}
          </label>
        ))}
        {error && (
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
        )}
        <div className="mt-3 flex justify-end gap-3">
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className={adminClasses('bm-outline-button')}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={busy || !safeFields.length}
            className={adminClasses('bm-primary-button')}
          >
            {busy ? 'Saving…' : 'Save Changes'}
          </button>
        </div>
      </form>
    </AdminDialog>
  );
}
