import { test } from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

test('product details gallery, real package prices, quantity and purchase controls work together', async () => {
  const dom = new JSDOM('<div id="root"></div>', {
    url: 'http://localhost/products/ragi-mix-400g',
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
  });
  const { createElement: h, act, StrictMode } = await import('react');
  const { createRoot } = await import('react-dom/client');
  const { MemoryRouter, Routes, Route, useLocation } =
    await import('react-router-dom');
  const { default: Page } = await server.ssrLoadModule(
    '/src/pages/Shop/ProductDetailsPage.jsx',
  );
  const { ShopContext } = await server.ssrLoadModule(
    '/src/hooks/ShopContext.js',
  );
  const { catalogClient } = await server.ssrLoadModule(
    '/src/lib/http/catalogClient.js',
  );
  const original = catalogClient.product;
  const originalReviews = catalogClient.reviews;
  catalogClient.reviews = async () => ({ items: [], summary: { total: 0, average: null, verifiedCount: 0, distribution: {} }, page: 1, pageSize: 10 });
  let showBadges = true;
  const variants = [
    { id: 'ragi-200', slug: 'ragi-mix-200g', weight: '200g', price: 70 },
    { id: 'ragi-400', slug: 'ragi-mix-400g', weight: '400g', price: 119 },
  ];
  catalogClient.product = async (slug) => ({
    ...variants.find((v) => v.slug === slug),
    name: 'Ragi Mix',
    description: 'Stone-milled finger millet.',
    image: 'https://example.com/pack.webp',
    gallery: [
      'https://example.com/front.webp',
      'https://example.com/back.webp',
    ],
    inStock: true,
    originalPrice: 199,
    preparationMinutes: showBadges ? 10 : null,
    preparationLabel: 'Preparation Time',
    shippingText: showBadges ? 'Free shipping on orders over EUR 49' : '',
    recipeLabel: showBadges ? 'One Pot Recipe' : '',
    servings: showBadges ? 2 : null,
    knowledge: { faqIntroduction: 'Product-specific guidance.', faqs: [{ label: `What is ${slug}?`, value: `Details for ${slug}.` }, { label: 'How to store?', value: 'Follow the pack instructions.' }] },
    variants,
  });
  let calls = [],
    wished,
    location,
    allowed = true;
  const shop = {
    wishlist: [],
    toggleWishlist: (id) => {
      wished = id;
    },
    addToCart: async (id, quantity) => {
      calls.push({ id, quantity });
      return allowed;
    },
  };
  function Capture() {
    location = useLocation();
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
            { initialEntries: ['/products/ragi-mix-400g'] },
            h(
              ShopContext.Provider,
              { value: shop },
              h(Capture),
              h(
                Routes,
                null,
                h(Route, { path: '/products/:slug', element: h(Page) }),
              ),
            ),
          ),
        ),
      ),
    );
    assert.equal(document.querySelector('h1').textContent, 'Ragi Mix');
    assert.match(document.querySelector('section').textContent, /119/);
    assert.equal(
      document.querySelectorAll('[aria-label^="View product photo"]').length,
      2,
    );
    await act(async () =>
      document.querySelector('[aria-label="View product photo 2"]').click(),
    );
    assert.equal(
      document.querySelector('img[fetchpriority="high"]').getAttribute('src'),
      'https://example.com/back.webp',
    );
    await act(async () =>
      document.querySelector('[aria-label="Increase quantity"]').click(),
    );
    await act(async () =>
      [...document.querySelectorAll('button')]
        .find((button) => button.textContent === 'Add to Cart')
        .click(),
    );
    assert.deepEqual(calls.at(-1), { id: 'ragi-400', quantity: 2 });
    const firstFaq = document.querySelector('#product-faq-question-0');
    assert.equal(firstFaq.getAttribute('aria-expanded'), 'true');
    assert.match(firstFaq.textContent, /ragi-mix-400g/);
    await act(async () => document.querySelector('#product-faq-question-1').click());
    assert.equal(document.querySelector('#product-faq-answer-0').hidden, true);
    assert.equal(document.querySelector('#product-faq-answer-1').hidden, false);

    await act(async () =>
      document
        .querySelector('[aria-label="Save Ragi Mix to wishlist"]')
        .click(),
    );
    assert.equal(wished, 'ragi-400');
    await act(async () =>
      [...document.querySelectorAll('a')]
        .find((link) => link.textContent === '200g')
        .click(),
    );
    assert.match(document.querySelector('section').textContent, /70/);
    assert.match(document.querySelector('#product-faq-question-0').textContent, /ragi-mix-200g/);
    assert.equal(document.querySelector('#product-faq-answer-0').hidden, false);
    allowed = false;
    await act(async () =>
      [...document.querySelectorAll('button')]
        .find((button) => button.textContent.includes('Buy Now'))
        .click(),
    );
    assert.equal(location.search, '');
    allowed = true;
    await act(async () =>
      [...document.querySelectorAll('button')]
        .find((button) => button.textContent.includes('Buy Now'))
        .click(),
    );
    assert.equal(location.search, '?view=checkout');
    assert.match(
      document.querySelector('section').textContent,
      /10 MIN/,
    );
    assert.match(document.querySelector('section').textContent, /2 PEOPLE/);
    assert.match(document.querySelector('section').textContent, /ONE POT/);
    showBadges = false;
    await act(async () =>
      [...document.querySelectorAll('a')]
        .find((link) => link.textContent === '400g')
        .click(),
    );
    assert.doesNotMatch(
      document.querySelector('section').textContent,
      /Preparation Time|One Pot Recipe|Free shipping/,
    );
  } finally {
    catalogClient.product = original;
    catalogClient.reviews = originalReviews;
    await act(async () => root.unmount());
    await server.close();
    dom.window.close();
  }
});
