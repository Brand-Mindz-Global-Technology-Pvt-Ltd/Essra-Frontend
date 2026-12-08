import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Leaf, Mail } from 'lucide-react';
import { authClasses } from '@/styles/auth.classes';
import pantryImage from '@/assets/home/Group 1437256993.webp';
import { useAdminAuth } from '@/hooks/AdminAuthContext';
import { adminAuthClient } from '@/lib/http/adminAuthClient';

let googleScript;
function loadGoogle() {
  if (window.google?.accounts?.id)
    return Promise.resolve(window.google.accounts.id);
  if (!googleScript)
    googleScript = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      const timer = setTimeout(() => {
        googleScript = null;
        reject(
          new Error('Google sign-in could not load. Refresh and try again.'),
        );
      }, 15000);
      script.onload = () => {
        clearTimeout(timer);
        resolve(window.google.accounts.id);
      };
      script.onerror = () => {
        clearTimeout(timer);
        googleScript = null;
        script.remove();
        reject(new Error('Google sign-in could not load.'));
      };
      document.head.appendChild(script);
    });
  return googleScript;
}

export default function AdminLogin() {
  const { login, verifyEmail, error: authError, busy } = useAdminAuth();
  const [error, setError] = useState('');
  const [googleError, setGoogleError] = useState('');
  const [configured, setConfigured] = useState(false);
  const [email, setEmail] = useState('');
  const [challenge, setChallenge] = useState(null);
  const [otp, setOtp] = useState('');
  const [sending, setSending] = useState(false);
  const [resendAt, setResendAt] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const button = useRef(null);
  const loginRef = useRef(login);
  const working = sending || busy;
  const seconds = Math.max(0, Math.ceil((resendAt - now) / 1000));
  useEffect(() => {
    loginRef.current = login;
  }, [login]);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    let mounted = true;
    adminAuthClient
      .config()
      .then(async (config) => {
        if (!config.googleClientId) return;
        const google = await loadGoogle();
        if (!mounted || !button.current) return;
        google.initialize({
          client_id: config.googleClientId,
          auto_select: false,
          ux_mode: 'popup',
          callback: (response) => {
            if (mounted && response.credential)
              loginRef.current(response.credential);
          },
        });
        google.renderButton(button.current, {
          theme: 'outline',
          size: 'large',
          width: 300,
          text: 'continue_with',
        });
        setConfigured(true);
      })
      .catch(() => {
        if (mounted)
          setGoogleError(
            'Google sign-in is unavailable. You can sign in with email.',
          );
      });
    return () => {
      mounted = false;
    };
  }, []);
  async function sendCode(event) {
    event?.preventDefault();
    if (working) return;
    setSending(true);
    setError('');
    try {
      const result = await adminAuthClient.requestEmail(email.trim());
      setChallenge(result);
      setOtp('');
      setResendAt(Date.now() + result.resendAfterSeconds * 1000);
    } catch (error) {
      setError(error.message);
    } finally {
      setSending(false);
    }
  }
  async function verify(event) {
    event.preventDefault();
    if (working) return;
    setError('');
    try {
      await verifyEmail({ challengeId: challenge.challengeId, otp });
    } catch (error) {
      setError(error.message);
      setOtp('');
    }
  }
  return (
    <main
      className={
        authClasses('auth-section') + ' min-h-screen grid items-center'
      }
    >
      <title>Admin sign in | ESSRA</title>
      <meta name="robots" content="noindex,nofollow" />
      <div className={authClasses('auth-container') + ' w-full'}>
        <Link to="/" className={authClasses('auth-back')}>
          <ArrowLeft size={16} />
          Back to ESSRA
        </Link>
        <section className={authClasses('auth-card')}>
          <div className={authClasses('auth-visual')}>
            <img
              src={pantryImage}
              alt="Traditional ingredients and whole spices"
            />
            <div className={authClasses('auth-visual-copy')}>
              <span className={authClasses('auth-visual-eyebrow')}>
                <Leaf size={18} />
                IT?S YOUR HEALTHY FOOD
              </span>
              <p>
                A little tradition.
                <br />
                <em>A lot of goodness.</em>
              </p>
              <span>
                Thoughtfully made.
                <br />
                Carefully managed.
              </span>
            </div>
          </div>
          <div className={authClasses('auth-form-panel')} aria-busy={working}>
            <p className={authClasses('auth-eyebrow')}>ESSRA ADMIN</p>
            <h1>
              {challenge ? (
                <>
                  Check your <em>inbox.</em>
                </>
              ) : (
                <>
                  Good to have <em>you back.</em>
                </>
              )}
            </h1>
            <p className={authClasses('auth-intro')}>
              {challenge
                ? 'If this email belongs to an active administrator, a six-digit sign-in code has been sent.'
                : 'Sign in with Google or verify the ESSRA admin email to continue.'}
            </p>
            <div className="mt-6">
              <div
                ref={button}
                className={
                  working
                    ? 'pointer-events-none flex justify-center opacity-50'
                    : 'flex justify-center'
                }
              />
              {!configured && (
                <button
                  type="button"
                  disabled
                  className={
                    authClasses('auth-google') +
                    ' cursor-not-allowed opacity-60'
                  }
                >
                  <span aria-hidden="true" className="font-bold">
                    G
                  </span>
                  Continue with Google
                </button>
              )}
              {!configured && (
                <p className={authClasses('auth-hint') + ' mt-3 text-center'}>
                  {googleError ||
                    'Google sign-in will be available once setup is complete. Use email to sign in now.'}
                </p>
              )}
            </div>
            <div className={authClasses('auth-method-divider') + ' my-6'}>
              or
            </div>
            <form
              onSubmit={challenge ? verify : sendCode}
              className={authClasses('auth-form') + ' mt-2'}
            >
              {challenge ? (
                <>
                  <p className="break-all text-sm text-[var(--color-body)]">
                    {challenge.email}
                  </p>
                  <div className={authClasses('auth-field')}>
                    <label htmlFor="admin-otp">Verification code</label>
                    <div className={authClasses('auth-input-wrap')}>
                      <input
                        id="admin-otp"
                        name="otp"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        pattern="[0-9]{6}"
                        minLength={6}
                        maxLength={6}
                        value={otp}
                        onChange={(event) =>
                          setOtp(event.target.value.replace(/\D/g, ''))
                        }
                        disabled={working}
                        required
                        autoFocus
                      />
                    </div>
                    <p className={authClasses('auth-hint')}>
                      Expires in 10 minutes. Check Spam as well. Never share
                      this code.
                    </p>
                  </div>
                </>
              ) : (
                <div className={authClasses('auth-field')}>
                  <label htmlFor="admin-email">Admin email address</label>
                  <div className={authClasses('auth-input-wrap')}>
                    <input
                      id="admin-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      placeholder="Your registered admin email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      maxLength={254}
                      disabled={working}
                      required
                    />
                  </div>
                </div>
              )}
              {(error || authError) && (
                <p role="alert" className={authClasses('auth-status')}>
                  {error || authError}
                </p>
              )}
              <button
                type="submit"
                className={authClasses('auth-submit')}
                disabled={working || (challenge && otp.length !== 6)}
              >
                {working
                  ? 'Please wait?'
                  : challenge
                    ? 'Verify & sign in'
                    : 'Send sign-in code'}
                {challenge ? <ArrowRight size={18} /> : <Mail size={18} />}
              </button>
              {challenge && (
                <div className="flex flex-wrap justify-between gap-3 text-sm text-[var(--color-deep-red)]">
                  <button
                    type="button"
                    disabled={working || seconds > 0}
                    onClick={sendCode}
                  >
                    {seconds ? 'Resend in ' + seconds + 's' : 'Resend code'}
                  </button>
                  <button
                    type="button"
                    disabled={working}
                    onClick={() => {
                      setChallenge(null);
                      setOtp('');
                      setError('');
                    }}
                  >
                    Change email
                  </button>
                </div>
              )}
            </form>
            <p className={authClasses('auth-explore')}>
              Admin access is available only to essrafoods@gmail.com.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
