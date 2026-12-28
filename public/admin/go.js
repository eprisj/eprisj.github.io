/* Картинки из go.eprisjournal.com внутри редактора.
   Поиск → крупный просмотр с деталями → подборка → текст, обложка или галерея.
   Файл всегда копируется на наш сервер: чужие ссылки в статьях умирают.
   Чистые функции сверху проверяет server/admin-go.test.mjs. */
(function (root) {
  'use strict';
  const GO = 'https://go.eprisjournal.com';
  const RIGHTS = {
    open: ['Свободные', ''],
    nc: ['Некоммерческие', 'Только некоммерческое использование'],
    press: ['Пресса', 'Для публикаций, с указанием источника'],
    site: ['Сайты', 'Спросите разрешение у правообладателя'],
    web: ['Права неизвестны', 'Права неизвестны, спросите источник'],
  };

  // ═══ Тексты и адреса ══════════════════════════════════════════════════════
  const line = (s) => String(s == null ? '' : s).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  const bare = (s) => line(s).replace(/[\s.,;:]+$/, '');
  const same = (s) => line(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const dateOf = (it) => bare(it.date).replace(/\bca?\.\s*/gi, 'c. ').replace(/(\d)\s*[-–]\s*(?=\d)/g, '$1–');
  const enc = encodeURIComponent;

  // «Автор, Название, год. Техника. Музей, город.» – как в подписях журнала.
  function captionOf(it, detail) {
    const kind = it.licence?.kind;
    const label = line(it.licence?.label);
    // В готовой подписи «detail» встаёт перед годом, а без года – в конец первой фразы.
    const cut = (s) => {
      if (!detail || !s) return s;
      const year = s.match(/,\s*(?:c\.\s*)?\d{3,4}/);
      const stop = s.search(/(?<!\bc)\.(?:\s|$)/);
      const at = year && (stop < 0 || year.index < stop) ? year.index : stop < 0 ? s.length : stop;
      return `${s.slice(0, at)}, detail${s.slice(at) || '.'}`;
    };
    // Уже печатали у нас: подпись редактор писал сам, берём её целиком.
    if (it.source === 'epris') return cut(line(it.caption).replace(/\.*\s*Published in EPRIS Journal\b.*$/, '.'));
    // Права неизвестны: автора снимка редактор вписывает сам.
    if (kind === 'web') return bare(it.title) ? cut(`${bare(it.title)}.`) : '';
    if (it.source === 'openverse' || kind === 'press' || kind === 'site') return cut(line(it.caption).replace(/\.{2,}/g, '.'));
    const creator = bare(line(it.creator).replace(/;\s*(publisher|printer|engraver|author)\b.*$/i, ''));
    const title = bare(it.title);
    const head = [creator && !same(title).startsWith(same(creator)) ? creator : '', title || 'Untitled', detail ? 'detail' : '', dateOf(it)].filter(Boolean).join(', ');
    let medium = bare(it.medium);
    medium = medium && medium.length <= 90 ? medium[0].toUpperCase() + medium.slice(1) : '';
    let place = bare(it.institution);
    let credit = bare(it.credit);
    // Наш музей – витрина чужих открытых собраний: владелец назван в credit.
    if (it.source === 'museum') {
      if (creator && credit.startsWith(creator)) credit = credit.slice(creator.length).replace(/^[\s.,]+/, '');
      place = bare(credit.replace(/,?\s*(Open Access|Public domain|CC0)\b.*$/i, '')) || place;
    } else if (credit.length <= 90 && same(credit).startsWith(same(place)) && !/\d/.test(credit)) place = credit;
    const cc = /^CC BY/i.test(label) ? `, ${label}` : '';
    return [head, medium, place + cc].filter(Boolean).join('. ').replace(/\.{2,}/g, '.') + '.';
  }
  // У наших старых картинок в названии стоит вся подпись: хватает первой фразы.
  const titleOf = (it) => bare(it.source === 'epris' ? line(it.title).split(/(?<!\bc)\.\s/)[0] : it.title);
  const shortOf = (it, detail) => {
    const title = titleOf(it) || 'Untitled';
    const date = dateOf(it);
    return [title, detail ? 'detail' : date && !title.includes(String(it.year || date)) ? date : ''].filter(Boolean).join(', ');
  };
  // Ссылка под фото видна читателю: ставим её только там, где этого требует лицензия.
  const sourceOf = (it) => (/^CC BY/i.test(line(it.licence?.label)) && /^https:\/\//.test(it.page || '') ? it.page : '');

  function fileNameOf(it, detail) {
    const text = same(`${line(it.creator)} ${line(it.title)}`).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 70).replace(/-+$/, '');
    return `${text || 'picture'}${detail ? '-detail' : ''}.webp`;
  }

  // Музеи с IIIF отдают любой кусок картины в полном размере прямо из оригинала.
  const iiifOf = (it) => (/^(https:\/\/.+)\/full\/[^/]+\/0\/(?:default|native|color)\.(?:jpe?g|png|webp)$/i.exec(it.full || '') || [])[1] || '';
  const pct = (n) => Math.max(0, Math.min(100, n * 100)).toFixed(3).replace(/\.?0+$/, '') || '0';
  const regionOf = (base, r, side) => `${base}/${r ? `pct:${pct(r.x)},${pct(r.y)},${pct(r.w)},${pct(r.h)}` : 'full'}/!${side},${side}/0/default.jpg`;
  const small = (u, side, more = '') => `https://wsrv.nl/?url=${enc(u)}${more}&w=${side}&h=${side}&fit=inside&we&output=webp&q=88`;

  // Откуда брать файл: сначала копия нужного размера, потом запасные пути.
  // rect – вырезанная деталь в долях картинки, size – настоящий размер оригинала.
  function pathsOf(it, side, rect, size) {
    const base = iiifOf(it);
    if (rect) {
      const px = size && { cx: Math.round(rect.x * size.w), cy: Math.round(rect.y * size.h), cw: Math.round(rect.w * size.w), ch: Math.round(rect.h * size.h) };
      const fit = px ? Math.max(200, Math.min(side, Math.max(px.cw, px.ch))) : side;
      return [
        base && small(regionOf(base, rect, fit), side),
        !base && px && small(it.full, side, `&cx=${px.cx}&cy=${px.cy}&cw=${px.cw}&ch=${px.ch}&precrop`),
      ].filter(Boolean);
    }
    const own = it.dl && it.full ? `${GO}/api/download?u=${enc(it.full)}&t=${enc(it.dl)}` : '';
    return [base && small(regionOf(base, null, side), side), it.full && small(it.full, side), own, it.view && it.view !== it.full && small(it.view, side)].filter(Boolean);
  }

  // Имена из статьи – готовые запросы. Чем чаще имя, тем раньше.
  function namesIn(entry, max = 8) {
    // Заголовки по-английски целиком с больших букв, поэтому имена берём только
    // из текста и подписей, а заголовок лишь поднимает уже найденное имя выше.
    const parts = [entry?.excerpt, entry?.subject];
    const blocks = Array.isArray(entry?.content) ? entry.content : [{ content: entry?.content }];
    blocks.forEach((b) => { if (['text', 'quote', 'note', undefined].includes(b?.type) && typeof b?.content === 'string') parts.push(b.content); parts.push(b?.caption); });
    const word = "\\p{Lu}[\\p{L}’'-]+";
    const re = new RegExp(`${word}(?:\\s+(?:(?:de|da|di|del|della|van|von|der|den|la|le|el|y|ten)\\s+)*${word}){1,3}`, 'gu');
    const first = /^(The|A|An|In|On|At|By|For|From|To|Of|And|But|Or|It|Its|His|Her|He|She|They|This|That|These|Those|When|Where|While|After|Before|With|Photo|Photograph|Courtesy|Oil|Musée|Museum|Museo|National|Gallery|Galerie|Royal|San|Saint|Santa|New|North|South|East|West|Saturday|Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|January|February|March|April|May|June|July|August|September|October|November|December)$/u;
    const count = new Map();
    parts.map(line).filter(Boolean).forEach((text) => {
      for (const m of text.match(re) || []) {
        const words = m.replace(/[’']s$/u, '').split(' ');
        while (words.length && first.test(words[0])) words.shift();
        if (words.length < 2 || words.some((w) => /[’']s?$/u.test(w) || /^(Museum|Gallery|Museo|Musée|Institute|Collection|Foundation|Street|University|Journal|Library|Libraries|Palace|Church)$/u.test(w))) continue;
        const name = words.join(' ');
        count.set(name, (count.get(name) || 0) + 1);
      }
    });
    const head = same(entry?.title);
    count.forEach((n, name) => { if (head.includes(same(name))) count.set(name, n + 20); else if (n > 1 && head.includes(same(name.split(' ').pop()))) count.set(name, n * 2); });
    return [...count].sort((a, b) => b[1] - a[1]).slice(0, max).map(([name]) => name);
  }

  // Какие цвета заметны в картинке. data – пиксели RGBA маленькой копии.
  function colorsOf(data) {
    const n = data.length / 4;
    const hits = { red: 0, orange: 0, yellow: 0, green: 0, blue: 0, violet: 0 };
    let light = 0, chroma = 0;
    for (let i = 0; i < data.length; i += 4) {
      const [r, g, b] = [data[i] / 255, data[i + 1] / 255, data[i + 2] / 255];
      const hi = Math.max(r, g, b), d = hi - Math.min(r, g, b);
      light += hi * 0.5 + (hi - d) * 0.5;
      chroma += d;
      if (d < 0.16 || hi < 0.2) continue;
      const h = 60 * (hi === r ? ((g - b) / d + 6) % 6 : hi === g ? (b - r) / d + 2 : (r - g) / d + 4);
      hits[h >= 345 || h < 14 ? 'red' : h < 42 ? 'orange' : h < 68 ? 'yellow' : h < 165 ? 'green' : h < 258 ? 'blue' : 'violet'] += 1;
    }
    const out = Object.keys(hits).filter((k) => hits[k] / n >= 0.2);
    if (chroma / n < 0.05) out.push('bw');
    if (light / n < 0.24) out.push('dark');
    if (light / n > 0.78) out.push('light');
    return out;
  }

  const ORDER = { best: null, big: (a, b) => areaOf(b) - areaOf(a), old: (a, b) => (a.year || 9999) - (b.year || 9999), new: (a, b) => (b.year || -9999) - (a.year || -9999) };
  const areaOf = (it) => (Number(it.w) || 0) * (Number(it.h) || 0);
  const longOf = (it) => Math.max(Number(it.w) || 0, Number(it.h) || 0);
  const centuryOf = (y) => (y > 0 ? Math.ceil(y / 100) : 0);
  function filterItems(items, f) {
    const list = items.filter((it) => {
      if (f.kind && it.licence?.kind !== f.kind) return false;
      if (f.size && longOf(it) < Number(f.size)) return false;
      if (f.type && it.type !== f.type) return false;
      if (f.age && centuryOf(it.year) !== Number(f.age)) return false;
      if (f.color && !(it.colors || []).includes(f.color)) return false;
      if (f.shape) {
        const r = it.w && it.h ? it.w / it.h : 0;
        if (!r || (f.shape === 'wide' ? r < 1.1 : f.shape === 'tall' ? r > 0.91 : r < 0.91 || r > 1.1)) return false;
      }
      return true;
    });
    return ORDER[f.sort] ? list.slice().sort(ORDER[f.sort]) : list;
  }
  // Та же работа из другого собрания или в другом размере.
  const workKey = (it) => { const t = same(it.title).replace(/[^\p{L}\p{N}]+/gu, ' ').trim(); return t.length >= 6 ? t : ''; };

  root.eprisGoText = { captionOf, shortOf, sourceOf, fileNameOf, pathsOf, namesIn, colorsOf, filterItems, iiifOf, workKey };
  if (typeof document === 'undefined') return;

  // ═══ Состояние ════════════════════════════════════════════════════════════
  const icon = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const ICON = {
    close: icon('<path d="M6 6l12 12M18 6 6 18"/>'),
    check: icon('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
    side: icon('<path d="M4 5h16v14H4zM14.5 5v14"/>'),
    full: icon('<path d="M4 5h16v14H4z"/>'),
    prev: icon('<path d="m15 5-7 7 7 7"/>'),
    next: icon('<path d="m9 5 7 7-7 7"/>'),
    plus: icon('<path d="M12 6v12M6 12h12"/>'),
    minus: icon('<path d="M6 12h12"/>'),
    crop: icon('<path d="M7 3v14h14M3 7h14v14"/>'),
  };
  const TYPES = { painting: 'Живопись', drawing: 'Рисунок', print: 'Гравюра', photo: 'Фотография', sculpture: 'Скульптура', design: 'Дизайн', architecture: 'Архитектура', show: 'Виды выставок' };
  const COLORS = { red: 'Красный', orange: 'Тёплый', yellow: 'Жёлтый', green: 'Зелёный', blue: 'Синий', violet: 'Фиолетовый', bw: 'Чёрно-белые', dark: 'Тёмные', light: 'Светлые' };
  const RATIOS = [['', 'Свободно'], ['1.5', '3:2'], ['1.7778', '16:9'], ['1', '1:1'], ['0.8', '4:5']];
  const NO_FILTER = { kind: '', shape: '', type: '', age: '', color: '', size: '', sort: 'best' };
  const BASKET_MAX = 24;

  let desk = null;
  let box = null;
  let mode = {};
  let last = null;                       // последний блок, где стоял курсор
  let docked = false;
  const S = { q: '', items: [], seen: new Set(), nodes: new Map(), f: { ...NO_FILTER }, page: 1, run: null, loading: false, more: false, error: '', hint: '', related: [], entity: null };
  let basket = [];
  let used = new Map();
  const esc = (s) => desk.escapeHtml(String(s == null ? '' : s));
  const $ = (sel) => box.querySelector(sel);
  const $$ = (sel) => [...box.querySelectorAll(sel)];
  const store = {
    get(key, or) { try { return JSON.parse(localStorage.getItem('epris.go.' + key)) ?? or; } catch { return or; } },
    set(key, value) { try { localStorage.setItem('epris.go.' + key, JSON.stringify(value)); } catch { /* память браузера полна: работаем без неё */ } },
  };
  const sizeText = (s) => (s?.w && s?.h ? `${s.w} × ${s.h}` : '');
  const nameOf = (it) => titleOf(it) || 'Без названия';
  const roomy = () => window.innerWidth >= 1180;

  function build() {
    if (box) return;
    box = document.createElement('dialog');
    box.className = 'go-dialog';
    box.setAttribute('aria-label', 'Поиск картинок');
    const select = (key, label, opts) => `<select data-f="${key}" aria-label="${label}">${opts.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select>`;
    box.innerHTML = `
      <form class="go-head">
        <input class="go-q" type="search" role="combobox" aria-expanded="false" aria-controls="goSuggest" aria-autocomplete="list" aria-label="Что найти" placeholder="Художник, музей, тема, ссылка" autocomplete="off" spellcheck="false" enterkeyhint="search">
        <button type="submit" class="go-find">Найти</button>
        <button type="button" class="go-icon go-dock"></button>
        <button type="button" class="go-icon go-close" aria-label="Закрыть">${ICON.close}</button>
        <ul id="goSuggest" class="go-suggest" role="listbox" aria-label="Подсказки" hidden></ul>
      </form>
      <div class="go-main">
        <div class="go-scroll">
          <div class="go-start" hidden></div>
          <div class="go-found" hidden>
            <div class="go-related" hidden></div>
            <div class="go-bar"><div class="go-kinds" role="group" aria-label="Права"></div>
              <div class="go-filters">${select('shape', 'Форма', [['', 'Любая форма'], ['wide', 'Горизонтальные'], ['tall', 'Вертикальные'], ['square', 'Квадратные']])}${select('type', 'Вид', [['', 'Любой вид']])}${select('age', 'Век', [['', 'Любой век']])}${select('color', 'Цвет', [['', 'Любой цвет'], ...Object.entries(COLORS)])}${select('size', 'Размер', [['', 'Любой размер'], ['1600', 'От 1600 px'], ['3000', 'От 3000 px']])}${select('sort', 'Порядок', [['best', 'Сначала лучшие'], ['big', 'Сначала крупные'], ['old', 'Сначала старые'], ['new', 'Сначала новые']])}<button type="button" class="go-reset" hidden>Сбросить</button></div></div>
            <div class="go-grid"></div>
            <p class="go-status" aria-live="polite"></p>
            <button type="button" class="go-more" hidden>Ещё</button>
          </div>
        </div>
        <section class="go-view" aria-label="Картинка" hidden></section>
      </div>
      <p class="go-note" role="status" hidden></p>
      <div class="go-basket" aria-label="Подборка" role="group" hidden></div>`;
    document.body.appendChild(box);
    wire();
  }
  let noteTimer = 0;
  function note(text, keep) {
    const p = $('.go-note');
    clearTimeout(noteTimer);
    p.textContent = text;
    p.hidden = !text;
    if (text && !keep) noteTimer = setTimeout(() => note(''), 7000);
  }

  // ═══ Поиск ════════════════════════════════════════════════════════════════
  async function stream(q, page, signal, take, set = '') {
    const res = await fetch(`${GO}/api/search?q=${enc(q)}&page=${page}${set}`, { signal });
    if (!res.ok) throw new Error(res.status === 429 ? 'Слишком много запросов. Подождите минуту.' : 'Go не отвечает. Повторите через минуту.');
    const reader = res.body.getReader();
    const text = new TextDecoder();
    let rest = '';
    for (;;) {
      const { value, done } = await reader.read();
      rest += text.decode(value || new Uint8Array(), { stream: !done });
      const lines = rest.split('\n');
      rest = lines.pop();
      for (const l of lines) if (l) take(JSON.parse(l));
      if (done) return;
    }
  }
  const good = (it) => it.full && it.thumb && !it.media && !it.graphic;
  const rank = (it) => (it.score || 0) - (it.licence?.kind === 'web' ? 1 : 0);

  async function search(q, page = 1) {
    q = q.trim().replace(/\s+/g, ' ');
    if (q.length < 2) return;
    if (/^https?:\/\/\S+$/i.test(q)) { void byLink(q); return; }
    S.run?.abort();
    stopShelves();
    const run = new AbortController();
    if (page === 1) {
      Object.assign(S, { q, items: [], seen: new Set(), nodes: new Map(), f: { ...NO_FILTER, sort: S.f.sort }, hint: '', related: [], entity: null });
      $('.go-scroll').scrollTop = 0;
      closeView();
      store.set('recent', [q, ...store.get('recent', []).filter((x) => x !== q)].slice(0, 8));
    }
    Object.assign(S, { run, page, loading: true, more: false, error: '' });
    suggest([]);
    screen();
    paint();
    // Первые источники приходят вразнобой: секунду собираем и ставим лучшее вперёд,
    // дальше только дописываем в конец – сетка под рукой не прыгает.
    let held = page === 1 ? [] : null;
    const put = (list) => { S.items.push(...list.sort((a, b) => rank(b) - rank(a))); paint(); if (S.f.color) void readColors(); };
    const release = () => { if (held && S.run === run) { const list = held; held = null; put(list); } };
    const timer = setTimeout(release, 1300);
    let found = 0;
    try {
      await stream(q, page, run.signal, (m) => {
        if (m.type === 'meta') { S.entity = m.entity || null; return; }
        if (m.type === 'related') { S.related = (m.related || []).filter((r) => r?.q && r?.label).slice(0, 8); paint(); return; }
        if (m.type === 'done') { S.hint = typeof m.didYouMean === 'string' ? m.didYouMean : ''; return; }
        const fresh = (m.items || []).filter((it) => good(it) && !S.seen.has(it.full) && S.seen.add(it.full));
        found += fresh.length;
        if (!fresh.length) return;
        if (held) held.push(...fresh); else put(fresh);
      });
    } catch (e) {
      if (run.signal.aborted) return;
      S.error = e instanceof TypeError || e instanceof SyntaxError ? 'Нет связи с Go. Повторите через минуту.' : e.message;
    } finally {
      clearTimeout(timer);
      if (S.run === run) { release(); S.loading = false; S.more = !S.error && page < 6 && found > 0; paint(); }
    }
  }

  // Прямая ссылка на картинку: берём её саму, без поиска.
  async function byLink(url) {
    S.run?.abort();
    stopShelves();
    const run = new AbortController();
    Object.assign(S, { run, q: url, items: [], seen: new Set(), nodes: new Map(), f: { ...NO_FILTER }, page: 1, loading: true, more: false, error: '', hint: '', related: [], entity: null });
    suggest([]); closeView(); screen(); paint();
    const it = { source: 'link', id: url, title: '', creator: '', date: '', institution: '', full: url, view: url, thumb: small(url, 520), page: url, licence: { kind: 'web', label: '' }, sourceName: '' };
    try { it.sourceName = it.institution = new URL(url).hostname.replace(/^www\./, ''); } catch { /* останется пустым */ }
    const size = await measure(it);
    if (S.run !== run || run.signal.aborted) return;
    S.loading = false;
    if (size) { Object.assign(it, size); S.items = [it]; paint(); view(it); }
    else { S.error = 'По этой ссылке нет картинки'; paint(); }
  }

  // Настоящий размер оригинала: музей мог назвать размер превью.
  function measure(it) {
    if (!it.real) {
      const base = iiifOf(it);
      const ask = (u) => fetch(u, { referrerPolicy: 'no-referrer' }).then((r) => (r.ok ? r.json() : null)).then((d) => (d?.width && d?.height ? { w: d.width, h: d.height } : null)).catch(() => null);
      it.real = (base ? ask(`${base}/info.json`) : Promise.resolve(null))
        .then((s) => s || ask(`https://wsrv.nl/?url=${enc(it.full)}&output=json`))
        .then((s) => s || (it.w && it.h ? { w: it.w, h: it.h } : null));
    }
    return it.real;
  }

  // Цвета считаем только когда их спросили: по крошечным копиям, по 10 сразу.
  let colorRun = 0;
  async function readColors() {
    const run = ++colorRun;
    const todo = S.items.filter((it) => !it.colors);
    const all = todo.length;
    let done = 0;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 24;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const one = (it) => new Promise((next) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.referrerPolicy = 'no-referrer';
      const end = () => { clearTimeout(limit); it.colors ||= []; next(); };
      const limit = setTimeout(end, 8000);
      img.onload = () => { try { ctx.drawImage(img, 0, 0, 24, 24); it.colors = colorsOf(ctx.getImageData(0, 0, 24, 24).data); } catch { /* без цвета */ } end(); };
      img.onerror = end;
      img.src = /^https:\/\/wsrv\.nl\//.test(it.thumb) ? it.thumb.replace(/([?&][wh]=)\d+/g, '$148') : `https://wsrv.nl/?url=${enc(it.thumb)}&w=48&h=48&output=webp`;
    });
    const worker = async () => {
      while (todo.length && run === colorRun && S.f.color) {
        await one(todo.shift());
        done += 1;
        if (run === colorRun && (done % 12 === 0 || done === all)) { S.colorsLeft = done < all ? `Смотрю цвета: ${done} из ${all}` : ''; paint(); }
      }
    };
    await Promise.all(Array.from({ length: 10 }, worker));
    if (run === colorRun) { S.colorsLeft = ''; paint(); }
  }

  // ═══ Экран: старт и найденное ═════════════════════════════════════════════
  function screen() {
    $('.go-start').hidden = !!S.q;
    $('.go-found').hidden = !S.q;
  }
  const visible = () => filterItems(S.items, S.f);

  function markOf(it) {
    const at = used.get(it.full);
    if (!at) return '';
    return at === mode.ref ? 'Уже здесь' : `${at.startsWith('reviews') ? 'Обзор' : '№'} ${at.split(':')[1]}`;
  }
  const inBasket = (it) => basket.some((b) => b.it.full === it.full);

  function picture(it) {
    const img = document.createElement('img');
    Object.assign(img, { alt: '', loading: 'lazy', decoding: 'async', referrerPolicy: 'no-referrer', draggable: false });
    const spare = [it.thumb0, it.view].filter((u) => u && u !== it.thumb);
    img.onload = () => img.classList.add('is-in');
    // Миниатюра не открылась: пробуем запасные адреса, потом убираем плитку.
    img.onerror = () => { if (spare.length) img.src = spare.shift(); else img.dispatchEvent(new CustomEvent('go-dead', { bubbles: true })); };
    img.src = it.thumb;
    return img;
  }

  function tile(it) {
    const node = document.createElement('div');
    const fit = (r) => node.style.setProperty('--r', Math.min(2.6, Math.max(0.5, r)));
    node.className = 'go-tile';
    node.dataset.key = it.full;
    node.draggable = true;
    fit(it.w && it.h ? it.w / it.h : 1);
    const label = [nameOf(it), line(it.creator)].filter(Boolean).join(', ');
    node.innerHTML = `<button type="button" class="go-pic" aria-label="${esc(label)}"><span class="go-size">${sizeText(it)}</span></button>
      <button type="button" class="go-tick" aria-label="В подборку: ${esc(label)}">${ICON.check}</button><span class="go-mark" hidden></span>
      <p><b>${esc(nameOf(it))}</b><span>${esc([line(it.creator), line(it.sourceName || it.institution)].filter(Boolean).join(' · '))}</span></p>`;
    const img = picture(it);
    node.querySelector('.go-pic').prepend(img);
    img.addEventListener('load', () => { if (!(it.w && it.h) && img.naturalHeight) fit(img.naturalWidth / img.naturalHeight); });
    img.addEventListener('go-dead', () => {
      node.remove();
      S.nodes.delete(it.full);
      const i = S.items.indexOf(it);
      if (i >= 0) S.items.splice(i, 1);
      clearTimeout(S.recount);
      S.recount = setTimeout(paint, 300);
    });
    return node;
  }
  function dress(node, it) {
    node.querySelector('.go-tick').setAttribute('aria-pressed', String(inBasket(it)));
    const mark = node.querySelector('.go-mark');
    mark.textContent = markOf(it);
    mark.hidden = !mark.textContent;
    node.classList.toggle('is-open', V.it === it);
  }

  function options(sel, first, rows) {
    const html = [['', first], ...rows].map(([v, t]) => `<option value="${v}">${t}</option>`).join('');
    if (sel.dataset.html === html) return;
    sel.dataset.html = html;
    const now = S.f[sel.dataset.f];
    sel.innerHTML = html;
    sel.value = now;
  }

  function paint() {
    if (!box) return;
    const list = visible();
    const grid = $('.go-grid');
    const nodes = list.map((it) => { let n = S.nodes.get(it.full); if (!n) S.nodes.set(it.full, (n = tile(it))); dress(n, it); return n; });
    const now = [...grid.children];
    if (now.length <= nodes.length && now.every((n, i) => n === nodes[i])) grid.append(...nodes.slice(now.length));
    else grid.replaceChildren(...nodes);

    const count = {};
    const types = {};
    const ages = {};
    S.items.forEach((it) => {
      const k = it.licence?.kind;
      if (RIGHTS[k]) count[k] = (count[k] || 0) + 1;
      if (TYPES[it.type]) types[it.type] = (types[it.type] || 0) + 1;
      const c = centuryOf(it.year);
      if (c) ages[c] = (ages[c] || 0) + 1;
    });
    const held = document.activeElement?.dataset?.kind;
    $('.go-kinds').innerHTML = S.items.length ? [['', 'Все', S.items.length], ...Object.keys(RIGHTS).filter((k) => count[k]).map((k) => [k, RIGHTS[k][0], count[k]])]
      .map(([k, label, n]) => `<button type="button" data-kind="${k}" aria-pressed="${S.f.kind === k}">${label} <i>${n}</i></button>`).join('') : '';
    if (held !== undefined) $(`[data-kind="${held}"]`)?.focus();
    options($('[data-f="type"]'), 'Любой вид', Object.keys(TYPES).filter((k) => types[k]).map((k) => [k, TYPES[k]]));
    options($('[data-f="age"]'), 'Любой век', Object.keys(ages).map(Number).sort((a, b) => a - b).map((c) => [c, `${c}-й век`]));
    $$('.go-filters select').forEach((s) => { s.value = S.f[s.dataset.f]; s.classList.toggle('is-on', S.f[s.dataset.f] !== NO_FILTER[s.dataset.f]); });
    $('.go-reset').hidden = !Object.keys(NO_FILTER).some((k) => k !== 'sort' && S.f[k]);
    $('.go-bar').hidden = !S.items.length;

    const rel = $('.go-related');
    rel.hidden = !S.related.length;
    const relHtml = S.related.map((r) => `<button type="button" data-ask="${esc(r.q)}">${esc(r.label)}</button>`).join('');
    if (rel.dataset.html !== relHtml) { rel.dataset.html = relHtml; rel.innerHTML = relHtml; }

    const status = $('.go-status');
    if (S.error) status.textContent = S.error;
    else if (S.loading) status.textContent = 'Ищу…';
    else if (S.colorsLeft && S.f.color) status.textContent = S.colorsLeft;
    else if (S.q && !S.items.length) status.innerHTML = S.hint ? `Ничего не нашлось. <button type="button" data-ask="${esc(S.hint)}">${esc(S.hint)}</button>?` : 'Ничего не нашлось';
    else if (S.q && !list.length) status.textContent = 'С такими фильтрами ничего нет';
    else status.textContent = '';
    $('.go-more').hidden = !S.more || S.loading;
    paintBasket();
  }

  // ── старт: полки по именам из статьи ─────────────────────────────────────
  const shelves = new Map();            // имя → найденное, до перезагрузки страницы
  let shelfRun = null;
  function stopShelves() { shelfRun?.abort(); shelfRun = null; }

  function start() {
    const names = namesIn(mode.entry, 9);
    const recent = store.get('recent', []).filter((q) => !names.includes(q));
    const chips = (list) => list.map((n) => `<button type="button" data-ask="${esc(n)}">${esc(n)}</button>`).join('');
    $('.go-start').innerHTML = `${names.length ? `<div class="go-chips"><h3>Из статьи</h3><div>${chips(names)}</div></div>` : ''}
      ${recent.length ? `<div class="go-chips"><h3>Недавние</h3><div>${chips(recent)}</div></div>` : ''}<div class="go-shelves"></div>`;
    void fillShelves(names);
  }
  async function fillShelves(names) {
    stopShelves();
    const run = shelfRun = new AbortController();
    let shown = 0;
    for (const name of names) {
      if (run.signal.aborted || shown >= 4) return;
      let row = shelves.get(name);
      if (!row) {
        row = await shelf(name, run.signal).catch(() => null);
        if (run.signal.aborted) return;
        if (!row) continue;
        shelves.set(name, row);
      }
      // «Sculpting Colour» тоже с больших букв: полку получает только то, что Go узнал.
      if (!row.known || row.items.length < 4) continue;
      shown += 1;
      const sec = document.createElement('section');
      sec.className = 'go-shelf';
      sec.innerHTML = `<header><h3>${esc(name)}</h3><button type="button" data-ask="${esc(name)}">Все</button></header><div class="go-row"></div>`;
      const strip = sec.querySelector('.go-row');
      row.items.forEach((it) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'go-mini';
        b.setAttribute('aria-label', nameOf(it));
        b.style.setProperty('--r', it.w && it.h ? Math.min(2.2, Math.max(0.55, it.w / it.h)) : 1);
        const img = picture(it);
        img.addEventListener('go-dead', () => b.remove());
        b.append(img);
        b.onclick = () => view(it, { list: row.items });
        strip.append(b);
      });
      $('.go-shelves')?.append(sec);
    }
  }
  function shelf(name, signal) {
    return new Promise((done, fail) => {
      const own = new AbortController();
      signal.addEventListener('abort', () => { own.abort(); fail(new Error('stop')); });
      const list = [];
      const seen = new Set();
      let known = false;
      let over = false;
      const t0 = Date.now();
      const finish = () => { if (over) return; over = true; own.abort(); done({ known, items: list.sort((a, b) => rank(b) - rank(a)).slice(0, 12) }); };
      setTimeout(finish, 9000);
      stream(name, 1, own.signal, (m) => {
        if (m.type === 'meta') known = !!m.entity?.kind && m.entity.kind !== 'none';
        (m.items || []).forEach((it) => { const k = workKey(it) || it.full; if (good(it) && it.licence?.kind !== 'web' && !seen.has(k) && seen.add(k)) list.push(it); });
        if (list.length >= 24 || (list.length >= 14 && Date.now() - t0 > 1800)) finish();
      // Полки спрашивают только музеи: поиск по вебу платный, с потолком на день.
      }, '&set=museums').then(finish, () => { if (!over) { over = true; if (list.length) done({ known, items: list }); else fail(new Error('none')); } });
    });
  }

  // ═══ Крупный вид ══════════════════════════════════════════════════════════
  const V = { it: null, list: null, item: null, rect: null, ratio: 0, z: 1, x: 0, y: 0, nat: 1, real: null, sharp: null, have: 0 };
  const entryNow = () => { const list = desk.read()?.[mode.section]; return (Array.isArray(list) ? list : []).find((e) => Number(e.id) === mode.id) || mode.entry; };

  function placeNow(blocks) {
    if (mode.place != null) return Math.min(mode.place, blocks.length);
    if (last && last.ref === mode.ref && last.i < blocks.length) return last.i + 1;
    // Курсора в тексте не было: конец статьи, но выше ссылок и примечаний.
    let at = blocks.length;
    while (at > 1 && /^(link|note|header)$/i.test(blocks[at - 1]?.type)) at -= 1;
    return at;
  }
  function placeOptions() {
    const entry = entryNow();
    const blocks = Array.isArray(entry?.content) ? entry.content : [];
    const KIND = { image: 'Фото', gallery: 'Галерея', video: 'Видео', link: 'Ссылка', audio: 'Аудио', map: 'Карта', checklist: 'Чеклист', poll: 'Опрос' };
    const at = placeNow(blocks);
    return `<option value="0"${at === 0 ? ' selected' : ''}>В начало</option>` + blocks.map((b, i) => {
      const type = String(b?.type || 'text').toLowerCase();
      const text = line(KIND[type] ? b.caption : b.content);
      return `<option value="${i + 1}"${i + 1 === at ? ' selected' : ''}>После ${i + 1}. ${esc((KIND[type] ? KIND[type] + (text ? ': ' : '') : '') + text.slice(0, 62) + (text.length > 62 ? '…' : ''))}</option>`;
    }).join('');
  }

  // opts.item – картинка из подборки: у неё своя подпись и, может быть, вырез.
  function view(it, opts = {}) {
    const panel = $('.go-view');
    Object.assign(V, { it, item: opts.item || null, list: opts.list || (opts.item ? null : visible()), rect: opts.item?.rect || null, ratio: 0, z: 1, x: 0, y: 0, nat: it.w && it.h ? it.w / it.h : 1, real: null, sharp: null, have: 0 });
    const kind = it.licence?.kind;
    const twins = workKey(it) ? S.items.filter((x) => x !== it && workKey(x) === workKey(it) && x.full !== it.full).slice(0, 8) : [];
    const creator = line(it.creator).split(/;|, (?=after)| after /)[0].trim();
    const src = line(it.sourceName || it.institution);
    panel.innerHTML = `
      <div class="go-stage" tabindex="-1">
        <img class="go-shot" src="${esc(it.thumb)}" alt="" draggable="false" referrerpolicy="no-referrer"><img class="go-sharp" alt="" draggable="false" referrerpolicy="no-referrer" hidden>
        <div class="go-frame" tabindex="0" role="group" aria-label="Рамка детали: стрелки двигают, со Shift меняют размер" hidden><i data-h="nw"></i><i data-h="ne"></i><i data-h="sw"></i><i data-h="se"></i></div>
        <button type="button" class="go-icon go-prev" aria-label="Предыдущая">${ICON.prev}</button><button type="button" class="go-icon go-next" aria-label="Следующая">${ICON.next}</button>
        <div class="go-tools"><button type="button" class="go-icon" data-zoom="-1" aria-label="Мельче">${ICON.minus}</button><button type="button" class="go-icon" data-zoom="1" aria-label="Крупнее">${ICON.plus}</button>
          <button type="button" class="go-crop" aria-pressed="false">${ICON.crop}Деталь</button><span class="go-ratios" role="group" aria-label="Пропорции" hidden>${RATIOS.map(([v, t]) => `<button type="button" data-ratio="${v}" aria-pressed="${v === ''}">${t}</button>`).join('')}</span></div>
      </div>
      <div class="go-side"><button type="button" class="go-icon go-back" aria-label="Закрыть картинку">${ICON.close}</button>
        <h3>${esc(nameOf(it))}</h3>
        <dl><div><dt>Автор</dt><dd>${creator ? `<button type="button" data-ask="${esc(creator)}">${esc(creator)}</button>` : ''}</dd></div>
          <div><dt>Права</dt><dd>${[esc(it.licence?.label || ''), it.source !== 'epris' ? RIGHTS[kind]?.[1] || '' : ''].filter(Boolean).join('<br>')}</dd></div>
          <div><dt>Размер</dt><dd class="go-px"></dd></div>
          <div><dt>Источник</dt><dd>${/^https?:/.test(it.page || '') ? `<a href="${esc(it.page)}" target="_blank" rel="noopener noreferrer">${esc(src)}</a>` : esc(src)}</dd></div></dl>
        ${twins.length ? `<div class="go-twins"><h4>Другие файлы этой работы</h4><div></div></div>` : ''}
        <label class="go-field"><span>Подпись</span><textarea rows="3" data-v="caption"></textarea></label>
        <label class="go-field"><span>Alt-текст</span><input type="text" data-v="alt" placeholder="Что изображено"></label>
        ${mode.pick ? '' : `<label class="go-field"><span>Место в тексте</span><select data-v="place">${placeOptions()}</select></label>`}
        <div class="go-foot">${mode.pick ? `<button type="button" class="is-main" data-put="pick">${mode.pick === 'many' ? 'Добавить' : 'Поставить'}</button>`
    : '<button type="button" class="is-main" data-put="text">В текст</button><button type="button" data-put="cover">На обложку</button>'}<button type="button" class="go-keep"></button></div>
      </div>`;
    panel.querySelector('[data-v="caption"]').value = opts.item ? opts.item.caption : captionOf(it, !!V.rect);
    panel.querySelector('[data-v="alt"]').value = opts.item?.alt || '';
    twins.forEach((t) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.title = [src, sizeText(t)].filter(Boolean).join(' · ');
      b.append(picture(t), Object.assign(document.createElement('span'), { textContent: sizeText(t) || line(t.sourceName) }));
      b.onclick = () => view(t);
      panel.querySelector('.go-twins > div').append(b);
    });
    panel.hidden = false;
    box.classList.add('is-viewing');
    paint();
    stageOn(panel.querySelector('.go-stage'));
    keepLabel();
    sizeLine();
    if (V.rect) frameOn(true);
    const i = V.list ? V.list.indexOf(it) : -1;
    panel.querySelector('.go-prev').hidden = i <= 0;
    panel.querySelector('.go-next').hidden = i < 0 || i >= V.list.length - 1;
    // Не на кнопку: подсветка закрытия при каждом листании только мешает.
    panel.querySelector('.go-stage').focus({ preventScroll: true });
    measure(it).then((s) => { if (V.it === it && s) { V.real = s; sizeLine(); draw(); } });
  }
  function closeView() {
    if (!V.it) return;
    const was = V.it;
    V.it = null;
    V.off?.();
    $('.go-view').hidden = true;
    $('.go-view').textContent = '';
    box.classList.remove('is-viewing');
    paint();
    const node = S.nodes.get(was.full);
    if (node?.isConnected) { node.querySelector('.go-pic').focus({ preventScroll: true }); const r = node.getBoundingClientRect(), h = $('.go-scroll').getBoundingClientRect(); if (r.bottom < h.top || r.top > h.bottom) $('.go-scroll').scrollTop += r.top - h.top - 80; }
  }
  function step(by) {
    const i = V.list ? V.list.indexOf(V.it) + by : -1;
    if (V.list?.[i]) view(V.list[i], { list: V.list });
  }
  function sizeLine() {
    const dd = $('.go-px');
    if (!dd) return;
    const s = V.real || (V.it.w ? { w: V.it.w, h: V.it.h } : null);
    const cut = V.rect && s ? { w: Math.round(s.w * V.rect.w), h: Math.round(s.h * V.rect.h) } : null;
    const at = cut || s;
    const tiny = at && Math.max(at.w, at.h) < 1200;
    dd.textContent = at ? `${sizeText(at)}${cut ? ', деталь' : ''}${tiny ? ', мелко' : ''}` : '';
    dd.classList.toggle('is-small', !!tiny);
  }
  const keyOf = (it, rect) => it.full + (rect ? `#${[rect.x, rect.y, rect.w, rect.h].map((n) => n.toFixed(3))}` : '');
  function keepLabel() {
    const b = $('.go-keep');
    if (b) b.textContent = V.item ? 'Убрать' : basket.some((x) => x.key === keyOf(V.it, V.rect)) ? 'В подборке' : 'В подборку';
  }

  // ── сцена: масштаб, сдвиг, рамка ─────────────────────────────────────────
  // Картинка вписана в сцену (base) и увеличена в z раз; x, y – сдвиг центра.
  function stageOn(stage) {
    V.off?.();
    const shot = stage.querySelector('.go-shot');
    const large = new Image();
    large.referrerPolicy = 'no-referrer';
    const it = V.it;
    shot.onload = () => { if (V.it === it && shot.naturalHeight) { V.nat = shot.naturalWidth / shot.naturalHeight; V.have = Math.max(V.have, shot.naturalWidth); draw(); } };
    large.onload = () => { if (V.it === it) shot.src = large.src; };
    large.src = it.view || it.full;

    const fingers = new Map();
    let act = null;
    const spot = (e) => { const r = stage.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    const down = (e) => {
      if (e.target.closest('button') || (e.button && e.pointerType === 'mouse')) return;
      fingers.set(e.pointerId, spot(e));
      stage.setPointerCapture(e.pointerId);
      const h = e.target.dataset?.h;
      const onFrame = !h && e.target.closest('.go-frame');
      if (h || onFrame) e.target.closest('.go-frame').focus({ preventScroll: true });
      act = fingers.size === 2 ? pinchFrom() : { kind: h ? 'size' : onFrame ? 'move' : 'pan', h, p: spot(e), x: V.x, y: V.y, r: V.rect && { ...V.rect } };
      stage.classList.toggle('is-held', act.kind === 'pan');
    };
    const pinchFrom = () => { const [a, b] = [...fingers.values()]; return { kind: 'pinch', d: Math.hypot(a.x - b.x, a.y - b.y), z: V.z, m: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } }; };
    const move = (e) => {
      if (!fingers.has(e.pointerId) || !act) return;
      fingers.set(e.pointerId, spot(e));
      const p = spot(e);
      if (act.kind === 'pinch' && fingers.size === 2) { const now = pinchFrom(); zoomTo(act.z * now.d / act.d, now.m); return; }
      const b = shape();
      const dx = p.x - act.p?.x, dy = p.y - act.p?.y;
      if (act.kind === 'pan') { V.x = act.x + dx; V.y = act.y + dy; draw(); }
      if (act.kind === 'move') { setRect({ ...act.r, x: act.r.x + dx / b.w, y: act.r.y + dy / b.h }); }
      if (act.kind === 'size') sizeFrame(act.r, act.h, dx / b.w, dy / b.h);
    };
    const up = (e) => { fingers.delete(e.pointerId); act = null; stage.classList.remove('is-held'); };
    const wheel = (e) => { e.preventDefault(); zoomTo(V.z * Math.exp(-e.deltaY * (e.ctrlKey ? 0.012 : 0.0022)), spot(e)); };
    const twice = (e) => { if (!e.target.closest('button, .go-frame')) zoomTo(V.z > 1.05 ? 1 : 3, spot(e)); };
    stage.addEventListener('pointerdown', down);
    stage.addEventListener('pointermove', move);
    stage.addEventListener('pointerup', up);
    stage.addEventListener('pointercancel', up);
    stage.addEventListener('wheel', wheel, { passive: false });
    stage.addEventListener('dblclick', twice);
    const watch = new ResizeObserver(() => draw());
    watch.observe(stage);
    V.off = () => { watch.disconnect(); clearTimeout(V.timer); };
    draw();
  }
  function shape() {
    const stage = $('.go-stage');
    const sw = stage.clientWidth, sh = stage.clientHeight;
    const pad = sw < 560 ? 0 : 28;
    // Снизу место под кнопками: картинка не прячется за ними, пока не увеличена.
    const roomW = Math.max(60, sw - pad * 2), roomH = Math.max(60, sh - pad - 76);
    const bw = Math.min(roomW, roomH * V.nat), bh = bw / V.nat;
    return { sw, sh, bw, bh, cy: pad + roomH / 2, w: bw * V.z, h: bh * V.z };
  }
  const maxZoom = (b) => Math.max(4, Math.min(60, ((V.real?.w || V.it.w || 1600) / b.bw) * 1.5));
  function draw() {
    if (!V.it) return;
    const b = shape();
    const slack = (size, room) => Math.max(0, (size - room) / 2 + 40);
    if (V.z <= 1.001) { V.x = 0; V.y = 0; }
    V.x = Math.max(-slack(b.w, b.sw), Math.min(slack(b.w, b.sw), V.x));
    V.y = Math.max(-slack(b.h, b.sh), Math.min(slack(b.h, b.sh), V.y));
    const left = b.sw / 2 + V.x - b.w / 2, top = b.cy + V.y - b.h / 2;
    const put = (el, r) => Object.assign(el.style, { left: `${left + r.x * b.w}px`, top: `${top + r.y * b.h}px`, width: `${r.w * b.w}px`, height: `${r.h * b.h}px` });
    put($('.go-shot'), { x: 0, y: 0, w: 1, h: 1 });
    if (V.sharp) put($('.go-sharp'), V.sharp);
    if (V.rect) put($('.go-frame'), V.rect);
    $('[data-zoom="-1"]').disabled = V.z <= 1.001;
    clearTimeout(V.timer);
    V.timer = setTimeout(() => sharpen(b, left, top), 240);
  }
  function zoomTo(z, at) {
    const b = shape();
    const next = Math.max(1, Math.min(maxZoom(b), z));
    const p = at || { x: b.sw / 2, y: b.sh / 2 };
    const k = next / V.z;
    V.x = (p.x - b.sw / 2) - ((p.x - b.sw / 2) - V.x) * k;
    V.y = (p.y - b.cy) - ((p.y - b.cy) - V.y) * k;
    V.z = next;
    draw();
  }
  // Увеличили сильнее, чем хватает копии: догружаем резкость. IIIF отдаёт ровно
  // видимый кусок, у остальных берём копию побольше.
  function sharpen(b, left, top) {
    if (!V.it || !$('.go-stage')) return;
    const need = b.w * Math.min(2, devicePixelRatio || 1);
    const it = V.it;
    const over = $('.go-sharp');
    if (need <= V.have * 1.15) { V.sharp = null; over.hidden = true; return; }
    const base = iiifOf(it);
    if (!base) {
      if (V.asked === it) return;
      V.asked = it;
      const img = new Image();
      img.referrerPolicy = 'no-referrer';
      img.onload = () => { if (V.it === it && img.naturalWidth > V.have) $('.go-shot').src = img.src; };
      img.src = small(it.full, 4000);
      return;
    }
    const r = { x: Math.max(0, -left / b.w), y: Math.max(0, -top / b.h) };
    r.w = Math.min(1, (b.sw - left) / b.w) - r.x;
    r.h = Math.min(1, (b.sh - top) / b.h) - r.y;
    if (r.w <= 0 || r.h <= 0) return;
    const side = Math.min(2400, Math.round(Math.max(b.sw, b.sh) * Math.min(2, devicePixelRatio || 1)));
    const img = new Image();
    img.referrerPolicy = 'no-referrer';
    const stamp = V.stamp = Symbol('sharp');
    img.onload = () => { if (V.it !== it || V.stamp !== stamp) return; V.sharp = r; over.src = img.src; over.hidden = false; draw0(); };
    img.src = regionOf(base, r, side);
  }
  // Поставить резкий кусок на место, не запрашивая его снова.
  function draw0() { draw(); clearTimeout(V.timer); }

  function setRect(r) {
    const w = Math.min(1, Math.max(0.02, r.w)), h = Math.min(1, Math.max(0.02, r.h));
    V.rect = { x: Math.max(0, Math.min(1 - w, r.x)), y: Math.max(0, Math.min(1 - h, r.y)), w, h };
    if (V.item) { V.item.rect = V.rect; V.item.key = keyOf(V.it, V.rect); saveBasket(); paintBasket(); }
    draw(); sizeLine(); keepLabel();
  }
  function sizeFrame(from, h, dx, dy) {
    const west = h.includes('w'), north = h.includes('n');
    const fixX = west ? from.x + from.w : from.x, fixY = north ? from.y + from.h : from.y;
    let w = Math.max(0.02, from.w + (west ? -dx : dx)), hh = Math.max(0.02, from.h + (north ? -dy : dy));
    w = Math.min(w, west ? fixX : 1 - fixX);
    hh = Math.min(hh, north ? fixY : 1 - fixY);
    if (V.ratio) { // доли по осям связаны формой самой картинки
      const k = V.ratio / V.nat;
      if (w / hh > k) w = hh * k; else hh = w / k;
    }
    setRect({ x: west ? fixX - w : fixX, y: north ? fixY - hh : fixY, w, h: hh });
  }
  function frameOn(on) {
    const had = !!V.rect;
    $('.go-crop').setAttribute('aria-pressed', String(on));
    $('.go-ratios').hidden = !on;
    $('.go-frame').hidden = !on;
    const caption = $('[data-v="caption"]');
    const plain = captionOf(V.it, false), cut = captionOf(V.it, true);
    if (!on) V.rect = null;
    else if (!had) {
      // Рамка появляется по центру того, что сейчас видно.
      const b = shape();
      const vw = Math.min(1, b.sw / b.w), vh = Math.min(1, b.sh / b.h);
      const cx = Math.max(vw / 2, Math.min(1 - vw / 2, 0.5 - V.x / b.w)), cy = Math.max(vh / 2, Math.min(1 - vh / 2, 0.5 - V.y / b.h));
      setRect({ x: cx - vw * 0.3, y: cy - vh * 0.3, w: vw * 0.6, h: vh * 0.6 });
    }
    if (caption.value === (on ? plain : cut)) caption.value = on ? cut : plain;
    draw(); sizeLine(); keepLabel();
    if (on) $('.go-frame').focus({ preventScroll: true });
  }
  function setRatio(v) {
    V.ratio = Number(v) || 0;
    $$('[data-ratio]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ratio === v)));
    if (!V.ratio || !V.rect) return;
    const k = V.ratio / V.nat, r = V.rect;
    let w = Math.sqrt(r.w * r.h * k), h = w / k;
    const fit = Math.min(1, 1 / w, 1 / h);
    w *= fit; h *= fit;
    setRect({ x: r.x + r.w / 2 - w / 2, y: r.y + r.h / 2 - h / 2, w, h });
  }
  function frameKey(e) {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!d) return;
    e.preventDefault();
    e.stopPropagation();
    if (e.shiftKey) sizeFrame(V.rect, 'se', d[0] * 0.02, (V.ratio ? d[0] / (V.ratio / V.nat) : d[1]) * 0.02);
    else setRect({ ...V.rect, x: V.rect.x + d[0] * 0.01, y: V.rect.y + d[1] * 0.01 });
  }

  // ═══ Подборка: копится из разных поисков, у каждой статьи своя ════════════
  const SLIM = ['source', 'id', 'title', 'creator', 'date', 'year', 'type', 'medium', 'institution', 'sourceName', 'credit', 'caption', 'page', 'thumb', 'thumb0', 'view', 'full', 'w', 'h', 'licence', 'dl'];
  const saveBasket = () => {
    const all = store.get('baskets', {});
    if (basket.length) all[mode.ref] = basket.map((b) => ({ ...b, at: Date.now(), it: Object.fromEntries(SLIM.filter((k) => b.it[k] != null).map((k) => [k, b.it[k]])) }));
    else delete all[mode.ref];
    const keep = Object.entries(all).sort((a, b) => (b[1][0]?.at || 0) - (a[1][0]?.at || 0)).slice(0, 12);
    store.set('baskets', Object.fromEntries(keep));
  };
  function keep(it, rect, caption, alt) {
    const key = keyOf(it, rect);
    if (basket.some((b) => b.key === key)) return false;
    if (basket.length >= BASKET_MAX) { note(`В подборке уже ${BASKET_MAX}`); return false; }
    basket.push({ key, it, rect: rect ? { ...rect } : null, caption: caption ?? captionOf(it, !!rect), alt: alt || '' });
    saveBasket();
    return true;
  }
  function drop(test) { basket = basket.filter((b) => !test(b)); saveBasket(); }

  function paintBasket() {
    const bar = $('.go-basket');
    bar.hidden = !basket.length;
    if (!basket.length) { bar.textContent = ''; return; }
    const html = `<div class="go-thumbs">${basket.map((b, i) => {
      const r = b.rect;
      const nat = b.it.w && b.it.h ? b.it.w / b.it.h : 1;
      const ratio = Math.min(2, Math.max(0.6, r ? (nat * r.w) / r.h : nat));
      const cut = r ? ` style="width:${100 / r.w}%;height:${100 / r.h}%;left:${(-r.x / r.w) * 100}%;top:${(-r.y / r.h) * 100}%"` : '';
      return `<button type="button" class="go-thumb${V.item === b ? ' is-open' : ''}" draggable="true" data-b="${i}" style="--r:${ratio}" aria-label="${esc(nameOf(b.it))}${r ? ', деталь' : ''}, ${i + 1} из ${basket.length}"><img src="${esc(b.it.thumb)}" alt="" draggable="false" referrerpolicy="no-referrer"${cut}></button>`;
    }).join('')}</div><div class="go-many"><button type="button" data-many="clear" class="is-text">Очистить</button>${mode.pick === 'one' ? '' : mode.pick === 'many'
      ? `<button type="button" data-many="done" class="is-main">Добавить: ${basket.length}</button>`
      : `<button type="button" data-many="single">По одному</button>${basket.length > 1 ? '<button type="button" data-many="gallery" class="is-main">Галереей</button>' : ''}`}</div>`;
    if (bar.dataset.html === html && bar.childElementCount) return;
    const held = document.activeElement?.dataset?.b;
    const left = bar.querySelector('.go-thumbs')?.scrollLeft || 0;
    bar.dataset.html = html;
    bar.innerHTML = html;
    bar.querySelector('.go-thumbs').scrollLeft = left;
    if (held !== undefined) bar.querySelector(`[data-b="${held}"]`)?.focus();
    lockButtons();
  }
  function shift(from, to) {
    if (from === to || !basket[from] || to < 0 || to >= basket.length) return;
    basket.splice(to, 0, ...basket.splice(from, 1));
    saveBasket();
    paintBasket();
  }

  // ═══ Копирование на наш сервер ════════════════════════════════════════════
  const ours = (u) => /^https:\/\/([a-z]+\.)?eprisjournal\.com\/(content\/)?uploads\//.test(u);
  async function grab(urls, signal) {
    for (const url of urls) {
      try {
        const res = await fetch(url, { signal, referrerPolicy: 'no-referrer' });
        if (!res.ok) continue;
        const got = await res.blob();
        if (/^image\//.test(got.type) && got.size > 1500) return got;
      } catch (e) { if (signal.aborted) throw e; }
    }
    return null;
  }
  // Источник не умеет резать сам: берём копию побольше и вырезаем в браузере.
  async function cutHere(it, rect, side, signal) {
    const blob = await grab(pathsOf(it, 4000), signal);
    if (!blob) return null;
    const bmp = await createImageBitmap(blob);
    const [w, h] = [bmp.width * rect.w, bmp.height * rect.h];
    const k = Math.min(1, side / Math.max(w, h));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(w * k);
    canvas.height = Math.round(h * k);
    canvas.getContext('2d').drawImage(bmp, bmp.width * rect.x, bmp.height * rect.y, w, h, 0, 0, canvas.width, canvas.height);
    bmp.close();
    return new Promise((ok) => { canvas.toBlob(ok, 'image/webp', 0.9); });
  }
  const copied = new Map();             // один и тот же файл дважды не загружаем
  async function copyHere(b, signal) {
    if (!b.rect && ours(b.it.full)) return b.it.full;
    if (copied.has(b.key)) return copied.get(b.key);
    const side = desk.pictureSide();
    const size = b.rect ? await measure(b.it) : null;
    let blob = await grab(pathsOf(b.it, side, b.rect, size), signal);
    if (!blob && b.rect) blob = await cutHere(b.it, b.rect, side, signal);
    if (!blob) throw new Error('Источник не отдал файл. Возьмите другую картинку.');
    const ext = { 'image/jpeg': '.jpg', 'image/png': '.png' }[blob.type] || '.webp';
    let file = new File([blob], fileNameOf(b.it, !!b.rect).replace(/\.webp$/, ext), { type: blob.type });
    if (blob.type !== 'image/webp') file = await desk.shrinkPicture(file);
    if (signal.aborted) throw new DOMException('stop', 'AbortError');
    const url = await desk.uploadPicture(file);
    copied.set(b.key, url);
    return url;
  }

  // Картинки идут по очереди: сервер один, а половина галереи хуже, чем ни одной.
  let queue = Promise.resolve();
  let jobs = 0;
  let stop = new AbortController();
  function lockButtons() { const off = jobs > 0 && !docked; $$('[data-put], [data-many]').forEach((x) => { x.disabled = off; }); }
  function bring(list) {
    const mine = stop;
    jobs += 1;
    lockButtons();
    const job = queue.then(async () => {
      const out = [];
      for (const [i, b] of list.entries()) {
        if (mine.signal.aborted) return null;
        note(list.length > 1 ? `Копирую: ${i + 1} из ${list.length}` : 'Копирую…', true);
        const url = await copyHere(b, mine.signal);
        out.push({ url, caption: line(b.caption), short: shortOf(b.it, !!b.rect), alt: line(b.alt), sourceUrl: sourceOf(b.it), origin: { url: b.it.full, href: b.it.page || '', variant: b.it.licence?.kind || 'web' } });
      }
      note('');
      return mine.signal.aborted ? null : out;
    }).catch((e) => {
      if (!mine.signal.aborted) note(e instanceof TypeError ? 'Нет связи. Повторите.' : desk.errorText(e));
      return null;
    }).finally(() => { jobs -= 1; lockButtons(); });
    queue = job;
    return job;
  }

  // origin: ключи url, href и variant переводчик на сервере не трогает.
  const blockOf = (g) => ({ type: 'image', content: g.url, caption: g.caption, alt: g.alt, align: 'center', width: 100, ...(g.sourceUrl ? { sourceUrl: g.sourceUrl } : {}), origin: g.origin });
  const galleryOf = (list) => ({ type: 'gallery', content: list.map((g) => g.url), alts: list.map((g) => g.short), caption: '', fit: 'full', stretched: true, origin: list.map((g) => g.origin) });

  // Пока файл копировался, текст могли править: место ищем по соседнему блоку.
  function anchorAt(place) {
    const blocks = entryNow()?.content;
    const before = Array.isArray(blocks) && place > 0 ? JSON.stringify(blocks[place - 1]) : '';
    return (content) => {
      if (!before || JSON.stringify(content[place - 1]) === before) return Math.min(place, content.length);
      const i = content.findIndex((b) => JSON.stringify(b) === before);
      return i >= 0 ? i + 1 : Math.min(place, content.length);
    };
  }
  function done(text, undo, at) {
    refreshUsed();
    if (docked) { mode.entry = entryNow(); const sel = $('[data-v="place"]'); if (sel) sel.innerHTML = placeOptions(); paint(); }
    else box.close();
    if (at != null) desk.goToBlock(mode.section, mode.id, at);
    desk.toast('success', text, 'Отменить', () => { if (!undo()) desk.warn('Откройте эту запись и отмените ещё раз.'); refreshUsed(); paint(); }, 10000);
  }
  const elsewhere = () => note('Открыта уже другая запись. Ничего не поставлено.');

  function intoText(blocks, find, text) {
    const { section, id } = mode;
    const prior = last;
    let at = 0;
    if (!desk.pictures(section, id, (model, content) => { at = find(content); content.splice(at, 0, ...blocks); })) { elsewhere(); return false; }
    last = { ref: mode.ref, i: at + blocks.length - 1 };
    if (mode.place != null) mode.place = at + blocks.length;
    done(text, () => desk.pictures(section, id, (model, content) => {
      last = prior;
      if (mode.place != null) mode.place = at;
      blocks.forEach((b) => { const i = content.findIndex((x) => JSON.stringify(x.content) === JSON.stringify(b.content)); if (i >= 0) content.splice(i, 1); });
    }), at);
    return true;
  }
  function intoCover(g) {
    const { section, id } = mode;
    let before = null;
    const ok = desk.pictures(section, id, (model) => {
      before = { imageUrl: model.imageUrl, imageSeed: model.imageSeed, imageFocus: model.imageFocus };
      model.imageUrl = g.url;
      if ('imageSeed' in model) model.imageSeed = '';
      if (model.imageFocus) model.imageFocus = '50% 50%'; // прежний центр был у прежней картинки
    });
    if (!ok) { elsewhere(); return; }
    done('Обложка заменена', () => desk.pictures(section, id, (model) => { Object.entries(before).forEach(([k, v]) => { if (v === undefined) delete model[k]; else model[k] = v; }); }));
  }
  // Пустой блок фото заполняется; остальные снимки подборки встают следом.
  function intoPhoto(g, index, rest) {
    const { section, id } = mode;
    let put = false;
    const ok = desk.pictures(section, id, (model, content) => {
      const b = content[index];
      if (b?.type !== 'image' || b.content) return;
      put = true;
      Object.assign(b, blockOf(g), { caption: b.caption || g.caption, align: b.align || 'center', width: b.width || 100 });
      content.splice(index + 1, 0, ...rest.map(blockOf));
    });
    if (!ok || !put) { elsewhere(); return; }
    done('Фото в тексте', () => desk.pictures(section, id, (model, content) => {
      const i = content.findIndex((x) => x.type === 'image' && x.content === g.url);
      if (i < 0) return;
      content.splice(i, 1 + rest.length, { type: 'image', content: '' });
    }));
  }
  function intoGallery(list, index) {
    const { section, id } = mode;
    const urls = list.map((g) => g.url);
    const ok = desk.pictures(section, id, (model, content) => {
      const b = content[index];
      if (!b || b.type !== 'gallery') return;
      const from = (b.content ||= []).length;
      b.alts = Array.from({ length: from }, (_, k) => b.alts?.[k] || '').concat(list.map((g) => g.short));
      b.content.push(...urls);
      b.origin = [...(Array.isArray(b.origin) ? b.origin : []), ...list.map((g) => g.origin)];
    });
    if (!ok) { elsewhere(); return; }
    done('Фото в галерее', () => desk.pictures(section, id, (model, content) => {
      const b = content.find((x) => x.type === 'gallery' && urls.every((u) => x.content?.includes(u)));
      if (!b) return;
      urls.forEach((u) => { const i = b.content.lastIndexOf(u); b.content.splice(i, 1); b.alts?.splice(i, 1); });
      b.origin = (b.origin || []).filter((o) => !list.some((g) => g.origin.url === o.url));
    }));
  }

  const current = () => ({ key: keyOf(V.it, V.rect), it: V.it, rect: V.rect && { ...V.rect }, caption: $('[data-v="caption"]').value, alt: $('[data-v="alt"]').value });
  async function put(how) {
    if (!V.it) return;
    const b = current();
    const was = V.item;
    const find = anchorAt(Number($('[data-v="place"]')?.value || 0));
    const got = await bring([b]);
    if (!got || !box.open) return;
    if (was) drop((x) => x === was);
    if (docked && V.it === b.it) closeView();
    if (how === 'pick') { const { done: give } = mode; box.close(); give(got); }
    else if (how === 'cover') intoCover(got[0]);
    else intoText([blockOf(got[0])], find, b.rect ? 'Деталь в тексте' : 'Фото в тексте');
  }
  async function putMany(how) {
    if (how === 'clear') {
      const was = basket;
      basket = []; saveBasket(); closeView(); paint();
      if (was.length > 1) { note(''); const p = $('.go-note'); p.innerHTML = 'Подборка очищена. <button type="button">Вернуть</button>'; p.hidden = false; p.querySelector('button').onclick = () => { basket = was; saveBasket(); note(''); paint(); }; noteTimer = setTimeout(() => note(''), 9000); }
      return;
    }
    const list = basket.slice();
    const find = anchorAt(placeNow(entryNow()?.content || []));
    const got = await bring(list);
    if (!got || !box.open) return;
    drop((b) => list.includes(b));
    closeView();
    if (how === 'done') { const { done: give } = mode; box.close(); give(got); return; }
    if (how === 'gallery' && got.length > 1) intoText([galleryOf(got)], find, 'Галерея в тексте');
    else intoText(got.map(blockOf), find, 'Фото в тексте');
  }

  function refreshUsed() {
    used = new Map();
    const data = desk.read() || {};
    const see = (ref, u) => { if (u && (!used.has(u) || ref === mode.ref)) used.set(u, ref); };
    ['articles', 'reviews'].forEach((section) => (Array.isArray(data[section]) ? data[section] : []).forEach((e) => {
      const ref = `${section}:${e.id}`;
      see(ref, e.imageUrl);
      (Array.isArray(e.content) ? e.content : []).forEach((b) => {
        [b?.origin].flat().forEach((o) => see(ref, o?.url));
        if (['image', 'gallery'].includes(b?.type)) [b.content].flat().forEach((u) => typeof u === 'string' && see(ref, u));
      });
    }));
  }

  // ═══ Сбоку: текст виден, картинки перетаскиваются в него ══════════════════
  let drag = null;
  function markDrop(node, cls) {
    document.querySelectorAll('.go-drop-before, .go-drop-after, .go-drop-in').forEach((n) => n.classList.remove('go-drop-before', 'go-drop-after', 'go-drop-in'));
    if (node) node.classList.add(cls);
  }
  function dropTarget(e) {
    const hero = e.target.closest?.('#wysCanvas .wys-hero, #revCanvas .wys-hero');
    if (hero) return { node: hero, cls: 'go-drop-in', kind: 'cover' };
    const block = e.target.closest?.('#wysCanvas .wys-block, #revCanvas [data-review-block]');
    if (!block) return null;
    const i = Number(block.dataset.i ?? block.dataset.reviewBlock);
    const gal = e.target.closest('.wys-gal');
    if (gal) return { node: gal, cls: 'go-drop-in', kind: 'gallery', i };
    const empty = e.target.closest('.pic-empty');
    if (empty) return { node: empty, cls: 'go-drop-in', kind: 'photo', i };
    const r = block.getBoundingClientRect();
    const before = e.clientY - r.top < r.height / 2;
    return { node: block, cls: before ? 'go-drop-before' : 'go-drop-after', kind: 'text', i: before ? i : i + 1 };
  }
  async function dropped(target, list) {
    const find = target.kind === 'text' ? anchorAt(target.i) : null;
    const got = await bring(list);
    if (!got) return;
    drop((b) => list.includes(b));
    if (target.kind === 'cover') intoCover(got[0]);
    else if (target.kind === 'gallery') intoGallery(got, target.i);
    else if (target.kind === 'photo') intoPhoto(got[0], target.i, got.slice(1));
    else intoText(got.map(blockOf), find, 'Фото в тексте');
    paint();
  }
  function dock(on) {
    docked = on && roomy() && !mode.pick;
    store.set('side', docked);
    show();
  }
  function show() {
    if (box.open) box.close();
    box.classList.toggle('is-side', docked);
    document.body.classList.toggle('go-side-on', docked);
    if (docked) box.show(); else box.showModal();
    const b = $('.go-dock');
    b.innerHTML = docked ? ICON.full : ICON.side;
    b.setAttribute('aria-label', docked ? 'Развернуть на весь экран' : 'Поставить сбоку от текста');
    b.title = docked ? 'На весь экран' : 'Сбоку от текста';
    b.hidden = !!mode.pick || !roomy();
    if (V.it) requestAnimationFrame(draw);
  }

  // ═══ Подсказки ════════════════════════════════════════════════════════════
  let hints = [];
  let hintAt = -1;
  let hintTimer = 0;
  function suggest(list) {
    hints = list;
    hintAt = -1;
    const ul = $('.go-suggest');
    ul.hidden = !list.length;
    $('.go-q').setAttribute('aria-expanded', String(!!list.length));
    $('.go-q').removeAttribute('aria-activedescendant');
    ul.innerHTML = list.map((x, i) => `<li role="option" id="goHint${i}" data-hint="${i}" aria-selected="false">${esc(x.name)}${x.note ? `<span>${esc(x.note)}</span>` : ''}</li>`).join('');
  }
  function askHints() {
    clearTimeout(hintTimer);
    const q = $('.go-q').value.trim();
    if (!q && S.q) { S.run?.abort(); Object.assign(S, { q: '', items: [], nodes: new Map(), related: [], loading: false, more: false, error: '' }); closeView(); screen(); paint(); start(); }
    if (q.length < 2 || /^https?:/i.test(q)) { suggest([]); return; }
    hintTimer = setTimeout(async () => {
      try {
        const data = await fetch(`${GO}/api/suggest?q=${enc(q)}`).then((r) => r.json());
        if ($('.go-q').value.trim() === q && document.activeElement === $('.go-q')) suggest((data.items || []).slice(0, 6));
      } catch { /* поиск работает и без подсказок */ }
    }, 180);
  }
  const ask = (q) => { clearTimeout(hintTimer); $('.go-q').value = q; void search(q); };

  function wire() {
    const input = $('.go-q');
    $('.go-head').addEventListener('submit', (e) => { e.preventDefault(); ask(hintAt >= 0 ? hints[hintAt].name : input.value); if (matchMedia('(hover: none)').matches) input.blur(); });
    input.addEventListener('input', askHints);
    input.addEventListener('blur', () => setTimeout(() => suggest([]), 150));
    input.addEventListener('keydown', (e) => {
      if (!hints.length) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        hintAt = (hintAt + 1 + (e.key === 'ArrowDown' ? 1 : -1) + hints.length + 1) % (hints.length + 1) - 1;
        $$('.go-suggest li').forEach((li, i) => li.setAttribute('aria-selected', String(i === hintAt)));
        if (hintAt >= 0) input.setAttribute('aria-activedescendant', `goHint${hintAt}`); else input.removeAttribute('aria-activedescendant');
      } else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); suggest([]); }
    });
    $('.go-suggest').addEventListener('mousedown', (e) => { const li = e.target.closest('[data-hint]'); if (li) { e.preventDefault(); ask(hints[+li.dataset.hint].name); } });

    box.addEventListener('change', (e) => {
      const f = e.target.dataset?.f;
      if (!f) return;
      S.f[f] = e.target.value;
      $('.go-scroll').scrollTop = 0;
      paint();
      if (f === 'color') { if (S.f.color) void readColors(); else colorRun += 1; }
    });
    box.addEventListener('input', (e) => { const k = e.target.dataset?.v; if (V.item && (k === 'caption' || k === 'alt')) { V.item[k] = e.target.value; saveBasket(); } });
    box.addEventListener('click', (e) => {
      const at = (sel) => e.target.closest(sel);
      let el;
      if ((e.target === box && !docked) || at('.go-close')) box.close();
      else if (at('.go-dock')) dock(!docked);
      else if (at('.go-back')) closeView();
      else if (at('.go-prev')) step(-1);
      else if (at('.go-next')) step(1);
      else if ((el = at('[data-zoom]'))) zoomTo(V.z * (el.dataset.zoom === '1' ? 1.6 : 1 / 1.6));
      else if (at('.go-crop')) frameOn(!V.rect);
      else if ((el = at('[data-ratio]'))) setRatio(el.dataset.ratio);
      else if (at('.go-keep')) {
        if (V.item) { const it = V.item; drop((b) => b === it); closeView(); paint(); }
        else { const b = current(); if (keep(b.it, b.rect, b.caption, b.alt)) paint(); keepLabel(); }
      } else if ((el = at('[data-ask]'))) ask(el.dataset.ask);
      else if ((el = at('[data-kind]'))) { S.f.kind = el.dataset.kind; $('.go-scroll').scrollTop = 0; paint(); }
      else if (at('.go-reset')) { S.f = { ...NO_FILTER, sort: S.f.sort }; colorRun += 1; paint(); }
      else if (at('.go-more')) void search(S.q, S.page + 1);
      else if ((el = at('[data-put]'))) void put(el.dataset.put);
      else if ((el = at('[data-many]'))) void putMany(el.dataset.many);
      else if ((el = at('[data-b]'))) { const b = basket[+el.dataset.b]; if (b) view(b.it, { item: b }); }
      else if ((el = at('.go-tile'))) {
        const it = S.items.find((x) => x.full === el.dataset.key);
        if (!it) return;
        if (at('.go-tick')) { if (inBasket(it)) drop((b) => b.it.full === it.full); else keep(it, null); paint(); keepLabelIfOpen(); }
        else if (at('.go-pic')) view(it);
      }
    });
    const keepLabelIfOpen = () => { if (V.it) keepLabel(); };
    box.addEventListener('keydown', (e) => {
      if (e.target.matches('.go-frame')) { frameKey(e); if (e.defaultPrevented) return; }
      if (e.target.dataset?.b !== undefined && e.altKey && /^Arrow(Left|Right)$/.test(e.key)) {
        e.preventDefault();
        const i = +e.target.dataset.b, to = i + (e.key === 'ArrowRight' ? 1 : -1);
        if (basket[to]) { shift(i, to); $(`[data-b="${to}"]`)?.focus(); }
        return;
      }
      if (e.target.dataset?.b !== undefined && /^(Delete|Backspace)$/.test(e.key)) { const b = basket[+e.target.dataset.b]; drop((x) => x === b); if (V.item === b) closeView(); paint(); return; }
      if (e.key === 'Escape' && docked) { e.preventDefault(); if (V.it) closeView(); else box.close(); return; }
      if (!V.it || e.target.matches('textarea, select, input')) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
      if (e.key === '+' || e.key === '=') zoomTo(V.z * 1.6);
      if (e.key === '-') zoomTo(V.z / 1.6);
    });
    // Escape сначала закрывает картинку, потом окно.
    box.addEventListener('cancel', (e) => { if (V.it) { e.preventDefault(); closeView(); } });
    box.addEventListener('close', () => {
      if (box.open) return; // событие приходит позже: окно уже переставлено и открыто снова
      if (!docked) { stop.abort(); stop = new AbortController(); }
      S.run?.abort();
      stopShelves();
      S.loading = false;
      note('');
      document.body.classList.remove('go-side-on');
    });

    // Перетаскивание: порядок в подборке и из окна сбоку прямо в текст.
    box.addEventListener('dragstart', (e) => {
      const thumb = e.target.closest?.('[data-b]');
      const card = e.target.closest?.('.go-tile');
      if (!thumb && !(card && docked)) { e.preventDefault(); return; }
      const it = card && S.items.find((x) => x.full === card.dataset.key);
      const b = thumb ? basket[+thumb.dataset.b] : { key: keyOf(it, null), it, rect: null, caption: captionOf(it), alt: '' };
      drag = { b, from: thumb ? +thumb.dataset.b : -1 };
      e.dataTransfer.effectAllowed = 'copyMove';
      e.dataTransfer.setData('text/plain', nameOf(b.it));
      const img = (thumb || card).querySelector('img');
      if (img) e.dataTransfer.setDragImage(thumb || card.querySelector('.go-pic'), 30, 30);
    });
    box.addEventListener('dragover', (e) => { const t = e.target.closest('[data-b]'); if (drag?.from >= 0 && t) { e.preventDefault(); if (+t.dataset.b !== drag.from) { shift(drag.from, +t.dataset.b); drag.from = +t.dataset.b; } } });
    box.addEventListener('drop', (e) => { if (drag) e.preventDefault(); });
    document.addEventListener('dragend', () => { drag = null; markDrop(null); });
    document.addEventListener('dragover', (e) => {
      if (!drag || box.contains(e.target)) return;
      const t = dropTarget(e);
      markDrop(t?.node, t?.cls);
      if (t) { e.preventDefault(); e.stopPropagation(); e.dataTransfer.dropEffect = 'copy'; }
    }, true);
    document.addEventListener('drop', (e) => {
      if (!drag || box.contains(e.target)) return;
      const t = dropTarget(e);
      const { b } = drag;
      drag = null;
      markDrop(null);
      if (!t) return;
      e.preventDefault();
      e.stopPropagation();
      void dropped(t, [b]);
    }, true);
    window.addEventListener('resize', () => { if (box.open && docked && !roomy()) { docked = false; show(); } });
  }

  // ═══ Открыть ══════════════════════════════════════════════════════════════
  // {} – свободно, { place } – место выбрано кнопкой «+», { q } – сразу искать,
  // { pick: 'one' | 'many', done } – картинку ждёт блок, обложка или галерея.
  async function open(opts = {}) {
    if (!desk) return;
    build();
    const { section, id, entry } = await desk.currentEntry();
    const ref = `${section}:${id}`;
    const same0 = mode.ref === ref;
    mode = { ...opts, section, id, entry, ref };
    if (!same0) {
      S.run?.abort();
      Object.assign(S, { q: '', items: [], seen: new Set(), nodes: new Map(), f: { ...NO_FILTER }, more: false, error: '', related: [] });
      $('.go-q').value = '';
      basket = store.get('baskets', {})[ref] || [];
    }
    closeView();
    refreshUsed();
    docked = !opts.pick && roomy() && store.get('side', false);
    show();
    // Прошлый поиск остаётся: вторую картинку обычно берут из той же выдачи.
    screen();
    paint();
    if (opts.q) ask(opts.q);
    else if (!S.q) start();
    if (!opts.q && !matchMedia('(hover: none)').matches) { $('.go-q').focus(); $('.go-q').select(); }
  }

  function begin() {
    if (desk || !window.eprisDesk) return;
    desk = window.eprisDesk;
    document.getElementById('goBtn')?.addEventListener('click', () => {
      const { section, id } = desk.current();
      if (!['articles', 'reviews'].includes(section) || !id) { desk.warn('Сначала откройте статью или обзор.'); return; }
      void open();
    });
    document.addEventListener('focusin', (e) => {
      const node = e.target.closest?.('#wysCanvas .wys-block, #revCanvas [data-review-block]');
      if (!node) return;
      const now = desk.current();
      last = { ref: `${now.section}:${now.id}`, i: Number(node.dataset.i ?? node.dataset.reviewBlock) };
      if (docked && box?.open && mode.ref === last.ref) { mode.place = null; const sel = $('[data-v="place"]'); if (sel) sel.innerHTML = placeOptions(); }
    });
    // Окно сбоку живёт рядом с одной записью: открыли другую – оно закрывается.
    const leave = () => setTimeout(() => { if (!box?.open || !docked) return; const now = desk.current(); if (`${now.section}:${now.id}` !== mode.ref) box.close(); }, 0);
    ['visualSection', 'visualEntry'].forEach((x) => document.getElementById(x)?.addEventListener('change', leave));
    document.querySelectorAll('.tab-btn').forEach((b) => b.addEventListener('click', () => { if (b.dataset.tab !== 'content' && docked && box?.open) box.close(); }));
  }
  root.eprisGo = { open };
  window.addEventListener('epris:desk', begin);
  begin();
})(window);
