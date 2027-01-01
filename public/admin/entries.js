/* Верх редактора: раздел, выбор статьи с обложками и поиском, общие кнопки записи.
   Сам выбор хранят прежние списки #visualSection и #visualEntry: здесь их только
   нажимают за редактора, поэтому остальная админка работает как раньше. */
(() => {
  const $ = (id) => document.getElementById(id);
  const D = window.eprisDesk;
  const pick = $('entryPick'), box = $('entryPicker'), list = $('entryPickerList'), q = $('entryPickerQ'), sort = $('entryPickerSort');
  const section = $('visualSection'), entry = $('visualEntry');
  if (!D || !pick || !box || !section || !entry) return;
  const esc = D.escapeHtml;
  const states = box.querySelector('.entry-picker-states');
  const STATE = { draft: 'Черновик', scheduled: 'Выйдет', hidden: 'Скрыто' };
  const FILTERS = [['all', 'Все'], ['draft', 'Черновики'], ['scheduled', 'Запланированы'], ['hidden', 'Скрыты']];
  let only = 'all', rows = [], at = -1;

  // ═══ Общие кнопки стоят в строке открытого редактора ═════════════════════
  const actions = $('entryActions');
  const bars = ['wysShell', 'revWysShell'].map($).filter(Boolean);
  const dock = () => {
    const bar = bars.find((shell) => shell.classList.contains('on'))?.querySelector('.wys-bar-right');
    if (bar && actions && actions.parentElement !== bar) bar.append(actions);
  };
  bars.forEach((shell) => new MutationObserver(dock).observe(shell, { attributes: true, attributeFilter: ['class'] }));
  dock();

  // ═══ Записи раздела ══════════════════════════════════════════════════════
  const small = (u) => String(u).replace(/^(https:\/\/api\.eprisjournal\.com\/uploads\/)([^/?#]+)\.(jpe?g|png|webp)$/i, '$1sizes/$2-480w.webp');
  const pic = (e) => {
    const url = String(e?.imageUrl || '').trim();
    return `<span class="entry-pic">${/^(https?:|\/)/.test(url) ? `<img src="${esc(small(url))}" data-full="${esc(url)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">` : ''}</span>`;
  };
  const time = (e) => {
    for (const v of [e.publishAt, e.publishedAt, e.updatedAt, e.date]) { const t = Date.parse(v || ''); if (Number.isFinite(t)) return t; }
    return 0;
  };
  const day = (v) => new Date(v).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
  function all() {
    const data = D.read();
    return (Array.isArray(data?.[section.value]) ? data[section.value] : []).filter((e) => e && e.id != null)
      .map((e) => ({ e, id: Number(e.id), title: String(e.title || '').trim() || 'Без названия', state: D.stateOf(data, section.value, e) }));
  }
  const words = (s) => String(s || '').toLowerCase().replace(/ё/g, 'е').replace(/[’‘ʼ`]/g, "'");

  function drawStates(items) {
    const count = (key) => (key === 'all' ? items.length : items.filter((i) => i.state === key).length);
    if (only !== 'all' && !count(only)) only = 'all';
    states.innerHTML = FILTERS.filter(([key]) => key === 'all' || count(key))
      .map(([key, name]) => `<button type="button" data-only="${key}" aria-pressed="${key === only}">${name} ${count(key)}</button>`).join('');
  }
  function draw(keep) {
    const items = all();
    drawStates(items);
    const find = words(q.value).split(/\s+/).filter(Boolean);
    rows = items.filter((i) => (only === 'all' || i.state === only)
      && find.every((w) => words(`${i.title} ${i.e.author || ''} ${i.e.subject || ''} ${i.e.category || ''} #${i.id}`).includes(w)));
    rows.sort(sort.value === 'title' ? (a, b) => a.title.localeCompare(b.title)
      : sort.value === 'id' ? (a, b) => a.id - b.id
        : (a, b) => time(b.e) - time(a.e) || b.id - a.id);
    const now = Number(entry.value);
    list.innerHTML = rows.map((i, k) => `<div class="entry-opt" role="option" id="entryOpt${k}" data-k="${k}" aria-selected="${i.id === now}">${pic(i.e)}<span class="entry-opt-title">${esc(i.title)}<small>${esc(i.e.author || '')}</small></span><span class="entry-opt-state is-${i.state}">${i.state === 'live' ? esc(i.e.date || '') : `${STATE[i.state]}${i.state === 'scheduled' ? ` ${day(i.e.publishAt)}` : ''}`}</span></div>`).join('')
      || '<p class="entry-none">Ничего не нашлось</p>';
    if (!keep) at = find.length ? 0 : Math.max(0, rows.findIndex((i) => i.id === now));
    mark(!keep);
  }
  function mark(scroll) {
    at = Math.min(at, rows.length - 1);
    list.querySelectorAll('.is-on').forEach((el) => el.classList.remove('is-on'));
    const el = list.querySelector(`[data-k="${at}"]`);
    q.setAttribute('aria-activedescendant', el ? el.id : '');
    if (!el) return;
    el.classList.add('is-on');
    if (scroll) el.scrollIntoView({ block: 'nearest' });
  }

  // ═══ Кнопка с открытой записью ═══════════════════════════════════════════
  function paint() {
    const now = all().find((i) => i.id === Number(entry.value));
    const html = `${pic(now?.e)}<span class="entry-pick-title">${esc(now ? now.title : 'Выберите запись')}</span>`;
    const old = [...pick.children].slice(0, 2).map((n) => n.outerHTML).join('');
    if (old !== html) { [...pick.children].slice(0, 2).forEach((n) => n.remove()); pick.insertAdjacentHTML('afterbegin', html); }
    document.querySelectorAll('.entry-kind [data-kind]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.kind === section.value)));
  }
  let soon = 0;
  const paintSoon = () => { clearTimeout(soon); soon = setTimeout(() => { paint(); if (!box.hidden) draw(true); }, 60); };
  [section, entry].forEach((el) => el.addEventListener('change', paintSoon));
  window.addEventListener('epris:content', paintSoon);
  new MutationObserver(paintSoon).observe(entry, { childList: true });
  ['wysCanvas', 'revCanvas'].forEach((id) => {
    $(id)?.addEventListener('wys:commit', paintSoon);
    $(id)?.addEventListener('wys:render', paintSoon);
  });

  // ═══ Открыть, выбрать, закрыть ═══════════════════════════════════════════
  function open() {
    if (!box.hidden) return;
    box.hidden = false;
    pick.setAttribute('aria-expanded', 'true');
    q.value = '';
    draw();
    q.focus();
  }
  function close(back) {
    if (box.hidden) return;
    box.hidden = true;
    pick.setAttribute('aria-expanded', 'false');
    if (back) pick.focus({ preventScroll: true });
  }
  function choose(k) {
    const item = rows[k];
    if (!item) return;
    close(true);
    if (Number(entry.value) === item.id) return;
    D.openEntry(section.value, item.id);
    toTop();
  }
  const toTop = () => { const scroller = pick.closest('.main-content'); if (scroller) scroller.scrollTop = 0; window.scrollTo(0, 0); };
  pick.addEventListener('click', () => (box.hidden ? open() : close(true)));
  q.addEventListener('input', () => draw());
  sort.addEventListener('change', () => draw());
  states.addEventListener('click', (e) => {
    const b = e.target.closest('[data-only]');
    if (b) { only = b.dataset.only; draw(); q.focus(); }
  });
  list.addEventListener('click', (e) => { const el = e.target.closest('[data-k]'); if (el) choose(Number(el.dataset.k)); });
  list.addEventListener('mousemove', (e) => {
    const el = e.target.closest('[data-k]');
    if (el && Number(el.dataset.k) !== at) { at = Number(el.dataset.k); mark(false); }
  });
  box.querySelector('.entry-picker-x').addEventListener('click', () => close(true));
  box.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(true); return; }
    if (e.target !== q) return;
    const to = { ArrowDown: at + 1, ArrowUp: at - 1, PageDown: at + 8, PageUp: at - 8 }[e.key];
    if (to !== undefined) { e.preventDefault(); at = Math.max(0, Math.min(rows.length - 1, to)); mark(true); }
    if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); choose(at); }
  });
  document.addEventListener('mousedown', (e) => { if (!box.hidden && !box.contains(e.target) && !pick.contains(e.target)) close(false); });
  document.addEventListener('error', (e) => {
    const img = e.target;
    if (img?.dataset?.full && img.closest('.entry-pic') && img.getAttribute('src') !== img.dataset.full) img.src = img.dataset.full;
  }, true);

  document.querySelector('.entry-kind').addEventListener('click', (e) => {
    const kind = e.target.closest('[data-kind]')?.dataset.kind;
    if (!kind || kind === section.value) return;
    only = 'all';
    section.value = kind;
    section.dispatchEvent(new Event('change', { bubbles: true }));
    toTop();
  });
  paint();
})();
