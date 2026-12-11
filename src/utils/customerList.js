export function customerDate(value) {
  if (!value) return 'Not recorded';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'Not recorded'
    : `${date.toISOString().slice(0, 10)} (UTC)`;
}

// Financial DTOs carry decimal strings. Keep display exact even beyond Number precision.
export function financialMoney(currency, value) {
  const match = String(value).match(/^(-?)(\d+)(?:\.(\d{1,2}))?$/);
  if (!match) return `${currency}: unavailable`;
  return `${currency} ${match[1]}${match[2].replace(/\B(?=(\d{3})+(?!\d))/g, ',')}.${(match[3] || '').padEnd(2, '0')}`;
}
export function customerPurchases(totals = []) {
  if (totals == null) return 'Unavailable ? financial history not verified';
  if (!totals.length) return 'No orders';
  return totals
    .map(({ currency, amount, limitation }) =>
      amount == null
        ? `${currency}: unavailable (${limitation || 'financial history incomplete'})`
        : financialMoney(currency, amount),
    )
    .join('; ');
}

export function downloadCustomerCsv(blob) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'essra-customers.csv';
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}
