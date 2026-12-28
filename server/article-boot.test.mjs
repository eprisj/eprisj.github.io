import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { articleBoot, CLASSES, LANG_BUTTON_ARTICLES, readMinutes } from '../scripts/article-boot.mjs';

const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf-8');

test('the prerendered article wears the classes of ArticleView, so nothing moves when the app takes over', () => {
  for (const [name, classes] of Object.entries(CLASSES)) assert.ok(app.includes(classes), `${name}: App.tsx has other classes now`);
});

test('the language button stands on the same articles as in the app', () => {
  const ids = [...app.match(/LANG_SWITCH_ARTICLES: Record<number, string\[\]> = \{([^}]*)\}/)[1].matchAll(/(\d+):/g)].map((m) => Number(m[1]));
  assert.deepEqual(LANG_BUTTON_ARTICLES, ids);
});

test('titles and text cannot add markup of their own', () => {
  const html = articleBoot({ id: 7, title: '<img src=x onerror=alert(1)>', category: 'Art', excerpt: 'A "b"', imageFocus: 'x;}"',
    imageUrl: 'https://x/y.jpg', content: [{ type: 'image', content: 'https://x/y.jpg' }, { type: 'text', content: 'One <script>alert(1)</script><b>two</b>' }] },
  { slug: 'a"b', author: 'A & B', imageUrl: 'https://x/y.jpg', origin: 'https://eprisjournal.com' });
  assert.ok(!html.includes('<img src=x'));
  assert.ok(!html.includes('alert(1)</script>'));
  assert.ok(html.includes('data-slug="a&quot;b"'));
  assert.ok(html.includes('A and B'));
  assert.ok(!html.includes('object-position'));
  assert.equal(html.match(/<h1/g).length, 1);
  assert.equal(html.match(/y\.jpg/g).length, 1, 'the cover is not repeated in the text');
});

test('reading time is counted as in the app', () => {
  assert.equal(readMinutes([{ type: 'text', content: 'w '.repeat(660) }, { type: 'image', content: 'u' }]), 3);
  assert.equal(readMinutes([]), 0);
});
