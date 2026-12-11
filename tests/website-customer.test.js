import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { JSDOM } from 'jsdom';
test('Section 2 UI uses verified mobile flow, saved shipping snapshots, real support feedback and consent', async () => {
  const dom = new JSDOM('<div id="root"></div>', {
    url: 'http://localhost/profile',
  });
  for (const key of ['window', 'document', 'navigator', 'HTMLElement'])
    Object.defineProperty(globalThis, key, {
      configurable: true,
      value: dom.window[key],
    });
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  globalThis.fetch = async () => ({
    ok: true,
    status: 200,
    json: async () => ({ data: { googleClientId: null } }),
  });
  const server = await createServer({
    server: { middlewareMode: true, hmr: false, ws: false },
    appType: 'custom',
  });
  const { createElement: h, act } = await import('react'),
    { createRoot } = await import('react-dom/client');
  const { default: MobileChange } = await server.ssrLoadModule(
    '/src/pages/Profile/MobileChange.jsx',
  );
  const { default: Checkout } = await server.ssrLoadModule(
    '/src/components/common/CheckoutPanel.jsx',
  );
  const { default: ProductIssue } = await server.ssrLoadModule(
    '/src/pages/Profile/ProductIssueForm.jsx',
  );
  const { default: GoogleRegistration } = await server.ssrLoadModule(
    '/src/pages/Auth/GoogleRegistration.jsx',
  );
  const { accountClient } = await server.ssrLoadModule(
    '/src/lib/http/accountClient.js',
  );
  const { AuthContext } = await server.ssrLoadModule(
    '/src/hooks/AuthContext.js',
  );
  const { ShopContext } = await server.ssrLoadModule(
    '/src/hooks/ShopContext.js',
  );
  const { MemoryRouter } = await import('react-router-dom');
  const root = createRoot(document.getElementById('root'));
  let saved = 0,
    startBody,
    verifyBody,
    googleBody,
    reportBody;
  const click = async (text) => {
    const button = [...document.querySelectorAll('button')].find(
      (b) => b.textContent.trim() === text,
    );
    assert.ok(button, text);
    await act(async () => button.click());
  };
  const fill = async (selector, value) =>
    act(async () => {
      const el = document.querySelector(selector),
        proto =
          el.tagName === 'TEXTAREA'
            ? dom.window.HTMLTextAreaElement.prototype
            : dom.window.HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, value);
      el.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
    });
  try {
    accountClient.mobileCapabilities = async () => ({ available: false });
    await act(async () =>
      root.render(h(MobileChange, { onSaved: () => saved++ })),
    );
    await click('Change Mobile Number');
    assert.match(document.body.textContent, /temporarily unavailable/);
    assert.equal(document.querySelector('input[type=tel]'), null);
    accountClient.mobileCapabilities = async () => ({ available: true });
    accountClient.startMobileChange = async (body) => {
      startBody = body;
      return {
        challengeId: 'local',
        expiresAt: new Date(Date.now() + 120000).toISOString(),
      };
    };
    accountClient.verifyMobileChange = async (body) => {
      verifyBody = body;
      return { saved: true };
    };
    await act(async () =>
      root.render(h(MobileChange, { key: 'enabled', onSaved: () => saved++ })),
    );
    await click('Change Mobile Number');
    await fill('input[type=tel]', '+4915112345680');
    await fill('input[type=password]', 'current-password');
    await click('Send SMS verification code');
    assert.equal(startBody.phone, '+4915112345680');
    assert.match(document.body.textContent, /Resending does not extend/);
    await fill('input[inputmode=numeric]', '123456');
    await click('Verify and save number');
    assert.deepEqual(verifyBody, { challengeId: 'local', otp: '123456' });
    assert.equal(saved, 1);
    const user = {
      id: 'user',
      name: 'Customer',
      email: 'customer@example.invalid',
      phone: '+4915112345678',
    };
    accountClient.profile = async () => ({
      user,
      addresses: [
        {
          id: 'ship',
          addressType: 'Shipping',
          isDefault: true,
          label: 'Home',
          recipient: 'Shipping Contact',
          phone: user.phone,
          line1: 'Saved Street',
          line2: 'Flat 3',
          landmark: 'Station',
          city: 'Berlin',
          region: 'Berlin',
          postalCode: '10115',
          country: 'DE',
        },
        {
          id: 'bill',
          addressType: 'Billing',
          label: 'Billing',
          line1: 'Not shipping',
        },
      ],
    });
    await act(async () =>
      root.render(
        h(
          MemoryRouter,
          null,
          h(
            AuthContext.Provider,
            { value: { user } },
            h(
              ShopContext.Provider,
              {
                value: {
                  cart: { rice: 1 },
                  products: [
                    {
                      id: 'rice',
                      name: 'Rice',
                      price: 199,
                      image: '/rice.png',
                    },
                  ],
                  clearCart() {},
                  reloadCatalog() {},
                },
              },
              h(Checkout, { onBack() {} }),
            ),
          ),
        ),
      ),
    );
    assert.equal(document.querySelector('select').value, 'ship');
    assert.equal(
      document.querySelector('[name=address]').value,
      'Saved Street, Flat 3, Station',
    );
    assert.equal(
      [...document.querySelectorAll('select option')].some(
        (o) => o.value === 'bill',
      ),
      false,
    );
    const itemId = '11111111-1111-4111-8111-111111111111';
    accountClient.reportIssue = async (_id, body) => {
      reportBody = body;
      throw Error('Support unavailable');
    };
    await act(async () =>
      root.render(
        h(ProductIssue, {
          order: { id: 'own-order', items: [{ id: itemId, name: 'Rice' }] },
        }),
      ),
    );
    await click('Report a product issue');
    await act(async () => {
      document.querySelector('select').value = itemId;
      document
        .querySelector('select')
        .dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    });
    await fill('textarea', 'Please review this product issue.');
    await act(async () =>
      document
        .querySelector('form')
        .dispatchEvent(
          new dom.window.Event('submit', { bubbles: true, cancelable: true }),
        ),
    );
    assert.match(
      document.querySelector('[role=alert]').textContent,
      /Support unavailable/,
    );
    assert.equal(document.querySelector('[role=status]'), null);
    accountClient.reportIssue = async () => ({
      reference: 'SUPPORT-LOCAL',
      message: 'Received for manual review.',
    });
    await act(async () =>
      document
        .querySelector('form')
        .dispatchEvent(
          new dom.window.Event('submit', { bubbles: true, cancelable: true }),
        ),
    );
    assert.equal(reportBody.itemId, itemId);
    assert.match(
      document.querySelector('[role=status]').textContent,
      /SUPPORT-LOCAL/,
    );
    await act(async () =>
      root.render(
        h(
          MemoryRouter,
          null,
          h(GoogleRegistration, {
            credential: 'memory-only-token',
            auth: {
              busy: false,
              google: async (body) => {
                googleBody = body;
              },
            },
            onSuccess() {},
            onCancel() {},
          }),
        ),
      ),
    );
    assert.equal(document.querySelector('input[type=checkbox]').required, true);
    assert.equal(document.querySelectorAll('a[target=_blank]').length, 2);
    await fill('input[autocomplete=name]', 'New Customer');
    await fill('input[type=tel]', user.phone);
    await act(async () =>
      document.querySelector('input[type=checkbox]').click(),
    );
    await act(async () =>
      document
        .querySelector('form')
        .dispatchEvent(
          new dom.window.Event('submit', { bubbles: true, cancelable: true }),
        ),
    );
    assert.equal(googleBody.consentAccepted, true);
    assert.equal(googleBody.name, 'New Customer');
  } finally {
    await act(async () => root.unmount());
    await server.close();
    dom.window.close();
  }
});
