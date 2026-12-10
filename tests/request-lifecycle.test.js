import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { JSDOM } from 'jsdom';

test('admin does not fetch storefront catalogue or erase cart; Strict Mode starts one storefront request', async () => {
  const dom = new JSDOM('<div id="root"></div>', {
    url: 'http://localhost/admin',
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
    server: { middlewareMode: true, hmr: false, ws: false },
    appType: 'custom',
  });
  const { createElement: h, act, StrictMode } = await import('react');
  const { createRoot } = await import('react-dom/client');
  const { MemoryRouter, useNavigate } = await import('react-router-dom');
  const { default: ShopProvider } = await server.ssrLoadModule(
    '/src/components/common/ShopProvider.jsx',
  );
  const { AuthContext } = await server.ssrLoadModule(
    '/src/hooks/AuthContext.js',
  );
  const { useShop } = await server.ssrLoadModule('/src/hooks/ShopContext.js');
  const stored = {
    ownerId: 'customer',
    cart: { 'database-product': 2 },
    wishlist: [],
  };
  localStorage.setItem('essra-store-v1', JSON.stringify(stored));
  let calls = 0,
    navigate,
    shop;
  const catalogApi = {
    products: async () => {
      calls++;
      return [
        { id: 'database-product', name: 'Database product', inStock: true },
      ];
    },
  };
  const auth = { checking: false, user: { id: 'customer' } };
  function Capture() {
    navigate = useNavigate();
    shop = useShop();
    return null;
  }
  const root = createRoot(document.getElementById('root'));
  try {
    await act(async () =>
      root.render(
        h(
          StrictMode,
          null,
          h(
            MemoryRouter,
            { initialEntries: ['/admin'] },
            h(
              AuthContext.Provider,
              { value: auth },
              h(ShopProvider, { catalogApi }, h(Capture)),
            ),
          ),
        ),
      ),
    );
    assert.equal(calls, 0);
    assert.deepEqual(
      JSON.parse(localStorage.getItem('essra-store-v1')),
      stored,
    );
    await act(async () => navigate('/shop'));
    assert.equal(calls, 1);
    assert.equal(shop.cartCount, 2);
    await act(async () => navigate('/admin'));
    await act(async () => window.dispatchEvent(new window.Event('focus')));
    assert.equal(calls, 1);
    assert.equal(
      JSON.parse(localStorage.getItem('essra-store-v1')).cart[
        'database-product'
      ],
      2,
    );
  } finally {
    await act(async () => root.unmount());
    await server.close();
    dom.window.close();
  }
});
