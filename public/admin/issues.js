/* Выпуски: копилка следующего номера, разделы и порядок, данные для главной и /issue.
   Правила – issue-rules.js, проверка материалов – check.js, сохранение – window.eprisDesk.
   Правки живут в памяти, пока не нажато «Сохранить»; каждый номер уходит отдельной записью. */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const R = window.eprisIssueRules;
  const STATUS = [['draft', 'Черновик'], ['published', 'Текущий'], ['archived', 'Архив']];
  let desk = null;
  const S = { issues: null, dirty: new Set(), open: null, tab: 'body', pane: 'in', later: false, busy: false, saved: false };

  const esc = (s) => desk.escapeHtml(String(s == null ? '' : s));
  const plural = (n, one, few, many) => {
    const a = n % 10, b = n % 100;
    return a === 1 && b !== 11 ? one : a >= 2 && a <= 4 && (b < 12 || b > 14) ? few : many;
  };
  const icon = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const ICON = {
    up: icon('<path d="m6 15 6-6 6 6"/>'), down: icon('<path d="m6 9 6 6 6-6"/>'), close: icon('<path d="M6 6l12 12M18 6 6 18"/>'),
    back: icon('<path d="m15 5-7 7 7 7"/>'), plus: icon('<path d="M12 5v14M5 12h14"/>'),
    star: icon('<path d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.600 9.700l5.800-.800z"/>'),
  };
  const say = (text) => { $('issuesLive').textContent = text; };
  const isOn = () => $('tab-issues').classList.contains('active');

  // ── Данные ────────────────────────────────────────────────────────────────
  // Чужие правки с сервера берём, свои несохранённые не трогаем.
  function sync() {
    const stored = Array.isArray(desk.read()?.issues) ? desk.read().issues : null;
    if (!stored) return;
    const mine = (S.issues || []).filter((i) => S.dirty.has(i.id));
    const fresh = stored.map((i) => mine.find((m) => m.id === Number(i.id)) || { ...JSON.parse(JSON.stringify(i)), id: Number(i.id) });
    S.issues = [...fresh, ...mine.filter((m) => !fresh.includes(m))];
    if (S.open != null && !S.issues.some((i) => i.id === S.open)) S.open = null;
  }
  const current = () => S.issues.find((i) => i.id === S.open) || null;
  function put(next) {
    S.issues = S.issues.map((i) => (i.id === next.id ? next : i));
    S.dirty.add(next.id);
    S.saved = false;
  }
  const order = () => {
    const rank = (i) => (i.status === 'draft' ? 0 : i.status === 'published' && i.url ? 1 : i.url ? 2 : 3);
    return S.issues.slice().sort((a, b) => rank(a) - rank(b) || b.id - a.id);
  };

  const ready = new WeakMap();
  function readiness(entry) {
    if (!ready.has(entry)) ready.set(entry, R.readiness(entry, window.eprisCheck.check));
    return ready.get(entry);
  }

  // У снимков редакции на сервере есть малая копия; у чужих адресов берём сам снимок.
  function picture(url) {
    const src = String(url || '');
    if (!/^https?:/.test(src)) return '<span class="isx-pic"></span>';
    const m = src.match(/^https:\/\/(?:api\.)?eprisjournal\.com\/uploads\/(?!sizes\/)(.+)\.(?:jpe?g|png|webp)(?:\?.*)?$/i);
    const small = m ? `https://api.eprisjournal.com/uploads/sizes/${m[1]}-480w.webp` : src;
    return `<img class="isx-pic" src="${esc(small)}" data-full="${esc(src)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" draggable="false">`;
  }

  // ── Список номеров ────────────────────────────────────────────────────────
  function listHtml(data) {
    const waiting = R.pool(data, S.issues).ready.length;
    return `
      <div class="isx-bar">
        <span class="isx-sum">Ещё не в номере: ${waiting}</span>
        <button type="button" class="isx-btn is-main" data-x="new" data-k="new">Новый выпуск</button>
      </div>
      <ul class="isx-issues">${order().map((issue) => {
        const n = R.refsOf(issue).length;
        const meta = [issue.season, issue.number, `${n} ${plural(n, 'материал', 'материала', 'материалов')}`, issue.pages ? `${issue.pages} стр.` : ''].filter(Boolean).join(' · ');
        return `<li><button type="button" class="isx-issue" data-x="open" data-id="${issue.id}" data-k="open-${issue.id}">
          ${/^https?:/.test(issue.coverUrl || '') ? `<img src="${esc(issue.coverUrl)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">` : '<span class="isx-nocover"></span>'}
          <span class="isx-issue-text"><b>${esc(issue.name || 'Без названия')}</b><span>${esc(meta)}</span></span>
          <span class="isx-state${issue.status === 'published' ? ' is-on' : ''}">${S.dirty.has(issue.id) ? 'Не сохранён' : (STATUS.find(([k]) => k === issue.status) || STATUS[0])[1]}</span>
        </button></li>`;
      }).join('')}</ul>`;
  }

  // ── Состав ────────────────────────────────────────────────────────────────
  function metaOf(m) {
    const bits = [m.section === 'reviews' ? 'Обзор' : String(m.entry.category || '').trim(), `≈ ${R.pagesOf(m.entry)} стр.`];
    return bits.filter(Boolean).map((b) => esc(b[0].toUpperCase() + b.slice(1))).join(' · ');
  }
  function stateLine(m) {
    const { stop, look } = readiness(m.entry);
    return `${stop.length ? `<span class="isx-stop">${esc(stop.join(', '))}</span>` : ''}${look.length ? `<span class="isx-look">${esc(look.join(', '))}</span>` : ''}`;
  }
  const titleOf = (m) => String(m.entry.title || '').trim() || 'Без заголовка';

  function itemHtml(issue, ref, all, sections, si, i, edit) {
    const m = all.get(ref);
    if (!m) return `<li class="isx-item" data-ref="${ref}"><span class="isx-pic"></span><span class="isx-text"><b>Материала нет на сайте</b></span>${edit ? `<span class="isx-tools"><button type="button" class="isx-ico" data-x="drop" data-ref="${ref}" aria-label="Убрать из номера">${ICON.close}</button></span>` : ''}</li>`;
    const main = (issue.main || []).includes(ref);
    const name = esc(titleOf(m));
    const first = si === 0 && i === 0;
    const last = si === sections.length - 1 && i === sections[si].refs.length - 1;
    return `<li class="isx-item${main ? ' is-top' : ''}" data-ref="${ref}"${edit ? ' draggable="true"' : ''}>
      ${picture(m.entry.imageUrl)}
      <button type="button" class="isx-text" data-x="entry" data-ref="${ref}" data-k="entry-${ref}"><b>${name}</b><span>${metaOf(m)}</span>${edit ? stateLine(m) : ''}</button>
      ${edit ? `<span class="isx-tools">
        <button type="button" class="isx-ico isx-star" data-x="main" data-ref="${ref}" data-k="main-${ref}" aria-pressed="${main}" aria-label="Главный материал: ${name}" title="Главный материал">${ICON.star}</button>
        ${sections.length > 1 ? `<select class="isx-move" data-x="move" data-ref="${ref}" data-k="move-${ref}" aria-label="Раздел: ${name}">${sections.map((s, n) => `<option value="${n}"${n === si ? ' selected' : ''}>${R.roman(n)}. ${esc(s.title || 'Без названия')}</option>`).join('')}</select>` : ''}
        <button type="button" class="isx-ico" data-x="up" data-ref="${ref}" data-k="up-${ref}" aria-label="Выше: ${name}" title="Выше"${first ? ' disabled' : ''}>${ICON.up}</button>
        <button type="button" class="isx-ico" data-x="down" data-ref="${ref}" data-k="down-${ref}" aria-label="Ниже: ${name}" title="Ниже"${last ? ' disabled' : ''}>${ICON.down}</button>
        <button type="button" class="isx-ico" data-x="drop" data-ref="${ref}" data-k="drop-${ref}" aria-label="Убрать из номера: ${name}" title="Убрать из номера">${ICON.close}</button>
      </span>` : ''}
    </li>`;
  }

  function poolRow(m, canSkip) {
    const name = esc(titleOf(m));
    return `<li class="isx-item is-out" data-ref="${m.ref}" draggable="true">
      ${picture(m.entry.imageUrl)}
      <button type="button" class="isx-text" data-x="entry" data-ref="${m.ref}" data-k="entry-${m.ref}"><b>${name}</b><span>${metaOf(m)}</span>${m.entry.draft ? '' : stateLine(m)}</button>
      <span class="isx-tools">
        <button type="button" class="isx-btn" data-x="take" data-ref="${m.ref}" data-k="take-${m.ref}" aria-label="Берём: ${name}">Берём</button>
        ${canSkip ? `<button type="button" class="isx-ico" data-x="skip" data-ref="${m.ref}" data-k="skip-${m.ref}" aria-label="Не берём: ${name}" title="Не берём">${ICON.close}</button>` : ''}
      </span>
    </li>`;
  }

  function bodyHtml(issue, data) {
    const all = R.entries(data);
    const sections = R.sectionsOf(issue);
    const edit = issue.status === 'draft';
    const inside = sections.map((s, si) => {
      const refs = s.refs || [];
      return `<section class="isx-section" data-s="${si}">
        <div class="isx-section-head">
          <span class="isx-num" aria-hidden="true">${R.roman(si)}</span>
          ${edit ? `<input type="text" value="${esc(s.title || '')}" data-title="${si}" data-k="title-${si}" aria-label="Название раздела ${R.roman(si)}" placeholder="Название раздела">` : `<h3>${esc(s.title || 'Материалы')}</h3>`}
          <span class="isx-count">${refs.length}</span>
          ${edit ? `<button type="button" class="isx-ico" data-x="s-up" data-s="${si}" data-k="s-up-${si}" aria-label="Раздел ${R.roman(si)} выше" title="Раздел выше"${si ? '' : ' disabled'}>${ICON.up}</button>
          <button type="button" class="isx-ico" data-x="s-down" data-s="${si}" data-k="s-down-${si}" aria-label="Раздел ${R.roman(si)} ниже" title="Раздел ниже"${si < sections.length - 1 ? '' : ' disabled'}>${ICON.down}</button>
          <button type="button" class="isx-ico" data-x="s-drop" data-s="${si}" data-k="s-drop-${si}" aria-label="Удалить раздел ${R.roman(si)}" title="${refs.length ? 'Сначала перенесите материалы' : 'Удалить раздел'}"${refs.length || sections.length === 1 ? ' disabled' : ''}>${ICON.close}</button>` : ''}
        </div>
        <ul class="isx-items">${refs.map((r, i) => itemHtml(issue, r, all, sections, si, i, edit)).join('') || '<li class="isx-empty">Пусто</li>'}</ul>
      </section>`;
    }).join('');
    if (!edit) return `<div class="isx-body is-done"><div class="isx-in">${inside}</div></div>`;

    const pool = R.pool(data, S.issues);
    const group = (title, list, canSkip) => (list.length ? `<h3 class="isx-group">${title} · ${list.length}</h3><ul class="isx-items">${list.map((m) => poolRow(m, canSkip)).join('')}</ul>` : '');
    return `
      <div class="isx-panes" role="group" aria-label="Что показать">
        <button type="button" data-x="pane" data-v="in" data-k="pane-in" aria-pressed="${S.pane === 'in'}">В номере · ${R.refsOf(issue).length}</button>
        <button type="button" data-x="pane" data-v="out" data-k="pane-out" aria-pressed="${S.pane === 'out'}">Ещё не в номере · ${pool.ready.length}</button>
      </div>
      <div class="isx-body" data-pane="${S.pane}">
        <div class="isx-in">${inside}
          <button type="button" class="isx-btn" data-x="s-add" data-k="s-add">${ICON.plus}Раздел</button>
        </div>
        <aside class="isx-out" aria-label="Ещё не в номере">
          <div class="isx-out-head"><h3>Ещё не в номере · ${pool.ready.length}</h3>${pool.ready.length > 1 ? '<button type="button" class="isx-link" data-x="take-all" data-k="take-all">Взять все</button>' : ''}</div>
          ${pool.ready.length ? `<ul class="isx-items">${pool.ready.map((m) => poolRow(m, true)).join('')}</ul>` : '<p class="isx-empty">Всё вышедшее уже в номерах</p>'}
          ${group('Черновики', pool.drafts, true)}
          ${pool.skipped.length ? `<button type="button" class="isx-link isx-later" data-x="later" data-k="later" aria-expanded="${S.later}">Не берём · ${pool.skipped.length}</button>${S.later ? `<ul class="isx-items">${pool.skipped.map((m) => poolRow(m, false)).join('')}</ul>` : ''}` : ''}
        </aside>
      </div>`;
  }

  // ── Данные для сайта ──────────────────────────────────────────────────────
  function factsHtml(issue) {
    const field = (key, label, type = 'text', placeholder = '', cls = '') => `<label class="isx-field ${cls}"><span>${label}</span><input type="${type}" data-f="${key}" data-k="f-${key}" value="${esc(issue[key] == null ? '' : issue[key])}" placeholder="${esc(placeholder)}"${type === 'number' ? ' min="1" inputmode="numeric"' : ''}></label>`;
    const sections = R.sectionsOf(issue);
    return `<div class="isx-facts">
      <div class="isx-status" role="radiogroup" aria-label="Статус номера">${STATUS.map(([key, label]) => `<button type="button" role="radio" aria-checked="${issue.status === key}" data-x="status" data-v="${key}" data-k="status-${key}">${label}</button>`).join('')}</div>
      <div class="isx-fields">
        ${field('name', 'Название')}${field('season', 'Сезон', 'text', 'Spring 2027')}
        ${field('number', 'Номер', 'text', 'Issue No. 03')}${field('publishedAt', 'Дата выхода', 'date')}
        ${field('lede', 'Строка о номере', 'text', 'Forty stories and two reviews from October to December.', 'is-wide')}
        ${field('url', 'Адрес номера', 'url', 'https://eprisjournal.com/spring/', 'is-wide')}
        <button type="button" class="isx-btn is-wide" data-x="facts" data-k="facts">Заполнить со страницы номера</button>
        ${field('coverUrl', 'Обложка', 'url', '', 'is-wide')}${field('pdfUrl', 'PDF', 'url', '', 'is-wide')}${field('pages', 'Страниц', 'number')}
      </div>
      <fieldset class="isx-pages"><legend>Страницы разделов</legend>
        ${sections.map((s, i) => `<label><span>${R.roman(i)}. ${esc(s.title || 'Без названия')}</span><input type="number" min="1" inputmode="numeric" data-page="${i}" data-k="page-${i}" value="${s.page || ''}"></label>`).join('')}
      </fieldset>
      ${issue.status === 'draft' ? '<button type="button" class="isx-link is-danger" data-x="remove" data-k="remove">Удалить черновик номера</button>' : ''}
    </div>`;
  }

  // ── Экран номера ──────────────────────────────────────────────────────────
  function summary(issue, data) {
    const n = R.refsOf(issue).length;
    const all = R.entries(data);
    const bits = [issue.season, issue.number, `${n} ${plural(n, 'материал', 'материала', 'материалов')}`].filter(Boolean).map(esc);
    if (issue.pages) bits.push(`${Number(issue.pages)} стр.`);
    else if (n) {
      const norm = R.latest(S.issues)?.pages;
      bits.push(`≈ ${R.volume(issue, data)}${norm ? ` из ${norm}` : ''} стр.`);
    }
    const bad = issue.status === 'draft' ? R.refsOf(issue).filter((r) => all.has(r) && readiness(all.get(r).entry).stop.length).length : 0;
    return bits.join(' · ') + (bad ? ` · <b class="isx-stop">Не готово: ${bad}</b>` : '');
  }
  const saveLabel = () => (S.busy ? 'Сохраняю' : S.saved && !S.dirty.size ? 'Сохранено' : 'Сохранить');
  function openHtml(issue, data) {
    return `
      <div class="isx-top">
        <button type="button" class="isx-ico" data-x="back" data-k="back" aria-label="Все выпуски" title="Все выпуски">${ICON.back}</button>
        <div class="isx-name"><h2>${esc(issue.name || 'Новый выпуск')}</h2><p class="isx-sum">${summary(issue, data)}</p></div>
        <div class="isx-actions">
          ${R.refsOf(issue).length ? '<button type="button" class="isx-btn" data-x="copy" data-k="copy">Список для вёрстки</button>' : ''}
          <button type="button" class="isx-btn is-main" data-x="save" data-k="save" aria-disabled="${!S.dirty.size || S.busy}">${saveLabel()}</button>
        </div>
      </div>
      <div class="isx-tabs" role="group" aria-label="Раздел номера">
        ${[['body', 'Состав'], ['facts', 'Данные']].map(([k, t]) => `<button type="button" data-x="tab" data-v="${k}" data-k="tab-${k}" aria-pressed="${S.tab === k}">${t}</button>`).join('')}
      </div>
      ${S.tab === 'facts' ? factsHtml(issue) : bodyHtml(issue, data)}`;
  }

  function render() {
    const root = $('issuesRoot');
    if (!root || !isOn()) return;
    const data = desk.read();
    if (!data?.articles) { root.innerHTML = '<p class="isx-empty">Загружаю…</p>'; return; }
    if (!S.issues) sync();
    if (!S.issues) S.issues = [];
    const key = root.contains(document.activeElement) ? document.activeElement.dataset.k : null;
    const issue = current();
    root.innerHTML = issue ? openHtml(issue, data) : listHtml(data);
    if (key) {
      const ref = (key.match(/-([ar]\d+)$/) || [])[1];
      const back = [...root.querySelectorAll('[data-k]')].find((el) => el.dataset.k === key && !el.disabled)
        || (ref && root.querySelector(`[data-k="entry-${ref}"]`)) || root.querySelector('.isx-tabs button, [data-k="new"]');
      back?.focus({ preventScroll: true });
    }
  }
  // Пока печатают в поле, экран не перерисовываем: меняются только имя, строка под ним и кнопка.
  function touch() {
    const issue = current();
    const root = $('issuesRoot');
    root.querySelector('.isx-name h2').textContent = issue.name || 'Новый выпуск';
    root.querySelector('.isx-sum').innerHTML = summary(issue, desk.read());
    const button = root.querySelector('[data-x="save"]');
    button.setAttribute('aria-disabled', 'false');
    button.textContent = saveLabel();
  }

  // ── Действия ──────────────────────────────────────────────────────────────
  const take = (issue, ref) => R.place(issue, ref, R.guessSection(issue, ref, desk.read(), S.issues));

  async function save() {
    if (S.busy || !S.dirty.size) return;
    S.busy = true;
    render();
    // Сначала новый текущий, потом снятые с главной: на сайте всегда есть номер.
    const queue = S.issues.filter((i) => S.dirty.has(i.id)).sort((a, b) => (a.status === 'published' ? 0 : 1) - (b.status === 'published' ? 0 : 1));
    let live = false;
    try {
      for (const issue of queue) {
        const entity = R.normal(issue);
        await desk.saveIssue(entity);
        live = live || entity.status === 'published';
        if (S.issues.find((i) => i.id === issue.id) === issue) S.dirty.delete(issue.id);
      }
      S.saved = !S.dirty.size;
      say(live ? 'Сохранено, номер на сайте' : 'Сохранено');
    } catch (e) {
      desk.warn('Не сохранилось: ' + desk.errorText(e));
    } finally {
      S.busy = false;
      sync();
      render();
    }
  }

  const pictureLoads = (src) => new Promise((done) => {
    const img = new Image();
    const end = (ok) => { clearTimeout(timer); done(ok); };
    const timer = setTimeout(() => end(false), 15000);
    img.onload = () => end(true);
    img.onerror = () => end(false);
    img.src = src;
  });
  // Номер не станет текущим, пока его страницы не открываются с сервера.
  async function publish(issue) {
    const lacks = R.missing(issue);
    if (lacks.length) { desk.warn(`Не хватает: ${lacks.join(', ')}`); return; }
    const twin = S.issues.find((i) => i.id !== issue.id && i.url === issue.url);
    if (twin) { desk.warn(`Этот адрес уже у номера «${twin.name}»`); return; }
    S.busy = true;
    render();
    const pages = R.sectionsOf(issue).filter((s) => (s.refs || []).length).map((s) => [`страница ${s.page}`, R.pagePicture(issue.coverUrl, s.page)]).filter(([, src]) => src);
    const checks = [['обложка', issue.coverUrl], ...pages];
    const ok = await Promise.all(checks.map(([, src]) => pictureLoads(src)));
    S.busy = false;
    const gone = checks.filter((c, i) => !ok[i]).map(([name]) => name);
    if (gone.length) { desk.warn(`Не открывается: ${gone.join(', ')}`); render(); return; }
    S.issues.filter((i) => i.id !== issue.id && i.status === 'published').forEach((i) => put({ ...i, status: 'archived' }));
    put({ ...issue, status: 'published', publishedAt: issue.publishedAt || desk.zone.dayKey(new Date().toISOString()) });
    render();
  }

  async function fillFacts(issue) {
    if (!/^https?:\/\//.test(issue.url || '')) { desk.warn('Сначала впишите адрес номера'); return; }
    try {
      const res = await fetch(issue.url, { cache: 'no-store' });
      const facts = res.ok ? R.factsFrom(await res.text(), issue.url) : {};
      if (!facts.coverUrl || !facts.pages) { desk.warn('По этому адресу номера нет'); return; }
      const next = R.applyFacts(current(), facts);
      put(next);
      const lost = R.sectionsOf(next).filter((s) => (s.refs || []).length && !facts.sections.some((f) => f.title === String(s.title || '').trim())).map((s) => s.title || 'Без названия');
      if (lost.length) desk.warn(`Нет на странице номера: ${lost.join(', ')}`);
      else say('Заполнено');
      render();
    } catch { desk.warn('Страница номера не открылась'); }
  }

  async function onClick(e) {
    const btn = e.target.closest('[data-x]');
    if (!btn || btn.tagName === 'SELECT' || S.busy) return;
    const { x, ref, v } = btn.dataset;
    const issue = current();
    const s = Number(btn.dataset.s);
    if (x === 'new') {
      const next = R.nextIssue(S.issues);
      S.issues.push(next);
      S.dirty.add(next.id);
      S.saved = false;
      Object.assign(S, { open: next.id, tab: 'body', pane: 'out' });
    } else if (x === 'open') Object.assign(S, { open: Number(btn.dataset.id), tab: 'body', pane: 'in', saved: false });
    else if (x === 'back') S.open = null;
    else if (x === 'tab') S.tab = v;
    else if (x === 'pane') S.pane = v;
    else if (x === 'later') S.later = !S.later;
    else if (x === 'entry') { const p = R.parseRef(ref); desk.openEntry(p.section, p.id); return; }
    else if (x === 'save') { await save(); return; }
    else if (x === 'take') { const next = take(issue, ref); put(next); say(`Взято в раздел ${R.roman(next.sections.findIndex((z) => z.refs.includes(ref)))}`); }
    else if (x === 'take-all') put(R.pool(desk.read(), S.issues).ready.reverse().reduce((acc, m) => take(acc, m.ref), issue));
    else if (x === 'skip') put({ ...issue, skip: [...(issue.skip || []), ref] });
    else if (x === 'drop') put(R.drop(issue, ref));
    else if (x === 'main') put(R.toggleMain(issue, ref));
    else if (x === 'up' || x === 'down') put(R.step(issue, ref, x === 'up' ? -1 : 1));
    else if (x === 's-add') put({ ...issue, sections: [...R.sectionsOf(issue), { title: '', refs: [] }] });
    else if (x === 's-drop') put({ ...issue, sections: R.sectionsOf(issue).filter((z, i) => i !== s) });
    else if (x === 's-up' || x === 's-down') {
      const sections = R.sectionsOf(issue).slice();
      const to = s + (x === 's-up' ? -1 : 1);
      [sections[s], sections[to]] = [sections[to], sections[s]];
      put({ ...issue, sections });
    } else if (x === 'status') {
      if (v === issue.status) return;
      if (v === 'published') { await publish(issue); return; }
      if (issue.status === 'published') { desk.warn('Номер на главной. Сделайте текущим другой, этот уйдёт в архив сам'); return; }
      put({ ...issue, status: v });
    } else if (x === 'facts') { await fillFacts(issue); return; }
    else if (x === 'copy') {
      try {
        await navigator.clipboard.writeText(R.layoutList(issue, desk.read()));
        say('Список скопирован');
        btn.textContent = 'Скопировано';
        setTimeout(() => { btn.textContent = 'Список для вёрстки'; }, 2000);
      } catch { desk.warn('Браузер не дал скопировать'); }
      return;
    } else if (x === 'remove') {
      if (!window.confirm(`Удалить черновик «${issue.name || issue.season || 'Без названия'}»? Статьи останутся на сайте.`)) return;
      const stored = (desk.read().issues || []).some((i) => Number(i.id) === issue.id);
      S.issues = S.issues.filter((i) => i !== issue);
      S.dirty.delete(issue.id);
      S.open = null;
      if (stored) desk.removeIssue(issue.id);
    }
    render();
    if (x === 's-add') $('issuesRoot').querySelector('.isx-section:last-of-type input')?.focus();
    if (x === 'open' || x === 'back' || x === 'new') $('issuesRoot').querySelector(x === 'back' ? `[data-k="open-${issue.id}"], [data-k="new"]` : '[data-k="back"]')?.focus();
  }

  function onInput(e) {
    const el = e.target;
    const issue = current();
    if (!issue || el.tagName !== 'INPUT') return;
    const { f, title, page } = el.dataset;
    if (f) {
      const next = { ...issue };
      const value = el.value.trim();
      if (!value) delete next[f]; else next[f] = f === 'pages' ? Number(value) : value;
      put(next);
    } else if (title != null || page != null) {
      const at = Number(title ?? page);
      put({ ...issue, sections: R.sectionsOf(issue).map((s, i) => (i !== at ? s : title != null ? { ...s, title: el.value.trim() } : { ...s, page: Number(el.value) || undefined })) });
    } else return;
    touch();
  }

  // ── Перетаскивание мышью ──────────────────────────────────────────────────
  let drag = null;
  function target(e) {
    const section = e.target.closest('.isx-section');
    if (!section) return null;
    const row = e.target.closest('.isx-item');
    const refs = [...section.querySelectorAll('.isx-item')].map((el) => el.dataset.ref).filter((r) => r !== drag);
    if (!row || row.dataset.ref === drag) return { section, at: row ? null : refs.length };
    const box = row.getBoundingClientRect();
    return { section, row, after: e.clientY > box.top + box.height / 2, at: refs.indexOf(row.dataset.ref) + (e.clientY > box.top + box.height / 2 ? 1 : 0) };
  }
  const unmark = () => $('issuesRoot').querySelectorAll('.is-before, .is-after, .is-over').forEach((el) => el.classList.remove('is-before', 'is-after', 'is-over'));
  function bindDrag(root) {
    root.addEventListener('dragstart', (e) => {
      const row = e.target.closest?.('.isx-item[draggable]');
      if (!row) return;
      drag = row.dataset.ref;
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', drag);
      row.classList.add('is-dragged');
    });
    root.addEventListener('dragover', (e) => {
      if (!drag) return;
      const t = target(e);
      const out = e.target.closest('.isx-out');
      if (!t && !out) return;
      e.preventDefault();
      unmark();
      if (t?.row) t.row.classList.add(t.after ? 'is-after' : 'is-before');
      else (t?.section || out).classList.add('is-over');
    });
    root.addEventListener('drop', (e) => {
      if (!drag) return;
      const t = target(e);
      const out = e.target.closest('.isx-out');
      e.preventDefault();
      if (t && t.at != null) put(R.place(current(), drag, Number(t.section.dataset.s), t.at));
      else if (out && R.refsOf(current()).includes(drag)) put(R.drop(current(), drag));
      drag = null;
      render();
    });
    root.addEventListener('dragend', () => { drag = null; unmark(); root.querySelector('.is-dragged')?.classList.remove('is-dragged'); });
  }

  // Общая «Сохранить» и ⌘S на этой вкладке сохраняют номер, а потом остальные правки, если они есть.
  let passing = false;
  async function saveAll() {
    await save();
    if (!desk.isDirty()) return;
    passing = true;
    $('saveBtn').click();
    passing = false;
  }
  const holds = () => isOn() && !passing && (S.dirty.size > 0 || S.busy);
  function bindShared() {
    document.addEventListener('click', (e) => {
      if (!e.target.closest?.('#saveBtn') || !holds()) return;
      e.stopImmediatePropagation();
      saveAll();
    }, true);
    window.addEventListener('keydown', (e) => {
      if (!(e.metaKey || e.ctrlKey) || e.shiftKey || e.code !== 'KeyS' || !holds()) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      saveAll();
    }, true);
  }

  function start() {
    if (desk || !window.eprisDesk) return;
    desk = window.eprisDesk;
    if (desk.own !== 'journal') return;
    const root = $('issuesRoot');
    root.addEventListener('click', onClick);
    root.addEventListener('input', onInput);
    root.addEventListener('change', (e) => {
      if (e.target.dataset.x !== 'move') return;
      const { ref } = e.target.dataset;
      put(R.place(current(), ref, Number(e.target.value)));
      say(`Перенесено в раздел ${R.roman(Number(e.target.value))}`);
      render();
    });
    // Малой копии может не быть: тогда сам снимок.
    root.addEventListener('error', (e) => {
      const img = e.target;
      if (img.tagName === 'IMG' && img.dataset.full && img.src !== img.dataset.full) img.src = img.dataset.full;
    }, true);
    bindDrag(root);
    bindShared();
    document.querySelector('.tab-btn[data-tab="issues"]')?.addEventListener('click', () => setTimeout(() => { sync(); render(); }, 0));
    window.addEventListener('epris:content', () => { if (!S.busy) { sync(); if (!root.contains(document.activeElement) || document.activeElement.tagName !== 'INPUT') render(); } });
    window.addEventListener('beforeunload', (e) => { if (S.dirty.size) { e.preventDefault(); e.returnValue = ''; } });
    sync();
    render();
  }
  window.addEventListener('epris:desk', start);
  start();
})();
