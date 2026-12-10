import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createServer } from 'vite';
import { JSDOM } from 'jsdom';
import { policyNavigation } from '../src/data/policyLinks.js';

test('all supplied policy content is rendered with headings, section anchors and footer links', async () => {
  const dom = new JSDOM('<div id="root"></div>', {
    url: 'http://localhost/privacy-policy',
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
  const { createElement: h, act } = await import('react');
  const { createRoot } = await import('react-dom/client');
  const { MemoryRouter, Routes, Route } = await import('react-router-dom');
  const { default: PolicyPage } = await server.ssrLoadModule(
    '/src/pages/Policies/PolicyPage.jsx',
  );
  const { default: Footer } = await server.ssrLoadModule(
    '/src/components/layout/Footer.jsx',
  );
  const { default: MainLayout } = await server.ssrLoadModule(
    '/src/components/layout/MainLayout.jsx',
  );
  const pages = JSON.parse(
    await readFile(
      new URL('../src/data/policies.data.json', import.meta.url),
      'utf8',
    ),
  );
  const root = createRoot(document.getElementById('root'));
  try {
    assert.equal(pages.length, 5);
    for (const page of pages) {
      const route = policyNavigation.find((item) => item.key === page.key);
      assert.equal(route.path, '/' + page.slug);
      assert.equal(route.title, page.title);
      await act(async () =>
        root.render(
          h(
            MemoryRouter,
            { key: page.key, initialEntries: [route.path] },
            h(PolicyPage, { policyKey: page.key }),
            h(Footer),
          ),
        ),
      );
      assert.equal(document.querySelector('h1').textContent, page.title);
      const article = document.querySelector('article');
      for (const text of [
        ...page.intro,
        ...page.sections.flatMap((section) => [
          section.heading,
          ...section.blocks.map((block) => block.text),
        ]),
      ])
        assert.ok(article.textContent.includes(text), text);
      assert.equal(article.querySelectorAll('h2').length, page.sections.length);
      for (const link of article.querySelectorAll('a[href^="#"]'))
        assert.ok(document.getElementById(link.getAttribute('href').slice(1)));
      for (const policy of policyNavigation)
        assert.ok(document.querySelector(`footer a[href="${policy.path}"]`));
      const support = document.querySelector(
        'ul[aria-label="Customer Support policies"]',
      );
      assert.equal(support.querySelectorAll('a').length, 5);
      for (const policy of policyNavigation)
        assert.ok(support.querySelector(`a[href="${policy.path}"]`));
      const company = document.querySelector(
        'footer nav[aria-label="Company links"]',
      );
      assert.deepEqual(
        [...company.querySelectorAll('a')].map((link) =>
          link.getAttribute('href'),
        ),
        ['/contact', '/about'],
      );
      assert.doesNotMatch(
        document.querySelector('footer').textContent,
        /Become a Retailer/,
      );
    }
    assert.deepEqual(
      pages
        .find((page) => page.key === 'refund')
        .sections.map((section) => Number(section.heading.split('.')[0])),
      [1, 2, 4, 5, 6],
    );
    await act(async () =>
      root.render(
        h(
          MemoryRouter,
          { key: 'legacy', initialEntries: ['/?policy=returns'] },
          h(
            Routes,
            null,
            h(Route, { path: '/', element: h(MainLayout) }),
            h(Route, {
              path: '/refund-return-policy',
              element: h('p', null, 'Full return policy route'),
            }),
          ),
        ),
      ),
    );
    assert.match(document.body.textContent, /Full return policy route/);
    await act(async () =>
      root.render(
        h(
          MemoryRouter,
          { key: 'retailer', initialEntries: ['/?policy=retailer'] },
          h(
            Routes,
            null,
            h(Route, { path: '/', element: h(MainLayout) }),
            h(Route, {
              path: '/contact',
              element: h('p', null, 'Contact page without retailer popup'),
            }),
          ),
        ),
      ),
    );
    assert.match(
      document.body.textContent,
      /Contact page without retailer popup/,
    );
    assert.equal(document.querySelector('dialog'), null);
  } finally {
    await act(async () => root.unmount());
    await server.close();
    dom.window.close();
  }
});
