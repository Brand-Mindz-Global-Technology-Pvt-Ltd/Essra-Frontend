import { test } from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

test('customer review submits for approval and admin popup approves only the selected product review', async () => {
  const dom = new JSDOM('<div id="root"></div>', {
    url: 'http://localhost/products/review-product',
  });
  for (const key of [
    'window',
    'document',
    'navigator',
    'HTMLElement',
    'FormData',
  ])
    Object.defineProperty(globalThis, key, {
      configurable: true,
      value: dom.window[key],
    });
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  dom.window.HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  dom.window.HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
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
      ),
      { accountClient } = await server.ssrLoadModule(
        '/src/lib/http/accountClient.js',
      ),
      { adminClient } = await server.ssrLoadModule(
        '/src/lib/http/adminClient.js',
      );
    const { default: Customer } = await server.ssrLoadModule(
        '/src/pages/Shop/ProductReviews.jsx',
      ),
      { default: Admin } = await server.ssrLoadModule(
        '/src/components/admin/AdminProductReviews.jsx',
      );
    const product = { id: 'review-product', name: 'Rice Flour' },
      submissions = [],
      decisions = [];
    let pending = true;
    catalogClient.reviews = async () => ({
      items: [],
      summary: { total: 0, average: null, verifiedCount: 0, distribution: {} },
      page: 1,
      pageSize: 10,
    });
    accountClient.profile = async () => ({ name: 'Customer' });
    accountClient.submitProductReview = async (id, body) => {
      submissions.push({ id, body });
      return { message: 'Your review was sent for approval.' };
    };
    await act(async () =>
      root.render(h(MemoryRouter, null, h(Customer, { product }))),
    );
    await act(async () =>
      [...document.querySelectorAll('button')]
        .find((b) => b.textContent === 'Write a Review')
        .click(),
    );
    assert.ok(document.querySelector('dialog[open]'));
    document.querySelector('select[name="rating"]').value = '5';
    document.querySelector('textarea').value =
      'A customer review awaiting approval';
    await act(async () =>
      document
        .querySelector('form')
        .dispatchEvent(
          new dom.window.Event('submit', { bubbles: true, cancelable: true }),
        ),
    );
    assert.equal(submissions[0].id, product.id);
    assert.equal(submissions[0].body.rating, 5);
    assert.match(document.body.textContent, /sent for approval/);
    assert.equal(document.querySelector('dialog'), null);
    assert.equal(document.querySelectorAll('ol li').length, 0);
    const { default: Listing } = await server.ssrLoadModule(
      '/src/pages/admin/ListingPage.jsx',
    );
    let selectedProduct;
    await act(async () =>
      root.render(
        h(Listing, {
          title: 'Products',
          columns: [['name', 'Product name']],
          rows: [product],
          total: 1,
          page: 1,
          pageSize: 20,
          capabilities: {},
          onReviews: (item) => {
            selectedProduct = item;
          },
        }),
      ),
    );
    await act(async () =>
      document.querySelector('[aria-label="Reviews for Rice Flour"]').click(),
    );
    assert.equal(selectedProduct.id, product.id);
    adminClient.productReviews = async (id) => {
      assert.equal(id, product.id);
      return {
        items: pending
          ? [
              {
                id: 'review-id',
                authorName: 'Customer',
                rating: 5,
                comment: 'Review awaiting approval',
                verifiedBuyer: true,
                createdAt: '2026-11-12',
                status: 'Pending',
                revision: 1,
              },
            ]
          : [],
        total: pending ? 1 : 0,
        page: 1,
        pageSize: 10,
      };
    };
    adminClient.moderateProductReview = async (id, reviewId, body) => {
      decisions.push({ id, reviewId, body });
      pending = false;
    };
    await act(async () =>
      root.render(h(Admin, { product, onClose: () => {} })),
    );
    assert.match(
      document.querySelector('dialog').textContent,
      /Review awaiting approval/,
    );
    await act(async () =>
      [...document.querySelectorAll('button')]
        .find((b) => b.textContent === 'Approve')
        .click(),
    );
    assert.deepEqual(decisions, [
      {
        id: product.id,
        reviewId: 'review-id',
        body: { status: 'Approved', expectedRevision: 1 },
      },
    ]);
    assert.match(document.body.textContent, /approved and published/);
    assert.match(document.body.textContent, /No reviews with this status/);
  } finally {
    await act(async () => root.unmount());
    await server.close();
    dom.window.close();
  }
});
