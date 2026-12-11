import { useState } from 'react';
import { Link } from 'react-router-dom';
export default function GoogleRegistration({
  credential,
  auth,
  onSuccess,
  onCancel,
}) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState(''),
    [accepted, setAccepted] = useState(false),
    [error, setError] = useState('');
  return (
    <form
      aria-label="Complete Google registration"
      className="grid gap-4"
      onSubmit={async (e) => {
        e.preventDefault();
        if (auth.busy) return;
        setError('');
        try {
          await auth.google({
            credential,
            name: name.trim(),
            phone,
            consentAccepted: accepted,
          });
          onSuccess();
        } catch (e) {
          setError(e.message);
        }
      }}
    >
      <p>
        Complete your new ESSRA account. Your Google email has been verified;
        this mobile number is contact information until separately verified.
      </p>
      <label>
        Full name
        <input
          required
          maxLength={100}
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="mt-2 w-full rounded-lg border border-product-border p-3"
        />
      </label>
      <label>
        Mobile number (include country code)
        <input
          type="tel"
          autoComplete="tel"
          required
          maxLength={30}
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="mt-2 w-full rounded-lg border border-product-border p-3"
        />
      </label>
      <label className="flex gap-2">
        <input
          type="checkbox"
          required
          checked={accepted}
          onChange={(e) => setAccepted(e.target.checked)}
        />
        <span>
          I accept the{' '}
          <Link
            to="/terms-and-conditions"
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
          >
            Terms
          </Link>{' '}
          and{' '}
          <Link
            to="/privacy-policy"
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
          >
            Privacy Policy
          </Link>
          .
        </span>
      </label>
      {error && <p role="alert">{error}</p>}
      <button
        disabled={auth.busy}
        type="submit"
        className="rounded-lg bg-deep-red p-3 text-white"
      >
        Create account
      </button>
      <button type="button" disabled={auth.busy} onClick={onCancel}>
        Choose another way
      </button>
    </form>
  );
}
