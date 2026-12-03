import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateAuth } from '../src/utils/authValidation.js';

test('signup validates required fields, international phone numbers, email and matching passwords', () => {
  assert.equal(Object.keys(validateAuth({}, true)).length, 5);
  const values = {
    name: 'Vignesh Kumar',
    phone: '+91 98765 43210',
    email: 'hello@example.com',
    password: 'a long passphrase',
    confirmPassword: 'a long passphrase',
  };
  assert.deepEqual(validateAuth(values, true), {});
  assert.ok(validateAuth({ ...values, phone: 'not a phone' }, true).phone);
  assert.ok(validateAuth({ ...values, email: 'hello@' }, true).email);
  assert.ok(validateAuth({ ...values, password: 'short' }, true).password);
  assert.ok(
    validateAuth({ ...values, confirmPassword: 'different password' }, true)
      .confirmPassword,
  );
  assert.deepEqual(
    validateAuth(
      { ...values, name: 'முருகன்', phone: '+49 (151) 123-4567' },
      true,
    ),
    {},
  );
});

test('login accepts existing passwords without imposing signup password rules', () => {
  assert.deepEqual(
    validateAuth({ username: 'hello@example.com', password: 'old123' }, false),
    {},
  );
  assert.equal(Object.keys(validateAuth({}, false)).length, 2);
});
