import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createAccountClient } from '../src/lib/http/accountClient.js';
import { createAdminClient } from '../src/lib/http/adminClient.js';

test('review submission and moderation keep existing credentialed CSRF boundaries and product scoping', async () => {
  const calls = [];
  const account = createAccountClient({
    baseUrl: 'https://api.example.test/api/v1',
    fetchImpl: async (url, options) => {
      calls.push({ url, ...options });
      return {
        ok: true,
        status: 200,
        json: async () => ({
          data: url.endsWith('/auth/me')
            ? { user: { id: 'customer' }, csrfToken: 'customer-csrf' }
            : { status: 'Pending' },
        }),
      };
    },
  });
  await account.submitProductReview('product/id', {
    rating: 5,
    comment: 'A genuine review',
  });
  const submission = calls.find((c) => c.method === 'POST');
  assert.ok(submission.url.endsWith('/account/products/product%2Fid/reviews'));
  assert.equal(submission.credentials, 'include');
  assert.equal(submission.headers['X-CSRF-Token'], 'customer-csrf');
  assert.deepEqual(JSON.parse(submission.body), {
    rating: 5,
    comment: 'A genuine review',
  });
  const admin = createAdminClient({
    baseUrl: 'https://api.example.test/api/v1/admin',
    getCsrfToken: async () => 'admin-csrf',
    fetchImpl: async (url, options) => {
      calls.push({ url, ...options });
      return { ok: true, status: 200, json: async () => ({ data: {} }) };
    },
  });
  await admin.productReviews('product/id', { status: 'Pending', page: 2 });
  await admin.moderateProductReview('product/id', 'review/id', {
    status: 'Approved',
    expectedRevision: 3,
  });
  const moderation = calls.find((c) => c.method === 'PATCH');
  assert.ok(
    moderation.url.endsWith('/products/product%2Fid/reviews/review%2Fid'),
  );
  assert.equal(moderation.credentials, 'include');
  assert.equal(moderation.headers['X-CSRF-Token'], 'admin-csrf');
  assert.equal(JSON.parse(moderation.body).expectedRevision, 3);
});
