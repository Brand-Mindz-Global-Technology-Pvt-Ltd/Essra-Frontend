export function filterProducts(
  products,
  { query = '', category = '', tab = '' } = {},
) {
  const normalizedQuery = query.trim().toLocaleLowerCase('en-IN');
  return products.filter(
    (product) =>
      (!normalizedQuery ||
        `${product.name} ${product.category}`
          .toLocaleLowerCase('en-IN')
          .includes(normalizedQuery)) &&
      (!category || product.category === category) &&
      (!tab || product.tabs.includes(tab)),
  );
}

export function formatPrice(price) {
  return typeof price === 'number' && Number.isFinite(price)
    ? new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      }).format(price)
    : 'Price to be confirmed';
}

export function pricePerKg(product) {
  const match = /^(\d+(?:\.\d+)?)\s*(kg|g)$/i.exec(product.weight || '');
  if (!match || Number(match[1]) <= 0) return null;
  return (
    product.price /
    (Number(match[1]) * (match[2].toLowerCase() === 'kg' ? 1 : 0.001))
  );
}
