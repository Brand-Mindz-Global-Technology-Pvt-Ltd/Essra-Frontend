import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { JSDOM } from 'jsdom';

test('cart additions and quantity increases require a confirmed active customer session', async () => {
  const dom = new JSDOM('<div id="root"></div>', {
    url: 'http://localhost/shop',
  });
  for (const key of [
    'window',
    'document',
    'navigator',
    'HTMLElement',
    'localStorage',
  ])
    Object.defineProperty(globalThis, key, {
      configurable: true,
      value: dom.window[key],
    });
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const server = await createServer({
    // SSR fixtures do not use browser dependency pre-bundling. Avoid a scan racing server.close().
    optimizeDeps: { noDiscovery: true, include: [] },
    server: { middlewareMode: true, hmr: false, ws: false },
    appType: 'custom',
  });
  const { createElement: h, act } = await import('react');
  const { createRoot } = await import('react-dom/client');
  const { MemoryRouter, useLocation } = await import('react-router-dom');
  const { default: ShopProvider } = await server.ssrLoadModule(
    '/src/components/common/ShopProvider.jsx',
  );
  const { AuthContext } = await server.ssrLoadModule(
    '/src/hooks/AuthContext.js',
  );
  const { useShop } = await server.ssrLoadModule('/src/hooks/ShopContext.js');
  const { products: fixtureProducts } = await server.ssrLoadModule(
    '/src/data/products.data.js',
  );
  const fixtureCatalog = {
    products: async () =>
      fixtureProducts.map((product) => ({ ...product, inStock: true })),
  };
  let shop,
    currentPath,
    checks = 0,
    expired = false;
  const user = { id: 'signed-in-user', name: 'Customer' };
  const auth = {
    user: null,
    checking: false,
    busy: false,
    async refreshUser() {
      checks++;
      if (expired) throw Object.assign(new Error('Expired'), { status: 401 });
      return user;
    },
  };
  function Capture() {
    shop = useShop();
    currentPath = useLocation().pathname;
    return null;
  }
  const root = createRoot(document.getElementById('root'));
  const render = () =>
    root.render(
      h(
        MemoryRouter,
        null,
        h(
          AuthContext.Provider,
          { value: { ...auth } },
          h(ShopProvider, { catalogApi: fixtureCatalog }, h(Capture)),
        ),
      ),
    );
  try {
    await act(async () => render());
    await act(async () => shop.addToCart('samba-rava'));
    assert.equal(shop.cartCount, 0);
    assert.equal(checks, 0);
    assert.equal(localStorage.length, 0);
    assert.equal(currentPath, '/login');
    assert.equal(document.querySelector('[role="status"]'), null);
    await act(async () => shop.toggleWishlist('samba-rava'));
    assert.deepEqual(shop.wishlist, []);
    assert.equal(currentPath, '/login');
    assert.equal(document.querySelector('[role="status"]'), null);
    assert.equal(localStorage.length, 0);
    auth.user = user;
    auth.checking = true;
    await act(async () => render());
    await act(async () => shop.addToCart('samba-rava'));
    assert.equal(shop.cartCount, 0);
    auth.checking = false;
    expired = true;
    await act(async () => render());
    await act(async () => shop.addToCart('samba-rava'));
    assert.equal(shop.cartCount, 0);
    assert.equal(currentPath, '/login');
    assert.equal(document.querySelector('[role="status"]'), null);
    expired = false;
    await act(async () => shop.addToCart('samba-rava'));
    assert.equal(shop.cartCount, 1);
    assert.match(document.body.textContent, /Samba Rava added/);
    assert.equal(checks, 2);
    await act(async () => shop.toggleWishlist('samba-rava'));
    assert.deepEqual(shop.wishlist, ['samba-rava']);
    expired = true;
    await act(async () => shop.setQuantity('samba-rava', 2));
    assert.equal(shop.cartCount, 1);
    await act(async () => shop.toggleWishlist('rice-flour'));
    assert.deepEqual(shop.wishlist, ['samba-rava']);
    auth.user = { id: 'another-customer', name: 'Another Customer' };
    await act(async () => render());
    assert.equal(shop.cartCount, 0);
    assert.deepEqual(shop.wishlist, []);
    auth.user = null;
    await act(async () => render());
    assert.equal(shop.cartCount, 0);
    assert.deepEqual(shop.wishlist, []);
    assert.equal(localStorage.length, 0);
    await act(async () => shop.setQuantity('rice-flour', 1));
    assert.equal(shop.cartCount, 0);
    await act(async () => shop.toggleWishlist('samba-rava'));
    assert.deepEqual(shop.wishlist, []);
    await act(async () => shop.setQuantity('samba-rava', 0));
    assert.equal(shop.cartCount, 0);
  } finally {
    await act(async () => root.unmount());
    await server.close();
    dom.window.close();
  }
});
