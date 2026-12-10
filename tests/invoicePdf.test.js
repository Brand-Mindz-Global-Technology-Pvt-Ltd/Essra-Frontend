import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  readFileSync,
  mkdtempSync,
  existsSync,
  unlinkSync,
  rmdirSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  createInvoicePdf,
  downloadOrderInvoice,
} from '../src/utils/orderInvoicePdf.js';

test('invoice download saves a real PDF for an offline customer without email', async () => {
  const font = readFileSync(
    new URL(
      '../src/assets/fonts/invoice/NotoSans-Regular.ttf',
      import.meta.url,
    ),
  );
  const originalFetch = globalThis.fetch,
    originalDirectory = process.cwd();
  const directory = mkdtempSync(join(tmpdir(), 'essra-invoice-'));
  const filename = join(directory, 'INV-OFFLINE.pdf');
  globalThis.fetch = async () => ({ ok: true, arrayBuffer: async () => font });
  try {
    process.chdir(directory);
    await downloadOrderInvoice({
      number: 'OFFLINE',
      invoiceNumber: 'INV-OFFLINE',
      customer: 'Offline customer',
      email: null,
      currency: 'INR',
      total: 100.1,
      status: 'pending',
      paymentStatus: 'unpaid',
      paymentMethod: 'cash_on_delivery',
      createdAt: '2026-01-01T00:00:00Z',
      items: [],
    });
    assert.match(readFileSync(filename, 'latin1'), /^%PDF-/);
  } finally {
    process.chdir(originalDirectory);
    globalThis.fetch = originalFetch;
    if (existsSync(filename)) unlinkSync(filename);
    rmdirSync(directory);
  }
});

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
