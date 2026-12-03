import { useEffect, useRef, useState } from 'react';
import { AuthContext } from '@/hooks/AuthContext';
import { createAuthApi } from '@/services/authApi';

const defaultApi = createAuthApi({
  baseUrl: import.meta.env.VITE_API_BASE_URL || '/api/v1',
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
    api
      .me()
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
      const result = await api[method](values);
      csrf.current = result.csrfToken;
      setUser(result.user);
      setChecking(false);
      return result.user;
    } finally {
      pending.current = false;
      setBusy(false);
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
        login: (values) => authenticate('login', values),
        signup: (values) => authenticate('signup', values),
        google: (credential) => authenticate('google', credential),
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
