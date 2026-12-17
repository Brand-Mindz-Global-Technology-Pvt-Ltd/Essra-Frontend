import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { JSDOM } from 'jsdom';

test('cart drawer uses catalog totals, delegates protected actions, and never invents discounts', async () => {
  const dom = new JSDOM('<div id="root"></div>', { url: 'http://localhost/' });
  for (const key of ['window', 'document', 'navigator', 'HTMLElement'])
    Object.defineProperty(globalThis, key, {
      configurable: true,
      value: dom.window[key],
    });
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const server = await createServer({
    server: { middlewareMode: true, hmr: false, ws: false },
    appType: 'custom',
  });
  const { createElement: h, act } = await import('react');
  const { createRoot } = await import('react-dom/client');
  const { default: CartSidebar } = await server.ssrLoadModule(
    '/src/components/common/CartSidebar.jsx',
  );
  const { ShopContext } = await server.ssrLoadModule(
    '/src/hooks/ShopContext.js',
  );
  const calls = [];
  const shop = {
    products: [
      {
        id: 'a',
        name: 'Samba Rava',
        price: 199,
        weight: '500g',
        image: '/a.png',
      },
      {
        id: 'b',
        name: 'Rice Flour',
        price: 111,
        image: '/b.png',
        inStock: true,
      },
      {
        id: 'c',
        name: 'Unavailable',
        price: 100,
        image: '/c.png',
        inStock: false,
      },
    ],
    cart: { a: 2 },
    setQuantity: (...args) => calls.push(args),
    addToCart: (id) => calls.push(['add', id]),
  };
  const root = createRoot(document.getElementById('root'));
  const render = () =>
    root.render(
      h(
        ShopContext.Provider,
        { value: shop },
        h(CartSidebar, {
          onCheckout: () => calls.push(['checkout']),
          onClose: () => calls.push(['close']),
        }),
      ),
    );
  const click = async (selector) =>
    act(async () => document.querySelector(selector).click());
  try {
    await act(async () => render());
    assert.match(
      document.querySelector('.cart-sidebar-total').textContent,
      /398/,
    );
    assert.equal(
      document.querySelectorAll('.cart-sidebar-recommendations li').length,
      1,
    );
    await click('[aria-label="Increase Samba Rava quantity"]');
    await click('[aria-label="Remove Samba Rava from cart"]');
    await click('[aria-label="Add Rice Flour to cart"]');
    assert.deepEqual(calls.slice(0, 3), [
      ['a', 3],
      ['a', 0],
      ['add', 'b'],
    ]);
    await act(async () =>
      document
        .querySelector('form')
        .dispatchEvent(
          new dom.window.Event('submit', { bubbles: true, cancelable: true }),
        ),
    );
    assert.match(
      document.querySelector('[role="status"]').textContent,
      /No discount has been applied/,
    );
    assert.match(
      document.querySelector('.cart-sidebar-total').textContent,
      /398/,
    );
    shop.products[0].price = null;
    await act(async () => render());
    assert.equal(
      document.querySelector('.cart-sidebar-summary > button').disabled,
      true,
    );
    assert.match(
      document.querySelector('.cart-sidebar-total').textContent,
      /To be confirmed/,
    );
    shop.cart = {};
    await act(async () => render());
    assert.equal(document.querySelector('.cart-sidebar-summary'), null);
    assert.match(document.body.textContent, /Your cart is waiting/);
  } finally {
    await act(async () => root.unmount());
    await server.close();
    dom.window.close();
  }
});
