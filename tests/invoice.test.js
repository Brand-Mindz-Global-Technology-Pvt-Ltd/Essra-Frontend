import { test } from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { printOrderInvoice } from '../src/utils/orderInvoice.js';

test('invoice prints saved order amounts and treats customer content as text', () => {
  const dom = new JSDOM('<body></body>');
  const originalDocument = globalThis.document;
  const originalTimeout = globalThis.setTimeout;
  globalThis.document = dom.window.document;
  globalThis.setTimeout = () => 0;
  const create = dom.window.document.createElement.bind(dom.window.document);
  let printed = false;
  dom.window.document.createElement = (tag) => {
    const node = create(tag);
    if (tag === 'iframe')
      Object.defineProperty(node, 'contentWindow', {
        value: {
          addEventListener() {},
          focus() {},
          print() {
            printed = true;
          },
        },
      });
    return node;
  };
  try {
    printOrderInvoice({
      invoiceNumber: 'INV-ESSRA-123',
      number: 'ESSRA-123',
      createdAt: '2026-12-09T00:00:00Z',
      status: 'pending',
      currency: 'INR',
      customer: '<script>bad()</script>',
      email: 'customer@example.invalid',
      paymentMethod: 'cash_on_delivery',
      paymentStatus: 'unpaid',
      total: 398,
      subtotal: 398,
      shipping: null,
      tax: null,
      discount: null,
      items: [
        { name: 'Samba Rava', quantity: 2, unitPrice: 199, lineTotal: 398 },
      ],
    });
    const invoice = document.querySelector('iframe').contentDocument;
    assert.equal(printed, true);
    assert.equal(invoice.querySelector('script'), null);
    assert.match(invoice.body.textContent, /<script>bad\(\)<\/script>/);
    assert.match(invoice.body.textContent, /Cash on delivery/);
    assert.match(invoice.body.textContent, /not a payment receipt/);
    assert.match(invoice.body.textContent, /398/);
    assert.equal(invoice.title, 'INV-ESSRA-123');
  } finally {
    globalThis.document = originalDocument;
    globalThis.setTimeout = originalTimeout;
    dom.window.close();
  }
});
