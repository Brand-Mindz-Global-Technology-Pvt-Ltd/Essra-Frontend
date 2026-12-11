import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { JSDOM } from 'jsdom';

test('contact form matches required fields and reports real submission results', async () => {
  const dom = new JSDOM('<div id="root"></div>', {
    url: 'http://localhost/contact',
  });
  for (const key of [
    'window',
    'document',
    'navigator',
    'HTMLElement',
    'HTMLInputElement',
    'FormData',
    'FileReader',
  ])
    Object.defineProperty(globalThis, key, {
      configurable: true,
      value: dom.window[key],
    });
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const originalFetch = globalThis.fetch;
  let reject = true,
    submitted;
  globalThis.fetch = async (url, options) => {
    assert.ok(url.endsWith('/contact'));
    submitted = JSON.parse(options.body);
    return Response.json(
      reject
        ? { error: { message: 'Delivery is temporarily unavailable.' } }
        : { data: { sent: true } },
      { status: reject ? 503 : 200 },
    );
  };
  const server = await createServer({
    // SSR fixtures do not use browser dependency pre-bundling. Avoid a scan racing server.close().
    optimizeDeps: { noDiscovery: true, include: [] },
    server: { middlewareMode: true, hmr: false, ws: false },
    appType: 'custom',
  });
  const { createElement: h, act } = await import('react');
  const { createRoot } = await import('react-dom/client');
  const { MemoryRouter } = await import('react-router-dom');
  const { default: ContactPage } = await server.ssrLoadModule(
    '/src/pages/Company/ContactPage.jsx',
  );
  const root = createRoot(document.getElementById('root'));
  try {
    await act(async () => root.render(h(MemoryRouter, null, h(ContactPage))));
    assert.equal(
      document.querySelector('h1').textContent,
      'Connect With ESSRA',
    );
    const form = document.querySelector('form');
    for (const [name, value] of Object.entries({
      name: 'Jane Doe',
      email: 'jane@example.com',
      phone: '+4915112345678',
      orderId: 'ESSRA-10',
      message: 'Please help me track my package.',
    }))
      form.elements.namedItem(name).value = value;
    assert.equal(
      form.elements.namedItem('subject').value,
      'Package Delivery & Tracking Issue',
    );
    assert.equal(form.elements.namedItem('orderId').required, false);
    await act(async () =>
      form.dispatchEvent(
        new dom.window.Event('submit', { bubbles: true, cancelable: true }),
      ),
    );
    assert.match(
      document.querySelector('[role="alert"]').textContent,
      /temporarily unavailable/,
    );
    assert.equal(form.elements.namedItem('name').value, 'Jane Doe');
    assert.equal(document.querySelector('[role="status"]'), null);
    reject = false;
    await act(async () =>
      form.dispatchEvent(
        new dom.window.Event('submit', { bubbles: true, cancelable: true }),
      ),
    );
    assert.equal(submitted.email, 'jane@example.com');
    assert.match(
      document.querySelector('[role="status"]').textContent,
      /message has been sent/,
    );
    assert.equal(form.elements.namedItem('name').value, '');
  } finally {
    await act(async () => root.unmount());
    await server.close();
    globalThis.fetch = originalFetch;
    dom.window.close();
  }
});
