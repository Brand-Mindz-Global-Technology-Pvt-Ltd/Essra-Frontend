import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createAdminAuthClient } from '../src/lib/http/adminAuthClient.js';

test('admin authentication uses its own endpoints and CSRF token', async () => {
  const calls = [];
  const api = createAdminAuthClient({
    fetchImpl: async (url, options) => {
      calls.push({ url, options });
      return url.endsWith('/logout')
        ? new Response(null, { status: 204 })
        : Response.json({
            data: { admin: { id: 'admin' }, csrfToken: 'admin-csrf' },
          });
    },
  });
  assert.equal((await api.me()).admin.id, 'admin');
  await api.google('signed-google-token');
  await api.logout('admin-csrf');
  assert.ok(
    calls.every(
      (call) =>
        call.url.includes('/admin/auth/') &&
        call.options.credentials === 'include',
    ),
  );
  assert.equal(calls[2].options.headers['X-CSRF-Token'], 'admin-csrf');
  assert.deepEqual(JSON.parse(calls[1].options.body), {
    credential: 'signed-google-token',
  });
});
