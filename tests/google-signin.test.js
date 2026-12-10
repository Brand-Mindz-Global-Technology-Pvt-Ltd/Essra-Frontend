import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { JSDOM } from 'jsdom';

test('Google callback creates and confirms the cookie session before navigating', async () => {
  const dom = new JSDOM('<div id="root"></div>', {
    url: 'https://essrafoods.com/login?redirect=%2Fprofile',
  });
  for (const key of ['window', 'document', 'navigator', 'HTMLElement'])
    Object.defineProperty(globalThis, key, {
      configurable: true,
      value: dom.window[key],
    });
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () =>
    Response.json({
      data: { googleClientId: 'web-client.apps.googleusercontent.com' },
    });
  let googleCallback;
  window.google = {
    accounts: {
      id: {
        initialize(options) {
          assert.equal(options.ux_mode, 'popup');
          googleCallback = options.callback;
        },
        renderButton(container) {
          const button = document.createElement('button');
          button.textContent = 'Continue with Google';
          button.onclick = () =>
            googleCallback({ credential: 'test-id-token' });
          container.appendChild(button);
        },
      },
    },
  };
  const server = await createServer({
    server: { middlewareMode: true, hmr: false, ws: false },
    appType: 'custom',
  });
  const { createElement: h, act } = await import('react');
  const { createRoot } = await import('react-dom/client');
  const { MemoryRouter, Routes, Route } = await import('react-router-dom');
  const { default: AuthProvider } = await server.ssrLoadModule(
    '/src/components/common/AuthProvider.jsx',
  );
  const { default: AuthPage } = await server.ssrLoadModule(
    '/src/pages/Auth/AuthPage.jsx',
  );
  const user = {
    id: 'google-user',
    name: 'Google Customer',
    email: 'customer@gmail.com',
  };
  let googleCalls = 0,
    retainCookie = false,
    sessionChecks = 0;
  const api = {
    async google(credential) {
      assert.equal(credential, 'test-id-token');
      googleCalls++;
      return { user, csrfToken: 'login-csrf' };
    },
    async me() {
      sessionChecks++;
      if (!googleCalls || !retainCookie)
        throw Object.assign(new Error('Please log in.'), { status: 401 });
      return { user, csrfToken: 'confirmed-csrf' };
    },
  };
  const root = createRoot(document.getElementById('root'));
  try {
    await act(async () =>
      root.render(
        h(
          AuthProvider,
          { api },
          h(
            MemoryRouter,
            { initialEntries: ['/login?redirect=%2Fprofile'] },
            h(
              Routes,
              null,
              h(Route, { path: '/login', element: h(AuthPage) }),
              h(Route, {
                path: '/profile',
                element: h('p', null, 'Signed-in profile'),
              }),
            ),
          ),
        ),
      ),
    );
    const googleButton = () =>
      [...document.querySelectorAll('button')].find(
        (button) => button.textContent === 'Continue with Google',
      );
    await act(async () => googleButton().click());
    assert.match(document.body.textContent, /session cookie was not retained/);
    assert.ok(googleButton());
    assert.equal(googleCalls, 1);
    retainCookie = true;
    await act(async () => googleButton().click());
    assert.equal(googleCalls, 2);
    assert.equal(sessionChecks, 3);
    assert.equal(document.body.textContent, 'Signed-in profile');
  } finally {
    await act(async () => root.unmount());
    await server.close();
    dom.window.close();
    globalThis.fetch = originalFetch;
  }
});
