import { readFileSync, mkdirSync, writeFileSync as writeFile, rmSync, readdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = join(__dirname, '..');
import { existsSync } from 'fs';
import {
  blocksToHtml, entryMarkdown, blockImages, publishedStamp, newestFirst, isoDay, plainText, sanitizeHtml,
} from './reader-text.mjs';
import { writeAiFiles } from './ai-files.mjs';
import { articleBoot } from './article-boot.mjs';
import { nearest } from './related.mjs';
import { onView } from './on-view.mjs';
import { writeStaticLooks } from './new-look-statics.mjs';
// Every page written in this run is remembered: the other look gets the same pages under its prefix (see the end).
const writtenPages = new Set();
function writeFileSync(path, ...rest) {
  if (path.endsWith('/index.html')) writtenPages.add(path);
  writeFile(path, ...rest);
}

// EPRIS_DIST_DIR lets the hourly content refresh on the VPS regenerate pages
// straight into the live release. Live content wins over the git snapshot, so
// articles published or scheduled in the admin reach the sitemap without a code deploy.
const distDir = process.env.EPRIS_DIST_DIR || join(rootDir, 'dist');
const LIVE_CONTENT = '/opt/epris-content/site-content.json';
const contentPath = process.env.EPRIS_CONTENT_PATH
  || (existsSync(LIVE_CONTENT) ? LIVE_CONTENT : join(rootDir, 'src', 'content', 'site-content.json'));
const SITE_ORIGIN = 'https://eprisjournal.com';
/* EPRIS Daily (daily.eprisjournal.com) is served from this same build: nginx
   on that host answers / with daily/index.html and maps its sitemap, feed and
   robots to daily/. A piece belongs to Daily when it carries edition: 'daily'
   (kept in step with siteEdition()/articleEdition() in src/data.ts). */
const DAILY_ORIGIN = 'https://daily.eprisjournal.com';
const DAILY_NAME = 'Daily';
const DAILY_META = {
  title: 'Daily by EPRIS | Art, Architecture & Design, Every Day',
  description: 'Short articles and interviews with artists, architects and designers.',
  // For search results; on the page itself stands the short line above.
  search: 'Exhibitions, buildings and objects in short articles: what opens now, who made it and why it matters. New pieces by EPRIS Journal on art, architecture and design.',
};
/* Daily keeps its own document (the Daily content API writes it); its records
   have their own ids, so their pages go under dist/daily/article/ and nginx on
   daily.eprisjournal.com serves /article/… from there. */
const DAILY_CONTENT_PATH = process.env.EPRIS_DAILY_CONTENT_PATH
  || (existsSync('/opt/epris-content/daily/site-content.json') ? '/opt/epris-content/daily/site-content.json' : '');
/* Messengers keep a card's picture by its address: raise the number whenever the pictures in public/og are redrawn,
   or Telegram goes on showing the old ones (2026-12-02: the pre-flower card was still there). */
const OG_V = '?v=3';
const DAILY_IMAGE = `${DAILY_ORIGIN}/og/daily.jpg${OG_V}`;
const isDaily = (article) => article && article.edition === 'daily';
const originOf = (article) => (isDaily(article) ? DAILY_ORIGIN : SITE_ORIGIN);
const nameOf = (article) => (isDaily(article) ? DAILY_NAME : 'EPRIS Journal');
const DEFAULT_IMAGE = `${SITE_ORIGIN}/og/default.jpg${OG_V}`;
/* Карточки превью разделов (1200×630) лежат в public/og/<раздел>.jpg и
   рисуются ~/epris-tools/og_cards.py. Раньше у всех разделов было одно и то
   же featured.png – рендер стола из снятого 3D-музея, который в ленте
   мессенджера ничего не говорил ни о журнале, ни о разделе. */
const routeImage = (route) => (route === 'issue' && issueIsNew) ? new URL('og.jpg', liveIssue.url).href
  : (route && existsSync(join(rootDir, 'public', 'og', `${route}.jpg`))) ? `${SITE_ORIGIN}/og/${route}.jpg${OG_V}` : (route ? DEFAULT_IMAGE : `${SITE_ORIGIN}/og/home.jpg${OG_V}`);
const SITE_NAME = 'EPRIS Journal';
const SITE_DESCRIPTION = 'Independent international journal and cultural platform exploring contemporary art, architecture, interior design, artists, designers and cities in context.';
const SITE_KEYWORDS = [
  'EPRIS Journal',
  'contemporary art',
  'architecture',
  'interior design',
  'design journal',
  'art interviews',
  'design interviews',
  'emerging architects',
  'emerging artists',
  'cultural journalism',
];
const HREFLANG = {
  EN: 'en',
  RU: 'ru',
  UA: 'uk',
  TR: 'tr',
  DE: 'de',
  IT: 'it',
  ES: 'es',
};

function generateSlug(title) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

/* Слаг хранится в записи (его ставит CMS при первом сохранении и больше не
   меняет), а формула по заголовку остаётся запасной для записей без него. */
function entrySlug(entry) {
  const own = entry && entry.slug;
  if (typeof own === 'string' && own.length <= 90 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(own)) return own;
  return generateSlug((entry && entry.title) || '');
}
function slugOf(entry) {
  return entrySlug(entry) || String(entry && entry.id);
}

function resolveImage(article) {
  const raw = article.imageUrl || article.imageSeed || '';
  if (/^(https?:)?\/\//i.test(raw) || raw.startsWith('/')) {
    if (raw.startsWith('/')) return `${SITE_ORIGIN}${raw}`;
    return raw;
  }
  return raw ? `https://picsum.photos/seed/${encodeURIComponent(raw)}/1200/630?grayscale` : DEFAULT_IMAGE;
}

function escapeAttr(str) {
  return (str || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
}

/* Пошуковий сніпет – не те саме поле, що редакційний вступний абзац.
 *
 * article.excerpt пишеться як перший абзац під заголовком на самій сторінці:
 * там йому природно бути на чотириста-п'ятсот символів. У <meta
 * name="description">, og:description і twitter:description той самий
 * текст лягав без жодного обрізання – Google різав його на середині слова
 * десь у районі 155-160 символів (а частіше просто ігнорував і сам
 * переписував сніпет з тіла статті, тобто вся ретельно написана фраза йшла
 * в нікуди), а картка в Telegram/Twitter показувала абзац, обірваний на
 * середині речення. Structured data (NewsArticle.description) лишає повний
 * excerpt – там довжина не карається так само жорстко і опис справді описує
 * статтю, а не намагається вміститись в один рядок видачі. */
function metaDescription(text, max = 155) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const sentence = clean.slice(0, max + 1).match(/^.*[.!?](?=\s|$)/);
  if (sentence && sentence[0].length >= max * 0.55) return sentence[0].trim();
  const cut = clean.slice(0, max);
  return `${cut.slice(0, cut.lastIndexOf(' '))}\u2026`;
}

/* What Google shows is not the headline on the page. Headlines here are written for a reader who is already on the
   site («The Dog Barked First»); a result has some 60 characters and has to name the artist, the place or the subject
   first. Order: the fields of the record (admin → Настройки), then search-heads.json, then the headline itself. */
const SEARCH_HEADS = JSON.parse(readFileSync(join(__dirname, 'search-heads.json'), 'utf-8'));
function resultHead(kind, slug, entry, publication, summary) {
  const own = SEARCH_HEADS[`${kind}/${slug}`] || {};
  const title = String(entry.seoTitle || own.title || entry.title || '').trim();
  const full = `${title} | ${publication}`;
  return {
    title: escapeHtml(full.length <= 62 ? full : title),
    description: escapeAttr(metaDescription(entry.seoDescription || own.description || summary)),
  };
}
/* The cover is fetched early in the size the page will use, not as the full original (kept in step with derivedSrcSet
   in src/App.tsx). */
/* Files copied to the server past the admin have no smaller copies until somebody makes them (18.12.2026): such a
   picture goes out as the original. Away from the server the copies are taken for granted. */
const SIZES_DIR = '/opt/epris-content/uploads/sizes';
const sizesKnown = existsSync(SIZES_DIR);
const hasSizes = (stem) => !sizesKnown || [480, 960, 1600].every((w) => existsSync(join(SIZES_DIR, `${stem}-${w}w.webp`)));
function coverSizes(url) {
  const own = String(url || '').match(/^https:\/\/api\.eprisjournal\.com\/uploads\/([^/?#]+)\.(?:jpe?g|png|webp)$/i);
  return own && hasSizes(own[1]) ? [480, 960, 1600].map((w) => `https://api.eprisjournal.com/uploads/sizes/${escapeAttr(own[1])}-${w}w.webp ${w}w`).join(', ') : '';
}
function coverPreload(url) {
  if (!url) return '';
  const set = coverSizes(url) ? ` imagesrcset="${coverSizes(url)}" imagesizes="100vw"` : '';
  return `<link rel="preload" as="image" href="${escapeAttr(url)}"${set} referrerpolicy="no-referrer" fetchpriority="high" />`;
}

function safeJson(value) {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}

function formatDate(value) {
  if (!value) return undefined;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return undefined;
  return date.toISOString();
}

function stripHtml(value = '') {
  return String(value)
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function blockText(block) {
  if (!block || typeof block.content !== 'string') return '';
  if (!['text', 'header', 'quote', 'note'].includes(block.type)) return '';
  return stripHtml(block.content);
}

function articleBody(article) {
  return (article.content || []).map(blockText).filter(Boolean).join('\n\n');
}


/* Пререндер бачив лише <title> і мету: у тілі сторінки не було ні тексту,
   ні посилань, ні h1 – статтю індексувати було нічим. React під час
   монтування вміст #root затирає, тому цей блок нічого не ламає, зате
   краулер без JS бачить справжній матеріал, а користувач на повільному
   зв'язку читає текст ще до завантаження застосунку.

   Кольори й шрифти беремо змінними (--c-accent, --font-body, --font-display),
   а не своїми значеннями: index.css вже підключений у <head> цієї ж сторінки,
   тож змінні реально є на момент рендеру. Раніше тут стояли захардкожені
   PT Serif/#2b2b2b – сіро-серифний плейсхолдер на бежевому тлі сайту, що на
   секунду-дві (помітніше на мобільному, де гідратація повільніша) виглядав
   як зовсім інший дизайн, поки React не змонтувався і не підмінив розмітку.

   09.09.2026: сам var()-фолбек тут теж встиг застаріти (#4a1728/#b8956e -
   стара бордово-золота палітра) і повторив ту саму ваду іншим шляхом: коли
   реальний --c-accent з index.css :root ЩЕ не оновлений під живу тему
   (applySiteTheme з App.tsx б'є по цій змінній лише ПІСЛЯ монтування й
   завантаження теми), сюди все одно підставлялось старе значення. Тепер
   фолбек = живі кольори з content.theme, той самий факт синхронізовано в
   src/index.css :root - обидва місця треба правити разом.

   10.09.2026: та сама вада третій раз, тепер про ШРИФТ, а не колір.
   --font-body тут фолбечив на 'PT Sans',sans-serif, а живий content.theme
   (і дефолт у src/index.css :root) вже давно 'Crimson Text' - серифний.
   На головному бандлі (~1.3 МБ гзип, бо весь текст сайту зашитий у JS,
   див. src/data.ts) це вікно до гідратації розтягується на секунди на
   мобільній мережі, і різниця sans-serif → serif читається як заміна
   шаблону, не просто відтінку. applySiteTheme (App.tsx) ставить
   --font-body з тим самим ланцюжком фолбеків
   ('${theme.fontBody}','Crimson Text','PT Serif',serif) - синхронізовано
   з ним. Три місця тепер тримають один факт вручну: тут, src/index.css
   :root, і сам ланцюжок у applySiteTheme - жодне з них не тягне за собою
   інші. */
/* Стиль дорисовывается из живой темы, а не переписывается руками.
   Выше в комментарии описаны три круга одной и той же ошибки: цвет, потом
   шрифт, потом снова шрифт. Каждый раз ломалось одно и то же место -
   значение, продублированное здесь вручную, отставало от content.theme.
   Теперь значения берутся из самого content.theme при сборке, так что
   отставать больше нечему: снимок контента с VPS попадает в репозиторий и
   пересобирает сайт вместе с этим блоком. */
function prerenderStyle() {
  const theme = (content && content.theme) || {};
  const accent = theme.accent || '#111111';
  const gold = theme.gold || '#c9a690';
  const bg = theme.bg || '#ffffff';
  // 09.11.2026: заголовки Cousine, текст Nunito; прежние значения темы
  // (Playfair Display / Crimson Text) - старый дефолт, а не выбор.
  const legacy = new Set(['Playfair Display', 'Crimson Text']);
  const fd = theme.fontDisplay && !legacy.has(theme.fontDisplay) ? theme.fontDisplay : 'Cousine';
  const fb = theme.fontBody && !legacy.has(theme.fontBody) ? theme.fontBody : 'Nunito';
  const display = `'${fd}', 'PT Sans', monospace`;
  const body = `'${fb}', 'PT Sans', sans-serif`;
  return `<style>
    /* Виден только до монтирования React (createRoot затирает содержимое
       #root), и с задержкой.

       Задержка - и есть починка того, на что жаловались: при обычном
       обновлении страницы этот блок успевал нарисоваться, и полсекунды был
       виден другой шаблон - другая сетка, другой список, другая типографика.
       Сколько ни синхронизируй цвета и шрифты, это остаётся другой вёрсткой,
       поэтому вопрос не в оттенке, а в том, чтобы на нормальном соединении
       блок не рисовался вовсе.

       24.09.2026: 1.2 с оказалось мало. Замер на мобильном 4G: React
       монтируется на ~4 с (бандл ~1 МБ gzip), и с 1.9 до 4.1 с читатель
       видел статью в другой вёрстке (Playfair, узкая колонка, картинка
       ниже текста). Теперь при включённом JS блок проявляется только через
       8 с.

       08.12.2026: и это убрано. На медленном телефоне бандл (~15 МБ) едет
       дольше 8 с, и поверх сайта вылезал этот голый текст - читатель видел
       "старую версию". Теперь с JS блок не показывается никогда. Без JS (noscript
       ниже) текст виден сразу. Для поисковиков текст в HTML остаётся. */
    .pre-doc{
      --c-accent:${accent};--c-gold:${gold};--c-bg:${bg};
      --font-display:${display};--font-body:${body};
      opacity:0;
      max-width:44rem;margin:0 auto;padding:5vh 6vw 12vh;
      font-family:var(--font-body);line-height:1.65;color:var(--c-accent)}
    .pre-doc h1{font-family:var(--font-display);font-weight:600;
      font-size:clamp(28px,4.6vw,44px);line-height:1.15;margin:0 0 .6em}
    .pre-doc h2{font-family:var(--font-display);font-weight:600;
      font-size:clamp(19px,2.4vw,25px);margin:2em 0 .5em}
    .pre-doc p{margin:0 0 1.15em}
    .pre-doc small{color:var(--c-accent);opacity:.6;
      font-family:var(--font-body);font-size:14px}
    .pre-doc blockquote{margin:1.6em 0;padding-left:1.1em;
      border-left:2px solid var(--c-gold);font-style:normal;font-family:"Courier New",Courier,monospace;opacity:.85}
    .pre-doc em,.pre-doc i,.pre-doc cite{font-style:normal;font-family:inherit}
    .pre-doc ul{padding-left:1.1em}
    .pre-doc li{margin:0 0 .5em}
    .pre-doc a{color:var(--c-accent)}
    .pre-doc img{max-width:100%;height:auto;display:block;margin:0 0 1.4em}
    .pre-doc figure{margin:0 0 1.4em}.pre-doc figure img{margin:0}
    .pre-doc figcaption{font-size:14px;opacity:.6;margin-top:.5em}
    /* Article pictures are for readers without scripts: with them the app
       loads its own, and these must not be fetched twice. */
    .pre-doc figure img{display:none}
  </style>`;
}

function prerenderBody(html) {
  return `<div id="root">${prerenderStyle()}<noscript><style>.pre-doc{opacity:1}.pre-doc figure img{display:block}</style></noscript><div class="pre-doc">${html}</div></div>`;
}

const articleParagraphs = (article) => (Array.isArray(article.content)
  ? blocksToHtml(article.content, { origin: SITE_ORIGIN, title: article.title || '' })
  : blocksToHtml([{ type: 'text', content: String(article.content || '') }], { origin: SITE_ORIGIN }));

function escapeXml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&apos;');
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}


/* "Read next" stays inside the edition the reader is in; under it, the pieces of the other edition on the same
   subject. The nearest first (scripts/related.mjs): shared rare tags weigh more than a shared section. */
const linkItem = (a) => `<li><a href="${originOf(a)}/article/${slugOf(a)}/">${escapeHtml(a.title)}</a></li>`;
const onViewLinks = (tags) => onView(tags).map((l) => `<p><a href="${l.u}">${escapeHtml(l.t)}</a></p>`).join('');
function relatedLinks(current) {
  const daily = isDaily(current);
  const near = nearest(current, daily ? dailyArticles : mainArticles, 6);
  const across = nearest(current, daily ? mainArticles : dailyArticles, 3);
  return `${near.length ? `<h2>Read next</h2><ul>${near.map(linkItem).join('')}</ul>` : ''}${
    across.length ? `<h2>From ${daily ? SITE_NAME : DAILY_NAME}</h2><ul>${across.map(linkItem).join('')}</ul>` : ''}${onViewLinks(current.tags)}`;
}

/* A scheduled piece is last edited before the day it comes out: its date of change is never earlier than that of
   publication, in the page's data and in the sitemap. */
function lastModified(entry) {
  const stamps = [Date.parse(formatDate(entry.updatedAt) || ''), publishedStamp(entry)].filter((t) => Number.isFinite(t) && t > 0);
  return stamps.length ? new Date(Math.max(...stamps)).toISOString() : '';
}
const newestChange = (list) => list.map(lastModified).filter(Boolean).sort().pop() || '';

function articleKeywords(article) {
  return Array.from(new Set([
    ...(article.tags || []),
    article.category,
    article.subcategory,
    'EPRIS Journal',
    'architecture',
    'design',
    'contemporary art',
  ].filter(Boolean))).join(', ');
}

function alternateLinks() {
  /* Раніше сюди йшло сім тегів hreflang, і всі вели на ту саму адресу.
     Анотація має пов'язувати РІЗНІ URL різними мовами; коли адреса одна,
     Google групу просто відкидає. Переклад у журналі перемикається на
     клієнті й окремих адрес не має, тому теги прибрані. Повернути їх
     можна буде разом із маршрутами виду /ru/article/<slug>/. */
  return '';
}

function breadcrumbSchema(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

// The root index.html gets its own prerendered body below, so the untouched
// Vite shell is kept aside as .shell.html and every later run (including the
// hourly refresh against the live release) starts from that shell.
const shellPath = join(distDir, '.shell.html');
if (!existsSync(shellPath)) writeFileSync(shellPath, readFileSync(join(distDir, 'index.html'), 'utf-8'));
const indexHtml = readFileSync(shellPath, 'utf-8');
// Довгого тире на сайті немає: у попередньо відрендерених сторінках теж середнє «–»
const content = JSON.parse(readFileSync(contentPath, 'utf-8').replace(/\u2014/g, '\u2013').replace(/&mdash;/g, '&ndash;'));

// Static route/SEO pages must follow the same publication rules as the app.
// Otherwise an untouched editor blueprint is hidden in the React feed but its
// URL (and an indexable sitemap entry) is still generated during deployment.
const PLACEHOLDER_TITLES = new Set([
  'new editorial story', 'new practical guide', 'new photo essay',
  'new review', 'new gallery item', 'new file',
  'neues galerieelement', 'nuevo elemento de la galería', 'yeni galeri öğesi',
  'nuovo elemento della galleria', 'новый элемент галереи', 'новий елемент галереї',
  'neue redaktionelle geschichte', 'nueva historia editorial', 'yeni editoryal hikaye',
  'nuova storia editoriale', 'новая редакционная история', 'нова редакційна історія',
]);
const PLACEHOLDER_PHRASES = [
  'replace me', 'replace with real copy before publishing',
  'замініть мене', 'замініть на справжню копію', 'замените меня',
  'замените реальной копией', 'ersetze mich', 'reemplázame',
  'beni değiştir', 'sostituiscimi',
];
function isPublicEntry(entry) {
  if (!entry || entry.draft === true) return false;
  const title = String(entry.title || '').trim().toLowerCase();
  if (PLACEHOLDER_TITLES.has(title)) return false;
  const copy = [entry.subtitle, entry.description, entry.excerpt]
    .filter((value) => typeof value === 'string')
    .join(' ')
    .toLowerCase();
  if (PLACEHOLDER_PHRASES.some((phrase) => copy.includes(phrase))) return false;
  const publishAt = entry.publishAt ? Date.parse(entry.publishAt) : NaN;
  return !(Number.isFinite(publishAt) && publishAt > Date.now());
}
/* The admin's visibility switches: a hidden record stays out of pages, lists,
   sitemap, feeds and the AI files, the same as in the app. */
const isShown = (doc, collection) => (entry) => doc?.visibility?.entities?.[collection]?.[String(entry.id)] !== false;
const publicArticles = (content.articles || []).filter(isPublicEntry).filter(isShown(content, 'articles'))
  .sort(newestFirst);
// The journal's own lists (home, /articles, sitemap, RSS) leave Daily out;
// Daily gets its own set under dist/daily/ further down.
const mainArticles = publicArticles.filter((a) => !isDaily(a));

/* ── Topics ────────────────────────────────────────────────────────────
   /topic/<slug>/ gathers every journal article carrying one tag, /topic/ lists the topics. Kept in step by hand
   with src/lib/topics.ts (the app renders the same pages): same slugs, same threshold, same skip list, same
   titles. Only tags shared by three articles or more get a page: a page of one or two links is thin. */
const TOPIC_MIN_ARTICLES = 3;
const TOPIC_SKIP = new Set(['story', 'editorial', 'essay']);
const TOPIC_NAMES = { interview: 'Interviews' };
const topicSlug = (tag) => String(tag || '')
  .normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
  .toLowerCase()
  .replace(/&/g, ' and ')
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-+|-+$/g, '');
function topicName(spellings) {
  const capitals = (s) => (s.match(/[A-Z]/g) || []).length;
  const best = [...spellings.entries()].sort((a, b) => capitals(b[0]) - capitals(a[0]) || b[1] - a[1])[0][0];
  return capitals(best) ? best : best.charAt(0).toUpperCase() + best.slice(1);
}
const topicStamp = (a) => { const t = Date.parse(a.publishedAt || a.date || ''); return Number.isFinite(t) ? t : 0; };
const topics = (() => {
  const groups = new Map();
  for (const article of mainArticles) {
    const seen = new Set();
    for (const raw of Array.isArray(article.tags) ? article.tags : []) {
      const tag = String(raw || '').trim();
      const slug = topicSlug(tag);
      if (!slug || seen.has(slug) || TOPIC_SKIP.has(slug)) continue;
      seen.add(slug);
      const group = groups.get(slug) || { spellings: new Map(), articles: [] };
      group.spellings.set(tag, (group.spellings.get(tag) || 0) + 1);
      group.articles.push(article);
      groups.set(slug, group);
    }
  }
  const out = new Map();
  for (const [slug, group] of groups) {
    if (group.articles.length < TOPIC_MIN_ARTICLES) continue;
    out.set(slug, { slug, name: TOPIC_NAMES[slug] || topicName(group.spellings), articles: [...group.articles].sort((a, b) => topicStamp(b) - topicStamp(a)) });
  }
  return out;
})();
const topicList = [...topics.values()].sort((a, b) => b.articles.length - a.articles.length || a.name.localeCompare(b.name));
const TOPIC_TITLES = { interview: 'Interviews with Artists, Architects and Designers' };
const topicTitle = (name, slug = '') => TOPIC_TITLES[slug] || `${name}: Articles & Interviews`;
const topicDescription = (name, count) =>
  `${count} stories about ${name} from EPRIS Journal: features, interviews and reviews on contemporary art, architecture and design.`;
/* For search results: the names of the newest pieces say more than the same sentence on thirty-six pages. */
const subjectOf = (a) => String(a.seoTitle || SEARCH_HEADS[`article/${slugOf(a)}`]?.title || a.title || '').split(':')[0].trim();
const topicMeta = (topic) => metaDescription(`${topic.articles.length} articles and interviews: ${
  topic.articles.slice(0, 5).map(subjectOf).join('; ')}.`, 158);
/* Daily's pieces that carry the tag of a topic. */
const dailyOn = (topic) => dailyArticles.filter((a) => (Array.isArray(a.tags) ? a.tags : []).some((tag) => topicSlug(tag) === topic.slug));
const TOPICS_INDEX_TITLE = 'Topics';
const TOPICS_INDEX_DESCRIPTION = 'Every subject EPRIS Journal keeps returning to, from architecture and sculpture to single architects, artists and cities, with all the articles on each.';
/* The topics an article belongs to, as links: under its text on the prerendered page. */
const articleTopics = (article) => (isDaily(article) ? [] : (Array.isArray(article.tags) ? article.tags : [])
  .map((tag) => topics.get(topicSlug(tag))).filter(Boolean)
  .filter((topic, index, list) => list.indexOf(topic) === index));
let dailyContent = { articles: [] };
if (DAILY_CONTENT_PATH) {
  try { dailyContent = JSON.parse(readFileSync(DAILY_CONTENT_PATH, 'utf-8').replace(/\u2014/g, '\u2013').replace(/&mdash;/g, '&ndash;')); }
  catch (e) { console.warn(`Daily content unreadable (${DAILY_CONTENT_PATH}): ${e.message}`); }
}
const dailyArticles = (dailyContent.articles || []).filter(isPublicEntry).filter(isShown(dailyContent, 'articles'))
  .map((a) => ({ ...a, edition: 'daily' }))
  .sort(newestFirst);
const publicReviews = (content.reviews || []).filter(isPublicEntry).filter(isShown(content, 'reviews'))
  .sort(newestFirst);

/* One publisher identity, referenced by every piece. */
const ORGANIZATION_ID = `${SITE_ORIGIN}/#organization`;
const ORGANIZATION = {
  '@type': 'Organization',
  '@id': ORGANIZATION_ID,
  name: 'EPRIS Journal',
  alternateName: 'EPRIS',
  url: `${SITE_ORIGIN}/`,
  logo: { '@type': 'ImageObject', url: `${SITE_ORIGIN}/favicon-512.png`, width: 512, height: 512 },
  email: String(content.site?.contactEmail || '').trim() || 'eprisjournal@outlook.com',
  sameAs: ['https://www.patreon.com/epris', 'https://ko-fi.com/epris'],
};
const authorsById = new Map([...(dailyContent.authors || []), ...(content.authors || [])].map((a) => [a.id, a]));
const instagramUrl = (value) => {
  const handle = String(value || '').trim();
  if (/^https?:\/\//i.test(handle)) return handle;
  return /^@?[A-Za-z0-9._]+$/.test(handle) ? `https://www.instagram.com/${handle.replace(/^@/, '')}/` : '';
};
function personSchema(id, name, origin) {
  const record = authorsById.get(id);
  const fullName = record?.name || name || 'EPRIS Editorial';
  const website = /^https?:\/\//i.test(record?.website || '') ? record.website : '';
  const sameAs = [website, instagramUrl(record?.instagram)].filter(Boolean);
  return {
    '@type': record?.photoIsLogo ? 'Organization' : 'Person',
    name: fullName,
    url: website || `${origin}/about/`,
    sameAs: sameAs.length ? sameAs : undefined,
  };
}
const coAuthorIdsOf = (entry) => (Array.isArray(entry.coAuthorIds) ? entry.coAuthorIds : [])
  .filter((id, i, all) => id && id !== entry.authorId && id !== entry.contributorId && authorsById.has(id) && all.indexOf(id) === i);
const imagesOf = (entry) => Array.from(new Set([
  resolveImage(entry),
  ...(Array.isArray(entry.content) ? entry.content.flatMap((block) => blockImages(block, { origin: SITE_ORIGIN, title: entry.title }).map((i) => i.src)) : []),
].filter(Boolean)));
const markdownUrl = (url) => `${url}index.html.md`;

// Schema.org type for a review's itemReviewed. Kept in sync with
// itemReviewedType() in src/data.ts (this script runs as plain Node, so it
// can't import that TS module directly) – see the comment there for why
// 'Thing' was wrong: Search Console flagged it as an invalid itemReviewed
// type, since Google's Review snippet only recognises a fixed list (Book,
// Event, LocalBusiness, Movie, MusicPlaylist, Product, …) and 'Thing' isn't
// on it. Reviewed subjects here are almost always a named restaurant or
// venue, so LocalBusiness is the specific, correct match; anything not
// clearly a business, book or film falls back to Product.
function itemReviewedType(review) {
  if (review.desk === 'music') return 'MusicPlaylist';
  const category = String(review.category || '').toLowerCase();
  if (/\b(dining|food|restaurant|café|cafe|bar)\b/.test(category)) return 'LocalBusiness';
  if (/\bbook\b/.test(category)) return 'Book';
  if (/\b(film|movie|cinema)\b/.test(category)) return 'Movie';
  if (/\bgame\b/.test(category)) return 'Game';
  return 'Product';
}

// Strip all existing OG/twitter/description meta tags and title from template
let template = indexHtml
  .replace(/<title>[^<]*<\/title>/, '<!--TITLE-->')
  .replace(/<meta\s+(?:property|name)="(?:og:|twitter:|description)[^"]*"\s+content="[^"]*"\s*\/?>/g, '')
  .replace(/<meta\s+name="keywords"\s+content="[^"]*"\s*\/?>/g, '')
  .replace(/<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/g, '')
  .replace(/<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/g, '')
  .replace(/<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/g, '')
  .replace(/\n\s*\n/g, '\n');

for (const article of [...mainArticles, ...dailyArticles]) {
  const slug = slugOf(article);
  const pagesRoot = isDaily(article) ? join(distDir, 'daily') : distDir;
  const imageUrl = resolveImage(article);
  // Повний текст іде тільки в structured data (нижче, articleSchema.description);
  // усе, що показується як сніпет чи картка, обрізане metaDescription().
  const excerpt = escapeAttr(metaDescription(article.excerpt));
  const title = escapeAttr(article.title);
  const ORIGIN = originOf(article);
  const PUB = nameOf(article);
  const url = `${ORIGIN}/article/${slug}/`;
  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: article.title,
    alternativeHeadline: article.subcategory || undefined,
    description: article.excerpt || '',
    // Google reads an ISO publication time and an author that is a Person
    // with a URL; the free-text `date` is display only.
    image: imagesOf(article).slice(0, 8),
    datePublished: formatDate(article.publishedAt || article.publishAt) || formatDate(article.date),
    dateModified: lastModified(article) || undefined,
    // Co-authors from the editorial team (coAuthorIds) are authors too: one
    // Person per name, the byline's author first.
    author: coAuthorIdsOf(article).length
      ? [personSchema(article.authorId, article.author, ORIGIN), ...coAuthorIdsOf(article).map((id) => personSchema(id, '', ORIGIN))]
      : personSchema(article.authorId, article.author, ORIGIN),
    contributor: article.contributorId && authorsById.has(article.contributorId)
      ? personSchema(article.contributorId, '', ORIGIN) : undefined,
    isAccessibleForFree: true,
    isPartOf: { '@type': 'WebSite', name: PUB, url: `${ORIGIN}/` },
    articleSection: article.category || undefined,
    keywords: articleKeywords(article),
    articleBody: articleBody(article) || undefined,
    wordCount: articleBody(article).split(/\s+/).filter(Boolean).length || undefined,
    inLanguage: 'en',
    mainEntityOfPage: url,
    publisher: isDaily(article)
      ? { '@type': 'Organization', name: PUB, url: ORIGIN, logo: ORGANIZATION.logo, parentOrganization: ORGANIZATION }
      : ORGANIZATION,
  };
  const breadcrumbs = breadcrumbSchema([
    { name: PUB, url: `${ORIGIN}/` },
    { name: 'Articles', url: `${ORIGIN}/articles/` },
    { name: article.title, url },
  ]);

  const search = resultHead('article', slug, article, PUB, article.excerpt);
  const headBlock = `<title>${search.title}</title>
    ${coverPreload(imageUrl)}
    <meta name="description" content="${search.description}" />
    <meta name="keywords" content="${escapeAttr(articleKeywords(article))}" />
    <meta name="robots" content="index, follow, max-image-preview:large" />
    <link rel="canonical" href="${url}" />
    <link rel="alternate" type="text/markdown" href="${markdownUrl(url)}" />
    <link rel="alternate" type="application/rss+xml" title="${PUB}" href="${ORIGIN}/rss.xml" />
        <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${excerpt}" />
    <meta property="og:image" content="${imageUrl}" />
    <meta property="og:image:alt" content="${title}" />
    <meta property="og:type" content="article" />
    <meta property="og:url" content="${url}" />
    <meta property="og:site_name" content="${PUB}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${title}" />
    <meta name="twitter:description" content="${excerpt}" />
    <meta name="twitter:image" content="${imageUrl}" />
    <script type="application/ld+json">${safeJson(articleSchema)}</script>
    <script type="application/ld+json">${safeJson(breadcrumbs)}</script>`;

  // The same words as the app's byline (displayArticleAuthor, bylineRole in src).
  const named = String(article.author || '').trim();
  const generic = !named || /^epris\s+journal$/i.test(named);
  const people = (isDaily(article) ? dailyContent : content).authors || [];
  const card = people.find((a) => a.id === article.authorId) || people.find((a) => String(a.name || '').trim().toLowerCase() === named.toLowerCase())
    || (generic && people.find((a) => String(a.name || '').trim().toLowerCase() === String(article.role || '').trim().toLowerCase()));
  const topics = articleTopics(article);
  const role = String(article.role || '').trim();
  const bootHtml = articleBoot({ ...article, bylineRole: /^(author|автор|autor|yazar|autore|auteur)$/i.test(role) ? '' : role }, {
    slug,
    author: generic ? (card?.name?.trim() || named || 'EPRIS Journal') : named,
    imageUrl,
    imageSizes: coverSizes(imageUrl),
    hasSizes,
    brand: isDaily(article) ? 'daily' : 'EPRIS',
    origin: SITE_ORIGIN,
    extra: `${topics.length ? `<p>Topics: ${topics.map((topic) => `<a href="${SITE_ORIGIN}/topic/${topic.slug}/">${escapeHtml(topic.name)}</a>`).join(', ')}</p>` : ''}
      ${relatedLinks(article)}
      <nav><a href="${ORIGIN}/articles/">All articles</a> · <a href="${ORIGIN}/">${PUB}</a></nav>`,
  });
  const pageHtml = template
    .replace('<!--TITLE-->', headBlock)
    .replace('<div id="root"></div>', () => `<div id="root"></div>${bootHtml}`);

  // Write slug-based path
  const slugDir = join(pagesRoot, 'article', slug);
  mkdirSync(slugDir, { recursive: true });
  writeFileSync(join(slugDir, 'index.html'), pageHtml);
  writeFileSync(join(slugDir, 'index.html.md'), entryMarkdown(article, { origin: SITE_ORIGIN, url, publication: PUB }));

  // Also write numeric ID path for backward compatibility
  const idDir = join(pagesRoot, 'article', String(article.id));
  mkdirSync(idDir, { recursive: true });
  writeFileSync(join(idDir, 'index.html'), pageHtml);

  console.log(`Generated: /article/${slug} (id=${article.id})`);
}

console.log(`\nGenerated OG pages for ${publicArticles.length} articles.`);

/* ── Links to drafts ──────────────────────────────────────────────────────────
   /article/112/?preview=<token> of a draft or a scheduled piece: nginx answers with draft-cards/<token>/index.html
   (see `location /` in eprisjournal.conf), so a messenger shows the piece's own title and cover, not the site's
   general card. Only the head is there, no text; the folder is not listed and the token is the secret. The folder
   is made anew each time: a published or withdrawn piece loses its card. */
{
  const cardsDir = join(distDir, 'draft-cards');
  rmSync(cardsDir, { recursive: true, force: true });
  let cards = 0;
  for (const entry of content.articles || []) {
    const token = String(entry.previewToken || '');
    if (isPublicEntry(entry) || isDaily(entry) || !/^[A-Za-z0-9_-]{8,80}$/.test(token)) continue;
    const title = escapeAttr(entry.title);
    const excerpt = escapeAttr(metaDescription(entry.excerpt));
    const image = escapeAttr(resolveImage(entry));
    const url = `${SITE_ORIGIN}/article/${entry.id}/?preview=${token}`;
    const head = `<title>${escapeHtml(entry.title)} | ${SITE_NAME}</title>
    <link rel="preload" as="image" href="${image}" fetchpriority="high" />
    <meta name="description" content="${excerpt}" />
    <meta name="robots" content="noindex, nofollow, noarchive" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${excerpt}" />
    <meta property="og:image" content="${image}" />
    <meta property="og:image:alt" content="${title}" />
    <meta property="og:type" content="article" />
    <meta property="og:url" content="${url}" />
    <meta property="og:site_name" content="${SITE_NAME}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${title}" />
    <meta name="twitter:description" content="${excerpt}" />
    <meta name="twitter:image" content="${image}" />`;
    mkdirSync(join(cardsDir, token), { recursive: true });
    writeFileSync(join(cardsDir, token, 'index.html'), template.replace('<!--TITLE-->', head));
    cards += 1;
  }
  console.log(`Generated cards for ${cards} draft links.`);
}

// ── Reviews ──────────────────────────────────────────────────────────────────
// Reviews live at readable /review/<slug> URLs like articles do, so they get
// the same real landing page: correct <title>, a share preview, and Review
// schema. The numeric /review/<id> path stays as a redirect-free duplicate so
// links handed out before slugs existed keep resolving.
const reviewPlainBody = (review) => Array.isArray(review.content)
  ? review.content.map(blockText).filter(Boolean).join('\n\n')
  : String(review.content || '');

for (const review of publicReviews) {
  const slug = entrySlug(review);
  const imageUrl = resolveImage(review);
  const summary = review.verdict || reviewPlainBody(review).slice(0, 200);
  const excerpt = escapeAttr(metaDescription(summary));
  const title = escapeAttr(review.title || '');
  const url = `${SITE_ORIGIN}/review/${slug || review.id}/`;
  const reviewSchema = {
    '@context': 'https://schema.org',
    '@type': 'Review',
    name: review.title,
    reviewBody: reviewPlainBody(review),
    itemReviewed: { '@type': itemReviewedType(review), name: review.subject || review.title },
    author: personSchema(review.authorId, review.author, SITE_ORIGIN),
    datePublished: publishedStamp(review) ? new Date(publishedStamp(review)).toISOString() : undefined,
    dateModified: lastModified(review) || undefined,
    image: imagesOf(review).slice(0, 8),
    inLanguage: 'en',
    mainEntityOfPage: url,
    publisher: ORGANIZATION,
  };
  const breadcrumbs = breadcrumbSchema([
    { name: 'EPRIS Journal', url: `${SITE_ORIGIN}/` },
    { name: 'Reviews', url: `${SITE_ORIGIN}/reviews/` },
    { name: review.title, url },
  ]);

  const search = resultHead('review', slug, review, 'EPRIS Journal', summary);
  const headBlock = `<title>${search.title}</title>
    <meta name="description" content="${search.description}" />
    <meta name="robots" content="index, follow, max-image-preview:large" />
    <link rel="canonical" href="${url}" />
    <link rel="alternate" type="text/markdown" href="${markdownUrl(url)}" />
        <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${excerpt}" />
    <meta property="og:image" content="${imageUrl}" />
    <meta property="og:image:alt" content="${title}" />
    <meta property="og:type" content="article" />
    <meta property="og:url" content="${url}" />
    <meta property="og:site_name" content="EPRIS Journal" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${title}" />
    <meta name="twitter:description" content="${excerpt}" />
    <meta name="twitter:image" content="${imageUrl}" />
    <script type="application/ld+json">${safeJson(reviewSchema)}</script>
    <script type="application/ld+json">${safeJson(breadcrumbs)}</script>`;

  const bodyHtml = prerenderBody(`<article>
      <h1>${escapeHtml(review.title || '')}</h1>
      ${review.subject ? `<p><strong>${escapeHtml(review.subject)}</strong></p>` : ''}
      ${review.verdict ? `<p>${escapeHtml(review.verdict)}</p>` : ''}
      <p><small>${escapeHtml(review.author || 'EPRIS Editorial')}${
        isoDay(review) ? ` · <time datetime="${isoDay(review)}">${isoDay(review)}</time>` : ''}</small></p>
      ${articleParagraphs(review)}
      ${[['For', review.pros], ['Against', review.cons]].map(([label, items]) => (Array.isArray(items) && items.length
        ? `<h2>${label}</h2><ul>${items.map((item) => `<li>${escapeHtml(plainText(item))}</li>`).join('')}</ul>` : '')).join('')}
      <h2>Read next</h2><ul>${nearest(review, publicReviews, 3).map((r) =>
        `<li><a href="${SITE_ORIGIN}/review/${slugOf(r)}/">${escapeHtml(r.title || '')}</a></li>`).join('')}${
        nearest(review, mainArticles, 3).map(linkItem).join('')}</ul>
      <nav><a href="${SITE_ORIGIN}/reviews/">All reviews</a> · <a href="${SITE_ORIGIN}/">EPRIS Journal</a></nav>
    </article>`);
  const pageHtml = template
    .replace('<!--TITLE-->', headBlock)
    .replace('<div id="root"></div>', bodyHtml);

  if (slug) {
    const slugDir = join(distDir, 'review', slug);
    mkdirSync(slugDir, { recursive: true });
    writeFileSync(join(slugDir, 'index.html'), pageHtml);
    writeFileSync(join(slugDir, 'index.html.md'), entryMarkdown(review, { origin: SITE_ORIGIN, url, publication: SITE_NAME }));
  }
  const idDir = join(distDir, 'review', String(review.id));
  mkdirSync(idDir, { recursive: true });
  writeFileSync(join(idDir, 'index.html'), pageHtml);

  console.log(`Generated: /review/${slug || review.id} (id=${review.id})`);
}

// ── SPA deep-link routes ─────────────────────────────────────────────────────
// GitHub Pages has no SPA fallback: a direct hit on /studio, /issue, etc.
// returns its own 404. We emit a static <route>/index.html (a copy of the app
// shell) for every known tab route so deep-links resolve with HTTP 200, and a
// catch-all 404.html so any other path still boots the SPA (client router then
// reads window.location.pathname and renders the right view).
const ROUTES = {
  articles: 'Articles',
  reviews: 'Reviews',
  music: 'Music',
  about: 'About',
  manifest: 'Manifesto',
  studio: 'Studio',
  issue: 'Inside · Winter 2026',
  radio: 'Radio',
  podcasts: 'Podcasts',
  collaboation: 'Collaboration Registry',
  collaboration: 'Collaboration Registry',
  collab: 'Collaboration Registry',
  museum: 'EPRIS Museum',
  vitrine: 'EPRIS Museum',
  futuroshock: 'EPRIS Museum',
  codex: 'Как работать с машиной · мануал редакции',
  expertise: 'Машина в искусствоведческой экспертизе · курс',
  book: 'Sunset of the Midnight Sun · a novel by Vyacheslav Munister',
  sunsetofthemidnightsun: 'Sunset of the Midnight Sun · a novel by Vyacheslav Munister',
};

const SHOWCASE_DESCRIPTION = 'A vitrine of set design, scenography and conceptual art by emerging authors worldwide, curated and open for submissions by EPRIS Journal.';
// «museum» на цьому хості лише перенаправляє на museum.eprisjournal.com
// (правило в nginx), тож у карті сайту йому не місце: адреса, яка
// відповідає редиректом, марно витрачає обхід і світиться помилкою.
// «music» тим самим: DEFAULT_SECTION_VISIBILITY в src/data.ts тримає
// page:false, доки немає реального контенту - SPA миттєво відкидає
// відвідувача з /music на запасну вкладку. Прибрати звідси, коли розділ
// увімкнуть (переставити visibility на true в data.ts чи через адмінку).
/* codex и expertise - методическое пособие и курс на русском, а не журнал: Google
   выводил их главы («Анализ изображения», «Провенанс…») сайтлинками под
   сайтом. Страницы открываются по прямой ссылке, но из выдачи и sitemap уходят
   (глубокие адреса главы закрываются в самих страницах, см. CodexPage и
   ExpertisePage). */
const HIDDEN_PUBLIC_ROUTES = new Set(['showcase', 'works', 'set', 'museum', 'music', 'codex', 'expertise']);

for (const route of Object.keys(ROUTES)) {
  if (content.visibility?.sections?.[route]?.page === false) HIDDEN_PUBLIC_ROUTES.add(route);
}

const ROUTE_DESCRIPTIONS = {
  articles: 'Editorial stories, interviews and research on contemporary art, architecture, interiors, design and cultural cities.',
  reviews: 'Independent EPRIS reviews of exhibitions, books, design, architecture and contemporary visual culture.',
  music: 'Interviews with musicians and artists, and EPRIS reviews of albums, releases and live performances.',
  about: 'Meet EPRIS, an independent international journal and cultural platform for art, architecture and interior design.',
  manifest: 'The EPRIS declaration on meaningful modernity, cultural accessibility and independent editorial practice.',
  studio: 'Editorial, visual and cultural projects by EPRIS Studio.',
  issue: 'Inside – EPRIS Journal, Winter 2026: forty stories and two reviews from October to December, laid out as a printed magazine. Read it online or download the PDF.',
  design: 'A curated selection of contemporary furniture, objects and interior design by EPRIS.',
  radio: 'Listen to EPRIS Radio: sound, music and cultural programming.',
  podcasts: 'Conversations and audio stories about contemporary art, architecture, design and cities.',
  collaboation: 'Discover and suggest emerging architects, designers and artists for EPRIS Journal interviews and editorial collaborations.',
  collaboration: 'Discover and suggest emerging architects, designers and artists for EPRIS Journal interviews and editorial collaborations.',
  collab: 'Discover and suggest emerging architects, designers and artists for EPRIS Journal interviews and editorial collaborations.',
  bureau: 'Breakdowns of the moves behind set design and installation: the gesture, what holds it up and where it breaks, written by the EPRIS editorial.',
  museum: 'A living museum collection of works by Ukrainian artists, designers and architects, curated by EPRIS Journal.',
  vitrine: 'A living museum collection of works by Ukrainian artists, designers and architects, curated by EPRIS Journal.',
  futuroshock: 'A living museum collection of works by Ukrainian artists, designers and architects, curated by EPRIS Journal.',
  showcase: SHOWCASE_DESCRIPTION,
  works: SHOWCASE_DESCRIPTION,
  set: SHOWCASE_DESCRIPTION,
  stage: 'Build a scene in metres, plan, section and volume driven by one model, and try the moves from EPRIS Bureau on it.',
  codex: 'Мануал для тех, кто ведёт исследование в искусстве: как превратить тему в вопрос, смотреть на вещь и работать с фрагментом, не смешать первоисточник с чужим выводом, разобрать корпус текстов, проверить цитаты, собрать и посчитать данные о собрании. Токены и цена простыми словами. Полные разборы на живых музейных данных, включая случай, где честный ответ это «по этим данным нельзя». С адресами источников и библиотекой запросов.',
  book: 'Autumn 1922. As the last White stronghold on the Pacific falls, a steamer carries refugees from Vladivostok towards America and is wrecked on the coast of the Alaska Panhandle. A forthcoming novel by Vyacheslav Munister, co-editor of EPRIS Journal.',
  sunsetofthemidnightsun: 'Autumn 1922. As the last White stronghold on the Pacific falls, a steamer carries refugees from Vladivostok towards America and is wrecked on the coast of the Alaska Panhandle. A forthcoming novel by Vyacheslav Munister, co-editor of EPRIS Journal.',
  expertise: 'Курс Вячеслава Мунистера для тех, кто подписывает экспертные заключения. Девять модулей: провенанс и его разрывы, границы стилистической атрибуции, тиражная скульптура и посмертные отливки, датировка по материалу и документам, чтение лабораторных отчётов, признаки сконструированной истории бытования, структура заключения и ответственность. С заданиями на собственном материале.',
};

/* Текущий номер ведёт админка («Выпуски»). Пока в контенте нет номера со своим изданием, остаются
   строки «Inside» выше. Картинка для ссылок лежит рядом с номером: <адрес номера>og.jpg. */
const liveIssue = (content.issues || []).filter((i) => i.status === 'published' && i.url && i.name).sort((a, b) => b.id - a.id)[0];
const issueIsNew = Boolean(liveIssue) && liveIssue.name !== 'Inside';
if (issueIsNew) {
  ROUTES.issue = [liveIssue.name, liveIssue.season].filter(Boolean).join(' · ');
  ROUTE_DESCRIPTIONS.issue = `${liveIssue.name} – EPRIS Journal, ${liveIssue.season}. ${liveIssue.lede || ''} Read it online or download the PDF.`.replace(/\s+/g, ' ');
}

// Aliases that must not compete with their canonical route in search results.
const ALIAS_ROUTES = { collaboation: 'collaboration', collab: 'collaboration', futuroshock: 'museum', vitrine: 'museum', sunsetofthemidnightsun: 'book' };

function routeHead(route, label) {
  const canonicalRoute = ALIAS_ROUTES[route] || route;
  const url = canonicalRoute ? `${SITE_ORIGIN}/${canonicalRoute}/` : `${SITE_ORIGIN}/`;
  const description = ROUTE_DESCRIPTIONS[route] || 'Independent international journal and cultural platform exploring contemporary art, architecture, interior design and cities in context.';
  const schema = {
    '@context': 'https://schema.org',
    '@type': route ? (route === 'issue' ? 'PublicationIssue' : 'CollectionPage') : 'WebSite',
    name: `${label} | EPRIS Journal`,
    url,
    description,
    isPartOf: route ? { '@type': 'WebSite', name: SITE_NAME, url: SITE_ORIGIN } : undefined,
    publisher: ORGANIZATION,
  };
  const organizationSchema = !route ? { '@context': 'https://schema.org', ...ORGANIZATION }
    : route === 'about' ? {
      '@context': 'https://schema.org', ...ORGANIZATION,
      member: team.map((a) => ({ ...personSchema(a.id, a.name, SITE_ORIGIN), jobTitle: a.role || undefined, description: plainText(a.bio || '') || undefined })),
    } : null;
  const breadcrumbs = route ? breadcrumbSchema([
    { name: SITE_NAME, url: `${SITE_ORIGIN}/` },
    { name: label, url },
  ]) : null;
  return `<title>${escapeHtml(label)} | EPRIS Journal</title>
    <meta name="description" content="${escapeAttr(description)}" />
    <meta name="keywords" content="${escapeAttr(SITE_KEYWORDS.join(', '))}" />
    <meta name="robots" content="${ALIAS_ROUTES[route] || HIDDEN_PUBLIC_ROUTES.has(route) ? 'noindex, follow' : 'index, follow, max-image-preview:large'}" />
    <link rel="canonical" href="${url}" />
        <meta property="og:title" content="${escapeAttr(label)} | EPRIS Journal" />
    <meta property="og:description" content="${escapeAttr(description)}" />
    <meta property="og:image" content="${routeImage(canonicalRoute)}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="${url}" />
    <meta property="og:site_name" content="EPRIS Journal" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeAttr(label)} | EPRIS Journal" />
    <meta name="twitter:description" content="${escapeAttr(description)}" />
    <meta name="twitter:image" content="${routeImage(canonicalRoute)}" />
    <script type="application/ld+json">${safeJson(schema)}</script>
    ${organizationSchema ? `<script type="application/ld+json">${safeJson(organizationSchema)}</script>` : ''}
    ${breadcrumbs ? `<script type="application/ld+json">${safeJson(breadcrumbs)}</script>` : ''}`;
}

const team = (content.authors || []).filter((a) => a.showOnTeam && a.active !== false)
  .sort((a, b) => (Number(a.teamOrder) || 999) - (Number(b.teamOrder) || 999));
const manifesto = content.manifest?.EN || {};
const articleLinks = mainArticles.map((a) =>
  `<li><a href="${SITE_ORIGIN}/article/${slugOf(a)}/">${escapeHtml(a.title)}</a>` +
  `${a.excerpt ? `: ${escapeHtml(metaDescription(a.excerpt, 160))}` : ''}</li>`).join('\n');
const reviewLinks = publicReviews.map((r) => {
  const sl = entrySlug(r);
  return `<li><a href="${SITE_ORIGIN}/review/${sl || r.id}/">${escapeHtml(r.title || '')}</a></li>`;
}).join('\n');
const topicLinks = topicList.map((topic) =>
  `<li><a href="${SITE_ORIGIN}/topic/${topic.slug}/">${escapeHtml(topic.name)}</a> (${topic.articles.length})</li>`).join('\n');
const sectionLinks = Object.entries(ROUTES)
  .filter(([r]) => !ALIAS_ROUTES[r] && !HIDDEN_PUBLIC_ROUTES.has(r) && r)
  .map(([r, l]) => `<li><a href="${SITE_ORIGIN}/${r}/">${escapeHtml(l)}</a></li>`).join('\n');

function routeBody(route, label) {
  let list = sectionLinks;
  if (route === 'articles') list = articleLinks;
  else if (route === 'reviews') list = reviewLinks;
  const heading = route ? label : SITE_NAME;
  // The two pages that say who the journal is carry their real text.
  if (route === 'about') {
    return prerenderBody(`<main>
      <h1>${escapeHtml(heading)}</h1>
      <p>${escapeHtml(ROUTE_DESCRIPTIONS.about)}</p>
      <h2>Editorial team and contributors</h2>
      ${team.map((a) => `<h3>${escapeHtml(a.name)}</h3>${a.role ? `<p><strong>${escapeHtml(a.role)}</strong></p>` : ''}${a.bio ? `<p>${escapeHtml(plainText(a.bio))}</p>` : ''}`).join('\n')}
      <h2>Sections</h2><ul>${sectionLinks}</ul>
    </main>`);
  }
  if (route === 'manifest' && manifesto.body) {
    return prerenderBody(`<main>
      <h1>${escapeHtml(plainText(manifesto.title || heading))}</h1>
      ${sanitizeHtml(manifesto.body)}
      <h2>Sections</h2><ul>${sectionLinks}</ul>
    </main>`);
  }
  return prerenderBody(`<main>
      <h1>${escapeHtml(heading)}</h1>
      <p>${escapeAttr(ROUTE_DESCRIPTIONS[route] || '')}</p>
      <ul>${list}</ul>
      ${route === 'articles' && topicLinks ? `<h2>Topics</h2><ul>${topicLinks}</ul>` : ''}
      ${route !== 'articles' ? `<h2>Latest articles</h2><ul>${articleLinks}</ul>` : ''}
    </main>`);
}

for (const [route, label] of Object.entries(ROUTES)) {
  const pageHtml = template
    .replace('<!--TITLE-->', routeHead(route, label))
    .replace('<div id="root"></div>', routeBody(route, label));
  const routeDir = join(distDir, route);
  mkdirSync(routeDir, { recursive: true });
  writeFileSync(join(routeDir, 'index.html'), pageHtml);
  console.log(`Generated: /${route}`);
}

/* Анкеты авторов живут в SPA по адресу /f/<slug>; без своей страницы ссылка
   в мессенджере показывала бы превью главной. Для разосланных анкет – своя
   шапка на языке анкеты и карточка og/form.jpg. */
const FORM_PAGES = [
  { slug: 'interview-nicolas-delarre', lang: 'fr_FR', title: 'Nicolas Delarre – entretien pour EPRIS Journal',
    description: 'Un entretien avec le photographe Nicolas Delarre sur le « photographisme », l’architecture, la nature et les miroirs de la ville.' },
  { slug: 'interview-miguel-angel-romero', lang: 'en_US', title: 'Miguel Ángel Romero – interview for EPRIS Journal',
    description: 'Questions for the sculptor Miguel Ángel Romero: small figures in rusted steel boxes, heads on ladders, childhood, the niche and the city.' },
  { slug: 'entretien-julia-bokomo', lang: 'fr_FR', title: 'Julia Bokomo – entretien pour EPRIS Journal',
    description: 'Un entretien avec la sculptrice textile Julia Bokomo : tissus devenus troncs et racines, noms isiZulu, mémoire des matières, atelier à Paris.' },
  { slug: 'interview-milene-sanchez', lang: 'en_US', title: 'Milene Sanchez – interview for EPRIS Journal',
    description: 'Questions for the painter Milene Sanchez: flowers, fleeting moments, colour, the studio and what we overlook every day.' },
  { slug: 'interview-piotr-diakov', lang: 'en_US', title: 'Piotr Diakov – interview for EPRIS Journal',
    description: 'Questions for the artist Piotr Diakov: the grotesque body, hands as subjects, sculpture, success and the viewer.' },
  { slug: 'interview-elina-ojakangas', lang: 'en_US', title: 'Elina Ojakangas: interview for EPRIS Journal',
    description: 'Questions for the painter Elina Ojakangas: melancholy and identity, sculptural figures, the human body and what painting can say without words.' },
];
for (const f of FORM_PAGES) {
  for (const base of ['f', 'form']) {
    const url = `${SITE_ORIGIN}/f/${f.slug}`;
    const head = `<title>${escapeHtml(f.title)}</title>
    <meta name="description" content="${escapeAttr(f.description)}" />
    <meta name="robots" content="noindex, nofollow" />
    <link rel="canonical" href="${url}" />
    <meta property="og:title" content="${escapeAttr(f.title)}" />
    <meta property="og:description" content="${escapeAttr(f.description)}" />
    <meta property="og:image" content="${SITE_ORIGIN}/og/form.jpg${OG_V}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="${url}" />
    <meta property="og:site_name" content="EPRIS Journal" />
    <meta property="og:locale" content="${f.lang}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeAttr(f.title)}" />
    <meta name="twitter:description" content="${escapeAttr(f.description)}" />
    <meta name="twitter:image" content="${SITE_ORIGIN}/og/form.jpg${OG_V}" />`;
    const dir = join(distDir, base, f.slug);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, 'index.html'), template.replace('<!--TITLE-->', head));
  }
  console.log(`Generated: /f/${f.slug}`);
}

// Homepage: same head as the shell, but a real body with an h1, sections,
// every article and a link to the museum, so the most linked page on the site
// is no longer an empty <div id="root">.
{
  const homeBody = prerenderBody(`<main>
      <h1>${escapeHtml(SITE_NAME)}</h1>
      <p>${escapeHtml(SITE_DESCRIPTION)}</p>
      <h2>Latest articles</h2><ul>${articleLinks}</ul>
      <h2>Reviews</h2><ul>${reviewLinks}</ul>
      ${topicLinks ? `<h2>Topics</h2><ul>${topicLinks}</ul>` : ''}
      ${dailyArticles.length ? `<h2>${DAILY_NAME}</h2><ul>${dailyArticles.slice(0, 8).map(linkItem).join('')}</ul>` : ''}
      <h2>Sections</h2><ul>${sectionLinks}
      <li><a href="https://museum.eprisjournal.com/">EPRIS Museum</a></li>
      <li><a href="https://cassiopeia.eprisjournal.com/cities/">Exhibitions by city</a></li>
      <li><a href="${DAILY_ORIGIN}/">Daily</a></li></ul>
    </main>`);
  const homeIdentity = `<script type="application/ld+json">${safeJson({ '@context': 'https://schema.org', ...ORGANIZATION })}</script>`;
  writeFileSync(join(distDir, 'index.html'),
    indexHtml.replace('</head>', `  ${homeIdentity}\n  </head>`).replace('<div id="root"></div>', homeBody));
  console.log('Generated: / (prerendered home)');
}

/* ── Topic pages ─────────────────────────────────────────────────────── */
function topicHead({ title, description, url, isIndex, name, itemUrls, image = '' }) {
  const fullTitle = `${title} | EPRIS Journal`;
  const graph = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: fullTitle,
    url,
    description,
    isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: `${SITE_ORIGIN}/` },
    about: isIndex ? undefined : { '@type': 'Thing', name },
    publisher: ORGANIZATION,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: itemUrls.length,
      itemListElement: itemUrls.map((item, index) => ({ '@type': 'ListItem', position: index + 1, url: item })),
    },
  };
  const breadcrumbs = breadcrumbSchema([
    { name: SITE_NAME, url: `${SITE_ORIGIN}/` },
    { name: TOPICS_INDEX_TITLE, url: `${SITE_ORIGIN}/topic/` },
    ...(isIndex ? [] : [{ name, url }]),
  ]);
  return `<title>${escapeHtml(fullTitle.length <= 62 ? fullTitle : title)}</title>
    <meta name="description" content="${escapeAttr(description)}" />
    <meta name="keywords" content="${escapeAttr([name, ...SITE_KEYWORDS].filter(Boolean).join(', '))}" />
    <meta name="robots" content="index, follow, max-image-preview:large" />
    <link rel="canonical" href="${url}" />
    <meta property="og:title" content="${escapeAttr(fullTitle)}" />
    <meta property="og:description" content="${escapeAttr(description)}" />
    <meta property="og:image" content="${escapeAttr(image || DEFAULT_IMAGE)}" />${image ? '' : `
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />`}
    <meta property="og:type" content="website" />
    <meta property="og:url" content="${url}" />
    <meta property="og:site_name" content="EPRIS Journal" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeAttr(fullTitle)}" />
    <meta name="twitter:description" content="${escapeAttr(description)}" />
    <meta name="twitter:image" content="${escapeAttr(image || DEFAULT_IMAGE)}" />
    <script type="application/ld+json">${safeJson(graph)}</script>
    <script type="application/ld+json">${safeJson(breadcrumbs)}</script>`;
}
rmSync(join(distDir, 'topic'), { recursive: true, force: true });
if (topicList.length) {
  for (const topic of topicList) {
    const url = `${SITE_ORIGIN}/topic/${topic.slug}/`;
    const description = topicDescription(topic.name, topic.articles.length);
    const head = topicHead({
      title: topicTitle(topic.name, topic.slug), description: topicMeta(topic), url, isIndex: false, name: topic.name,
      image: resolveImage(topic.articles[0]),
      itemUrls: topic.articles.map((a) => `${SITE_ORIGIN}/article/${slugOf(a)}/`),
    });
    const others = topicList.filter((t) => t !== topic).slice(0, 12);
    const body = prerenderBody(`<main>
      <p><a href="${SITE_ORIGIN}/topic/">${TOPICS_INDEX_TITLE}</a></p>
      <h1>${escapeHtml(topic.name)}</h1>
      <p>${escapeHtml(description)}</p>
      ${topic.articles.map((a) => `<article>
        <h2><a href="${SITE_ORIGIN}/article/${slugOf(a)}/">${escapeHtml(a.title)}</a></h2>
        ${a.excerpt ? `<p>${escapeHtml(metaDescription(a.excerpt, 260))}</p>` : ''}
        <p><small>${escapeHtml([a.category, a.author || 'EPRIS Editorial'].filter(Boolean).join(' · '))}${isoDay(a) ? ` · <time datetime="${isoDay(a)}">${isoDay(a)}</time>` : ''}</small></p>
      </article>`).join('\n')}
      ${dailyOn(topic).length ? `<h2>From ${DAILY_NAME}</h2><ul>${dailyOn(topic).map(linkItem).join('')}</ul>` : ''}
      ${onViewLinks([topic.name])}
      ${others.length ? `<h2>More topics</h2><ul>${others.map((t) => `<li><a href="${SITE_ORIGIN}/topic/${t.slug}/">${escapeHtml(t.name)}</a></li>`).join('')}</ul>` : ''}
      <nav><a href="${SITE_ORIGIN}/topic/">All topics</a> · <a href="${SITE_ORIGIN}/articles/">All articles</a> · <a href="${SITE_ORIGIN}/">EPRIS Journal</a></nav>
    </main>`);
    const dir = join(distDir, 'topic', topic.slug);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, 'index.html'), template.replace('<!--TITLE-->', head).replace('<div id="root"></div>', body));
  }
  const indexUrl = `${SITE_ORIGIN}/topic/`;
  const indexHead = topicHead({
    title: TOPICS_INDEX_TITLE, description: TOPICS_INDEX_DESCRIPTION, url: indexUrl, isIndex: true, name: '',
    itemUrls: topicList.map((t) => `${SITE_ORIGIN}/topic/${t.slug}/`),
  });
  const indexBody = prerenderBody(`<main>
      <h1>${TOPICS_INDEX_TITLE}</h1>
      <p>${escapeHtml(TOPICS_INDEX_DESCRIPTION)}</p>
      <ul>${topicLinks}</ul>
      <nav><a href="${SITE_ORIGIN}/articles/">All articles</a> · <a href="${SITE_ORIGIN}/">EPRIS Journal</a></nav>
    </main>`);
  mkdirSync(join(distDir, 'topic'), { recursive: true });
  writeFileSync(join(distDir, 'topic', 'index.html'), template.replace('<!--TITLE-->', indexHead).replace('<div id="root"></div>', indexBody));
  console.log(`Generated: /topic/ and ${topicList.length} topic pages`);
}

const searchHead = `<title>Search | EPRIS Journal</title>
    <meta name="description" content="Search articles, authors, places and topics across EPRIS Journal." />
    <meta name="robots" content="noindex, follow" />
    <link rel="canonical" href="${SITE_ORIGIN}/search" />`;
const searchDir = join(distDir, 'search');
mkdirSync(searchDir, { recursive: true });
writeFileSync(join(searchDir, 'index.html'), template.replace('<!--TITLE-->', searchHead));
console.log('Generated: /search');

// Hand-written pages served straight from public/ – the React router never
// sees them, so ROUTES can't list them. /support/ and /privacy/ are the
// App Store listing's support and privacy URLs.
const STATIC_PAGES = ['app', 'support', 'privacy', 'terms', 'passport-terms', 'cookies', 'copyright', 'editorial-policy', 'submissions', 'accessibility', 'legal-notice'];
/* Google News reads the pieces of the last two days from the sitemap itself; older ones must not carry the tag. The
   file is made anew every quarter of an hour on the server, so the tag comes and goes by itself. */
const NEWS_AGE = 48 * 36e5;
const isNews = (entry) => { const age = Date.now() - publishedStamp(entry); return age >= 0 && age < NEWS_AGE; };
const newsTag = (entry) => `\n    <news:news>\n      <news:publication>\n        <news:name>${escapeXml(nameOf(entry))}</news:name>\n        <news:language>en</news:language>\n      </news:publication>\n      <news:publication_date>${new Date(publishedStamp(entry)).toISOString()}</news:publication_date>\n      <news:title>${escapeXml(entry.title)}</news:title>\n    </news:news>`;
function sitemapDocument(entries) {
  const urls = entries.map((entry) => {
    const images = (entry.images || (entry.image ? [entry.image] : [])).slice(0, 100)
      .map((src) => `\n    <image:image><image:loc>${escapeXml(src)}</image:loc></image:image>`).join('');
    return `  <url>\n    <loc>${entry.loc}</loc>${entry.lastmod ? `\n    <lastmod>${String(entry.lastmod).slice(0, 10)}</lastmod>` : ''}${entry.news ? newsTag(entry.news) : ''}${images}\n    <changefreq>${entry.changefreq}</changefreq>\n    <priority>${entry.priority}</priority>\n  </url>`;
  }).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">\n${urls}\n</urlset>\n`;
}
const sitemapRoutes = ['', ...Object.keys(ROUTES).filter((route) => !ALIAS_ROUTES[route] && !HIDDEN_PUBLIC_ROUTES.has(route))];
const sitemapEntries = [
  // Слеш у кінці обов'язковий: сервер віддає сторінку саме так, а адреса
  // без нього відповідає 301. Карта з редиректами марно витрачає обхід
  // і світиться помилкою в Search Console.
  ...sitemapRoutes.map((route) => ({ loc: route ? `${SITE_ORIGIN}/${route}/` : `${SITE_ORIGIN}/`, priority: route ? '0.7' : '1.0', changefreq: route === 'articles' ? 'daily' : 'weekly', image: route ? '' : DEFAULT_IMAGE,
    lastmod: route === '' || route === 'articles' ? newestChange(mainArticles) : route === 'reviews' ? newestChange(publicReviews) : '' })),
  ...mainArticles.map((article) => ({ loc: `${SITE_ORIGIN}/article/${slugOf(article)}/`, priority: '0.8', changefreq: 'monthly', lastmod: lastModified(article), images: imagesOf(article), news: isNews(article) ? article : null })),
  ...publicReviews.map((review) => ({ loc: `${SITE_ORIGIN}/review/${slugOf(review)}/`, priority: '0.7', changefreq: 'monthly', lastmod: lastModified(review), images: imagesOf(review) })),
  ...STATIC_PAGES.map((page) => ({ loc: `${SITE_ORIGIN}/${page}/`, priority: page === 'app' ? '0.6' : '0.3', changefreq: 'yearly' })),
  ...(topicList.length ? [{ loc: `${SITE_ORIGIN}/topic/`, priority: '0.6', changefreq: 'weekly', lastmod: newestChange(mainArticles) }] : []),
  ...topicList.map((topic) => ({ loc: `${SITE_ORIGIN}/topic/${topic.slug}/`, priority: '0.6', changefreq: 'weekly', lastmod: newestChange(topic.articles) })),
];
const sitemapXml = sitemapDocument(sitemapEntries);
writeFileSync(join(distDir, 'sitemap.xml'), sitemapXml);
console.log(`Generated: /sitemap.xml (${sitemapEntries.length} URLs)`);

/* ── Стрічка ──────────────────────────────────────────────────────────
   Повний текст у <content:encoded>, а не лише анонс: агрегатори й
   читалки беруть матеріал цілком, і сторінка встигає розійтись раніше,
   ніж її обійде пошуковик. */
const feedItemsFor = (list) => list.slice(0, 30).map((article) => {
  const slug = slugOf(article);
  const link = `${originOf(article)}/article/${slug}/`;
  const pub = publishedStamp(article);
  const body = articleParagraphs(article);
  const img = resolveImage(article);
  return `  <item>
    <title>${escapeXml(article.title)}</title>
    <link>${link}</link>
    <guid isPermaLink="true">${link}</guid>
    ${pub ? `<pubDate>${new Date(pub).toUTCString()}</pubDate>` : ''}
    <dc:creator>${escapeXml(article.author || 'EPRIS Editorial')}</dc:creator>
    ${article.category ? `<category>${escapeXml(article.category)}</category>` : ''}
    <description>${escapeXml(article.excerpt || '')}</description>
    ${img ? `<enclosure url="${escapeAttr(img)}" length="0" type="image/${/\.webp(\?|$)/i.test(img) ? 'webp' : /\.png(\?|$)/i.test(img) ? 'png' : 'jpeg'}" />` : ''}
    <content:encoded><![CDATA[${img ? `<p><img src="${img}" alt="${escapeAttr(article.title)}" /></p>` : ''}${body}]]></content:encoded>
  </item>`;
}).join('\n');
const feedItems = feedItemsFor(mainArticles);

const feedXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/"
     xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>${escapeXml(SITE_NAME)}</title>
  <link>${SITE_ORIGIN}/</link>
  <atom:link href="${SITE_ORIGIN}/rss.xml" rel="self" type="application/rss+xml" />
  <description>Independent international journal on contemporary art, architecture and interior design.</description>
  <language>en</language>
  <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
  <image><url>${DEFAULT_IMAGE}</url><title>${escapeXml(SITE_NAME)}</title><link>${SITE_ORIGIN}/</link></image>
${feedItems}
</channel>
</rss>
`;
writeFileSync(join(distDir, 'rss.xml'), feedXml);
writeFileSync(join(distDir, 'feed.xml'), feedXml);
console.log(`Generated: /rss.xml (${mainArticles.slice(0, 30).length} items)`);

/* IndexNow: Bing, Yandex, Seznam і Naver забирають адресу за хвилини,
   а не чекають наступного обходу. Ключ лежить файлом у корені сайту,
   інакше сервіс відмовляє. Сам список надсилає deploy-скрипт. */
const INDEXNOW_KEY = 'b7f3d9a14c2e48f0b6d5a83e1c7f9024';
writeFileSync(join(distDir, `${INDEXNOW_KEY}.txt`), INDEXNOW_KEY);
writeFileSync(join(distDir, 'indexnow-urls.txt'),
  sitemapEntries.map((e) => e.loc).join('\n') + '\n');
console.log('Generated: IndexNow key + url list');

/* ── EPRIS Daily: its own home, sitemap, feed and robots under dist/daily/ ──
   nginx on daily.eprisjournal.com serves daily/index.html for / and for any
   address that is not a real file, and maps /sitemap.xml, /rss.xml,
   /feed.xml and /robots.txt to the files below. */
{
  const dailyDir = join(distDir, 'daily');
  mkdirSync(dailyDir, { recursive: true });
  const dailyLinks = dailyArticles.map((a) =>
    `<li><a href="${DAILY_ORIGIN}/article/${slugOf(a)}/">${escapeHtml(a.title)}</a>` +
    `${a.excerpt ? `: ${escapeHtml(String(a.excerpt).slice(0, 140))}` : ''}</li>`).join('\n');
  const dailySchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: DAILY_NAME,
    alternateName: ['EPRIS Daily', 'Daily by EPRIS Journal'],
    url: `${DAILY_ORIGIN}/`,
    description: DAILY_META.search,
    publisher: { '@type': 'Organization', name: SITE_NAME, url: SITE_ORIGIN, logo: DEFAULT_IMAGE },
  };
  const dailyHead = `<title>${DAILY_META.title}</title>
    <meta name="description" content="${escapeAttr(DAILY_META.search)}" />
    <meta name="robots" content="index, follow, max-image-preview:large" />
    <link rel="canonical" href="${DAILY_ORIGIN}/" />
    <link rel="alternate" type="application/rss+xml" title="${DAILY_NAME}" href="${DAILY_ORIGIN}/rss.xml" />
    <meta property="og:title" content="${escapeAttr(DAILY_META.title)}" />
    <meta property="og:description" content="${escapeAttr(DAILY_META.search)}" />
    <meta property="og:image" content="${DAILY_IMAGE}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="${DAILY_ORIGIN}/" />
    <meta property="og:site_name" content="${DAILY_NAME}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeAttr(DAILY_META.title)}" />
    <meta name="twitter:description" content="${escapeAttr(DAILY_META.search)}" />
    <meta name="twitter:image" content="${DAILY_IMAGE}" />
    <script type="application/ld+json">${safeJson(dailySchema)}</script>`;
  const dailyBody = prerenderBody(`<main>
      <h1>${escapeHtml(DAILY_NAME)}</h1>
      <p>${escapeHtml(DAILY_META.description)}</p>
      <h2>Latest</h2><ul>${dailyLinks}</ul>
      <h2>From ${SITE_NAME}</h2><ul>${mainArticles.slice(0, 8).map(linkItem).join('')}</ul>
      <p><a href="${SITE_ORIGIN}/">EPRIS Journal</a> · <a href="https://museum.eprisjournal.com/">EPRIS Museum</a></p>
    </main>`);
  writeFileSync(join(dailyDir, 'index.html'),
    template.replace('<!--TITLE-->', dailyHead).replace('<div id="root"></div>', dailyBody));

  /* Section pages of Daily get their own title, description and canonical,
     so /articles/ is not indexed as a copy of the home page. */
  const DAILY_SECTIONS = {
    articles: ['Articles', 'All short articles and interviews of Daily, newest first: exhibitions, museums, buildings and design objects, with dates and places.', dailyLinks],
    about: ['About', 'Daily publishes short articles and interviews on art, architecture and design. It is edited by EPRIS Journal, an independent international journal.', ''],
    manifest: ['Manifesto', 'The editorial principles Daily shares with EPRIS Journal: meaningful modernity, culture open to everyone and independent editing.', ''],
  };
  for (const [route, [label, description, list]] of Object.entries(DAILY_SECTIONS)) {
    const url = `${DAILY_ORIGIN}/${route}/`;
    const head = `<title>${label} | ${DAILY_NAME}</title>
    <meta name="description" content="${escapeAttr(description)}" />
    <meta name="robots" content="index, follow, max-image-preview:large" />
    <link rel="canonical" href="${url}" />
    <link rel="alternate" type="application/rss+xml" title="${DAILY_NAME}" href="${DAILY_ORIGIN}/rss.xml" />
    <meta property="og:title" content="${label} | ${DAILY_NAME}" />
    <meta property="og:description" content="${escapeAttr(description)}" />
    <meta property="og:image" content="${DAILY_IMAGE}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="${url}" />
    <meta property="og:site_name" content="${DAILY_NAME}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${label} | ${DAILY_NAME}" />
    <meta name="twitter:description" content="${escapeAttr(description)}" />
    <meta name="twitter:image" content="${DAILY_IMAGE}" />
    <script type="application/ld+json">${safeJson(breadcrumbSchema([{ name: DAILY_NAME, url: `${DAILY_ORIGIN}/` }, { name: label, url }]))}</script>`;
    const body = prerenderBody(`<main>
      <h1>${escapeHtml(label)}</h1>
      <p>${escapeHtml(description)}</p>
      ${list ? `<ul>${list}</ul>` : ''}
      <p><a href="${DAILY_ORIGIN}/">${DAILY_NAME}</a> · <a href="${SITE_ORIGIN}/">EPRIS Journal</a></p>
    </main>`);
    mkdirSync(join(dailyDir, route), { recursive: true });
    writeFileSync(join(dailyDir, route, 'index.html'),
      template.replace('<!--TITLE-->', head).replace('<div id="root"></div>', body));
  }

  const dailyEntries = [
    { loc: `${DAILY_ORIGIN}/`, priority: '1.0', changefreq: 'daily', lastmod: newestChange(dailyArticles) },
    { loc: `${DAILY_ORIGIN}/articles/`, priority: '0.7', changefreq: 'daily', lastmod: newestChange(dailyArticles) },
    { loc: `${DAILY_ORIGIN}/about/`, priority: '0.4', changefreq: 'monthly' },
    { loc: `${DAILY_ORIGIN}/manifest/`, priority: '0.3', changefreq: 'yearly' },
    ...dailyArticles.map((article) => ({ loc: `${DAILY_ORIGIN}/article/${slugOf(article)}/`, priority: '0.8', changefreq: 'monthly', lastmod: lastModified(article), images: imagesOf(article), news: isNews(article) ? article : null })),
  ];
  writeFileSync(join(dailyDir, 'sitemap.xml'), sitemapDocument(dailyEntries));

  const dailyFeed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/"
     xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>${escapeXml(DAILY_NAME)}</title>
  <link>${DAILY_ORIGIN}/</link>
  <atom:link href="${DAILY_ORIGIN}/rss.xml" rel="self" type="application/rss+xml" />
  <description>${escapeXml(DAILY_META.description)}</description>
  <language>en</language>
  <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
  <image><url>${DAILY_IMAGE}</url><title>${escapeXml(DAILY_NAME)}</title><link>${DAILY_ORIGIN}/</link></image>
${feedItemsFor(dailyArticles)}
</channel>
</rss>
`;
  writeFileSync(join(dailyDir, 'rss.xml'), dailyFeed);
  // IndexNow for daily.eprisjournal.com: the deploy and the hourly refresh
  // submit this list under host daily.eprisjournal.com (same key file).
  writeFileSync(join(dailyDir, 'indexnow-urls.txt'), dailyEntries.map((e) => e.loc).join('\n') + '\n');
  // Same crawler rules as the journal (public/robots.txt), Daily's own map.
  const rules = readFileSync(join(rootDir, 'public', 'robots.txt'), 'utf-8')
    .split('\n').filter((line) => !line.startsWith('Sitemap:')).join('\n')
    .replace(/https:\/\/eprisjournal\.com\/llms\.txt/g, `${DAILY_ORIGIN}/daily/llms.txt`).trimEnd();
  writeFileSync(join(dailyDir, 'robots.txt'), `${rules}\n\nSitemap: ${DAILY_ORIGIN}/sitemap.xml\n`);
  console.log(`Generated: /daily/ (home, sitemap, rss) – ${dailyArticles.length} Daily pieces`);
}

/* ── links.json: the neighbours of every piece for the app ──
   The app holds one edition at a time, so the pieces of the other one come from here, with their covers. The journal
   reads /links.json, Daily reads /daily/links.json; the lists are the ones the prerendered pages carry. */
{
  const card = (a) => {
    const image = resolveImage(a);
    return { t: a.title, u: `${originOf(a)}/article/${slugOf(a)}/`, c: a.category || undefined,
      i: coverSizes(image) ? image.replace(/\/uploads\/([^/?#]+)\.[a-z]+$/i, '/uploads/sizes/$1-480w.webp') : image, f: a.imageFocus || undefined };
  };
  const neighbours = (own, other) => ({
    near: Object.fromEntries(own.map((a) => [a.id, nearest(a, own, 6).map((b) => b.id)])),
    across: Object.fromEntries(own.map((a) => [a.id, nearest(a, other, 3).map((b) => b.id)])),
    now: Object.fromEntries(own.map((a) => [a.id, onView(a.tags)]).filter(([, l]) => l.length)),
    pieces: Object.fromEntries(other.filter((b) => own.some((a) => nearest(a, other, 3).includes(b))).map((b) => [b.id, card(b)])),
  });
  const journal = neighbours(mainArticles, dailyArticles);
  for (const topic of topicList) for (const piece of dailyOn(topic)) journal.pieces[piece.id] ||= card(piece);
  journal.topics = Object.fromEntries(topicList.map((t) => [t.slug, dailyOn(t).map((a) => a.id)]).filter(([, ids]) => ids.length));
  journal.topicsNow = Object.fromEntries(topicList.map((t) => [t.slug, onView([t.name])]).filter(([, l]) => l.length));
  journal.reviews = Object.fromEntries(publicReviews.map((r) => [r.id, nearest(r, mainArticles, 3).map((a) => a.id)]));
  writeFileSync(join(distDir, 'links.json'), JSON.stringify(journal));
  writeFileSync(join(distDir, 'daily', 'links.json'), JSON.stringify(neighbours(dailyArticles, mainArticles)));
  console.log(`Generated: /links.json (${Object.keys(journal.near).length} pieces) and /daily/links.json`);
}

/* ── llms.txt: what a language model reads first, and llms-full.txt: the
   whole journal as one Markdown file. Rebuilt with the pages, so they never
   fall behind what is published. */
writeAiFiles({
  distDir,
  journal: {
    origin: SITE_ORIGIN, articles: mainArticles, reviews: publicReviews, organization: ORGANIZATION,
    sections: Object.entries(ROUTES).filter(([r]) => !ALIAS_ROUTES[r] && !HIDDEN_PUBLIC_ROUTES.has(r))
      .map(([r, label]) => ({ label, url: `${SITE_ORIGIN}/${r}/`, description: /[\u0400-\u04FF]/.test(ROUTE_DESCRIPTIONS[r] || '') ? '' : ROUTE_DESCRIPTIONS[r] || '' })),
  },
  daily: { origin: DAILY_ORIGIN, name: DAILY_NAME, description: DAILY_META.description, articles: dailyArticles },
  slugOf: (entry) => slugOf(entry),
  imageOrigin: SITE_ORIGIN,
});

// Catch-all 404 (also a copy of the shell) for any unmatched path.
const notFoundHtml = template.replace('<!--TITLE-->', routeHead('', 'EPRIS Journal'));
writeFileSync(join(distDir, '404.html'), notFoundHtml);
console.log('Generated: /404.html (SPA catch-all)');

/* Two looks (src/lib/look.ts): the previous look of both sites is under /old/, and the /new/ addresses, sent around
   before 27.12.2026, still open. All of them need real pages with their own title and picture: that is what Telegram
   and other apps show under a link. Only pages written in this run are repeated, so a withdrawn piece leaves no copy
   behind. rel=canonical keeps pointing to the regular address. */
{
  const dailyRoot = join(distDir, 'daily');
  const fresh = new Set();
  for (const page of writtenPages) {
    const base = page.startsWith(`${dailyRoot}/`) ? dailyRoot : distDir;
    const rel = page.slice(base.length + 1);
    if (/^(?:draft-cards|f|form)\//.test(rel)) continue;
    const html = readFileSync(page, 'utf-8');
    for (const [prefix, copy] of [
      ['old', html.replace(/(property="og:url" content="https:\/\/(?:daily\.)?eprisjournal\.com)\//, '$1/old/')],
      ['new', html],
    ]) {
      const target = join(base, prefix, rel);
      mkdirSync(dirname(target), { recursive: true });
      writeFile(target, copy);
      fresh.add(target);
    }
  }
  // Legal pages and special issues are separate static files: both looks are built from the release itself.
  for (const target of writeStaticLooks(distDir)) fresh.add(target);
  for (const root of [distDir, dailyRoot].flatMap((base) => [join(base, 'old'), join(base, 'new')])) {
    if (!existsSync(root)) continue;
    for (const file of readdirSync(root, { recursive: true })) {
      const path = join(root, String(file));
      if (path.endsWith('/index.html') && !fresh.has(path)) rmSync(dirname(path), { recursive: true, force: true });
    }
  }
  console.log(`Generated: /old/ and /new/ – ${fresh.size} pages for the two looks`);
}
