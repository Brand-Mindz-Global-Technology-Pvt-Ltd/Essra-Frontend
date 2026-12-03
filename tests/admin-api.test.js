import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createAdminApi, AdminApiError } from '../src/services/adminApi.js';

test('admin adapter encodes queries and IDs, includes cookies and CSRF for writes', async () => {
  const calls = [];
  const api = createAdminApi({
    getCsrfToken: async () => 'session-csrf',
    fetchImpl: async (url, options) => {
      calls.push({ url, ...options });
      return {
        ok: true,
        status: 200,
        json: async () => ({ data: { items: [], total: 0 } }),
      };
    },
  });
  await api.get('products', {
    query: { search: 'rice & flour', page: 2, status: '' },
  });
  assert.match(calls[0].url, /search=rice\+%26\+flour&page=2/);
  assert.equal(calls[0].credentials, 'include');
  await api.save('products', { name: 'Updated name' }, 'a/b');
  assert.equal(calls[1].url, '/api/v1/admin/products/a%2Fb');
  assert.equal(calls[1].method, 'PATCH');
  assert.equal(calls[1].headers['X-CSRF-Token'], 'session-csrf');
  assert.deepEqual(JSON.parse(calls[1].body), { name: 'Updated name' });
  await api.remove('products', 'a/b');
  assert.equal(calls[2].method, 'DELETE');
  await assert.rejects(api.get('../auth'), /Unknown admin resource/);
});

test('missing admin routes and rejected writes never become sample data or fake success', async () => {
  const missing = createAdminApi({
    fetchImpl: async () => ({
      ok: false,
      status: 404,
      json: async () => ({ error: { message: 'Not found' } }),
    }),
  });
  await assert.rejects(
    missing.get('dashboard'),
    (error) =>
      error instanceof AdminApiError &&
      error.status === 404 &&
      /not available/.test(error.message),
  );
  await assert.rejects(
    missing.save('products', { name: 'x' }),
    (error) => error.status === 401,
  );
  const forbidden = createAdminApi({
    fetchImpl: async () => ({ ok: false, status: 403, json: async () => ({}) }),
  });
  await assert.rejects(
    forbidden.get('customers'),
    (error) => error.status === 403 && /permission/.test(error.message),
  );
  const malformed = createAdminApi({
    fetchImpl: async () => ({
      ok: true,
      status: 200,
      json: async () => ({ items: [] }),
    }),
  });
  await assert.rejects(
    malformed.get('orders'),
    (error) => error.status === 502,
  );
  const proxy = createAdminApi({
    fetchImpl: async () => ({
      ok: false,
      status: 502,
      json: async () => {
        throw Error('HTML');
      },
    }),
  });
  await assert.rejects(proxy.get('orders'), /unavailable/);
  const unavailable = createAdminApi({
    fetchImpl: async () => {
      throw Error('offline');
    },
  });
  await assert.rejects(unavailable.get('orders'), /Unable to reach/);
});
