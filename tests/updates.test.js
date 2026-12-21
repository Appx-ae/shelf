// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
// Copyright (c) 2026 walidriachy
const assert = require('node:assert/strict');
const fs = require('node:fs');
const test = require('node:test');
const { whatsNew, dueNotice, newer, newsFor } = require('../src/updates');

test('an update that is ready is told once per version', () => {
  assert.equal(dueNotice({ status: 'ready', version: '1.7.0' }, '').title, 'Shelf 1.7.0 is ready');
  assert.equal(dueNotice({ status: 'ready', version: '1.7.0' }, '1.7.0'), null);
  assert.ok(dueNotice({ status: 'ready', version: '1.8.0' }, '1.7.0'));
  assert.equal(dueNotice({ status: 'downloading', version: '1.7.0' }, ''), null);
  assert.equal(dueNotice({ status: 'off', version: '' }, ''), null);
});

test('versions are compared as numbers', () => {
  assert.equal(newer('1.6.10', '1.6.9'), true);
  assert.equal(newer('1.6.0', '1.6.0'), false);
  assert.equal(newer('1.6.0', '2.0.0'), false);
});

test('news for the other system is left out', () => {
  const items = [{ title: 'Glass (Mac)', text: 'a' }, { title: 'Tray (Windows)', text: 'b' }, { title: 'Pages', text: 'c' }];
  assert.deepEqual(newsFor(items, true).map(n => n.title), ['Glass', 'Pages']);
  assert.deepEqual(newsFor(items, false).map(n => n.title), ['Tray', 'Pages']);
});

test('the release notes of this version can be shown in the app', () => {
  const { version } = require('../package.json');
  const notes = whatsNew(fs.readFileSync(`release-notes/v${version}.md`, 'utf8'));
  assert.equal(notes.version, version);
  assert.ok(notes.items.length > 0);
  assert.ok(notes.items.every(n => n.title && n.text && !/[*`]/.test(n.title + n.text) && n.text[0] === n.text[0].toUpperCase()));
});
