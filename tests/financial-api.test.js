import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createAdminClient } from '../src/lib/http/adminClient.js';
import {
  financialMoney,
  customerPurchases,
} from '../src/utils/customerList.js';
test('financial transport uses existing credentialed admin CSRF boundaries', async () => {
  const calls = [];
  const api = createAdminClient({
    baseUrl: 'https://api.example.invalid/admin',
    getCsrfToken: async () => 'csrf',
    fetchImpl: async (url, options) => {
      calls.push({ url, options });
      return Response.json({ data: { ok: true } });
    },
  });
  await api.orderFinancials('order');
  await api.recordOrderFinancial('order', { amount: '0.10' });
  await api.updateOrderFinancial('order', 'record', { status: 'Completed' });
  await api.reconcileOrderFinancial('order', {
    complete: true,
    evidenceReference: 'receipt',
  });
  assert.equal(
    calls[0].url,
    'https://api.example.invalid/admin/orders/order/financial-records',
  );
  assert.equal(
    calls[2].url,
    'https://api.example.invalid/admin/orders/order/financial-records/record',
  );
  assert.equal(calls[3].options.method, 'PUT');
  for (const call of calls) {
    assert.equal(call.options.credentials, 'include');
    if (call.options.method !== 'GET')
      assert.equal(call.options.headers['X-CSRF-Token'], 'csrf');
  }
  assert.equal(JSON.parse(calls[1].options.body).amount, '0.10');
});
test('financial formatting preserves exact decimals and distinguishes unknown histories from known zero', () => {
  assert.equal(
    financialMoney('INR', '9999999999999999.99'),
    'INR 9,999,999,999,999,999.99',
  );
  assert.equal(
    customerPurchases([{ currency: 'INR', amount: '0.00' }]),
    'INR 0.00',
  );
  assert.match(
    customerPurchases([
      {
        currency: 'USD',
        amount: null,
        limitation: 'Financial history incomplete',
      },
    ]),
    /unavailable \(Financial history incomplete\)/,
  );
  assert.equal(customerPurchases([]), 'No orders');
});
