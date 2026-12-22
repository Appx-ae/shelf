// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
// Copyright (c) 2026 walidriachy
const { contextBridge, ipcRenderer, webUtils } = require('electron');

const call = (ch) => (...a) => ipcRenderer.invoke(ch, ...a);

contextBridge.exposeInMainWorld('shelf', {
  init: call('init'),
  add: call('add'),
  addFile: call('add-file'),
  pickFile: call('pick-file'),
  getExtension: call('get-extension'),
  pathOf: (file) => { try { return webUtils.getPathForFile(file); } catch { return ''; } },
  update: call('update'),
  remove: call('remove'),
  reprocess: call('reprocess'),
  reprocessAll: call('reprocess-all'),
  detail: call('detail'),
  openFile: call('open-file'),
  openCopy: call('open-copy'),
  showFolder: call('show-folder'),
  signin: call('signin'),
  ask: call('ask'),
  open: call('open'),
  addCategory: call('add-category'),
  removeCategory: call('remove-category'),
  settings: call('settings'),
  syncNow: call('sync-now'),
  r2Test: call('r2-test'),
  r2OpenToken: call('r2-open-token'),
  r2Connect: call('r2-connect'),
  r2Disconnect: call('r2-disconnect'),
  onR2Step: (fn) => ipcRenderer.on('r2-step', (_, m) => fn(m)),
  library: call('library'),
  pickFolder: call('pick-folder'),
  setLibrary: call('set-library'),
  showLibrary: call('show-library'),
  copy: call('copy'),
  connect: call('connect'),
  exportPage: call('export-page'),
  sharePage: call('share-page'),
  unsharePage: call('unshare-page'),
  disconnect: call('disconnect'),
  exportAll: call('export'),
  updateState: call('update-state'),
  updateCheck: call('update-check'),
  updateInstall: call('update-install'),
  newsRead: call('news-read'),
  onSettings: (fn) => ipcRenderer.on('open-settings', () => fn()),
  onUpdate: (fn) => ipcRenderer.on('update', (_, s) => fn(s)),
  onState: (fn) => ipcRenderer.on('state', (_, s) => fn(s)),
  onSync: (fn) => ipcRenderer.on('sync', (_, s) => fn(s)),
  onExisting: (fn) => ipcRenderer.on('existing', (_, id) => fn(id)),
});

// On the Mac the window itself is frosted glass: tell the page, so it leaves its background see-through.
if (process.argv.includes('--shelf-glass')) window.addEventListener('DOMContentLoaded', () => document.documentElement.classList.add('glass'));
