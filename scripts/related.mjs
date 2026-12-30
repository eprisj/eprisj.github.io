/* Which pieces stand next to one another: under «Read next», in the other edition's block and under a review.
   Shared subjects decide: a tag few pieces carry (an architect, a museum, a city) says more than «design», and names
   met in the titles and standfirsts of both say something too. The same section comes after that, then the newest. */
const slug = (value) => String(value || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const tagsOf = (entry) => new Set((Array.isArray(entry.tags) ? entry.tags : []).map(slug).filter(Boolean));

/* Words of the title, the standfirst and the tags. Ordinary ones say nothing; a name written with a capital inside a
   sentence, or a word standing in few pieces («snow», «screens»), does. */
const ORDINARY = new Set(('with from that this what when where which while their there they them then than into over under after before about between inside '
  + 'outside without within through against every other another first last year years more most many some such only also just like been being were have '
  + 'will would could should does done made make makes making take takes taken still even ever never here very much each both your ours ourselves himself '
  + 'herself itself interview article review epris journal daily museum gallery exhibition architecture design contemporary modern studio house world '
  + 'work works piece pieces artist artists architect architects designer designers painter painting paintings centre center four five three nine twelve twenty '
  + 'look looks looking looked come comes coming goes going kept keep thing things nothing because until whose back down same does isn didn doesn around once').split(/\s+/));
const read = (values) => values.filter(Boolean).join(' . ').replace(/<[^>]+>/g, ' ');
const clean = (words) => new Set((words || []).map((w) => slug(w.replace(/[’']s$/, ''))).filter((w) => w.length > 3 && !ORDINARY.has(w)));
const namesOf = (entry) => clean(read([entry.title, entry.excerpt, entry.verdict, entry.subject]).match(/\p{Lu}[\p{L}’'-]{3,}/gu));
const wordsOf = (entry) => clean(read([entry.title, entry.excerpt, entry.verdict, entry.subject, ...(Array.isArray(entry.tags) ? entry.tags : [])])
  .match(/\p{L}[\p{L}’']{3,}/gu));
const stampOf = (entry) => { const t = Date.parse(entry.publishedAt || entry.publishAt || entry.date || ''); return Number.isFinite(t) ? t : 0; };

const cache = new WeakMap();
function known(pool) {
  if (cache.has(pool)) return cache.get(pool);
  const rows = pool.map((entry) => ({ entry, tags: tagsOf(entry), names: namesOf(entry), words: wordsOf(entry), stamp: stampOf(entry) }));
  const count = new Map();
  for (const row of rows) for (const word of new Set([...row.tags, ...row.names, ...row.words])) count.set(word, (count.get(word) || 0) + 1);
  const value = { rows, weight: (word) => Math.log((rows.length + 1) / (count.get(word) || 1)) };
  cache.set(pool, value);
  return value;
}

/** The `limit` pieces of `pool` closest to `current`, nearest first; `current` itself is left out. */
export function nearest(current, pool, limit = 6) {
  const { rows, weight } = known(pool);
  const tags = tagsOf(current);
  const names = namesOf(current);
  const words = wordsOf(current);
  const own = new Set([...tags, ...names]);
  const newest = Math.max(1, ...rows.map((r) => r.stamp));
  return rows.filter((row) => row.entry !== current && !(row.entry.id === current.id && row.entry.edition === current.edition && row.entry.title === current.title))
    .map((row) => {
      let score = 0;
      for (const word of row.tags) if (own.has(word)) score += weight(word) * (tags.has(word) ? 1 : 0.6);
      for (const word of row.names) if (own.has(word) && !row.tags.has(word)) score += weight(word) * 0.5;
      for (const word of row.words) if (words.has(word) && !row.tags.has(word) && !row.names.has(word)) score += Math.max(0, weight(word) - 1.5) * 0.3;
      if (current.category && row.entry.category === current.category) score += 0.8;
      return { entry: row.entry, score: score + 0.3 * (row.stamp / newest) };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((row) => row.entry);
}
