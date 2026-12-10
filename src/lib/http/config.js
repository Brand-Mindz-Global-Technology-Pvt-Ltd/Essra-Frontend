// Live HTTPS remains the default. Isolated testing requires an explicit dev-only opt-in.
// No API handlers, database configuration or private credentials belong here.
export function resolveApiBase(
  value,
  fallback,
  { allowLoopback = false } = {},
) {
  const base = (value || fallback).trim().replace(/\/$/, '');
  let url;
  try {
    url = new URL(base);
  } catch {
    throw new Error('API base URLs must be absolute HTTPS URLs.');
  }
  const loopback = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  if (
    (allowLoopback
      ? !loopback || !['http:', 'https:'].includes(url.protocol)
      : url.protocol !== 'https:' || loopback) ||
    url.username ||
    url.password ||
    url.search ||
    url.hash
  )
    throw new Error(
      'API base URLs must point to an HTTPS backend, not localhost.',
    );
  return base;
}
const localTesting =
  import.meta.env?.DEV === true && import.meta.env?.VITE_LOCAL_API === 'true';
export const API_BASE_URL = resolveApiBase(
  import.meta.env?.VITE_API_BASE_URL,
  localTesting
    ? 'http://127.0.0.1:33318/api/v1'
    : 'https://api.essrafoods.com/api/v1',
  { allowLoopback: localTesting },
);
export const ADMIN_API_BASE_URL = resolveApiBase(
  import.meta.env?.VITE_ADMIN_API_BASE_URL,
  `${API_BASE_URL}/admin`,
  { allowLoopback: localTesting },
);
