/* Редактор статей: план сбоку, работа с несколькими блоками, поиск и замена,
   вставка из документов, клавиши. Холст и сохранение живут в app.js;
   здесь – только через window._wysEdit. */
(function () {
  const start = () => {
    const W = window._wysEdit;
    if (!W) return;
    const { canvas, shell } = W;
    const $ = (id) => document.getElementById(id);
    const esc = W.esc;
    const plain = (html) => window.eprisCheck.plain(html);
    const oneLine = (html) => plain(String(html || '').replace(/<\/span>/g, '</span> ')).replace(/\s+/g, ' ').trim();
    const blocks = () => W.model()?.content || [];
    const nodeAt = (i) => canvas.querySelector(`.wys-block[data-i="${i}"]`);
    const indexOfNode = (node) => { const el = node?.closest?.('.wys-block[data-i]'); return el && canvas.contains(el) ? Number(el.dataset.i) : -1; };
    const isPicture = (b) => b?.type === 'image' || b?.type === 'gallery';
    const mac = /Mac|iPhone|iPad/.test(navigator.platform);
    const key = (s) => (mac ? s : s.replace(/⌘/g, 'Ctrl+').replace(/⌥/g, 'Alt+').replace(/⇧/g, 'Shift+'));
    const after = (n, one, few, many) => { const a = n % 100, b = n % 10; return a > 10 && a < 20 ? many : b === 1 ? one : b > 1 && b < 5 ? few : many; };
    const count = (n, one, few, many) => `${n.toLocaleString('ru-RU')} ${after(n, one, few, many)}`;
    const icon = (d) => `<svg class="btn-icon" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
    const I = {
      up: icon('<path d="M12 19V5M6 11l6-6 6 6"></path>'), down: icon('<path d="M12 5v14M6 13l6 6 6-6"></path>'),
      copy: icon('<rect x="8" y="8" width="12" height="12"></rect><path d="M16 8V4H4v12h4"></path>'),
      twin: icon('<rect x="4" y="4" width="16" height="6"></rect><rect x="4" y="14" width="16" height="6"></rect>'),
      grid: icon('<rect x="4" y="4" width="7" height="7"></rect><rect x="13" y="4" width="7" height="7"></rect><rect x="4" y="13" width="7" height="7"></rect><rect x="13" y="13" width="7" height="7"></rect>'),
      turn: icon('<path d="m17 2 4 4-4 4"></path><path d="M3 11v-1a4 4 0 0 1 4-4h14"></path><path d="m7 22-4-4 4-4"></path><path d="M21 13v1a4 4 0 0 1-4 4H3"></path>'),
      bin: icon('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"></path>'),
      close: icon('<path d="m6 6 12 12M18 6 6 18"></path>'),
      top: icon('<path d="M5 4h14M12 20V8M6 14l6-6 6 6"></path>'), bottom: icon('<path d="M5 20h14M12 4v12M6 10l6 6 6-6"></path>'),
      many: icon('<path d="m4 7 2 2 4-4M4 16l2 2 4-4M13 7h7M13 16h7"></path>'),
    };

    // ═══ Выбор блоков ═════════════════════════════════════════════════════════
    // Хранятся сами блоки, а не номера: перестановка и перерисовка выбор не сбивают.
    let picked = [];
    let from = null; // откуда тянется выбор по Shift
    const inOrder = () => blocks().map((b, i) => [b, i]).filter(([b]) => picked.includes(b));
    const bar = document.createElement('div');
    bar.className = 'ed-pick';
    bar.setAttribute('role', 'toolbar');
    bar.setAttribute('aria-label', 'Выбранные блоки');
    bar.hidden = true;
    document.body.appendChild(bar);

    function paintPick() {
      const all = blocks();
      picked = picked.filter((b) => all.includes(b));
      canvas.querySelectorAll('.wys-block').forEach((el) => el.classList.toggle('is-picked', picked.includes(all[Number(el.dataset.i)])));
      canvas.classList.toggle('has-picked', !!picked.length);
      bar.hidden = picked.length < 2 || !W.isOn();
      if (bar.hidden) return;
      const list = inOrder();
      const pics = list.length > 1 && list.every(([b]) => isPicture(b));
      const btn = (act, ic, text, hint, off) => `<button type="button" data-pick="${act}" title="${text}${hint ? ` (${key(hint)})` : ''}" aria-label="${text}" ${off ? 'disabled' : ''}>${ic}</button>`;
      bar.innerHTML = `<span aria-live="polite">${count(list.length, 'блок', 'блока', 'блоков')}</span>
        ${pics ? `<button type="button" class="is-wide" data-pick="gallery">${I.grid}<span>В галерею</span></button>` : ''}
        ${btn('up', I.up, 'Выше', '⌥↑', list[0][1] === 0)}${btn('down', I.down, 'Ниже', '⌥↓', list.at(-1)[1] === all.length - 1)}
        ${btn('twin', I.twin, 'Дублировать', '⌘D')}${btn('copy', I.copy, 'Копировать', '⌘C')}
        ${btn('del', I.bin, 'Удалить', 'Delete')}${btn('off', I.close, 'Снять выбор', 'Esc')}`;
    }
    function pick(list, anchor = list[0]) {
      picked = list.filter(Boolean);
      from = anchor || null;
      if (picked.length) {
        window.getSelection()?.removeAllRanges();
        if (canvas.contains(document.activeElement)) document.activeElement.blur();
      }
      paintPick();
    }
    const range = (a, b) => blocks().slice(Math.min(a, b), Math.max(a, b) + 1);
    const pickTo = (i) => { const a = Math.max(0, blocks().indexOf(from)); pick(range(a, i), blocks()[a]); };
    const refresh = () => { W.render(); W.commit(); };
    const show = (i) => nodeAt(i)?.scrollIntoView({ block: 'nearest' });

    const act = {
      up: () => shift(-1),
      down: () => shift(1),
      twin() {
        const list = inOrder();
        if (!list.length) return;
        const made = list.map(([b]) => W.clone(b));
        const at = list.at(-1)[1] + 1;
        blocks().splice(at, 0, ...made);
        refresh(); pick(made); show(at);
      },
      copy() { if (!document.execCommand('copy')) void navigator.clipboard?.writeText(remember(inOrder().map(([b]) => b)).text); W.say('success', 'Скопировано', 1600); },
      del() {
        const list = inOrder();
        if (!list.length) return;
        const id = W.ctx().id;
        const all = blocks();
        [...list].reverse().forEach(([, i]) => all.splice(i, 1));
        picked = [];
        refresh();
        W.toast('info', list.length > 1 ? `Удалено: ${count(list.length, 'блок', 'блока', 'блоков')}` : 'Блок удалён', 'Отменить', () => {
          if (W.ctx().id !== id) { W.warn('Открыта уже другая запись.'); return; }
          list.forEach(([b, i]) => blocks().splice(Math.min(i, blocks().length), 0, b));
          refresh(); pick(list.map(([b]) => b)); show(list[0][1]);
        });
      },
      gallery() {
        const list = inOrder();
        if (list.length < 2 || !list.every(([b]) => isPicture(b))) return;
        const g = W.galleryFrom(list.map(([b]) => b));
        const all = blocks(), at = list[0][1];
        [...list].reverse().forEach(([, i]) => all.splice(i, 1));
        all.splice(at, 0, g);
        refresh(); pick([]); show(at);
      },
      off: () => pick([]),
    };
    function shift(by) {
      const list = inOrder();
      if (!list.length) return;
      const all = blocks();
      const lead = by < 0 ? list[0][1] : list.at(-1)[1];
      if (lead + by < 0 || lead + by >= all.length) return;
      const rest = all.filter((b) => !picked.includes(b));
      // Соседа, через которого переступаем, ищем среди невыбранных.
      const near = rest.indexOf(all[lead + by]);
      rest.splice(by < 0 ? near : near + 1, 0, ...list.map(([b]) => b));
      all.splice(0, all.length, ...rest);
      refresh();
      show(blocks().indexOf(by < 0 ? list[0][0] : list.at(-1)[0]));
    }
    bar.addEventListener('mousedown', (e) => e.preventDefault());
    bar.addEventListener('click', (e) => { const b = e.target.closest('[data-pick]'); if (b) act[b.dataset.pick](); });
    canvas.addEventListener('wys:render', paintPick);

    // Тянем мышью из абзаца в соседний – выбираются блоки целиком.
    let sweep = null;
    canvas.addEventListener('mousedown', (e) => {
      if (e.button !== 0 || !W.isOn()) return;
      const i = indexOfNode(e.target);
      const handle = e.target.closest('[data-ed-menu]');
      if (e.shiftKey && i >= 0 && !handle) {
        const at = picked.length ? blocks().indexOf(from) : indexOfNode(document.activeElement);
        if (at >= 0 && at !== i) { e.preventDefault(); pick(range(at, i), blocks()[at]); return; }
      }
      if (picked.length && !handle) pick([]);
      sweep = i >= 0 && e.target.closest('.wys-rt') ? i : null;
    }, true);
    document.addEventListener('mousemove', (e) => {
      if (sweep == null) return;
      if (!(e.buttons & 1)) { sweep = null; return; }
      const i = indexOfNode(document.elementFromPoint(e.clientX, e.clientY));
      if (i < 0 || (i === sweep && !picked.length)) return;
      e.preventDefault();
      pick(i === sweep ? [blocks()[i]] : range(sweep, i), blocks()[sweep]);
    });
    document.addEventListener('mouseup', () => { sweep = null; });

    // ═══ Меню блока ═══════════════════════════════════════════════════════════
    function openMenu(anchor, items, label) {
      W.closePopovers();
      const pop = document.createElement('div');
      pop.className = 'wys-pop ed-menu';
      pop.setAttribute('role', 'menu');
      pop.setAttribute('aria-label', label);
      pop.innerHTML = items.map((it, k) => (it ? `<button type="button" role="menuitem" data-k="${k}" class="${it.danger ? 'is-danger' : ''}">${it.icon}<span>${esc(it.text)}</span>${it.key ? `<kbd>${key(it.key)}</kbd>` : ''}</button>` : '<hr>')).join('');
      document.body.appendChild(pop);
      const r = anchor.getBoundingClientRect();
      const below = r.bottom + 6 + pop.offsetHeight <= window.innerHeight - 8;
      pop.style.top = `${window.scrollY + (below ? r.bottom + 6 : Math.max(8, r.top - 6 - pop.offsetHeight))}px`;
      pop.style.left = `${Math.max(8, Math.min(r.left, window.innerWidth - pop.offsetWidth - 8))}px`;
      const buttons = [...pop.querySelectorAll('button')];
      const run = (b) => { W.closePopovers(); items[Number(b.dataset.k)].run(); };
      pop.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) run(b); });
      pop.addEventListener('keydown', (e) => {
        const at = buttons.indexOf(document.activeElement);
        const to = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: buttons.length - 1 }[e.key];
        if (to !== undefined) { e.preventDefault(); buttons[(to + buttons.length) % buttons.length].focus(); }
        if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); e.stopPropagation(); W.closePopovers(); if (anchor.isConnected) anchor.focus(); }
      });
      const outside = (e) => { if (!pop.contains(e.target) && !anchor.contains(e.target)) W.closePopovers(); };
      setTimeout(() => document.addEventListener('mousedown', outside), 0);
      pop._outside = outside;
      buttons[0].focus({ preventScroll: true });
    }
    function blockMenu(anchor, i) {
      const all = blocks(), b = all[i];
      if (!b) return;
      if (!picked.includes(b)) pick([b]);
      const one = picked.length === 1;
      const near = one && isPicture(b) ? [all[i - 1], b, all[i + 1]].filter(isPicture) : [];
      const last = all.length - 1;
      const typeAnchor = nodeAt(i)?.querySelector('.wys-bc-drag') || anchor;
      openMenu(anchor, [
        one && { icon: I.turn, text: 'Превратить в…', run: () => W.openTypeMenu(typeAnchor, (type) => { pick([]); W.changeBlockType(blocks().indexOf(b), type); refresh(); }) },
        near.length > 1 && { icon: I.grid, text: 'Объединить с соседними фото', run: () => { pick(near); act.gallery(); } },
        !one && inOrder().every(([x]) => isPicture(x)) && { icon: I.grid, text: 'Объединить в галерею', run: act.gallery },
        one && b.type === 'gallery' && b.content?.length > 0 && { icon: I.grid, text: 'Разобрать на фото', run: () => { const parts = W.photosFrom(b); all.splice(all.indexOf(b), 1, ...parts); refresh(); pick(parts); } },
        { icon: I.twin, text: 'Дублировать', key: '⌘D', run: act.twin },
        { icon: I.copy, text: 'Копировать', key: '⌘C', run: act.copy },
        null,
        { icon: I.up, text: 'Выше', key: '⌥↑', run: act.up },
        { icon: I.down, text: 'Ниже', key: '⌥↓', run: act.down },
        one && i > 0 && { icon: I.top, text: 'В начало', run: () => { pick([]); W.moveBlock(all.indexOf(b), 0); } },
        one && i < last && { icon: I.bottom, text: 'В конец', run: () => { pick([]); W.moveBlock(all.indexOf(b), last); } },
        null,
        { icon: I.bin, text: 'Удалить', key: 'Delete', danger: true, run: act.del },
      ].filter((x) => x !== false), 'Действия с блоком');
    }
    canvas.addEventListener('click', (e) => {
      const h = e.target.closest('[data-ed-menu]');
      if (!h || !W.isOn()) return;
      e.stopPropagation();
      const i = Number(h.dataset.i), b = blocks()[i];
      if (e.shiftKey && picked.length) { pickTo(i); return; }
      if (e.metaKey || e.ctrlKey) { pick(picked.includes(b) ? picked.filter((x) => x !== b) : [...picked, b], b); return; }
      blockMenu(h, i);
    }, true);

    // ═══ Копирование блоков, в том числе между статьями ═══════════════════════
    const CLIP = 'epris-ed-blocks';
    const same = (s) => String(s || '').replace(/\r/g, '').replace(/\u00a0/g, ' ').trim();
    const textOf = (b) => (W.TEXTISH.has(b.type) ? plain(b.content)
      : [typeof b.content === 'string' ? b.content : Array.isArray(b.content) ? b.content.join('\n') : (b.content?.items || []).join('\n'), b.caption].filter(Boolean).join('\n'));
    const htmlOf = (b) => {
      const tag = { header: 'h2', quote: 'blockquote' }[b.type] || 'p';
      if (W.TEXTISH.has(b.type)) return `<${tag}>${b.content || ''}</${tag}>`;
      const pics = b.type === 'image' ? [b.content] : b.type === 'gallery' ? b.content || [] : [];
      return pics.length ? pics.map((u) => `<p><img src="${esc(u)}" alt=""></p>`).join('') + (b.caption ? `<p>${esc(b.caption)}</p>` : '') : `<p>${esc(textOf(b)).replace(/\n/g, '<br>')}</p>`;
    };
    function remember(list) {
      const text = list.map(textOf).join('\n\n');
      try { localStorage.setItem(CLIP, JSON.stringify({ text: same(text), blocks: list })); } catch { /* места нет – скопируется текстом */ }
      return { text, html: list.map(htmlOf).join('\n') };
    }
    const typingIn = (el) => !!el?.closest?.('input, textarea, select, [contenteditable="true"]');
    const onCopy = (e) => {
      if (!picked.length || !W.isOn() || typingIn(document.activeElement)) return;
      const { text, html } = remember(inOrder().map(([b]) => b));
      e.clipboardData.setData('text/plain', text);
      e.clipboardData.setData('text/html', html);
      e.preventDefault();
      if (e.type === 'cut') act.del();
    };
    document.addEventListener('copy', onCopy);
    document.addEventListener('cut', onCopy);

    // ═══ Вставка: свои блоки или документ с оформлением ═══════════════════════
    const BLOCKY = new Set(['P', 'DIV', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'BLOCKQUOTE', 'LI', 'UL', 'OL', 'SECTION', 'ARTICLE', 'MAIN', 'HEADER', 'FOOTER', 'TABLE', 'TBODY', 'THEAD', 'TR', 'PRE', 'FIGURE', 'FIGCAPTION', 'HR', 'DL', 'DT', 'DD']);
    const SKIP = new Set(['STYLE', 'SCRIPT', 'HEAD', 'TITLE', 'META', 'LINK', 'TEMPLATE', 'NOSCRIPT', 'BUTTON', 'SVG']);
    function fromHtml(html) {
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const out = [];
      let cur = null, images = 0;
      const close = () => {
        if (cur) {
          cur.html = cur.html.replace(/<\/b><b>/g, '');
          for (let was; was !== cur.html;) { was = cur.html; cur.html = was.replace(/<a href="([^"]*)">((?:(?!<\/a>)[^])*)<\/a><a href="\1">/g, '<a href="$1">$2'); }
          cur.html = cur.html.replace(/^(?:\s|<br>)+|(?:\s|<br>)+$/g, '');
          if (cur.html.replace(/<[^>]*>|&nbsp;|\s/g, '')) out.push(cur);
        }
        cur = null;
      };
      const href = (a) => {
        let u = a.getAttribute('href') || '';
        const wrapped = /^https?:\/\/(?:www\.)?google\.[a-z.]+\/url\?(?:.*&)?q=([^&]+)/i.exec(u); // Google Docs прячет адрес за своим
        if (wrapped) { try { u = decodeURIComponent(wrapped[1]); } catch { /* оставить как есть */ } }
        return /^(https?:|mailto:)/i.test(u) ? window.eprisCheck.cleanUrl(u) : '';
      };
      const walk = (node, is) => {
        node.childNodes.forEach((n) => {
          if (n.nodeType === 3) {
            const t = n.textContent.replace(/[ \t\r\n]+/g, ' ');
            if (!t || (!t.trim() && !cur)) return;
            cur ||= { type: is.type, html: '', list: is.list, li: is.li };
            let h = esc(t).replace(/&quot;/g, '"');
            if (is.bold && is.type !== 'header' && t.trim()) h = `<b>${h}</b>`;
            if (is.href && t.trim()) h = `<a href="${esc(is.href)}">${h}</a>`;
            cur.html += h;
            return;
          }
          if (n.nodeType !== 1) return;
          const tag = n.tagName.toUpperCase(), css = n.getAttribute('style') || '';
          if (SKIP.has(tag) || /mso-list:\s*Ignore|display:\s*none/i.test(css)) return;
          if (tag === 'IMG') { images += 1; return; }
          if (tag === 'BR') { if (cur) { if (/<br>\s*$/.test(cur.html)) close(); else cur.html += '<br>'; } return; }
          const next = Object.create(is);
          const weight = /font-weight:\s*(\w+)/i.exec(css)?.[1];
          if (tag === 'B' || tag === 'STRONG') next.bold = true;
          if (weight) next.bold = weight === 'bold' || weight === 'bolder' || Number(weight) >= 600;
          if (tag === 'A') next.href = href(n);
          if (/^H[1-6]$/.test(tag)) { next.type = 'header'; next.bold = false; }
          if (tag === 'BLOCKQUOTE' || /MsoQuote|MsoIntenseQuote/.test(n.className)) next.type = 'quote';
          if ((tag === 'UL' || tag === 'OL') && !is.list) next.list = n; // вложенные списки – в один уровень
          if (tag === 'LI') { next.li = n; next.list = is.list || n.parentNode; }
          if (/MsoListParagraph/.test(n.className)) { next.list = 'word'; next.li = n; }
          const blocky = BLOCKY.has(tag);
          if (blocky) close();
          walk(n, next);
          if (blocky) close();
          else if ((tag === 'TD' || tag === 'TH') && cur) cur.html += ' ';
        });
      };
      walk(doc.body, { type: 'text', bold: false, href: '', list: null, li: null });
      close();
      // Пункты одного списка – один блок.
      const joined = [];
      out.forEach((b) => {
        const last = joined.at(-1);
        if (!b.list || b.type !== 'text') { joined.push(b); return; }
        if (last?.list !== b.list || !last.items) { joined.push({ ...b, items: [b.html], at: b.li }); return; }
        if (last.at === b.li) last.items[last.items.length - 1] += `<br>${b.html}`; else { last.items.push(b.html); last.at = b.li; }
      });
      return { images, blocks: joined.map((b) => {
        const tag = b.list?.tagName === 'OL' ? 'ol' : 'ul';
        return { type: b.type, content: W.sanitizeInline(b.items ? `<${tag}>${b.items.map((x) => `<li>${x}</li>`).join('')}</${tag}>` : b.html) };
      }) };
    }
    function putBlocks(i, list) {
      const all = blocks();
      const at = i >= 0 && W.emptyText(all[i]) ? i : i + 1;
      all.splice(at, at === i ? 1 : 0, ...list);
      refresh(); pick(list); show(at + list.length - 1);
    }
    document.addEventListener('paste', (e) => {
      if (!W.isOn() || !e.clipboardData) return;
      const inCanvas = canvas.contains(e.target);
      if (!inCanvas && (!picked.length || typingIn(e.target))) return;
      const text = e.clipboardData.getData('text/plain');
      const rt = inCanvas ? e.target.closest?.('.wys-rt[data-wys="block"]') : null;
      if (inCanvas && !rt && typingIn(e.target)) return;
      let mine = null;
      try { mine = JSON.parse(localStorage.getItem(CLIP)); } catch { /* чужое */ }
      if (mine?.blocks?.length && same(text) && same(text) === mine.text) {
        e.preventDefault(); e.stopImmediatePropagation();
        const i = picked.length ? inOrder().at(-1)[1] : indexOfNode(e.target);
        putBlocks(i, W.clone(mine.blocks));
        return;
      }
      const html = e.clipboardData.getData('text/html');
      if (!html || !text.trim()) return;
      const got = fromHtml(html);
      if (!got.blocks.length) return;
      if (!rt) { e.preventDefault(); e.stopImmediatePropagation(); putBlocks(inOrder().at(-1)[1], got.blocks); return; }
      const i = Number(rt.dataset.i), block = blocks()[i], r = W.caretIn(rt);
      if (!block || !r) return;
      e.preventDefault(); e.stopImmediatePropagation();
      if (got.images) W.say('info', 'Картинки из документа не вставились: перетащите их файлами', 7000);
      if (got.blocks.length === 1) {
        if (W.emptyText(block) && got.blocks[0].type !== 'text') { blocks()[i] = got.blocks[0]; refresh(); W.focusBlockAt(i, plain(got.blocks[0].content).length); return; }
        document.execCommand('insertHTML', false, (/^\s/.test(text) ? '&nbsp;' : '') + got.blocks[0].content + (/[^\s]\s$/.test(text) ? '&nbsp;' : ''));
        return;
      }
      const [head, tail] = W.splitRanges(rt, r).map((x) => W.fragToHtml(x.cloneContents()));
      const list = got.blocks;
      const hasText = (h) => !!plain(h).trim();
      const made = [];
      if (hasText(head)) {
        block.content = head;
        if (list[0].type === 'text' && !/^<[uo]l/.test(list[0].content)) block.content += list.shift().content;
        made.push(block);
      }
      made.push(...list);
      let end = plain(made.at(-1).content).length;
      if (hasText(tail)) { if (made.at(-1).type === 'text' && !/<\/[uo]l>$/.test(made.at(-1).content)) made.at(-1).content += tail; else { made.push({ ...W.newBlock('text'), content: tail }); end = 0; } }
      blocks().splice(i, 1, ...made);
      refresh(); W.focusBlockAt(i + made.length - 1, end);
    }, true);

    // ═══ Поиск и замена ═══════════════════════════════════════════════════════
    const find = document.createElement('form');
    find.className = 'ed-find';
    find.hidden = true;
    find.setAttribute('role', 'search');
    find.innerHTML = `<div class="ed-find-row"><input type="search" data-f="q" placeholder="Найти в статье" aria-label="Найти в статье" autocomplete="off"><output data-f="n" aria-live="polite"></output>
        <button type="button" data-f="case" aria-pressed="false" title="Учитывать регистр" aria-label="Учитывать регистр">Аа</button>
        <button type="button" data-f="prev" title="Предыдущее (⇧Enter)" aria-label="Предыдущее">${I.up}</button><button type="button" data-f="next" title="Следующее (Enter)" aria-label="Следующее">${I.down}</button>
        <button type="button" data-f="close" title="Закрыть (Esc)" aria-label="Закрыть">${I.close}</button></div>
      <div class="ed-find-row"><input type="text" data-f="to" placeholder="Заменить на" aria-label="Заменить на" autocomplete="off"><button type="button" class="is-word" data-f="one">Заменить</button><button type="button" class="is-word" data-f="all">Заменить все</button></div>`;
    shell.querySelector('.wys-bar').appendChild(find);
    const F = Object.fromEntries([...find.querySelectorAll('[data-f]')].map((n) => [n.dataset.f, n]));
    const paper = window.CSS?.highlights && window.Highlight;
    let hits = [], hit = -1;
    // Кавычки, апострофы и неразрывный пробел – разные знаки, но ищут их одинаково.
    const fold = (s, exact) => { const t = s.replace(/[’‘ʼ`]/g, "'").replace(/[“”„«»]/g, '"').replace(/\u00a0/g, ' ').replace(/[–—]/g, '-'); return exact ? t : [...t].map((c) => { const l = c.toLowerCase(); return l.length === c.length ? l : c; }).join(''); };
    function scan() {
      const q = fold(F.q.value, isCase());
      hits = [];
      if (q) {
        canvas.querySelectorAll('[contenteditable="true"]').forEach((el) => {
          const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
          const parts = [];
          let text = '', n;
          while ((n = walker.nextNode())) { parts.push([n, text.length]); text += n.data; }
          const hay = fold(text, isCase());
          const spot = (pos, end) => { let k = parts.length - 1; while (k > 0 && (end ? parts[k][1] >= pos : parts[k][1] > pos)) k -= 1; return [parts[k][0], pos - parts[k][1]]; };
          for (let at = hay.indexOf(q); at >= 0; at = hay.indexOf(q, at + q.length)) {
            const r = document.createRange();
            r.setStart(...spot(at, false)); r.setEnd(...spot(at + q.length, true));
            hits.push({ el, r });
          }
        });
      }
      hit = hits.length ? Math.min(Math.max(hit, 0), hits.length - 1) : -1;
      paintHits();
    }
    const isCase = () => F.case.getAttribute('aria-pressed') === 'true';
    function paintHits() {
      F.n.textContent = F.q.value ? (hits.length ? `${hit + 1} из ${hits.length}` : 'Нет') : '';
      [F.prev, F.next, F.one, F.all].forEach((b) => { b.disabled = !hits.length; });
      if (!paper) return;
      CSS.highlights.set('ed-find', new Highlight(...hits.map((h) => h.r)));
      CSS.highlights.set('ed-find-on', new Highlight(...(hits[hit] ? [hits[hit].r] : [])));
    }
    function goTo(k) {
      if (!hits.length) return;
      hit = (k + hits.length) % hits.length;
      paintHits();
      const box = hits[hit].r.getBoundingClientRect();
      if (!box.height || box.top < Math.max(190, find.getBoundingClientRect().bottom + 8) || box.bottom > window.innerHeight - 90) (hits[hit].r.startContainer.parentElement || hits[hit].el).scrollIntoView({ block: 'center' });
    }
    function openFind() {
      const picks = window.getSelection();
      const word = canvas.contains(picks?.anchorNode) ? String(picks).replace(/\s+/g, ' ').trim() : '';
      if (picked.length) pick([]);
      find.hidden = false;
      $('wysFindBtn').setAttribute('aria-pressed', 'true');
      if (word && word.length < 80) { F.q.value = word; hit = 0; }
      F.q.focus(); F.q.select();
      scan();
      if (hits.length) goTo(hit);
    }
    function closeFind() {
      if (find.hidden) return;
      find.hidden = true;
      $('wysFindBtn').setAttribute('aria-pressed', 'false');
      if (paper) { CSS.highlights.delete('ed-find'); CSS.highlights.delete('ed-find-on'); }
      // Курсор – туда, где остановились.
      const at = hits[hit];
      hits = [];
      if (at?.el.isConnected) { at.el.focus({ preventScroll: true }); const s = window.getSelection(); s.removeAllRanges(); s.addRange(at.r); }
    }
    const swapText = ({ r }, to) => { r.deleteContents(); if (to) r.insertNode(document.createTextNode(to)); };
    const tell = (el) => { el.normalize(); el.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertReplacementText' })); };
    function replaceOne() {
      if (!hits[hit]) return;
      const h = hits[hit];
      swapText(h, F.to.value); tell(h.el);
      const inserted = fold(F.to.value, isCase()).includes(fold(F.q.value, isCase()));
      scan();
      if (hits.length) goTo(inserted ? hit + 1 : hit);
    }
    function replaceAll() {
      const n = hits.length;
      if (!n) return;
      W.settle();
      const touched = new Set();
      [...hits].reverse().forEach((h) => { swapText(h, F.to.value); touched.add(h.el); });
      touched.forEach(tell);
      W.commit();
      scan();
      W.toast('success', `Заменено: ${n}`, 'Отменить', () => $('wysUndoBtn').click());
    }
    find.addEventListener('submit', (e) => { e.preventDefault(); if (document.activeElement === F.to) replaceOne(); else goTo(hit + 1); });
    F.q.addEventListener('input', () => { hit = 0; scan(); if (hits.length) goTo(0); });
    find.addEventListener('click', (e) => {
      const b = e.target.closest('button')?.dataset.f;
      if (b === 'next') goTo(hit + 1);
      if (b === 'prev') goTo(hit - 1);
      if (b === 'one') replaceOne();
      if (b === 'all') replaceAll();
      if (b === 'close') closeFind();
      if (b === 'case') { F.case.setAttribute('aria-pressed', String(!isCase())); hit = 0; scan(); if (hits.length) goTo(0); }
    });
    find.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeFind(); }
      if (e.key === 'Enter' && e.shiftKey && e.target === F.q) { e.preventDefault(); goTo(hit - 1); }
    });
    canvas.addEventListener('wys:render', () => { if (!find.hidden) scan(); });
    canvas.addEventListener('input', () => { if (!find.hidden) scan(); });
    $('wysFindBtn').addEventListener('click', () => (find.hidden ? openFind() : closeFind()));

    // ═══ План статьи ══════════════════════════════════════════════════════════
    const rail = document.createElement('aside');
    rail.className = 'ed-rail';
    rail.setAttribute('aria-label', 'План статьи');
    rail.innerHTML = `<div class="ed-rail-in"><div class="ed-rail-head"><p class="ed-stats"></p><button type="button" class="ed-rail-x" data-r="close" aria-label="Закрыть">${I.close}</button></div>
      <nav class="ed-plan" aria-label="Разделы"></nav><section class="ed-notes" hidden></section>
      <button type="button" class="ed-keys-btn" data-r="keys">Клавиши</button></div>`;
    shell.appendChild(rail);
    const R = { stats: rail.querySelector('.ed-stats'), plan: rail.querySelector('.ed-plan'), notes: rail.querySelector('.ed-notes') };
    const small = (u) => String(u).replace(/^(https:\/\/api\.eprisjournal\.com\/uploads\/)([^/?#]+)\.(jpe?g|png|webp)$/i, '$1sizes/$2-480w.webp');
    const picUrl = (u) => W.imgUrl(typeof u === 'string' ? u : u?.url || u?.src || '');
    const shut = () => { rail.classList.remove('is-open'); $('wysPlanBtn').setAttribute('aria-expanded', 'false'); };
    function drawPlan() {
      const m = W.model();
      if (!m) return;
      const prose = blocks().filter((b) => W.TEXTISH.has(b.type)).map((b) => plain(b.content)).join(' ');
      const words = (prose.match(/[\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*/gu) || []).length;
      const pics = blocks().reduce((n, b) => n + (b.type === 'image' && b.content ? 1 : b.type === 'gallery' ? (b.content || []).length : 0), 0);
      R.stats.textContent = [count(words, 'слово', 'слова', 'слов'), `${Math.max(1, Math.round(words / 220))} мин`, `${pics} фото`].join(' · ');
      const rows = [];
      let strip = null;
      blocks().forEach((b, i) => {
        if (b.type === 'header') { strip = null; rows.push(`<button type="button" class="ed-plan-h" data-go="${i}">${esc(oneLine(b.content) || 'Без названия')}</button>`); return; }
        if (!isPicture(b)) return;
        const list = (b.type === 'image' ? [b.content] : b.content || []).map(picUrl).filter(Boolean);
        if (strip == null) { strip = rows.length; rows.push([]); }
        rows[strip].push(...(list.length ? list.map((u) => `<button type="button" data-go="${i}" aria-label="К фото"><img src="${esc(small(u))}" data-full="${esc(u)}" loading="lazy" decoding="async" referrerpolicy="no-referrer" alt=""></button>`)
          : [`<button type="button" class="is-empty" data-go="${i}" aria-label="К пустому фото"></button>`]));
      });
      const html = `<button type="button" class="ed-plan-h is-title" data-go="-1">${esc(oneLine(m.title) || 'Без названия')}</button>`
        + rows.map((r) => (Array.isArray(r) ? `<div class="ed-plan-pics">${r.join('')}</div>` : r)).join('');
      if (R.plan._html !== html) { R.plan.innerHTML = html; R.plan._html = html; }
      drawNotes(m); here();
    }
    // Одинаковые замечания – одной строкой; нажатие ведёт по местам по очереди.
    const step = new Map();
    function drawNotes(m) {
      const groups = new Map();
      window.eprisCheck.check(m).forEach((f) => { const g = groups.get(f.text) || { ...f, at: [] }; if (f.block >= 0) g.at.push(f.block); groups.set(f.text, g); });
      const list = [...groups.values()];
      R.notes.hidden = !list.length;
      const row = (g) => `<li class="is-${g.level}">${g.at.length ? `<button type="button" data-note="${g.at.join(',')}">${esc(g.text)}${g.at.length > 1 ? ` <span>${g.at.length}</span>` : ''}</button>` : `<span>${esc(g.text)}</span>`}</li>`;
      R.notes.innerHTML = `<h3>Замечания</h3><ul>${list.slice(0, 6).map(row).join('')}</ul>${list.some((g) => g.fix) ? '<button type="button" class="ed-notes-all is-fix" data-r="fix">Исправить</button>' : ''}<button type="button" class="ed-notes-all" data-r="check">Проверить всё</button>`;
    }
    rail.addEventListener('error', (e) => { const img = e.target; if (img.dataset?.full && img.src !== img.dataset.full) img.src = img.dataset.full; }, true);
    function jump(i) {
      const el = i < 0 ? canvas.querySelector('.wys-title') : nodeAt(i);
      if (!el) return;
      const narrow = rail.classList.contains('is-open');
      shut();
      el.scrollIntoView({ block: el.offsetHeight > window.innerHeight * 0.6 ? 'start' : 'center' });
      el.classList.add('is-just-moved');
      setTimeout(() => el.classList.remove('is-just-moved'), 700);
      if (!narrow) (el.matches('[contenteditable]') ? el : el.querySelector('.wys-rt, .wys-fig-img'))?.focus({ preventScroll: true });
    }
    rail.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.go) jump(Number(b.dataset.go));
      if (b.dataset.note) { const at = b.dataset.note.split(',').map(Number); const k = (step.get(b.textContent) ?? -1) + 1; step.set(b.textContent, k); jump(at[k % at.length]); }
      if (b.dataset.r === 'fix') {
        W.settle();
        blocks().splice(0, blocks().length, ...window.eprisCheck.fix(W.model()).content);
        refresh();
        W.toast('success', 'Исправлено', 'Отменить', () => $('wysUndoBtn').click());
      }
      if (b.dataset.r === 'check') { shut(); $('checkEntryBtn')?.click(); }
      if (b.dataset.r === 'keys') keysBox.showModal();
      if (b.dataset.r === 'close') { shut(); $('wysPlanBtn').focus(); }
    });
    // Раздел, который сейчас на экране.
    function here() {
      if (!W.isOn()) return;
      let on = R.plan.querySelector('.is-title');
      R.plan.querySelectorAll('.ed-plan-h[data-go]').forEach((b) => { const el = Number(b.dataset.go) >= 0 && nodeAt(Number(b.dataset.go)); if (el && el.getBoundingClientRect().top < window.innerHeight * 0.4) on = b; });
      R.plan.querySelectorAll('.is-here').forEach((b) => { if (b !== on) b.classList.remove('is-here'); });
      if (on && !on.classList.contains('is-here')) { on.classList.add('is-here'); const box = R.plan.getBoundingClientRect(), r = on.getBoundingClientRect(); if (r.top < box.top || r.bottom > box.bottom) R.plan.scrollTop += r.top - box.top - 40; }
    }
    let hereTimer = 0;
    document.addEventListener('scroll', () => { if (!hereTimer) hereTimer = setTimeout(() => { hereTimer = 0; here(); }, 120); }, { capture: true, passive: true });
    let planTimer = 0;
    const planSoon = (ms) => { clearTimeout(planTimer); planTimer = setTimeout(drawPlan, ms); };
    canvas.addEventListener('wys:render', () => planSoon(60));
    canvas.addEventListener('wys:commit', () => planSoon(500));
    let saved = false;
    canvas.addEventListener('wys:save', (e) => {
      saved = e.detail === 'published';
      if (saved) $('saveEntryBtn').title = `Сохранено в ${new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })} (${key('⌘S')})`;
    });
    $('wysPlanBtn').addEventListener('click', () => {
      const open = rail.classList.toggle('is-open');
      $('wysPlanBtn').setAttribute('aria-expanded', String(open));
      if (open) { drawPlan(); rail.querySelector('.ed-rail-x').focus(); }
    });
    document.addEventListener('mousedown', (e) => { if (rail.classList.contains('is-open') && !rail.contains(e.target) && !e.target.closest('#wysPlanBtn')) shut(); });

    // ═══ Только текст ═════════════════════════════════════════════════════════
    const full = $('wysFullBtn');
    function setFull(on) {
      const mid = [...canvas.querySelectorAll('.wys-block')].find((el) => el.getBoundingClientRect().bottom > 160);
      const top = mid?.getBoundingClientRect().top;
      document.body.classList.toggle('ed-full', on);
      full.setAttribute('aria-pressed', String(on));
      full.title = `${on ? 'Вернуть панели' : 'Только текст'} (${key('⌘⇧F')})`;
      const scroller = shell.closest('.main-content');
      if (mid && scroller) scroller.scrollTop += mid.getBoundingClientRect().top - top;
      here();
    }
    full.addEventListener('click', () => setFull(!document.body.classList.contains('ed-full')));
    document.addEventListener('click', (e) => { if (e.target.closest('.tab-btn')) setFull(false); }, true);

    // ═══ Клавиши ══════════════════════════════════════════════════════════════
    const keysBox = document.createElement('dialog');
    keysBox.className = 'ed-keys';
    keysBox.setAttribute('aria-label', 'Клавиши редактора');
    const table = [
      ['Писать', [['/', 'Меню блоков'], ['## и пробел', 'Заголовок'], ['> и пробел', 'Цитата'], ['- и пробел', 'Список'], ['1. и пробел', 'Нумерованный список'], ['⌘⌥1', 'Текст'], ['⌘⌥2', 'Заголовок'], ['⌘⌥3', 'Цитата'], ['⌘⌥4', 'Заметка'], ['⌘B', 'Жирный'], ['⌘K', 'Ссылка на выделенное'], ['⇧Enter', 'Новая строка в абзаце'], ['⌘Enter', 'Новый абзац после блока']]],
      ['Блоки', [['⌥↑ ⌥↓', 'Переставить'], ['⌘D', 'Дублировать'], ['⇧↑ ⇧↓', 'Выбрать несколько'], ['⌘C ⌘X ⌘V', 'Перенести, и в другую статью'], ['Delete', 'Удалить выбранные'], ['Esc', 'Снять выбор']]],
      ['Статья', [['⌘F', 'Найти и заменить'], ['⌘Z ⌘⇧Z', 'Отменить и вернуть'], ['⌘S', 'Сохранить сейчас'], ['⌘⇧F', 'Только текст']]],
    ];
    keysBox.innerHTML = `<button type="button" class="ed-rail-x" aria-label="Закрыть">${I.close}</button>${table.map(([h, rows]) => `<section><h3>${h}</h3><dl>${rows.map(([k, v]) => `<div><dt>${esc(key(k))}</dt><dd>${v}</dd></div>`).join('')}</dl></section>`).join('')}`;
    document.body.appendChild(keysBox);
    keysBox.addEventListener('click', (e) => { if (e.target === keysBox || e.target.closest('.ed-rail-x')) keysBox.close(); });

    const offsetIn = (rt) => { const r = W.caretIn(rt); return r ? W.splitRanges(rt, r)[0].toString().length : 0; };
    function setType(type) {
      const rt = document.activeElement?.closest?.('.wys-rt[data-wys="block"]');
      const i = rt ? Number(rt.dataset.i) : -1, b = blocks()[i];
      if (!b || !W.TEXTISH.has(b.type)) return false;
      const at = offsetIn(rt);
      b.content = W.sanitizeInline(rt.innerHTML);
      b.type = b.type === type ? 'text' : type;
      if (b.type !== 'text') b.content = W.flat(b.content);
      refresh(); W.focusBlockAt(i, at);
      return true;
    }
    const busy = () => document.querySelector('dialog[open]') || document.querySelector('.modal-overlay, .prompt-modal');
    document.addEventListener('keydown', (e) => {
      if (!W.isOn() || busy() || !shell.offsetParent) return;
      const el = document.activeElement;
      const inCanvas = canvas.contains(el);
      const free = !el || el === document.body || bar.contains(el);
      const mod = mac ? e.metaKey && !e.ctrlKey : e.ctrlKey && !e.metaKey;
      const stop = () => { e.preventDefault(); e.stopImmediatePropagation(); };
      if (mod && !e.altKey) {
        if (e.code === 'KeyF' && e.shiftKey) { stop(); setFull(!document.body.classList.contains('ed-full')); return; }
        if (e.shiftKey) return;
        if (e.code === 'KeyF' && !find.contains(el) && (inCanvas || free)) { stop(); openFind(); return; }
        if (e.code === 'KeyS') {
          stop(); W.settle();
          Promise.resolve(W.publish()).then(() => { if (saved) W.say('success', 'Сохранено', 1600); });
          return;
        }
        if (e.code === 'KeyD' && (picked.length || inCanvas)) {
          const i = indexOfNode(el);
          if (!picked.length && i < 0) return;
          stop(); W.settle();
          if (!picked.length) pick([blocks()[i]]);
          act.twin(); return;
        }
        if (e.code === 'KeyK' && inCanvas && el.closest('.wys-rt') && !window.getSelection().isCollapsed) { stop(); W.askLink(); return; }
        if (e.key === 'Enter' && inCanvas) { const i = indexOfNode(el); if (i >= 0) { stop(); W.newParagraph(i + 1); } return; }
      }
      if (mod && e.altKey && !e.shiftKey) {
        const type = { Digit1: 'text', Digit2: 'header', Digit3: 'quote', Digit4: 'note' }[e.code];
        if (type && inCanvas && setType(type)) stop();
        return;
      }
      if (e.key === 'Escape' && !document.querySelector('.wys-pop') && !document.querySelector('.wys-seltool.is-link')) {
        if (picked.length) { stop(); const i = inOrder()[0][1]; pick([]); W.stepTo(i, true); return; }
        if (!find.hidden) { stop(); closeFind(); return; }
        if (rail.classList.contains('is-open')) { stop(); shut(); $('wysPlanBtn').focus(); return; }
        if (document.body.classList.contains('ed-full') && free) { stop(); setFull(false); return; }
      }
      // Shift+стрелка с края абзаца: дальше выбираются блоки.
      if (e.shiftKey && !mod && !e.altKey && !picked.length && (e.key === 'ArrowDown' || e.key === 'ArrowUp') && inCanvas) {
        const i = indexOfNode(el), to = i + (e.key === 'ArrowDown' ? 1 : -1);
        if (i < 0 || to < 0 || to >= blocks().length) return;
        const rt = el.closest('.wys-rt');
        if (rt) {
          const s = window.getSelection();
          if (!s.rangeCount || !rt.contains(s.focusNode)) return;
          const rest = document.createRange();
          rest.selectNodeContents(rt);
          if (e.key === 'ArrowDown') rest.setStart(s.focusNode, s.focusOffset); else rest.setEnd(s.focusNode, s.focusOffset);
          if (rest.toString().trim()) return;
        } else if (!el.matches('.wys-fig-img')) return;
        stop(); pick(range(i, to), blocks()[i]); show(to);
        return;
      }
      if (!picked.length || !(free || el.matches?.('[data-ed-menu]')) || document.querySelector('.wys-pop')) return;
      const list = inOrder();
      if (e.key === 'Delete' || e.key === 'Backspace') { stop(); act.del(); }
      else if (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) { stop(); shift(e.key === 'ArrowUp' ? -1 : 1); }
      else if (e.shiftKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
        stop();
        const a = blocks().indexOf(from), edge = list[0][1] === a ? list.at(-1)[1] : list[0][1];
        const to = edge + (e.key === 'ArrowDown' ? 1 : -1);
        if (to >= 0 && to < blocks().length) { pickTo(to); show(to); }
      } else if (!mod && !e.shiftKey && !e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) { stop(); const i = e.key === 'ArrowUp' ? list[0][1] : list.at(-1)[1]; pick([]); W.stepTo(i, e.key !== 'ArrowDown'); }
      else if (e.key === 'Enter' && !mod) { stop(); const i = list.at(-1)[1]; pick([]); W.newParagraph(i + 1); }
    }, true);
    // Ручка блока с клавиатуры.
    canvas.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.wys-bc-drag')) { e.preventDefault(); e.stopPropagation(); blockMenu(e.target, Number(e.target.dataset.i)); } }, true);
    // Подпись под кадром правится мышью, а не таскает сам кадр.
    canvas.addEventListener('pointerdown', (e) => { const cap = e.target.closest('.wys-gal-cap'); canvas.querySelectorAll('.wys-gal-item').forEach((n) => { n.draggable = !(cap && n.contains(cap)); }); });

    if (W.model()) { drawPlan(); paintPick(); }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
}());
