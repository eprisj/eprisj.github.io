import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const setOf = (src, name) => {
  const m = new RegExp(`const ${name}\\s*=\\s*new Set\\(\\[([\\s\\S]*?)\\]\\)`).exec(src);
  assert.ok(m, `${name} not found`);
  return [...m[1].matchAll(/['"]([^'"]+)['"]/g)].map((x) => x[1]).sort();
};

// Чего редактор не знает, то он стирает из статьи при первой правке блока.
test('the editor keeps every tag and class the site renders', () => {
  const site = read('src/App.tsx'), admin = read('public/admin/app.js');
  assert.deepEqual(setOf(admin, '__RICH_TAGS'), setOf(site, 'RICH_ALLOWED_TAGS'));
  assert.deepEqual(setOf(admin, '__RICH_CLASSES'), setOf(site, 'RICH_ALLOWED_CLASSES'));
});
