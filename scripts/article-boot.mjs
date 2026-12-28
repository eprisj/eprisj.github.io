/* The article as it stands on the page before the app arrives.
   Scripts take 4–10 seconds on a phone with a mobile connection, and until 28.12.2026 the reader looked at a white
   screen all that time: readers from Facebook stayed 12 seconds on average. The text was in the page but hidden, since
   it was laid out differently and flashed as «the old design». This is the same markup and the same classes as
   ArticleView in src/App.tsx, in a layer over #root; the app takes it away once its own article stands under it
   (src/lib/boot.ts). Change ArticleView's header – change this too: server/article-boot.test.mjs compares the classes. */
import { blocksToHtml, escapeHtml, plainText, sanitizeHtml } from './reader-text.mjs';

// Kept in step with LANG_SWITCH_ARTICLES in src/App.tsx: these articles show the language button.
export const LANG_BUTTON_ARTICLES = [93, 109];

const ARROW = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-arrow-left"><path d="m12 19-7-7 7-7"></path><path d="M19 12H5"></path></svg>';
const GLOBE = '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-globe"><circle cx="12" cy="12" r="10"></circle><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"></path><path d="M2 12h20"></path></svg>';
const FLOWER = "-webkit-mask:url(/daily-flower.svg) center/contain no-repeat;mask:url(/daily-flower.svg) center/contain no-repeat";

export const CLASSES = {
  overlay: 'apollo-article fixed inset-0 z-[60] bg-[var(--c-bg)] overflow-y-auto overflow-x-hidden',
  wrap: 'apollo-article-wrap max-w-3xl mx-auto px-4 sm:px-6 md:px-8 py-8 sm:py-12 md:py-24 relative',
  bar: 'apollo-article-bar fixed top-4 left-4 right-4 sm:top-8 sm:left-8 sm:right-8 md:left-16 md:right-16 z-50 flex items-center justify-between',
  back: 'touch-manipulation flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[var(--c-accent)] hover:opacity-60 transition-opacity bg-[rgb(var(--c-bg-rgb)_/_0.8)] backdrop-blur-sm px-3 py-2 sm:px-4 rounded-full border border-[rgb(var(--c-accent-rgb)_/_0.14)]',
  lang: 'min-h-11 flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[var(--c-accent)] bg-[rgb(var(--c-bg-rgb)_/_0.8)] backdrop-blur-sm px-3 sm:px-4 rounded-full border border-[rgb(var(--c-accent-rgb)_/_0.14)] hover:opacity-60 transition-opacity',
  header: 'apollo-article-header mb-8 md:mb-12',
  hero: 'apollo-article-hero relative left-1/2 w-screen -translate-x-1/2 aspect-[4/3] sm:aspect-[16/8] lg:aspect-[21/8] overflow-hidden bg-[#E8DED5] mb-8 sm:mb-12 cursor-pointer',
  heroTitle: 'apollo-article-hero-title apollo-display',
  head: 'apollo-article-head mx-auto max-w-prose text-lg text-left',
  kicker: 'apollo-article-kicker mb-3 font-mono text-[10px] md:text-[11px] font-bold uppercase tracking-[0.24em] text-[var(--c-gold)]',
  h1: 'apollo-article-h1 font-display text-[28px] sm:text-4xl md:text-5xl text-[var(--c-accent)] leading-[1.15] md:leading-[1.08]',
  stand: 'apollo-article-stand mt-4 text-[17px] md:text-xl leading-[1.6] text-[rgb(var(--c-accent-rgb)_/_0.66)]',
  byline: 'apollo-article-byline mt-6 flex flex-col gap-1.5 border-y border-[rgb(var(--c-accent-rgb)_/_0.14)] py-3.5 font-mono text-[10px] md:text-[11px] uppercase tracking-[0.18em]',
  author: 'apollo-article-author leading-relaxed text-[rgb(var(--c-accent-rgb)_/_0.5)]',
  date: 'apollo-article-date flex flex-wrap items-center gap-x-3 gap-y-1 text-[rgb(var(--c-accent-rgb)_/_0.5)]',
  body: 'apollo-article-body prose prose-lg prose-stone mx-auto font-serif text-[rgb(var(--c-accent-rgb)_/_0.8)]',
  text: 'mb-6 sm:mb-8 leading-relaxed text-base sm:text-lg md:text-xl rich-text',
  question: 'rich-text font-serif font-semibold text-[var(--c-accent)] text-[17px] sm:text-[19px] leading-[1.5] mt-12 sm:mt-16 mb-5 sm:mb-6',
  part: 'rich-text font-normal text-[var(--c-accent)] text-xl sm:text-2xl mt-16 sm:mt-20 mb-2 pt-8 sm:pt-10 border-t border-[rgb(var(--c-accent-rgb)_/_0.14)]',
  quote: 'my-10 sm:my-14 font-serif text-[19px] leading-[1.45] text-[var(--c-accent)] sm:text-[24px] sm:leading-[1.4]',
  figure: 'my-6 sm:my-8 -mx-4 sm:mx-0',
};
const C = CLASSES;

export function readMinutes(blocks) {
  const words = (Array.isArray(blocks) ? blocks : [])
    .filter((b) => b && ['text', 'header', 'quote'].includes(b.type) && typeof b.content === 'string')
    .map((b) => b.content).join(' ').replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  return words ? Math.max(1, Math.round(words / 220)) : 0;
}

function bodyHtml(article, context) {
  const interview = /interview|intervista|entrevista|entretien/i.test(`${article.category || ''} ${article.subcategory || ''}`);
  const blocks = Array.isArray(article.content) ? article.content : [{ type: 'text', content: String(article.content || '') }];
  return blocks.map((block, index) => {
    if (!block) return '';
    // The app skips a first picture that repeats the cover.
    if (index === 0 && block.type === 'image' && String(block.content || '').trim() === String(article.imageUrl || '').trim()) return '';
    const html = typeof block.content === 'string' ? sanitizeHtml(block.content) : '';
    if (block.type === 'text' && html && !/<(p|ul|ol|h[234])>/.test(html)) return `<p class="${C.text}">${html}</p>`;
    if (block.type === 'header' && html) {
      if (interview) return block.level === 3 ? `<h3 class="${C.question}">${html}</h3>` : `<h2 class="${C.part}" style="font-family:var(--font-display)">${html}</h2>`;
      const tag = block.level === 3 ? 'h3' : 'h2';
      return `<${tag} class="rich-text font-normal text-[var(--c-accent)] mt-10 mb-4 ${tag === 'h3' ? 'text-xl sm:text-2xl' : 'text-[26px] leading-[1.2] sm:text-[34px]'}" style="font-family:var(--font-display)">${html}</${tag}>`;
    }
    if (block.type === 'quote' && html) return `<blockquote class="${C.quote}"><span class="rich-text">${html}</span></blockquote>`;
    // Pictures in the text come in the size a phone needs: the originals would hold back the scripts.
    return blocksToHtml([block], context).replace(/<figure>/g, `<figure class="${C.figure}">`)
      .replace(/<img src="(https:\/\/api\.eprisjournal\.com\/uploads\/([^"/?#]+)\.(?:jpe?g|png|webp))"/gi, (tag, src, stem) => (context.hasSizes && !context.hasSizes(stem) ? `${tag} class="w-full h-auto" referrerpolicy="no-referrer"` :
        `${tag} class="w-full h-auto" referrerpolicy="no-referrer" srcset="${[480, 960, 1600].map((w) => `https://api.eprisjournal.com/uploads/sizes/${stem}-${w}w.webp ${w}w`).join(', ')}" sizes="(min-width: 640px) 720px, 100vw"`));
  }).filter(Boolean).join('\n');
}

/** The layer with the article; `extra` is the plain links for search engines under the text. */
export function articleBoot(article, { slug, author, imageUrl = '', imageSizes = '', brand = 'EPRIS', origin, hasSizes, extra = '' }) {
  const title = escapeHtml(article.title || '');
  const minutes = readMinutes(article.content);
  const facts = [article.date && `<span>${escapeHtml(article.date)}</span>`, minutes && `<span>${minutes} min read</span>`,
    article.bylineRole && `<span class="text-[var(--c-gold)]">${escapeHtml(article.bylineRole)}</span>`]
    .filter(Boolean).join('<span aria-hidden="true">·</span>');
  const focus = /^[\w\s.%-]{1,40}$/.test(String(article.imageFocus || '')) ? ` style="object-position:${article.imageFocus}"` : '';
  return `<div id="boot-article" class="${C.overlay}" style="z-index:65" data-id="${escapeHtml(article.id)}" data-slug="${escapeHtml(slug)}"><div class="${C.wrap}">
<div class="${C.bar}"><a href="/" class="apollo-article-mark"><span aria-hidden="true" class="inline-block shrink-0 bg-current apollo-article-flower" style="${FLOWER}"></span>${escapeHtml(brand)}</a><button type="button" onclick="location.href='/'" class="${C.back}">${ARROW} Back</button>${
  LANG_BUTTON_ARTICLES.includes(Number(article.id)) ? `<div class="relative"><button type="button" aria-label="Select language" class="${C.lang}">${GLOBE}EN</button></div>` : ''}</div>
<article class="apollo-article-grid mt-12"><header class="${C.header}">${imageUrl ? `<div class="${C.hero}"><img src="${escapeHtml(imageUrl)}"${imageSizes ? ` srcset="${imageSizes}" sizes="100vw"` : ''} alt="${title}" class="w-full h-full object-cover"${focus} referrerpolicy="no-referrer" fetchpriority="high" decoding="async"><span class="${C.heroTitle}" aria-hidden="true">${title}</span></div>` : ''}
<div class="${C.head}">${article.category ? `<p class="${C.kicker}">${escapeHtml(article.category)}</p>` : ''}
<h1 class="${C.h1}">${title}</h1>
${article.excerpt ? `<p class="${C.stand}">${escapeHtml(plainText(article.excerpt))}</p>` : ''}
<div class="${C.byline}">${author ? `<p class="${C.author}">${escapeHtml(author.replace(/\s+&\s+/g, ' and '))}</p>` : ''}<p class="${C.date}">${facts}</p></div></div></header>
${article.category ? `<p class="apollo-article-rubric" aria-hidden="true">${escapeHtml(article.category)}</p>` : ''}
<div class="${C.body}">${bodyHtml(article, { origin, hasSizes, title: article.title || '' })}
${extra}</div></article></div></div>
<noscript><style>.apollo-article-hero-title,.apollo-article-rubric{display:none}</style></noscript>
<script>if(/[?&](lang|preview)=/.test(location.search))document.getElementById('boot-article').remove()</script>`;
}
