export function customerDate(value) {
  if (!value) return 'Not recorded';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'Not recorded'
    : `${date.toISOString().slice(0, 10)} (UTC)`;
}

export function customerPurchases(totals = []) {
  if (!totals.length) return 'No recorded paid purchases';
  return totals
    .map(({ currency, amount }) => {
      if (amount == null)
        return `${currency}: unavailable (refund amount unknown)`;
      try {
        return new Intl.NumberFormat('en', {
          style: 'currency',
          currency,
          currencyDisplay: 'code',
        }).format(amount);
      } catch {
        return `${currency} ${amount}`;
      }
    })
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
