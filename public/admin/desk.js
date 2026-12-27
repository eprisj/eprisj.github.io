/* Три инструмента редакции поверх обычного редактора:
   • календарь выхода – журнал и Daily в одной сетке, дату меняют перетаскиванием;
   • поиск ⌘K – разделы, заголовки, текст внутри статей, анкеты, авторы;
   • проверка материала – правила из check.js плюс размеры самих фото.
   Данные и сохранение идут через window.eprisDesk (конец app.js). */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const SECTIONS = ['articles', 'reviews'];
  const EDITION_NAME = { journal: 'Журнал', daily: 'Daily' };
  let desk = null;

  const esc = (s) => desk.escapeHtml(String(s == null ? '' : s));
  const plural = (n, one, few, many) => {
    const a = n % 10, b = n % 100;
    return a === 1 && b !== 11 ? one : a >= 2 && a <= 4 && (b < 12 || b > 14) ? few : many;
  };
  const icon = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const ICON = {
    close: icon('<path d="M6 6l12 12M18 6 6 18"/>'),
    prev: icon('<path d="m15 5-7 7 7 7"/>'),
    next: icon('<path d="m9 5 7 7-7 7"/>'),
    plus: icon('<path d="M12 5v14M5 12h14"/>'),
  };

  // ── Издания ───────────────────────────────────────────────────────────────
  const other = { data: null, at: 0, loading: null, failed: false };
  const otherName = () => (desk.own === 'daily' ? 'journal' : 'daily');
  const dataOf = (edition) => (edition === desk.own ? desk.read() : other.data);

  function loadOther(force) {
    if (!force && other.data && Date.now() - other.at < 120000) return Promise.resolve(other.data);
    if (other.loading) return other.loading;
    other.loading = desk.fetchEdition(otherName())
      .then((data) => { other.data = data; other.at = Date.now(); other.failed = false; return data; })
      .catch(() => { other.failed = true; return other.data; })
      .finally(() => { other.loading = null; });
    return other.loading;
  }

  function adminUrl(edition, section, id) {
    const local = !/eprisjournal\.com$/.test(location.hostname);
    const open = `open=${section}-${id}`;
    if (local) return `${location.pathname}?daily=${edition === 'daily' ? 1 : 0}&${open}`;
    return `https://${edition === 'daily' ? 'daily.' : ''}eprisjournal.com/admin/?${open}`;
  }
  const siteUrl = (item) => `https://${item.edition === 'daily' ? 'daily.' : ''}eprisjournal.com/${item.section === 'reviews' ? 'review' : 'article'}/${item.id}/`;

  function openItem(item, blockIndex) {
    if (item.edition !== desk.own) { location.href = adminUrl(item.edition, item.section, item.id); return; }
    desk.openEntry(item.section, item.id);
    if (blockIndex >= 0) goToBlock(item.section, item.id, blockIndex);
    else { const bar = document.querySelector('#tab-content .entry-toolbar'); if (bar) scrollerOf(bar).scrollTop = 0; }
  }

  // Холст рисуется с задержкой, поэтому блок ждём, но не дольше трёх секунд.
  function goToBlock(section, id, index, tries = 30) {
    const sel = section === 'reviews' ? `#revCanvas [data-review-block="${index}"]` : `#wysCanvas .wys-block[data-i="${index}"]`;
    const now = desk.current();
    const node = now.section === section && now.id === Number(id) ? document.querySelector(sel) : null;
    if (!node || !node.offsetParent) { if (tries > 0) setTimeout(() => goToBlock(section, id, index, tries - 1), 100); return; }
    holdInView(node);
    node.classList.remove('desk-flash');
    void node.offsetWidth;
    node.classList.add('desk-flash');
    setTimeout(() => node.classList.remove('desk-flash'), 2400);
  }

  // Именно свой контейнер: scrollIntoView сдвигал бы и саму раскладку панели.
  function scrollerOf(node) {
    for (let el = node.parentElement; el; el = el.parentElement) {
      if (/auto|scroll/.test(getComputedStyle(el).overflowY) && el.scrollHeight > el.clientHeight + 1) return el;
    }
    return document.scrollingElement;
  }

  // Фото выше по тексту догружаются и сдвигают страницу, поэтому полторы секунды
  // возвращаем место в центр – пока редактор сам не начал листать.
  function holdInView(node) {
    const until = Date.now() + 1500;
    const scroller = scrollerOf(node);
    let free = false;
    const stop = () => { free = true; };
    const events = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
    events.forEach((name) => window.addEventListener(name, stop, { passive: true, once: true }));
    const tick = () => {
      if (free || !node.isConnected || Date.now() > until) { events.forEach((name) => window.removeEventListener(name, stop)); return; }
      const box = node.getBoundingClientRect();
      const off = box.top + Math.min(box.height, 300) / 2 - window.innerHeight / 2;
      if (Math.abs(off) > 40) scroller.scrollTop += off;
      setTimeout(tick, 120);
    };
    tick();
  }

  // ═══ Календарь ════════════════════════════════════════════════════════════
  const cal = { month: null, show: 'all', drag: null, saving: false, past: false };
  const WEEK = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
  const pad = (n) => String(n).padStart(2, '0');
  const keyOf = (y, m, d) => { const t = new Date(Date.UTC(y, m, d)); return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`; };
  const keyDate = (key) => new Date(`${key}T12:00:00Z`);
  const dayWords = (key, opts) => keyDate(key).toLocaleDateString('ru-RU', { timeZone: 'UTC', day: 'numeric', month: 'long', ...opts });
  const timeOf = (iso) => { const p = desk.zone.parts(iso); return `${p.hour}:${p.minute}`; };
  const today = () => desk.zone.dayKey(Date.now());

  function itemsOf(edition) {
    const data = dataOf(edition);
    if (!data) return [];
    const out = [];
    for (const section of SECTIONS) {
      for (const entry of Array.isArray(data[section]) ? data[section] : []) {
        if (!entry) continue;
        const state = desk.stateOf(data, section, entry);
        const item = { edition, section, id: Number(entry.id), title: String(entry.title || 'Без названия'), entry, state, day: '', time: '' };
        const iso = [entry.publishAt, entry.publishedAt].find((v) => v && Number.isFinite(Date.parse(v)));
        if (state !== 'draft') {
          if (iso) { item.day = desk.zone.dayKey(iso); item.time = timeOf(iso); }
          else if (Number.isFinite(Date.parse(entry.date))) { const d = new Date(entry.date); item.day = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }
        }
        out.push(item);
      }
    }
    return out;
  }
  const allItems = () => [...itemsOf('journal'), ...itemsOf('daily')].filter((i) => cal.show === 'all' || i.edition === cal.show);
  const findItem = (key) => [...itemsOf('journal'), ...itemsOf('daily')].find((i) => refOf(i) === key);
  const refOf = (i) => `${i.edition}:${i.section}:${i.id}`;
  const problemsOf = (item) => window.eprisCheck.check(item.entry);

  // Время по умолчанию – как у уже стоящих в очереди этого издания, иначе 09:00.
  function usualTime(edition) {
    const count = {};
    itemsOf(edition).filter((i) => i.state === 'scheduled').forEach((i) => { count[i.time] = (count[i.time] || 0) + 1; });
    return Object.keys(count).sort((a, b) => count[b] - count[a])[0] || '09:00';
  }

  function cardHtml(item) {
    const queued = item.state === 'scheduled' || item.state === 'draft';
    const stops = queued ? problemsOf(item).filter((p) => p.level === 'stop').length : 0;
    const meta = [item.state === 'draft' ? '' : item.time, item.edition === 'daily' ? 'Daily' : '', item.section === 'reviews' ? 'Обзор' : '', item.state === 'hidden' ? 'Скрыто' : ''].filter(Boolean).join(' · ');
    const cover = queued && item.entry.imageUrl ? `<img src="${esc(item.entry.imageUrl)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">` : '';
    return `<button type="button" class="cal-card is-${item.state}" data-ref="${refOf(item)}"${queued ? ' draggable="true"' : ''}>
      ${cover}<span class="cal-card-text">${meta ? `<span class="cal-card-meta">${esc(meta)}</span>` : ''}<span class="cal-card-title">${esc(item.title)}</span>${stops ? `<span class="cal-card-stop">Не готово: ${stops}</span>` : ''}</span>
    </button>`;
  }

  function renderCalendar() {
    const root = $('calRoot');
    if (!root || !$('tab-calendar').classList.contains('active')) return;
    if (!desk.read()?.articles) { root.innerHTML = '<p class="cal-note">Загружаю…</p>'; return; }
    const now = today();
    if (!cal.month) cal.month = now.slice(0, 7);
    const [y, m] = cal.month.split('-').map(Number);
    const items = allItems();
    const byDay = {};
    items.forEach((i) => { if (i.day) (byDay[i.day] ||= []).push(i); });
    Object.values(byDay).forEach((list) => list.sort((a, b) => a.time.localeCompare(b.time)));
    const drafts = items.filter((i) => i.state === 'draft').sort((a, b) => Date.parse(b.entry.updatedAt || 0) - Date.parse(a.entry.updatedAt || 0));
    const queue = items.filter((i) => i.state === 'scheduled').length;
    const lead = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
    const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
    // Текущий месяц открывается с этой недели и тянется минимум на пять вперёд:
    // планируют будущее, а прошедшее лежит под кнопкой.
    const isNow = cal.month === now.slice(0, 7);
    const gone = isNow ? Math.floor((lead + Number(now.slice(8)) - 1) / 7) * 7 : 0;
    const from = cal.past ? 0 : gone;
    const cells = Math.max(Math.ceil((lead + days) / 7) * 7, isNow ? gone + 35 : 0);
    const title = keyDate(`${cal.month}-01`).toLocaleDateString('ru-RU', { timeZone: 'UTC', month: 'long' });

    let grid = '';
    for (let c = from; c < cells; c += 1) {
      const key = keyOf(y, m - 1, c - lead + 1);
      const list = byDay[key] || [];
      const out = isNow ? c < lead : key.slice(0, 7) !== cal.month;
      const first = key.slice(8) === '01' && key.slice(0, 7) !== cal.month;
      const past = key < now;
      const cls = ['cal-day', out && 'is-out', past && 'is-past', key === now && 'is-today', !list.length && 'is-free'].filter(Boolean).join(' ');
      grid += `<li class="${cls}" data-day="${key}">
        <span class="cal-num"><b>${Number(key.slice(8))}</b>${first ? `<em>${dayWords(key).replace(/^\d+ /, '')}</em>` : ''}<i>${WEEK[c % 7]}</i><span class="sr-only">${dayWords(key)}</span></span>
        <div class="cal-list">${list.map(cardHtml).join('')}</div>
        ${past ? '' : `<button type="button" class="cal-add" data-add="${key}" aria-label="Поставить материал на ${dayWords(key)}">${ICON.plus}</button>`}
      </li>`;
    }
    const focus = document.activeElement && root.contains(document.activeElement) ? document.activeElement.dataset : null;
    root.innerHTML = `
      <div class="cal-head">
        <div class="cal-nav">
          <button type="button" data-cal="prev" aria-label="Прошлый месяц">${ICON.prev}</button>
          <h2 aria-live="polite">${esc(title[0].toUpperCase() + title.slice(1))} ${y}</h2>
          <button type="button" data-cal="next" aria-label="Следующий месяц">${ICON.next}</button>
          ${isNow ? (now.slice(8) !== '01' ? `<button type="button" class="cal-text${gone ? '' : ' is-phone'}" data-cal="past" aria-expanded="${cal.past}">${cal.past ? 'Скрыть прошедшее' : 'Начало месяца'}</button>` : '') : '<button type="button" class="cal-text" data-cal="today">Сегодня</button>'}
        </div>
        <div class="cal-side">
          <span class="cal-count">В очереди: ${queue}</span>
          <div class="cal-filter" role="group" aria-label="Издание">
            ${[['all', 'Всё'], ['journal', 'Журнал'], ['daily', 'Daily']].map(([k, n]) => `<button type="button" data-show="${k}" aria-pressed="${cal.show === k}">${n}</button>`).join('')}
          </div>
        </div>
      </div>
      ${other.failed ? `<p class="cal-note" role="alert">${EDITION_NAME[otherName()]} не загрузился. <button type="button" class="cal-text" data-cal="retry">Повторить</button></p>` : ''}
      ${drafts.length ? `<div class="cal-drafts" data-day="draft"><h3>Черновики</h3><div class="cal-drafts-row">${drafts.map(cardHtml).join('')}</div></div>` : ''}
      <div class="cal-week" aria-hidden="true">${WEEK.map((d) => `<span>${d}</span>`).join('')}</div>
      <ol class="cal-grid${isNow && !cal.past ? ' is-ahead' : ''}">${grid}</ol>`;
    if (focus?.cal) root.querySelector(`[data-cal="${focus.cal}"]`)?.focus();
    else if (focus?.show) root.querySelector(`[data-show="${focus.show}"]`)?.focus();
    else if (focus?.ref) root.querySelector(`[data-ref="${focus.ref}"]`)?.focus();
  }

  function shiftMonth(step) {
    const [y, m] = cal.month.split('-').map(Number);
    cal.month = keyOf(y, m - 1 + step, 1).slice(0, 7);
    renderCalendar();
  }

  async function release(item, iso) {
    if (cal.saving) return false;
    cal.saving = true;
    document.body.classList.add('cal-saving');
    const wasDraft = item.state === 'draft';
    try {
      const undo = await desk.release(item.edition, item.section, item.id, iso);
      if (item.edition !== desk.own) await loadOther(true);
      const text = iso ? `${wasDraft ? 'Выйдет' : 'Перенесено:'} ${dayWords(desk.zone.dayKey(iso))} в ${timeOf(iso)}` : 'Снято с очереди, лежит в черновиках';
      desk.toast('success', text, 'Отменить', async () => {
        try { await undo(); if (item.edition !== desk.own) await loadOther(true); renderCalendar(); } catch (e) { desk.warn('Не отменилось: ' + desk.errorText(e)); }
      }, 9000);
      return true;
    } catch (e) {
      desk.warn(desk.errorText(e));
      return false;
    } finally {
      cal.saving = false;
      document.body.classList.remove('cal-saving');
      renderCalendar();
    }
  }

  function dropOn(ref, day) {
    const item = findItem(ref);
    if (!item || cal.saving) return;
    if (day === 'draft') { if (item.state === 'scheduled') void release(item, null); return; }
    if (day < today() || day === item.day) return;
    const iso = desk.zone.toIso(day, item.time || usualTime(item.edition));
    // Черновик выходит к читателям впервые – сначала показать, что именно выйдет.
    if (item.state === 'draft' || Date.parse(iso) <= Date.now()) { openDialog(item, day); return; }
    void release(item, iso);
  }

  const root = () => $('calRoot');

  function openDialog(item, day) {
    const box = $('calDialog');
    const queued = item.state === 'scheduled' || item.state === 'draft';
    const wantDay = day || item.day || nextFreeDay(item.edition);
    let time = item.time || usualTime(item.edition);
    if (queued && Date.parse(desk.zone.toIso(wantDay, time)) <= Date.now()) {
      const p = desk.zone.parts(Date.now() + 3600000);
      if (desk.zone.dayKey(Date.now() + 3600000) === wantDay) time = `${p.hour}:00`;
    }
    const found = queued ? groupFindings(problemsOf(item)) : [];
    const what = [EDITION_NAME[item.edition], item.section === 'reviews' ? 'обзор' : 'статья', `#${item.id}`].join(' · ');
    const when = item.state === 'live' && item.day ? `Вышло ${dayWords(item.day, { year: 'numeric' })}` : item.state === 'hidden' ? 'Скрыто в «Видимости»' : item.state === 'draft' ? 'Черновик' : `Выйдет ${dayWords(item.day)} в ${item.time}`;
    box.innerHTML = `
      <button type="button" class="cal-x" data-close aria-label="Закрыть">${ICON.close}</button>
      ${item.entry.imageUrl ? `<img class="cal-cover" src="${esc(item.entry.imageUrl)}" alt="" referrerpolicy="no-referrer">` : ''}
      <p class="cal-what">${esc(what)}</p>
      <h2 id="calDialogTitle">${esc(item.title)}</h2>
      <p class="cal-when">${esc(when)}</p>
      ${queued ? `<form id="calForm">
        <div class="cal-fields">
          <label>День<input type="date" name="day" value="${wantDay}" min="${today()}" required></label>
          <label>Время, Милан<input type="time" name="time" value="${time}" required></label>
        </div>
        <p class="cal-busy" data-busy aria-live="polite"></p>
        ${found.length ? `<ul class="cal-found">${found.slice(0, 5).map((f) => `<li class="is-${f.level}">${esc(f.text)}</li>`).join('')}${found.length > 5 ? `<li>и ещё ${found.length - 5}</li>` : ''}</ul>` : ''}
        <div class="cal-actions">
          <button type="submit" class="cal-main">${item.state === 'draft' ? 'Поставить на выход' : 'Перенести'}</button>
          <button type="button" data-open>Открыть</button>
          ${item.state === 'scheduled' ? '<button type="button" data-off>Снять с очереди</button>' : ''}
        </div>
      </form>` : `<div class="cal-actions"><button type="button" class="cal-main" data-open>Открыть</button>${item.state === 'live' ? `<a href="${siteUrl(item)}" target="_blank" rel="noopener">На сайте</a>` : ''}</div>`}`;
    const form = $('calForm');
    if (form) {
      const busy = () => {
        const list = itemsOf(item.edition).filter((i) => i.state === 'scheduled' && i.day === form.day.value && refOf(i) !== refOf(item));
        box.querySelector('[data-busy]').textContent = list.length ? `В этот день уже выходит: ${list.map((i) => `${i.time} «${i.title}»`).join(', ')}` : '';
      };
      busy();
      form.day.addEventListener('input', busy);
      form.addEventListener('submit', async (event) => {
        event.preventDefault();
        const iso = desk.zone.toIso(form.day.value, form.time.value);
        if (Date.parse(iso) <= Date.now()) { box.querySelector('[data-busy]').textContent = 'Это время уже прошло'; form.time.focus(); return; }
        box.close();
        if (iso !== item.entry.publishAt || item.state === 'draft') { if (!root().querySelector(`[data-day="${form.day.value}"]`)) cal.month = form.day.value.slice(0, 7); await release(item, iso); }
      });
    }
    box.querySelector('[data-open]')?.addEventListener('click', () => { box.close(); openItem(item); });
    box.querySelector('[data-off]')?.addEventListener('click', () => { box.close(); void release(item, null); });
    if (!box.open) box.showModal();
  }

  function nextFreeDay(edition) {
    const busy = new Set(itemsOf(edition).filter((i) => i.state === 'scheduled').map((i) => i.day));
    for (let n = 1; n < 120; n += 1) { const key = desk.zone.dayKey(Date.now() + n * 86400000); if (!busy.has(key)) return key; }
    return desk.zone.dayKey(Date.now() + 86400000);
  }

  // «+» в пустом дне: выбрать, какой черновик поставить.
  function openPicker(day) {
    const box = $('calDialog');
    const drafts = allItems().filter((i) => i.state === 'draft');
    box.innerHTML = `
      <button type="button" class="cal-x" data-close aria-label="Закрыть">${ICON.close}</button>
      <h2 id="calDialogTitle">${esc(dayWords(day))}</h2>
      ${drafts.length ? `<div class="cal-pick">${drafts.map(cardHtml).join('')}</div>` : '<p class="cal-when">Черновиков нет</p>'}`;
    box.querySelectorAll('.cal-card').forEach((card) => {
      card.draggable = false;
      card.addEventListener('click', () => openDialog(findItem(card.dataset.ref), day));
    });
    if (!box.open) box.showModal();
  }

  function initCalendar() {
    const root = $('calRoot');
    const box = $('calDialog');
    box.addEventListener('click', (event) => { if (event.target === box || event.target.closest('[data-close]')) box.close(); });
    document.querySelector('.tab-btn[data-tab="calendar"]')?.addEventListener('click', () => {
      setTimeout(renderCalendar, 0);
      loadOther().then(renderCalendar);
    });
    window.addEventListener('epris:content', () => setTimeout(renderCalendar, 0));
    root.addEventListener('click', (event) => {
      const b = event.target.closest('button');
      if (!b) return;
      if (b.dataset.cal === 'prev') shiftMonth(-1);
      else if (b.dataset.cal === 'next') shiftMonth(1);
      else if (b.dataset.cal === 'today') { cal.month = null; cal.past = false; renderCalendar(); }
      else if (b.dataset.cal === 'past') { cal.past = !cal.past; renderCalendar(); }
      else if (b.dataset.cal === 'retry') loadOther(true).then(renderCalendar);
      else if (b.dataset.show) { cal.show = b.dataset.show; renderCalendar(); }
      else if (b.dataset.add) openPicker(b.dataset.add);
      else if (b.dataset.ref) openDialog(findItem(b.dataset.ref));
    });
    const zone = (event) => event.target.closest('[data-day]');
    const allowed = (el) => el && (el.dataset.day === 'draft' || el.dataset.day >= today());
    root.addEventListener('dragstart', (event) => {
      const card = event.target.closest('.cal-card[draggable]');
      if (!card) return;
      cal.drag = card.dataset.ref;
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', card.dataset.ref);
      card.classList.add('is-dragged');
    });
    root.addEventListener('dragover', (event) => {
      const el = zone(event);
      if (!cal.drag || !allowed(el)) return;
      event.preventDefault();
      root.querySelectorAll('.is-over').forEach((n) => n !== el && n.classList.remove('is-over'));
      el.classList.add('is-over');
    });
    root.addEventListener('drop', (event) => {
      const el = zone(event);
      if (!cal.drag || !allowed(el)) return;
      event.preventDefault();
      dropOn(cal.drag, el.dataset.day);
    });
    root.addEventListener('dragend', () => {
      cal.drag = null;
      root.querySelectorAll('.is-over, .is-dragged').forEach((n) => n.classList.remove('is-over', 'is-dragged'));
    });
  }

  // ═══ Поиск ════════════════════════════════════════════════════════════════
  const fold = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/ё/g, 'е').replace(/[’‘]/g, "'").replace(/[“”]/g, '"');
  const find = { index: null, text: null, forms: null, active: 0, hits: [] };
  const STATE = { draft: 'Черновик', scheduled: 'В очереди', hidden: 'Скрыто', live: '' };

  function buildIndex() {
    const own = desk.read();
    if (find.index && find.own === own && find.other === other.data) return find.index;
    const plain = window.eprisCheck.plain;
    find.own = own;
    find.other = other.data;
    find.index = ['journal', 'daily'].flatMap((edition) => itemsOf(edition)).map((item) => {
      const e = item.entry;
      const parts = [];
      const push = (block, text) => { const t = plain(text).replace(/\s+/g, ' ').trim(); if (t) parts.push({ block, text: t, low: fold(t) }); };
      push(-1, e.excerpt); push(-1, e.subject); push(-1, e.verdict);
      if (typeof e.content === 'string') push(-1, e.content);
      (Array.isArray(e.content) ? e.content : []).forEach((b, i) => {
        if (!b) return;
        if (typeof b.content === 'string' && !/^https?:\S+$/.test(b.content)) push(i, b.content);
        push(i, b.caption); push(i, b.credit);
      });
      return { item, head: fold([e.title, e.author, `#${e.id}`, e.category, e.subcategory, ...(Array.isArray(e.tags) ? e.tags : [])].filter(Boolean).join(' · ')), title: fold(e.title || ''), parts };
    });
    return find.index;
  }

  function search(query) {
    const q = fold(query.trim());
    const words = q.split(/\s+/).filter(Boolean);
    const has = (low) => words.every((w) => low.includes(w));
    const groups = [];
    const sections = [...document.querySelectorAll('.sb-item:not([hidden]) > .tab-btn[data-tab]')]
      .filter((b) => getComputedStyle(b.closest('.sb-item')).display !== 'none' || window.innerWidth <= 860)
      .map((b) => ({ kind: 'tab', tab: b.dataset.tab, title: b.querySelector('.sb-label')?.textContent.trim() || b.dataset.navLabel, low: fold(`${b.dataset.navLabel} ${b.dataset.keywords || ''}`) }));
    if (!q) {
      const recent = buildIndex().map((r) => r.item).sort((a, b) => Date.parse(b.entry.updatedAt || 0) - Date.parse(a.entry.updatedAt || 0)).slice(0, 6);
      groups.push(['Недавно правили', recent.map((item) => ({ kind: 'entry', item, title: item.title }))]);
      groups.push(['Разделы', sections]);
      return groups;
    }
    const index = buildIndex();
    const heads = index.filter((r) => has(r.head)).map((r) => ({ r, rank: r.title.startsWith(q) ? 0 : r.title.includes(q) ? 1 : 2 })).sort((a, b) => a.rank - b.rank || b.r.item.id - a.r.item.id);
    const body = [];
    if (q.length >= 2) {
      for (const r of index) {
        const exact = r.parts.filter((p) => p.low.includes(q));
        const part = exact[0] || (words.length > 1 ? r.parts.find((p) => has(p.low)) : null);
        if (part) body.push({ r, part, count: exact.length || 1, exact: exact.length > 0 });
      }
      body.sort((a, b) => Number(b.exact) - Number(a.exact) || b.count - a.count);
    }
    const tabs = sections.filter((s) => has(s.low));
    if (tabs.length) groups.push(['Разделы', tabs.slice(0, 4)]);
    if (heads.length) groups.push(['Материалы', heads.slice(0, 8).map(({ r }) => ({ kind: 'entry', item: r.item, title: r.item.title }))]);
    if (body.length) groups.push([`В тексте: ${body.length} ${plural(body.length, 'материал', 'материала', 'материалов')}`, body.slice(0, 20).map((b) => ({ kind: 'entry', item: b.r.item, title: b.r.item.title, block: b.part.block, snippet: snippet(b.part, b.exact ? q : words[0]), more: b.count - 1 }))]);
    const people = (desk.read()?.authors || []).filter((a) => a && has(fold(`${a.name || ''} ${a.role || ''}`)));
    if (people.length) groups.push(['Команда', people.slice(0, 5).map((a) => ({ kind: 'tab', tab: 'authors', title: a.name, note: a.role }))]);
    const forms = (find.forms || []).filter((f) => has(fold(`${f.title || ''} ${f.slug || ''}`)));
    if (forms.length) groups.push(['Анкеты', forms.slice(0, 5).map((f) => ({ kind: 'form', id: f.id, title: f.title, note: Number(f.responses) ? `Ответов: ${f.responses}` : '' }))]);
    return groups;
  }

  // Позиции в свёрнутой строке совпадают с исходной не всегда (é → e), поэтому
  // отрезок ищем посимвольно.
  function snippet(part, q) {
    const at = part.low.indexOf(q);
    if (at < 0) return esc(part.text.slice(0, 120));
    const map = [];
    for (let i = 0; i < part.text.length; i += 1) for (let k = fold(part.text[i]).length; k > 0; k -= 1) map.push(i);
    const from = map[at] ?? 0;
    const to = (map[at + q.length - 1] ?? from) + 1;
    const start = Math.max(0, part.text.lastIndexOf(' ', Math.max(0, from - 40)) + 1);
    return `${start ? '…' : ''}${esc(part.text.slice(start, from))}<mark>${esc(part.text.slice(from, to))}</mark>${esc(part.text.slice(to, to + 80))}${to + 80 < part.text.length ? '…' : ''}`;
  }

  function renderFind() {
    const groups = search($('findInput').value);
    find.hits = groups.flatMap(([, list]) => list);
    find.active = 0;
    let n = 0;
    $('findResults').innerHTML = find.hits.length ? groups.map(([name, list]) => list.length ? `<div class="find-group" role="group" aria-label="${esc(name)}"><p>${esc(name)}</p>${list.map((hit) => {
      const i = n; n += 1;
      const note = hit.kind === 'entry' ? [`#${hit.item.id}`, hit.item.edition === 'daily' ? 'Daily' : '', hit.item.section === 'reviews' ? 'Обзор' : '', STATE[hit.item.state], hit.more > 0 ? `ещё ${hit.more}` : ''].filter(Boolean).join(' · ') : hit.note || '';
      return `<div class="find-hit" role="option" id="find-${i}" data-hit="${i}" aria-selected="${i === 0}"><span class="find-title">${esc(hit.title)}</span>${note ? `<span class="find-note">${esc(note)}</span>` : ''}${hit.snippet ? `<span class="find-snippet">${hit.snippet}</span>` : ''}</div>`;
    }).join('')}</div>` : '').join('') : '<p class="find-none">Ничего не нашлось</p>';
    $('findInput').setAttribute('aria-activedescendant', find.hits.length ? 'find-0' : '');
    $('findResults').scrollTop = 0;
  }

  function moveActive(step) {
    if (!find.hits.length) return;
    $(`find-${find.active}`)?.setAttribute('aria-selected', 'false');
    find.active = (find.active + step + find.hits.length) % find.hits.length;
    const el = $(`find-${find.active}`);
    el.setAttribute('aria-selected', 'true');
    el.scrollIntoView({ block: 'nearest' });
    $('findInput').setAttribute('aria-activedescendant', el.id);
  }

  function chooseHit(i) {
    const hit = find.hits[i];
    if (!hit) return;
    $('findDialog').close();
    if (hit.kind === 'tab') document.querySelector(`.tab-btn[data-tab="${hit.tab}"]`)?.click();
    else if (hit.kind === 'form') desk.openForm(hit.id);
    else openItem(hit.item, hit.block ?? -1);
  }

  function openFind() {
    if (document.querySelector('.auth-overlay:not(.hidden)')) return;
    const box = $('findDialog');
    if (box.open) { box.close(); return; }
    $('findInput').value = '';
    box.showModal();
    renderFind();
    $('findInput').focus();
    loadOther().then(() => { if (box.open) renderFind(); });
    const formsTab = document.querySelector('.tab-btn[data-tab="forms"]')?.closest('.sb-item');
    if (!find.forms && formsTab && !formsTab.hidden) {
      desk.forms().then((list) => { find.forms = list; if (box.open && $('findInput').value) renderFind(); }).catch(() => {});
    }
  }

  function initFind() {
    const box = $('findDialog');
    if (!/Mac|iPhone|iPad/.test(navigator.platform)) $('findKey').textContent = 'Ctrl K';
    $('findBtn').addEventListener('click', openFind);
    $('findClose').addEventListener('click', () => box.close());
    // code, а не key: на русской раскладке та же клавиша даёт «л».
    document.addEventListener('keydown', (event) => {
      if ((event.metaKey || event.ctrlKey) && !event.shiftKey && !event.altKey && event.code === 'KeyK') { event.preventDefault(); openFind(); }
    });
    let timer = 0;
    $('findInput').addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(renderFind, 90); });
    $('findInput').addEventListener('keydown', (event) => {
      if (event.key === 'ArrowDown') { event.preventDefault(); moveActive(1); }
      else if (event.key === 'ArrowUp') { event.preventDefault(); moveActive(-1); }
      else if (event.key === 'Enter' && !event.isComposing) { event.preventDefault(); clearTimeout(timer); if (timer) { const keep = find.active; renderFind(); if (keep) moveActive(keep); } chooseHit(find.active); }
    });
    $('findResults').addEventListener('click', (event) => { const el = event.target.closest('[data-hit]'); if (el) chooseHit(Number(el.dataset.hit)); });
    box.addEventListener('click', (event) => { if (event.target === box) box.close(); });
  }

  // ═══ Проверка материала ═══════════════════════════════════════════════════
  // Одинаковые замечания сворачиваются: тридцать курсивов – это одна строка.
  function groupFindings(list) {
    const out = [];
    const seen = new Map();
    list.forEach((f) => {
      const key = f.level + f.text.split(':')[0];
      const first = seen.get(key);
      if (first) { first.places.push(f.block); return; }
      const row = { ...f, places: [f.block] };
      seen.set(key, row);
      out.push(row);
    });
    out.forEach((f) => { if (f.places.length > 1) f.text = `${f.text.split(':')[0]}: ${f.places.length} ${plural(f.places.length, 'место', 'места', 'мест')}`; });
    return out;
  }

  const sizes = new Map();
  // Размер известен по первым килобайтам: дальше файл не качаем.
  function photoSize(url) {
    if (sizes.has(url)) return sizes.get(url);
    const job = new Promise((resolve) => {
      const img = new Image();
      img.referrerPolicy = 'no-referrer';
      let poll = 0;
      let limit = 0;
      const done = (value) => { clearInterval(poll); clearTimeout(limit); img.onload = img.onerror = null; img.src = ''; resolve(value); };
      poll = setInterval(() => { if (img.naturalWidth) done({ w: img.naturalWidth, h: img.naturalHeight }); }, 40);
      limit = setTimeout(() => done(null), 20000);
      img.onload = () => done({ w: img.naturalWidth, h: img.naturalHeight });
      img.onerror = () => done({ broken: true });
      img.src = url;
    });
    sizes.set(url, job);
    job.then((v) => { if (!v || v.broken) sizes.delete(url); });
    return job;
  }

  async function checkPhotos(entry, onStep) {
    const photos = window.eprisCheck.photosOf(entry);
    const found = [];
    let done = 0;
    const queue = photos.slice();
    await Promise.all(Array.from({ length: 4 }, async () => {
      while (queue.length) {
        const p = queue.shift();
        const size = await photoSize(p.url);
        const name = p.cover ? 'Обложка' : 'Фото';
        const min = p.cover ? 1200 : 800;
        if (size?.broken) found.push({ level: 'stop', text: `${name} не открывается`, block: p.block });
        else if (size && Math.max(size.w, size.h) < min) found.push({ level: 'look', text: `${name} мелк${p.cover ? 'ая' : 'ое'}: ${size.w} × ${size.h}`, block: p.block });
        done += 1;
        onStep(done, photos.length);
      }
    }));
    return found;
  }

  let checkRun = 0;
  async function runCheck() {
    const panel = $('checkPanel');
    const run = checkRun += 1;
    const { section, id, entry } = await desk.currentEntry();
    if (!entry) { desk.warn('Сначала выберите запись.'); return; }
    const base = window.eprisCheck.check(entry);
    let photos = [];
    const draw = (status) => {
      const list = groupFindings([...base, ...photos].sort((a, b) => (a.level === b.level ? 0 : a.level === 'stop' ? -1 : 1)));
      const fixable = base.filter((f) => f.fix).length;
      const row = (f) => `<li class="is-${f.level}">${f.places.some((p) => p >= 0)
        ? `<button type="button" data-places="${f.places.filter((p) => p >= 0).join(',')}">${esc(f.text)}</button>` : `<span>${esc(f.text)}</span>`}</li>`;
      const part = (level, name) => { const rows = list.filter((f) => f.level === level); return rows.length ? `<h3>${name}</h3><ul>${rows.map(row).join('')}</ul>` : ''; };
      panel.innerHTML = `<div class="wys-meta-drawer-head"><span>Проверка</span><button type="button" class="btn btn-sm" data-check-close aria-label="Закрыть">${ICON.close}</button></div>
        <div class="wys-meta-drawer-body">
          ${part('stop', 'Исправить до выхода')}${part('look', 'Посмотреть')}
          ${!list.length && !status ? '<p class="check-ok">Всё в порядке</p>' : ''}
          <p class="check-status" aria-live="polite">${esc(status || '')}</p>
          ${fixable ? `<button type="button" class="btn btn-sm" data-check-fix>Исправить пробелы, курсив и ссылки: ${fixable}</button>` : ''}
        </div>`;
    };
    draw('Проверяю фото…');
    panel.hidden = false;
    panel.dataset.ref = `${section}:${id}`;
    panel.querySelector('[data-check-close]').focus();
    photos = await checkPhotos(entry, (done, all) => {
      const status = panel.querySelector('.check-status');
      if (run === checkRun && status) status.textContent = `Проверяю фото: ${done} из ${all}`;
    });
    if (run === checkRun && !panel.hidden) { const had = panel.contains(document.activeElement); draw(''); if (had) panel.querySelector('[data-check-close]').focus(); }
  }

  async function fixCurrent(button) {
    const { section, id, entry } = await desk.currentEntry();
    if (!entry) return;
    button.disabled = true;
    const before = JSON.parse(JSON.stringify(entry));
    try {
      const saved = await desk.replaceEntry(section, id, window.eprisCheck.fix);
      const stamp = JSON.stringify(saved.content);
      desk.toast('success', 'Исправлено и сохранено', 'Отменить', async () => {
        try {
          await desk.replaceEntry(section, id, (now) => {
            if (JSON.stringify(now.content) !== stamp) throw new Error('Текст с тех пор меняли: отмените правку кнопкой в редакторе.');
            return { ...now, content: before.content };
          });
          if (!$('checkPanel').hidden) void runCheck();
        } catch (e) { desk.warn(desk.errorText(e)); }
      }, 12000);
      await runCheck();
    } catch (e) { button.disabled = false; desk.warn('Не сохранилось: ' + desk.errorText(e)); }
  }

  function initCheck() {
    const panel = $('checkPanel');
    const button = $('checkEntryBtn');
    const close = () => { checkRun += 1; panel.hidden = true; };
    const step = new WeakMap();
    button.addEventListener('click', () => { void runCheck(); });
    panel.addEventListener('click', (event) => {
      if (event.target.closest('[data-check-close]')) { close(); button.focus(); return; }
      const fix = event.target.closest('[data-check-fix]');
      if (fix) { void fixCurrent(fix); return; }
      const row = event.target.closest('[data-places]');
      if (!row) return;
      // Повторный клик ведёт к следующему месту с тем же замечанием.
      const places = row.dataset.places.split(',').map(Number);
      const i = step.get(row) || 0;
      step.set(row, (i + 1) % places.length);
      const [section, id] = panel.dataset.ref.split(':');
      if (window.innerWidth <= 860) close();
      goToBlock(section, Number(id), places[i], 5);
    });
    document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && !panel.hidden && !document.querySelector('dialog[open]')) { close(); button.focus(); } });
    const closeIfOther = () => { if (panel.hidden) return; const now = desk.current(); if (panel.dataset.ref !== `${now.section}:${now.id}`) close(); };
    ['visualSection', 'visualEntry'].forEach((id) => $(id)?.addEventListener('change', () => setTimeout(closeIfOther, 0)));
    document.querySelectorAll('.tab-btn').forEach((b) => b.addEventListener('click', () => { if (b.dataset.tab !== 'content') close(); }));
  }

  // Ссылка вида /admin/?open=articles-12 открывает запись, когда контент пришёл.
  function openFromAddress() {
    const m = /^(articles|reviews)-(\d+)$/.exec(new URLSearchParams(location.search).get('open') || '');
    if (!m) return;
    const go = () => {
      const list = desk.read()?.[m[1]];
      if (!Array.isArray(list) || !list.some((e) => Number(e.id) === Number(m[2]))) return;
      window.removeEventListener('epris:content', later);
      const url = new URL(location.href);
      url.searchParams.delete('open');
      history.replaceState(null, '', url);
      desk.openEntry(m[1], Number(m[2]));
    };
    const later = () => setTimeout(go, 50);
    window.addEventListener('epris:content', later);
    later();
  }

  function start() {
    if (desk || !window.eprisDesk) return;
    desk = window.eprisDesk;
    desk.goToBlock = goToBlock;
    initCalendar();
    initFind();
    initCheck();
    openFromAddress();
    if ($('tab-calendar').classList.contains('active')) { renderCalendar(); loadOther().then(renderCalendar); }
  }
  window.addEventListener('epris:desk', start);
  start();
})();
