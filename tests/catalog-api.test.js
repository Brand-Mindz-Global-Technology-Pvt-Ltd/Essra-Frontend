import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

test('public catalogue client loads every page and surfaces failures without demo fallback', async () => {
  const server = await createServer({
    server: { middlewareMode: true, hmr: false, ws: false },
    appType: 'custom',
  });
  const originalFetch = globalThis.fetch;
  let calls = 0;
  try {
    const { catalogClient } = await server.ssrLoadModule(
      '/src/lib/http/catalogClient.js',
    );
    globalThis.fetch = async () => ({
      ok: true,
      json: async () => ({
        data: { items: [{ id: `database-product-${++calls}` }], total: 2 },
      }),
    });
    const products = await catalogClient.products();
    assert.deepEqual(
      products.map((product) => product.id),
      ['database-product-1', 'database-product-2'],
    );
    globalThis.fetch = async () => ({
      ok: false,
      json: async () => ({ error: { message: 'Unavailable' } }),
    });
    await assert.rejects(catalogClient.products(), /could not be loaded/);
  } finally {
    globalThis.fetch = originalFetch;
    await server.close();
  }
});
