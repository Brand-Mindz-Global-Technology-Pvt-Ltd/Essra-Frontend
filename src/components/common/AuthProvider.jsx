import { API_BASE_URL } from '@/lib/http/config';
import { useEffect, useRef, useState } from 'react';
import { AuthContext } from '@/hooks/AuthContext';
import { createAuthClient } from '@/lib/http/authClient';

const defaultApi = createAuthClient({
  baseUrl: API_BASE_URL,
});

export default function AuthProvider({ children, api = defaultApi }) {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [busy, setBusy] = useState(false);
  const csrf = useRef(null);
  const generation = useRef(0);
  const pending = useRef(false);
  useEffect(() => {
    let cancelled = false;
    const version = generation.current;
    Promise.resolve()
      .then(() => (cancelled ? null : api.me()))
      .then((result) => {
        if (!cancelled && generation.current === version) {
          csrf.current = result.csrfToken;
          setUser(result.user);
        }
      })
      .catch(() => {
        // Expired/unavailable sessions stay signed out; forms surface errors on submission.
      })
      .finally(() => {
        if (!cancelled) setChecking(false);
      });
    return () => {
      cancelled = true;
    };
  }, [api]);

  async function authenticate(method, values) {
    if (pending.current)
      throw new Error('An account request is already in progress.');
    pending.current = true;
    generation.current += 1;
    setBusy(true);
    try {
      let result = await api[method](values);
      if (
        method === 'signup' ||
        method === 'resendSignup' ||
        method === 'resendGoogleLink' ||
        (method === 'google' && result.verificationRequired === true)
      )
        return result;
      if (method === 'google' || method === 'verifyGoogleLink') {
        try {
          const session = await api.me();
          if (session.user.id !== result.user.id)
            throw new Error(
              'The signed-in account could not be confirmed. Please try again.',
            );
          result = session;
        } catch (error) {
          if (error.status === 401)
            throw new Error(
              'Google verified your account, but the session cookie was not retained. Please allow cookies for ESSRA and try again.',
            );
          throw error;
        }
      }
      csrf.current = result.csrfToken;
      setUser(result.user);
      setChecking(false);
      return result.user;
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }
  async function refreshUser() {
    const version = generation.current;
    try {
      const result = await api.me();
      if (generation.current !== version)
        throw new Error('Your account changed. Please try again.');
      csrf.current = result.csrfToken;
      setUser(result.user);
      return result.user;
    } catch (error) {
      if (error.status === 401 && generation.current === version) {
        generation.current += 1;
        csrf.current = null;
        setUser(null);
      }
      throw error;
    }
  }
  async function logout() {
    if (pending.current) return;
    pending.current = true;
    generation.current += 1;
    setBusy(true);
    try {
      try {
        await api.logout(csrf.current);
      } catch (error) {
        if (error.status !== 401) throw error;
      }
      csrf.current = null;
      setUser(null);
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }
  return (
    <AuthContext.Provider
      value={{
        user,
        checking,
        busy,
        refreshUser,
        login: (values) => authenticate('login', values),
        signup: (values) => authenticate('signup', values),
        verifySignup: (values) => authenticate('verifySignup', values),
        resendSignup: (values) => authenticate('resendSignup', values),
        google: (credential) => authenticate('google', credential),
        verifyGoogleLink: (values) => authenticate('verifyGoogleLink', values),
        resendGoogleLink: (values) => authenticate('resendGoogleLink', values),
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
