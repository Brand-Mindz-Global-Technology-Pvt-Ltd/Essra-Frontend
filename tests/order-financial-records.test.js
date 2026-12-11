import { test } from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';
test('order details record existing financial evidence, reconcile coverage and show exact net/refund amounts', async () => {
  const dom = new JSDOM('<div id="root"></div>', {
    url: 'http://localhost/admin',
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
  const vite = await createServer({
    server: { middlewareMode: true, hmr: false, ws: false },
    appType: 'custom',
  });
  const { createElement: h, act } = await import('react');
  const { createRoot } = await import('react-dom/client');
  const { default: Panel } = await vite.ssrLoadModule(
    '/src/components/admin/OrderFinancialRecords.jsx',
  );
  const { adminClient } = await vite.ssrLoadModule(
    '/src/lib/http/adminClient.js',
  );
  const original = {};
  for (const key of [
    'orderFinancials',
    'recordOrderFinancial',
    'updateOrderFinancial',
    'reconcileOrderFinancial',
  ])
    original[key] = adminClient[key];
  let records = [],
    complete = false,
    net = '0.00',
    refunded = '0.00',
    gross = '0.00',
    writes = 0,
    updates = 0,
    events = 0;
  const notify = () => events++;
  window.addEventListener('essra:customer-financial-updated', notify);
  adminClient.orderFinancials = async () => ({
    records,
    totals: {
      grossPaidAmount: complete ? gross : null,
      refundedAmount: complete ? refunded : null,
      netSpend: complete ? net : null,
    },
    reconciliation: { complete, verifiedBy: 'ESSRA Admin' },
  });
  adminClient.recordOrderFinancial = async (id, body) => {
    assert.equal(id, 'order');
    assert.equal(body.currency, 'INR');
    assert.equal(typeof body.amount, 'string');
    assert.equal('source' in body, false);
    assert.match(body.transactionAt, /Z$/);
    writes++;
    records = [
      ...records,
      { ...body, id: 'record-' + writes, updatedBy: 'ESSRA Admin' },
    ];
    if (body.kind === 'Payment') {
      gross = '10.10';
      net = '10.10';
    } else if (body.status === 'Completed') {
      refunded = '2.20';
      net = '7.90';
    }
    return records.at(-1);
  };
  adminClient.updateOrderFinancial = async (id, record, body) => {
    updates++;
    assert.equal(id, 'order');
    assert.equal(record, 'record-3');
    assert.deepEqual(Object.keys(body).sort(), [
      'evidenceReference',
      'status',
      'transactionAt',
    ]);
    records = records.map((row) =>
      row.id === record ? { ...row, status: body.status } : row,
    );
  };
  adminClient.reconcileOrderFinancial = async (id, body) => {
    assert.equal(id, 'order');
    assert.ok(body.evidenceReference);
    complete = body.complete;
  };
  const root = createRoot(document.getElementById('root'));
  const settle = () =>
    act(async () => {
      await new Promise((r) => setTimeout(r, 30));
    });
  const fill = async (name, value) =>
    act(async () => {
      const node = document.querySelector('[name="' + name + '"]');
      if (node.tagName === 'SELECT') {
        node.value = value;
        node.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
      } else {
        Object.getOwnPropertyDescriptor(
          dom.window.HTMLInputElement.prototype,
          'value',
        ).set.call(node, value);
        node.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
      }
    });
  const button = (text) =>
    [...document.querySelectorAll('button')].find(
      (node) => node.textContent === text,
    );
  const submit = () =>
    act(async () =>
      document
        .querySelector('form')
        .dispatchEvent(
          new dom.window.Event('submit', { bubbles: true, cancelable: true }),
        ),
    );
  try {
    await act(async () =>
      root.render(h(Panel, { order: { id: 'order', currency: 'INR' } })),
    );
    await act(async () => {
      document.querySelector('details').open = true;
      document
        .querySelector('details')
        .dispatchEvent(new dom.window.Event('toggle'));
    });
    await settle();
    assert.match(
      document.body.textContent,
      /Unavailable.*financial history incomplete/,
    );
    assert.match(
      document.body.textContent,
      /do not collect payments or issue refunds/,
    );
    async function enter(kind, amount, status, reference) {
      await fill('kind', kind);
      await fill('status', status);
      await fill('reference', reference);
      await fill('amount', amount);
      await fill('transactionAt', '2026-01-01T12:00:00');
      await fill('evidenceReference', 'Verified receipt');
      await submit();
      await settle();
    }
    await enter('Payment', '10.10', 'Completed', 'P1');
    assert.equal(writes, 1);
    assert.match(
      document.body.textContent,
      /No payment or refund was initiated/,
    );
    const evidenceInput = [...document.querySelectorAll('input')].find(
      (node) => !node.name,
    );
    await act(async () => {
      Object.getOwnPropertyDescriptor(
        dom.window.HTMLInputElement.prototype,
        'value',
      ).set.call(evidenceInput, 'Full history reviewed');
      evidenceInput.dispatchEvent(
        new dom.window.Event('input', { bubbles: true }),
      );
    });
    await act(async () => button('Confirm financial history complete').click());
    await settle();
    assert.match(document.body.textContent, /INR 10.10/);
    await enter('Refund', '2.20', 'Completed', 'R1');
    assert.match(document.body.textContent, /INR 7.90/);
    assert.match(document.body.textContent, /INR 2.20/);
    await enter('Refund', '1.00', 'Pending', 'R2');
    await act(async () => button('Update pending record').click());
    await fill('status', 'Failed');
    await submit();
    await settle();
    assert.equal(updates, 1);
    assert.ok(events >= 5);
  } finally {
    await act(async () => root.unmount());
    await vite.close();
    for (const [key, value] of Object.entries(original))
      adminClient[key] = value;
    window.removeEventListener('essra:customer-financial-updated', notify);
    dom.window.close();
    globalThis.IS_REACT_ACT_ENVIRONMENT = false;
  }
});
