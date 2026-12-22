// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
// Copyright (c) 2026 walidriachy
// In-app updates. Shelf checks its public releases (github.com/Appx-ae/shelf/releases), downloads a new
// version in the background and offers "Restart to update". Only the installed, properly signed app
// updates itself: on a Mac that means Developer ID signed (macOS refuses to swap in an update otherwise).
const { app } = require('electron');
const path = require('path');
const { spawnSync } = require('child_process');

let state = { status: 'idle', version: '', message: '' };
let notify = () => {};
let updater = null;

// codesign prints the signature details on stderr even when it succeeds, so read both streams.
function macDeveloperSigned() {
  const bundle = path.resolve(app.getPath('exe'), '..', '..', '..');
  const res = spawnSync('/usr/bin/codesign', ['-dv', '--verbose=2', bundle], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  const out = `${res.stdout ?? ''}\n${res.stderr ?? ''}`;
  return res.status === 0 && out.includes('Authority=Developer ID Application:');
}

function canUpdate() {
  if (!app.isPackaged || process.env.SHELF_DATA) return false;      // not when run from source or as a test copy
  if (process.platform === 'darwin') return macDeveloperSigned();
  return process.platform === 'win32';
}

function set(patch) { state = { ...state, ...patch }; notify(state); }

function start(onChange) {
  notify = onChange || notify;
  if (!canUpdate()) { state = { status: 'off', version: '', message: '' }; return; }
  try {
    updater = require('electron-updater').autoUpdater;
    updater.autoDownload = true;
    updater.autoInstallOnAppQuit = true;
    updater.logger = null;
    updater.on('checking-for-update', () => set({ status: 'checking', message: '' }));
    updater.on('update-available', (i) => set({ status: 'downloading', version: i.version }));
    updater.on('update-not-available', () => set({ status: 'current', message: '' }));
    updater.on('update-downloaded', (i) => set({ status: 'ready', version: i.version }));
    // No release yet, offline, GitHub unreachable: stay quiet and try again later.
    updater.on('error', (e) => set({ status: state.status === 'ready' ? 'ready' : 'error', message: String((e && e.message) || e).split('\n')[0].slice(0, 200) }));
    setTimeout(check, 15 * 1000);
    setInterval(check, 6 * 60 * 60 * 1000);
  } catch (e) { state = { status: 'off', version: '', message: e.message }; }
}

async function check() {
  if (!updater) return state;
  if (state.status === 'ready' || state.status === 'downloading') return state;
  try { await updater.checkForUpdates(); } catch {}
  return state;
}

// For trying out the notices when run from source, where nothing can be updated.
function pretend(version) { if (!app.isPackaged) set({ status: 'ready', version }); }

// Without the installer window on Windows, then Shelf opens again.
function install() { if (updater && state.status === 'ready') updater.quitAndInstall(true, true); return state.status === 'ready'; }

module.exports = { start, check, install, pretend, get: () => ({ ...state, current: app.getVersion() }) };
