/* The separate static pages in both looks: the legal pages and the special issues.
   The files in public/ are the previous look. At release each one gets the magazine look at its own address:
   html.look-apollo, /new-pages.css after the page's own styles, the header with the EPRIS flower and the black
   footer; the previous look moves to /old/<page>/ and /new/<page>/ leads to /<page>/. Daily serves the same files.
   Links to pages of the journal stay inside the look they are clicked in. */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';

export const LEGAL_PAGES = ['privacy', 'terms', 'cookies', 'copyright', 'editorial-policy', 'accessibility', 'legal-notice',
  'passport-terms', 'submissions', 'support'];
export const ISSUE_PAGES = ['wood', 'wood-ua', 'montani', 'delatour', 'zatvarnytska', 'zatvarnytska-it', 'zatvarnytska-ua',
  'arushanian', 'britain', 'cur8', 'france', 'heywinkel', 'ordonez', 'romero', 'spartana'];
// Kept in step with APP_PAGE and STATIC_BOTH in src/lib/look.ts.
const APP_ROUTES = 'articles|article|reviews|review|topic|search|about|manifest|issue|studio|radio|podcasts|passport';
const JOURNAL_PAGE = new RegExp(`^/(?:$|(?:${APP_ROUTES}|${[...LEGAL_PAGES, ...ISSUE_PAGES].join('|')})(?:[/?#]|$))`);

const LEGAL_LINKS = [['privacy', 'Privacy'], ['terms', 'Terms'], ['cookies', 'Cookies'], ['copyright', 'Copyright'],
  ['editorial-policy', 'Editorial policy'], ['accessibility', 'Accessibility'], ['legal-notice', 'Legal notice']];
const SECTIONS = [['articles', 'Articles'], ['reviews', 'Reviews'], ['issue', 'Issue'], ['about', 'About']];

const HEADER = `<header class="np-bar">
<a class="np-logo" href="/" aria-label="EPRIS Journal – home"><span class="np-flower" aria-hidden="true"></span>EPRIS</a>
<nav class="np-nav" aria-label="Sections">${SECTIONS.map(([r, l]) => `<a href="/${r}/">${l}</a>`).join('')}<a href="/museum/">Museum</a></nav>
</header>`;

const footer = (slug) => `<footer class="np-foot">
<div class="np-foot-top">
<p class="np-foot-mark"><span class="np-flower" aria-hidden="true"></span>EPRIS</p>
<div class="np-foot-right">
<nav aria-label="Footer"><ul class="np-foot-links">${SECTIONS.map(([r, l]) => `<li><a href="/${r}/">${l}</a></li>`).join('')}<li><a href="/museum/">Museum</a></li><li><a href="https://daily.eprisjournal.com/">Daily</a></li><li><a href="https://publishing.eprisjournal.com/">Publishing</a></li><li><a href="https://studio.eprisjournal.com/">Studio</a></li></ul></nav>
<ul class="np-foot-contact"><li><a href="mailto:eprisjournal@outlook.com">eprisjournal@outlook.com</a></li><li><a href="https://www.patreon.com/epris" target="_blank" rel="noopener noreferrer">Patreon</a></li><li><a class="np-foot-badge" href="https://apps.apple.com/us/app/epris-journal/id6815797964" target="_blank" rel="noopener noreferrer" aria-label="Download EPRIS Journal on the App Store"><img src="/app/app-store-badge-white.svg" alt="Download on the App Store" width="120" height="40" loading="lazy"></a></li></ul>
</div>
</div>
<div class="np-foot-base">
<p>© 2026 EPRIS Journal</p>
<nav aria-label="Legal"><ul>${LEGAL_LINKS.map(([s, l]) => `<li><a href="/${s}/"${s === slug ? ' aria-current="page"' : ''}>${l}</a></li>`).join('')}</ul></nav>
<p><a href="/old/${slug}/">Classic look</a></p>
</div>
</footer>`;

/** One page in the previous look, for its place under /old/. */
export function toPreviousLook(html, slug, kind) {
  // Links into the journal stay under /old; files, the admin, other sites and <link rel=canonical> do not change.
  let out = html.replace(/(<a\b[^>]*?\bhref=")(?:https:\/\/(?:www\.)?eprisjournal\.com)?(\/[^"]*)"/g, (m, start, path) => (
    JOURNAL_PAGE.test(path) ? `${start}/old${path}"` : m));
  out = out.replace(/(property="og:url" content="https:\/\/eprisjournal\.com)\//, '$1/old/');
  // The reader counter (the script that posts to /rd/) reports the page under its regular address, as the app does.
  out = out.replace(/<script\b[^>]*>(?:(?!<\/script>)[\s\S])*?api\.eprisjournal\.com\/rd\/[\s\S]*?<\/script>/,
    (counter) => counter.split('location.pathname').join('location.pathname.replace(/^\\/old(?=\\/|$)/,"")'));
  // With <base>, a bare '#it' would resolve to the regular address: the language switch keeps its own one.
  out = out.replace(/(history\.replaceState\(null,\s*'',[^;)]*?\?)'#/g, "$1location.pathname+'#");
  // Search engines keep the regular address: the issues carry no canonical of their own.
  if (!/rel="canonical"/.test(out)) out = out.replace(/<head>/i, `<head>\n<link rel="canonical" href="https://eprisjournal.com/${slug}/">`);
  // Relative pictures, PDFs and the flip-book pages of an issue stay where they are (added after the links above).
  if (kind === 'issue') out = out.replace(/<head>/i, `<head>\n<base href="/${slug}/">`);
  return out;
}

/** One page in the magazine look. */
export function toNewLook(html, slug, kind) {
  let out = html;
  out = out.replace(/<html\b([^>]*)>/i, (m, attrs) => (/\bclass="/.test(attrs)
    ? `<html${attrs.replace(/\bclass="/, 'class="look-apollo ')}>`
    : `<html${attrs} class="look-apollo">`));
  // After the page's own styles; minified issue pages have no </head>, so it goes just before <body>.
  out = out.replace(/(<\/head>\s*)?<body/i, (m) => `<link rel="stylesheet" href="/new-pages.css?v=4">\n${m}`);
  out = out.replace(/<body([^>]*)>/i, (m, attrs) => `<body${attrs} data-np="${kind}">\n${HEADER}`);
  out = out.replace(/<\/body>(?![\s\S]*<\/body>)/i, `${footer(slug)}\n</body>`);
  return out;
}

/** /new/<page>/ was sent around before the magazine look became the main one. */
const movedPage = (slug) => `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>EPRIS Journal</title><link rel="canonical" href="https://eprisjournal.com/${slug}/">
<script>location.replace('/${slug}/'+location.search+location.hash);</script>
<noscript><meta http-equiv="refresh" content="0; url=/${slug}/"></noscript></head><body></body></html>
`;

/** Writes every static page of the release in both looks; returns the paths written. */
export function writeStaticLooks(distDir) {
  const written = [];
  const write = (html, ...parts) => {
    const target = join(distDir, ...parts, 'index.html');
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, html);
    written.push(target);
  };
  for (const [kind, list] of [['legal', LEGAL_PAGES], ['issue', ISSUE_PAGES]]) {
    for (const slug of list) {
      const source = join(distDir, slug, 'index.html');
      if (!existsSync(source)) continue;
      const page = readFileSync(source, 'utf-8');
      /* The refresh on the server runs the generator over the live release every 15 minutes: the page is in the new
         look already and its source is not there. Both copies were written at the release and do not change until the
         next one, so they are kept and reported as fresh. Throwing here stopped every refresh on 27-28.12.2026. */
      if (/class="look-apollo/.test(page)) {
        for (const parts of [['old', slug], ['new', slug], [slug]]) {
          const target = join(distDir, ...parts, 'index.html');
          if (!existsSync(target)) throw new Error(`${parts.join('/')}: missing next to a page in the magazine look, build dist again`);
          written.push(target);
        }
        continue;
      }
      write(toPreviousLook(page, slug, kind), 'old', slug);
      write(movedPage(slug), 'new', slug);
      write(toNewLook(page, slug, kind), slug);
    }
  }
  return written;
}
