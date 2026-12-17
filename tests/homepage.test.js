import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { JSDOM } from 'jsdom';

test('homepage catalogue, overlays and persisted shopping selections work together', async () => {
  const dom = new JSDOM(
    '<!doctype html><html><head></head><body><div id="root"></div></body></html>',
    { url: 'http://localhost/', pretendToBeVisual: true },
  );
  for (const key of [
    'window',
    'document',
    'navigator',
    'HTMLElement',
    'Element',
    'HTMLSlotElement',
    'HTMLDialogElement',
    'FormData',
    'localStorage',
    'getComputedStyle',
  ]) {
    Object.defineProperty(globalThis, key, {
      configurable: true,
      value:
        key === 'getComputedStyle'
          ? dom.window.getComputedStyle.bind(dom.window)
          : dom.window[key],
    });
  }
  globalThis.requestAnimationFrame = dom.window.requestAnimationFrame.bind(
    dom.window,
  );
  globalThis.cancelAnimationFrame = dom.window.cancelAnimationFrame.bind(
    dom.window,
  );
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  dom.window.scrollTo = () => {};
  dom.window.HTMLElement.prototype.scrollIntoView = () => {};
  // jsdom has no native modal implementation; browser focus/keyboard QA remains separate.
  dom.window.HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute('open', '');
  };
  dom.window.HTMLDialogElement.prototype.close = function () {
    this.removeAttribute('open');
  };
  const server = await createServer({
    server: { middlewareMode: true, hmr: false, ws: false },
    appType: 'custom',
  });
  let root;
  let categoryApi, originalCategories;
  const { createElement: h, act } = await import('react');
  try {
    const { createRoot } = await import('react-dom/client');
    const { BrowserRouter, Routes, Route } = await import('react-router-dom');
    const [
      { default: Home },
      { default: MainLayout },
      { default: ShopProvider },
      { default: NotFound },
    ] = await Promise.all([
      server.ssrLoadModule('/src/pages/Home/Home.jsx'),
      server.ssrLoadModule('/src/components/layout/MainLayout.jsx'),
      server.ssrLoadModule('/src/components/common/ShopProvider.jsx'),
      server.ssrLoadModule('/src/pages/NotFound/NotFound.jsx'),
    ]);
    const { products: fixtureProducts } = await server.ssrLoadModule(
      '/src/data/products.data.js',
    );
    const { catalogClient } = await server.ssrLoadModule('/src/lib/http/catalogClient.js');
    const { categories } = await server.ssrLoadModule('/src/data/categories.data.js');
    categoryApi = catalogClient;
    originalCategories = catalogClient.categories;
    let savedCategories = categories.map(category => ({ ...category }));
    catalogClient.categories = async () => savedCategories;
    const fixtureCatalog = {
      products: async () =>
        fixtureProducts.map((product) => ({ ...product, inStock: true })),
    };
    const pageTree = h(
      BrowserRouter,
      null,
      h(
        ShopProvider,
        { catalogApi: fixtureCatalog },
        h(
          Routes,
          null,
          h(
            Route,
            { element: h(MainLayout) },
            h(Route, { index: true, element: h(Home) }),
            h(Route, { path: '*', element: h(NotFound) }),
          ),
        ),
      ),
    );
    const { default: AuthProvider } = await server.ssrLoadModule(
      '/src/components/common/AuthProvider.jsx',
    );
    const { useAuth } = await server.ssrLoadModule('/src/hooks/AuthContext.js');
    let auth;
    function CaptureAuth() {
      auth = useAuth();
      return null;
    }
    let fixtureSession = false;
    const fixtureUser = {
      id: 'customer',
      name: 'Customer',
      email: 'customer@example.invalid',
    };
    const tree = h(
      AuthProvider,
      {
        api: {
          me: async () => {
            if (!fixtureSession)
              throw Object.assign(new Error('Signed out'), { status: 401 });
            return { user: fixtureUser, csrfToken: 'test-csrf' };
          },
          login: async () => {
            fixtureSession = true;
            return { user: fixtureUser, csrfToken: 'test-csrf' };
          },
          logout: async () => {
            fixtureSession = false;
          },
        },
      },
      h(CaptureAuth),
      pageTree,
    );
    root = createRoot(document.getElementById('root'));
    await act(async () => {
      root.render(tree);
    });
    assert.equal(document.querySelectorAll('h1').length, 1);
    const menuButton = document.querySelector(
      'button[aria-controls="mobile-navigation"]',
    );
    await act(async () => menuButton.click());
    const accountMenu = document.querySelector(
      'nav[aria-label="About and contact"]',
    );
    assert.ok(accountMenu.querySelector('a[href="/about"]'));
    assert.ok(accountMenu.querySelector('a[href="/contact"]'));
    assert.equal(accountMenu.querySelector('a[href="/login"]'), null);
    const accountButton = document.querySelector(
      'button[aria-controls="account-actions"]',
    );
    assert.ok(accountButton);
    assert.doesNotMatch(accountMenu.textContent, /Shop All|Top Pick|Recipes/);
    assert.ok(
      document
        .querySelector('nav[aria-label="Mobile shopping navigation"]')
        .classList.contains('lg:hidden'),
    );
    await act(async () =>
      menuButton.dispatchEvent(
        new dom.window.KeyboardEvent('keydown', {
          key: 'Escape',
          bubbles: true,
        }),
      ),
    );
    assert.equal(document.getElementById('mobile-navigation'), null);
    await act(async () => accountButton.click());
    const accountPopup = document.getElementById('account-actions');
    assert.ok(
      accountPopup.querySelector('a[href="/login?redirect=%2Fprofile"]'),
    );
    assert.ok(
      accountPopup.querySelector('a[href="/signup?redirect=%2Fprofile"]'),
    );
    assert.equal(dom.window.location.pathname, '/');
    await act(async () =>
      accountPopup.dispatchEvent(
        new dom.window.KeyboardEvent('keydown', {
          key: 'Escape',
          bubbles: true,
        }),
      ),
    );
    assert.equal(document.getElementById('account-actions'), null);
    assert.equal(document.activeElement, accountButton);
    await act(async () =>
      auth.login({ username: 'test', password: 'test-only' }),
    );
    const profileButton = document.querySelector(
      'header a[aria-label="My profile, Customer"]',
    );
    assert.equal(profileButton.getAttribute('href'), '/profile');
    assert.match(profileButton.textContent, /Customer/);
    assert.doesNotMatch(profileButton.textContent, /Profile/);
    assert.equal(
      document.querySelector('button[aria-controls="account-actions"]'),
      null,
    );
    assert.equal(document.getElementById('account-actions'), null);
    await act(async () => auth.logout());
    await act(async () => menuButton.click());
    await act(async () =>
      document.body.dispatchEvent(
        new dom.window.Event('pointerdown', { bubbles: true }),
      ),
    );
    assert.equal(document.getElementById('mobile-navigation'), null);
    assert.equal(document.querySelectorAll('main > section').length, 11);
    assert.equal(
      document.querySelectorAll('.product-grid .product-card').length,
      4,
    );
    assert.equal(
      document.querySelector('.hero-image img').getAttribute('loading'),
      null,
    );
    assert.ok(
      [...document.querySelectorAll('img')].every(
        (image) => image.getAttribute('src') && image.hasAttribute('alt'),
      ),
    );

    const heroSlides = document.querySelectorAll('.hero-image img');
    assert.equal(heroSlides.length, 4);
    assert.equal(heroSlides[0].getAttribute('aria-hidden'), 'false');
    assert.equal(heroSlides[1].getAttribute('aria-hidden'), 'true');
    assert.equal(document.querySelectorAll('.hero-image button').length, 0);
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 5100));
    });
    assert.equal(heroSlides[0].getAttribute('aria-hidden'), 'true');
    assert.equal(heroSlides[1].getAttribute('aria-hidden'), 'false');

    const combo = document.querySelector('[aria-label="Combo offers"]');
    const comboImages = combo.querySelectorAll('article img');
    assert.equal(new Set([...comboImages].map((img) => img.src)).size, 3);
    assert.equal(comboImages[1].getAttribute('aria-hidden'), 'false');
    await act(async () => {
      combo.querySelector('[aria-label="Next combo offer"]').click();
    });
    assert.equal(comboImages[2].getAttribute('aria-hidden'), 'false');
    await act(async () => {
      combo.querySelector('[aria-label="Previous combo offer"]').click();
    });
    assert.equal(comboImages[1].getAttribute('aria-hidden'), 'false');
    await act(async () => {
      combo.querySelector('[aria-label="Show offer 1"]').click();
    });
    assert.equal(comboImages[0].getAttribute('aria-hidden'), 'false');

    await act(async () => {
      await auth.login({ username: 'test', password: 'test-only' });
    });
    await act(async () => {
      document.querySelector('[aria-label="Add Samba Rava to cart"]').click();
    });
    assert.ok(document.querySelector('[aria-label="Shopping cart, 1 items"]'));
    assert.equal(
      JSON.parse(localStorage.getItem('essra-store-v1')).cart['samba-rava'],
      1,
    );
    await act(async () => {
      document
        .querySelector('[aria-label="Save Samba Rava to wishlist"]')
        .click();
    });
    assert.ok(document.querySelector('[aria-label="Wishlist, 1 items"]'));
    assert.deepEqual(
      JSON.parse(localStorage.getItem('essra-store-v1')).wishlist,
      ['samba-rava'],
    );

    await act(async () => {
      document.querySelector('[aria-label="Shopping cart, 1 items"]').click();
    });
    assert.ok(document.querySelector('dialog[open]'));
    assert.match(
      document.querySelector('dialog').textContent,
      /Subtotal₹199/,
    );
    await act(async () => {
      document
        .querySelector('[aria-label="Increase Samba Rava quantity"]')
        .click();
    });
    assert.equal(
      JSON.parse(localStorage.getItem('essra-store-v1')).cart['samba-rava'],
      2,
    );
    assert.ok(
      [...document.querySelectorAll('[role="status"]')].some((element) =>
        element.textContent.includes('Samba Rava added to your cart.'),
      ),
    );
    await act(async () =>
      [...document.querySelectorAll('dialog button')]
        .find((button) => button.textContent.includes('Proceed to Checkout'))
        .click(),
    );
    assert.equal(
      document.querySelector('#panel-title').textContent,
      'Checkout',
    );
    assert.match(
      document.querySelector('[aria-label="Order summary"]').textContent,
      /398/,
    );
    assert.equal(document.activeElement.id, 'panel-title');
    const delivery = {
      name: 'Checkout Test',
      email: 'checkout@example.invalid',
      phone: '+4915112345678',
      address: '10 Test Street',
      city: 'Berlin',
      region: 'Berlin',
      postalCode: '10115',
      country: 'Germany',
    };
    for (const [name, value] of Object.entries(delivery)) {
      const input = document.querySelector('dialog input[name="' + name + '"]');
      await act(async () => {
        Object.getOwnPropertyDescriptor(
          dom.window.HTMLInputElement.prototype,
          'value',
        ).set.call(input, value);
        input.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
      });
    }
    const checkoutForm = document.querySelector('dialog form');
    assert.equal(checkoutForm.checkValidity(), true);
    await act(async () =>
      checkoutForm.dispatchEvent(
        new dom.window.Event('submit', { bubbles: true, cancelable: true }),
      ),
    );
    assert.equal(
      [...document.querySelectorAll('dialog button')].find((button) =>
        button.textContent.includes('Place cash on delivery order'),
      ).disabled,
      false,
    );
    assert.match(
      document.querySelector('dialog').textContent,
      /Payment method: Cash on delivery/,
    );
    const { accountClient } = await server.ssrLoadModule(
      '/src/lib/http/accountClient.js',
    );
    const originalPlaceTestOrder = accountClient.placeOrder;
    let submitted;
    accountClient.placeOrder = async (body) => {
      submitted = body;
      return { id: 'test-order', number: 'TEST-123', status: 'test' };
    };
    try {
      await act(async () =>
        [...document.querySelectorAll('dialog button')]
          .find((button) =>
            button.textContent.includes('Place cash on delivery order'),
          )
          .click(),
      );
      assert.equal(submitted.delivery.city, 'Berlin');
      assert.equal(submitted.items[0].productId, 'samba-rava');
      assert.equal('price' in submitted.items[0], false);
      assert.match(
        document.querySelector('dialog').textContent,
        /Order TEST-123 placed/,
      );
      assert.equal(
        [...document.querySelectorAll('dialog button')].find((button) =>
          button.textContent.includes('Order placed'),
        ).disabled,
        true,
      );
    } finally {
      accountClient.placeOrder = originalPlaceTestOrder;
    }
    assert.equal(
      localStorage.getItem('essra-store-v1').includes('10 Test Street'),
      false,
    );
    await act(async () =>
      [...document.querySelectorAll('dialog button')]
        .find((button) => button.textContent.includes('Back to cart'))
        .click(),
    );
    assert.equal(
      document.querySelector('#panel-title').textContent,
      'Your Cart (0)',
    );
    assert.deepEqual(
      JSON.parse(localStorage.getItem('essra-store-v1')).cart,
      {},
    );
    assert.match(
      document.querySelector('dialog').textContent,
      /Your cart is waiting/,
    );
    await act(async () => {
      document.querySelector('[aria-label="Close panel"]').click();
    });
    assert.equal(document.querySelector('dialog[open]'), null);
    assert.equal(document.querySelector('dialog'), null);

    document.querySelector('#product-search').value = 'rice';
    await act(async () => {
      document
        .querySelector('form[role="search"]')
        .dispatchEvent(
          new dom.window.Event('submit', { bubbles: true, cancelable: true }),
        );
    });
    assert.equal(
      document.querySelectorAll('.product-grid .product-card').length,
      1,
    );
    assert.match(
      document.querySelector('.product-grid').textContent,
      /Rice Flour/,
    );
    assert.match(window.location.search, /q=rice/);
    document.querySelector('#product-search').value = 'no-such-product';
    await act(async () => {
      document
        .querySelector('form[role="search"]')
        .dispatchEvent(
          new dom.window.Event('submit', { bubbles: true, cancelable: true }),
        );
    });
    assert.match(
      document.querySelector('#featured-products').textContent,
      /No products found/,
    );
    await act(async () => {
      document.querySelector('.filter-summary a').click();
    });
    assert.equal(
      document.querySelectorAll('.product-grid .product-card').length,
      4,
    );

    await act(async () => {
      document
        .querySelector('a[href="/?category=flours#featured-products"]')
        .click();
    });
    assert.equal(
      document.querySelectorAll('.product-grid .product-card').length,
      2,
    );
    await act(async () => {
      [...document.querySelectorAll('.product-tabs button')]
        .find((button) => button.textContent === 'Customer Favorites')
        .click();
    });
    assert.equal(
      document.querySelectorAll('.product-grid .product-card').length,
      2,
    );
    assert.equal(
      document.querySelector('.product-tabs [aria-pressed="true"]').textContent,
      'Customer Favorites',
    );
    savedCategories = [...savedCategories, { id: 'new-category', slug: 'admin-added', name: 'Admin added category', image: 'https://example.com/category.webp' }];
    await act(async () => window.dispatchEvent(new window.Event('essra:catalog-updated')));
    const newCategory = document.querySelector('.shop-categories a[href="/?category=admin-added#featured-products"]');
    assert.match(newCategory.textContent, /Admin added category/);
    assert.equal(newCategory.querySelector('img').src, 'https://example.com/category.webp');
    assert.equal(document.querySelectorAll('a[href*="?product="]').length, 0);
    await act(async () => document.querySelector('.product-grid img').click());
    assert.equal(document.querySelector('dialog[open]'), null);

    // Reloading the provider restores saved data rather than resetting the wishlist.
    await act(async () => {
      root.unmount();
    });
    root = createRoot(document.getElementById('root'));
    await act(async () => {
      root.render(tree);
    });
    assert.ok(document.querySelector('[aria-label="Wishlist, 1 items"]'));
    await act(async () => {
      window.history.pushState({}, '', '/missing-page');
      window.dispatchEvent(new dom.window.PopStateEvent('popstate'));
    });
    assert.match(
      document.querySelector('h1').textContent,
      /isn’t in our pantry/,
    );
    assert.equal(
      document.querySelector('meta[name="robots"]').content,
      'noindex, nofollow',
    );
  } finally {
    if (categoryApi) categoryApi.categories = originalCategories;
    if (root)
      await act(async () => {
        root.unmount();
      });
    await server.close();
    dom.window.close();
  }
});
