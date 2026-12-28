/* The article that scripts/article-boot.mjs puts into the page over #root, so a reader has the text before the app has
   loaded. It stays until the app's own article is ready under it, then goes, on the same paragraph. */

export function bootArticle(): HTMLElement | null {
  return typeof document === 'undefined' ? null : document.getElementById('boot-article');
}

/** Is this address still the one of the prerendered article? */
export function bootStillHere(boot: HTMLElement): boolean {
  const last = decodeURIComponent(window.location.pathname.replace(/\/+$/, '').split('/').pop() || '');
  return last === boot.dataset.slug || last === boot.dataset.id;
}

const LINES = 'p, h2, h3, blockquote';
const lineKey = (el: Element) => (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60);

/** The app's scroller moves to the line the reader is at in the prerendered text. */
function carryPlace(boot: HTMLElement, target: HTMLElement) {
  if (boot.scrollTop < 8) return;
  const line = [...boot.querySelectorAll(LINES)].find((el) => el.getBoundingClientRect().bottom > 80 && lineKey(el).length > 12);
  const twin = line && [...target.querySelectorAll(LINES)].find((el) => lineKey(el) === lineKey(line));
  target.scrollTop = line && twin
    ? target.scrollTop + twin.getBoundingClientRect().top - line.getBoundingClientRect().top
    : boot.scrollTop;
}

let leaving = false;

/** Takes the prerendered article away. A finger on the screen or a page still gliding is waited out (4 s at most):
    removing the layer under the finger would stop the scroll. */
export function dropBootArticle(target?: HTMLElement | null) {
  const boot = bootArticle();
  if (!boot) return;
  if (!target) { boot.remove(); return; }
  if (leaving) return;
  leaving = true;
  const latest = Date.now() + 4000;
  let quietFrom = 0;
  let touching = false;
  const busy = () => { quietFrom = Date.now() + 180; };
  const down = () => { touching = true; };
  const up = () => { touching = false; busy(); };
  boot.addEventListener('scroll', busy, { passive: true });
  boot.addEventListener('touchstart', down, { passive: true });
  boot.addEventListener('touchend', up, { passive: true });
  boot.addEventListener('touchcancel', up, { passive: true });
  const tick = () => {
    if (!boot.isConnected) return;
    if (Date.now() < latest && (touching || Date.now() < quietFrom)) { window.setTimeout(tick, 60); return; }
    if (target.isConnected) carryPlace(boot, target);
    boot.remove();
  };
  // Long enough to notice a page that is gliding now.
  window.setTimeout(tick, 80);
}
