/* The new look (/new/…) for the separate static pages: the legal pages and the special issues.
   Each one is copied from the release to dist/new/<page>/ with the look switched on: html.look-apollo,
   /new-pages.css after the page's own styles, the new header with the EPRIS flower, the black footer,
   and its links to pages of the journal kept inside /new. The page itself is not touched, so the
   regular address shows exactly what it showed before. */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
import { join } from 'path';

export const LEGAL_PAGES = ['privacy', 'terms', 'cookies', 'copyright', 'editorial-policy', 'accessibility', 'legal-notice',
  'passport-terms', 'submissions', 'support'];
export const ISSUE_PAGES = ['wood', 'wood-ua', 'montani', 'delatour', 'zatvarnytska', 'zatvarnytska-it', 'zatvarnytska-ua',
  'arushanian', 'britain', 'cur8', 'france', 'heywinkel', 'ordonez', 'romero', 'spartana'];
// Kept in step with APP_PAGE and STATIC_NEW in src/lib/look.ts.
const APP_ROUTES = 'articles|article|reviews|review|topic|search|about|manifest|issue|studio|radio|podcasts|passport';
const NEW_TARGET = new RegExp(`^/(?:$|(?:${APP_ROUTES}|${[...LEGAL_PAGES, ...ISSUE_PAGES].join('|')})(?:[/?#]|$))`);

const LEGAL_LINKS = [['privacy', 'Privacy'], ['terms', 'Terms'], ['cookies', 'Cookies'], ['copyright', 'Copyright'],
  ['editorial-policy', 'Editorial policy'], ['accessibility', 'Accessibility'], ['legal-notice', 'Legal notice']];
const SECTIONS = [['articles', 'Articles'], ['reviews', 'Reviews'], ['issue', 'Issue'], ['about', 'About']];

const header = (slug) => `<header class="np-bar">
<a class="np-logo" href="/new/" aria-label="EPRIS Journal – home"><span class="np-flower" aria-hidden="true"></span>EPRIS</a>
<nav class="np-nav" aria-label="Sections">${SECTIONS.map(([r, l]) => `<a href="/new/${r}/">${l}</a>`).join('')}<a href="/museum/">Museum</a></nav>
</header>`;

const footer = (slug) => `<footer class="np-foot">
<div class="np-foot-top">
<p class="np-foot-mark"><span class="np-flower" aria-hidden="true"></span>EPRIS</p>
<div class="np-foot-right">
<nav aria-label="Footer"><ul class="np-foot-links">${SECTIONS.map(([r, l]) => `<li><a href="/new/${r}/">${l}</a></li>`).join('')}<li><a href="/museum/">Museum</a></li><li><a href="https://daily.eprisjournal.com/new/">Daily</a></li><li><a href="https://publishing.eprisjournal.com/">Publishing</a></li><li><a href="https://studio.eprisjournal.com/">Studio</a></li></ul></nav>
<ul class="np-foot-contact"><li><a href="mailto:eprisjournal@outlook.com">eprisjournal@outlook.com</a></li><li><a href="https://www.patreon.com/epris" target="_blank" rel="noopener noreferrer">Patreon</a></li><li><a class="np-foot-badge" href="https://apps.apple.com/us/app/epris-journal/id6815797964" target="_blank" rel="noopener noreferrer" aria-label="Download EPRIS Journal on the App Store"><img src="/app/app-store-badge-white.svg" alt="Download on the App Store" width="120" height="40" loading="lazy"></a></li></ul>
</div>
</div>
<div class="np-foot-base">
<p>© 2026 EPRIS Journal</p>
<nav aria-label="Legal"><ul>${LEGAL_LINKS.map(([s, l]) => `<li><a href="/new/${s}/"${s === slug ? ' aria-current="page"' : ''}>${l}</a></li>`).join('')}</ul></nav>
<p><a href="/${slug}/">Classic look</a></p>
</div>
</footer>`;

/** One page in the new look. Exported for the test. */
export function toNewLook(html, slug, kind) {
  let out = html;
  out = out.replace(/<html\b([^>]*)>/i, (m, attrs) => (/\bclass="/.test(attrs)
    ? `<html${attrs.replace(/\bclass="/, 'class="look-apollo ')}>`
    : `<html${attrs} class="look-apollo">`));
  // Links into the journal stay in the new look; files, the admin and other sites do not change.
  out = out.replace(/\bhref="(?:https:\/\/(?:www\.)?eprisjournal\.com)?(\/[^"]*)"/g, (m, path) => (
    NEW_TARGET.test(path) && !/^\/new(?:\/|$)/.test(path) ? `href="/new${path}"` : m));
  out = out.replace(/(property="og:url" content="https:\/\/eprisjournal\.com)\//, '$1/new/');
  // The reader counter (the script that posts to /rd/) reports the page under its regular address, as the app does.
  out = out.replace(/<script\b[^>]*>(?:(?!<\/script>)[\s\S])*?api\.eprisjournal\.com\/rd\/[\s\S]*?<\/script>/,
    (counter) => counter.split('location.pathname').join('location.pathname.replace(/^\\/new(?=\\/|$)/,"")'));
  // With <base>, a bare '#it' would resolve to the regular address: the language switch keeps the /new one.
  out = out.replace(/(history\.replaceState\(null,\s*'',[^;)]*?\?)'#/g, "$1location.pathname+'#");
  // Relative pictures, PDFs and the flip-book pages of an issue stay where they are (added after the links above).
  if (kind === 'issue') out = out.replace(/<head>/i, `<head>\n<base href="/${slug}/">`);
  // After the page's own styles; minified issue pages have no </head>, so it goes just before <body>.
  out = out.replace(/(<\/head>\s*)?<body/i, (m) => `<link rel="stylesheet" href="/new-pages.css?v=2">\n${m}`);
  out = out.replace(/<body([^>]*)>/i, (m, attrs) => `<body${attrs} data-np="${kind}">\n${header(slug)}`);
  out = out.replace(/<\/body>(?![\s\S]*<\/body>)/i, `${footer(slug)}\n</body>`);
  return out;
}

/** Writes dist/new/<page>/index.html for every static page found in the release; returns the paths written. */
export function writeNewLookStatics(distDir) {
  const written = [];
  for (const [kind, list] of [['legal', LEGAL_PAGES], ['issue', ISSUE_PAGES]]) {
    for (const slug of list) {
      const source = join(distDir, slug, 'index.html');
      if (!existsSync(source)) continue;
      const target = join(distDir, 'new', slug, 'index.html');
      mkdirSync(join(distDir, 'new', slug), { recursive: true });
      writeFileSync(target, toNewLook(readFileSync(source, 'utf-8'), slug, kind));
      written.push(target);
    }
  }
  return written;
}
