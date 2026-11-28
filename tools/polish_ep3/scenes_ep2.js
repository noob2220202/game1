/* ep2 reference screens (closest equivalents of the ep3 inventory) */
'use strict';

const first = async (H, prefix) => H.ev((p) => { const e = document.querySelector(`[data-qa^="${p}"]`); return e ? e.getAttribute('data-qa') : null; }, prefix);
const tapFirst = async (H, prefix, after) => { const q = await first(H, prefix); if (!q) throw new Error('none ' + prefix); await H.tap(q, { after: after == null ? 700 : after }); return q; };

exports.groups = [
  { id: 'flow', query: '', steps: [
    { name: 'title', run: async (H, shot) => { await H.waitFor('title.start'); await H.sleep(1200); await shot(); } },
    { name: 'warn', run: async (H, shot) => { await H.tap('title.start', { after: 1400 }); await H.waitFor('warn.ok'); await shot(); } },
    { name: 'ear', run: async (H, shot) => { await H.tap('warn.ok', { after: 1500 }); await shot('before'); } },
  ] },
  { id: 'lock', query: 'jump=M0', steps: [
    { name: 'room', run: async (H, shot) => { await H.sleep(2500); await shot(); } },
  ] },
  { id: 'phone', query: 'jump=M1', setup: async (H) => { await H.cards(8000); await H.sleep(1500); }, steps: [
    { name: 'home', run: async (H, shot) => { await H.home(); await shot(); } },
    { name: 'qs', run: async (H, shot) => { await H.ev(() => { const s = document.getElementById('statusbar'); if (s) s.click(); }); await H.sleep(900); await shot(); await H.page.keyboard.press('Escape'); await H.sleep(500); } },
    { name: 'phone_pad', run: async (H, shot) => { await H.app('phone'); await shot(); } },
    { name: 'phone_recent', run: async (H, shot) => { await H.tap('phone.tab:recent', { after: 900 }); await shot(); } },
    { name: 'phone_contacts', run: async (H, shot) => { await H.tap('phone.tab:contacts', { after: 900 }); await shot(); } },
    { name: 'talk', run: async (H, shot) => { await H.app('talk'); await shot(); } },
    { name: 'talk_thread', run: async (H, shot) => { await tapFirst(H, 'talk.thread:', 1400); await shot(); } },
    { name: 'gallery', run: async (H, shot) => { await H.app('gallery'); await shot(); } },
    { name: 'gallery_albums', run: async (H, shot) => { await H.tapIf('gallery.tab:albums', 1500, 900); await shot(); } },
    { name: 'settings', run: async (H, shot) => { await H.app('settings'); await shot(); } },
    { name: 'mail', run: async (H, shot) => { await H.app('mail'); await shot(); } },
    { name: 'calendar', run: async (H, shot) => { await H.app('calendar'); await shot(); } },
    { name: 'clock', run: async (H, shot) => { await H.app('clock'); await shot(); } },
    { name: 'browser', run: async (H, shot) => { await H.app('browser'); await shot(); } },
    { name: 'memo', run: async (H, shot) => { await H.app('memo'); await shot(); } },
    { name: 'camera', run: async (H, shot) => { await H.app('camera'); await H.sleep(1200); await shot(); } },
  ] },

  { id: 'apps2', query: 'jump=M1', setup: async (H) => { await H.cards(8000); await H.sleep(1500); }, steps: [
    { name: 'recorder', run: async (H, shot) => { await H.app('recorder'); await shot(); } },
    { name: 'recorder_item', run: async (H, shot) => { const q = await first(H, 'rec.item:'); if (q) await H.tap(q, { after: 1300 }); await shot(); } },
    { name: 'moment', run: async (H, shot) => { await H.app('moment'); await shot(); } },
    { name: 'alerts', run: async (H, shot) => { await H.app('alerts'); await shot(); } },
    { name: 'timeline', run: async (H, shot) => { await H.app('timeline'); await shot(); } },
    { name: 'sec', run: async (H, shot) => { await H.app('settings'); await H.tapIf('settings.row:security', 1500, 1000); await shot(); } },
    { name: 'banner', run: async (H, shot) => { await H.home(); await H.sleep(9000); await shot(); } },
  ] },
  { id: 'late', query: 'jump=END', steps: [
    { name: 'end', run: async (H, shot) => { await H.sleep(3500); await shot('a'); await H.cards(15000); await H.sleep(1500); await shot('b'); } },
  ] },
  { id: 'hook', query: 'jump=HOOK', steps: [
    { name: 'hook', run: async (H, shot) => { await H.sleep(5000); await shot('a'); await H.sleep(6000); await shot('b'); } },
  ] },
];
