// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
// Copyright (c) 2026 walidriachy
// Tells people once that an update is ready, and once after it what is new.
const { app, Notification } = require('electron');
const fs = require('fs');
const path = require('path');
const { whatsNew, dueNotice, newer, newsFor } = require('./updates');

const AGAIN_MS = 20 * 1000;
let deps, seen, later, news = null;
let shown;   // kept, because a notification that is thrown away can no longer be clicked

const file = () => path.join(app.getPath('userData'), 'seen.json');
function save() {
  try {
    fs.mkdirSync(path.dirname(file()), { recursive: true });
    fs.writeFileSync(file() + '.tmp', JSON.stringify(seen));
    fs.renameSync(file() + '.tmp', file());
  } catch (e) { console.error('Could not remember what was read:', e.message); }
}

// Call before anything else writes to the data folder: what is in there shows if an earlier version ran here.
function start(d) {
  deps = d;
  const now = app.getVersion();
  let raw = {};
  try { raw = JSON.parse(fs.readFileSync(file(), 'utf8')) || {}; } catch {}
  // Versions up to 1.6.0 did not write seen.json.
  const older = ['settings.json', 'shelf.json'].some(f => fs.existsSync(path.join(app.getPath('userData'), f)));
  const before = typeof raw.version === 'string' ? raw.version : older ? '0.0.0' : now;
  seen = { version: before, told: typeof raw.told === 'string' ? raw.told : '' };
  let notes = { version: '', items: [] };
  try { notes = whatsNew(fs.readFileSync(path.join(app.getAppPath(), 'release-notes', `v${now}.md`), 'utf8')); } catch {}
  const items = newsFor(notes.items, process.platform === 'darwin');
  if (newer(now, before) && notes.version === now && items.length) news = { version: now, items };
  else read();
}

// What is new was read.
function read() { news = null; seen.version = app.getVersion(); save(); return true; }

// Cheap to call often. Waits while Shelf is working.
function look() {
  const notice = dueNotice(deps.update(), seen.told);
  if (!notice || later) return;
  if (deps.busy()) { later = setTimeout(() => { later = null; look(); }, AGAIN_MS); return; }
  seen.told = deps.update().version;
  save();
  if (deps.tested) deps.tested(notice.title);
  if (!Notification.isSupported()) return;
  shown = new Notification(notice);
  shown.on('click', deps.clicked);
  shown.show();
}

module.exports = { start, read, look, get: () => news };
