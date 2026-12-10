import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

test('nutrition summary and table use each product values and disclose provisional sources', async () => {
  const server = await createServer({
    server: { middlewareMode: true, hmr: false, ws: false },
    appType: 'custom',
  });
  try {
    const { default: Nutrition } = await server.ssrLoadModule(
      '/src/pages/Shop/ProductNutrition.jsx',
    );
    const render = (energy, fibre, protein) =>
      renderToStaticMarkup(
        createElement(Nutrition, {
          basis: 'Per 100g',
          rows: [
            { label: 'Energy', value: `${energy} kcal` },
            { label: 'Dietary Fibre', value: `${fibre} g` },
            { label: 'Protein', value: `${protein} g` },
          ],
          note: 'Provisional reference values',
          source: 'https://example.com/source',
        }),
      );
    const wheat = render(340, 10.5, 12.5);
    const rice = render(366, 2.4, 6.8);
    assert.match(wheat, />340<\/p>/);
    assert.match(wheat, /10.5 g/);
    assert.match(rice, />366<\/p>/);
    assert.doesNotMatch(rice, /340|10.5 g|12.5 g/);
    assert.match(rice, /Provisional reference values/);
    assert.match(rice, /href="https:\/\/example.com\/source"/);
    assert.match(rice, /scope="row"/);
    const empty = renderToStaticMarkup(createElement(Nutrition));
    assert.doesNotMatch(empty, /328|11.5|7.3|<table/);
    assert.match(empty, /has not been added/);
  } finally {
    await server.close();
  }
});
