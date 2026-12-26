/* The quiet new look of the journal (/new): a large picture, a headline, white space.
   No rules, no black blocks, no rubrics or dates on cards. Styles: src/quiet.css. */
import { useMemo, useState } from 'react';
import type { MouseEvent } from 'react';

export type QuietItem = { key: string; href: string; title: string; image: string; srcSet?: string; focus?: string; page?: number; onOpen?: () => void };

export const plainClick = (run?: () => void) => (event: MouseEvent) => {
  if (!run || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
  event.preventDefault();
  run();
};

export function QuietPicture({ item, sizes, eager = false }: { item: QuietItem; sizes: string; eager?: boolean }) {
  return (
    <span className="q-pic">
      <img src={item.image} srcSet={item.srcSet} sizes={sizes} alt="" loading={eager ? 'eager' : 'lazy'} {...(eager ? { fetchpriority: 'high' } : {})}
        decoding="async" referrerPolicy="no-referrer" style={item.focus ? { objectPosition: item.focus } : undefined} />
    </span>
  );
}

export function QuietTiles({ items, scroll = false, level = 3, label }: { items: QuietItem[]; scroll?: boolean; level?: 2 | 3; label?: string }) {
  if (!items.length) return null;
  const Head = level === 2 ? 'h2' : 'h3';
  return (
    <ul className={scroll ? 'q-row' : 'q-grid'} aria-label={label}>
      {items.map((item) => (
        <li key={item.key}>
          <a href={item.href} onClick={plainClick(item.onOpen)}>
            <QuietPicture item={item} sizes={scroll ? '(min-width: 1024px) 380px, 236px' : '(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 92vw'} />
            <Head>{item.title}</Head>
            {item.page ? <span className="q-page"><span className="sr-only">Page </span>{item.page}</span> : null}
          </a>
        </li>
      ))}
    </ul>
  );
}

export const ISSUE = {
  href: 'https://eprisjournal.com/winter/',
  pdf: 'https://eprisjournal.com/winter/epris-winter-2026-inside.pdf',
  title: 'Inside',
  season: 'Winter 2026',
};

/* The current issue: its cover photograph from edge to edge (Antony Gormley, Inside Australia, Lake Ballard). */
export function QuietCover({ level = 2 }: { level?: 1 | 2 }) {
  const Head = level === 1 ? 'h1' : 'h2';
  return (
    <section className="q-cover">
      <a href={ISSUE.href}>
        <img src="/issue-cover/winter-2026-2400.webp" srcSet="/issue-cover/winter-2026-1200.webp 1200w, /issue-cover/winter-2026-2400.webp 2400w"
          sizes="(min-width: 1024px) 100vw, 220vw" alt="A thin black iron figure and its shadow on a white salt lake under a blue sky" width={2400} height={1596}
          loading={level === 1 ? 'eager' : 'lazy'} decoding="async" />
        <span className="q-cover-text">
          <span><Head>{ISSUE.title}</Head><span className="q-season">{ISSUE.season}</span></span>
          <span className="q-go">Leaf through
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16M14 6l6 6-6 6" /></svg>
          </span>
        </span>
      </a>
    </section>
  );
}

const FILTERS = ['All', 'Art', 'Design', 'Architecture', 'Interviews'] as const;

export function QuietArticles({ items }: { items: (QuietItem & { category?: string })[] }) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All');
  const shown = useMemo(() => {
    if (filter === 'All') return items;
    const word = filter.toLowerCase().replace(/s$/, '');
    return items.filter((item) => (item.category || '').toLowerCase().includes(word));
  }, [items, filter]);
  return (
    <>
      <div className="q-filters" role="group" aria-label="Show">
        {FILTERS.map((name) => <button key={name} type="button" aria-pressed={filter === name} onClick={() => setFilter(name)}>{name}</button>)}
      </div>
      <QuietTiles items={shown} level={2} />
    </>
  );
}

/* Contents of the current issue: chapters as rows of pictures; a card opens the issue on that page. */
const CHAPTERS: { title: string; page: number; stories: [id: number, page: number][] }[] = [
  { title: 'Conversations', page: 6, stories: [[68, 7], [69, 13], [77, 19], [92, 27], [91, 33], [93, 38], [105, 44], [109, 49], [111, 61], [112, 66]] },
  { title: 'Painting, Sculpture, Matter', page: 73, stories: [[52, 74], [73, 78], [74, 85], [75, 88], [80, 94], [83, 100], [85, 109], [88, 113], [90, 118], [95, 122], [96, 130], [97, 134]] },
  { title: 'Looking Back, Looking Twice', page: 138, stories: [[100, 139], [101, 143], [103, 146], [107, 150], [108, 154], [110, 162], [115, 167], [117, 174]] },
  { title: 'Architecture and the City', page: 182, stories: [[71, 183], [72, 191], [76, 197], [81, 204], [82, 209], [86, 213], [89, 219]] },
  { title: 'Design and the Table', page: 223, stories: [[66, 224], [87, 230], [104, 233]] },
];

/* Reviews printed in the last chapter: review id, page. */
const REVIEW_PAGES: [id: number, page: number][] = [[13, 237], [14, 241]];

export function QuietIssue({ articles, reviews }: { articles: QuietItem[]; reviews: QuietItem[] }) {
  const place = (list: QuietItem[], pages: [number, number][]) => pages.flatMap(([id, page]): QuietItem[] => {
    const item = list.find((entry) => entry.key === String(id));
    return item ? [{ ...item, href: `${ISSUE.href}#page=${page}`, page, onOpen: undefined }] : [];
  });
  return (
    <div className="q-issue">
      <QuietCover level={1} />
      {CHAPTERS.map((chapter, i) => {
        const items = [...place(articles, chapter.stories), ...(i === CHAPTERS.length - 1 ? place(reviews, REVIEW_PAGES) : [])];
        return (
          <section key={chapter.title} className="q-chapter">
            <h2><a href={`${ISSUE.href}#page=${chapter.page}`}>{chapter.title}</a></h2>
            <QuietTiles items={items} scroll label={chapter.title} />
          </section>
        );
      })}
      <p className="q-pdf"><a href={ISSUE.pdf} download>Download PDF</a></p>
    </div>
  );
}
