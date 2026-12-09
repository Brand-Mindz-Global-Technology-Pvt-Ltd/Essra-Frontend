import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';

test('browser source excludes server dependencies and private environment settings', async () => {
  const serverPackages = [
    'express',
    'mysql2',
    'nodemailer',
    'google-auth-library',
    'cookie-parser',
  ];
  const manifest = JSON.parse(
    await readFile(new URL('../package.json', import.meta.url), 'utf8'),
  );
  for (const name of serverPackages)
    assert.equal(
      manifest.dependencies?.[name],
      undefined,
      `${name} belongs in Essra-Backend`,
    );
  async function inspect(directory) {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      const file = new URL(
        entry.name + (entry.isDirectory() ? '/' : ''),
        directory,
      );
      if (entry.isDirectory()) {
        await inspect(file);
        continue;
      }
      if (!/\.[cm]?[jt]sx?$/.test(entry.name)) continue;
      const source = await readFile(file, 'utf8');
      assert.doesNotMatch(
        source,
        /(?:from\s*|import\s*\(\s*|require\s*\(\s*)['"](?:express|mysql2|nodemailer|google-auth-library|cookie-parser|node:(?:fs|http|https|net|child_process))(?:[/'"])/,
        `${file.pathname}: server modules belong in Essra-Backend`,
      );
      assert.doesNotMatch(
        source,
        /(?:process\.env|import\.meta\.env)(?:\?\.)?\.(?:DB_PASSWORD|SMTP_PASSWORD|GOOGLE_CLIENT_SECRET)\b/,
        `${file.pathname}: private credentials belong in Essra-Backend`,
      );
    }
  }
  await inspect(new URL('../src/', import.meta.url));
});
