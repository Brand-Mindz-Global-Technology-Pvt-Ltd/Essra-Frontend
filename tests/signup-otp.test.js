import { test } from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

test('signup waits for email OTP and starts a session only after successful verification', async () => {
  const dom = new JSDOM('<div id="root"></div>', {
    url: 'http://localhost/signup',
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
  const challenge = {
    verificationRequired: true,
    challengeId: '11111111-1111-4111-8111-111111111111',
    email: 'otp@example.invalid',
    expiresAt: new Date(Date.now() + 600000).toISOString(),
    resendAfterSeconds: 0,
  };
  let verifyCalls = 0,
    resendCalls = 0;
  const api = {
    me: async () => {
      throw Object.assign(Error('Signed out'), { status: 401 });
    },
    signup: async () => challenge,
    resendSignup: async () => {
      resendCalls++;
      return { ...challenge, resendAfterSeconds: 60 };
    },
    verifySignup: async (input) => {
      verifyCalls++;
      if (input.otp !== '654321')
        throw Error('The verification code is incorrect.');
      return {
        user: {
          id: 'verified-user',
          name: 'Verified Customer',
          email: challenge.email,
        },
        csrfToken: 'verified-csrf',
      };
    },
  };
  const root = createRoot(document.getElementById('root'));
  const click = async (text) => {
    const button = [...document.querySelectorAll('button')].find(
      (button) => button.textContent.trim() === text,
    );
    assert.ok(button, text);
    await act(async () => button.click());
  };
  const fill = async (input, value) => {
    await act(async () => {
      Object.getOwnPropertyDescriptor(
        dom.window.HTMLInputElement.prototype,
        'value',
      ).set.call(input, value);
      input.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
    });
  };
  try {
    await act(async () =>
      root.render(
        h(
          MemoryRouter,
          { initialEntries: ['/signup'] },
          h(
            AuthProvider,
            { api },
            h(
              Routes,
              null,
              h(Route, {
                path: '/signup',
                element: h(AuthPage, { mode: 'signup' }),
              }),
              h(Route, { path: '/', element: h('h1', null, 'Signed in home') }),
            ),
          ),
        ),
      ),
    );
    await click('Sign up with your details');
    await act(async () =>
      document.querySelector('[name="consentAccepted"]').click(),
    );
    for (const [name, value] of Object.entries({
      name: 'Verified Customer',
      email: challenge.email,
      phone: '+4915112345678',
      password: 'test-long-password-123',
      confirmPassword: 'test-long-password-123',
    }))
      await fill(document.querySelector(`[name="${name}"]`), value);
    await act(async () =>
      document
        .querySelector('.auth-form')
        .dispatchEvent(
          new dom.window.Event('submit', { bubbles: true, cancelable: true }),
        ),
    );
    assert.equal(document.querySelector('.auth-account'), null);
    assert.ok(document.querySelector('form[aria-label="Email verification"]'));
    assert.equal(document.querySelector('[name="password"]'), null);
    assert.equal(document.activeElement.name, 'otp');
    await click('Resend code');
    assert.equal(resendCalls, 1);
    assert.ok(
      [...document.querySelectorAll('button')].find((button) =>
        button.textContent.includes('Resend code in'),
      ).disabled,
    );
    await fill(document.querySelector('[name="otp"]'), '111111');
    await act(async () =>
      document
        .querySelector('form[aria-label="Email verification"]')
        .dispatchEvent(
          new dom.window.Event('submit', { bubbles: true, cancelable: true }),
        ),
    );
    assert.match(
      document.querySelector('[role="alert"]').textContent,
      /incorrect/,
    );
    assert.equal(document.querySelector('.auth-account'), null);
    await fill(document.querySelector('[name="otp"]'), '654321');
    await act(async () =>
      document
        .querySelector('form[aria-label="Email verification"]')
        .dispatchEvent(
          new dom.window.Event('submit', { bubbles: true, cancelable: true }),
        ),
    );
    assert.equal(verifyCalls, 2);
    assert.match(document.querySelector('h1').textContent, /Signed in home/);
  } finally {
    await act(async () => root.unmount());
    await server.close();
    dom.window.close();
  }
});
