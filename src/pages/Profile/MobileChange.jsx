import { useState } from 'react';
import { accountClient } from '@/lib/http/accountClient';
import GoogleSignIn from '../Auth/GoogleSignIn';
export default function MobileChange({ onSaved }) {
  const [open, setOpen] = useState(false),
    [available, setAvailable] = useState(null),
    [phone, setPhone] = useState(''),
    [password, setPassword] = useState(''),
    [credential, setCredential] = useState(''),
    [challenge, setChallenge] = useState(null),
    [otp, setOtp] = useState(''),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState('');
  const input = 'w-full rounded-lg border border-product-border bg-cream p-3';
  async function run(action) {
    if (busy) return;
    setBusy(true);
    setMessage('');
    try {
      await action();
    } catch (e) {
      setMessage(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="grid gap-3 text-sm">
      <button
        type="button"
        className="justify-self-start text-brand-red underline"
        disabled={busy}
        onClick={() =>
          run(async () => {
            setOpen(!open);
            if (!open) {
              const data = await accountClient.mobileCapabilities();
              setAvailable(data.available);
            }
          })
        }
      >
        Change Mobile Number
      </button>
      {open && (
        <>
          {available === false ? (
            <p role="status">
              Mobile verification is temporarily unavailable. Your existing
              number is unchanged. Please contact support.
            </p>
          ) : (
            available && (
              <>
                {!challenge ? (
                  <>
                    <label>
                      New mobile number (include country code)
                      <input
                        type="tel"
                        autoComplete="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        maxLength={30}
                        className={input}
                      />
                    </label>
                    <label>
                      Confirm current password
                      <input
                        type="password"
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        maxLength={128}
                        className={input}
                      />
                    </label>
                    <p>Or confirm your linked Google account:</p>
                    <GoogleSignIn
                      busy={busy}
                      onCredential={async (value) => {
                        setCredential(value);
                        setMessage(
                          'Google identity selected. Send the SMS code to continue.',
                        );
                      }}
                    />
                    <button
                      type="button"
                      disabled={busy || !phone || (!password && !credential)}
                      className={input}
                      onClick={() =>
                        run(async () => {
                          setChallenge(
                            await accountClient.startMobileChange({
                              phone,
                              ...(password ? { password } : { credential }),
                            }),
                          );
                          setPassword('');
                          setCredential('');
                        })
                      }
                    >
                      Send SMS verification code
                    </button>
                  </>
                ) : (
                  <>
                    <p>
                      Enter the SMS code sent to your new number. Expires{' '}
                      {new Date(challenge.expiresAt).toLocaleString(undefined, {
                        timeZoneName: 'short',
                      })}
                      . Resending does not extend this time.
                    </p>
                    <label>
                      Verification code
                      <input
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        maxLength={6}
                        value={otp}
                        onChange={(e) =>
                          setOtp(e.target.value.replace(/\D/g, ''))
                        }
                        className={input}
                      />
                    </label>
                    <button
                      type="button"
                      disabled={busy || otp.length !== 6}
                      className={input}
                      onClick={() =>
                        run(async () => {
                          await accountClient.verifyMobileChange({
                            challengeId: challenge.challengeId,
                            otp,
                          });
                          setChallenge(null);
                          setOtp('');
                          setOpen(false);
                          await onSaved();
                          setMessage('Mobile number verified and saved.');
                        })
                      }
                    >
                      Verify and save number
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        run(async () => {
                          setChallenge(
                            await accountClient.resendMobileChange({
                              challengeId: challenge.challengeId,
                            }),
                          );
                          setMessage(
                            'A replacement code was sent. The original expiry is unchanged.',
                          );
                        })
                      }
                    >
                      Resend SMS code
                    </button>
                  </>
                )}
              </>
            )
          )}
        </>
      )}
      {message && <p role="status">{message}</p>}
    </section>
  );
}
