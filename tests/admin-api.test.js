import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  createAdminClient,
  AdminClientError,
} from '../src/lib/http/adminClient.js';

test('customer profile adapter scopes history and invoices and protects note writes', async () => {
  const calls = [];
  const api = createAdminClient({
    getCsrfToken: async () => 'notes-csrf',
    fetchImpl: async (url, options) => {
      calls.push({ url: new URL(url), ...options });
      return { ok: true, status: 200, json: async () => ({ data: {} }) };
    },
  });
  await api.customerSummary('customer/id');
  await api.customerOrders('customer/id', { page: 2, pageSize: 20 });
  await api.customerOrder('customer/id', 'order/id');
  await api.saveCustomerNotes('customer/id', 'Private note', 7);
  assert.deepEqual(
    calls.map((call) => call.url.pathname),
    [
      '/api/v1/admin/customers/customer%2Fid/summary',
      '/api/v1/admin/customers/customer%2Fid/orders',
      '/api/v1/admin/customers/customer%2Fid/orders/order%2Fid',
      '/api/v1/admin/customers/customer%2Fid/notes',
    ],
  );
  assert.equal(calls[1].url.searchParams.get('page'), '2');
  assert.ok(calls.every((call) => call.credentials === 'include'));
  assert.equal(calls[3].method, 'PATCH');
  assert.equal(calls[3].headers['X-CSRF-Token'], 'notes-csrf');
  assert.deepEqual(JSON.parse(calls[3].body), {
    notes: 'Private note',
    expectedRevision: 7,
  });
});

test('customer CSV export sends all filters without pagination and requires a valid CSV response', async () => {
  const calls = [];
  const api = createAdminClient({
    fetchImpl: async (url, options) => {
      calls.push({ url, options });
      return {
        ok: true,
        status: 200,
        headers: new Headers({ 'Content-Type': 'text/csv; charset=utf-8' }),
        blob: async () => new Blob(['customer records']),
      };
    },
  });
  await api.exportCustomers({
    search: 'name & id',
    customerType: 'Offline',
    registrationSource: 'Admin',
    status: 'Active',
  });
  const url = new URL(calls[0].url);
  assert.equal(url.pathname, '/api/v1/admin/customers/export');
  assert.equal(url.searchParams.get('search'), 'name & id');
  assert.equal(url.searchParams.has('page'), false);
  assert.equal(calls[0].options.credentials, 'include');
  const bad = createAdminClient({
    fetchImpl: async () => ({
      ok: true,
      status: 200,
      headers: new Headers({ 'Content-Type': 'text/html' }),
    }),
  });
  await assert.rejects(bad.exportCustomers({}), /invalid file/);
  const denied = createAdminClient({
    fetchImpl: async () => ({
      ok: false,
      status: 401,
      json: async () => ({ error: { message: 'Sign in' } }),
    }),
  });
  await assert.rejects(
    denied.exportCustomers({}),
    (error) => error.status === 401,
  );
});

test('admin adapter encodes queries and IDs, includes cookies and CSRF for writes', async () => {
  const calls = [];
  const api = createAdminClient({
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
  assert.equal(
    calls[1].url,
    'https://api.essrafoods.com/api/v1/admin/products/a%2Fb',
  );
  assert.equal(calls[1].method, 'PATCH');
  assert.equal(calls[1].headers['X-CSRF-Token'], 'session-csrf');
  assert.deepEqual(JSON.parse(calls[1].body), { name: 'Updated name' });
  await api.remove('products', 'a/b');
  assert.equal(calls[2].method, 'DELETE');
  await assert.rejects(api.get('../auth'), /Unknown admin resource/);
});

test('missing admin routes and rejected writes never become sample data or fake success', async () => {
  const missing = createAdminClient({
    fetchImpl: async () => ({
      ok: false,
      status: 404,
      json: async () => ({ error: { message: 'Not found' } }),
    }),
  });
  await assert.rejects(
    missing.get('dashboard'),
    (error) =>
      error instanceof AdminClientError &&
      error.status === 404 &&
      /not found/i.test(error.message),
  );
  await assert.rejects(
    missing.save('products', { name: 'x' }),
    (error) => error.status === 401,
  );
  const forbidden = createAdminClient({
    fetchImpl: async () => ({ ok: false, status: 403, json: async () => ({}) }),
  });
  await assert.rejects(
    forbidden.get('customers'),
    (error) => error.status === 403 && /permission/.test(error.message),
  );
  const malformed = createAdminClient({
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
  const proxy = createAdminClient({
    fetchImpl: async () => ({
      ok: false,
      status: 502,
      json: async () => {
        throw Error('HTML');
      },
    }),
  });
  await assert.rejects(proxy.get('orders'), /unavailable/);
  const unavailable = createAdminClient({
    fetchImpl: async () => {
      throw Error('offline');
    },
  });
  await assert.rejects(unavailable.get('orders'), /Unable to reach/);
});

test('offer transport supports list/create/edit and sends selected products with admin CSRF',async()=>{
 const calls=[];
 const api=createAdminClient({getCsrfToken:async()=>'offer-csrf',fetchImpl:async(url,options)=>{calls.push({url:new URL(url),...options});return {ok:true,status:200,json:async()=>({data:{id:'coupon-id'}})};}});
 await api.get('offers',{query:{page:2,status:'Active'}});
 const offer={code:'SAVE10',scope:'Selected',productIds:['a','b'],revision:0};
 await api.save('offers',offer);await api.save('offers',{...offer,revision:1},'coupon-id');
 assert.equal(calls[0].url.pathname,'/api/v1/admin/offers');assert.equal(calls[0].url.searchParams.get('page'),'2');
 assert.equal(calls[1].method,'POST');assert.equal(calls[2].method,'PATCH');assert.equal(calls[2].url.pathname,'/api/v1/admin/offers/coupon-id');
 assert.equal(calls[1].headers['X-CSRF-Token'],'offer-csrf');assert.deepEqual(JSON.parse(calls[1].body).productIds,['a','b']);assert.ok(calls.every(call=>call.credentials==='include'));
});
