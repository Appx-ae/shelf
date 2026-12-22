// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
// Copyright (c) 2026 walidriachy
const assert = require('node:assert/strict');
const test = require('node:test');
const { normalize } = require('../src/store');

test('tracking endings do not make a new link', () => {
  const base = normalize('https://site.com/page');
  assert.equal(normalize('https://www.site.com/page/?utm_source=instagram&utm_medium=social'), base);
  assert.equal(normalize('http://site.com/page?fbclid=abc#top'), base);
  assert.equal(normalize('https://site.com/page?gclid=1&igshid=2&mc_cid=3'), base);
});

test('endings that choose the page are kept', () => {
  assert.notEqual(normalize('https://site.com/watch?v=abc'), normalize('https://site.com/watch?v=xyz'));
  assert.equal(normalize('https://www.youtube.com/watch?v=abc&si=share123&utm_source=x'), normalize('https://youtube.com/watch?v=abc'));
  assert.equal(normalize('https://youtu.be/abc?si=share123'), normalize('https://youtu.be/abc'));
  assert.notEqual(normalize('https://site.com/list?si=2'), normalize('https://site.com/list'));
  assert.notEqual(normalize('https://site.com/a?id=1&page=2'), normalize('https://site.com/a?id=1'));
});
