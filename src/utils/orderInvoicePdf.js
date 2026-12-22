import { jsPDF } from 'jspdf';
const clean = (value) =>
  Array.from(String(value ?? 'Not recorded'), (char) =>
    char.charCodeAt(0) < 32 || char.charCodeAt(0) === 127 ? ' ' : char,
  ).join('');
export function createInvoicePdf(order, fontBytes) {
  const pdf = new jsPDF({ unit: 'mm', format: 'a4' });
  let binary = '';
  for (const byte of new Uint8Array(fontBytes))
    binary += String.fromCharCode(byte);
  pdf.addFileToVFS('NotoSans.ttf', btoa(binary));
  pdf.addFont('NotoSans.ttf', 'Invoice', 'normal');
  pdf.setFont('Invoice');
  pdf.setFontSize(10);
  pdf.setProperties({
    title: clean(order.invoiceNumber),
    subject: 'ESSRA order invoice',
    author: 'ESSRA',
  });
  let y = 22;
  const ensure = (height) => {
    if (y + height > 275) {
      pdf.addPage();
      y = 22;
    }
  };
  const text = (value, size = 10, color = '#202020') => {
    pdf.setFontSize(size);
    pdf.setTextColor(color);
    for (const line of pdf.splitTextToSize(clean(value), 174)) {
      ensure(6);
      pdf.text(line, 18, y);
      y += 6;
    }
  };
  const section = (title) => {
    y += 5;
    text(title, 13, '#6e2125');
    y += 2;
  };
  const money = (value) =>
    value == null
      ? 'Not recorded'
      : new Intl.NumberFormat('en', {
          style: 'currency',
          currency: order.currency,
        }).format(value);
  text('ESSRA', 22, '#6e2125');
  y += 3;
  text('ORDER INVOICE', 14);
  text(order.invoiceNumber);
  text(`Order: ${order.number}`);
  text(`Placed: ${new Date(order.createdAt).toLocaleString('en-GB')}`);
  text(
    `Order status: ${order.status} | Payment: ${order.paymentStatus || 'Not recorded'}`,
  );
  section('Customer & delivery');
  text(`${order.customer} | ${order.email || 'Not provided'}`);
  const address = order.shippingAddress;
  if (address)
    for (const line of [
      address.recipient || address.name,
      address.line1 || address.address,
      address.line2,
      [address.city, address.region, address.postalCode]
        .filter(Boolean)
        .join(', '),
      address.country,
      address.phone,
      address.email,
    ].filter(Boolean))
      text(line);
  else text('Delivery address not recorded.');
  if (order.billingAddress) {
    section('Billing address');
    const billing = order.billingAddress;
    for (const line of [
      billing.recipient || billing.name,
      billing.line1 || billing.address,
      billing.line2,
      [billing.city, billing.region, billing.postalCode]
        .filter(Boolean)
        .join(', '),
      billing.country,
      billing.phone,
      billing.email,
    ].filter(Boolean))
      text(line);
  }
  section('Products ordered');
  const header = () => {
    ensure(10);
    pdf.setFillColor('#f6f3ee');
    pdf.rect(18, y - 4, 174, 9, 'F');
    pdf.setFontSize(9);
    pdf.setTextColor('#202020');
    ['Product', 'Qty', 'Unit price', 'Line total'].forEach((value, index) =>
      pdf.text(value, [20, 112, 132, 166][index], y),
    );
    y += 10;
  };
  header();
  for (const item of order.items) {
    pdf.setFontSize(9);
    const name = pdf.splitTextToSize(clean(item.name), 86);
    const code = item.sku || item.productId;
    const detail = code
      ? pdf.splitTextToSize(`SKU / ID: ${clean(code)}`, 86)
      : [];
    const height = Math.max(10, (name.length + detail.length) * 5 + 5);
    if (y + height > 275) {
      pdf.addPage();
      y = 22;
      header();
    }
    pdf.setTextColor('#202020');
    pdf.text([...name, ...detail], 20, y, { lineHeightFactor: 1.5 });
    pdf.text(clean(item.quantity), 112, y);
    pdf.text(money(item.unitPrice), 132, y);
    pdf.text(money(item.lineTotal), 166, y);
    y += height;
    pdf.setDrawColor('#e5dfd5');
    pdf.line(18, y - 3, 192, y - 3);
  }
  section('Price breakdown');
  for (const [title, key] of [
    ['Subtotal', 'subtotal'],
    ['Shipping', 'shipping'],
    ['Tax', 'tax'],
    [order.couponCode ? `Discount (${order.couponCode})` : 'Discount', 'discount'],
  ])
    text(`${title}: ${money(order[key])}`);
  text(`Order total: ${money(order.total)}`, 14, '#6e2125');
  section('Payment & delivery status');
  text(
    `Payment method: ${order.paymentMethod === 'cash_on_delivery' ? 'Cash on delivery' : order.paymentMethod || 'Not recorded'}`,
  );
  if (order.trackingNumber) text(`Tracking: ${order.trackingNumber}`);
  if (order.paymentStatus !== 'paid')
    text(
      'Payment has not been received. This invoice is not a payment receipt.',
    );
  if (order.tax == null) text('Tax breakdown has not been recorded.');
  const pages = pdf.getNumberOfPages();
  for (let page = 1; page <= pages; page++) {
    pdf.setPage(page);
    pdf.setFontSize(8);
    pdf.setTextColor('#777777');
    pdf.text(
      `ESSRA | ${clean(order.invoiceNumber)} | Page ${page} of ${pages}`,
      18,
      287,
    );
  }
  return pdf;
}
export async function downloadOrderInvoice(order) {
  const response = await fetch(
    new URL('../assets/fonts/invoice/NotoSans-Regular.ttf', import.meta.url),
  );
  if (!response.ok) throw new Error('Invoice font unavailable');
  const pdf = createInvoicePdf(order, await response.arrayBuffer());
  pdf.save(
    `${String(order.invoiceNumber).replace(/[^a-zA-Z0-9_-]/g, '_')}.pdf`,
  );
}
