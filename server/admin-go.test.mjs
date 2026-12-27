/* Поиск картинок в админке (public/admin/go.js): подписи, имена, адреса файлов.
   Запуск: node --test server/admin-go.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const box = { window: {} };
vm.runInNewContext(readFileSync(new URL('../public/admin/go.js', import.meta.url), 'utf8'), box);
const { captionOf, sourceOf, fileNameOf, pathsOf, namesIn } = box.window.eprisGoText;
const open = { kind: 'open', label: 'CC0' };

test('подпись музея: автор, название, год, техника, музей с городом', () => {
  assert.equal(captionOf({ source: 'nga', creator: 'Johannes Vermeer', title: 'A Lady Writing', date: 'c. 1665', medium: 'oil on canvas', institution: 'National Gallery of Art, Washington', credit: 'National Gallery of Art, Washington', licence: open }),
    'Johannes Vermeer, A Lady Writing, c. 1665. Oil on canvas. National Gallery of Art, Washington.');
  assert.equal(captionOf({ source: 'rijks', creator: 'Johannes Vermeer', title: 'The Milkmaid', date: 'c. 1660', institution: 'Rijksmuseum', credit: 'Rijksmuseum, Amsterdam', licence: open }),
    'Johannes Vermeer, The Milkmaid, c. 1660. Rijksmuseum, Amsterdam.');
});
test('наш музей: в подписи настоящий владелец картины', () => {
  assert.equal(captionOf({ source: 'museum', creator: 'Johannes Vermeer', title: 'The Little Street', date: 'c. 1658', medium: 'Oil on canvas', institution: 'EPRIS Museum', credit: 'Johannes Vermeer. Rijksmuseum, Amsterdam, Open Access, Public domain', licence: open }),
    'Johannes Vermeer, The Little Street, c. 1658. Oil on canvas. Rijksmuseum, Amsterdam.');
});
test('снимок из нашей же статьи: прежняя подпись без приписки', () => {
  assert.equal(captionOf({ source: 'epris', caption: 'Zurbarán, Saint Casilda. Museo Thyssen, Madrid.. Published in EPRIS Journal, “The Dog”.', licence: { kind: 'press' } }), 'Zurbarán, Saint Casilda. Museo Thyssen, Madrid.');
});
test('фото прессы и CC BY: берём готовую строку с автором снимка', () => {
  assert.equal(captionOf({ source: 'openverse', caption: 'Tower. Photo: Ann / Flickr, CC BY 2.0.', licence: { kind: 'open', label: 'CC BY 2.0' } }), 'Tower. Photo: Ann / Flickr, CC BY 2.0.');
  assert.equal(captionOf({ source: 'exhibitions', caption: 'Show, DIMIN, New York. Courtesy DIMIN..', licence: { kind: 'press' } }), 'Show, DIMIN, New York. Courtesy DIMIN.');
});
test('видимая ссылка на источник только там, где её требует лицензия', () => {
  assert.equal(sourceOf({ page: 'https://flickr.com/1', licence: { label: 'CC BY-SA 4.0' } }), 'https://flickr.com/1');
  assert.equal(sourceOf({ page: 'https://nga.gov/1', licence: { label: 'CC0' } }), '');
});
test('гигапиксели просим уменьшенными, свой сервер Go – запасной путь', () => {
  const urls = pathsOf({ full: 'https://a.org/iiif/x/full/full/0/default.jpg', view: 'https://a.org/iiif/x/full/!1600,1600/0/default.jpg', dl: 'sig' }, 2000);
  assert.match(decodeURIComponent(urls[0]), /\/full\/!2000,2000\/0/);
  assert.ok(urls.some((u) => u.startsWith('https://go.eprisjournal.com/api/download')));
  assert.equal(pathsOf({ full: 'https://a.org/x.jpg', view: 'https://a.org/x.jpg' }, 2000).length, 1);
});
test('имя файла латиницей', () => {
  assert.equal(fileNameOf({ creator: 'Francisco de Zurbarán', title: 'Agnus Dei' }), 'francisco-de-zurbaran-agnus-dei.webp');
  assert.equal(fileNameOf({ title: '睡蓮' }), 'picture.webp');
});
test('имена из статьи становятся запросами', () => {
  const names = Array.from(namesIn({ title: 'Zurbarán at the Louvre', content: [
    { type: 'text', content: '<p>The Francisco de Zurbarán show opens. Francisco de Zurbarán’s lamb.</p>' },
    { type: 'image', content: 'https://x/Some Name.jpg', caption: 'Juan Sánchez Cotán, Quince. National Gallery of Art' }] }));
  assert.equal(names[0], 'Francisco de Zurbarán');
  assert.ok(names.includes('Juan Sánchez Cotán'));
  assert.ok(!names.some((n) => /Gallery/.test(n)));
});
