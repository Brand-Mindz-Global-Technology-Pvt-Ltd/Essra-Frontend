import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import {
  liveDevelopmentProxy,
  localSessionCookie,
  upstreamSessionCookies,
} from '../config/developmentProxy.js';

test('development proxy preserves session protections while translating loopback cookies', () => {
  const expires = 'Tue, 08 Dec 2026 12:00:00 GMT';
  const local = localSessionCookie(
    `__Host-essra_session=opaque-token; Path=/; Expires=${expires}; HttpOnly; Secure; SameSite=Lax`,
  );
  assert.ok(local.startsWith('essra_dev_customer_session=opaque-token;'));
  assert.match(local, /HttpOnly/);
  assert.match(local, /SameSite=Lax/);
  assert.ok(local.includes(expires));
  assert.doesNotMatch(local, /;\s*Secure|Domain=/);
  assert.equal(
    upstreamSessionCookies(
      'essra_dev_customer_session=opaque-token; essra_dev_admin_session=admin-token; other=unchanged',
    ),
    '__Host-essra_session=opaque-token; __Host-essra_admin_session=admin-token; other=unchanged',
  );
  assert.equal(
    localSessionCookie('unrelated=value; Secure; HttpOnly'),
    'unrelated=value; Secure; HttpOnly',
  );
  assert.match(
    localSessionCookie(
      '__Host-essra_admin_session=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly; Secure; SameSite=Lax',
    ),
    /^essra_dev_admin_session=;.*1970.*HttpOnly/,
  );
});

test('development requests target the live HTTPS API with TLS verification', () => {
  const options = liveDevelopmentProxy();
  assert.equal(options.target, 'https://api.essrafoods.com');
  assert.equal(options.secure, true);
  const events = new EventEmitter();
  options.configure(events);
  const headers = {};
  events.emit(
    'proxyReq',
    {
      setHeader: (key, value) => {
        headers[key] = value;
      },
    },
    { headers: { cookie: 'essra_dev_customer_session=test-token' } },
  );
  assert.equal(headers.Origin, 'https://essrafoods.com');
  assert.equal(headers.Cookie, '__Host-essra_session=test-token');
});
