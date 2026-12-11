import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  createAuthClient,
  HttpClientError,
} from '../src/lib/http/authClient.js';

const session = {
  user: { id: 'user-id', name: 'Test Customer', email: 'test@example.com' },
  csrfToken: 'csrf-value',
};
const verification = {
  verificationRequired: true,
  challengeId: '11111111-1111-4111-8111-111111111111',
  email: 'test@example.com',
  expiresAt: new Date(Date.now() + 600000).toISOString(),
  resendAfterSeconds: 60,
};

test('Google linking accepts only its typed challenge and uses scoped verification endpoints', async () => {
  const calls = [],
    challenge = { ...verification, purpose: 'google-link' };
  const api = createAuthClient({
    fetchImpl: async (url, options) => {
      calls.push({ url, ...options });
      return Response.json(
        { data: url.endsWith('/verify') ? session : challenge },
        { status: url.endsWith('/verify') ? 200 : 202 },
      );
    },
  });
  assert.deepEqual(await api.google('signed-id-token'), challenge);
  assert.deepEqual(
    await api.verifyGoogleLink({
      challengeId: challenge.challengeId,
      phone: '+4915112345678',
      otp: '123456',
    }),
    session,
  );
  assert.deepEqual(
    await api.resendGoogleLink({ challengeId: challenge.challengeId }),
    challenge,
  );
  assert.deepEqual(
    calls.map((call) => new URL(call.url).pathname),
    [
      '/api/v1/auth/google',
      '/api/v1/auth/google/link/verify',
      '/api/v1/auth/google/link/resend',
    ],
  );
  assert.deepEqual(JSON.parse(calls[0].body), {
    credential: 'signed-id-token',
  });
  assert.ok(calls.every((call) => call.credentials === 'include'));
  const bad = createAuthClient({
    fetchImpl: async () =>
      Response.json({ data: verification }, { status: 202 }),
  });
  await assert.rejects(
    bad.google('token'),
    (error) => error.code === 'INVALID_RESPONSE',
  );
});

test('auth transport uses the API endpoints and cookie credentials without persisting tokens', async () => {
  const requests = [];
  const api = createAuthClient({
    fetchImpl: async (url, options) => {
      requests.push({ url, ...options });
      return url.endsWith('/logout')
        ? new Response(null, { status: 204 })
        : Response.json({
            data: url.endsWith('/signup') ? verification : session,
          });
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
      'https://api.essrafoods.com/api/v1/auth/login',
      'https://api.essrafoods.com/api/v1/auth/signup',
      'https://api.essrafoods.com/api/v1/auth/me',
      'https://api.essrafoods.com/api/v1/auth/logout',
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
  const api = createAuthClient({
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
      error instanceof HttpClientError &&
      error.status === 422 &&
      error.details[0].field === 'email',
  );
  const unavailable = createAuthClient({
    fetchImpl: async () =>
      new Response('<html>proxy error</html>', { status: 502 }),
  });
  await assert.rejects(
    unavailable.login({}),
    (error) => error.status === 502 && error.code === 'SERVICE_ERROR',
  );
  const network = createAuthClient({
    fetchImpl: async () => {
      throw new TypeError('fetch failed');
    },
  });
  await assert.rejects(network.login({}), /Unable to reach/);
  const malformed = createAuthClient({
    fetchImpl: async () => Response.json({ data: { user: null } }),
  });
  await assert.rejects(
    malformed.me(),
    (error) => error.code === 'INVALID_RESPONSE',
  );
});
