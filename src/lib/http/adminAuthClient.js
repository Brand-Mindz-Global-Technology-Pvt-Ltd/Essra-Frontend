import { ADMIN_API_BASE_URL } from './config.js';

export function createAdminAuthClient({
  baseUrl = ADMIN_API_BASE_URL,
  fetchImpl = (...args) => fetch(...args),
} = {}) {
  async function request(path, { method = 'GET', body, csrfToken } = {}) {
    const controller = new AbortController();
    const timer = setTimeout(
      () => controller.abort(),
      path === '/email/request' ? 30000 : 15000,
    );
    try {
      const response = await fetchImpl(`${baseUrl}/auth${path}`, {
        method,
        credentials: 'include',
        signal: controller.signal,
        headers: {
          ...(body ? { 'Content-Type': 'application/json' } : {}),
          ...(csrfToken ? { 'X-CSRF-Token': csrfToken } : {}),
        },
        ...(body ? { body: JSON.stringify(body) } : {}),
      });
      if (response.status === 204) return null;
      const payload = await response.json().catch(() => null);
      if (!response.ok)
        throw Object.assign(
          new Error(
            payload?.error?.message ||
              'The admin sign-in service is unavailable.',
          ),
          { status: response.status },
        );
      if (!payload?.data)
        throw new Error('The admin service returned invalid data.');
      return payload.data;
    } catch (error) {
      if (error.name === 'AbortError')
        throw new Error('Admin sign-in timed out. Please try again.');
      throw error;
    } finally {
      clearTimeout(timer);
    }
  }
  return {
    config: () => request('/config'),
    me: () => request('/me'),
    google: (credential) =>
      request('/google', { method: 'POST', body: { credential } }),
    requestEmail: (email) =>
      request('/email/request', { method: 'POST', body: { email } }),
    verifyEmail: (values) =>
      request('/email/verify', { method: 'POST', body: values }),
    logout: (csrfToken) =>
      request('/logout', { method: 'POST', body: {}, csrfToken }),
  };
}
export const adminAuthClient = createAdminAuthClient();
