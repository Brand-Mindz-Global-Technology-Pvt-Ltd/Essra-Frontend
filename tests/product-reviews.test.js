import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { JSDOM } from 'jsdom';

test('product review summary uses real supplied records and does not invent verified buyers or reviews', async () => {
  const server = await createServer({
    server: { middlewareMode: true, hmr: false, ws: false },
    appType: 'custom',
    optimizeDeps: { noDiscovery: true, include: [] },
  });
  try {
    const { default: Reviews } = await server.ssrLoadModule(
      '/src/pages/Shop/ProductReviewsSection.jsx',
    );
    const render = (product) =>
      new JSDOM(renderToStaticMarkup(h(Reviews, { product })));
    const empty = render({ name: 'Samba Rava' });
    assert.match(
      empty.window.document.body.textContent,
      /No customer reviews yet for Samba Rava/,
    );
    assert.equal(empty.window.document.querySelectorAll('ol li').length, 0);
    assert.equal(empty.window.document.querySelector('button').disabled, true);
    empty.window.close();
    const filled = render({
      name: 'Rice Flour',
      reviews: [
        {
          id: 'one',
          rating: 5,
          authorName: 'Test buyer',
          comment: '<script>not executable</script>',
          verifiedBuyer: true,
          createdAt: '2026-11-12T00:00:00Z',
        },
        {
          id: 'two',
          rating: 4,
          authorName: 'Another customer',
          comment: 'Test review',
          verifiedBuyer: 'true',
          createdAt: 'invalid',
        },
        null,
        { rating: 7, comment: 'Invalid rating' },
      ],
    });
    const doc = filled.window.document;
    assert.match(doc.body.textContent, /4.5/);
    assert.match(doc.body.textContent, /1 Verified Review/);
    assert.equal(doc.querySelectorAll('ol li').length, 2);
    assert.equal(doc.querySelectorAll('time').length, 1);
    assert.equal(
      (doc.body.textContent.match(/Verified Buyer/g) || []).length,
      1,
    );
    assert.equal(doc.querySelectorAll('[role="meter"]').length, 5);
    assert.equal(
      Number(doc.querySelector('[role="meter"]').getAttribute('aria-valuenow')),
      1,
    );
    assert.equal(doc.querySelectorAll('script').length, 0);
    assert.ok(doc.body.textContent.includes('<script>not executable</script>'));
    filled.window.close();
  } finally {
    await server.close();
  }
});
