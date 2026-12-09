import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createInvoicePdf } from '../src/utils/orderInvoicePdf.js';

test('downloadable invoice is a PDF with an embedded currency font and paginated items', () => {
  const font = readFileSync(
    new URL(
      '../src/assets/fonts/invoice/NotoSans-Regular.ttf',
      import.meta.url,
    ),
  );
  const order = {
    number: 'ESSRA-123',
    invoiceNumber: 'INV-ESSRA-123',
    customer: 'Customer',
    email: 'customer@example.invalid',
    currency: 'INR',
    createdAt: '2026-12-09T00:00:00Z',
    status: 'pending',
    paymentStatus: 'unpaid',
    paymentMethod: 'cash_on_delivery',
    subtotal: 398,
    total: 398,
    shipping: null,
    tax: null,
    discount: null,
    items: [
      { name: 'Samba Rava', quantity: 2, unitPrice: 199, lineTotal: 398 },
    ],
  };
  const pdf = createInvoicePdf(order, font);
  assert.equal(pdf.getNumberOfPages(), 1);
  assert.match(pdf.output(), /^%PDF-/);
  assert.match(pdf.output(), /FontFile2/);
  const longInvoice = createInvoicePdf(
    {
      ...order,
      items: Array.from({ length: 80 }, (_, id) => ({
        ...order.items[0],
        name: `Product ${id} with a longer description that needs to wrap across lines`,
      })),
    },
    font,
  );
  assert.ok(longInvoice.getNumberOfPages() > 2);
  assert.match(longInvoice.output(), /^%PDF-/);
});
