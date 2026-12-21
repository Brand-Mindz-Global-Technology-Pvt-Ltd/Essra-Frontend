import { test } from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

test('customer Add/Edit validates mobiles, blocks duplicates/submissions, preserves metadata and warns on unsaved edits', async () => {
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
  let confirm = false;
  dom.window.confirm = () => confirm;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const server = await createServer({
    server: { middlewareMode: true, hmr: false, ws: false },
    appType: 'custom',
  });
  const { createElement: h, act } = await import('react');
  const { createRoot } = await import('react-dom/client');
  const { default: Editor } = await server.ssrLoadModule(
    '/src/components/admin/CustomerEditor.jsx',
  );
  const { adminClient } = await server.ssrLoadModule(
    '/src/lib/http/adminClient.js',
  );
  const originals = { get: adminClient.get, save: adminClient.save };
  let duplicate = true,
    closed = 0,
    switched,
    saved = [],
    release;
  const requests = [],
    writes = [];
  const customer = {
    id: '11111111-1111-4111-8111-111111111111',
    customerCode: 'essra-01',
    name: 'Stored Customer',
    phone: '+919876543211',
    phoneCountry: 'IN',
    email: 'stored@example.invalid',
    alternatePhone: '',
    status: 'Active',
    notes: 'Private note',
    registrationSource: 'Website',
    customerType: 'Online',
    hasWebsiteAccess: true,
    revision: 4,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-02T00:00:00Z',
    addresses: [],
  };
  adminClient.get = async (resource, options) => {
    requests.push(options);
    return options.id === 'lookup'
      ? {
          customer: duplicate
            ? {
                id: 'existing-customer',
                name: 'Existing Customer',
                phone: '+919876543210',
              }
            : null,
        }
      : customer;
  };
  adminClient.save = async (resource, body, id) => {
    writes.push({ resource, body, id });
    await new Promise((resolve) => {
      release = resolve;
    });
    return { id: id || customer.id };
  };
  const root = createRoot(document.getElementById('root'));
  const props = {
    record: {},
    onClose: () => closed++,
    onSaved: (message) => saved.push(message),
    onEditExisting: (value) => {
      switched = value;
    },
  };
  const field = (label) => document.querySelector(`[aria-label="${label}"]`);
  const input = async (label, value) =>
    act(async () => {
      const node = field(label);
      const prototype =
        node.tagName === 'TEXTAREA'
          ? dom.window.HTMLTextAreaElement.prototype
          : dom.window.HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(prototype, 'value').set.call(node, value);
      node.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
    });
  const select = async (label, value) =>
    act(async () => {
      field(label).value = value;
      field(label).dispatchEvent(
        new dom.window.Event('change', { bubbles: true }),
      );
    });
  const wait = () =>
    act(async () => new Promise((resolve) => setTimeout(resolve, 350)));
  const button = (text) =>
    [...document.querySelectorAll('button')].find(
      (node) => node.textContent === text,
    );
  try {
    await act(async () => root.render(h(Editor, props)));
    assert.equal(field('Customer Name').required, true);
    assert.equal(field('Mobile Number').required, true);
    assert.equal(field('Email Address').required, false);
    assert.equal(document.querySelector('form').checkValidity(), false);
    await input('Customer Name', 'New Offline');
    await select('Mobile Country', 'IN');
    await input('Mobile Number', '9876543210');
    await wait();
    assert.match(
      document.querySelector('[role="alert"]').textContent,
      /Existing Customer/,
    );
    assert.equal(button('Save Customer').disabled, true);
    await act(async () => button('Cancel').click());
    assert.equal(closed, 0);
    confirm = true;
    await act(async () => button('Edit existing customer').click());
    assert.equal(switched.id, 'existing-customer');
    duplicate = false;
    await input('Mobile Number', '9876543211');
    await wait();
    await input('Customer Notes', 'Admin-only note');
    await act(async () => {
      const form = document.querySelector('form');
      form.dispatchEvent(
        new dom.window.Event('submit', { bubbles: true, cancelable: true }),
      );
      form.dispatchEvent(
        new dom.window.Event('submit', { bubbles: true, cancelable: true }),
      );
    });
    assert.equal(writes.length, 1);
    assert.equal(button('Saving...').disabled, true);
    assert.equal(writes[0].body.email, null);
    assert.equal(writes[0].body.phone, '+919876543211');
    for (const key of [
      'id',
      'registrationSource',
      'customerType',
      'createdBy',
      'updatedBy',
    ])
      assert.equal(key in writes[0].body, false);
    await act(async () => release());
    assert.deepEqual(saved, ['Customer created.']);
    await act(async () =>
      root.render(
        h(Editor, { ...props, key: 'edit', record: { id: customer.id } }),
      ),
    );
    await wait();
    assert.equal(field('Email Address').readOnly, true);
    assert.ok(document.querySelector('input[readonly][value="Website"]'));
    assert.equal(field('Customer Notes').value, 'Private note');
    assert.equal(requests.at(-1).query.excludeId, customer.id);
    await input('Customer Name', 'Edited Customer');
    await select('Customer Status', 'Inactive');
    await act(async () =>
      document
        .querySelector('form')
        .dispatchEvent(
          new dom.window.Event('submit', { bubbles: true, cancelable: true }),
        ),
    );
    assert.equal(writes[1].body.expectedRevision, 4);
    assert.equal(writes[1].id, customer.id);
    assert.equal(writes[1].body.status, 'Inactive');
    assert.deepEqual(writes[1].body.addresses, []);
    await act(async () => release());
    assert.equal(saved.at(-1), 'Customer updated.');
  } finally {
    await act(async () => root.unmount());
    adminClient.get = originals.get;
    adminClient.save = originals.save;
    await server.close();
    dom.window.close();
  }
});
