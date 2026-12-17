import { useEffect, useRef, useState } from 'react';
import { ArrowRight, MailCheck } from 'lucide-react';
import { useAuth } from '@/hooks/AuthContext';
import { authClasses } from '@/styles/auth.classes';

export default function SignupVerification({
  challenge,
  onVerified,
  onChangeEmail,
}) {
  const auth = useAuth();
  const googleLink = challenge.purpose === 'google-link';
  const [current, setCurrent] = useState(challenge);
  const [otp, setOtp] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [now, setNow] = useState(() => Date.now());
  const [resendAt, setResendAt] = useState(
    () => Date.now() + challenge.resendAfterSeconds * 1000,
  );
  const input = useRef(null);
  useEffect(() => {
    input.current?.focus();
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const resendSeconds = Math.max(0, Math.ceil((resendAt - now) / 1000));
  const expired = now >= Date.parse(current.expiresAt);
  async function verify(event) {
    event.preventDefault();
    if (auth.busy) return;
    setError('');
    setNotice('');
    try {
      if (googleLink)
        await auth.verifyGoogleLink({
          challengeId: current.challengeId,
          otp,
          phone,
        });
      else await auth.verifySignup({ challengeId: current.challengeId, otp });
      setOtp('');
      onVerified();
    } catch (error) {
      setError(error.message);
      setOtp('');
      input.current?.focus();
    }
  }
  async function resend() {
    if (auth.busy || resendSeconds) return;
    setError('');
    setNotice('');
    try {
      const next = await auth[googleLink ? 'resendGoogleLink' : 'resendSignup'](
        {
          challengeId: current.challengeId,
        },
      );
      setCurrent(next);
      setResendAt(Date.now() + next.resendAfterSeconds * 1000);
      setNow(Date.now());
      setOtp('');
      setNotice('A new code has been sent. Only the latest code will work.');
      input.current?.focus();
    } catch (error) {
      setError(error.message);
    }
  }
  return (
    <div className="py-2 font-manrope">
      <MailCheck
        className="mb-4 text-brand-red"
        size={30}
        strokeWidth={1.5}
        aria-hidden="true"
      />
      <h2 className="font-dm-text text-2xl text-ink">
        {googleLink ? 'Confirm your existing account' : 'Verify your email'}
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-body">
        Enter the six-digit code sent to{' '}
        <strong className="break-all font-semibold text-ink">
          {current.email}
        </strong>
        .{' '}
        {googleLink
          ? 'Confirm the mobile number already recorded with ESSRA to access your existing account.'
          : 'It expires in 10 minutes.'}
      </p>
      <form
        onSubmit={verify}
        className="mt-6 grid gap-4"
        aria-label={
          googleLink ? 'Google account verification' : 'Email verification'
        }
        aria-busy={auth.busy}
      >
        {googleLink && (
          <label className="grid gap-2 text-sm font-semibold text-ink">
            Recorded mobile number
            <input
              name="phone"
              type="tel"
              autoComplete="tel"
              required
              maxLength={30}
              placeholder="Include your country code, for example +91 9876543210…"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              disabled={auth.busy}
              className="h-14 w-full rounded-lg border border-product-border bg-cream px-4 text-ink"
            />
          </label>
        )}
        <label className="grid gap-2 text-sm font-semibold text-ink">
          Verification code
          <input
            ref={input}
            name="otp"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]{6}"
            minLength={6}
            maxLength={6}
            required
            value={otp}
            onChange={(event) =>
              setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))
            }
            disabled={auth.busy}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'signup-otp-error' : 'signup-otp-hint'}
            className="h-14 w-full rounded-lg border border-product-border bg-cream px-4 text-center font-price text-2xl tracking-[0.35em] text-ink focus-visible:outline-2 focus-visible:outline-brand-red"
          />
        </label>
        <p id="signup-otp-hint" className="text-xs leading-relaxed text-body">
          Look for an email from “ESSRA Account Verification” in your inbox,
          Spam or Promotions folder. The code is also in the email subject.
          Never share this code.
        </p>
        {error && (
          <p
            id="signup-otp-error"
            role="alert"
            className="text-sm text-brand-red"
          >
            {error}
          </p>
        )}
        {notice && (
          <p role="status" className="text-sm text-product-name">
            {notice}
          </p>
        )}
        {expired && (
          <p role="status" className="text-sm text-brand-red">
            {googleLink
              ? 'This verification has expired. Choose Google again to get a new code.'
              : 'Your earlier code may have expired. If you received a newer code, enter it here, or request another code.'}
          </p>
        )}
        <button
          type="submit"
          disabled={
            auth.busy ||
            otp.length !== 6 ||
            (googleLink && !phone.trim()) ||
            (googleLink && expired)
          }
          className={authClasses('auth-submit')}
        >
          {auth.busy
            ? 'Please wait…'
            : googleLink
              ? 'Verify and sign in'
              : 'Verify and create account'}
          <ArrowRight size={17} aria-hidden="true" />
        </button>
      </form>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-xs">
        <button
          type="button"
          disabled={auth.busy || resendSeconds > 0 || (googleLink && expired)}
          onClick={resend}
          className="min-h-10 font-semibold text-brand-red disabled:cursor-default disabled:text-body"
        >
          {resendSeconds ? `Resend code in ${resendSeconds}s` : 'Resend code'}
        </button>
        <button
          type="button"
          disabled={auth.busy}
          onClick={onChangeEmail}
          className="min-h-10 font-semibold text-body underline underline-offset-4"
        >
          {googleLink
            ? 'Choose another sign-in method'
            : 'Use a different email'}
        </button>
      </div>
    </div>
  );
}
