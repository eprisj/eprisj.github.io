/* llms.txt (https://llmstxt.org) and llms-full.txt for the journal and Daily.
   Only what is already published reaches these files: the caller passes the
   same lists it builds the public pages from. */
import { mkdirSync, writeFileSync } from 'fs';
import { join } from 'path';
import { entryMarkdown, isoDay, plainText } from './reader-text.mjs';

const short = (value, max = 160) => {
  const text = plainText(value || '');
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  return `${cut.slice(0, cut.lastIndexOf(' '))}…`;
};
const isInterview = (entry) => /interview/i.test(`${entry.category || ''} ${entry.subcategory || ''}`);
const label = (value) => plainText(value).replace(/([\[\]])/g, '\\$1');

const USAGE = `## Usage

Cite as "EPRIS Journal" (or "Daily") with the author's name and a link to the page.
Texts and images are protected by the copyright of their authors. Quoting with a
link to the source is free. Reproducing whole images, including for model
training, requires separate permission from the editors.`;

export function writeAiFiles({ distDir, journal, daily, slugOf, imageOrigin }) {
  const articleUrl = (origin) => (entry) => `${origin}/article/${slugOf(entry)}/`;
  const line = (url) => (entry) => `- [${label(entry.title)}](${url(entry)}): ${
    [entry.author, isoDay(entry)].filter(Boolean).join(', ')}. ${short(entry.excerpt || entry.verdict)}`.trimEnd();
  const list = (title, entries, url) => (entries.length ? `## ${title}\n\n${entries.map(line(url)).join('\n')}` : '');
  const full = (entries, url, publication) => entries
    .map((entry) => entryMarkdown(entry, { origin: imageOrigin, url: url(entry), publication })).join('\n---\n\n');

  const journalUrl = articleUrl(journal.origin);
  const reviewUrl = (entry) => `${journal.origin}/review/${slugOf(entry)}/`;
  const dailyUrl = articleUrl(daily.origin);
  const newest = journal.articles[0] ? isoDay(journal.articles[0]) : '';

  const index = [
    '# EPRIS Journal',
    `> Independent international journal and cultural platform about contemporary art, architecture, interior design, artists, designers and cities. Published in English; selected interviews are also offered in the author's other languages on the same page.`,
    [
      'The journal is edited by hand and images belong to the authors of the works.',
      'Editor in chief: Viacheslav Munister (https://munister.com.ua/), a member of Europa Nostra.',
      `Contact: ${journal.organization.email}`,
      `${journal.articles.length} articles and ${journal.reviews.length} reviews${newest ? `, latest ${newest}` : ''}.`,
    ].join('\n'),
    'Every article and review also exists as plain Markdown: add `index.html.md` to its address. Cite the page address, not the Markdown one.',
    `## Sections\n\n${[
      ...journal.sections.map((s) => `- [${label(s.label)}](${s.url})${s.description ? `: ${s.description}` : ''}`),
      `- [${daily.name}](${daily.origin}/): ${daily.description}`,
      '- [EPRIS Museum](https://museum.eprisjournal.com/): a free virtual museum of public domain and Creative Commons works',
    ].join('\n')}`,
    list('Interviews', journal.articles.filter(isInterview), journalUrl),
    list('Articles', journal.articles.filter((a) => !isInterview(a)), journalUrl),
    list('Reviews', journal.reviews, reviewUrl),
    list(`${daily.name} (short pieces)`, daily.articles, dailyUrl),
    `## Optional\n\n- [Full text of everything](${journal.origin}/llms-full.txt)\n- [Sitemap](${journal.origin}/sitemap.xml)\n- [RSS feed with full text](${journal.origin}/rss.xml)\n- [Editorial policy](${journal.origin}/editorial-policy/)`,
    USAGE,
  ].filter(Boolean).join('\n\n');

  writeFileSync(join(distDir, 'llms.txt'), `${index}\n`);
  writeFileSync(join(distDir, 'llms-full.txt'), `${[
    '# EPRIS Journal: full text',
    `> Every published article and review, newest first. Index: ${journal.origin}/llms.txt`,
    USAGE,
  ].join('\n\n')}\n\n---\n\n${full(journal.articles, journalUrl, 'EPRIS Journal')}\n---\n\n${full(journal.reviews, reviewUrl, 'EPRIS Journal')}`);

  const dailyDir = join(distDir, 'daily');
  mkdirSync(dailyDir, { recursive: true });
  writeFileSync(join(dailyDir, 'llms.txt'), `${[
    `# ${daily.name}`,
    `> ${daily.description} A section of EPRIS Journal (${journal.origin}/), in English.`,
    'Every article also exists as plain Markdown: add `index.html.md` to its address. Cite the page address, not the Markdown one.',
    list('Articles', daily.articles, dailyUrl),
    `## Optional\n\n- [Full text of everything](${daily.origin}/daily/llms-full.txt)\n- [Sitemap](${daily.origin}/sitemap.xml)\n- [RSS feed](${daily.origin}/rss.xml)\n- [EPRIS Journal](${journal.origin}/llms.txt)`,
    USAGE,
  ].filter(Boolean).join('\n\n')}\n`);
  writeFileSync(join(dailyDir, 'llms-full.txt'), `# ${daily.name}: full text\n\n${USAGE}\n\n---\n\n${full(daily.articles, dailyUrl, daily.name)}`);
  console.log(`Generated: llms.txt, llms-full.txt (${journal.articles.length} articles, ${journal.reviews.length} reviews, ${daily.articles.length} Daily)`);
}
