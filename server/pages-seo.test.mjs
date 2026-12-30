/* The page generator on a small journal of its own: dates, news tags, neighbours and heads of the pages search
   engines read. The generator runs as on the server, into a folder of its own. */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { nearest } from '../scripts/related.mjs';
import { onView } from '../scripts/on-view.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const ago = (hours) => new Date(Date.now() - hours * 36e5).toISOString();
const piece = (id, title, tags, more = {}) => ({ id, title, slug: title.toLowerCase().replace(/[^a-z0-9]+/g, '-'), category: 'Art',
  excerpt: `${title} in a line.`, imageUrl: `https://api.eprisjournal.com/uploads/p${id}.jpg`, tags, author: 'A Person',
  publishedAt: ago(24 * 30 + id), content: [{ type: 'text', content: 'Words.' }], ...more });
const journal = {
  articles: [
    piece(1, 'Snow in Painting', ['painting', 'snow', 'Paris'], { publishedAt: ago(5), updatedAt: ago(24 * 12) }),
    piece(2, 'Glass Houses', ['architecture', 'glass', 'Paris']),
    piece(3, 'A Winter Room', ['interiors', 'snow', 'Paris'], { updatedAt: ago(1) }),
    piece(4, 'Bridges', ['engineering']),
    piece(5, 'Not Yet', ['Paris'], { publishAt: new Date(Date.now() + 9e7).toISOString(), publishedAt: undefined }),
    piece(6, 'Hidden Draft', ['Paris'], { draft: true }),
  ],
  reviews: [{ ...piece(1, 'Lunch by the Seine', []), subject: 'A café · Paris', verdict: 'Good.' }, { ...piece(2, 'Dinner in Snow', []), subject: 'A hut', verdict: 'Cold.' }],
  authors: [], site: {}, issues: [],
};
const daily = { articles: [piece(1, 'Snow Crystals', ['snow'], { publishedAt: ago(3) }), piece(2, 'Old Lamps', ['Paris', 'lighting'])], authors: [] };

let dir;
const read = (path) => readFileSync(join(dir, 'dist', path), 'utf-8');
before(() => {
  dir = mkdtempSync(join(tmpdir(), 'epris-pages-'));
  mkdirSync(join(dir, 'dist'));
  writeFileSync(join(dir, 'dist', 'index.html'), '<!doctype html><html><head><title>EPRIS</title></head><body><div id="root"></div></body></html>');
  writeFileSync(join(dir, 'j.json'), JSON.stringify(journal));
  writeFileSync(join(dir, 'd.json'), JSON.stringify(daily));
  const run = spawnSync(process.execPath, [join(root, 'scripts/generate-og-pages.mjs')], { encoding: 'utf-8',
    env: { ...process.env, EPRIS_DIST_DIR: join(dir, 'dist'), EPRIS_CONTENT_PATH: join(dir, 'j.json'), EPRIS_DAILY_CONTENT_PATH: join(dir, 'd.json') } });
  assert.equal(run.status, 0, run.stderr);
});
after(() => rmSync(dir, { recursive: true, force: true }));

const entry = (xml, part) => xml.split('<url>').find((u) => u.includes(part)) || '';

test('a piece is never changed earlier than it came out', () => {
  const page = read('article/snow-in-painting/index.html');
  const data = JSON.parse(page.match(/<script type="application\/ld\+json">(\{[^<]*NewsArticle[^<]*)<\/script>/)[1]);
  assert.ok(data.dateModified >= data.datePublished, `${data.dateModified} < ${data.datePublished}`);
  assert.ok(entry(read('sitemap.xml'), '/article/snow-in-painting/').includes(`<lastmod>${data.datePublished.slice(0, 10)}`));
  assert.ok(entry(read('sitemap.xml'), '/article/a-winter-room/').includes(`<lastmod>${ago(1).slice(0, 10)}`), 'a later edit counts');
});

test('news tags stand on the pieces of the last two days and on nothing else', () => {
  const map = read('sitemap.xml');
  assert.equal(map.match(/<news:news>/g).length, 1);
  assert.match(entry(map, '/article/snow-in-painting/'), /<news:name>EPRIS Journal<\/news:name>/);
  assert.match(entry(read('daily/sitemap.xml'), 'snow-crystals'), /<news:name>Daily<\/news:name>/);
  assert.ok(!entry(read('daily/sitemap.xml'), 'old-lamps').includes('news:'));
});

test('each edition leads to the pieces of the other on the same subject', () => {
  assert.match(read('article/a-winter-room/index.html'), /<h2>From Daily<\/h2><ul><li><a href="https:\/\/daily\.eprisjournal\.com\/article\/snow-crystals\/"/);
  assert.match(read('daily/article/snow-crystals/index.html'), /<h2>From EPRIS Journal<\/h2><ul><li><a href="https:\/\/eprisjournal\.com\/article\/(snow-in-painting|a-winter-room)\/"/);
  const links = JSON.parse(read('links.json'));
  assert.equal(links.across['3'][0], 1);
  assert.equal(links.pieces['1'].u, 'https://daily.eprisjournal.com/article/snow-crystals/');
  assert.deepEqual(links.topics.paris, [2]);
  assert.ok(links.reviews['1'].length);
});

test('nothing that is not out yet gets into the lists', () => {
  for (const file of ['links.json', 'daily/links.json', 'sitemap.xml', 'topic/paris/index.html', 'index.html']) {
    assert.ok(!/not-yet|hidden-draft|Not Yet|Hidden Draft/.test(read(file)), file);
    assert.ok(!('5' in (file === 'links.json' ? JSON.parse(read(file)).near : {})));
  }
  assert.ok(!existsSync(join(dir, 'dist/article/not-yet')));
});

test('a topic page has a description and a picture of its own', () => {
  const page = read('topic/paris/index.html');
  assert.match(page, /name="description" content="3 articles and interviews: Snow in Painting; /);
  assert.match(page, /og:image" content="https:\/\/api\.eprisjournal\.com\/uploads\/p1\.jpg"/);
  assert.match(page, /<h2>From Daily<\/h2><ul><li><a href="https:\/\/daily\.eprisjournal\.com\/article\/old-lamps\//);
});

test('a review leads to other reviews and to articles', () => {
  const page = read('review/dinner-in-snow/index.html');
  assert.match(page, /<h2>Read next<\/h2>/);
  assert.match(page, /\/review\/lunch-by-the-seine\//);
  assert.match(page, /\/article\/(snow-in-painting|a-winter-room)\//);
});

test('the nearest pieces are the ones that share rare subjects', () => {
  const pool = journal.articles.slice(0, 4);
  assert.deepEqual(nearest(pool[0], pool, 1).map((a) => a.id), [3]);
  assert.ok(!nearest(pool[0], pool, 6).includes(pool[0]));
  assert.equal(nearest(pool[0], [], 3).length, 0);
});

test('list cards in the app are links', () => {
  const app = readFileSync(join(root, 'src/App.tsx'), 'utf-8');
  const card = app.slice(app.indexOf('function EditorialListCard('), app.indexOf('function EditorialList('));
  assert.match(card, /<motion\.a\s+href=\{href\}/);
  assert.ok(!card.includes('motion.button'));
});

test('a piece about a city leads to what is on there now', () => {
  const link = 'https://cassiopeia.eprisjournal.com/city/paris-france/';
  assert.ok(read('article/glass-houses/index.html').includes(`<a href="${link}">On view now in Paris</a>`));
  assert.ok(read('topic/paris/index.html').includes(link));
  assert.ok(!read('article/bridges/index.html').includes('cassiopeia'));
  const links = JSON.parse(read('links.json'));
  assert.deepEqual(links.now['2'], [{ t: 'On view now in Paris', u: link }]);
  assert.deepEqual(links.topicsNow.paris, links.now['2']);
  assert.deepEqual(onView(['Italy', 'Milan', 'New York', 'Rome']).map((l) => l.t), ['On view now in Milan', 'On view now in New York']);
  assert.deepEqual(onView(['italy']).map((l) => l.u), ['https://cassiopeia.eprisjournal.com/country/italy/']);
  assert.deepEqual(onView(['constructor', 'toString']), []);
});
