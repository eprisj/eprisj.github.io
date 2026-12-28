import type { Issue } from '../data';
import published from '../editions.json';

/* Текущий номер для главной и /issue. Данные ведёт админка («Выпуски», public/admin/issues.js);
   editions.json – те же записи двух вышедших номеров: сайт берёт из него «Inside», пока в контенте
   нет номера со своим изданием, и им же записи заводятся на сервере (scripts/add-editions.mjs). */
export interface EditionSection { num: string; title: string; page: number }
export interface Edition {
  name: string; season: string; number: string; lede: string;
  url: string; pdf: string; cover: string;
  pages: number; stories: number; reviews: number;
  sections: EditionSection[];
}

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

const whole = (i: Issue) => Boolean(i.name && i.url && i.pdfUrl && i.coverUrl && Number(i.pages) > 0);

function toEdition(i: Issue): Edition {
  return {
    name: i.name, season: i.season, number: i.number || '', lede: i.lede || '',
    url: i.url || '', pdf: i.pdfUrl || '', cover: i.coverUrl,
    pages: Number(i.pages), stories: (i.articleIds || []).length, reviews: (i.reviewIds || []).length,
    sections: (i.sections || []).filter((s) => s.title && Number(s.page) > 0 && (s.refs || []).length)
      .map((s, n) => ({ num: ROMAN[n] || String(n + 1), title: s.title, page: Number(s.page) })),
  };
}

const newest = (list: Issue[]) => list.slice().sort((a, b) => Number(b.id) - Number(a.id));

export function currentEdition(issues: Issue[]): Edition {
  const live = newest(issues.filter((i) => i.status === 'published' && whole(i)))[0];
  return toEdition(live || (published[0] as Issue));
}

/* Прошлые издания со своей страницей. Осеннее стоит на самой /issue, его показывает читалка. */
export function pastEditions(issues: Issue[]): Edition[] {
  const now = currentEdition(issues).url;
  return newest(issues.filter((i) => i.status === 'archived' && whole(i) && i.url !== now && !/\/issue\/?$/.test(i.url || ''))).map(toEdition);
}

/* Страницы номера лежат рядом с обложкой: w-001-l.webp → w-280-s.webp (так же в admin/issue-rules.js). */
export function editionPage(e: Edition, page: number, size: 's' | 'l' = 's'): string {
  return e.cover.includes('w-001-l.webp') ? e.cover.replace('w-001-l.webp', `w-${String(page).padStart(3, '0')}-${size}.webp`) : '';
}

const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
export const editionMeta = (e: Edition) => [
  count(e.pages, 'page', 'pages'), count(e.stories, 'story', 'stories'),
  e.reviews ? count(e.reviews, 'review', 'reviews') : '', e.sections.length ? count(e.sections.length, 'section', 'sections') : '',
].filter(Boolean).join(' · ');
export const editionKicker = (e: Edition) => [e.season, e.number].filter(Boolean).join(' · ');
