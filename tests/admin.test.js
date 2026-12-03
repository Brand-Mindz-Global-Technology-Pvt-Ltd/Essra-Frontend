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
  const account = {
    id: 'test-admin',
    name: 'API Administrator',
    email: 'api-admin@example.invalid',
  };
  globalThis.fetch = async (url, options = {}) => {
    const parsed = new URL(url, 'http://localhost');
    requests.push({ url: parsed, options });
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
    if (resource === 'dashboard')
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
          },
        ],
        total: 21,
        fields: [
          { name: 'name', label: 'Product name', type: 'text', required: true },
        ],
        capabilities: { update: true },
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
    server: { middlewareMode: true, hmr: false },
    appType: 'custom',
  });
  const { createElement: h, act } = await import('react');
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
          MemoryRouter,
          null,
          h(
            AuthProvider,
            { api: { me: async () => ({ user: account, csrfToken: 'test' }) } },
            h(AdminDashboard),
          ),
        ),
      ),
    );
    assert.match(
      document.querySelector('.bm-dashboard').textContent,
      /Store overview/,
    );
    assert.match(document.querySelector('.bm-stats-grid').textContent, /1,234/);
    assert.equal(document.querySelector('.site-header'), null);
    assert.match(
      document.querySelector('.bm-admin-profile').textContent,
      /API Administrator/,
    );
    await click('.bm-nav-link', 'Products');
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
    assert.ok(
      requests.some(
        (request) =>
          request.options.method === 'PATCH' &&
          request.options.headers['X-CSRF-Token'] === 'live-csrf',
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
      /not available/,
    );
    assert.equal(document.querySelector('.bm-table'), null);
    ordersUnavailable = false;
    await click('[role="alert"] button', 'Try again');
    assert.match(
      document.querySelector('.bm-table').textContent,
      /No records found/,
    );
    for (const page of [
      'Customers',
      'Category',
      'Inventory',
      'Profile',
      'Settings',
    ]) {
      await click('.bm-nav-link', page);
      assert.equal(
        document.querySelector('.bm-topbar-title').textContent,
        page,
      );
      if (page === 'Profile' || page === 'Settings')
        assert.equal(
          document.querySelector('.bm-form-grid input').value,
          'From the API',
        );
    }
    await click('.bm-nav-link', 'CMS');
    for (const page of ['Banners', 'Pages', 'Testimonials']) {
      await click('.bm-subnav-link', page);
      assert.equal(
        document.querySelector('.bm-topbar-title').textContent,
        page,
      );
    }
    assert.doesNotMatch(
      document.querySelector('.bm-app').textContent,
      /Wireless Headphones|Brand Mindz|ORD-5001/,
    );
  } finally {
    await act(async () => root.unmount());
    await server.close();
    globalThis.fetch = originalFetch;
    dom.window.close();
  }
});
