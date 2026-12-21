/* The new look lives at its own addresses: /new/, /new/about, /new/article/…
   The address alone decides – no storage – so a link sent to someone opens exactly
   what the sender saw, and an address without /new is always the regular site.
   The inline script in index.html sets html.look-apollo and keeps /new in front of
   every address the app writes to history. */
const PREFIX = /^\/new(?=\/|$)/;

export function isNewLook(): boolean {
  return typeof document !== 'undefined' && document.documentElement.classList.contains('look-apollo');
}

/** The current address as the app's routes know it, without /new. */
export function sitePath(): string {
  return window.location.pathname.replace(PREFIX, '') || '/';
}

/** An address of the app in the look the reader is in. */
export function lookPath(path: string): string {
  return isNewLook() && path.startsWith('/') && !PREFIX.test(path) ? `/new${path}` : path;
}

/* Pages the app itself draws, and the static pages that have a /new copy (scripts/new-look-statics.mjs builds them:
   legal pages and special issues). Other static pages (/admin/, /museum/, /classic/…) keep their own address. */
const APP_PAGE = /^\/(?:$|(?:articles|article|reviews|review|topic|search|about|manifest|issue|studio|radio|podcasts|passport)(?:\/|$))/;
const STATIC_NEW = /^\/(?:privacy|terms|cookies|copyright|editorial-policy|accessibility|legal-notice|passport-terms|submissions|support|wood|wood-ua|montani|delatour|zatvarnytska|zatvarnytska-it|zatvarnytska-ua|arushanian|britain|cur8|france|heywinkel|ordonez|romero|spartana)(?:\/|$)/;
const OWN_HOSTS = new Set(['eprisjournal.com', 'www.eprisjournal.com', 'daily.eprisjournal.com']);

/** Links written as /article/… in the page or in a text: in the new look they get /new just before they are used,
    so opening in a new tab and copying the link keep the look too. */
export function keepLookOnLinks(): void {
  if (!isNewLook()) return;
  const fix = (event: Event) => {
    const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null;
    if (!link || (link.host !== window.location.host && !OWN_HOSTS.has(link.hostname))) return;
    if (!/^https?:$/.test(link.protocol) || !(APP_PAGE.test(link.pathname) || STATIC_NEW.test(link.pathname))) return;
    link.pathname = `/new${link.pathname}`;
  };
  for (const type of ['pointerover', 'pointerdown', 'focusin', 'contextmenu', 'click']) document.addEventListener(type, fix, true);
}
