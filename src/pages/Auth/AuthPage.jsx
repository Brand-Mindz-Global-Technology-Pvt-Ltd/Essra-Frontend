import { authClasses } from '@/styles/auth.classes';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Leaf,
  UserRound,
} from 'lucide-react';
import SEO from '@/components/common/SEO';
import { validateAuth, validateAuthField } from '@/utils/authValidation';
import pantryImage from '@/assets/home/Group 1437256993.webp';
import { useAuth } from '@/hooks/AuthContext';
import SignupVerification from './SignupVerification';

const FIELDS = {
  name: {
    label: 'Full name',
    type: 'text',
    autoComplete: 'name',
    placeholder: 'Your full name',
    maxLength: 100,
  },
  phone: {
    label: 'Phone number',
    type: 'tel',
    autoComplete: 'tel',
    placeholder: '+49 151 23456789',
    maxLength: 30,
    hint: 'Include your country code.',
  },
  email: {
    label: 'Email address',
    type: 'email',
    autoComplete: 'email',
    placeholder: 'you@example.com',
    maxLength: 254,
  },
  username: {
    label: 'Username',
    type: 'text',
    autoComplete: 'username',
    placeholder: 'Your username or email',
    maxLength: 254,
  },
  password: {
    label: 'Password',
    type: 'password',
    placeholder: 'Enter your password',
    maxLength: 128,
  },
  confirmPassword: {
    label: 'Confirm password',
    type: 'password',
    autoComplete: 'new-password',
    placeholder: 'Enter your password again',
    maxLength: 128,
  },
};

export default function AuthPage({ mode = 'login' }) {
  const signup = mode === 'signup';
  const auth = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const loginPath =
    params.get('redirect') === '/profile'
      ? '/login?redirect=%2Fprofile'
      : '/login';
  const signupPath =
    params.get('redirect') === '/profile'
      ? '/signup?redirect=%2Fprofile'
      : '/signup';
  const [values, setValues] = useState({});
  const [errors, setErrors] = useState({});
  const [visiblePasswords, setVisiblePasswords] = useState({});
  const [status, setStatus] = useState('');
  const [showDetails, setShowDetails] = useState(false);
  const [pendingSignup, setPendingSignup] = useState(null);
  const formRef = useRef(null);
  const methodRef = useRef(null);

  useEffect(() => {
    if (showDetails)
      formRef.current?.elements
        .namedItem(signup ? 'name' : 'username')
        ?.focus();
  }, [showDetails, signup]);

  function chooseAnotherMethod() {
    setPendingSignup(null);
    setShowDetails(false);
    setValues({});
    setErrors({});
    setVisiblePasswords({});
    setStatus('');
    requestAnimationFrame(() => methodRef.current?.focus());
  }

  async function submit(event) {
    event.preventDefault();
    if (auth.busy) return;
    setStatus('');
    const nextErrors = validateAuth(values, signup);
    setErrors(nextErrors);
    const firstInvalid = Object.keys(nextErrors)[0];
    if (firstInvalid) {
      formRef.current.elements.namedItem(firstInvalid)?.focus();
      return;
    }
    try {
      if (signup) {
        const challenge = await auth.signup({
          name: values.name.trim(),
          phone: values.phone.trim(),
          email: values.email.trim(),
          password: values.password,
          confirmPassword: values.confirmPassword,
        });
        setPendingSignup(challenge);
        setValues({});
        return;
      } else
        await auth.login({
          username: values.username.trim(),
          password: values.password,
        });
      setValues({});
      navigate(params.get('redirect') === '/profile' ? '/profile' : '/', {
        replace: true,
      });
    } catch (error) {
      const fieldErrors = Object.fromEntries(
        (error.details || [])
          .filter((detail) => Object.hasOwn(FIELDS, detail.field))
          .map((detail) => [detail.field, detail.message]),
      );
      setErrors(fieldErrors);
      setStatus(
        error.message || 'Unable to access your account. Please try again.',
      );
      const firstField = Object.keys(fieldErrors)[0];
      if (firstField) formRef.current?.elements.namedItem(firstField)?.focus();
    }
  }

  function field(name) {
    const config = FIELDS[name];
    const password = config.type === 'password';
    const hint =
      name === 'password' && signup
        ? 'Use at least 12 characters.'
        : config.hint;
    const error = errors[name];
    const id = `auth-${name}`;
    return (
      <div className={authClasses('auth-field')} key={name}>
        <label htmlFor={id}>{config.label}</label>
        <div className={authClasses('auth-input-wrap')}>
          <input
            id={id}
            name={name}
            type={password && visiblePasswords[name] ? 'text' : config.type}
            autoComplete={
              config.autoComplete ||
              (signup ? 'new-password' : 'current-password')
            }
            placeholder={config.placeholder}
            maxLength={config.maxLength}
            required
            disabled={auth.busy}
            value={values[name] || ''}
            aria-invalid={Boolean(error)}
            aria-describedby={
              error ? `${id}-error` : hint ? `${id}-hint` : undefined
            }
            className={password ? 'auth-password-input' : undefined}
            onChange={(event) => {
              const next = { ...values, [name]: event.target.value };
              setValues(next);
              setStatus('');
              if (
                errors[name] ||
                (name === 'password' && errors.confirmPassword)
              ) {
                setErrors((previous) => ({
                  ...previous,
                  [name]: errors[name]
                    ? validateAuthField(name, next, signup)
                    : '',
                  ...(name === 'password' && errors.confirmPassword
                    ? {
                        confirmPassword: validateAuthField(
                          'confirmPassword',
                          next,
                          signup,
                        ),
                      }
                    : {}),
                }));
              }
            }}
            onBlur={() =>
              setErrors((previous) => ({
                ...previous,
                [name]: validateAuthField(name, values, signup),
              }))
            }
          />
          {password && (
            <button
              type="button"
              disabled={auth.busy}
              className={authClasses('auth-reveal')}
              aria-label={`${visiblePasswords[name] ? 'Hide' : 'Show'} ${config.label.toLowerCase()}`}
              aria-controls={id}
              aria-pressed={Boolean(visiblePasswords[name])}
              onClick={() =>
                setVisiblePasswords((previous) => ({
                  ...previous,
                  [name]: !previous[name],
                }))
              }
            >
              {visiblePasswords[name] ? (
                <EyeOff size={18} aria-hidden="true" />
              ) : (
                <Eye size={18} aria-hidden="true" />
              )}
            </button>
          )}
        </div>
        {error ? (
          <p id={`${id}-error`} className={authClasses('auth-error')}>
            {error}
          </p>
        ) : hint ? (
          <p id={`${id}-hint`} className={authClasses('auth-hint')}>
            {hint}
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <>
      <SEO
        title={`${signup ? 'Create an account' : 'Log in'} | ESSRA`}
        noIndex
      />
      <section
        className={authClasses('auth-section')}
        aria-labelledby="auth-heading"
      >
        <div className={authClasses('auth-container')}>
          <Link to="/" className={authClasses('auth-back')}>
            <ArrowLeft size={16} aria-hidden="true" /> Back to ESSRA
          </Link>
          <div
            className={authClasses(
              `auth-card ${signup ? 'auth-card-signup' : ''}`,
            )}
          >
            <aside
              className={authClasses('auth-visual')}
              aria-label="The ESSRA kitchen"
            >
              <img
                src={pantryImage}
                alt="Fresh spices, herbs, ginger and garlic on a light wood table"
                width="900"
                height="1000"
              />
              <div className={authClasses('auth-visual-copy')}>
                <span className={authClasses('auth-visual-eyebrow')}>
                  <Leaf size={17} aria-hidden="true" /> IT’S YOUR HEALTHY FOOD
                </span>
                <p>
                  A little tradition.
                  <br />
                  <em>A lot of goodness.</em>
                </p>
                <span>
                  Wholesome Indian flavours.
                  <br />
                  Thoughtfully made for your table.
                </span>
              </div>
            </aside>
            <div className={authClasses('auth-form-panel')}>
              <p className={authClasses('auth-eyebrow')}>
                {signup ? 'JOIN THE ESSRA FAMILY' : 'WELCOME BACK TO ESSRA'}
              </p>
              <h1 id="auth-heading">
                {auth.user
                  ? 'Welcome home,'
                  : signup
                    ? 'Make yourself'
                    : 'Good to have'}{' '}
                <em>
                  {auth.user
                    ? `${auth.user.name.split(' ')[0]}.`
                    : signup
                      ? 'at home.'
                      : 'you back.'}
                </em>
              </h1>
              <p className={authClasses('auth-intro')}>
                {auth.user
                  ? `You’re signed in as ${auth.user.email}.`
                  : signup
                    ? 'Create your account for a little more goodness, every day.'
                    : 'Log in to your account and come back to your favourites.'}
              </p>
              {auth.user ? (
                <div className={authClasses('auth-account')}>
                  <Link className={authClasses('auth-google')} to="/profile">
                    My profile
                  </Link>
                  <Link
                    className={authClasses('auth-submit')}
                    to="/?shop=all#featured-products"
                  >
                    Explore products <ArrowRight size={18} aria-hidden="true" />
                  </Link>
                  <button
                    type="button"
                    className={authClasses('auth-google')}
                    disabled={auth.busy}
                    onClick={async () => {
                      setStatus('');
                      try {
                        await auth.logout();
                        setShowDetails(false);
                      } catch (error) {
                        setStatus(error.message);
                      }
                    }}
                  >
                    {auth.busy ? 'Logging out…' : 'Log out'}
                  </button>
                  {status && (
                    <p className={authClasses('auth-status')} role="status">
                      {status}
                    </p>
                  )}
                </div>
              ) : (
                <>
                  <div
                    className={authClasses('auth-tabs')}
                    aria-label="Account pages"
                  >
                    <Link
                      to={loginPath}
                      aria-current={!signup ? 'page' : undefined}
                    >
                      Log in
                    </Link>
                    <Link
                      to={signupPath}
                      aria-current={signup ? 'page' : undefined}
                    >
                      Sign up
                    </Link>
                  </div>
                  {!showDetails && (
                    <div
                      className={authClasses('auth-methods')}
                      aria-label="Choose how to continue"
                    >
                      <p className={authClasses('auth-method-hint')}>
                        Choose how you’d like to{' '}
                        {signup ? 'create your account' : 'log in'}.
                      </p>
                      <button
                        type="button"
                        className={authClasses('auth-google')}
                        onClick={() =>
                          setStatus(
                            'Google sign-in is not available yet. Please check back soon.',
                          )
                        }
                      >
                        <svg
                          width="20"
                          height="20"
                          viewBox="0 0 24 24"
                          aria-hidden="true"
                        >
                          <path
                            fill="#4285F4"
                            d="M21.6 12.23c0-.71-.06-1.39-.18-2.05H12v3.88h5.38a4.6 4.6 0 0 1-1.99 3.02v2.51h3.23c1.89-1.74 2.98-4.3 2.98-7.36Z"
                          />
                          <path
                            fill="#34A853"
                            d="M12 22c2.7 0 4.96-.9 6.62-2.41l-3.23-2.51c-.9.6-2.05.97-3.39.97-2.61 0-4.83-1.76-5.62-4.13H3.04v2.59A10 10 0 0 0 12 22Z"
                          />
                          <path
                            fill="#FBBC05"
                            d="M6.38 13.92a6 6 0 0 1 0-3.84V7.49H3.04a10 10 0 0 0 0 9.02l3.34-2.59Z"
                          />
                          <path
                            fill="#EA4335"
                            d="M12 5.95c1.47 0 2.79.51 3.82 1.52l2.87-2.87A9.6 9.6 0 0 0 12 2a10 10 0 0 0-8.96 5.49l3.34 2.59C7.17 7.71 9.39 5.95 12 5.95Z"
                          />
                        </svg>
                        Continue with Google
                      </button>
                      <div className={authClasses('auth-method-divider')}>
                        <span>or</span>
                      </div>
                      <button
                        ref={methodRef}
                        type="button"
                        className={authClasses('auth-submit')}
                        onClick={() => {
                          setStatus('');
                          setShowDetails(true);
                        }}
                      >
                        <UserRound size={18} aria-hidden="true" />
                        {signup
                          ? 'Sign up with your details'
                          : 'Log in with username'}
                        <ArrowRight size={18} aria-hidden="true" />
                      </button>
                      {status && (
                        <p className={authClasses('auth-status')} role="status">
                          {status}
                        </p>
                      )}
                    </div>
                  )}
                  {pendingSignup && (
                    <SignupVerification
                      challenge={pendingSignup}
                      onVerified={() =>
                        navigate(
                          params.get('redirect') === '/profile'
                            ? '/profile'
                            : '/',
                          { replace: true },
                        )
                      }
                      onChangeEmail={() => {
                        setPendingSignup(null);
                        setStatus('');
                        setErrors({});
                      }}
                    />
                  )}
                  {showDetails && !pendingSignup && (
                    <>
                      <button
                        type="button"
                        className={authClasses('auth-change-method')}
                        onClick={chooseAnotherMethod}
                      >
                        <ArrowLeft size={14} aria-hidden="true" /> Choose
                        another way
                      </button>
                      <form
                        ref={formRef}
                        onSubmit={submit}
                        noValidate
                        aria-busy={auth.busy}
                        className={authClasses('auth-form')}
                        aria-label={
                          signup
                            ? 'Create your ESSRA account'
                            : 'Log in to ESSRA'
                        }
                      >
                        {signup ? (
                          <>
                            <div className={authClasses('auth-field-row')}>
                              {field('name')}
                              {field('phone')}
                            </div>
                            {field('email')}
                            {field('password')}
                            {field('confirmPassword')}
                          </>
                        ) : (
                          <>
                            {field('username')}
                            {field('password')}
                          </>
                        )}
                        {Object.values(errors).some(Boolean) && (
                          <p className={authClasses('auth-error')} role="alert">
                            Please check the highlighted fields.
                          </p>
                        )}
                        {status && (
                          <p
                            className={authClasses('auth-status')}
                            role="status"
                          >
                            {status}
                          </p>
                        )}
                        <button
                          type="submit"
                          className={authClasses('auth-submit')}
                          disabled={auth.busy}
                        >
                          {auth.busy
                            ? signup
                              ? 'Sending code…'
                              : 'Logging in…'
                            : signup
                              ? 'Send verification code'
                              : 'Log in'}
                          <ArrowRight size={18} aria-hidden="true" />
                        </button>
                      </form>
                    </>
                  )}
                  <p className={authClasses('auth-switch')}>
                    {signup ? 'Already part of the family?' : 'New to ESSRA?'}{' '}
                    <Link to={signup ? loginPath : signupPath}>
                      {signup ? 'Log in' : 'Create an account'}
                    </Link>
                  </p>
                  <p className={authClasses('auth-explore')}>
                    Just looking around?{' '}
                    <Link to="/?shop=all#featured-products">
                      Explore our products{' '}
                      <ArrowRight size={13} aria-hidden="true" />
                    </Link>
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
