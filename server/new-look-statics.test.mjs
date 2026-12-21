import test from 'node:test';
import assert from 'node:assert/strict';
import { toNewLook } from '../scripts/new-look-statics.mjs';

const counter = '<script>var API = "https://api.eprisjournal.com/rd/"; var p = location.pathname;</script>';

test('a special issue keeps its files and language switch, and its links stay in the new look', () => {
  const page = `<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><style>h1{}</style>${counter}\n<body>
<header><a class="logo" href="/">EPRIS</a></header>
<a href="/article/47/">online</a><a href="/wood-ua/">UA</a><a href="wood-epris-en.pdf?v=1">PDF</a><a href="/admin/">admin</a>
<a href="https://eprisjournal.com/privacy/">p</a><a href="https://example.com/">x</a>
<script>function lang(l){history.replaceState(null,'',l=='it'?'#it':location.pathname)}</script></body></html>`;
  const out = toNewLook(page, 'wood', 'issue');
  assert.match(out, /<html lang="en" class="look-apollo">/);
  assert.match(out, /<head>\n<base href="\/wood\/">/, 'relative files resolve to the regular folder');
  assert.match(out, /<link rel="stylesheet" href="\/new-pages.css\?v=\d+">\n<body data-np="issue">/);
  assert.match(out, /href="\/new\/article\/47\/"/);
  assert.match(out, /href="\/new\/wood-ua\/"/);
  assert.match(out, /href="\/new\/privacy\/"/);
  assert.match(out, /href="wood-epris-en.pdf\?v=1"/);
  assert.match(out, /href="\/admin\/"/);
  assert.match(out, /href="https:\/\/example.com\/"/);
  assert.match(out, /'#it'\?location\.pathname\+'#it'|l=='it'\?location\.pathname\+'#it'/);
  assert.match(out, /var p = location\.pathname\.replace\(\/\^\\\/new/, 'the counter reports the regular address');
  assert.match(out, /:location\.pathname\)\}/, 'the page itself still reads its real address');
  assert.match(out, /class="np-bar"[\s\S]*class="np-foot"[\s\S]*<\/body>/);
  assert.match(out, /href="\/wood\/">Classic look/);
});

test('a legal page gets the style before </head> and marks itself in the footer', () => {
  const page = `<!DOCTYPE html>\n<html lang="en">\n<head>\n<title>Privacy</title>\n<meta property="og:url" content="https://eprisjournal.com/privacy/">\n</head>\n<body>\n<div class="wrap"><a class="masthead" href="/">EPRIS</a><a href="#contact">c</a></div>\n</body>\n</html>`;
  const out = toNewLook(page, 'privacy', 'legal');
  assert.doesNotMatch(out, /<base/);
  assert.match(out, /<link rel="stylesheet" href="\/new-pages.css\?v=\d+">\n<\/head>/);
  assert.match(out, /content="https:\/\/eprisjournal.com\/new\/privacy\/"/);
  assert.match(out, /class="masthead" href="\/new\/"/);
  assert.match(out, /href="#contact"/);
  assert.match(out, /href="\/new\/privacy\/" aria-current="page">Privacy/);
});
