/** The quiet version of the new look: the journal's /new pages only. Daily keeps the look it had.
    The class is set by the inline script in index.html before the first frame. */
export function isQuiet(): boolean {
  return typeof document !== 'undefined' && document.documentElement.classList.contains('look-quiet');
}
