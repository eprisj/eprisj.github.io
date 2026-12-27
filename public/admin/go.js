/* Поиск картинок go.eprisjournal.com внутри редактора: искать, посмотреть крупно,
   поправить подпись и поставить в текст, на обложку или в галерею.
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

  const line = (s) => String(s == null ? '' : s).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  const bare = (s) => line(s).replace(/[\s.,;:]+$/, '');
  const same = (s) => line(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

  const dateOf = (it) => bare(it.date).replace(/\bca?\.\s*/gi, 'c. ').replace(/(\d)\s*[-–]\s*(?=\d)/g, '$1–');

  // «Автор, Название, год. Техника. Музей, город.» – как в подписях журнала.
  function captionOf(it) {
    const kind = it.licence?.kind;
    const label = line(it.licence?.label);
    // Уже печатали у нас: подпись редактор писал сам, берём её целиком.
    if (it.source === 'epris') return line(it.caption).replace(/\.*\s*Published in EPRIS Journal\b.*$/, '.');
    // Права неизвестны: автора снимка редактор вписывает сам.
    if (kind === 'web') return bare(it.title) ? `${bare(it.title)}.` : '';
    if (it.source === 'openverse' || kind === 'press' || kind === 'site') return line(it.caption).replace(/\.{2,}/g, '.');
    const creator = bare(line(it.creator).replace(/;\s*(publisher|printer|engraver|author)\b.*$/i, ''));
    const title = bare(it.title);
    const head = [creator && !same(title).startsWith(same(creator)) ? creator : '', title || 'Untitled', dateOf(it)].filter(Boolean).join(', ');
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
  const shortOf = (it) => [bare(it.title) || 'Untitled', dateOf(it)].filter(Boolean).join(', ');
  // Ссылка под фото видна читателю: ставим её только там, где этого требует лицензия.
  const sourceOf = (it) => (/^CC BY/i.test(line(it.licence?.label)) && /^https:\/\//.test(it.page || '') ? it.page : '');

  function fileNameOf(it) {
    const text = `${line(it.creator)} ${line(it.title)}`.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    return (text.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 70).replace(/-+$/, '') || 'picture') + '.webp';
  }

  // Откуда брать файл: сначала уменьшенная копия нужного размера, потом запасные пути.
  function pathsOf(it, side) {
    const small = (u) => `https://wsrv.nl/?url=${encodeURIComponent(u)}&w=${side}&h=${side}&fit=inside&we&output=webp&q=88`;
    const iiif = /\/full\/(full|max)\//.test(it.full || '') ? it.full.replace(/\/full\/(full|max)\//, `/full/!${side},${side}/`) : '';
    const own = it.dl && it.full ? `${GO}/api/download?u=${encodeURIComponent(it.full)}&t=${encodeURIComponent(it.dl)}` : '';
    return [iiif && small(iiif), it.full && small(it.full), own, it.view && it.view !== it.full && small(it.view)].filter(Boolean);
  }

  // Имена из статьи – готовые запросы. Чем чаще имя, тем раньше.
  function namesIn(entry) {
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
        if (words.length < 2 || words.some((w) => /[’']s?$/u.test(w) || /^(Museum|Gallery|Museo|Musée|Institute|Collection|Foundation|Street|University|Journal|Library|Palace|Church)$/u.test(w))) continue;
        const name = words.join(' ');
        count.set(name, (count.get(name) || 0) + 1);
      }
    });
    const head = same(entry?.title);
    count.forEach((n, name) => { if (head.includes(same(name))) count.set(name, n + 20); else if (n > 1 && head.includes(same(name.split(' ').pop()))) count.set(name, n * 2); });
    return [...count].sort((a, b) => b[1] - a[1]).slice(0, 7).map(([name]) => name);
  }

  root.eprisGoText = { captionOf, shortOf, sourceOf, fileNameOf, pathsOf, namesIn };
  if (typeof document === 'undefined') return;

  // ═══ Окно ═════════════════════════════════════════════════════════════════
  const icon = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const CLOSE = icon('<path d="M6 6l12 12M18 6 6 18"/>');
  const CHECK = icon('<path d="m5 12.5 4.5 4.5L19 7.5"/>');
  let desk = null;
  let box = null;
  let mode = {};
  let last = null;                // последний блок, где стоял курсор
  let busy = null;                // идёт копирование: AbortController
  const S = { q: '', items: [], seen: new Set(), shown: 0, kind: 'all', big: false, page: 1, run: null, loading: false, more: false, error: '', hint: '', open: null, picked: new Map() };
  const esc = (s) => desk.escapeHtml(String(s == null ? '' : s));
  const $ = (sel) => box.querySelector(sel);
  const keyOf = (it) => it.full;
  const sideOf = (it) => Math.max(Number(it.w) || 0, Number(it.h) || 0);

  function build() {
    if (box) return;
    box = document.createElement('dialog');
    box.className = 'go-dialog';
    box.setAttribute('aria-label', 'Поиск картинок');
    box.innerHTML = `
      <form class="go-head">
        <input class="go-q" type="search" role="combobox" aria-expanded="false" aria-controls="goSuggest" aria-autocomplete="list" aria-label="Что найти" placeholder="Художник, музей, тема" autocomplete="off" spellcheck="false" enterkeyhint="search">
        <button type="submit" class="go-find">Найти</button>
        <button type="button" class="go-close" aria-label="Закрыть">${CLOSE}</button>
        <ul id="goSuggest" class="go-suggest" role="listbox" aria-label="Подсказки" hidden></ul>
      </form>
      <div class="go-names"></div>
      <div class="go-bar"><div class="go-kinds" role="group" aria-label="Права"></div><label class="go-big"><input type="checkbox"> Только крупные</label></div>
      <div class="go-body"><div class="go-results"><div class="go-grid"></div><p class="go-status" aria-live="polite"></p><button type="button" class="go-more" hidden>Ещё</button></div><section class="go-view" aria-label="Картинка" hidden></section></div>
      <div class="go-picked" hidden></div>`;
    document.body.appendChild(box);
    wire();
  }

  // ── поиск ────────────────────────────────────────────────────────────────
  async function search(q, page = 1) {
    q = q.trim().replace(/\s+/g, ' ');
    if (q.length < 2) return;
    S.run?.abort();
    const run = new AbortController();
    if (page === 1) {
      Object.assign(S, { q, items: [], seen: new Set(), kind: 'all', open: null, hint: '' });
      S.picked.clear();
      $('.go-results').scrollTop = 0;
      view(null);
    }
    Object.assign(S, { run, page, loading: true, more: false, error: '' });
    suggest([]);
    paint(true);
    // Первые источники приходят вразнобой: секунду собираем и ставим лучшее вперёд,
    // дальше только дописываем в конец – сетка под рукой не прыгает.
    let held = page === 1 ? [] : null;
    const put = (list) => { const rank = (it) => (it.score || 0) - (it.licence?.kind === 'web' ? 1 : 0); S.items.push(...list.sort((a, b) => rank(b) - rank(a))); paint(); };
    const release = () => { if (held && S.run === run) { const list = held; held = null; put(list); } };
    const timer = setTimeout(release, 1300);
    let found = 0;
    const take = (m) => {
      if (m.type === 'done') { S.hint = m.didYouMean && typeof m.didYouMean === 'string' ? m.didYouMean : ''; return; }
      const fresh = (m.items || []).filter((it) => it.full && it.thumb && !it.media && !it.graphic && !S.seen.has(it.full) && S.seen.add(it.full));
      found += fresh.length;
      if (!fresh.length) return;
      if (held) held.push(...fresh); else put(fresh);
    };
    try {
      const res = await fetch(`${GO}/api/search?q=${encodeURIComponent(q)}&page=${page}`, { signal: run.signal });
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
        if (done) break;
      }
    } catch (e) {
      if (run.signal.aborted) return;
      S.error = e instanceof TypeError || e instanceof SyntaxError ? 'Нет связи с Go. Повторите через минуту.' : e.message;
    } finally {
      clearTimeout(timer);
      if (S.run === run) { release(); S.loading = false; S.more = !S.error && page < 6 && found > 0; paint(); }
    }
  }

  const visible = () => S.items.filter((it) => (S.kind === 'all' || it.licence?.kind === S.kind) && (!S.big || sideOf(it) >= 1600));

  function tile(it) {
    const ratio = Math.min(2.6, Math.max(0.5, (it.w && it.h ? it.w / it.h : 1)));
    const name = [line(it.title) || 'Без названия', line(it.creator)].filter(Boolean).join(', ');
    const node = document.createElement('div');
    node.className = 'go-tile';
    node.style.setProperty('--r', ratio);
    node.dataset.key = keyOf(it);
    node.innerHTML = `<button type="button" class="go-pic" aria-label="${esc(name)}"><img src="${esc(it.thumb)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer"><span class="go-size">${it.w && it.h ? `${it.w} × ${it.h}` : ''}</span></button>
      ${mode.pick === 'one' ? '' : `<button type="button" class="go-tick" aria-pressed="${S.picked.has(keyOf(it))}" aria-label="Отметить: ${esc(name)}">${CHECK}</button>`}
      <p><b>${esc(line(it.title) || 'Без названия')}</b><span>${esc([line(it.creator), line(it.sourceName || it.institution)].filter(Boolean).join(' · '))}</span></p>`;
    const img = node.querySelector('img');
    img.onload = () => { if (!(it.w && it.h) && img.naturalHeight) node.style.setProperty('--r', Math.min(2.6, Math.max(0.5, img.naturalWidth / img.naturalHeight))); };
    // Миниатюра не открылась: пробуем запасные адреса, потом убираем плитку.
    const spare = [it.thumb0, it.view].filter((u) => u && u !== it.thumb);
    img.onerror = () => {
      if (spare.length) { img.src = spare.shift(); return; }
      node.remove();
      const i = S.items.indexOf(it);
      if (i >= 0) { S.items.splice(i, 1); S.shown -= 1; S.picked.delete(keyOf(it)); }
      clearTimeout(S.recount);
      S.recount = setTimeout(() => paint(), 300);
    };
    return node;
  }

  function paint(fresh) {
    const list = visible();
    const grid = $('.go-grid');
    if (fresh) { S.shown = 0; if (S.page === 1) grid.textContent = ''; else S.shown = list.length; }
    if (S.shown < list.length) { grid.append(...list.slice(S.shown).map(tile)); S.shown = list.length; }
    const count = {};
    S.items.forEach((it) => { const k = it.licence?.kind; if (RIGHTS[k]) count[k] = (count[k] || 0) + 1; });
    const kinds = Object.keys(RIGHTS).filter((k) => count[k]);
    const focused = document.activeElement?.dataset?.kind;
    $('.go-kinds').innerHTML = S.items.length ? [['all', 'Все', S.items.length], ...kinds.map((k) => [k, RIGHTS[k][0], count[k]])]
      .map(([k, label, n]) => `<button type="button" data-kind="${k}" aria-pressed="${S.kind === k}">${label} <i>${n}</i></button>`).join('') : '';
    if (focused) $(`[data-kind="${focused}"]`)?.focus();
    $('.go-bar').hidden = !S.items.length;
    const status = $('.go-status');
    if (S.error) status.textContent = S.error;
    else if (S.loading) status.textContent = 'Ищу…';
    else if (S.q && !S.items.length) status.innerHTML = S.hint ? `Ничего не нашлось. <button type="button" data-ask="${esc(S.hint)}">${esc(S.hint)}</button>?` : 'Ничего не нашлось';
    else if (S.q && !list.length) status.textContent = 'Таких нет';
    else status.textContent = '';
    $('.go-more').hidden = !S.more || S.loading;
    $('.go-names').hidden = !!S.q || !$('.go-names').childElementCount;
    paintPicked();
  }

  function paintPicked() {
    const bar = $('.go-picked');
    const n = S.picked.size;
    bar.hidden = !n || !!busy;
    if (n) bar.innerHTML = `<span>Выбрано: ${n}</span><button type="button" data-many="clear" class="is-text">Снять</button>${mode.pick === 'many'
      ? '<button type="button" data-many="done" class="is-main">Добавить</button>'
      : '<button type="button" data-many="single">По одному</button><button type="button" data-many="gallery" class="is-main">Галереей</button>'}`;
  }

  // ── крупный вид ──────────────────────────────────────────────────────────
  function placeOptions(entry) {
    const blocks = Array.isArray(entry?.content) ? entry.content : [];
    const KIND = { image: 'Фото', gallery: 'Галерея', video: 'Видео', link: 'Ссылка', audio: 'Аудио', map: 'Карта', checklist: 'Чеклист', poll: 'Опрос' };
    const rows = blocks.map((b, i) => {
      const type = String(b?.type || 'text').toLowerCase();
      const text = line(KIND[type] ? b.caption : b.content);
      return [i + 1, `${i + 1}. ${KIND[type] ? KIND[type] + (text ? ': ' : '') : ''}${text.slice(0, 62)}${text.length > 62 ? '…' : ''}`];
    });
    const at = placeNow();
    return `<option value="0"${at === 0 ? ' selected' : ''}>В начало</option>` + rows.map(([v, t]) => `<option value="${v}"${v === at ? ' selected' : ''}>После ${esc(t)}</option>`).join('');
  }

  function view(it) {
    const panel = $('.go-view');
    const was = S.open;
    S.open = it;
    box.classList.toggle('is-viewing', !!it);
    box.querySelectorAll('.go-tile.is-open').forEach((n) => n.classList.remove('is-open'));
    if (!it) {
      panel.hidden = true;
      panel.textContent = '';
      if (was) nodeOf(was)?.querySelector('.go-pic').focus({ preventScroll: true });
      return;
    }
    const kind = it.licence?.kind;
    const small = sideOf(it) && sideOf(it) < 1200;
    nodeOf(it)?.classList.add('is-open');
    panel.innerHTML = `<button type="button" class="go-back" aria-label="Закрыть картинку">${CLOSE}</button>
      <div class="go-big-pic"><img src="${esc(it.thumb)}" alt="" referrerpolicy="no-referrer"></div>
      <dl><div><dt>Права</dt><dd>${esc(it.licence?.label || '')}${it.source !== 'epris' && RIGHTS[kind]?.[1] ? `<br>${RIGHTS[kind][1]}` : ''}</dd></div>
        <div><dt>Размер</dt><dd class="go-px${small ? ' is-small' : ''}">${it.w && it.h ? `${it.w} × ${it.h}${small ? ', мелкая' : ''}` : ''}</dd></div>
        <div><dt>Источник</dt><dd>${/^https?:/.test(it.page || '') ? `<a href="${esc(it.page)}" target="_blank" rel="noopener noreferrer">${esc(line(it.sourceName || it.institution))}</a>` : esc(line(it.sourceName || it.institution))}</dd></div></dl>
      <label class="go-field"><span>Подпись</span><textarea rows="3">${esc(captionOf(it))}</textarea></label>
      ${mode.pick ? '' : `<label class="go-field"><span>Место в тексте</span><select>${placeOptions(mode.entry)}</select></label>`}
      <div class="go-foot"><p class="go-doing" aria-live="polite"></p><div class="go-acts">${mode.pick ? `<button type="button" class="is-main" data-put="pick">${mode.pick === 'many' ? 'Добавить' : 'Поставить'}</button>`
        : '<button type="button" class="is-main" data-put="text">В текст</button><button type="button" data-put="cover">На обложку</button>'}</div></div>`;
    panel.hidden = false;
    panel.scrollTop = 0;
    const img = panel.querySelector('img');
    const large = new Image();
    large.referrerPolicy = 'no-referrer';
    large.onload = () => {
      if (S.open !== it) return;
      img.src = large.src;
      if (!(it.w && it.h)) {
        const px = panel.querySelector('.go-px');
        px.textContent = `${large.naturalWidth} × ${large.naturalHeight}`;
      }
    };
    large.src = it.view || it.full;
    panel.querySelector('.go-back').focus({ preventScroll: true });
  }
  const nodeOf = (it) => box.querySelector(`.go-tile[data-key="${CSS.escape(keyOf(it))}"]`);
  function step(by) {
    const list = visible();
    const i = list.indexOf(S.open) + by;
    if (!S.open || !list[i]) return;
    view(list[i]);
    nodeOf(list[i])?.scrollIntoView({ block: 'nearest' });
  }

  // ── копирование на наш сервер ────────────────────────────────────────────
  async function copyHere(it, signal) {
    if (/^https:\/\/([a-z]+\.)?eprisjournal\.com\/(content\/)?uploads\//.test(it.full)) return it.full; // уже наш файл
    let blob = null;
    for (const url of pathsOf(it, desk.pictureSide())) {
      try {
        const res = await fetch(url, { signal, referrerPolicy: 'no-referrer' });
        if (!res.ok) continue;
        const got = await res.blob();
        if (!/^image\//.test(got.type) || got.size < 1500) continue;
        blob = got;
        break;
      } catch (e) { if (signal.aborted) throw e; }
    }
    if (!blob) throw new Error('Источник не отдал файл. Возьмите другую картинку.');
    const ext = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' }[blob.type] || '.webp';
    let file = new File([blob], fileNameOf(it).replace(/\.webp$/, ext), { type: blob.type });
    if (blob.type !== 'image/webp') file = await desk.shrinkPicture(file);
    if (signal.aborted) throw new DOMException('stop', 'AbortError');
    return desk.uploadPicture(file);
  }

  // Картинки по очереди: сервер один, а половина галереи хуже, чем ни одной.
  async function bring(list, say) {
    if (busy) return null;
    busy = new AbortController();
    const mine = busy;
    box.classList.add('is-busy');
    box.querySelectorAll('[data-put], [data-many]').forEach((b) => { b.disabled = true; });
    const out = [];
    try {
      for (const [i, one] of list.entries()) {
        say(list.length > 1 ? `Копирую: ${i + 1} из ${list.length}` : 'Копирую…');
        const url = await copyHere(one.it, mine.signal);
        out.push({ url, caption: one.caption, short: shortOf(one.it), sourceUrl: sourceOf(one.it) });
      }
      say('');
      return out;
    } catch (e) {
      if (!mine.signal.aborted) say(e instanceof TypeError ? 'Нет связи. Повторите.' : desk.errorText(e)); // в самом окне: уведомления остаются под ним
      return null;
    } finally {
      if (busy === mine) busy = null;
      box.classList.remove('is-busy');
      box.querySelectorAll('[data-put], [data-many]').forEach((b) => { b.disabled = false; });
      paintPicked();
    }
  }

  const blockOf = (g) => ({ type: 'image', content: g.url, caption: g.caption, alt: '', align: 'center', width: 100, ...(g.sourceUrl ? { sourceUrl: g.sourceUrl } : {}) });
  const galleryOf = (list) => ({ type: 'gallery', content: list.map((g) => g.url), alts: list.map((g) => g.short), caption: '', fit: 'full', stretched: true });

  function intoText(blocks, place, text) {
    const { section, id } = mode;
    const ok = desk.pictures(section, id, (model, content) => { content.splice(Math.min(place, content.length), 0, ...blocks); });
    if (!ok) { desk.warn('Открыта уже другая запись. Картинка не поставлена.'); return; }
    box.close();
    desk.goToBlock(section, id, place);
    desk.toast('success', text, 'Отменить', () => {
      const undone = desk.pictures(section, id, (model, content) => {
        blocks.forEach((b) => { const i = content.findIndex((x) => JSON.stringify(x.content) === JSON.stringify(b.content)); if (i >= 0) content.splice(i, 1); });
      });
      if (!undone) desk.warn('Откройте эту запись и отмените ещё раз.');
    }, 10000);
  }

  function intoCover(g) {
    const { section, id } = mode;
    let before = null;
    const ok = desk.pictures(section, id, (model) => { before = { imageUrl: model.imageUrl, imageSeed: model.imageSeed }; model.imageUrl = g.url; if ('imageSeed' in model) model.imageSeed = ''; });
    if (!ok) { desk.warn('Открыта уже другая запись. Обложка не изменена.'); return; }
    box.close();
    desk.toast('success', 'Обложка заменена', 'Отменить', () => {
      if (!desk.pictures(section, id, (model) => { model.imageUrl = before.imageUrl; if (before.imageSeed !== undefined) model.imageSeed = before.imageSeed; })) desk.warn('Откройте эту запись и отмените ещё раз.');
    }, 10000);
  }

  async function put(how) {
    const it = S.open;
    if (!it) return;
    const caption = line($('.go-view textarea').value);
    const place = Number($('.go-view select')?.value || 0);
    const got = await bring([{ it, caption }], (t) => { const p = $('.go-doing'); if (p) p.textContent = t; });
    if (!got || !box.open) return;
    if (how === 'pick') { const { done } = mode; box.close(); done(got); }
    else if (how === 'cover') intoCover(got[0]);
    else intoText([blockOf(got[0])], place, 'Фото в тексте');
  }

  async function putMany(how) {
    if (how === 'clear') {
      S.picked.clear();
      box.querySelectorAll('.go-tick').forEach((b) => b.setAttribute('aria-pressed', 'false'));
      paintPicked();
      return;
    }
    const list = [...S.picked.values()].map((it) => ({ it, caption: captionOf(it) }));
    const got = await bring(list, (t) => { $('.go-status').textContent = t; });
    if (!got || !box.open) return;
    if (how === 'done') { const { done } = mode; box.close(); done(got); return; }
    const place = placeNow();
    if (how === 'gallery' && got.length > 1) intoText([galleryOf(got)], place, 'Галерея в тексте');
    else intoText(got.map(blockOf), place, 'Фото в тексте');
  }
  function placeNow() {
    const blocks = Array.isArray(mode.entry?.content) ? mode.entry.content : [];
    if (mode.place != null) return mode.place;
    if (last && last.ref === mode.ref && last.i < blocks.length) return last.i + 1;
    // Курсора в тексте не было: конец статьи, но выше ссылок и примечаний.
    let at = blocks.length;
    while (at > 1 && /^(link|note|header)$/i.test(blocks[at - 1]?.type)) at -= 1;
    return at;
  }

  // ── подсказки ────────────────────────────────────────────────────────────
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
    if (q.length < 2) { suggest([]); return; }
    hintTimer = setTimeout(async () => {
      try {
        const data = await fetch(`${GO}/api/suggest?q=${encodeURIComponent(q)}`).then((r) => r.json());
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
        hintAt = (hintAt + (e.key === 'ArrowDown' ? 1 : -1) + hints.length + 1) % (hints.length + 1);
        if (hintAt === hints.length) hintAt = -1;
        box.querySelectorAll('.go-suggest li').forEach((li, i) => li.setAttribute('aria-selected', String(i === hintAt)));
        if (hintAt >= 0) input.setAttribute('aria-activedescendant', `goHint${hintAt}`); else input.removeAttribute('aria-activedescendant');
      } else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); suggest([]); }
    });
    $('.go-suggest').addEventListener('mousedown', (e) => { const li = e.target.closest('[data-hint]'); if (li) { e.preventDefault(); ask(hints[+li.dataset.hint].name); } });
    $('.go-big input').addEventListener('change', (e) => { S.big = e.target.checked; repaint(); });
    box.addEventListener('click', (e) => {
      const at = (sel) => e.target.closest(sel);
      let el;
      if (e.target === box || at('.go-close')) box.close();
      else if (at('.go-back')) view(null);
      else if ((el = at('[data-ask]'))) ask(el.dataset.ask);
      else if ((el = at('[data-kind]'))) { S.kind = el.dataset.kind; repaint(); }
      else if (at('.go-more')) void search(S.q, S.page + 1);
      else if ((el = at('[data-put]'))) void put(el.dataset.put);
      else if ((el = at('[data-many]'))) void putMany(el.dataset.many);
      else if ((el = at('.go-tile'))) {
        const it = S.items.find((x) => keyOf(x) === el.dataset.key);
        const tick = at('.go-tick');
        if (!it || busy) return;
        if (tick) {
          if (S.picked.has(keyOf(it))) S.picked.delete(keyOf(it)); else S.picked.set(keyOf(it), it);
          tick.setAttribute('aria-pressed', String(S.picked.has(keyOf(it))));
          paintPicked();
        } else if (at('.go-pic')) view(it);
      }
    });
    box.addEventListener('keydown', (e) => {
      if (!S.open || e.target.matches('textarea, select, input')) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    });
    // Escape сначала закрывает картинку, потом окно.
    box.addEventListener('cancel', (e) => { if (S.open) { e.preventDefault(); view(null); } });
    box.addEventListener('close', () => { busy?.abort(); S.run?.abort(); S.loading = false; });
  }
  function repaint() { const page = S.page; S.page = 1; paint(true); S.page = page; if (S.open && !visible().includes(S.open)) view(null); }

  // opts: {} – свободный режим, { place } – место уже выбрано кнопкой «+»,
  // { pick: 'one' | 'many', done } – картинку ждёт блок, обложка или галерея.
  async function open(opts = {}) {
    if (!desk) return;
    build();
    const { section, id, entry } = await desk.currentEntry();
    mode = { ...opts, section, id, entry, ref: `${section}:${id}` };
    S.picked.clear();
    view(null);
    $('.go-names').innerHTML = namesIn(entry).map((n) => `<button type="button" data-ask="${esc(n)}">${esc(n)}</button>`).join('');
    // Прошлый поиск остаётся: вторую картинку обычно берут из той же выдачи.
    if (S.forRef !== mode.ref) { Object.assign(S, { q: '', items: [], seen: new Set(), more: false, error: '' }); $('.go-q').value = ''; S.forRef = mode.ref; }
    repaint();
    if (!box.open) box.showModal();
    if (!matchMedia('(hover: none)').matches) { $('.go-q').focus(); $('.go-q').select(); }
  }

  function start() {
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
    });
  }
  root.eprisGo = { open };
  window.addEventListener('epris:desk', start);
  start();
})(window);
