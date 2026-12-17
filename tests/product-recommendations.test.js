import { test } from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

test('recommendations use catalogue products, exclude current/inactive/duplicates, and delegate protected shopping actions', async () => {
  const dom = new JSDOM('<div id="root"></div>', {
    url: 'http://localhost/products/current',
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
    const { default: Related } = await server.ssrLoadModule(
      '/src/pages/Shop/RelatedProductsSection.jsx',
    );
    const { ShopContext } = await server.ssrLoadModule(
      '/src/hooks/ShopContext.js',
    );
    const row = (id, extra = {}) => ({
      id,
      slug: id,
      name: id,
      image: 'https://example.invalid/' + id + '.webp',
      weight: '500g',
      price: 150,
      status: 'Active',
      inStock: true,
      categoryId: 'flour',
      ...extra,
    });
    const current = row('current'),
      cart = [],
      wishes = [];
    let reloads = 0;
    const shop = {
      products: [
        current,
        row('other-category', { categoryId: 'mix' }),
        row('out-of-stock', { inStock: false }),
        row('same-category'),
        row('inactive', { status: 'Inactive' }),
        row('same-category'),
      ],
      wishlist: ['out-of-stock'],
      addToCart: (id) => cart.push(id),
      toggleWishlist: (id) => wishes.push(id),
      reloadCatalog: () => reloads++,
    };
    const render = (value) =>
      act(async () =>
        root.render(
          h(
            MemoryRouter,
            null,
            h(
              ShopContext.Provider,
              { value },
              h(Related, { product: current }),
            ),
          ),
        ),
      );
    await render(shop);
    const track = document.getElementById('related-products-track');
    const cards = [...track.querySelectorAll('article')];
    assert.equal(cards.length, 3);
    assert.match(cards[0].textContent, /same-category/);
    assert.match(cards[1].textContent, /out-of-stock/);
    assert.ok(!track.querySelector('a[href="/products/current"]'));
    assert.ok(!track.querySelector('a[href="/products/inactive"]'));
    assert.ok(cards[0].textContent.includes('300'));
    await act(async () =>
      document
        .querySelector('[aria-label="Add same-category to cart"]')
        .click(),
    );
    assert.deepEqual(cart, ['same-category']);
    await act(async () =>
      document
        .querySelector('[aria-label="Remove out-of-stock from wishlist"]')
        .click(),
    );
    assert.deepEqual(wishes, ['out-of-stock']);
    assert.equal(
      document.querySelector('[aria-label="out-of-stock is out of stock"]')
        .disabled,
      true,
    );
    Object.defineProperties(track, {
      clientWidth: { value: 300 },
      scrollWidth: { value: 700 },
    });
    track.firstElementChild.getBoundingClientRect = () => ({ width: 208 });
    let moved;
    track.scrollBy = (value) => {
      moved = value;
    };
    await act(async () => window.dispatchEvent(new dom.window.Event('resize')));
    await act(async () =>
      document
        .querySelector('[aria-label="Next recommended products"]')
        .click(),
    );
    assert.equal(moved.left, 228);
    await render({ ...shop, catalogError: 'Catalogue unavailable' });
    assert.equal(
      document.querySelectorAll('#related-products-track article').length,
      0,
    );
    assert.match(
      document.querySelector('[role="alert"]').textContent,
      /Catalogue unavailable/,
    );
    await act(async () =>
      [...document.querySelectorAll('button')]
        .find((b) => b.textContent === 'Try again')
        .click(),
    );
    assert.equal(reloads, 1);
  } finally {
    await act(async () => root.unmount());
    await server.close();
    dom.window.close();
  }
});
