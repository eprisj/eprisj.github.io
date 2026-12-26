import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { toNewLook, toPreviousLook, writeStaticLooks } from '../scripts/new-look-statics.mjs';

const counter = '<script>var API = "https://api.eprisjournal.com/rd/"; var p = location.pathname;</script>';
const issue = `<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><style>h1{}</style>${counter}\n<body>
<header><a class="logo" href="/">EPRIS</a></header>
<a href="/article/47/">online</a><a href="/wood-ua/">UA</a><a href="wood-epris-en.pdf?v=1">PDF</a><a href="/admin/">admin</a>
<a href="https://eprisjournal.com/privacy/">p</a><a href="https://example.com/">x</a>
<script>function lang(l){history.replaceState(null,'',l=='it'?'#it':location.pathname)}</script></body></html>`;
const legal = `<!DOCTYPE html>\n<html lang="en">\n<head>\n<title>Privacy</title>\n<link rel="canonical" href="https://eprisjournal.com/privacy/">\n<meta property="og:url" content="https://eprisjournal.com/privacy/">\n</head>\n<body>\n<div class="wrap"><a class="masthead" href="/">EPRIS</a><a href="#contact">c</a></div>\n</body>\n</html>`;

test('the journal shows an issue in the magazine look at its own address', () => {
  const out = toNewLook(issue, 'wood', 'issue');
  assert.match(out, /<html lang="en" class="look-apollo">/);
  assert.doesNotMatch(out, /<base|href="\/(?:new|old)\/(?!wood\/">Classic)/, 'it stands in its own folder and its links have no prefix');
  assert.match(out, /<link rel="stylesheet" href="\/new-pages.css\?v=\d+">\n<body data-np="issue">/);
  assert.match(out, /href="\/article\/47\/"/);
  assert.match(out, /var p = location\.pathname;/, 'the counter needs no change');
  assert.match(out, /class="np-bar"[\s\S]*class="np-foot"[\s\S]*<\/body>/);
  assert.match(out, /href="\/old\/wood\/">Classic look/);
});

test('the previous look of an issue under /old/ keeps its files, language switch and links', () => {
  const out = toPreviousLook(issue, 'wood', 'issue');
  assert.doesNotMatch(out, /look-apollo|np-bar|new-pages/);
  assert.match(out, /<head>\n<base href="\/wood\/">\n<link rel="canonical" href="https:\/\/eprisjournal.com\/wood\/">/, 'relative files resolve to the regular folder');
  assert.match(out, /href="\/old\/article\/47\/"/);
  assert.match(out, /href="\/old\/wood-ua\/"/);
  assert.match(out, /href="\/old\/privacy\/"/);
  assert.match(out, /class="logo" href="\/old\/"/);
  assert.match(out, /href="wood-epris-en.pdf\?v=1"/);
  assert.match(out, /href="\/admin\/"/);
  assert.match(out, /href="https:\/\/example.com\/"/);
  assert.match(out, /l=='it'\?location\.pathname\+'#it'/);
  assert.match(out, /var p = location\.pathname\.replace\(\/\^\\\/old\(/, 'the counter reports the regular address');
  assert.match(out, /:location\.pathname\)\}/, 'the page itself still reads its real address');
});

test('Daily keeps the magazine look under /new/', () => {
  const out = toNewLook(issue, 'wood', 'issue', '/new', '');
  assert.match(out, /<head>\n<base href="\/wood\/">/);
  assert.match(out, /href="\/new\/article\/47\/"/);
  assert.match(out, /location\.pathname\.replace\(\/\^\\\/new\(/);
  assert.match(out, /href="\/wood\/">Classic look/);
});

test('a legal page gets the style before </head> and marks itself in the footer', () => {
  const out = toNewLook(legal, 'privacy', 'legal');
  assert.doesNotMatch(out, /<base/);
  assert.match(out, /<link rel="stylesheet" href="\/new-pages.css\?v=\d+">\n<\/head>/);
  assert.match(out, /content="https:\/\/eprisjournal.com\/privacy\/"/);
  assert.match(out, /class="masthead" href="\/"/);
  assert.match(out, /href="#contact"/);
  assert.match(out, /href="\/privacy\/" aria-current="page">Privacy/);
  const old = toPreviousLook(legal, 'privacy', 'legal');
  assert.match(old, /content="https:\/\/eprisjournal.com\/old\/privacy\/"/);
  assert.match(old, /rel="canonical" href="https:\/\/eprisjournal.com\/privacy\/"/, 'search engines keep the regular address');
});

test('a release holds both looks for both sites, and refuses to take the new look for the source', () => {
  const dist = mkdtempSync(join(tmpdir(), 'looks-'));
  try {
    mkdirSync(join(dist, 'privacy'));
    writeFileSync(join(dist, 'privacy', 'index.html'), legal);
    assert.equal(writeStaticLooks(dist).length, 5);
    const read = (...parts) => readFileSync(join(dist, ...parts, 'index.html'), 'utf-8');
    assert.match(read('privacy'), /look-apollo/);
    assert.doesNotMatch(read('old', 'privacy'), /look-apollo/);
    assert.equal(read('daily', 'privacy'), legal, 'Daily shows what it showed');
    assert.match(read('daily', 'new', 'privacy'), /look-apollo/);
    assert.match(read('new', 'privacy'), /location\.replace\('\/privacy\/'/);
    assert.throws(() => writeStaticLooks(dist), /already in the magazine look/);
  } finally { rmSync(dist, { recursive: true, force: true }); }
});
