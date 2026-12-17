/* Topic pages: /topic/<slug>/ lists every journal article carrying one tag.
   A reader who searches "Zaha Hadid architecture" used to land on one article at best; a topic page gives
   search engines one address per subject that gathers all of them, and gives every article links to its
   neighbours. Only tags shared by TOPIC_MIN_ARTICLES pieces or more get a page: a page with one or two
   links is thin, and Google treats a site full of those as low quality.

   Kept in step by hand with the same block in scripts/generate-og-pages.mjs, which prerenders the pages
   for crawlers. Change one, change the other. */

export const TOPIC_MIN_ARTICLES = 3;
/* Tags that describe the form of a piece, not what it is about: no page. */
const TOPIC_SKIP = new Set(['story', 'editorial', 'essay']);

export interface Topic<A> {
  slug: string;
  name: string;
  articles: A[];
}

export function topicSlug(tag: string): string {
  return String(tag || '')
    .normalize('NFKD').replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/* Editors write the same tag as "zaha hadid" and "Zaha Hadid": the spelling with the most capitals wins
   (that is the one someone took care over), then the most used one. */
function topicName(spellings: Map<string, number>): string {
  const capitals = (s: string) => (s.match(/[A-Z]/g) || []).length;
  const best = [...spellings.entries()]
    .sort((a, b) => capitals(b[0]) - capitals(a[0]) || b[1] - a[1])[0][0];
  return capitals(best) ? best : best.charAt(0).toUpperCase() + best.slice(1);
}

const stamp = (a: { publishedAt?: string; date?: string }) => {
  const t = Date.parse(a.publishedAt || a.date || '');
  return Number.isFinite(t) ? t : 0;
};

export function buildTopics<A extends { tags?: string[]; publishedAt?: string; date?: string }>(articles: A[]): Map<string, Topic<A>> {
  const groups = new Map<string, { spellings: Map<string, number>; articles: A[] }>();
  for (const article of articles) {
    const seen = new Set<string>();
    for (const raw of Array.isArray(article.tags) ? article.tags : []) {
      const tag = String(raw || '').trim();
      const slug = topicSlug(tag);
      if (!slug || seen.has(slug) || TOPIC_SKIP.has(slug)) continue;
      seen.add(slug);
      const group = groups.get(slug) || { spellings: new Map<string, number>(), articles: [] };
      group.spellings.set(tag, (group.spellings.get(tag) || 0) + 1);
      group.articles.push(article);
      groups.set(slug, group);
    }
  }
  const topics = new Map<string, Topic<A>>();
  for (const [slug, group] of groups) {
    if (group.articles.length < TOPIC_MIN_ARTICLES) continue;
    topics.set(slug, { slug, name: topicDisplayName(slug, topicName(group.spellings)), articles: [...group.articles].sort((a, b) => stamp(b) - stamp(a)) });
  }
  return topics;
}

/* Page titles and descriptions: the prerendered page and the app must say the same thing. */
/* Topics whose plain name makes an odd title get their own ("Interview: Articles & Interviews"). */
const TOPIC_NAMES: Record<string, string> = { interview: 'Interviews' };
const TOPIC_TITLES: Record<string, string> = { interview: 'Interviews with Artists, Architects and Designers' };
export const topicDisplayName = (slug: string, name: string) => TOPIC_NAMES[slug] || name;
export const topicTitle = (name: string, slug = '') => TOPIC_TITLES[slug] || `${name}: Articles & Interviews`;
export const topicDescription = (name: string, count: number) =>
  `${count} stories about ${name} from EPRIS Journal: features, interviews and reviews on contemporary art, architecture and design.`;
export const TOPICS_INDEX_TITLE = 'Topics';
export const TOPICS_INDEX_DESCRIPTION = 'Every subject EPRIS Journal keeps returning to, from architecture and sculpture to single architects, artists and cities, with all the articles on each.';

/* Biggest topics first: that is also the order of the /topic/ index. */
export function topicsBySize<A>(topics: Map<string, Topic<A>>): Topic<A>[] {
  return [...topics.values()].sort((a, b) => b.articles.length - a.articles.length || a.name.localeCompare(b.name));
}
