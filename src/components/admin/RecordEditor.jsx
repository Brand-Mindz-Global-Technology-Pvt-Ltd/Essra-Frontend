import { useState } from 'react';
import { adminClasses } from '@/styles/admin.classes';
import AdminDialog from './AdminDialog';
import { adminClient } from '@/lib/http/adminClient';
import CategoryImageInput from './CategoryImageInput';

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
        field.type === 'checkbox'
          ? form.has(field.name)
          : field.type === 'number' && form.get(field.name) !== ''
            ? Number(form.get(field.name))
            : form.get(field.name),
      ]),
    );
    setBusy(true);
    setError('');
    try {
      await adminClient.save(resource, values, record?.id);
      if (['products', 'categories'].includes(resource))
        window.dispatchEvent(new window.Event('essra:catalog-updated'));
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
        {safeFields.some((field) => field.type === 'checkbox') && (
          <fieldset className="rounded-lg border border-[#e8dec8] p-4">
            <legend className="px-2 text-sm font-semibold">
              Home page sections
            </legend>
            <p className="mb-3 text-xs text-stone-500">
              Select every tab where this product should appear.
            </p>
            <div className="flex flex-wrap gap-2">
              {safeFields
                .filter((field) => field.type === 'checkbox')
                .map((field) => (
                  <label
                    key={field.name}
                    className="cursor-pointer rounded-full border border-stone-300 px-3 py-2 text-sm font-semibold has-checked:border-[#bf0013] has-checked:bg-red-50 has-checked:text-[#bf0013]"
                  >
                    <input
                      type="checkbox"
                      name={field.name}
                      defaultChecked={Boolean(
                        record?.[field.name] ?? field.defaultValue,
                      )}
                      disabled={busy}
                      className="mr-2 accent-[#bf0013]"
                    />
                    {field.label}
                  </label>
                ))}
            </div>
          </fieldset>
        )}
        {safeFields
          .filter((field) => field.type !== 'checkbox')
          .map((field) => (
            <label key={field.name} className="grid gap-2 text-sm font-medium">
              {field.label}
              {field.type === 'image' ? (
                <CategoryImageInput
                  name={field.name}
                  value={record?.[field.name]}
                  required={Boolean(field.required)}
                  disabled={busy}
                />
              ) : field.type === 'select' ? (
                <select
                  name={field.name}
                  required={Boolean(field.required)}
                  disabled={busy}
                  defaultValue={
                    record?.[field.name] ?? field.defaultValue ?? ''
                  }
                  className="rounded-lg border border-[#e8dec8] bg-white p-3"
                >
                  <option value="">Select {field.label}</option>
                  {(field.options || [])
                    .filter(
                      (option) =>
                        field.name !== 'parentId' ||
                        option.value !== record?.id,
                    )
                    .map((option) => (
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
                  defaultValue={
                    record?.[field.name] ?? field.defaultValue ?? ''
                  }
                  rows={4}
                  className="rounded-lg border border-[#e8dec8] p-3"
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
                  defaultValue={
                    record?.[field.name] ?? field.defaultValue ?? ''
                  }
                  onBlur={(event) => {
                    if (
                      ['categories', 'products'].includes(resource) &&
                      field.name === 'name'
                    ) {
                      const slug =
                        event.currentTarget.form.elements.namedItem('slug');
                      if (slug && !slug.value)
                        slug.value = event.currentTarget.value
                          .toLowerCase()
                          .normalize('NFKD')
                          .replace(/[\u0300-\u036f]/g, '')
                          .replace(/[^a-z0-9]+/g, '-')
                          .replace(/^-|-$/g, '');
                    }
                  }}
                  className="rounded-lg border border-[#e8dec8] p-3"
                />
              )}
            </label>
          ))}
        {error && (
          <p role="alert" className="text-sm text-[#bf0013]">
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
