import { test } from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

async function setup() {
  const dom = new JSDOM('<div id="root"></div>', {
    url: 'http://localhost/admin',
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
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const server = await createServer({
    server: { middlewareMode: true, hmr: false, ws: false },
    appType: 'custom',
  });
  const { createElement: h, act, StrictMode } = await import('react');
  const { createRoot } = await import('react-dom/client');
  const root = createRoot(document.getElementById('root'));
  const { adminClient } = await server.ssrLoadModule(
    '/src/lib/http/adminClient.js',
  );
  const original = { ...adminClient };
  const settle = () =>
    act(async () => new Promise((resolve) => setTimeout(resolve, 60)));
  const until = async (predicate) => {
    for (let n = 0; n < 40 && !predicate(); n++) await settle();
    assert.ok(predicate());
  };
  return {
    dom,
    server,
    h,
    act,
    StrictMode,
    root,
    adminClient,
    settle,
    until,
    close: async () => {
      await act(async () => root.unmount());
      Object.assign(adminClient, original);
      await server.close();
      dom.window.close();
      globalThis.IS_REACT_ACT_ENVIRONMENT = false;
    },
  };
}
const customer = (id) => ({
  id,
  name: 'Current customer',
  phone: '+919876543210',
  phoneCountry: 'IN',
  email: null,
  notes: 'Saved note',
  revision: 1,
  status: 'Active',
  registrationSource: 'Admin',
  customerType: 'Offline',
  addresses: [],
});

test('Strict Mode editor starts one request, ignores stale results and preserves error retry', async () => {
  const env = await setup(),
    { server, h, act, StrictMode, root, adminClient, settle } = env;
  const { default: Editor } = await server.ssrLoadModule(
    '/src/components/admin/CustomerEditor.jsx',
  );
  const requests = [];
  adminClient.get = async (_resource, options) => {
    if (options.id === 'lookup') return { customer: null };
    return new Promise((resolve, reject) =>
      requests.push({ ...options, resolve, reject }),
    );
  };
  const render = (id) =>
    act(async () =>
      root.render(
        h(
          StrictMode,
          null,
          h(Editor, {
            record: { id },
            onClose() {},
            onSaved() {},
            onEditExisting() {},
          }),
        ),
      ),
    );
  try {
    await render('first');
    await settle();
    assert.equal(requests.length, 1);
    assert.ok(document.body.textContent.includes('Loading customer details'));
    await render('second');
    await settle();
    assert.equal(requests.length, 2);
    assert.equal(requests[0].signal.aborted, true);
    await act(async () => requests[1].resolve(customer('second')));
    await settle();
    await act(async () =>
      requests[0].resolve({ ...customer('first'), name: 'Stale customer' }),
    );
    assert.equal(
      document.querySelector('[aria-label="Customer Name"]').value,
      'Current customer',
    );
    await act(async () =>
      root.render(
        h(
          StrictMode,
          null,
          h(Editor, {
            key: 'failure',
            record: { id: 'third' },
            onClose() {},
            onSaved() {},
            onEditExisting() {},
          }),
        ),
      ),
    );
    await settle();
    assert.equal(requests.length, 3);
    await act(async () => requests[2].reject(Error('Local load failed')));
    assert.ok(
      document
        .querySelector('[role="alert"]')
        .textContent.includes('Local load failed'),
    );
    await act(async () =>
      [...document.querySelectorAll('button')]
        .find((node) => node.textContent === 'Try again')
        .click(),
    );
    await settle();
    assert.equal(requests.length, 4);
    await act(async () => requests[3].resolve(customer('third')));
    await settle();
    assert.equal(
      document.querySelector('[aria-label="Customer Name"]').value,
      'Current customer',
    );
  } finally {
    await env.close();
  }
});

test('admin sidebar protects dirty notes once, preserves cancellation and clears guards after save/unmount', async () => {
  const env = await setup(),
    { dom, server, h, act, root, adminClient, until } = env;
  const { AdminWorkspace } = await server.ssrLoadModule(
    '/src/pages/admin/AdminDashboard.jsx',
  );
  const { AdminAuthContext } = await server.ssrLoadModule(
    '/src/hooks/AdminAuthContext.js',
  );
  const { MemoryRouter } = await import('react-router-dom');
  const id = '11111111-1111-4111-8111-111111111111';
  let data = customer(id),
    confirmations = 0,
    discard = false,
    finishSave;
  dom.window.confirm = () => {
    confirmations++;
    return discard;
  };
  adminClient.get = async (resource, options = {}) =>
    resource === 'dashboard'
      ? {}
      : resource === 'customers' && options.id
        ? data
        : {
            items: resource === 'customers' ? [data] : [],
            total: resource === 'customers' ? 1 : 0,
            capabilities: {
              view: true,
              orderHistory: true,
              update: true,
              create: true,
            },
          };
  adminClient.customerSummary = async () => ({
    customerId: id,
    totalOrders: 0,
    cancelledOrders: 0,
    purchaseTotals: [],
    limitations: [],
  });
  adminClient.customerOrders = async () => ({
    customerId: id,
    items: [],
    total: 0,
  });
  adminClient.saveCustomerNotes = async (_id, notes) => {
    await new Promise((resolve) => {
      finishSave = resolve;
    });
    data = { ...data, notes, revision: data.revision + 1 };
  };
  const click = (node) => act(async () => node.click());
  const nav = (text) =>
    [...document.querySelectorAll('aside nav button')].find(
      (node) => node.textContent.trim() === text,
    );
  const button = (text) =>
    [...document.querySelectorAll('button')].find(
      (node) => node.textContent.trim() === text,
    );
  const editNotes = (value) =>
    act(async () => {
      const input = document.querySelector('textarea');
      Object.getOwnPropertyDescriptor(
        dom.window.HTMLTextAreaElement.prototype,
        'value',
      ).set.call(input, value);
      input.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
    });
  const openProfile = async () => {
    await click(nav('Customers'));
    await until(() =>
      document.querySelector('[aria-label="View Current customer"]'),
    );
    await click(document.querySelector('[aria-label="View Current customer"]'));
    await until(() => document.querySelector('textarea'));
  };
  try {
    await act(async () =>
      root.render(
        h(
          MemoryRouter,
          null,
          h(
            AdminAuthContext.Provider,
            {
              value: {
                admin: { name: 'Admin' },
                busy: false,
                logout: async () => {},
              },
            },
            h(AdminWorkspace),
          ),
        ),
      ),
    );
    await openProfile();
    await editNotes('Keep this draft');
    await click(nav('Orders'));
    assert.equal(confirmations, 1);
    assert.equal(document.querySelector('textarea').value, 'Keep this draft');
    assert.equal(document.querySelector('h1').textContent, 'Customers');
    await click(nav('Customers'));
    assert.equal(confirmations, 1);
    await click(button('Back to Customers'));
    assert.equal(confirmations, 2);
    assert.equal(document.querySelector('textarea').value, 'Keep this draft');
    discard = true;
    await click(nav('Orders'));
    assert.equal(confirmations, 3);
    assert.equal(document.querySelector('textarea'), null);
    await openProfile();
    assert.equal(document.querySelector('textarea').value, 'Saved note');
    await editNotes('Persisted note');
    await click(button('Save Notes'));
    await until(() => !!finishSave);
    await click(nav('Orders'));
    assert.equal(confirmations, 3);
    assert.ok(document.querySelector('textarea'));
    await act(async () => finishSave());
    await until(
      () =>
        document.querySelector('textarea')?.value === 'Persisted note' &&
        button('Save Notes')?.disabled,
    );
    await click(nav('Orders'));
    assert.equal(confirmations, 3);
    assert.equal(document.querySelector('textarea'), null);
    await click(nav('Products'));
    assert.equal(confirmations, 3); // No leaked guard.
  } finally {
    await env.close();
  }
});
