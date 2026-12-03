import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createAuthApi, AuthApiError } from '../src/services/authApi.js';

const session = {
  user: { id: 'user-id', name: 'Test Customer', email: 'test@example.com' },
  csrfToken: 'csrf-value',
};

test('auth transport uses the API endpoints and cookie credentials without persisting tokens', async () => {
  const requests = [];
  const api = createAuthApi({
    fetchImpl: async (url, options) => {
      requests.push({ url, ...options });
      return url.endsWith('/logout')
        ? new Response(null, { status: 204 })
        : Response.json({ data: session });
    },
  });
  const input = { username: 'test@example.com', password: 'test password' };
  assert.deepEqual(await api.login(input), session);
  await api.signup({
    name: 'Test',
    email: 'test@example.com',
    phone: '+49 151 1234567',
    password: 'test password',
    confirmPassword: 'test password',
  });
  await api.me();
  assert.equal(await api.logout('csrf-value'), null);
  assert.deepEqual(
    requests.map((request) => request.url),
    [
      '/api/v1/auth/login',
      '/api/v1/auth/signup',
      '/api/v1/auth/me',
      '/api/v1/auth/logout',
    ],
  );
  assert.ok(requests.every((request) => request.credentials === 'include'));
  assert.equal(requests[0].method, 'POST');
  assert.deepEqual(JSON.parse(requests[0].body), input);
  assert.equal(requests[2].method, 'GET');
  assert.equal(requests[3].headers['X-CSRF-Token'], 'csrf-value');
});

test('backend failures and field validation are surfaced without fake success', async () => {
  const details = [{ field: 'email', message: 'Email is invalid.' }];
  const api = createAuthApi({
    fetchImpl: async () =>
      Response.json(
        {
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Check your details.',
            details,
          },
        },
        { status: 422 },
      ),
  });
  await assert.rejects(
    api.signup({}),
    (error) =>
      error instanceof AuthApiError &&
      error.status === 422 &&
      error.details[0].field === 'email',
  );
  const unavailable = createAuthApi({
    fetchImpl: async () =>
      new Response('<html>proxy error</html>', { status: 502 }),
  });
  await assert.rejects(
    unavailable.login({}),
    (error) => error.status === 502 && error.code === 'SERVICE_ERROR',
  );
  const network = createAuthApi({
    fetchImpl: async () => {
      throw new TypeError('fetch failed');
    },
  });
  await assert.rejects(network.login({}), /Unable to reach/);
  const malformed = createAuthApi({
    fetchImpl: async () => Response.json({ data: { user: null } }),
  });
  await assert.rejects(
    malformed.me(),
    (error) => error.code === 'INVALID_RESPONSE',
  );
});
