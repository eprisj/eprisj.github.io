/* Проверка материала перед выходом. Чистые функции без DOM: их же гоняет
   server/admin-check.test.mjs по образцам текстов.
   level: 'stop' – в таком виде публиковать нельзя, 'look' – стоит взглянуть.
   fix: true – правится кнопкой, без участия редактора. */
(function (root) {
  const TAGS = /(<[^>]*>)/;
  const TRACK = /^(utm_\w+|fbclid|gclid|igsh|igsi|igshid|mc_cid|mc_eid|si)$/i;
  const PLACEHOLDER = /lorem ipsum|\bTODO\b|\bTKTK?\b|Start with the strongest scene|A focused opening paragraph|Add a line worth remembering|Editorial note, source context|A quote, thesis, or memorable line|Добавьте сюда/;
  const EXCERPT_MAX = 220;

  const plain = (html) => String(html == null ? '' : html)
    .replace(/<(br|\/p|\/li|\/h\d|\/div)[^>]*>/gi, '\n').replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, '\u00a0').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
  const typeOf = (b) => String((b && b.type) || '').toLowerCase();
  const isProse = (b) => ['text', 'header', 'quote', 'note'].includes(typeOf(b)) && typeof b.content === 'string';
  const cut = (s, n = 60) => { const t = String(s).replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n - 1) + '…' : t; };

  // Правка только текста между тегами: адреса и атрибуты не трогаем.
  const onText = (html, fn) => String(html).split(TAGS).map((part, i) => (i % 2 ? part : fn(part))).join('');
  const tidyText = (html) => onText(html, (t) => t.replace(/([^\s]) {2,}(?=[^\s])/g, '$1 ').replace(/([^\s.]) +([,.;])(?=\s|$)/g, '$1$2'));
  const stripItalics = (html) => String(html).replace(/<\/?(em|i)(\s[^>]*)?>/gi, '');

  // Картинка из Go с сайта или из сети, а кто разрешил, не вписано.
  const unsure = (b) => [b.origin].flat().some((o) => o && ['web', 'site'].includes(o.variant)) && !plain(b.credit).trim();

  function cleanUrl(url) {
    const s = String(url || '');
    const q = s.indexOf('?');
    if (q < 0) return s;
    const hashAt = s.indexOf('#', q);
    const query = s.slice(q + 1, hashAt < 0 ? undefined : hashAt);
    const kept = query.split('&').filter((p) => p && !TRACK.test(p.split('=')[0]));
    if (kept.length === query.split('&').filter(Boolean).length) return s;
    return s.slice(0, q) + (kept.length ? '?' + kept.join('&') : '') + (hashAt < 0 ? '' : s.slice(hashAt));
  }
  const cleanHrefs = (html) => String(html).replace(/(href=")([^"]*)(")/gi, (m, a, url, c) => {
    const raw = url.replace(/&amp;/g, '&');
    const next = cleanUrl(raw);
    return next === raw ? m : a + next.replace(/&/g, '&amp;') + c;
  });

  function photosOf(entry) {
    const out = [];
    if (entry.imageUrl) out.push({ url: entry.imageUrl, block: -1, cover: true });
    (Array.isArray(entry.content) ? entry.content : []).forEach((b, i) => {
      const t = typeOf(b);
      if (t === 'image' && b.content) out.push({ url: String(b.content), block: i });
      if ((t === 'gallery' || t === 'mosaic') && Array.isArray(b.content)) {
        b.content.forEach((u) => { const url = typeof u === 'string' ? u : u && (u.url || u.src); if (url) out.push({ url, block: i }); });
      }
    });
    return out;
  }

  function check(entry) {
    const found = [];
    const add = (level, text, block = -1, extra = {}) => found.push({ level, text, block, ...extra });
    if (!entry || typeof entry !== 'object') return found;
    const blocks = Array.isArray(entry.content) ? entry.content : [];

    if (!String(entry.title || '').trim()) add('stop', 'Нет заголовка');
    // imageSeed без адреса – это слово из заголовка, а не картинка.
    if (!entry.imageUrl && !/^(https?:|data:|\/)/i.test(String(entry.imageSeed || ''))) add('stop', 'Нет обложки');
    if (!String(entry.author || '').trim() && !entry.authorId) add('stop', 'Не указан автор');
    if ('excerpt' in entry || !('verdict' in entry)) {
      const excerpt = plain(entry.excerpt).trim();
      if (!excerpt) add('stop', 'Нет краткого описания');
      else if (excerpt.length > EXCERPT_MAX) add('look', `Описание ${excerpt.length} знаков: в карточке обрежется после ${EXCERPT_MAX}`);
    }
    const words = blocks.filter(isProse).reduce((n, b) => n + (plain(b.content).match(/\S+/g) || []).length, 0)
      + (typeof entry.content === 'string' ? (plain(entry.content).match(/\S+/g) || []).length : 0);
    if (!words) add('stop', 'Нет текста');

    const seen = new Map();
    blocks.forEach((b, i) => {
      const t = typeOf(b);
      if (isProse(b)) {
        const text = plain(b.content);
        if (!text.trim()) { add('look', 'Пустой блок', i); return; }
        const holder = text.match(PLACEHOLDER);
        if (holder) add('stop', `Осталась заготовка: «${cut(text)}»`, i);
        if (tidyText(b.content) !== b.content) add('look', `Лишний пробел: «${cut(around(text, /\S {2,}\S| [,.;](?=\s|$)/))}»`, i, { fix: true });
        if (/<(em|i)(\s[^>]*)?>/i.test(b.content)) add('look', `Курсив: «${cut(plain((b.content.match(/<(em|i)(?:\s[^>]*)?>([\s\S]*?)<\/\1>/i) || [])[2] || text))}»`, i, { fix: true });
        const twice = text.match(/(?:^|[^\p{L}'’-])(\p{L}{2,}) \1(?![\p{L}'’-])/u);
        if (twice && !/^(had|that|bora|pago|blah)$/i.test(twice[1])) add('look', `Слово дважды: «${twice[1]} ${twice[1]}»`, i);
        if (/[“”]/.test(text) && /(^|\s)"|"(\s|$)/.test(text)) add('look', `Разные кавычки: «${cut(around(text, /"/))}»`, i);
        if (/<a\b[^>]*href="\s*"/i.test(b.content) || /<a\b(?![^>]*href=)[^>]*>/i.test(b.content)) add('look', 'Ссылка без адреса', i);
        if (cleanHrefs(b.content) !== b.content) add('look', 'Ссылка с рекламным хвостом', i, { fix: true });
      }
      if (t === 'image') {
        if (!b.content) add('stop', 'Пустое место вместо фото', i);
        else if (!plain(b.caption).trim() && !plain(b.credit).trim()) add('look', 'Фото без подписи', i);
        if (unsure(b)) add('look', 'Права на фото не подтверждены', i);
      }
      if (t === 'gallery') {
        const list = Array.isArray(b.content) ? b.content : [];
        if (!list.length) add('stop', 'Пустая галерея', i);
        else if (!plain(b.caption).trim() && !plain(b.credit).trim() && !(b.alts || []).some((a) => String(a || '').trim())) add('look', 'Галерея без подписей', i);
        if (unsure(b) && !plain(b.caption).trim()) add('look', 'Права на фото не подтверждены', i);
      }
      if (t === 'video' && !b.content && !b.videoWebm) add('stop', 'Пустое место вместо видео', i);
      if (t === 'link') {
        const url = b.url || b.src || '';
        if (!url && !/^https?:/.test(String(b.content || ''))) add('look', `Ссылка без адреса: «${cut(plain(b.content))}»`, i);
        else if (cleanUrl(url) !== url) add('look', 'Ссылка с рекламным хвостом', i, { fix: true });
      }
    });
    photosOf(entry).filter((p) => !p.cover).forEach((p) => {
      if (seen.has(p.url)) add('look', 'Фото повторяется', p.block);
      seen.set(p.url, p.block);
    });
    return found.sort((a, b) => (a.level === b.level ? a.block - b.block : a.level === 'stop' ? -1 : 1));
  }

  function around(text, re) {
    const m = text.match(re);
    if (!m) return text;
    const from = Math.max(0, text.lastIndexOf(' ', Math.max(0, m.index - 18)) + 1);
    return text.slice(from, m.index + m[0].length + 24).replace(/ {2,}/g, ' ␣ ');
  }

  // Возвращает новую запись; исходная не меняется.
  function fix(entry) {
    const next = JSON.parse(JSON.stringify(entry));
    (Array.isArray(next.content) ? next.content : []).forEach((b) => {
      if (isProse(b)) b.content = cleanHrefs(stripItalics(tidyText(b.content)));
      if (typeOf(b) === 'link' && b.url) b.url = cleanUrl(b.url);
    });
    return next;
  }

  const api = { check, fix, photosOf, plain, cleanUrl };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.eprisCheck = api;
})(typeof window === 'object' ? window : globalThis);
