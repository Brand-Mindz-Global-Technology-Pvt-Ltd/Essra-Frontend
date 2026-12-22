// Build a separate print document using text nodes so customer text cannot become HTML.
export function printOrderInvoice(order) {
  const frame = document.createElement('iframe');
  frame.title = 'Order invoice';
  frame.style.cssText = 'position:fixed;width:0;height:0;border:0';
  document.body.append(frame);
  const doc = frame.contentDocument;
  const style = doc.createElement('style');
  style.textContent =
    '@page{margin:20mm}body{font:14px Arial,sans-serif;color:#202020}h1{color:#6e2125}table{width:100%;border-collapse:collapse;margin:24px 0}th,td{padding:12px 8px;border-bottom:1px solid #ddd;text-align:left}p{line-height:1.6;overflow-wrap:anywhere}';
  doc.head.append(style);
  doc.title = order.invoiceNumber;
  const add = (tag, text) => {
    const node = doc.createElement(tag);
    node.textContent = text;
    doc.body.append(node);
    return node;
  };
  const money = (value) =>
    new Intl.NumberFormat('en', {
      style: 'currency',
      currency: order.currency,
    }).format(value);
  add('h1', 'ESSRA — Order invoice');
  add('p', `${order.invoiceNumber} | Order: ${order.number}`);
  add(
    'p',
    `Date: ${new Date(order.createdAt).toLocaleDateString()} | Status: ${order.status}`,
  );
  add('p', `Customer: ${order.customer} | ${order.email || 'Not provided'}`);
  const address = order.shippingAddress;
  if (address)
    add(
      'p',
      [
        'Deliver to:',
        address.recipient || address.name,
        address.line1 || address.address,
        address.line2,
        address.city,
        address.region,
        address.postalCode,
        address.country,
        address.phone,
      ]
        .filter(Boolean)
        .join(' · '),
    );
  if (order.billingAddress) {
    const billing = order.billingAddress;
    add(
      'p',
      [
        'Bill to:',
        billing.recipient || billing.name,
        billing.line1 || billing.address,
        billing.line2,
        billing.city,
        billing.region,
        billing.postalCode,
        billing.country,
        billing.phone,
      ]
        .filter(Boolean)
        .join(' / '),
    );
  }
  const table = add('table', '');
  const row = (values) => {
    const tr = doc.createElement('tr');
    for (const value of values) {
      const td = doc.createElement('td');
      td.textContent = String(value);
      tr.append(td);
    }
    table.append(tr);
  };
  row(['Product', 'Quantity', 'Unit price', 'Amount']);
  order.items.forEach((item) =>
    row([
      item.name,
      item.quantity,
      money(item.unitPrice),
      money(item.lineTotal),
    ]),
  );
  for (const [label, key] of [
    ['Subtotal', 'subtotal'],
    ['Shipping', 'shipping'],
    ['Tax', 'tax'],
    [order.couponCode ? `Discount (${order.couponCode})` : 'Discount', 'discount'],
  ])
    if (order[key] != null) add('p', `${label}: ${money(order[key])}`);
  add('h2', `Order total: ${money(order.total)}`);
  add(
    'p',
    `Payment: ${order.paymentMethod === 'cash_on_delivery' ? 'Cash on delivery' : order.paymentMethod || 'Not recorded'} | ${order.paymentStatus || 'Not recorded'}`,
  );
  if (order.paymentStatus !== 'paid')
    add(
      'p',
      'Payment has not been received. This invoice is not a payment receipt.',
    );
  if (order.tax == null) add('p', 'Tax breakdown has not been recorded.');
  frame.contentWindow.addEventListener('afterprint', () => frame.remove(), {
    once: true,
  });
  frame.contentWindow.focus();
  frame.contentWindow.print();
  setTimeout(() => frame.remove(), 60000);
}
