import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { JSDOM } from 'jsdom';

test('shop filters, sorting and cart controls use the actual catalogue', async () => {
  const dom = new JSDOM('<div id="root"></div>', {
    url: 'http://localhost/shop',
  });
  for (const key of ['window', 'document', 'navigator', 'HTMLElement'])
    Object.defineProperty(globalThis, key, {
      configurable: true,
      value: dom.window[key],
    });
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const server = await createServer({
    server: { middlewareMode: true, hmr: false },
    appType: 'custom',
  });
  const { createElement: h, act } = await import('react');
  const { createRoot } = await import('react-dom/client');
  const { default: Catalog } = await server.ssrLoadModule(
    '/src/pages/Shop/ShopCatalog.jsx',
  );
  const { ShopContext } = await server.ssrLoadModule(
    '/src/hooks/ShopContext.js',
  );
  let added;
  const root = createRoot(document.getElementById('root'));
  try {
    await act(async () =>
      root.render(
        h(
          ShopContext.Provider,
          {
            value: {
              wishlist: [],
              toggleWishlist() {},
              addToCart(id) {
                added = id;
              },
            },
          },
          h(Catalog),
        ),
      ),
    );
    assert.equal(document.querySelectorAll('article').length, 4);
    const checkbox = (text) =>
      [...document.querySelectorAll('label')]
        .find((label) => label.textContent === text)
        .querySelector('input');
    await act(async () => checkbox('Flour Varieties').click());
    assert.equal(document.querySelectorAll('article').length, 2);
    const sort = document.querySelector('select');
    await act(async () => {
      sort.value = 'price-desc';
      sort.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    });
    assert.equal(
      document.querySelector('article h3').textContent,
      'Idiyappam Flour',
    );
    await act(async () =>
      document
        .querySelector('button[aria-label="Add Idiyappam Flour to cart"]')
        .click(),
    );
    assert.equal(added, 'idiyappam-flour');
    await act(async () => checkbox('500g').click());
    await act(async () => checkbox('100g').click());
    assert.equal(document.querySelectorAll('article').length, 0);
    assert.match(
      document.querySelector('[role="status"]').textContent,
      /No products/,
    );
    await act(async () =>
      [...document.querySelectorAll('button')]
        .find((button) => button.textContent === 'Clear All')
        .click(),
    );
    assert.equal(document.querySelectorAll('article').length, 4);
  } finally {
    await act(async () => root.unmount());
    await server.close();
    dom.window.close();
  }
});
