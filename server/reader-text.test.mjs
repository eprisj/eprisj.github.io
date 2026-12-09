/* The text crawlers and AI assistants read: nothing unsafe gets through,
   nothing the editor wrote gets lost, and the newest piece comes first. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { sanitizeHtml, blocksToHtml, blocksToMarkdown, htmlToMarkdown, newestFirst, entryMarkdown } from '../scripts/reader-text.mjs';

const origin = 'https://eprisjournal.com';

test('keeps paragraphs, bold and web links; drops scripts, handlers and italics', () => {
  const html = sanitizeHtml('<p onclick="x()"><b>Question?</b></p><script>bad()</script><p><em>Answer</em> <a href="javascript:alert(1)">no</a> <a href="https://a.example/?x=1&amp;y=2">yes</a>');
  assert.equal(html, '<p><b>Question?</b></p><p>Answer no <a href="https://a.example/?x=1&amp;y=2">yes</a></p>');
});

test('unclosed and stray tags come out balanced; a lone < stays text', () => {
  assert.equal(sanitizeHtml('<p><strong>a</p></ul> 2 < 3'), '<p><strong>a</strong></p> 2 &lt; 3');
});

test('a question and its answer stay separate in Markdown', () => {
  assert.equal(htmlToMarkdown('<p><b>Why clay? </b></p><p>It remembers.</p>'), '**Why clay?** \n\nIt remembers.'.replace(' \n', '\n'));
});

test('pictures, galleries and links reach both outputs, with absolute addresses and alt text', () => {
  const blocks = [
    { type: 'image', content: '/uploads/a.jpg', caption: 'A cup' },
    { type: 'gallery', content: ['/uploads/b.jpg', '/uploads/c.jpg'], alts: ['Lid'] },
    { type: 'link', content: 'Studio', url: 'https://studio.example/' },
    { type: 'header', content: '<span class="kicker">01</span>Toledo', level: 2 },
    { type: 'poll', content: { question: 'q' } },
  ];
  const html = blocksToHtml(blocks, { origin, title: 'Piece' });
  assert.match(html, /<img src="https:\/\/eprisjournal\.com\/uploads\/a\.jpg" alt="A cup"/);
  assert.match(html, /alt="Piece \(2\)"/);
  assert.match(html, /<h2>01: Toledo<\/h2>/);
  const md = blocksToMarkdown(blocks, { origin, title: 'Piece' });
  assert.match(md, /!\[Lid\]\(https:\/\/eprisjournal\.com\/uploads\/b\.jpg\)/);
  assert.match(md, /\[Studio\]\(https:\/\/studio\.example\/\)/);
});

test('newest first uses the publishing hour, then the display date', () => {
  const list = [{ id: 1, date: 'Oct 9, 2026' }, { id: 2, date: 'Nov 30, 2026', publishAt: '2026-11-30T18:41:00Z' }, { id: 3, date: 'SEP 5, 2026' }];
  assert.deepEqual(list.sort(newestFirst).map((a) => a.id), [2, 1, 3]);
});

test('the Markdown twin names the author, date and page', () => {
  const md = entryMarkdown({ id: 5, title: 'T', author: 'A', date: 'Nov 30, 2026', content: [{ type: 'text', content: 'Body' }] }, { origin, url: `${origin}/article/t/`, publication: 'EPRIS Journal' });
  assert.match(md, /^# T\n\n- Publication: EPRIS Journal\n- Author: A\n- Published: 2026-11-30\n- Page: https:\/\/eprisjournal\.com\/article\/t\/\n\nBody\n$/);
});
