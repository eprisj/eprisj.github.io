/* Правила сборки номера. Чистые функции без DOM: их гоняет server/admin-issues.test.mjs,
   вкладку рисует issues.js.

   Материал в номере записан ссылкой: 'a112' – статья 112, 'r14' – обзор 14.
   issue.sections[] = { title, page, refs[] }, issue.main[] – главные, issue.skip[] – не берём.
   articleIds и reviewIds выводятся из разделов: по ним номер читает сайт. */
(function (root) {
  const KINDS = [['a', 'articles'], ['r', 'reviews']];
  const SEASONS = ['Winter', 'Spring', 'Summer', 'Autumn'];
  const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
  const list = (v) => (Array.isArray(v) ? v : []);
  const clone = (v) => JSON.parse(JSON.stringify(v));
  const words = (html) => (String(html || '').replace(/<[^>]+>/g, ' ').match(/\S+/g) || []).length;
  const roman = (i) => ROMAN[i] || String(i + 1);

  const parseRef = (ref) => {
    const m = String(ref).match(/^([ar])(\d+)$/);
    return m ? { section: m[1] === 'a' ? 'articles' : 'reviews', id: Number(m[2]) } : null;
  };
  const refOf = (section, id) => `${section === 'reviews' ? 'r' : 'a'}${Number(id)}`;

  // Запись без разделов – один безымянный раздел из articleIds.
  const sectionsOf = (issue) => (list(issue?.sections).length
    ? issue.sections
    : [{ title: '', refs: list(issue?.articleIds).map((id) => refOf('articles', id)) }]);
  const refsOf = (issue) => sectionsOf(issue).flatMap((s) => list(s.refs));

  function entries(data) {
    const map = new Map();
    KINDS.forEach(([key, section]) => list(data?.[section]).forEach((entry) => {
      if (entry && Number(entry.id)) map.set(`${key}${Number(entry.id)}`, { ref: `${key}${Number(entry.id)}`, section, entry });
    }));
    return map;
  }

  /* Что ещё не вошло ни в один номер. Отложенное когда-то не всплывает в каждом
     следующем номере само, а лежит отдельно: оттуда его можно вернуть. */
  function pool(data, issues) {
    const taken = new Set(list(issues).flatMap(refsOf));
    const skip = new Set(list(issues).flatMap((i) => list(i.skip)));
    const out = { ready: [], drafts: [], skipped: [] };
    [...entries(data).values()].filter((m) => !taken.has(m.ref)).sort((a, b) => b.entry.id - a.entry.id).forEach((m) => {
      if (skip.has(m.ref)) out.skipped.push(m);
      else if (m.entry.draft) out.drafts.push(m);
      else out.ready.push(m);
    });
    return out;
  }

  const kindOf = (section, entry) => (section === 'reviews' ? 'review' : String(entry?.category || '').trim().toLowerCase());

  /* Раздел по умолчанию: куда такую же рубрику клали в прошлых номерах, если раздел
     с тем же именем есть и здесь. Не нашёлся – первый. */
  function guessSection(issue, ref, data, issues) {
    const all = entries(data);
    const me = all.get(ref);
    const names = sectionsOf(issue).map((s) => s.title);
    if (!me) return 0;
    const votes = names.map(() => 0);
    list(issues).forEach((past) => sectionsOf(past).forEach((s) => {
      const at = names.indexOf(s.title);
      if (at < 0 || !s.title) return;
      list(s.refs).forEach((r) => {
        const other = all.get(r);
        if (other && r !== ref && kindOf(other.section, other.entry) === kindOf(me.section, me.entry)) votes[at] += 1;
      });
    }));
    return Math.max(0, votes.indexOf(Math.max(...votes)));
  }

  /* Правки возвращают новый номер; исходный не меняется. */
  function without(issue, ref) {
    const next = clone(issue);
    next.sections = clone(sectionsOf(issue)).map((s) => ({ ...s, refs: list(s.refs).filter((r) => r !== ref) }));
    return next;
  }
  function place(issue, ref, sectionIndex, at) {
    const next = without(issue, ref);
    const target = next.sections[Math.min(Math.max(sectionIndex, 0), next.sections.length - 1)];
    const index = at == null ? target.refs.length : Math.min(Math.max(at, 0), target.refs.length);
    target.refs.splice(index, 0, ref);
    next.skip = list(next.skip).filter((r) => r !== ref);
    return next;
  }
  // Шаг вверх или вниз; с края раздела материал переходит в соседний.
  function step(issue, ref, dir) {
    const sections = sectionsOf(issue);
    const s = sections.findIndex((x) => list(x.refs).includes(ref));
    if (s < 0) return issue;
    const i = sections[s].refs.indexOf(ref);
    if (dir < 0) return i > 0 ? place(issue, ref, s, i - 1) : s > 0 ? place(issue, ref, s - 1) : issue;
    return i < sections[s].refs.length - 1 ? place(issue, ref, s, i + 1) : s < sections.length - 1 ? place(issue, ref, s + 1, 0) : issue;
  }
  function drop(issue, ref) {
    const next = without(issue, ref);
    next.main = list(next.main).filter((r) => r !== ref);
    return next;
  }
  function toggleMain(issue, ref) {
    const next = clone(issue);
    next.main = list(next.main).includes(ref) ? next.main.filter((r) => r !== ref) : [...list(next.main), ref];
    return next;
  }

  /* Вид для сохранения: articleIds и reviewIds всегда по разделам. Имя, сезон и
     обложка обязаны быть строками, иначе сервер не примет запись. */
  function normal(issue) {
    const next = clone(issue);
    const refs = refsOf(next);
    ['name', 'season', 'coverUrl'].forEach((key) => { next[key] = String(next[key] || ''); });
    if (!next.status) next.status = 'draft';
    // В журнале среднее тире, как и в статьях.
    ['name', 'lede'].forEach((key) => { if (next[key]) next[key] = next[key].replace(/\s*—\s*/g, ' – '); });
    next.articleIds = refs.filter((r) => r[0] === 'a').map((r) => Number(r.slice(1)));
    next.reviewIds = refs.filter((r) => r[0] === 'r').map((r) => Number(r.slice(1)));
    if (!list(next.main).length) delete next.main;
    if (!list(next.skip).length) delete next.skip;
    return next;
  }

  function nextSeason(season) {
    const m = String(season || '').match(/^(Winter|Spring|Summer|Autumn)\s+(\d{4})$/);
    if (!m) return '';
    const i = SEASONS.indexOf(m[1]);
    // Зима названа по декабрю: после Winter 2026 идёт Spring 2027.
    return `${SEASONS[(i + 1) % 4]} ${Number(m[2]) + (i === 0 ? 1 : 0)}`;
  }

  // Последний вышедший номер, у которого есть своё издание.
  const latest = (issues) => list(issues).filter((i) => i.url && i.status !== 'draft').sort((a, b) => b.id - a.id)[0] || null;

  function nextIssue(issues) {
    const last = latest(issues);
    const no = Math.max(0, ...list(issues).filter((i) => i.url || i.status === 'draft').map((i) => Number((String(i.number || '').match(/^Issue No\. (\d+)/) || [])[1]) || 0));
    const titles = last ? sectionsOf(last).map((s) => s.title) : [''];
    return {
      id: Math.max(0, ...list(issues).map((i) => Number(i.id) || 0)) + 1,
      name: '', number: `Issue No. ${String(no + 1).padStart(2, '0')}`, season: nextSeason(last?.season),
      coverUrl: '', status: 'draft', articleIds: [], reviewIds: [],
      sections: titles.map((title) => ({ title, refs: [] })),
    };
  }

  /* Объём в мере «Inside» (830 страниц). Числа подобраны по его же 42 материалам:
     страница на 200 слов и 0,43 страницы на снимок. Каждый начинается слева, поэтому чётно. */
  function pagesOf(entry) {
    let w = typeof entry?.content === 'string' ? words(entry.content) : 0;
    let photos = 1;
    list(entry?.content).forEach((b) => {
      const t = String(b?.type || '').toLowerCase();
      if (t === 'image') photos += b.content ? 1 : 0;
      else if (t === 'gallery' || t === 'mosaic') photos += list(b.content).length;
      else if (typeof b?.content === 'string') w += words(b.content);
    });
    return Math.max(8, Math.round((0.43 + w / 202 + photos * 0.431) / 2) * 2);
  }
  function volume(issue, data) {
    const all = entries(data);
    const refs = refsOf(issue).filter((r) => all.has(r));
    if (!refs.length) return 0;
    const filled = sectionsOf(issue).filter((s) => list(s.refs).length).length;
    return refs.reduce((n, r) => n + pagesOf(all.get(r).entry), 0) + filled * 2 + 7;
  }

  /* Готовность к печати. stop – материал ещё не готов, look – стоит дописать.
     Из проверки статей берём только то, что видно на странице журнала. */
  function readiness(entry, check) {
    const found = check(entry);
    const stop = found.filter((f) => f.level === 'stop').map((f) => f.text);
    if (entry.draft) stop.unshift('Черновик');
    const count = (re) => found.filter((f) => f.level === 'look' && re.test(f.text)).length;
    const look = [];
    const captions = count(/^(Фото без подписи|Галерея без подписей)$/);
    const rights = count(/^Права на фото/);
    if (captions) look.push(`Без подписи: ${captions}`);
    if (rights) look.push(`Права не подтверждены: ${rights}`);
    return { stop: [...new Set(stop)], look };
  }

  // Чего не хватает, чтобы главная и /issue показали номер.
  function missing(issue) {
    const out = [];
    const need = (ok, text) => { if (!ok) out.push(text); };
    need(String(issue.name || '').trim(), 'название');
    need(String(issue.season || '').trim(), 'сезон');
    need(/^https?:\/\//.test(issue.url || ''), 'адрес номера');
    need(/^https?:\/\//.test(issue.pdfUrl || ''), 'PDF');
    need(/^https?:\/\//.test(issue.coverUrl || ''), 'обложка');
    need(Number(issue.pages) > 0, 'число страниц');
    need(String(issue.lede || '').trim(), 'строка о номере');
    need(refsOf(issue).length, 'материалы');
    const blank = sectionsOf(issue).filter((s) => list(s.refs).length && (!String(s.title || '').trim() || !(Number(s.page) > 0))).length;
    need(!blank, 'названия и страницы разделов');
    return out;
  }

  /* Со страницы вышедшего номера: обложка, PDF, объём и страницы разделов.
     Разметка у номеров одна – её пишет сборщик номера. */
  function factsFrom(html, url) {
    const page = String(html || '');
    const text = (s) => String(s || '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#39;|&rsquo;/g, '’').replace(/\s+/g, ' ').trim();
    const abs = (path) => { try { return new URL(path.replace(/&amp;/g, '&'), url).href; } catch { return ''; } };
    const facts = {};
    const cover = page.match(/<button class="cover"[^>]*>\s*<img[^>]*\ssrc="([^"]+)"/);
    const pdf = page.match(/href="([^"]+\.pdf)(?:\?[^"]*)?"/);
    const pages = page.match(/(\d{2,4}) pages/);
    if (cover) facts.coverUrl = abs(cover[1]);
    if (pdf) facts.pdfUrl = abs(pdf[1]);
    if (pages) facts.pages = Number(pages[1]);
    facts.sections = [...page.matchAll(/<section class="sec"[^>]*>\s*<h2><button[^>]*data-p="(\d+)"[^>]*><span>([\s\S]*?)<\/span>/g)]
      .map((m) => ({ title: text(m[2]), page: Number(m[1]) }));
    return facts;
  }
  function applyFacts(issue, facts) {
    const next = clone(issue);
    ['coverUrl', 'pdfUrl', 'pages'].forEach((key) => { if (facts[key]) next[key] = facts[key]; });
    next.sections = clone(sectionsOf(issue)).map((s) => {
      const hit = list(facts.sections).find((f) => f.title === String(s.title || '').trim());
      return hit ? { ...s, page: hit.page } : s;
    });
    return next;
  }

  // Картинка страницы по адресу обложки: w-001-l.webp → w-280-s.webp (так же на сайте, src/lib/edition.ts).
  const pagePicture = (coverUrl, page, size = 's') => (/w-001-l\.webp/.test(coverUrl || '') ? coverUrl.replace('w-001-l.webp', `w-${String(page).padStart(3, '0')}-${size}.webp`) : '');

  // Список для вёрстки: разделы, порядок, главные. Адрес в скобках читает сборщик.
  function layoutList(issue, data) {
    const all = entries(data);
    const main = new Set(list(issue.main));
    const head = [issue.name || 'Без названия', issue.season, issue.number].filter(Boolean).join(' · ');
    return [head, ...sectionsOf(issue).filter((s) => list(s.refs).length).map((s, i) => [
      '', `${roman(i)}. ${s.title || 'Без названия'}`,
      ...s.refs.map((r) => {
        const m = all.get(r);
        return `${main.has(r) ? '★ ' : ''}${m ? String(m.entry.title || '').trim() : 'Материала нет'} [${r}]`;
      }),
    ].join('\n'))].join('\n');
  }

  const api = { parseRef, refOf, sectionsOf, refsOf, entries, pool, guessSection, place, step, drop, toggleMain, normal, nextSeason, nextIssue, latest, pagesOf, volume, readiness, missing, factsFrom, applyFacts, pagePicture, layoutList, roman };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.eprisIssueRules = api;
})(typeof window === 'object' ? window : globalThis);
