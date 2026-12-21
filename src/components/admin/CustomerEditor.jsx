import { useEffect, useRef, useState } from 'react';
import {
  getCountries,
  parsePhoneNumberFromString,
} from 'libphonenumber-js/max';
import AdminDialog from './AdminDialog';
import { adminClient } from '@/lib/http/adminClient';
import { customerDate } from '@/utils/customerList';

const countryNames = new Intl.DisplayNames(['en'], { type: 'region' });
const countries = getCountries().sort((a, b) =>
  countryNames.of(a).localeCompare(countryNames.of(b)),
);
const blank = {
  name: '',
  phone: '',
  phoneCountry: '',
  email: '',
  alternatePhone: '',
  status: 'Active',
  notes: '',
  addresses: [],
};
const fields = [
  'addressType',
  'recipient',
  'phone',
  'line1',
  'line2',
  'landmark',
  'city',
  'region',
  'postalCode',
  'country',
  'isDefault',
];
const inputClass =
  'w-full rounded-lg border border-[#e8dec8] bg-white p-3 text-sm disabled:bg-stone-50';
function formValues(data) {
  return {
    ...blank,
    ...Object.fromEntries(
      Object.keys(blank).map((key) => [key, data[key] ?? blank[key]]),
    ),
    addresses: (data.addresses || []).map((address) => ({
      id: address.id,
      ...Object.fromEntries(
        fields.map((key) => [
          key,
          address[key] ??
            (key === 'isDefault' ? false : key === 'addressType' ? null : ''),
        ]),
      ),
    })),
  };
}
function Country({ value, onChange, label, required = false }) {
  return (
    <label className="grid gap-1 text-sm">
      {label}
      {required ? ' *' : ''}
      <select
        required={required}
        aria-label={label}
        className={inputClass}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="">Select country</option>
        {value && !countries.includes(value) && (
          <option value={value}>{value} (existing)</option>
        )}
        {countries.map((code) => (
          <option key={code} value={code}>
            {countryNames.of(code)} ({code})
          </option>
        ))}
      </select>
    </label>
  );
}
export default function CustomerEditor({
  record,
  onClose,
  onSaved,
  onEditExisting,
}) {
  const [form, setForm] = useState(blank),
    [initial, setInitial] = useState(JSON.stringify(blank)),
    [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(Boolean(record.id)),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(''),
    [issues, setIssues] = useState([]),
    [version, setVersion] = useState(0);
  const [lookup, setLookup] = useState({});
  const [lookupVersion, setLookupVersion] = useState(0);
  const saving = useRef(false);
  const dirty = JSON.stringify(form) !== initial;
  const update = (key, value) =>
    setForm((current) => ({ ...current, [key]: value }));
  let normalized = '';
  try {
    const phone = parsePhoneNumberFromString(
      form.phone.replace(/^00/, '+'),
      form.phoneCountry || undefined,
    );
    if (phone?.isValid()) normalized = phone.number;
  } catch {
    /* Show validation on submit. */
  }
  const lookupKey = `${record.id || 'new'}:${normalized}:${lookupVersion}`;
  const duplicate =
    normalized && lookup.key === lookupKey ? lookup.customer : null;
  const checking =
    Boolean(normalized) && (lookup.key !== lookupKey || lookup.busy);
  useEffect(() => {
    if (!record.id) return;
    const controller = new AbortController();
    Promise.resolve()
      .then(() => {
        if (controller.signal.aborted)
          throw new DOMException('Request cancelled', 'AbortError');
        return adminClient.get('customers', {
          id: record.id,
          signal: controller.signal,
        });
      })
      .then((data) => {
        if (!controller.signal.aborted) {
          const next = formValues(data);
          setDetails(data);
          setForm(next);
          setInitial(JSON.stringify(next));
          setLoading(false);
          setError('');
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setError(error.message);
          setLoading(false);
        }
      });
    return () => controller.abort();
  }, [record.id, version]);
  useEffect(() => {
    if (!normalized) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      setLookup({ key: lookupKey, busy: true });
      adminClient
        .get('customers', {
          id: 'lookup',
          query: {
            phone: normalized,
            country: form.phoneCountry,
            excludeId: record.id,
          },
          signal: controller.signal,
        })
        .then((data) => {
          if (!controller.signal.aborted)
            setLookup({ key: lookupKey, customer: data.customer, busy: false });
        })
        .catch((error) => {
          if (!controller.signal.aborted)
            setLookup({ key: lookupKey, busy: false, error: error.message });
        });
    }, 300);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [normalized, lookupKey, form.phoneCountry, record.id]);
  useEffect(() => {
    if (!dirty) return;
    const warn = (event) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);
  function close() {
    if (
      !busy &&
      (!dirty || window.confirm('Discard unsaved customer changes?'))
    )
      onClose();
  }
  function addressChange(index, key, value) {
    setForm((current) => ({
      ...current,
      addresses: current.addresses.map((row, i) =>
        i === index
          ? { ...row, [key]: value }
          : key === 'isDefault' &&
              value &&
              row.addressType === current.addresses[index].addressType
            ? { ...row, isDefault: false }
            : row,
      ),
    }));
  }
  async function save(event) {
    event.preventDefault();
    if (saving.current || checking || duplicate) return;
    setError('');
    setIssues([]);
    if (!normalized) {
      setError(
        'Enter a valid mobile and select its country, or use an international + number.',
      );
      return;
    }
    if (lookup.key !== lookupKey || lookup.error) {
      setError('Check the mobile number for existing customers before saving.');
      return;
    }
    const old = JSON.parse(initial);
    const addresses = form.addresses.filter(
      (row) =>
        !row.id ||
        JSON.stringify(row) !==
          JSON.stringify(old.addresses.find((item) => item.id === row.id)),
    );
    const body = {
      ...form,
      name: form.name.trim(),
      phone: normalized,
      email: form.email.trim() || null,
      addresses,
      ...(record.id ? { expectedRevision: details.revision } : {}),
    };
    saving.current = true;
    setBusy(true);
    try {
      await adminClient.save('customers', body, record.id);
      onSaved(record.id ? 'Customer updated.' : 'Customer created.');
    } catch (error) {
      setError(error.message);
      setIssues(error.details || []);
    } finally {
      saving.current = false;
      setBusy(false);
    }
  }
  const field = (key, label, options = {}) => (
    <label className="grid gap-1 text-sm" key={key}>
      {label}
      {options.required ? ' *' : ''}
      <input
        name={key}
        aria-label={label}
        className={inputClass}
        value={form[key]}
        onChange={(event) => update(key, event.target.value)}
        {...options}
      />
    </label>
  );
  return (
    <AdminDialog
      title={record.id ? 'Edit Customer' : 'Add Customer'}
      onClose={close}
      busy={busy}
      wide
    >
      {loading ? (
        <p role="status">Loading customer details...</p>
      ) : record.id && !details ? (
        <div role="alert">
          <p>{error}</p>
          <button
            type="button"
            className="mt-3 underline"
            onClick={() => {
              setLoading(true);
              setVersion((value) => value + 1);
            }}
          >
            Try again
          </button>
        </div>
      ) : (
        <form onSubmit={save} className="grid gap-5" aria-busy={busy}>
          <fieldset
            disabled={busy}
            className="rounded-lg border border-[#e8dec8] p-4"
          >
            <legend className="px-2 font-semibold">Basic Details</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-1 text-sm">
                Customer ID
                <input
                  readOnly
                  aria-label="Customer ID"
                  value={details?.customerCode || record.customerCode || (record.id ? 'Loading reference...' : 'Automatically generated on save')}
                  className={inputClass}
                />
              </label>
              {field('name', 'Customer Name', {
                required: true,
                maxLength: 100,
              })}
              <Country
                label="Mobile Country"
                value={form.phoneCountry}
                onChange={(value) => update('phoneCountry', value)}
              />
              {field('phone', 'Mobile Number', {
                required: true,
                type: 'tel',
                maxLength: 30,
              })}
              {field('email', 'Email Address', {
                type: 'email',
                maxLength: 254,
                readOnly: Boolean(details?.hasWebsiteAccess),
              })}
              {field('alternatePhone', 'Alternate Mobile Number', {
                type: 'tel',
                maxLength: 30,
              })}
              <label className="grid gap-1 text-sm">
                Registration Source
                <input
                  readOnly
                  aria-label="Registration Source"
                  value={
                    record.id
                      ? details.registrationSource || 'Unverified'
                      : 'Admin'
                  }
                  className={inputClass}
                />
              </label>
              <label className="grid gap-1 text-sm">
                Customer Type
                <input
                  readOnly
                  value={
                    record.id ? details.customerType || 'Unverified' : 'Offline'
                  }
                  className={inputClass}
                />
              </label>
              <label className="grid gap-1 text-sm">
                Customer Status
                <select
                  aria-label="Customer Status"
                  value={form.status}
                  onChange={(event) => update('status', event.target.value)}
                  className={inputClass}
                >
                  <option>Active</option>
                  <option>Inactive</option>
                </select>
              </label>
            </div>
            <p className="mt-3 text-xs text-stone-600">
              Email is optional for offline customers. No login or credentials
              are created here. A linked website login email requires a separate
              verified change process. Deactivation ends customer sessions.
            </p>
            {checking && (
              <p role="status" className="mt-3 text-sm">
                Checking existing mobile numbers...
              </p>
            )}
            {lookup.key === lookupKey && lookup.error && (
              <p role="alert" className="mt-3 text-sm text-red-700">
                {lookup.error}
                <button
                  type="button"
                  className="ml-2 underline"
                  onClick={() => setLookupVersion((value) => value + 1)}
                >
                  Retry mobile check
                </button>
              </p>
            )}
            {duplicate && (
              <div
                role="alert"
                className="mt-3 rounded border border-red-200 bg-red-50 p-3 text-sm"
              >
                <p>
                  Existing customer: {duplicate.name} ({duplicate.customerCode || 'Reference unavailable'}) —{' '}
                  {duplicate.phone}. A duplicate cannot be created.
                </p>
                <button
                  type="button"
                  className="mt-2 underline"
                  onClick={() => {
                    if (
                      !dirty ||
                      window.confirm(
                        'Discard these changes and edit the existing customer?',
                      )
                    )
                      onEditExisting(duplicate);
                  }}
                >
                  Edit existing customer
                </button>
              </div>
            )}
          </fieldset>
          <fieldset
            disabled={busy}
            className="grid gap-4 rounded-lg border border-[#e8dec8] p-4"
          >
            <legend className="px-2 font-semibold">Address Details</legend>
            <p className="text-xs text-stone-600">
              Separate default Billing and Shipping addresses are supported. If
              no default is selected, the first address of that type becomes
              default. Historical unclassified addresses remain unchanged unless
              you edit them.
            </p>
            {form.addresses.map((address, index) => (
              <div
                key={address.id || `new-${index}`}
                className="grid gap-3 rounded-lg border border-[#e8dec8] p-3 sm:grid-cols-2"
              >
                <label className="grid gap-1 text-sm">
                  Address Type *
                  <select
                    aria-label={`Address ${index + 1} Type`}
                    required={!address.id}
                    value={address.addressType || ''}
                    onChange={(event) =>
                      addressChange(index, 'addressType', event.target.value)
                    }
                    className={inputClass}
                  >
                    {address.id && !address.addressType && (
                      <option value="">Unclassified (existing)</option>
                    )}
                    <option>Billing</option>
                    <option>Shipping</option>
                  </select>
                </label>
                <Country
                  label={`Address ${index + 1} Country`}
                  value={address.country}
                  required
                  onChange={(value) => addressChange(index, 'country', value)}
                />
                {[
                  ['recipient', 'Contact Person Name', 100],
                  ['phone', 'Contact Person Mobile Number', 30],
                  ['line1', 'Address Line 1', 200],
                  ['line2', 'Address Line 2', 200],
                  ['landmark', 'Landmark', 150],
                  ['city', 'City', 100],
                  ['region', 'State', 100],
                  ['postalCode', 'PIN / Postal Code', 20],
                ].map(([key, label, max]) => (
                  <label className="grid gap-1 text-sm" key={key}>
                    {label}
                    {['recipient', 'phone', 'line1', 'city', 'region'].includes(
                      key,
                    )
                      ? ' *'
                      : ''}
                    <input
                      aria-label={`Address ${index + 1} ${label}`}
                      className={inputClass}
                      value={address[key]}
                      maxLength={max}
                      required={[
                        'recipient',
                        'phone',
                        'line1',
                        'city',
                        'region',
                      ].includes(key)}
                      onChange={(event) =>
                        addressChange(index, key, event.target.value)
                      }
                    />
                  </label>
                ))}
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={address.isDefault}
                    onChange={(event) =>
                      addressChange(index, 'isDefault', event.target.checked)
                    }
                  />
                  Default {address.addressType || 'unclassified'} address
                </label>
                {!address.id && (
                  <button
                    type="button"
                    onClick={() =>
                      update(
                        'addresses',
                        form.addresses.filter((_, i) => i !== index),
                      )
                    }
                    className="justify-self-start text-sm text-red-700 underline"
                  >
                    Remove unsaved address
                  </button>
                )}
              </div>
            ))}
            <button
              type="button"
              disabled={form.addresses.length >= 20}
              onClick={() =>
                update('addresses', [
                  ...form.addresses,
                  {
                    addressType: 'Shipping',
                    recipient: form.name,
                    phone: form.phone,
                    line1: '',
                    line2: '',
                    landmark: '',
                    city: '',
                    region: '',
                    postalCode: '',
                    country: form.phoneCountry,
                    isDefault: false,
                  },
                ])
              }
              className="justify-self-start rounded-lg border border-[#e8dec8] px-4 py-2 text-sm"
            >
              Add address
            </button>
          </fieldset>
          <fieldset
            disabled={busy}
            className="rounded-lg border border-[#e8dec8] p-4"
          >
            <legend className="px-2 font-semibold">Additional Details</legend>
            <label className="grid gap-1 text-sm">
              Customer Notes (admin only)
              <textarea
                aria-label="Customer Notes"
                rows={4}
                maxLength={10000}
                value={form.notes}
                onChange={(event) => update('notes', event.target.value)}
                className={inputClass}
              />
            </label>
            <dl className="mt-4 grid gap-3 text-xs sm:grid-cols-2">
              {[
                [
                  'Created Date',
                  details
                    ? customerDate(details.createdAt)
                    : 'Assigned on save',
                ],
                [
                  'Last Updated Date',
                  details
                    ? customerDate(details.updatedAt)
                    : 'Assigned on save',
                ],
                [
                  'Created By',
                  details
                    ? details.createdBy || 'Not recorded / website'
                    : 'Signed-in administrator (assigned on save)',
                ],
                [
                  'Updated By',
                  details
                    ? details.updatedBy || 'Not recorded / website'
                    : 'Signed-in administrator (assigned on save)',
                ],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="font-semibold">{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </fieldset>
          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              <p>{error}</p>
              {issues.map((issue, index) => (
                <p key={index}>
                  {issue.field}: {issue.message}
                </p>
              ))}
              {record.id && (
                <button
                  type="button"
                  className="mt-2 underline"
                  onClick={() => {
                    if (
                      !dirty ||
                      window.confirm('Discard changes and reload?')
                    ) {
                      setLoading(true);
                      setVersion((value) => value + 1);
                    }
                  }}
                >
                  Reload customer
                </button>
              )}
            </div>
          )}
          <div className="flex justify-end gap-3">
            <button
              type="button"
              disabled={busy}
              onClick={close}
              className="rounded-lg border border-[#e8dec8] px-4 py-2"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy || checking || Boolean(duplicate)}
              className="rounded-full bg-[#e61919] px-5 py-2 font-semibold text-white disabled:opacity-50"
            >
              {busy ? 'Saving...' : 'Save Customer'}
            </button>
          </div>
        </form>
      )}
    </AdminDialog>
  );
}
