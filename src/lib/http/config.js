// Public browser configuration. The browser always calls the live HTTPS backend.
// No API handlers, database configuration or private credentials belong here.
export function resolveApiBase(value, fallback) {
  const base = (value || fallback).trim().replace(/\/$/, '');
  let url;
  try {
    url = new URL(base);
  } catch {
    throw new Error('API base URLs must be absolute HTTPS URLs.');
  }
  if (
    url.protocol !== 'https:' ||
    ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname) ||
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
export const API_BASE_URL = resolveApiBase(
  import.meta.env?.VITE_API_BASE_URL,
  'https://api.essrafoods.com/api/v1',
);
export const ADMIN_API_BASE_URL = resolveApiBase(
  import.meta.env?.VITE_ADMIN_API_BASE_URL,
  `${API_BASE_URL}/admin`,
);
