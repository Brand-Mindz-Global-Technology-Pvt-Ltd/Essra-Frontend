import { test } from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

test('website reviews append on left-side scrolling without pagination or refresh controls', async () => {
  const dom = new JSDOM('<div id="root"></div>', {
    url: 'http://localhost/products/review-product',
  });
  for (const key of ['window', 'document', 'navigator', 'HTMLElement'])
    Object.defineProperty(globalThis, key, {
      configurable: true,
      value: dom.window[key],
    });
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const server = await createServer({
    server: { middlewareMode: true, hmr: false, ws: false },
    appType: 'custom',
    optimizeDeps: { noDiscovery: true, include: [] },
  });
  const { createElement: h, act } = await import('react');
  const { createRoot } = await import('react-dom/client');
  const { MemoryRouter } = await import('react-router-dom');
  const root = createRoot(document.getElementById('root'));
  try {
    const { catalogClient } = await server.ssrLoadModule(
      '/src/lib/http/catalogClient.js',
    );
    const { default: Reviews } = await server.ssrLoadModule(
      '/src/pages/Shop/ProductReviews.jsx',
    );
    const row = (id) => ({
      id: String(id),
      rating: id <= 9 ? 5 : 4,
      comment: 'Approved customer review ' + id,
      authorName: 'Customer',
      verifiedBuyer: true,
    });
    const summary = {
      total: 12,
      average: 4.75,
      verifiedCount: 12,
      distribution: { 5: 9, 4: 3, 3: 0, 2: 0, 1: 0 },
    };
    const calls = [];
    let resolveNext;
    catalogClient.reviews = async (id, page) => {
      calls.push(page);
      return page === 1
        ? {
            items: Array.from({ length: 10 }, (_, i) => row(i + 1)),
            summary,
            page: 1,
            pageSize: 10,
          }
        : new Promise((resolve) => {
            resolveNext = resolve;
          });
    };
    await act(async () =>
      root.render(
        h(
          MemoryRouter,
          null,
          h(Reviews, { product: { id: 'review-product', name: 'Rice Flour' } }),
        ),
      ),
    );
    const region = document.querySelector('[aria-label="Customer reviews"]');
    assert.equal(region.dir, 'rtl');
    assert.ok(region.querySelector('[dir="ltr"]'));
    assert.equal(region.querySelectorAll('ol li').length, 10);
    Object.defineProperties(region, {
      scrollHeight: { value: 1000 },
      clientHeight: { value: 300 },
      scrollTop: { value: 650, writable: true },
    });
    await act(async () => {
      region.dispatchEvent(new dom.window.Event('scroll'));
      region.dispatchEvent(new dom.window.Event('scroll'));
    });
    assert.deepEqual(calls, [1, 2]);
    await act(async () =>
      resolveNext({
        items: [row(10), row(11), row(12)],
        summary,
        page: 2,
        pageSize: 10,
      }),
    );
    assert.equal(region.querySelectorAll('ol li').length, 12);
    await act(async () => region.dispatchEvent(new dom.window.Event('scroll')));
    assert.deepEqual(calls, [1, 2]);
    const labels = [...document.querySelectorAll('button')].map((node) =>
      node.textContent.trim(),
    );
    for (const forbidden of ['Refresh reviews', 'Previous', 'Next'])
      assert.ok(!labels.includes(forbidden));
    assert.ok(!document.body.textContent.includes('Page 1'));
    const bar = document.querySelector('[role="meter"]');
    assert.equal(bar.firstElementChild.style.width, '75%');
    assert.ok(bar.firstElementChild.className.includes('bg-[#74252a]'));
    assert.ok(bar.className.includes('bg-[#eae5dd]'));
  } finally {
    await act(async () => root.unmount());
    await server.close();
    dom.window.close();
  }
});
