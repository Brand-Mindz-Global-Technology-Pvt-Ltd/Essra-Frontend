export class AuthApiError extends Error {
  constructor(message, status = 0, code = 'NETWORK_ERROR', details = []) {
    super(message);
    Object.assign(this, { status, code, details });
  }
}

export function createAuthApi({
  baseUrl = '/api/v1',
  fetchImpl = (...args) => fetch(...args),
} = {}) {
  async function request(path, { method = 'GET', body, csrfToken } = {}) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetchImpl(
        `${baseUrl.replace(/\/$/, '')}/auth${path}`,
        {
          method,
          credentials: 'include',
          signal: controller.signal,
          headers: {
            ...(body ? { 'Content-Type': 'application/json' } : {}),
            ...(csrfToken ? { 'X-CSRF-Token': csrfToken } : {}),
          },
          ...(body ? { body: JSON.stringify(body) } : {}),
        },
      );
      if (response.status === 204) return null;
      let payload;
      try {
        payload = await response.json();
      } catch {
        /* A failed proxy may return HTML. */
      }
      if (!response.ok)
        throw new AuthApiError(
          payload?.error?.message ||
            'The account service is unavailable. Please try again.',
          response.status,
          payload?.error?.code || 'SERVICE_ERROR',
          payload?.error?.details || [],
        );
      if (!payload?.data?.user || !payload.data.csrfToken)
        throw new AuthApiError(
          'The account service returned an invalid response.',
          502,
          'INVALID_RESPONSE',
        );
      return payload.data;
    } catch (error) {
      if (error instanceof AuthApiError) throw error;
      throw new AuthApiError(
        error.name === 'AbortError'
          ? 'The request timed out. Please try again.'
          : 'Unable to reach the account service. Please try again.',
      );
    } finally {
      clearTimeout(timeout);
    }
  }
  return {
    me: () => request('/me'),
    login: (body) => request('/login', { method: 'POST', body }),
    signup: (body) => request('/signup', { method: 'POST', body }),
    google: (credential) =>
      request('/google', { method: 'POST', body: { credential } }),
    logout: (csrfToken) =>
      request('/logout', { method: 'POST', body: {}, csrfToken }),
  };
}
