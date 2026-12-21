import { test } from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

test('Google admin-customer linking uses a minimal form and confirms the session before redirecting', async () => {
  const dom = new JSDOM('<div id="root"></div>', {
    url: 'http://localhost/login?redirect=%2Fprofile',
  });
  for (const key of [
    'window',
    'document',
    'navigator',
    'HTMLElement',
    'HTMLInputElement',
  ])
    Object.defineProperty(globalThis, key, {
      configurable: true,
      value: dom.window[key],
    });
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  globalThis.requestAnimationFrame = (callback) => setTimeout(callback, 0);
  const originalFetch = globalThis.fetch;
  const originalNow = Date.now;
  globalThis.fetch = async () =>
    Response.json({ data: { googleClientId: 'web-client' } });
  let callback;
  window.google = {
    accounts: {
      id: {
        initialize: (options) => {
          callback = options.callback;
        },
        renderButton: (container) => {
          const button = document.createElement('button');
          button.textContent = 'Continue with Google';
          button.onclick = () => callback({ credential: 'signed-local-token' });
          container.append(button);
        },
      },
    },
  };
  const server = await createServer({
    server: { middlewareMode: true, hmr: false, ws: false },
    appType: 'custom',
    optimizeDeps: { noDiscovery: true, include: [] },
  });
  const { createElement: h, act } = await import('react');
  const { createRoot } = await import('react-dom/client');
  const { MemoryRouter, Routes, Route } = await import('react-router-dom');
  const { default: Provider } = await server.ssrLoadModule(
    '/src/components/common/AuthProvider.jsx',
  );
  const { default: Page } = await server.ssrLoadModule(
    '/src/pages/Auth/AuthPage.jsx',
  );
  const challenge = {
    verificationRequired: true,
    purpose: 'google-link',
    challengeId: '11111111-1111-4111-8111-111111111111',
    email: 'existing@gmail.com',
    expiresAt: new Date(Date.now() + 600000).toISOString(),
    resendAfterSeconds: 0,
  };
  const user = {
    id: 'existing-admin-customer',
    name: 'Recorded customer',
    email: challenge.email,
  };
  let unknownCustomer = false;
  let linked = false,
    retainCookie = false,
    verifies = 0,
    resends = 0,
    checks = 0;
  const api = {
    google: async (credential) => {
      if (unknownCustomer) throw Object.assign(Error('Registration required'), { code: 'GOOGLE_REGISTRATION_REQUIRED' });
      assert.equal(credential, 'signed-local-token');
      return challenge;
    },
    verifyGoogleLink: async (input) => {
      verifies++;
      assert.equal(input.challengeId, challenge.challengeId);
      assert.equal(input.phone, '+4915112345678');
      if (input.otp !== '654321')
        throw Error('The code or recorded mobile number did not match.');
      linked = true;
      return { user, csrfToken: 'initial-csrf' };
    },
    resendGoogleLink: async (input) => {
      resends++;
      assert.deepEqual(input, { challengeId: challenge.challengeId });
      return { ...challenge, resendAfterSeconds: 60 };
    },
    me: async () => {
      checks++;
      if (!linked || !retainCookie)
        throw Object.assign(Error('Signed out'), { status: 401 });
      return { user, csrfToken: 'confirmed-csrf' };
    },
  };
  const root = createRoot(document.getElementById('root'));
  const button = (name) =>
    [...document.querySelectorAll('button')].find(
      (node) => node.textContent.trim() === name,
    );
  const click = (node) => act(async () => node.click());
  const waitFor = async (condition) => {
    const deadline = performance.now() + 5000;
    while (!condition()) {
      if (performance.now() >= deadline) assert.fail('Expected verification state did not render');
      await act(async () => { await new Promise(resolve => setTimeout(resolve,20)); });
    }
  };
  const fill = (name, value) =>
    act(async () => {
      const node = document.querySelector(`[name="${name}"]`);
      Object.getOwnPropertyDescriptor(
        dom.window.HTMLInputElement.prototype,
        'value',
      ).set.call(node, value);
      node.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
    });
  try {
    await act(async () =>
      root.render(
        h(
          Provider,
          { api },
          h(
            MemoryRouter,
            { initialEntries: ['/login?redirect=%2Fprofile'] },
            h(
              Routes,
              null,
              h(Route, { path: '/login', element: h(Page, { key: 'login' }) }),
              h(Route, { path: '/signup', element: h(Page, { key: 'signup', mode: 'signup' }) }),
              h(Route, {
                path: '/profile',
                element: h('p', null, 'Existing customer profile'),
              }),
            ),
          ),
        ),
      ),
    );
    await click(button('Continue with Google'));
    assert.ok(
      document.querySelector('[aria-label="Google account verification"]'),
    );
    assert.equal(document.querySelector('input[type="password"]'), null);
    assert.equal(checks, 1);
    assert.ok(
      document.body.textContent.includes('Confirm your existing account'),
    );
    await waitFor(() => button('Resend code') && !button('Resend code').disabled);
    await click(button('Resend code'));
    assert.equal(resends, 1);
    assert.ok(document.body.textContent.includes('Only the latest code will work'));
    assert.ok(!document.body.textContent.includes('10 minutes'));
    // Resend must not give the interface another ten-minute lifetime.
    Date.now = () => Date.parse(challenge.expiresAt) + 1000;
    await waitFor(() => document.body.textContent.includes('This verification has expired. Choose Google again'));
    assert.ok(document.body.textContent.includes('This verification has expired. Choose Google again'));
    assert.equal(button('Verify and sign in').disabled, true);
    assert.equal(button('Resend code in 60s')?.disabled ?? button('Resend code')?.disabled, true);
    Date.now = originalNow;
    await waitFor(() => !document.body.textContent.includes('This verification has expired. Choose Google again'));
    await fill('phone', '+4915112345678');
    await fill('otp', '111111');
    await click(button('Verify and sign in'));
    assert.ok(
      document
        .querySelector('[role="alert"]')
        .textContent.includes('did not match'),
    );
    assert.equal(checks, 1);
    await fill('otp', '654321');
    await click(button('Verify and sign in'));
    assert.ok(
      document.body.textContent.includes('session cookie was not retained'),
    );
    assert.ok(
      document.querySelector('[aria-label="Google account verification"]'),
    );
    retainCookie = true;
    await fill('otp', '654321');
    await click(button('Verify and sign in'));
    assert.equal(document.body.textContent, 'Existing customer profile');
    assert.equal(verifies, 3);
    assert.equal(checks, 3);
    assert.ok(!window.localStorage.getItem('credential'));
    unknownCustomer = true;
    await act(async () => root.unmount());
    const nextRoot = createRoot(document.getElementById('root'));
    try {
      const { AuthContext } = await server.ssrLoadModule('/src/hooks/AuthContext.js');
      const mockAuth = { user: null, checking: false, busy: false, google: api.google };
      await act(async () => nextRoot.render(h(AuthContext.Provider, {value:mockAuth}, h(MemoryRouter, {initialEntries:['/login?redirect=%2Fprofile']}, h(Routes,null,
        h(Route,{path:'/login',element:h(Page,{key:'login'})}),
        h(Route,{path:'/signup',element:h(Page,{key:'signup',mode:'signup'})})
      )))));
      await waitFor(() => button('Continue with Google'));
      await click(button('Continue with Google'));
      await waitFor(() => document.body.textContent.includes('Please sign up to log in.'));
      assert.match(document.body.textContent,/Please sign up to log in/);
      assert.ok(document.querySelector('a[href="/login?redirect=%2Fprofile"]'));
      assert.doesNotMatch(document.body.textContent,/Confirm your existing account/);
    } finally { await act(async () => nextRoot.unmount()); }
  } finally {
    await act(async () => root.unmount());
    await server.close();
    dom.window.close();
    globalThis.fetch = originalFetch;
    Date.now = originalNow;
    globalThis.IS_REACT_ACT_ENVIRONMENT = false;
  }
});
