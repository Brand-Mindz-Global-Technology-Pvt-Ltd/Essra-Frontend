import { API_BASE_URL } from './config.js';
import { createAuthClient, HttpClientError } from './authClient.js';

export function createAccountClient({
  baseUrl = API_BASE_URL,
  fetchImpl = (...args) => fetch(...args),
} = {}) {
  const auth = createAuthClient({ baseUrl, fetchImpl });
  async function request(path = '', { method = 'GET', body, signal } = {}) {
    const controller = new AbortController();
    const abort = () => controller.abort();
    if (signal?.aborted) abort();
    signal?.addEventListener('abort', abort, { once: true });
    const timer = setTimeout(abort, 15000);
    try {
      const csrf = method !== 'GET' ? (await auth.me()).csrfToken : null;
      const response = await fetchImpl(
        `${baseUrl.replace(/\/$/, '')}/account${path}`,
        {
          method,
          credentials: 'include',
          signal: controller.signal,
          headers: {
            ...(body !== undefined
              ? { 'Content-Type': 'application/json' }
              : {}),
            ...(csrf ? { 'X-CSRF-Token': csrf } : {}),
          },
          ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
        },
      );
      if (response.status === 204) return null;
      let payload;
      try {
        payload = await response.json();
      } catch {
        /* A failed proxy can return HTML. */
      }
      if (!response.ok)
        throw new HttpClientError(
          payload?.error?.message ||
            'Unable to load your account. Please try again.',
          response.status,
          payload?.error?.code,
          payload?.error?.details,
        );
      if (!payload?.data)
        throw new HttpClientError(
          'The account service returned invalid data.',
          502,
        );
      return payload.data;
    } catch (error) {
      if (signal?.aborted) throw new DOMException('Cancelled', 'AbortError');
      if (error instanceof HttpClientError) throw error;
      throw new HttpClientError(
        error.name === 'AbortError'
          ? 'The request timed out. Please try again.'
          : 'Unable to reach the account service. Please try again.',
      );
    } finally {
      clearTimeout(timer);
      signal?.removeEventListener('abort', abort);
    }
  }
  return {
    profile: (signal) => request('', { signal }),
    orders: (page = 1, signal) => request(`/orders?page=${page}`, { signal }),
    placeTestOrder: (body) => request('/test-orders', { method: 'POST', body }),
    order: (id, signal) =>
      request(`/orders/${encodeURIComponent(id)}`, { signal }),
    update: (body) => request('', { method: 'PATCH', body }),
    saveAddress: (body, id) =>
      request(`/addresses${id ? `/${encodeURIComponent(id)}` : ''}`, {
        method: id ? 'PATCH' : 'POST',
        body,
      }),
    removeAddress: (id) =>
      request(`/addresses/${encodeURIComponent(id)}`, { method: 'DELETE' }),
    uploadAvatar: (image) =>
      request('/avatar', { method: 'PUT', body: { image } }),
    removeAvatar: () => request('/avatar', { method: 'DELETE' }),
  };
}
export const accountClient = createAccountClient({
  baseUrl: API_BASE_URL,
});
