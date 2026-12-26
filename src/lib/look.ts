/* Two looks, and the address alone decides which one opens – no storage – so a link sent to someone opens
   exactly what the sender saw. On eprisjournal.com and daily.eprisjournal.com alike the main addresses are the
   magazine look, and the previous look is kept under /old/…
   The inline script in index.html sets html.look-apollo and keeps /old in front of every address the app writes
   to history. /new/… is an address from before 27.12.2026: the script drops /new. */
const OLD = /^\/old(?=\/|$)/;

export function isNewLook(): boolean {
  return typeof document !== 'undefined' && document.documentElement.classList.contains('look-apollo');
}

/** The current address as the app's routes know it, without /old. */
export function sitePath(): string {
  return window.location.pathname.replace(OLD, '') || '/';
}

/** An address of the journal or of Daily in the look the reader is in. */
export function lookPath(path: string): string {
  return OLD.test(window.location.pathname) && path.startsWith('/') && !OLD.test(path) ? `/old${path}` : path;
}

/* Pages the app itself draws, and the static pages made in both looks (scripts/new-look-statics.mjs builds them:
   legal pages and special issues). Other static pages (/admin/, /museum/, /classic/…) keep their own address. */
const APP_PAGE = /^\/(?:$|(?:articles|article|reviews|review|topic|search|about|manifest|issue|studio|radio|podcasts|passport)(?:\/|$))/;
const STATIC_BOTH = /^\/(?:privacy|terms|cookies|copyright|editorial-policy|accessibility|legal-notice|passport-terms|submissions|support|wood|wood-ua|montani|delatour|zatvarnytska|zatvarnytska-it|zatvarnytska-ua|arushanian|britain|cur8|france|heywinkel|ordonez|romero|spartana)(?:\/|$)/;
const OWN_HOSTS = new Set(['eprisjournal.com', 'www.eprisjournal.com', 'daily.eprisjournal.com']);

/** In the previous look, links written as /article/… in the page or in a text get /old just before they are used,
    so opening in a new tab and copying the link keep the look too. */
export function keepLookOnLinks(): void {
  if (!OLD.test(window.location.pathname)) return;
  const fix = (event: Event) => {
    const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null;
    if (!link || (link.host !== window.location.host && !OWN_HOSTS.has(link.hostname))) return;
    if (!/^https?:$/.test(link.protocol) || !(APP_PAGE.test(link.pathname) || STATIC_BOTH.test(link.pathname))) return;
    link.pathname = `/old${link.pathname}`;
  };
  for (const type of ['pointerover', 'pointerdown', 'focusin', 'contextmenu', 'click']) document.addEventListener(type, fix, true);
}
