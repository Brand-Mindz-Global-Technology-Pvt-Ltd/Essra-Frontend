// Public browser configuration. Credentials belong only in the Node backend.
export const API_BASE_URL = (
  import.meta.env?.VITE_API_BASE_URL ||
  (import.meta.env?.DEV ? '/api/v1' : 'https://api.essrafoods.com/api/v1')
).replace(/\/$/, '');

export const ADMIN_API_BASE_URL = (
  import.meta.env?.VITE_ADMIN_API_BASE_URL || `${API_BASE_URL}/admin`
).replace(/\/$/, '');
