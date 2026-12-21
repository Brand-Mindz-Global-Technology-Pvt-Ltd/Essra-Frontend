import { test } from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

test('customer list shows database fields, profile navigation, filters, pagination and complete export', async () => {
  const dom = new JSDOM('<div id="root"></div>', {
    url: 'http://127.0.0.1:5173/admin',
  });
  for (const key of [
    'window',
    'document',
    'navigator',
    'HTMLElement',
    'HTMLInputElement',
  ])
    Object.defineProperty(globalThis, key, {
      configurable: true,
      value: dom.window[key],
    });
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const server = await createServer({
    // SSR fixtures do not use browser dependency pre-bundling. Avoid a scan racing server.close().
    optimizeDeps: { noDiscovery: true, include: [] },
    server: { middlewareMode: true, hmr: false, ws: false },
    appType: 'custom',
  });
  const { createElement: h, act } = await import('react');
  const { createRoot } = await import('react-dom/client');
  const { default: Customers } = await server.ssrLoadModule(
    '/src/pages/admin/Customers.jsx',
  );
  const { adminClient } = await server.ssrLoadModule(
    '/src/lib/http/adminClient.js',
  );
  const originalGet = adminClient.get,
    originalSummary = adminClient.customerSummary,
    originalOrders = adminClient.customerOrders,
    originalExport = adminClient.exportCustomers,
    originalUrl = URL.createObjectURL,
    originalRevoke = URL.revokeObjectURL;
  const calls = [],
    exports = [],
    downloads = [];
  let fail = false,
    empty = false;
  URL.createObjectURL = () => 'blob:customer-test';
  URL.revokeObjectURL = () => {};
  dom.window.HTMLAnchorElement.prototype.click = function () {
    downloads.push(this.download);
  };
  adminClient.customerSummary = async (id) => ({
    customerId: id,
    totalOrders: 0,
    cancelledOrders: 0,
    purchaseTotals: [],
    limitations: [],
  });
  adminClient.customerOrders = async (id) => ({
    customerId: id,
    total: 0,
    items: [],
  });
  adminClient.get = async (resource, { query, id }) => {
    if (id)
      return {
        id,
        name: 'Database Customer',
        revision: 0,
        notes: '',
        addresses: [],
      };
    calls.push({ resource, query });
    if (fail) throw Error('Local customer service unavailable');
    return {
      items: empty
        ? []
        : [
            {
              id: query.page === '2' ? 'second-page-id' : 'customer-id',
              customerCode: query.page === '2' ? 'essra-02' : 'essra-01',
              name: 'Database Customer',
              phone: '+4915112345678',
              email: 'customer@example.invalid',
              customerType: null,
              registrationSource: null,
              totalOrders: 3,
              purchaseTotals: [
                { currency: 'INR', amount: '100.10' },
                { currency: 'EUR', amount: '20.20' },
              ],
              lastOrderAt: '2026-01-07T10:00:00Z',
              createdAt: '2026-01-01T10:00:00Z',
              status: 'Active',
            },
          ],
      total: empty ? 0 : 21,
      capabilities: { view: true, orderHistory: true },
      statuses: ['Active', 'Inactive'],
      customerTypes: ['Online', 'Offline', 'Unverified'],
      registrationSources: ['Website', 'Admin', 'Unverified'],
      limitations: ['Verified refund amounts are unavailable.'],
    };
  };
  adminClient.exportCustomers = async (query) => {
    exports.push(query);
    return new Blob(['all filtered database rows'], { type: 'text/csv' });
  };
  const root = createRoot(document.getElementById('root'));
  const click = async (text) =>
    act(async () =>
      [...document.querySelectorAll('button')]
        .find((button) => button.textContent.includes(text))
        .click(),
    );
  async function waitFor(condition, message) {
    const deadline = Date.now() + 5000;
    while (!condition()) {
      if (Date.now() >= deadline) assert.fail(message);
      await act(async () => new Promise((resolve) => setTimeout(resolve, 20)));
    }
  }
  const select = async (label, value) =>
    act(async () => {
      const node = document.querySelector(`select[aria-label="${label}"]`);
      node.value = value;
      node.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    });
  try {
    await act(async () => root.render(h(Customers)));
    const headings = [...document.querySelectorAll('thead th')].map(
      (node) => node.textContent,
    );
    assert.deepEqual(headings, [
      'Customer ID',
      'Customer Name',
      'Mobile Number',
      'Email Address',
      'Customer Type',
      'Registration Source',
      'Total Orders',
      'Total Purchase Amount',
      'Last Order Date',
      'Registration Date',
      'Customer Status',
      'Action',
    ]);
    assert.match(
      document.querySelector('tbody').textContent,
      /Database Customer/,
    );
    assert.match(document.querySelector('tbody').textContent, /essra-01/);
    assert.doesNotMatch(document.querySelector('tbody').textContent, /customer-id/);
    assert.match(document.querySelector('tbody').textContent, /Unverified/);
    assert.match(document.querySelector('tbody').textContent, /INR/);
    assert.match(document.querySelector('tbody').textContent, /EUR/);
    assert.match(
      document.querySelector('tbody').textContent,
      /2026-01-07 \(UTC\)/,
    );
    for (const button of document.querySelectorAll('[aria-label$="(pending)"]'))
      assert.equal(button.disabled, true);
    assert.equal(document.querySelector('.bm-primary-button').disabled, true);
    await click('Next');
    assert.equal(calls.at(-1).query.page, '2');
    assert.match(document.querySelector('tbody').textContent, /essra-02/);
    await select('Customer type', 'Offline');
    assert.equal(calls.at(-1).query.page, '1');
    await select('Registration source', 'Admin');
    await select('Filter by status', 'Inactive');
    await act(async () => {
      const input = document.querySelector('[aria-label="Search customers"]');
      Object.getOwnPropertyDescriptor(
        dom.window.HTMLInputElement.prototype,
        'value',
      ).set.call(input, 'lookup-id');
      input.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
    });
    await waitFor(
      () => calls.at(-1).query.search === 'lookup-id',
      'Search request did not complete',
    );
    assert.equal(calls.at(-1).query.search, 'lookup-id');
    await click('Export filtered customers');
    assert.deepEqual(exports[0], {
      search: 'lookup-id',
      status: 'Inactive',
      customerType: 'Offline',
      registrationSource: 'Admin',
    });
    assert.equal('page' in exports[0], false);
    assert.deepEqual(downloads, ['essra-customers.csv']);
    await act(async () =>
      document.querySelector('[aria-label="View Database Customer"]').click(),
    );
    await waitFor(
      () => document.body.textContent.includes('Customer Profile'),
      'Customer profile did not finish loading',
    );
    assert.ok(document.body.textContent.includes('Customer Profile'));
    await click('Back to Customers');
    assert.equal(
      document.querySelector('[aria-label="Search customers"]').value,
      'lookup-id',
    );
    await act(async () =>
      document
        .querySelector('[aria-label="Order History Database Customer"]')
        .click(),
    );
    await waitFor(
      () => document.activeElement.id === 'customer-order-history-heading',
      'Order history did not receive focus',
    );
    assert.equal(document.activeElement.id, 'customer-order-history-heading');
    await click('Back to Customers');
    fail = true;
    await select('Customer type', 'Online');
    assert.match(
      document.querySelector('[role="alert"]').textContent,
      /Local customer service unavailable/,
    );
    fail = false;
    empty = true;
    await click('Try again');
    assert.match(
      document.querySelector('tbody').textContent,
      /No records found/,
    );
    assert.equal(
      [...document.querySelectorAll('button')].find((button) =>
        button.textContent.includes('Export filtered'),
      ).disabled,
      true,
    );
  } finally {
    await act(async () => root.unmount());
    adminClient.get = originalGet;
    adminClient.customerSummary = originalSummary;
    adminClient.customerOrders = originalOrders;
    adminClient.exportCustomers = originalExport;
    URL.createObjectURL = originalUrl;
    URL.revokeObjectURL = originalRevoke;
    await server.close();
    dom.window.close();
  }
});
