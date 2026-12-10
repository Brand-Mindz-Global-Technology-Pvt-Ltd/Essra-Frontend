import { test } from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

test('product knowledge paginates actual ingredients, supports keyboard tabs and serializes admin edits', async () => {
  const dom = new JSDOM('<div id="root"></div>');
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
  const { default: Section } = await server.ssrLoadModule(
    '/src/pages/Shop/ProductKnowledgeSection.jsx',
  );
  const { default: Editor } = await server.ssrLoadModule(
    '/src/components/admin/ProductKnowledgeInput.jsx',
  );
  const knowledge = {
    ingredients: Array.from({ length: 11 }, (_, i) => ({
      name: `Grain ${i + 1}`,
      image: `https://example.com/${i}.webp`,
    })),
    ingredientDeclaration: 'Verified declaration',
    allergenInformation: 'Pack allergen statement',
    nutrition: [{ label: 'Energy', value: '100 kcal' }],
    preparation: [
      {
        label: 'Cook',
        value: 'Follow pack instructions',
        image: 'https://example.com/cook.webp',
      },
    ],
    productInformation: [{ label: 'Storage', value: 'Keep dry' }],
  };
  const root = createRoot(document.getElementById('root'));
  const click = async (element) => act(async () => element.click());
  try {
    await act(async () => root.render(h(Section, { knowledge })));
    assert.equal(document.querySelectorAll('figure').length, 10);
    assert.match(document.body.textContent, /Verified declaration/);
    await click(document.querySelector('[aria-label="Next ingredients"]'));
    assert.equal(document.querySelectorAll('figure').length, 1);
    assert.match(document.querySelector('figure').textContent, /Grain 11/);
    const tabs = document.querySelectorAll('[role="tab"]');
    await act(async () =>
      tabs[0].dispatchEvent(
        new dom.window.KeyboardEvent('keydown', {
          key: 'ArrowRight',
          bubbles: true,
        }),
      ),
    );
    assert.equal(document.activeElement, tabs[1]);
    assert.match(
      document.querySelector('[role="tabpanel"]').textContent,
      /100 kcal/,
    );
    assert.equal(
      document.querySelector('table caption').textContent,
      'Product nutritional information',
    );
    assert.equal(
      document.querySelector('tbody th').getAttribute('scope'),
      'row',
    );
    await click(tabs[2]);
    assert.match(
      document.querySelector('[role="tabpanel"]').textContent,
      /Follow pack instructions/,
    );
    assert.equal(
      document.querySelector('[role="tabpanel"] ol li img').getAttribute('src'),
      'https://example.com/cook.webp',
    );
    assert.match(
      document.querySelector('[role="tabpanel"]').textContent,
      /STEP : 1/,
    );
    await click(tabs[3]);
    assert.match(
      document.querySelector('[role="tabpanel"]').textContent,
      /Keep dry/,
    );
    await act(async () =>
      root.render(h(Editor, { name: 'knowledge', value: knowledge })),
    );
    assert.equal(
      JSON.parse(document.querySelector('input[name="knowledge"]').value)
        .ingredients.length,
      11,
    );
    assert.ok(
      [...document.querySelectorAll('select option')].some(
        (option) => option.textContent === 'Dosa: mix batter',
      ),
    );
    assert.equal(
      JSON.parse(document.querySelector('input[name="knowledge"]').value)
        .preparation[0].image,
      'https://example.com/cook.webp',
    );
    await click(
      [...document.querySelectorAll('button')].find(
        (button) => button.textContent === 'Remove ingredient',
      ),
    );
    assert.equal(
      JSON.parse(document.querySelector('input[name="knowledge"]').value)
        .ingredients[0].name,
      'Grain 2',
    );
  } finally {
    await act(async () => root.unmount());
    await server.close();
    dom.window.close();
  }
});
