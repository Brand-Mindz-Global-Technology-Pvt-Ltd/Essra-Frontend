import { useState } from 'react';
import { Save } from 'lucide-react';
import { adminClasses } from '@/styles/admin.classes';
import useAdminData from '@/hooks/useAdminData';
import { adminClient } from '@/lib/http/adminClient';
import DataState from './DataState';

function ValuesForm({ resource, data, onSaved }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const fields = Array.isArray(data.fields)
    ? data.fields.filter(
        (field) =>
          typeof field.name === 'string' &&
          /^[a-zA-Z][a-zA-Z0-9_]*$/.test(field.name),
      )
    : [];
  async function submit(event) {
    event.preventDefault();
    if (busy || data.canUpdate !== true) return;
    const form = new FormData(event.currentTarget);
    const values = Object.fromEntries(
      fields.map((field) => [field.name, form.get(field.name)]),
    );
    setBusy(true);
    setError('');
    setSaved(false);
    try {
      await adminClient.update(resource, values);
      setSaved(true);
      onSaved();
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <form onSubmit={submit} aria-busy={busy}>
      <div className={adminClasses('bm-form-grid')}>
        {fields.map((field) => (
          <label
            key={field.name}
            className={
              field.type === 'textarea' ? adminClasses('bm-full-field') : ''
            }
          >
            {field.label}
            {field.type === 'textarea' ? (
              <textarea
                name={field.name}
                rows={4}
                defaultValue={data.values?.[field.name] ?? ''}
                required={Boolean(field.required)}
                disabled={busy || data.canUpdate !== true}
              />
            ) : (
              <input
                name={field.name}
                type={
                  ['email', 'tel', 'url', 'number'].includes(field.type)
                    ? field.type
                    : 'text'
                }
                defaultValue={data.values?.[field.name] ?? ''}
                required={Boolean(field.required)}
                disabled={busy || data.canUpdate !== true}
              />
            )}
          </label>
        ))}
      </div>
      {!fields.length && (
        <p className="mt-6 text-sm text-[#68635f]">
          The API has not supplied any profile fields or settings.
        </p>
      )}
      {error && (
        <p role="alert" className="mt-4 text-sm text-[#bf0013]">
          {error}
        </p>
      )}
      {saved && (
        <p role="status" className="mt-4 text-sm text-green-700">
          Changes saved.
        </p>
      )}
      <div className={adminClasses('bm-form-footer')}>
        <button
          type="submit"
          disabled={busy || data.canUpdate !== true || !fields.length}
          className={adminClasses('bm-primary-button')}
        >
          <Save size={16} />
          {busy ? 'Saving…' : 'Save Changes'}
        </button>
      </div>
    </form>
  );
}
export default function AccountSettings({ resource, title, description }) {
  const { data, error, loading, reload } = useAdminData(resource);
  return (
    <section className={adminClasses('bm-panel bm-settings-panel')}>
      <div className={adminClasses('bm-panel-heading')}>
        <div>
          <h3>{title}</h3>
          <p>{description}</p>
        </div>
      </div>
      <DataState loading={loading} error={error} onRetry={reload}>
        {data && (
          <ValuesForm
            key={JSON.stringify(data.values)}
            resource={resource}
            data={data}
            onSaved={reload}
          />
        )}
      </DataState>
    </section>
  );
}
