import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  API_BASE_URL,
  ADMIN_API_BASE_URL,
  resolveApiBase,
} from '../src/lib/http/config.js';

test('browser requests default directly to the live API, including local development', () => {
  assert.equal(API_BASE_URL, 'https://api.essrafoods.com/api/v1');
  assert.equal(ADMIN_API_BASE_URL, 'https://api.essrafoods.com/api/v1/admin');
});

test('relative paths and localhost API overrides cannot silently restore the proxy', () => {
  for (const value of [
    '/api/v1',
    'http://127.0.0.1:4000/api/v1',
    'https://localhost/api/v1',
  ])
    assert.throws(() => resolveApiBase(value, API_BASE_URL), /HTTPS|localhost/);
  assert.equal(
    resolveApiBase('https://api.essrafoods.com/api/v1/', API_BASE_URL),
    API_BASE_URL,
  );
});

test('explicit isolated testing accepts only loopback API URLs', () => {
  assert.equal(
    resolveApiBase('http://127.0.0.1:33318/api/v1', '', {
      allowLoopback: true,
    }),
    'http://127.0.0.1:33318/api/v1',
  );
  for (const value of [
    'https://api.essrafoods.com/api/v1',
    'http://192.168.1.2/api',
    'http://user:pass@127.0.0.1/api',
    'http://127.0.0.1/api?token=x',
  ])
    assert.throws(() => resolveApiBase(value, '', { allowLoopback: true }));
});
