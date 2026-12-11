import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { JSDOM } from 'jsdom';

test('account pages validate, reveal passwords and navigate without persisting credentials', async () => {
  const dom = new JSDOM('<div id="root"></div>', {
    url: 'http://localhost/signup',
    pretendToBeVisual: true,
  });
  for (const key of [
    'window',
    'document',
    'navigator',
    'HTMLElement',
    'HTMLInputElement',
    'localStorage',
  ]) {
    Object.defineProperty(globalThis, key, {
      configurable: true,
      value: dom.window[key],
    });
  }
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () =>
    Response.json({ data: { googleClientId: null } });
  globalThis.requestAnimationFrame = dom.window.requestAnimationFrame.bind(
    dom.window,
  );
  const server = await createServer({
    // SSR fixtures do not use browser dependency pre-bundling. Avoid a scan racing server.close().
    optimizeDeps: { noDiscovery: true, include: [] },
    server: { middlewareMode: true, hmr: false, ws: false },
    appType: 'custom',
  });
  const { createElement: h, act } = await import('react');
  const { createRoot } = await import('react-dom/client');
  const { MemoryRouter, Routes, Route, Link } =
    await import('react-router-dom');
  const { default: AuthPage } = await server.ssrLoadModule(
    '/src/pages/Auth/AuthPage.jsx',
  );
  const { default: AuthProvider } = await server.ssrLoadModule(
    '/src/components/common/AuthProvider.jsx',
  );
  const account = {
    id: 'test-user',
    name: 'Test Customer',
    email: 'test@example.com',
  };
  const calls = [];
  const api = {
    me: async () => {
      throw Object.assign(new Error('Signed out'), { status: 401 });
    },
    signup: async (body) => {
      calls.push({ method: 'signup', body });
      throw Object.assign(
        new Error('Account service is temporarily unavailable.'),
        { status: 503 },
      );
    },
    login: async (body) => {
      calls.push({ method: 'login', body });
      return { user: account, csrfToken: 'test-csrf' };
    },
    logout: async (token) => {
      calls.push({ method: 'logout', token });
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
            { initialEntries: ['/signup'] },
            h(
              Routes,
              null,
              h(Route, {
                path: '/',
                element: h(Link, { to: '/login' }, 'Open account'),
              }),
              h(Route, {
                path: '/signup',
                element: h(AuthPage, { key: 'signup', mode: 'signup' }),
              }),
              h(Route, {
                path: '/login',
                element: h(AuthPage, { key: 'login', mode: 'login' }),
              }),
            ),
          ),
        ),
      ),
    );
    assert.equal(document.querySelectorAll('.auth-form input').length, 0);
    assert.match(
      document.querySelector('[role="status"]').textContent,
      /Google sign-in is unavailable/,
    );
    assert.equal(localStorage.length, 0);
    await act(async () =>
      document.querySelector('.auth-methods .auth-submit').click(),
    );
    assert.equal(document.querySelector('[role="status"]'), null);
    assert.equal(document.querySelectorAll('.auth-form input').length, 6);
    assert.equal(document.activeElement.id, 'auth-name');
    await act(async () =>
      document
        .querySelector('.auth-form')
        .dispatchEvent(
          new window.Event('submit', { bubbles: true, cancelable: true }),
        ),
    );
    assert.equal(document.querySelectorAll('[aria-invalid="true"]').length, 5);
    assert.equal(document.activeElement.id, 'auth-name');
    await act(async () =>
      document.querySelector('[aria-label="Show password"]').click(),
    );
    assert.equal(document.getElementById('auth-password').type, 'text');
    assert.equal(
      document.getElementById('auth-confirmPassword').type,
      'password',
    );
    await act(async () =>
      document.querySelector('[name="consentAccepted"]').click(),
    );
    const values = {
      name: 'Test Customer',
      phone: '+49 151 2345678',
      email: 'test@example.com',
      password: 'a long passphrase',
      confirmPassword: 'a long passphrase',
    };
    const setter = Object.getOwnPropertyDescriptor(
      window.HTMLInputElement.prototype,
      'value',
    ).set;
    for (const [name, value] of Object.entries(values)) {
      await act(async () => {
        const input = document.getElementById(`auth-${name}`);
        setter.call(input, value);
        input.dispatchEvent(new window.Event('input', { bubbles: true }));
      });
    }
    await act(async () =>
      document
        .querySelector('.auth-form')
        .dispatchEvent(
          new window.Event('submit', { bubbles: true, cancelable: true }),
        ),
    );
    assert.equal(document.querySelectorAll('[aria-invalid="true"]').length, 0);
    assert.match(
      document.querySelector('[role="status"]').textContent,
      /temporarily unavailable/,
    );
    assert.equal(localStorage.length, 0);
    await act(async () =>
      document.querySelector('.auth-tabs a[href="/login"]').click(),
    );
    assert.equal(document.querySelectorAll('.auth-form input').length, 0);
    await act(async () =>
      document.querySelector('.auth-methods .auth-submit').click(),
    );
    assert.equal(document.querySelectorAll('.auth-form input').length, 2);
    assert.equal(document.activeElement.id, 'auth-username');
    assert.equal(document.getElementById('auth-password').value, '');
    assert.equal(
      document.getElementById('auth-password').autocomplete,
      'current-password',
    );
    assert.equal(
      document.querySelector('.auth-tabs [aria-current="page"]').textContent,
      'Log in',
    );
    await act(async () =>
      document.querySelector('.auth-change-method').click(),
    );
    assert.equal(document.querySelectorAll('.auth-form input').length, 0);
    assert.match(
      document.querySelector('.auth-methods').textContent,
      /Google sign-in/,
    );
    await act(async () =>
      document.querySelector('.auth-methods .auth-submit').click(),
    );
    assert.equal(document.getElementById('auth-password').value, '');
    for (const [name, value] of Object.entries({
      username: 'test@example.com',
      password: 'a long passphrase',
    })) {
      await act(async () => {
        const input = document.getElementById(`auth-${name}`);
        setter.call(input, value);
        input.dispatchEvent(new window.Event('input', { bubbles: true }));
      });
    }
    await act(async () =>
      document
        .querySelector('.auth-form')
        .dispatchEvent(
          new window.Event('submit', { bubbles: true, cancelable: true }),
        ),
    );
    assert.equal(document.querySelector('a').textContent, 'Open account');
    assert.deepEqual(calls.find((call) => call.method === 'login').body, {
      username: 'test@example.com',
      password: 'a long passphrase',
    });
    assert.equal(
      calls.find((call) => call.method === 'signup').body.email,
      'test@example.com',
    );
    await act(async () => document.querySelector('a').click());
    assert.match(
      document.querySelector('.auth-intro').textContent,
      /test@example.com/,
    );
    await act(async () =>
      document.querySelector('.auth-account button').click(),
    );
    assert.equal(
      calls.find((call) => call.method === 'logout').token,
      'test-csrf',
    );
    assert.ok(document.querySelector('.auth-methods'));
    assert.equal(localStorage.length, 0);
  } finally {
    await act(async () => root.unmount());
    await server.close();
    dom.window.close();
    globalThis.fetch = originalFetch;
  }
});
