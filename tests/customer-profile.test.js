import { test } from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

test('customer profile reuses scoped orders, notes and editing without duplicate requests', async () => {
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
  dom.window.HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  dom.window.HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
  dom.window.confirm = () => true;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const server = await createServer({
    server: { middlewareMode: true, hmr: false, ws: false },
    appType: 'custom',
  });
  const { createElement: h, act, StrictMode } = await import('react');
  const { createRoot } = await import('react-dom/client');
  const { default: Profile } = await server.ssrLoadModule(
    '/src/pages/admin/CustomerProfile.jsx',
  );
  const { adminClient } = await server.ssrLoadModule(
    '/src/lib/http/adminClient.js',
  );
  const original = { ...adminClient },
    calls = { detail: 0, summary: 0, pages: [], orders: [], notes: [] };
  const id = '11111111-1111-4111-8111-111111111111';
  let customer = {
    id,
    customerCode: 'essra-01',
    name: 'Offline Customer',
    phone: '+919876543210',
    email: null,
    alternatePhone: '',
    customerType: 'Offline',
    registrationSource: 'Admin',
    status: 'Active',
    revision: 2,
    notes: 'Private note',
    notesUpdatedBy: 'First admin',
    notesUpdatedAt: '2026-01-02T00:00:00Z',
    createdBy: 'First admin',
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: null,
    addresses: ['Billing', 'Billing', 'Shipping', 'Shipping', null].map(
      (addressType, index) => ({
        id: `address-${index}`,
        addressType,
        recipient: `Contact ${index}`,
        phone: '+919876543210',
        line1: `Street ${index}`,
        line2: 'Area',
        landmark: 'Temple',
        city: 'City',
        region: 'State',
        postalCode: '627001',
        country: 'IN',
        isDefault: index === 0 || index === 2,
      }),
    ),
  };
  let failSummary = false,
    badCustomer = false,
    empty = false,
    edited = 0,
    back = 0;
  adminClient.get = async (resource, options) => {
    assert.equal(resource, 'customers');
    assert.equal(options.id, id);
    calls.detail++;
    return badCustomer ? { ...customer, id: 'wrong' } : customer;
  };
  adminClient.customerSummary = async (customerId) => {
    assert.equal(customerId, id);
    calls.summary++;
    if (failSummary) throw Error('Summary unavailable');
    return {
      customerId: id,
      totalOrders: 21,
      cancelledOrders: 1,
      lastPurchaseAt: '2026-01-02T00:00:00Z',
      onlineOrders: 8,
      offlineOrders: 5,
      unverifiedOrders: 8,
      refundedAmounts: [
        { currency: 'INR', amount: '20.00' },
        { currency: 'EUR', amount: '10.00' },
        {
          currency: 'USD',
          amount: null,
          limitation: 'Financial history incomplete',
        },
      ],
      purchaseTotals: [
        { currency: 'INR', amount: '100.10', grossPaidAmount: '120.10' },
        { currency: 'EUR', amount: '20.20', grossPaidAmount: '30.20' },
        {
          currency: 'USD',
          amount: null,
          limitation: 'Refund amount unavailable',
        },
      ],
      limitations: ['Paid purchases only; unavailable refund ledger.'],
    };
  };
  adminClient.customerOrders = async (customerId, query) => {
    assert.equal(customerId, id);
    calls.pages.push(query.page);
    return {
      customerId: id,
      total: empty ? 0 : 21,
      items: empty
        ? []
        : [
            {
              id: 'order-1',
              number: `ORD-${query.page}`,
              total: '100.10',
              currency: 'INR',
              createdAt: '2026-01-02T00:00:00Z',
              status: 'shipped',
              paymentStatus: 'paid',
              channel: 'Online',
              channelLabel: 'Online / Website',
              trackingNumber: 'TRACK-123',
              items: [{ name: 'Snapshot Samba', quantity: 2 }],
            },
          ],
    };
  };
  adminClient.customerOrder = async (customerId, orderId) => {
    calls.orders.push([customerId, orderId]);
    return {
      id: orderId,
      number: 'ORD-1',
      invoiceNumber: 'INV-ORD-1',
      customer: customer.name,
      email: null,
      currency: 'INR',
      total: 100.1,
      subtotal: 100.1,
      status: 'shipped',
      paymentStatus: 'paid',
      createdAt: '2026-01-02T00:00:00Z',
      items: [
        {
          name: 'Snapshot Samba',
          quantity: 2,
          unitPrice: 50.05,
          lineTotal: 100.1,
        },
      ],
    };
  };
  adminClient.saveCustomerNotes = async (...args) => {
    calls.notes.push(args);
    customer = {
      ...customer,
      notes: args[1],
      revision: 3,
      notesUpdatedBy: 'Second admin',
      notesUpdatedAt: '2026-01-03T00:00:00Z',
    };
    return { id };
  };
  const root = createRoot(document.getElementById('root'));
  const props = {
    customerId: id,
    onEdit: (value) => {
      assert.equal(value.id, id);
      edited++;
    },
    onBack: () => back++,
  };
  const render = (extra = {}) =>
    act(async () =>
      root.render(h(StrictMode, null, h(Profile, { ...props, ...extra }))),
    );
  const click = (node) => act(async () => node.click());
  const button = (text) =>
    [...document.querySelectorAll('button')].find(
      (node) => node.textContent === text,
    );
  const settle = () =>
    act(async () => new Promise((resolve) => setTimeout(resolve, 60)));
  try {
    await render();
    await settle();
    const sectionNav = document.querySelector('[aria-label="Customer profile sections"]');
    assert.equal(sectionNav.querySelectorAll('button').length,5);
    for (const control of sectionNav.querySelectorAll('button')) {
      const target=document.getElementById(control.getAttribute('aria-controls'));
      assert.ok(target,control.textContent);
      await click(control);
      assert.equal(document.activeElement,target);
    }
    assert.ok(document.body.textContent.includes('essra-01'));
    for (const field of ['Customer Name','Mobile Number','Email Address','Registration Source','Registration Date','Customer Status','Total Order Count','Total Spend','Online Orders','Offline Orders','Last Purchase Date','Cancelled Orders','Refunded Amount','Notes Updated By','Notes Updated Date']) assert.ok([...document.querySelectorAll('dt')].some(node=>node.textContent===field),field);
    for (const column of ['Order ID','Order Date','Order Channel','Purchased Products','Order Amount','Payment Status','Order Status','Invoice','Tracking Details']) assert.ok([...document.querySelectorAll('th')].some(node=>node.textContent===column),column);
    assert.equal(calls.detail, 1);
    assert.equal(calls.summary, 1);
    assert.deepEqual(calls.pages, [1]);
    for (const name of [
      'Customer Information',
      'Saved Addresses',
      'Purchase Summary',
      'Order History',
      'Internal Notes',
      'Unclassified Addresses',
      'Default Billing address',
      'Default Shipping address',
      'Not provided',
      'TRACK-123',
      'Snapshot Samba',
      'INR 100.10',
      'EUR 20.20',
      'USD: unavailable',
    ])
      assert.ok(
        document.body.textContent.replace(/\s/g, ' ').includes(name),
        name,
      );
    for (const [label, value] of [
      ['Online Orders', '8'],
      ['Offline Orders', '5'],
      ['Unverified Orders', '8'],
    ]) {
      const dt = [...document.querySelectorAll('dt')].find(
        (node) => node.textContent === label,
      );
      assert.ok(dt, label);
      assert.equal(dt.nextElementSibling.textContent, value);
    }
    assert.match(
      document.querySelector('table').textContent,
      /Online \/ Website/,
    );
    assert.match(
      [...document.querySelectorAll('dt')].find(
        (node) => node.textContent === 'Total Spend',
      ).nextElementSibling.textContent,
      /INR 100.10/,
    );
    assert.match(
      [...document.querySelectorAll('dt')].find(
        (node) => node.textContent === 'Refunded Amount',
      ).nextElementSibling.textContent,
      /INR 20.00/,
    );
    assert.equal(document.querySelectorAll('address').length, 5);
    await click(button('Next'));
    await settle();
    assert.deepEqual(calls.pages, [1, 2]);
    assert.equal(calls.summary, 1);
    assert.equal(calls.detail, 1);
    await click(document.querySelector('[aria-label="Invoice ORD-2"]'));
    await settle();
    assert.deepEqual(calls.orders, [[id, 'order-1']]);
    assert.ok(button('Download invoice (PDF)'));
    assert.ok(button('Print invoice'));
    assert.ok(
      document.querySelector('dialog').textContent.includes('Snapshot Samba'),
    );
    await click(
      document.querySelector('dialog [aria-label="Close dialog"]') ||
        document.querySelector('dialog button[aria-label]'),
    );
    const textarea = document.querySelector('textarea');
    await act(async () => {
      Object.getOwnPropertyDescriptor(
        dom.window.HTMLTextAreaElement.prototype,
        'value',
      ).set.call(textarea, 'Updated private note');
      textarea.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
    });
    await act(async () => {
      button('Save Notes').click();
      button('Save Notes').click();
    });
    await settle();
    assert.deepEqual(calls.notes, [[id, 'Updated private note', 2]]);
    assert.equal(
      document.querySelector('textarea').value,
      'Updated private note',
    );
    assert.ok(document.body.textContent.includes('Second admin'));
    assert.equal(calls.summary, 1);
    assert.deepEqual(calls.pages, [1, 2]);
    await click(button('Edit Customer'));
    await click(button('Manage addresses'));
    await click(button('Back to Customers'));
    assert.equal(edited, 2);
    assert.equal(back, 1);
    empty = true;
    failSummary = true;
    await render({ key: 'retry' });
    await settle();
    assert.ok(
      document.body.textContent.includes('This customer has no orders.'),
    );
    assert.ok(document.body.textContent.includes('Summary unavailable'));
    failSummary = false;
    await click(button('Try again'));
    await settle();
    assert.ok(!document.body.textContent.includes('Summary unavailable'));
    badCustomer = true;
    await render({ key: 'bad-id' });
    await settle();
    assert.ok(
      document.body.textContent.includes(
        'Customer information could not be loaded.',
      ),
    );
    assert.equal(document.querySelector('textarea'), null);
  } finally {
    await act(async () => root.unmount());
    Object.assign(adminClient, original);
    await server.close();
    dom.window.close();
    globalThis.IS_REACT_ACT_ENVIRONMENT = false;
  }
});
