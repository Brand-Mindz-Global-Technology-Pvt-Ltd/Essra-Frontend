export const policyNavigation = [
  { key: 'privacy', title: 'Privacy Policy', path: '/privacy-policy' },
  { key: 'cookies', title: 'Cookie Policy', path: '/cookie-policy' },
  { key: 'terms', title: 'Terms & Conditions', path: '/terms-and-conditions' },
  {
    key: 'refund',
    title: 'Refund & Return Policy',
    path: '/refund-return-policy',
  },
  {
    key: 'shipping',
    title: 'Shipping & Delivery Policy',
    path: '/shipping-delivery-policy',
  },
  {
    key: 'cancellation',
    title: 'Cancellation Policy',
    path: '/cancellation-policy',
  },
];

export const policyPaths = Object.fromEntries(
  policyNavigation.map((page) => [page.key, page.path]),
);
policyPaths.returns = policyPaths.refund;
