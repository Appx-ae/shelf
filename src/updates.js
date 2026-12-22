// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
// Copyright (c) 2026 walidriachy
// What to say about an update, before and after it. No Electron in here, so it can be tested.

// Reads "What's New in Shelf vX.Y.Z" and its "- **Title:** text" lines, up to the first --- line.
function whatsNew(notes) {
  const version = (/^## What's New in .+ v(\d+\.\d+\.\d+)\s*$/m.exec(notes) || [])[1] || '';
  const plain = (s) => s.replace(/[*`]/g, '').trim();
  const items = [...notes.split(/^---\s*$/m)[0].matchAll(/^- \*\*(.+?):\*\* (.+)$/gm)].map(([, title, text]) => ({ title: plain(title), text: plain(text).replace(/^./, (c) => c.toUpperCase()) }));
  return { version, items };
}

// The notification for an update that is ready, or null when this version was told already.
function dueNotice(update, told) {
  if (update.status !== 'ready' || !update.version || update.version === told) return null;
  return { title: `Shelf ${update.version} is ready`, body: 'Click to update. Shelf closes and opens again by itself.' };
}

// Is version a newer than version b?
function newer(a, b) {
  const [x, y] = [a, b].map(v => v.split('-')[0].split('.').map(n => Number(n) || 0));
  for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
  return false;
}

// News marked (Mac) or (Windows) is only for that system.
function newsFor(items, mac) {
  return items.filter(n => !n.title.includes(mac ? '(Windows)' : '(Mac)')).map(n => ({ title: n.title.replace(/ \((Mac|Windows)\)/, ''), text: n.text }));
}

module.exports = { whatsNew, dueNotice, newer, newsFor };
