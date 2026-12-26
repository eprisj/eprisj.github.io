/* Two looks, and the address alone decides which one opens – no storage – so a link sent to someone opens
   exactly what the sender saw.
     eprisjournal.com        the magazine look; the previous look is kept under /old/…
     daily.eprisjournal.com  the previous look; the magazine look is under /new/…
   The inline script in index.html sets html.look-apollo and keeps the prefix in front of every address the
   app writes to history. /new/… on the journal is an address from before 27.12.2026: the script drops /new. */
const IS_DAILY = typeof window !== 'undefined' && /^daily\./.test(window.location.hostname);
const PREFIX = IS_DAILY ? /^\/new(?=\/|$)/ : /^\/old(?=\/|$)/;

export function isNewLook(): boolean {
  return typeof document !== 'undefined' && document.documentElement.classList.contains('look-apollo');
}

/** The current address as the app's routes know it, without /old or /new. */
export function sitePath(): string {
  return window.location.pathname.replace(PREFIX, '') || '/';
}

/** What stands in front of an address of the journal or of Daily to open it in the look the reader is in. */
function prefixFor(toDaily: boolean): string {
  if (toDaily) return isNewLook() ? '/new' : '';
  return !IS_DAILY && PREFIX.test(window.location.pathname) ? '/old' : '';
}

/** An address of the app in the look the reader is in. */
export function lookPath(path: string, toDaily = IS_DAILY): string {
  return path.startsWith('/') && !/^\/(?:new|old)(?=\/|$)/.test(path) ? `${prefixFor(toDaily)}${path}` : path;
}

/* Pages the app itself draws, and the static pages made in both looks (scripts/new-look-statics.mjs builds them:
   legal pages and special issues). Other static pages (/admin/, /museum/, /classic/…) keep their own address. */
const APP_PAGE = /^\/(?:$|(?:articles|article|reviews|review|topic|search|about|manifest|issue|studio|radio|podcasts|passport)(?:\/|$))/;
const STATIC_BOTH = /^\/(?:privacy|terms|cookies|copyright|editorial-policy|accessibility|legal-notice|passport-terms|submissions|support|wood|wood-ua|montani|delatour|zatvarnytska|zatvarnytska-it|zatvarnytska-ua|arushanian|britain|cur8|france|heywinkel|ordonez|romero|spartana)(?:\/|$)/;
const OWN_HOSTS = new Set(['eprisjournal.com', 'www.eprisjournal.com', 'daily.eprisjournal.com']);

/** Links written as /article/… in the page or in a text get their prefix just before they are used,
    so opening in a new tab and copying the link keep the look too. */
export function keepLookOnLinks(): void {
  const fix = (event: Event) => {
    const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null;
    if (!link || (link.host !== window.location.host && !OWN_HOSTS.has(link.hostname))) return;
    if (!/^https?:$/.test(link.protocol) || !(APP_PAGE.test(link.pathname) || STATIC_BOTH.test(link.pathname))) return;
    const prefix = prefixFor(link.host === window.location.host ? IS_DAILY : link.hostname.startsWith('daily.'));
    if (prefix) link.pathname = `${prefix}${link.pathname}`;
  };
  for (const type of ['pointerover', 'pointerdown', 'focusin', 'contextmenu', 'click']) document.addEventListener(type, fix, true);
}
