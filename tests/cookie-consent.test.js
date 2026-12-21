import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { JSDOM } from 'jsdom';

test('cookie banner saves consent and does not ask again while the saved choice is valid', async () => {
  const dom = new JSDOM('<div id="root"></div>', { url: 'http://localhost/' });
  for (const key of ['window', 'document', 'navigator', 'HTMLElement', 'localStorage'])
    Object.defineProperty(globalThis, key, { configurable: true, value: dom.window[key] });
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const server = await createServer({
    server: { middlewareMode: true, hmr: false, ws: false },
    appType: 'custom',
  });
  const { createElement: h, act } = await import('react');
  const { createRoot } = await import('react-dom/client');
  const { MemoryRouter } = await import('react-router-dom');
  const { default: Footer } = await server.ssrLoadModule('/src/components/layout/Footer.jsx');
  const { CookieConsentProvider, COOKIE_CONSENT_KEY, COOKIE_POLICY_VERSION } =
    await server.ssrLoadModule('/src/components/common/CookieConsent.jsx');
  const root = createRoot(document.getElementById('root'));
  let instance = 0;
  const render = () => h(MemoryRouter, null,
    h(CookieConsentProvider, { key: instance }, h(Footer)));

  try {
    localStorage.removeItem(COOKIE_CONSENT_KEY);
    await act(async () => root.render(render()));
    const banner = () => document.querySelector('[aria-labelledby="cookie-consent-title"]');
    assert.ok(banner());
    assert.ok(document.querySelector('a[href="/cookie-policy"]'));
    assert.equal(document.querySelector('[role="dialog"]'), null);

    await act(async () => {
      [...banner().querySelectorAll('button')]
        .find((button) => button.textContent.includes('Reject Optional')).click();
    });
    let saved = JSON.parse(localStorage.getItem(COOKIE_CONSENT_KEY));
    assert.equal(saved.essential, true);
    assert.equal(saved.analytics, false);
    assert.equal(saved.marketing, false);
    assert.equal(saved.version, COOKIE_POLICY_VERSION);
    assert.ok(Number.isFinite(Date.parse(saved.updatedAt)));
    assert.equal(banner(), null);

    instance += 1;
    await act(async () => root.render(render()));
    assert.equal(banner(), null);
    assert.doesNotMatch(document.querySelector('footer').textContent, /Cookie Settings/);
    assert.ok(document.querySelector('footer a[href="/cookie-policy"]'));

    localStorage.removeItem(COOKIE_CONSENT_KEY);
    instance += 1;
    await act(async () => root.render(render()));
    assert.ok(banner());
    await act(async () => {
      [...banner().querySelectorAll('button')]
        .find((button) => button.textContent.includes('Accept All')).click();
    });
    saved = JSON.parse(localStorage.getItem(COOKIE_CONSENT_KEY));
    assert.equal(saved.analytics, true);
    assert.equal(saved.marketing, true);
    assert.equal(banner(), null);
  } finally {
    await act(async () => root.unmount());
    await server.close();
    dom.window.close();
    delete globalThis.IS_REACT_ACT_ENVIRONMENT;
  }
});
