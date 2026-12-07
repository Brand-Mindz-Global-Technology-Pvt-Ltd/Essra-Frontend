import { readFile, writeFile } from 'node:fs/promises';

const raw = process.argv[2] || process.env.VITE_SITE_URL;
if (!raw)
  throw new Error(
    'Supply the verified production origin: npm run seo:generate -- https://your-domain',
  );
const url = new URL(raw);
if (
  url.protocol !== 'https:' ||
  url.username ||
  url.password ||
  url.pathname !== '/' ||
  url.search ||
  url.hash
) {
  throw new Error(
    'Use a plain HTTPS origin without a path, credentials, query or fragment.',
  );
}
const origin = url.origin;
const policies = JSON.parse(
  await readFile(
    new URL('../src/data/policies.data.json', import.meta.url),
    'utf8',
  ),
);
const paths = [
  '/',
  '/about',
  '/contact',
  ...policies.map((page) => `/${page.slug}`),
];
const xmlOrigin = origin
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('"', '&quot;');
await writeFile(
  new URL('../public/robots.txt', import.meta.url),
  `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`,
);
await writeFile(
  new URL('../public/sitemap.xml', import.meta.url),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths.map((path) => `<url><loc>${xmlOrigin}${path}</loc></url>`).join('')}</urlset>\n`,
);
process.stdout.write(
  'Generated production robots.txt and sitemap.xml. Configure the same VITE_SITE_URL before building.\n',
);
