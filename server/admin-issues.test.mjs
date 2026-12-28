/* Сборка номера: правила админки (public/admin/issue-rules.js), данные для сайта (src/lib/edition.ts)
   и записи вышедших номеров (scripts/add-editions.mjs). Запуск: node --test server/admin-issues.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { buildSync } from 'esbuild';

const path = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
const box = { window: {}, URL };
['check.js', 'issue-rules.js'].forEach((f) => vm.runInNewContext(readFileSync(path(`public/admin/${f}`), 'utf8'), box));
const R = box.window.eprisIssueRules;
const { check } = box.window.eprisCheck;
const plain = (v) => JSON.parse(JSON.stringify(v));
const [inside, autumn] = JSON.parse(readFileSync(path('src/editions.json'), 'utf8'));

const built = buildSync({ entryPoints: [path('src/lib/edition.ts')], bundle: true, format: 'esm', write: false });
const site = await import(`data:text/javascript;base64,${Buffer.from(built.outputFiles[0].text).toString('base64')}`);

const art = (id, extra = {}) => ({ id, title: `T${id}`, author: 'A', excerpt: 'E.', category: 'Art', imageUrl: 'https://x/c.jpg', content: [{ type: 'text', content: 'Some words here.' }], ...extra });
const data = {
  articles: [art(1), art(2, { category: 'Interview' }), art(3), art(4, { draft: true }), art(5, { category: 'interview' }), art(6)],
  reviews: [art(1), art(2)],
};
const past = { id: 1, name: 'Past', season: 'Winter 2026', number: 'Issue No. 02', url: 'https://e/w/', status: 'published', pages: 830, skip: ['a6'],
  sections: [{ title: 'Painting', page: 6, refs: ['a1'] }, { title: 'Conversations', page: 40, refs: ['a2'] }, { title: 'Table', page: 90, refs: ['r1'] }] };

test('в копилке только то, что не вошло ни в один номер; черновики и отложенное отдельно', () => {
  const pool = R.pool(data, [past]);
  assert.deepEqual(plain(pool.ready.map((m) => m.ref)), ['a5', 'a3', 'r2']);
  assert.deepEqual(plain(pool.drafts.map((m) => m.ref)), ['a4']);
  assert.deepEqual(plain(pool.skipped.map((m) => m.ref)), ['a6']);
});

test('номер без разделов, с одними articleIds, тоже занимает статьи', () => {
  assert.ok(!R.pool(data, [{ id: 1, articleIds: [3] }]).ready.some((m) => m.ref === 'a3'));
});

test('следующий номер получает номер, сезон и разделы прошлого', () => {
  const next = R.nextIssue([past]);
  assert.equal(next.id, 2);
  assert.equal(next.number, 'Issue No. 03');
  assert.equal(next.season, 'Spring 2027');
  assert.equal(next.status, 'draft');
  assert.deepEqual(plain(next.sections.map((s) => s.title)), ['Painting', 'Conversations', 'Table']);
  assert.equal(R.nextSeason('Autumn 2026'), 'Winter 2026');
  assert.equal(R.nextSeason('Spring 2027'), 'Summer 2027');
});

test('номер старых веб-выпусков (No. 18) на счёт изданий не влияет', () => {
  assert.equal(R.nextIssue([{ id: 4, name: 'EPRIS No. 18', number: 'Vol. I · No. 18', status: 'archived' }, past]).number, 'Issue No. 03');
});

test('раздел подбирается по рубрике прошлого номера, регистр рубрики не важен', () => {
  const next = R.nextIssue([past]);
  assert.equal(R.guessSection(next, 'a5', data, [past]), 1);
  assert.equal(R.guessSection(next, 'a3', data, [past]), 0);
  assert.equal(R.guessSection(next, 'r2', data, [past]), 2);
});

test('взять, подвинуть через границу раздела, убрать; исходный номер не меняется', () => {
  const start = { id: 2, skip: ['a3'], main: [], sections: [{ title: 'A', refs: ['a1', 'a2'] }, { title: 'B', refs: [] }] };
  const taken = R.place(start, 'a3', 0, 1);
  assert.deepEqual(plain(taken.sections[0].refs), ['a1', 'a3', 'a2']);
  assert.deepEqual(plain(taken.skip), []);
  assert.deepEqual(start.sections[0].refs, ['a1', 'a2']);
  const down = R.step(taken, 'a2', 1);
  assert.deepEqual(plain(down.sections.map((s) => s.refs)), [['a1', 'a3'], ['a2']]);
  assert.deepEqual(plain(R.step(down, 'a2', -1).sections.map((s) => s.refs)), [['a1', 'a3', 'a2'], []]);
  assert.deepEqual(plain(R.step(taken, 'a1', -1).sections), plain(taken.sections));
  const starred = R.toggleMain(taken, 'a3');
  assert.deepEqual(plain(starred.main), ['a3']);
  assert.deepEqual(plain(R.drop(starred, 'a3').main), []);
});

test('один материал не попадает в номер дважды', () => {
  const issue = { id: 2, sections: [{ title: 'A', refs: ['a1'] }, { title: 'B', refs: [] }] };
  assert.deepEqual(plain(R.refsOf(R.place(issue, 'a1', 1))), ['a1']);
});

test('при сохранении articleIds и reviewIds берутся из разделов, обязательные строки есть', () => {
  const saved = R.normal({ id: 2, status: 'draft', sections: [{ title: 'A', refs: ['a5', 'r2'] }, { title: 'B', refs: ['a1'] }], main: [], skip: [] });
  assert.deepEqual(plain(saved.articleIds), [5, 1]);
  assert.deepEqual(plain(saved.reviewIds), [2]);
  assert.equal(saved.name, '');
  assert.equal(saved.coverUrl, '');
  assert.ok(!('main' in saved) && !('skip' in saved));
});

// Проверка админки перед отправкой повторяет серверную; раздела issues в ней раньше не было.
test('запись номера проходит проверку полей админки, испорченная – нет', () => {
  const app = readFileSync(path('public/admin/app.js'), 'utf8');
  const from = app.indexOf('const ENTITY_REQUIRED_FIELDS = {');
  const validate = vm.runInNewContext(`${app.slice(from, app.indexOf('function normalizeEntityForServer', from))}; validateEntityShape`);
  for (const issue of [inside, autumn, R.normal(R.nextIssue([past])), R.normal({ id: 2, sections: [] })]) assert.equal(validate('issues', issue), null);
  assert.match(validate('issues', { ...inside, status: 'live' }), /status/);
  assert.match(validate('issues', { ...inside, articleIds: undefined }), /articleIds/);
});

test('не готов: черновик и нет обложки; подписи считаются отдельно', () => {
  const r = R.readiness(art(9, { draft: true, imageUrl: '', content: [{ type: 'text', content: 'Text.' }, { type: 'image', content: 'https://x/1.jpg' }, { type: 'image', content: 'https://x/2.jpg' }] }), check);
  assert.deepEqual(plain(r.stop), ['Черновик', 'Нет обложки']);
  assert.deepEqual(plain(r.look), ['Без подписи: 2']);
  assert.deepEqual(plain(R.readiness(art(9), check)), { stop: [], look: [] });
});

test('текущим не сделать номер, у которого чего-то не хватает', () => {
  assert.deepEqual(plain(R.missing(inside)), []);
  assert.deepEqual(plain(R.missing({ ...inside, pdfUrl: '', sections: [{ title: 'A', refs: ['a1'] }] })), ['PDF', 'названия и страницы разделов']);
  // Пустой раздел на сайт не выходит, страницу для него не ждём.
  assert.deepEqual(plain(R.missing({ ...inside, sections: [...inside.sections, { title: 'Later', refs: [] }] })), []);
});

test('данные читаются со страницы номера и ложатся в свои разделы', () => {
  const html = `<button class="cover" type="button" data-p="1"><img width="1400" src="pages/w-001-l.webp?v=2" alt=""></button>
    <a class="btn" href="spring.pdf?v=2" download>PDF · 812 pages, 120 MB</a>
    <section class="sec" id="sI"><h2><button type="button" data-p="6"><span>Rooms &amp; Hands</span><span class="n">Page 6</span></button></h2></section>
    <section class="sec" id="sII"><h2><button type="button" data-p="280"><span>Conversations</span></button></h2></section>`;
  const facts = R.factsFrom(html, 'https://eprisjournal.com/spring/');
  const next = R.applyFacts({ id: 7, sections: [{ title: 'Conversations', refs: ['a1'] }, { title: 'Rooms & Hands', refs: ['a2'] }, { title: 'Lost', refs: [] }] }, facts);
  assert.equal(next.coverUrl, 'https://eprisjournal.com/spring/pages/w-001-l.webp?v=2');
  assert.equal(next.pdfUrl, 'https://eprisjournal.com/spring/spring.pdf');
  assert.equal(next.pages, 812);
  assert.deepEqual(plain(next.sections.map((s) => s.page ?? null)), [280, 6, null]);
  assert.deepEqual(plain(R.factsFrom('<html>home</html>', 'https://eprisjournal.com/x/')), { sections: [] });
});

test('список для вёрстки: разделы, порядок, главные, адреса материалов', () => {
  const text = R.layoutList({ name: 'Next', season: 'Spring 2027', main: ['a3'], sections: [{ title: 'Painting', refs: ['a1', 'a3'] }, { title: 'Empty', refs: [] }, { title: 'Table', refs: ['r2'] }] }, data);
  assert.equal(text, 'Next · Spring 2027\n\nI. Painting\nT1 [a1]\n★ T3 [a3]\n\nII. Table\nT2 [r2]');
});

test('записи вышедших номеров целы: разделы, счёт, без повторов', () => {
  assert.equal(inside.articleIds.length, 40);
  assert.equal(inside.reviewIds.length, 2);
  assert.equal(autumn.articleIds.length, 53);
  const refs = [inside, autumn].flatMap((i) => i.sections.flatMap((s) => s.refs));
  assert.equal(new Set(refs).size, refs.length);
  assert.deepEqual(plain(R.normal(inside)), inside);
});

// ── Сайт ──────────────────────────────────────────────────────────────────────
test('без номера в контенте сайт показывает «Inside» теми же словами, что и раньше', () => {
  const e = site.currentEdition([{ id: 3, name: 'EPRIS No. 17', status: 'published', articleIds: [1] }]);
  assert.equal(e.name, 'Inside');
  assert.equal(site.editionKicker(e), 'Winter 2026 · Issue No. 02');
  assert.equal(site.editionMeta(e), '830 pages · 40 stories · 2 reviews · 5 sections');
  assert.equal(site.editionPage(e, 280), 'https://eprisjournal.com/winter/pages/w-280-s.webp?v=7');
  assert.deepEqual(e.sections.map((s) => [s.num, s.page, s.title]), [['I', 6, 'Conversations'], ['II', 280, 'Painting, Sculpture, Matter'], ['III', 516, 'Looking Back, Looking Twice'], ['IV', 630, 'Architecture and the City'], ['V', 760, 'Design and the Table']]);
});

test('новый текущий номер встаёт на сайт, «Inside» уходит в прошлые, черновик не виден', () => {
  const spring = { ...inside, id: 7, name: 'Spring', season: 'Spring 2027', number: 'Issue No. 03', url: 'https://eprisjournal.com/spring/', status: 'published' };
  const all = [autumn, { ...inside, status: 'archived' }, spring, { ...spring, id: 8, name: 'Secret', status: 'draft', url: 'https://eprisjournal.com/summer/' }];
  assert.equal(site.currentEdition(all).name, 'Spring');
  assert.deepEqual(site.pastEditions(all).map((e) => e.name), ['Inside']);
  assert.deepEqual(site.pastEditions([autumn, inside]), []);
});

test('недособранный номер на главную не попадает', () => {
  assert.equal(site.currentEdition([{ ...inside, id: 9, name: 'Half', pdfUrl: '' }]).name, 'Inside');
});

test('картинка страницы одинакова в админке и на сайте', () => {
  assert.equal(R.pagePicture(inside.coverUrl, 6), site.editionPage(site.currentEdition([]), 6));
});

// ── Запись номеров на сервер ──────────────────────────────────────────────────
const contentFile = (issues) => {
  const ids = (kind) => [...inside[kind], ...autumn[kind]].map((id) => ({ id }));
  const file = join(mkdtempSync(join(tmpdir(), 'epris-')), 'c.json');
  writeFileSync(file, JSON.stringify({ articles: ids('articleIds'), reviews: ids('reviewIds'), issues, keep: 1 }));
  return file;
};
const addEditions = (file, ...args) => execFileSync(process.execPath, [path('scripts/add-editions.mjs'), file, ...args], { encoding: 'utf8', stdio: 'pipe' });

test('add-editions: сначала показ, потом запись с копией; веб-выпуски уходят, статьи остаются', () => {
  const file = contentFile([{ id: 1, name: 'EPRIS No. 15', status: 'archived', articleIds: [8, 9] }, { id: 3, name: 'EPRIS No. 17', status: 'published', articleIds: [23] }]);
  const before = readFileSync(file, 'utf8');
  assert.match(addEditions(file), /Добавить: 5 «The Temperature of Time».*Удалить: EPRIS No\. 15, EPRIS No\. 17/);
  assert.equal(readFileSync(file, 'utf8'), before);
  addEditions(file, '--write');
  const after = JSON.parse(readFileSync(file, 'utf8'));
  assert.deepEqual(after.issues.map((i) => [i.id, i.status]), [[5, 'archived'], [6, 'published']]);
  assert.equal(after.articles.length, 93);
  assert.equal(after.keep, 1);
  assert.equal(readFileSync(`${file}.bak-editions`, 'utf8'), before);
  assert.match(addEditions(file, '--write'), /Менять нечего/);
});

test('add-editions: чужой номер не трогает, а выпуск со статьёй вне изданий не удаляет', () => {
  const mine = contentFile([{ id: 9, name: 'Draft', status: 'draft', articleIds: [] }]);
  addEditions(mine, '--write');
  assert.ok(JSON.parse(readFileSync(mine, 'utf8')).issues.some((i) => i.name === 'Draft'));
  const file = contentFile([{ id: 4, name: 'EPRIS No. 18', status: 'archived', articleIds: [999] }]);
  const before = readFileSync(file, 'utf8');
  assert.throws(() => addEditions(file, '--write'), /999/);
  assert.equal(readFileSync(file, 'utf8'), before);
});
