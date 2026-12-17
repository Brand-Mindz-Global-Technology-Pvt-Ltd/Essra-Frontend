import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { JSDOM } from 'jsdom';

test('product highlights retain the servings icon for legacy data and use each saved count', async () => {
  const server = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const { default: Highlights } = await server.ssrLoadModule('/src/components/ui/ProductHighlights.jsx');
    const base = { preparationMinutes: 22, preparationLabel: 'Preparation Time', recipeLabel: 'One Pot Recipe' };
    for (const [extra, expected] of [[{}, 'Not specified'], [{ servings: 1 }, '1 PERSON'], [{ servings: 4 }, '4 PEOPLE'], [{ knowledge: { servings: 2 } }, '2 PEOPLE']]) {
      const dom = new JSDOM(renderToStaticMarkup(h(Highlights, { product: { ...base, ...extra } })));
      const items = dom.window.document.querySelectorAll('li');
      assert.equal(items.length, 3);
      assert.match(items[0].textContent, /22 MIN/);
      assert.match(items[1].textContent, /ONE POT/);
      assert.ok(items[2].textContent.includes(expected));
      assert.match(items[2].textContent, /Servings/);
      assert.ok(items[2].querySelector('svg'));
      dom.window.close();
    }
  } finally { await server.close(); }
});
