import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { JSDOM } from 'jsdom';

test('admin uses API data, query pagination, real mutations and unavailable states', async () => {
  const dom = new JSDOM('<div id="root"></div>', {
    url: 'http://localhost/admin/dashboard',
  });
  for (const key of [
    'window',
    'document',
    'navigator',
    'HTMLElement',
    'HTMLInputElement',
    'FormData',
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
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const originalFetch = globalThis.fetch;
  const requests = [];
  let productName = 'Live API Product';
  let ordersUnavailable = true;
  let hasOrders = false;
  const account = {
    id: 'test-admin',
    name: 'API Administrator',
    email: 'api-admin@example.invalid',
  };
  globalThis.fetch = async (url, options = {}) => {
    const parsed = new URL(url, 'http://localhost');
    requests.push({ url: parsed, options });
    if (parsed.pathname.endsWith('/admin/auth/email/request'))
      return {
        ok: true,
        status: 202,
        json: async () => ({
          data: {
            challengeId: '11111111-1111-4111-8111-111111111111',
            email: 'admin@example.com',
            expiresAt: new Date(Date.now() + 600000).toISOString(),
            resendAfterSeconds: 60,
          },
        }),
      };
    if (parsed.pathname.endsWith('/admin/auth/email/verify'))
      return {
        ok: true,
        status: 200,
        json: async () => ({
          data: { admin: account, csrfToken: 'email-admin-csrf' },
        }),
      };
    if (parsed.pathname.endsWith('/admin/auth/config'))
      return {
        ok: true,
        status: 200,
        json: async () => ({ data: { googleClientId: null } }),
      };
    if (parsed.pathname.endsWith('/admin/auth/logout'))
      return { ok: true, status: 204 };
    if (parsed.pathname.endsWith('/admin/auth/me'))
      return {
        ok: true,
        status: 200,
        json: async () => ({
          data: { admin: account, csrfToken: 'admin-csrf' },
        }),
      };
    if (parsed.pathname.endsWith('/auth/me'))
      return {
        ok: true,
        status: 200,
        json: async () => ({ data: { user: account, csrfToken: 'live-csrf' } }),
      };
    const resource = parsed.pathname.split('/')[4];
    if (resource === 'orders' && ordersUnavailable)
      return {
        ok: false,
        status: 404,
        json: async () => ({ error: { message: 'Not found' } }),
      };
    let data;
    if (resource === 'orders' && hasOrders) {
      const order = {
        id: 'order-123',
        number: 'ESSRA-123',
        channel: 'Online',
        channelLabel: 'Online / Website',
        invoiceNumber: 'INV-ESSRA-123',
        customer: 'Order Customer',
        email: 'customer@example.invalid',
        total: 398,
        currency: 'INR',
        createdAt: '2026-12-09T00:00:00Z',
        status: 'pending',
        paymentMethod: 'cash_on_delivery',
        paymentStatus: 'unpaid',
        shippingAddress: {
          recipient: 'Order Customer',
          line1: 'Example street',
        },
        items: [
          {
            id: 'line-1',
            name: 'Samba Rava',
            quantity: 2,
            unitPrice: 199,
            lineTotal: 398,
          },
        ],
      };
      data = parsed.pathname.endsWith('/order-123')
        ? order
        : { items: [order], total: 1, statuses: ['pending'] };
    } else if (resource === 'dashboard')
      data = {
        currency: 'EUR',
        stats: {
          revenue: { value: 1234 },
          orders: { value: 5 },
          customers: { value: 7 },
          products: { value: 21 },
        },
        sales: [{ label: 'Today', revenue: 1234 }],
        recentOrders: [],
      };
    else if (resource === 'products') {
      if (options.method === 'PATCH')
        productName = JSON.parse(options.body).name;
      data = {
        items: [
          {
            id: parsed.searchParams.get('page') === '2' ? 'api-2' : 'api-1',
            name: productName,
            price: 12,
            bestSeller: true,
          },
        ],
        total: 21,
        fields: [
          { name: 'name', label: 'Product name', type: 'text', required: true },
          { name: 'bestSeller', label: 'Best Sellers', type: 'checkbox' },
          {
            name: 'customerFavorite',
            label: 'Customer Favorites',
            type: 'checkbox',
          },
          { name: 'newArrival', label: 'New Arrivals', type: 'checkbox' },
          { name: 'gallery', label: 'Product gallery', type: 'gallery' },
          {
            name: 'preparationLabel',
            label: 'Preparation card heading',
            type: 'text',
            section: 'badges',
          },
          {
            name: 'preparationMinutes',
            label: 'Approximate preparation time (minutes)',
            type: 'number',
            section: 'badges',
          },
          {
            name: 'recipeLabel',
            label: 'Recipe card text',
            type: 'text',
            section: 'badges',
          },
        ],
        editorSections: [
          {
            id: 'badges',
            label: 'Product details: preparation & recipe badges',
            description: 'Shown below the purchase buttons.',
          },
        ],
        capabilities: { update: true },
      };
      if (options.method === 'GET' && parsed.pathname.split('/')[5])
        data = {
          id: parsed.pathname.split('/')[5],
          name: productName,
          bestSeller: true,
          preparationLabel: 'Preparation Time',
          preparationMinutes: 10,
          recipeLabel: 'One Pot Recipe',
          gallery: [
            'https://example.com/front.webp',
            'https://example.com/back.webp',
          ],
        };
    } else if (resource === 'profile' || resource === 'settings')
      data = {
        values: { name: 'From the API' },
        fields: [{ name: 'name', label: 'Full name' }],
        canUpdate: false,
      };
    else data = { items: [], total: 0 };
    return { ok: true, status: 200, json: async () => ({ data }) };
  };
  const server = await createServer({
    server: { middlewareMode: true, hmr: false, ws: false },
    appType: 'custom',
  });
  const { createElement: h, act, StrictMode } = await import('react');
  const { createRoot } = await import('react-dom/client');
  const { MemoryRouter } = await import('react-router-dom');
  const { default: AuthProvider } = await server.ssrLoadModule(
    '/src/components/common/AuthProvider.jsx',
  );
  const { default: AdminDashboard } = await server.ssrLoadModule(
    '/src/pages/admin/AdminDashboard.jsx',
  );
  const root = createRoot(document.getElementById('root'));
  const click = async (selector, text) => {
    const button = [...document.querySelectorAll(selector)].find(
      (b) => b.textContent.trim() === text,
    );
    assert.ok(button, text);
    await act(async () => button.click());
  };
  try {
    await act(async () =>
      root.render(
        h(
          StrictMode,
          null,
          h(
            MemoryRouter,
            null,
            h(
              AuthProvider,
              {
                api: { me: async () => ({ user: account, csrfToken: 'test' }) },
              },
              h(AdminDashboard),
            ),
          ),
        ),
      ),
    );
    assert.match(
      document.querySelector('.bm-dashboard').textContent,
      /Store overview/,
    );
    assert.match(document.querySelector('.bm-stats-grid').textContent, /1,234/);
    assert.equal(
      requests.filter((request) =>
        request.url.pathname.endsWith('/admin/auth/me'),
      ).length,
      1,
    );
    assert.equal(
      requests.filter((request) =>
        request.url.pathname.endsWith('/admin/dashboard'),
      ).length,
      1,
    );
    assert.equal(document.querySelector('.site-header'), null);
    assert.match(
      document.querySelector('.bm-admin-profile').textContent,
      /API Administrator/,
    );
    await click('.bm-nav-link', 'Products');
    assert.equal(
      requests.filter((request) =>
        request.url.pathname.endsWith('/admin/products'),
      ).length,
      1,
    );
    assert.match(
      document.querySelector('.bm-table').textContent,
      /Live API Product/,
    );
    assert.equal(document.querySelector('.bm-primary-button').disabled, true);
    await act(async () =>
      document.querySelector('[aria-label="Edit Live API Product"]').click(),
    );
    const input = document.querySelector('dialog input[name="name"]');
    assert.ok(input);
    assert.match(
      document.querySelector('dialog').textContent,
      /Product details: preparation & recipe badges/,
    );
    assert.match(
      document.querySelector('[aria-label="Product details badge preview"]')
        .textContent,
      /Approx. 10 mins/,
    );
    assert.match(
      document.querySelector('[aria-label="Product details badge preview"]')
        .textContent,
      /One Pot Recipe/,
    );
    await act(async () => {
      const minutes = document.querySelector(
        'input[name="preparationMinutes"]',
      );
      Object.getOwnPropertyDescriptor(
        dom.window.HTMLInputElement.prototype,
        'value',
      ).set.call(minutes, '12');
      minutes.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
    });
    assert.match(
      document.querySelector('[aria-label="Product details badge preview"]')
        .textContent,
      /Approx. 12 mins/,
    );
    assert.equal(
      document.querySelector('input[name="bestSeller"]').checked,
      true,
    );
    assert.equal(
      document.querySelector('input[name="newArrival"]').checked,
      false,
    );
    await act(async () =>
      document.querySelector('input[name="customerFavorite"]').click(),
    );
    await act(async () => {
      input.value = 'Saved by API';
      document
        .querySelector('dialog form')
        .dispatchEvent(
          new dom.window.Event('submit', { bubbles: true, cancelable: true }),
        );
    });
    assert.match(
      document.querySelector('.bm-table').textContent,
      /Saved by API/,
    );
    const savedProduct = JSON.parse(
      requests.find((request) => request.options.method === 'PATCH').options
        .body,
    );
    assert.equal(savedProduct.bestSeller, true);
    assert.equal(savedProduct.customerFavorite, true);
    assert.equal(savedProduct.newArrival, false);
    assert.equal(savedProduct.preparationMinutes, 12);
    assert.equal(savedProduct.recipeLabel, 'One Pot Recipe');
    assert.deepEqual(savedProduct.gallery, [
      'https://example.com/front.webp',
      'https://example.com/back.webp',
    ]);
    assert.ok(
      requests.some(
        (request) =>
          request.options.method === 'PATCH' &&
          request.options.headers['X-CSRF-Token'] === 'admin-csrf',
      ),
    );
    await click('.bm-table-footer button', 'Next');
    assert.ok(
      requests.some((request) => request.url.searchParams.get('page') === '2'),
    );
    const search = document.querySelector('[aria-label="Search products"]');
    await act(async () => {
      Object.getOwnPropertyDescriptor(
        dom.window.HTMLInputElement.prototype,
        'value',
      ).set.call(search, 'millet');
      search.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
    });
    await act(async () => new Promise((resolve) => setTimeout(resolve, 350)));
    assert.ok(
      requests.some(
        (request) =>
          request.url.searchParams.get('search') === 'millet' &&
          request.url.searchParams.get('page') === '1',
      ),
    );
    await click('.bm-nav-link', 'Orders');
    assert.match(
      document.querySelector('[role="alert"]').textContent,
      /not found/i,
    );
    assert.equal(document.querySelector('.bm-table'), null);
    ordersUnavailable = false;
    await click('[role="alert"] button', 'Try again');
    assert.match(
      document.querySelector('.bm-table').textContent,
      /No records found/,
    );
    hasOrders = true;
    await click('.bm-nav-link', 'Dashboard');
    await click('.bm-nav-link', 'Orders');
    assert.match(
      document.querySelector('.bm-table').textContent,
      /Online \/ Website/,
    );
    await act(async () => {
      const select = document.querySelector(
        '[aria-label="Filter by order channel"]',
      );
      select.value = 'Offline';
      select.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    });
    assert.ok(
      requests.some(
        (request) =>
          request.url.searchParams.get('channel') === 'Offline' &&
          request.url.searchParams.get('page') === '1',
      ),
    );
    const oldCreateUrl = URL.createObjectURL,
      oldRevokeUrl = URL.revokeObjectURL;
    const oldAnchorClick = dom.window.HTMLAnchorElement.prototype.click;
    let exported;
    try {
      URL.createObjectURL = (blob) => {
        exported = blob;
        return 'blob:channel-export';
      };
      URL.revokeObjectURL = () => {};
      dom.window.HTMLAnchorElement.prototype.click = function () {};
      await click('.bm-heading-actions button', 'Export page');
      const csv = await exported.text();
      assert.match(csv, /Order Channel/);
      assert.match(csv, /Online \/ Website/);
      assert.match(csv, /ESSRA-123/);
    } finally {
      URL.createObjectURL = oldCreateUrl;
      URL.revokeObjectURL = oldRevokeUrl;
      dom.window.HTMLAnchorElement.prototype.click = oldAnchorClick;
    }
    assert.equal(document.querySelector('[aria-label^="Edit order"]'), null);
    await click('[aria-label="View order ESSRA-123"]', 'View');
    assert.match(
      document.querySelector('dialog').textContent,
      /Cash on delivery/,
    );
    assert.match(
      document.querySelector('dialog').textContent,
      /Example street/,
    );
    assert.match(document.querySelector('dialog').textContent, /INV-ESSRA-123/);
    assert.match(
      document.querySelector('dialog').textContent,
      /Order Channel: Online \/ Website/,
    );
    assert.match(
      document.querySelector('dialog').textContent,
      /Price breakdown/,
    );
    assert.match(
      document.querySelector('dialog').textContent,
      /Order status: Pending/,
    );
    assert.match(
      document.querySelector('dialog').textContent,
      /Download invoice \(PDF\)/,
    );
    assert.ok(
      requests.some((request) =>
        request.url.pathname.endsWith('/orders/order-123'),
      ),
    );
    await act(async () =>
      document.querySelector('[aria-label="Close dialog"]').click(),
    );
    for (const page of ['Customers', 'Category', 'Settings']) {
      await click('.bm-nav-link', page);
      assert.equal(
        document.querySelector('.bm-topbar-title').textContent,
        page,
      );
      if (page === 'Settings')
        assert.equal(
          document.querySelector('.bm-form-grid input').value,
          'From the API',
        );
    }
    assert.ok(
      ![...document.querySelectorAll('.bm-nav-link')].some((node) =>
        ['Inventory', 'CMS', 'Profile'].includes(node.textContent.trim()),
      ),
    );
    assert.doesNotMatch(
      document.querySelector('.bm-app').textContent,
      /Wireless Headphones|Brand Mindz|ORD-5001/,
    );
    await click('.bm-signout', 'Sign Out');
    assert.equal(document.querySelector('.bm-app'), null);
    const googleButton = [...document.querySelectorAll('button')].find((node) =>
      node.textContent.includes('Continue with Google'),
    );
    assert.ok(googleButton?.disabled);
    assert.match(document.body.textContent, /once setup is complete/);
    assert.equal(document.querySelector('input[type="password"]'), null);
    const setInput = async (selector, value) => {
      const input = document.querySelector(selector);
      await act(async () => {
        Object.getOwnPropertyDescriptor(
          dom.window.HTMLInputElement.prototype,
          'value',
        ).set.call(input, value);
        input.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
      });
    };
    await setInput('#admin-email', 'admin@example.com');
    await act(async () =>
      document
        .querySelector('form')
        .dispatchEvent(
          new dom.window.Event('submit', { bubbles: true, cancelable: true }),
        ),
    );
    assert.ok(document.querySelector('#admin-otp'));
    await setInput('#admin-otp', '123456');
    await act(async () =>
      document
        .querySelector('form')
        .dispatchEvent(
          new dom.window.Event('submit', { bubbles: true, cancelable: true }),
        ),
    );
    assert.ok(document.querySelector('.bm-dashboard'));
    const verification = requests.find((request) =>
      request.url.pathname.endsWith('/email/verify'),
    );
    assert.equal(JSON.parse(verification.options.body).otp, '123456');
  } finally {
    await act(async () => root.unmount());
    await server.close();
    globalThis.fetch = originalFetch;
    dom.window.close();
  }
});
