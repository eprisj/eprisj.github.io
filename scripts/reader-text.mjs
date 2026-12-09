/* What a reader without JavaScript gets: search engines, AI assistants and
   feed readers. One block model (the article editor's), two outputs:
   semantic HTML for the prerendered pages and Markdown for the .md twins and
   llms-full.txt. Pure functions, so they can be tested without a build. */

const ALLOWED = new Set(['p', 'br', 'strong', 'b', 'a', 'ul', 'ol', 'li', 'h2', 'h3', 'h4']);
const VOID = new Set(['br']);

const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '–', hellip: '…', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', laquo: '«', raquo: '»', middot: '·', times: '×', deg: '°', eacute: 'é' };

export function decodeEntities(value = '') {
  return String(value).replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, name) => {
    if (name[0] === '#') {
      const code = name[1] === 'x' || name[1] === 'X' ? parseInt(name.slice(2), 16) : Number(name.slice(1));
      return Number.isInteger(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : whole;
    }
    return NAMED[name.toLowerCase()] ?? whole;
  });
}

export const escapeHtml = (value) => String(value ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const plainText = (value = '') => decodeEntities(String(value).replace(/<[^>]*>/g, ' '))
  .replace(/\s+/g, ' ').trim();

const safeHref = (href) => (/^(https?:\/\/|mailto:|\/(?!\/))/i.test(href) ? href : '');

/* Editor HTML reduced to the tags that carry meaning. Everything else loses the
   tag and keeps the text; script and style lose both. Tags come out balanced. */
export function sanitizeHtml(value = '') {
  const source = String(value).replace(/<(script|style)\b[\s\S]*?<\/\1\s*>/gi, '').replace(/<!--[\s\S]*?-->/g, '');
  const stack = [];
  let out = '';
  for (const token of source.match(/<\/?[a-zA-Z][^>]*>|[^<]+|</g) || []) {
    const tag = token.match(/^<(\/?)([a-zA-Z][a-zA-Z0-9]*)([\s\S]*?)\/?>$/);
    if (!tag) { out += escapeHtml(decodeEntities(token)); continue; }
    const [, closing, rawName, attrs] = tag;
    const name = rawName.toLowerCase();
    if (!ALLOWED.has(name)) { if (name === 'div') out += ' '; continue; }
    if (VOID.has(name)) { out += `<${name}>`; continue; }
    if (closing) {
      const at = stack.lastIndexOf(name);
      if (at < 0) continue;
      while (stack.length > at) out += `</${stack.pop()}>`;
      continue;
    }
    if (name === 'a') {
      const href = attrs.match(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
      const url = safeHref(decodeEntities(href ? (href[1] ?? href[2] ?? href[3] ?? '') : '').trim());
      if (!url) continue;
      out += `<a href="${escapeHtml(url)}">`;
    } else out += `<${name}>`;
    stack.push(name);
  }
  while (stack.length) out += `</${stack.pop()}>`;
  return out.trim();
}

/* Sanitised HTML → Markdown. Only the tags above can arrive here. */
export function htmlToMarkdown(html = '') {
  const md = sanitizeHtml(html)
    .replace(/<a href="([^"]*)">([\s\S]*?)<\/a>/g, (_, href, text) => `[${text}](${href.replace(/\)/g, '%29')})`)
    .replace(/<(strong|b)>(\s*)([\s\S]*?)(\s*)<\/\1>/g, (_, _t, before, text, after) => (text ? `${before}**${text}**${after}` : before + after))
    .replace(/<br>/g, '\n')
    .replace(/<li>/g, '\n- ').replace(/<\/li>/g, '')
    .replace(/<h([234])>/g, (_, n) => `\n\n${'#'.repeat(Number(n))} `)
    .replace(/<\/?(p|ul|ol|h[234])>/g, '\n\n')
    .replace(/<[^>]+>/g, '');
  return decodeEntities(md).replace(/[ \t]+\n/g, '\n').replace(/\n[ \t]+(?!-)/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}

function headerParts(block) {
  const raw = String(block.content || '');
  const kicker = raw.match(/<span class="kicker">([\s\S]*?)<\/span>/i);
  const name = plainText(kicker ? raw.replace(kicker[0], ' ') : raw);
  return { text: kicker ? `${plainText(kicker[1])}: ${name}` : name, level: Number(block.level) === 3 ? 3 : 2 };
}

/* Pictures of one block as { src, alt, caption }. `title` is the last resort
   for alt text, so no picture reaches a crawler nameless. */
export function blockImages(block, { origin, title = '' }) {
  const absolute = (src) => {
    const url = String(src || '').trim();
    if (url.startsWith('/') && !url.startsWith('//')) return `${origin}${url}`;
    return /^https?:\/\//i.test(url) ? url : '';
  };
  const credit = plainText(block.credit || '');
  const withCredit = (caption) => (credit && !caption.includes(credit) ? [caption, credit].filter(Boolean).join(' · ') : caption);
  if (block.type === 'image') {
    const src = absolute(block.content);
    const caption = withCredit(plainText(block.caption || ''));
    return src ? [{ src, alt: plainText(block.alt || '') || caption || title, caption }] : [];
  }
  if (block.type === 'gallery' && Array.isArray(block.content)) {
    return block.content.map((item, index) => {
      const src = absolute(typeof item === 'string' ? item : item?.url || item?.src);
      const own = plainText(block.alts?.[index] || block.captions?.[index] || '');
      return src ? { src, alt: own || plainText(block.caption || '') || `${title} (${index + 1})`, caption: own } : null;
    }).filter(Boolean);
  }
  return [];
}

const linkOf = (url) => (/^https?:\/\//i.test(String(url || '')) ? String(url) : '');

export function blocksToHtml(blocks, context) {
  return (Array.isArray(blocks) ? blocks : []).map((block) => {
    if (!block) return '';
    const text = typeof block.content === 'string' ? block.content : '';
    switch (block.type) {
      case 'text':
      case 'note': {
        const html = sanitizeHtml(text);
        if (!html) return '';
        return /<(p|ul|ol|h[234])>/.test(html) ? html : `<p>${html}</p>`;
      }
      case 'header': {
        const { text: title, level } = headerParts(block);
        return title ? `<h${level}>${escapeHtml(title)}</h${level}>` : '';
      }
      case 'quote': {
        const quote = plainText(text);
        return quote ? `<blockquote><p>${escapeHtml(quote)}</p></blockquote>` : '';
      }
      case 'image':
      case 'gallery': {
        const figures = blockImages(block, context).map((img) =>
          `<figure><img src="${escapeHtml(img.src)}" alt="${escapeHtml(img.alt)}" loading="lazy" decoding="async">${
            img.caption ? `<figcaption>${escapeHtml(img.caption)}</figcaption>` : ''}</figure>`).join('\n');
        const shared = block.type === 'gallery' ? plainText(block.caption || '') : '';
        return figures + (shared ? `\n<p><small>${escapeHtml(shared)}</small></p>` : '');
      }
      case 'link': {
        const url = linkOf(block.url);
        return url ? `<p><a href="${escapeHtml(url)}">${escapeHtml(plainText(text) || url)}</a></p>` : '';
      }
      case 'video': {
        const url = linkOf(block.sourceUrl) || linkOf(text);
        const label = [plainText(block.caption || ''), plainText(block.credit || '')].filter(Boolean).join(' · ') || 'Video';
        return url ? `<p><a href="${escapeHtml(url)}">${escapeHtml(label)}</a></p>` : '';
      }
      case 'map': return plainText(text) ? `<p>${escapeHtml(plainText(text))}</p>` : '';
      case 'checklist': {
        const items = (block.content?.items || []).map((item) => plainText(typeof item === 'string' ? item : item?.label)).filter(Boolean);
        return items.length ? `<ul>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>` : '';
      }
      default: return '';
    }
  }).filter(Boolean).join('\n');
}

const mdLabel = (value) => String(value).replace(/([\[\]])/g, '\\$1');
const mdUrl = (value) => String(value).replace(/\(/g, '%28').replace(/\)/g, '%29').replace(/ /g, '%20');

export function blocksToMarkdown(blocks, context) {
  return (Array.isArray(blocks) ? blocks : []).map((block) => {
    if (!block) return '';
    const text = typeof block.content === 'string' ? block.content : '';
    switch (block.type) {
      case 'text':
      case 'note': return htmlToMarkdown(text);
      case 'header': {
        const { text: title, level } = headerParts(block);
        return title ? `${'#'.repeat(level)} ${title}` : '';
      }
      case 'quote': return plainText(text) ? `> ${plainText(text)}` : '';
      case 'image':
      case 'gallery': {
        const pictures = blockImages(block, context).map((img) =>
          `![${mdLabel(img.alt)}](${mdUrl(img.src)})${img.caption ? `\n*${img.caption}*` : ''}`).join('\n\n');
        const shared = block.type === 'gallery' ? plainText(block.caption || '') : '';
        return pictures + (shared ? `\n\n*${shared}*` : '');
      }
      case 'link': return linkOf(block.url) ? `[${mdLabel(plainText(text) || block.url)}](${mdUrl(block.url)})` : '';
      case 'video': {
        const url = linkOf(block.sourceUrl) || linkOf(text);
        const label = [plainText(block.caption || ''), plainText(block.credit || '')].filter(Boolean).join(' · ') || 'Video';
        return url ? `[${mdLabel(label)}](${mdUrl(url)})` : '';
      }
      case 'map': return plainText(text);
      case 'checklist': return (block.content?.items || []).map((item) => plainText(typeof item === 'string' ? item : item?.label))
        .filter(Boolean).map((item) => `- ${item}`).join('\n');
      default: return '';
    }
  }).filter(Boolean).join('\n\n');
}

/* When a piece went live. `publishAt` wins over the display date: a scheduled
   piece carries both, and only the first has the hour. */
export function publishedStamp(entry) {
  for (const value of [entry?.publishedAt, entry?.publishAt, entry?.date, entry?.updatedAt]) {
    const stamp = value ? Date.parse(value) : NaN;
    if (Number.isFinite(stamp)) return stamp;
  }
  return 0;
}

export const newestFirst = (a, b) => publishedStamp(b) - publishedStamp(a) || Number(b.id) - Number(a.id);

/* The day a reader sees on the piece. "Nov 30, 2026" parses as local midnight,
   so it is read back in local parts; converting to UTC would move it a day. */
export const isoDay = (entry) => {
  for (const value of [entry?.date, entry?.publishedAt, entry?.publishAt, entry?.updatedAt]) {
    const text = String(value || '').trim();
    const iso = text.match(/^\d{4}-\d{2}-\d{2}/);
    if (iso) return iso[0];
    const day = new Date(text);
    if (text && !Number.isNaN(day.getTime())) {
      return [day.getFullYear(), day.getMonth() + 1, day.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
    }
  }
  return '';
};

/* The Markdown twin of one article or review. */
export function entryMarkdown(entry, { origin, url, publication }) {
  const facts = [
    `- Publication: ${publication}`,
    `- Author: ${entry.author || 'EPRIS Editorial'}`,
    isoDay(entry) ? `- Published: ${isoDay(entry)}` : '',
    entry.category ? `- Section: ${[entry.category, entry.subcategory].filter(Boolean).join(' / ')}` : '',
    entry.subject ? `- Subject: ${plainText(entry.subject)}` : '',
    Number(entry.rating) > 0 ? `- Rating: ${entry.rating}` : '',
    `- Page: ${url}`,
  ].filter(Boolean).join('\n');
  const list = (title, items) => (Array.isArray(items) && items.length
    ? `## ${title}\n\n${items.map((item) => `- ${plainText(item)}`).join('\n')}` : '');
  const cover = blockImages({ type: 'image', content: entry.imageUrl }, { origin, title: entry.title })[0];
  const summary = plainText(entry.excerpt || entry.verdict || '');
  return [
    `# ${plainText(entry.title)}`,
    summary ? `> ${summary}` : '',
    facts,
    cover ? `![${mdLabel(cover.alt)}](${mdUrl(cover.src)})` : '',
    Array.isArray(entry.content) ? blocksToMarkdown(entry.content, { origin, title: entry.title }) : htmlToMarkdown(entry.content || ''),
    list('For', entry.pros),
    list('Against', entry.cons),
  ].filter(Boolean).join('\n\n') + '\n';
}
