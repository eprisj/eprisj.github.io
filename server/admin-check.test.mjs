/* Правила «Проверить» в админке (public/admin/check.js). Запуск: node --test server/admin-check.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const box = { window: {} };
vm.runInNewContext(readFileSync(new URL('../public/admin/check.js', import.meta.url), 'utf8'), box);
const { check, fix, cleanUrl, photosOf } = box.window.eprisCheck;
const good = (content = []) => ({
  id: 1, title: 'T', author: 'A', excerpt: 'Short.', imageUrl: 'https://x/c.jpg',
  content: [{ type: 'text', content: '<p>Plain text here.</p>' }, ...content],
});
const texts = (entry) => Array.from(check(entry), (f) => f.text);

test('готовый материал замечаний не получает', () => {
  assert.deepEqual(texts(good([{ type: 'image', content: 'https://x/1.jpg', caption: 'One' }])), []);
});

test('без обложки, описания и текста выпускать нельзя', () => {
  const found = check({ id: 1, title: 'T', author: 'A', excerpt: '', content: [] });
  assert.deepEqual(Array.from(found, (f) => f.level), ['stop', 'stop', 'stop']);
});

test('слово из заголовка в imageSeed обложкой не считается', () => {
  assert.deepEqual(texts({ ...good(), imageUrl: '', imageSeed: 'mark-rothko' }), ['Нет обложки']);
});

test('у обзора краткого описания нет, и это не ошибка', () => {
  const review = good();
  delete review.excerpt;
  review.verdict = 'V';
  assert.deepEqual(texts(review), []);
});

test('находит повтор слова, но не грамматичное had had', () => {
  assert.match(texts(good([{ type: 'text', content: 'He gave her her first show.' }]))[0], /her her/);
  assert.deepEqual(texts(good([{ type: 'text', content: 'She had had enough. So-so so far.' }])), []);
});

test('автоправка трогает текст, но не адреса и не исходную запись', () => {
  const entry = good([{ type: 'text', content: '<p>Two  spaces , <em>and</em> <a href="https://x/a  b?utm_source=q&amp;id=2">link</a>.</p>' }]);
  const before = JSON.stringify(entry);
  const next = fix(entry);
  assert.equal(next.content[1].content, '<p>Two spaces, and <a href="https://x/a  b?id=2">link</a>.</p>');
  assert.equal(JSON.stringify(entry), before);
  assert.equal(check(next).filter((f) => f.fix).length, 0);
});

test('многоточие и дробь после пробела не считаются ошибкой', () => {
  assert.deepEqual(texts(good([{ type: 'text', content: 'Wait ... then .5 more' }])), []);
});

test('рекламный хвост снимается, остальной адрес цел', () => {
  assert.equal(cleanUrl('https://a.b/c?utm_medium=x&p=1&fbclid=2#top'), 'https://a.b/c?p=1#top');
  assert.equal(cleanUrl('https://a.b/c?igsh=1'), 'https://a.b/c');
  assert.equal(cleanUrl('https://a.b/c?p=1&q='), 'https://a.b/c?p=1&q=');
});

test('фото собираются из обложки, блоков и галерей', () => {
  const list = photosOf(good([{ type: 'gallery', content: ['a', 'b'] }, { type: 'image', content: 'c' }]));
  assert.deepEqual(Array.from(list, (p) => `${p.url}:${p.block}`), ['https://x/c.jpg:-1', 'a:1', 'b:1', 'c:2']);
});

test('картинка из сети: права надо подтвердить, вписанный источник снимает замечание', () => {
  const pic = { type: 'image', content: 'https://x/1.jpg', caption: 'One', origin: { url: 'https://y/1.jpg', href: '', variant: 'web' } };
  assert.deepEqual(texts(good([pic])), ['Права на фото не подтверждены']);
  assert.deepEqual(texts(good([{ ...pic, credit: 'Courtesy the artist' }])), []);
  assert.deepEqual(texts(good([{ ...pic, origin: { ...pic.origin, variant: 'open' } }])), []);
});
