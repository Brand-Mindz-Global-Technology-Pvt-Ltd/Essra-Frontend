import { API_BASE_URL } from './config.js';
export class HttpClientError extends Error {
  constructor(message, status = 0, code = 'NETWORK_ERROR', details = []) {
    super(message);
    Object.assign(this, { status, code, details });
  }
}

export function createAuthClient({
  baseUrl = API_BASE_URL,
  fetchImpl = (...args) => fetch(...args),
} = {}) {
  async function request(
    path,
    { method = 'GET', body, csrfToken, verification = false } = {},
  ) {
    const controller = new AbortController();
    const timeout = setTimeout(
      () => controller.abort(),
      path.startsWith('/signup') || path.startsWith('/google') ? 30000 : 15000,
    );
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
        throw new HttpClientError(
          payload?.error?.message ||
            'The account service is unavailable. Please try again.',
          response.status,
          payload?.error?.code || 'SERVICE_ERROR',
          payload?.error?.details || [],
        );
      if (path === '/config') {
        if (
          !payload?.data ||
          !(
            payload.data.googleClientId === null ||
            typeof payload.data.googleClientId === 'string'
          )
        )
          throw new HttpClientError(
            'Invalid sign-in configuration.',
            502,
            'INVALID_RESPONSE',
          );
        return payload.data;
      }
      if (verification || (path === '/google' && response.status === 202)) {
        if (
          payload?.data?.verificationRequired !== true ||
          typeof payload.data.challengeId !== 'string' ||
          typeof payload.data.email !== 'string' ||
          !Number.isFinite(Date.parse(payload.data.expiresAt)) ||
          (path.startsWith('/google') && payload.data.purpose !== 'google-link')
        )
          throw new HttpClientError(
            'The verification service returned invalid data.',
            502,
            'INVALID_RESPONSE',
          );
        return payload.data;
      }
      if (!payload?.data?.user || !payload.data.csrfToken)
        throw new HttpClientError(
          'The account service returned an invalid response.',
          502,
          'INVALID_RESPONSE',
        );
      return payload.data;
    } catch (error) {
      if (error instanceof HttpClientError) throw error;
      throw new HttpClientError(
        error.name === 'AbortError'
          ? 'The request timed out. Please try again.'
          : 'Unable to reach the account service. Please try again.',
      );
    } finally {
      clearTimeout(timeout);
    }
  }
  return {
    config: () => request('/config'),
    me: () => request('/me'),
    login: (body) => request('/login', { method: 'POST', body }),
    signup: (body) =>
      request('/signup', { method: 'POST', body, verification: true }),
    verifySignup: (body) => request('/signup/verify', { method: 'POST', body }),
    resendSignup: (body) =>
      request('/signup/resend', { method: 'POST', body, verification: true }),
    google: (credential) =>
      request('/google', {
        method: 'POST',
        body: typeof credential === 'string' ? { credential } : credential,
      }),
    verifyGoogleLink: (body) =>
      request('/google/link/verify', { method: 'POST', body }),
    resendGoogleLink: (body) =>
      request('/google/link/resend', {
        method: 'POST',
        body,
        verification: true,
      }),
    logout: (csrfToken) =>
      request('/logout', { method: 'POST', body: {}, csrfToken }),
  };
}
