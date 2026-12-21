import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { JSDOM } from 'jsdom';

test('profile loads real API data, saves details and addresses, shows orders and logs out', async () => {
  const dom = new JSDOM('<div id="root"></div>', {
    url: 'http://localhost/profile',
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
  const originalFetch = globalThis.fetch;
  const user = {
    id: 'profile-user',
    customerCode: 'essra-01',
    registrationSource: 'Admin',
    customerType: 'Offline',
    status: 'Active',
    createdAt: '2026-01-01T00:00:00Z',
    name: 'API Customer',
    username: 'api-customer',
    email: 'profile@example.invalid',
    phone: '+4915112345678',
    avatar: null,
  };
  let addresses = [];
  const writes = [];
  globalThis.fetch = async (url, options = {}) => {
    const path = new URL(url, 'http://localhost').pathname;
    let data;
    if (path.endsWith('/auth/me')) data = { user, csrfToken: 'account-csrf' };
    else if (path.endsWith('/account/summary')) data = { customerId:user.id,totalOrders:3,onlineOrders:2,offlineOrders:1,unverifiedOrders:0,cancelledOrders:1,lastPurchaseAt:'2026-12-01T10:00:00Z',purchaseTotals:[{currency:'INR',amount:'250.00'}],refundedAmounts:[{currency:'INR',amount:'50.00'}] };
    else if (path.endsWith('/account/orders/api-order'))
      data = {
        id: 'api-order',
        number: 'API-100',
        status: 'Delivered',
        currency: 'EUR',
        total: '12.50',
        subtotal: '10.00',
        shipping: '2.00',
        tax: '0.50',
        discount: '0.00',
        paymentStatus: 'Paid',
        paymentMethod: 'Card',
        shippingAddress: {
          recipient: 'API Customer',
          line1: '20 Delivery Road',
          city: 'Berlin',
          region: 'Berlin',
          postalCode: '10115',
          country: 'Germany',
        },
        trackingNumber: 'TRACK-TEST',
        createdAt: '2026-12-01T10:00:00Z',
        items: [
          {
            id: 'line-1',
            name: 'API order item',
            quantity: 1,
            unitPrice: '10.00',
            lineTotal: '10.00',
          },
        ],
      };
    else if (path.endsWith('/account/orders'))
      data = {
        items: [
          {
            id: 'api-order',
            number: 'API-100',
            status: 'Delivered',
            currency: 'EUR',
            total: '12.50',
            items: [{ name: 'API order item', quantity: 1 }],
            createdAt: '2026-12-01T10:00:00Z',
          },
        ],
        total: 1,
        page: 1,
        pageSize: 10,
      };
    else if (path.endsWith('/account/addresses') && options.method === 'POST') {
      const body = JSON.parse(options.body);
      writes.push(options);
      addresses = [{ ...body, id: 'api-address', isDefault: true }];
      data = { id: 'api-address' };
    } else if (
      path.endsWith('/account/addresses/api-address') &&
      options.method === 'DELETE'
    ) {
      writes.push(options);
      addresses = [];
      return { ok: true, status: 204 };
    } else if (path.endsWith('/account') && options.method === 'PATCH') {
      writes.push(options);
      Object.assign(user, JSON.parse(options.body));
      data = { saved: true };
    } else if (path.endsWith('/account'))
      data = { user: { ...user }, addresses: [...addresses] };
    else throw Error('Unexpected request ' + path);
    return { ok: true, status: 200, json: async () => ({ data }) };
  };
  const server = await createServer({
    server: { middlewareMode: true, hmr: false, ws: false },
    appType: 'custom',
  });
  const { createElement: h, act } = await import('react');
  const { createRoot } = await import('react-dom/client');
  const { MemoryRouter, Routes, Route } = await import('react-router-dom');
  const { AuthContext } = await server.ssrLoadModule(
    '/src/hooks/AuthContext.js',
  );
  const { default: ProfilePage } = await server.ssrLoadModule(
    '/src/pages/Profile/ProfilePage.jsx',
  );
  let loggedOut = false;
  const auth = {
    user,
    checking: false,
    busy: false,
    refreshUser: async () => {},
    logout: async () => {
      loggedOut = true;
    },
  };
  const root = createRoot(document.getElementById('root'));
  const click = async (text) => {
    const button = [...document.querySelectorAll('button')].find(
      (button) => button.textContent.trim() === text,
    );
    assert.ok(button, text);
    await act(async () => button.click());
  };
  const fill = async (form, values) => {
    for (const [name, value] of Object.entries(values)) {
      const input = form.querySelector(`[name="${name}"]`);
      assert.ok(input, name);
      await act(async () => {
        Object.getOwnPropertyDescriptor(
          dom.window.HTMLInputElement.prototype,
          'value',
        ).set.call(input, value);
        input.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
      });
    }
  };
  try {
    await act(async () =>
      root.render(
        h(
          MemoryRouter,
          { initialEntries: ['/profile'] },
          h(
            AuthContext.Provider,
            { value: auth },
            h(
              Routes,
              null,
              h(Route, { path: '/profile', element: h(ProfilePage) }),
              h(Route, {
                path: '/login',
                element: h('p', null, 'Signed out page'),
              }),
            ),
          ),
        ),
      ),
    );
    assert.equal(
      document.querySelector('input[type="email"]').value,
      user.email,
    );
    assert.equal(document.querySelector('input[type="email"]').readOnly, true);
    assert.doesNotMatch(document.querySelector('form[aria-label="Account details"]').textContent, /Username/);
    const details = document.querySelector(
      'form[aria-label="Account details"]',
    );
    await fill(details, { name: 'Updated API Customer' });
    await act(async () =>
      details.dispatchEvent(
        new dom.window.Event('submit', { bubbles: true, cancelable: true }),
      ),
    );
    assert.equal(user.name, 'Updated API Customer');
    assert.match(
      document.querySelector('[role="status"]').textContent,
      /saved/,
    );
    assert.ok(document.querySelector('[aria-label="Customer information"]').textContent.includes('essra-01'));
    await click('Purchase summary');
    assert.match(document.body.textContent, /\u20b9250.00/);
    assert.match(document.body.textContent, /\u20b950.00/);
    for(const title of ['Total order count','Online orders','Offline orders','Last purchase','Cancelled orders','Refunded amount']) assert.ok(document.body.textContent.includes(title));
    assert.doesNotMatch(document.body.textContent,/Internal Notes|Notes Updated By/);
    await click('Addresses');
    assert.match(document.body.textContent, /no saved addresses/);
    await click('Add address');
    const form = document.querySelector('form[aria-label="Add address"]');
    await fill(form, {
      label: 'Home',
      recipient: 'Updated API Customer',
      phone: '+4915112345678',
      line1: '10 Test Lane',
      city: 'Berlin',
      region: 'Berlin',
      postalCode: '10115',
      country: 'Germany',
    });
    assert.equal(form.checkValidity(), true);
    await act(async () =>
      form.dispatchEvent(
        new dom.window.Event('submit', { bubbles: true, cancelable: true }),
      ),
    );
    assert.match(document.querySelector('address').textContent, /10 Test Lane/);
    assert.ok(
      writes.every(
        (request) =>
          request.headers['X-CSRF-Token'] === 'account-csrf' &&
          request.credentials === 'include',
      ),
    );
    await act(async () =>
      document.querySelector('[aria-label="Remove Home address"]').click(),
    );
    await click('Yes, remove');
    assert.equal(addresses.length, 0);
    await click('My orders');
    assert.match(document.body.textContent, /API-100/);
    assert.match(document.body.textContent, /API order item/);
    await act(async () =>
      document.querySelector('[aria-label="View order API-100"]').click(),
    );
    assert.match(
      document.querySelector('[aria-label="Ordered items"]').textContent,
      /API order item/,
    );
    assert.match(
      document.querySelector('address').textContent,
      /20 Delivery Road/,
    );
    assert.match(document.body.textContent, /TRACK-TEST/);
    assert.match(document.body.textContent, /Paid/);
    await click('Back to orders');
    await click('Log out');
    assert.equal(loggedOut, true);
    assert.match(document.body.textContent, /Signed out page/);
  } finally {
    await act(async () => root.unmount());
    await server.close();
    globalThis.fetch = originalFetch;
    dom.window.close();
  }
});
