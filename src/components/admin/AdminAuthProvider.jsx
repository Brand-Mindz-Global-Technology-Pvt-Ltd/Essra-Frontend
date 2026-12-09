import { useEffect, useState, useRef } from 'react';
import { AdminAuthContext } from '@/hooks/AdminAuthContext';
import { adminAuthClient } from '@/lib/http/adminAuthClient';

export default function AdminAuthProvider({ children, api = adminAuthClient }) {
  const [admin, setAdmin] = useState(null);
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const csrf = useRef(null);
  useEffect(() => {
    const expire = () => {
      csrf.current = null;
      setAdmin(null);
      setError('Your admin session has expired. Please sign in again.');
    };
    window.addEventListener('essra:admin-session-expired', expire);
    return () =>
      window.removeEventListener('essra:admin-session-expired', expire);
  }, []);
  useEffect(() => {
    let mounted = true;
    Promise.resolve()
      .then(() => (mounted ? api.me() : null))
      .then((result) => {
        if (mounted) {
          setAdmin(result.admin);
          csrf.current = result.csrfToken;
        }
      })
      .catch((error) => {
        if (mounted && error.status !== 401) setError(error.message);
      })
      .finally(() => {
        if (mounted) setChecking(false);
      });
    return () => {
      mounted = false;
    };
  }, [api]);
  async function login(credential) {
    setBusy(true);
    setError('');
    try {
      const signedIn = await api.google(credential);
      const result = await api.me();
      if (result.admin.id !== signedIn.admin.id)
        throw new Error(
          'The admin session could not be confirmed. Please sign in again.',
        );
      setAdmin(result.admin);
      csrf.current = result.csrfToken;
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }
  async function logout() {
    setBusy(true);
    try {
      await api.logout(csrf.current);
      csrf.current = null;
      setAdmin(null);
    } finally {
      setBusy(false);
    }
  }
  async function verifyEmail(values) {
    setBusy(true);
    setError('');
    try {
      const result = await api.verifyEmail(values);
      setAdmin(result.admin);
      csrf.current = result.csrfToken;
    } finally {
      setBusy(false);
    }
  }
  return (
    <AdminAuthContext.Provider
      value={{ admin, checking, error, busy, login, verifyEmail, logout }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}
