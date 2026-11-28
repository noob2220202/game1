/* ep3 screen inventory — groups of steps; every step ends with one or more shots (default: one shot named group.step). */
'use strict';

const first = async (H, prefix) => H.ev((p) => { const e = document.querySelector(`[data-qa^="${p}"]`); return e ? e.getAttribute('data-qa') : null; }, prefix);
const tapFirst = async (H, prefix, after) => { const q = await first(H, prefix); if (!q) throw new Error('none ' + prefix); await H.tap(q, { after: after == null ? 700 : after }); return q; };
const scrollApp = (H, dy) => H.ev((dy) => { const b = [...document.querySelectorAll('#app-stack .sv-body, #app-stack .md2-scroll, #app-stack [class*="body"]')].filter((e) => e.scrollHeight > e.clientHeight + 4).pop(); if (b) b.scrollTop += dy; return !!b; }, dy);

exports.groups = [
  /* ---------------- outside the phone ---------------- */
  { id: 'flow', query: '', steps: [
    { name: 'title', run: async (H, shot) => { await H.waitFor('title.start'); await H.sleep(1200); await shot(); } },
    { name: 'warn', run: async (H, shot) => { await H.tap('title.start', { after: 1400 }); await H.waitFor('warn.ok'); await shot(); } },
    { name: 'ear', run: async (H, shot) => { await H.tap('warn.ok', { after: 1500 }); await H.waitFor('ear.ok'); await shot('before'); await H.tap('ear.ok', { after: 1500 }); await shot('heard'); } },
    { name: 'm0', run: async (H, shot) => { await H.tap('ear.start', { after: 3500 }); await H.tapIf('recap.skip', 800, 1200); await H.waitFor('room.eye', 20000); await H.sleep(2500); await shot('view1'); await H.page.keyboard.press('ArrowLeft'); await H.sleep(1800); await shot('view2'); await H.page.keyboard.press('ArrowRight'); await H.page.keyboard.press('ArrowRight'); await H.sleep(1800); await shot('view3'); } },
  ] },
  { id: 'title2', query: 'jump=M1', steps: [
    { name: 'title_continue', run: async (H, shot) => { await H.sleep(2500); await H.page.goto(H.page.url().replace(/[?&]jump=[A-Za-z0-9]+/, '')); await H.sleep(2200); await H.waitFor('title.continue', 15000); await shot(); } },
  ] },
  { id: 'ring', query: 'jump=M0', steps: [
    { name: 'ring', run: async (H, shot) => {
      await H.ev(() => window.haru.time('03:32')); await H.ev(() => window.haru.time(6));
      await H.waitFlag('callRing', 90000); await H.ev(() => window.haru.time(1)); await H.sleep(2200); await shot('ring');
    } },
  ] },
  { id: 'lock', query: 'jump=M1', steps: [
    { name: 'lock', run: async (H, shot) => { await H.cards(20000); await H.waitFor('lock.surface', 15000); await H.sleep(1200); await shot(); } },
    { name: 'emerg', run: async (H, shot) => { await H.tap('lock.emergency', { after: 1000 }); await shot(); } },
  ] },

  /* ---------------- easy-mode phone (mom's) ---------------- */
  { id: 'easy', query: 'jump=gotPhone', setup: async (H) => { await H.cards(15000); await H.waitFor('easy.home', 15000); await H.sleep(800); }, steps: [
    { name: 'home', run: async (H, shot) => { await shot(); } },
    { name: 'qs', run: async (H, shot) => { await H.ev(() => { const s = document.getElementById('statusbar'); if (s) s.click(); }); await H.sleep(900); await shot(); await H.page.keyboard.press('Escape'); await H.sleep(500); } },
    { name: 'phone_pad', run: async (H, shot) => { await H.home(); await H.tap('easy.tile:phone', { after: 1000 }); await shot(); await H.tapIf('easy.key:1', 800, 200); await H.tapIf('easy.key:2', 800, 200); await H.tapIf('easy.key:3', 800, 200); await shot('typing'); } },
    { name: 'phone_recent', run: async (H, shot) => { await H.tap('easy.phone.tab:recent', { after: 900 }); await shot(); } },
    { name: 'phone_contacts', run: async (H, shot) => { await H.tap('easy.phone.tab:contacts', { after: 900 }); await shot(); } },
    { name: 'contact', run: async (H, shot) => { await tapFirst(H, 'easy.contact:'); await shot(); } },
    { name: 'sms', run: async (H, shot) => { await H.tap('easy.sms', { after: 1200 }); await shot(); } },
    { name: 'recent_sheet', run: async (H, shot) => { await H.home(); await H.tap('easy.tile:phone', { after: 900 }); await H.tap('easy.phone.tab:recent', { after: 800 }); await tapFirst(H, 'easy.recent.row:'); await shot(); await H.tapIf('easy.sheet.call', 1500, 2400); await shot('call'); await H.tapIf('call.end', 1500, 1300); } },
    { name: 'talk', run: async (H, shot) => { await H.home(); await H.tap('easy.tile:talk', { after: 1200 }); await shot(); } },
    { name: 'talk_thread', run: async (H, shot) => { await tapFirst(H, 'talk.thread:', 1400); await shot(); } },
    { name: 'gallery', run: async (H, shot) => { await H.home(); await H.tap('easy.tile:gallery', { after: 1400 }); await shot(); } },
    { name: 'moim', run: async (H, shot) => { await H.home(); await H.tap('easy.tile:moim', { after: 1400 }); await shot(); } },
    { name: 'camera', run: async (H, shot) => { await H.home(); await H.tap('easy.tile:camera', { after: 1800 }); await shot(); } },
    { name: 'settings', run: async (H, shot) => { await H.home(); await H.tap('easy.tile:settings', { after: 1200 }); await shot(); } },
    { name: 'calendar', run: async (H, shot) => { await H.home(); await H.tap('easy.date', { after: 1400 }); await shot(); } },
    { name: 'search', run: async (H, shot) => { await H.home(); await H.tap('easy.tile:settings', { after: 1000 }); await H.tap('settings.search', { after: 900 }); await H.ev(() => window.haru.type('녹음')); await H.sleep(600); await shot(); await H.tapIf('settings.result:0', 1500, 1100); await shot('gate'); } },
    { name: 'display_easy', run: async (H, shot) => { await H.home(); await H.tap('easy.tile:settings', { after: 1000 }); await H.tap('settings.row:display', { after: 900 }); await shot('display'); await H.tapIf('settings.row:display.font', 1500, 900); await shot('font'); await H.back(); await H.tapIf('settings.row:display.easy', 1500, 900); await shot('easy'); } },
    { name: 'lock_emerg', run: async (H, shot) => { /* lock screen is only shown once — covered by group lock */ } },
  ] },

  /* ---------------- the player's standard phone (after M2: easy mode off) ---------------- */
  { id: 'std', query: 'jump=M2', setup: async (H) => { await H.cards(15000); await H.sleep(1500); await H.home(); }, steps: [
    { name: 'home', run: async (H, shot) => { await H.home(); await shot(); } },
    { name: 'folder', run: async (H, shot) => { await H.tap('home.folder', { after: 900 }); await shot(); await H.tapIf('home.folder.close', 800, 600); } },
    { name: 'qs', run: async (H, shot) => { await H.ev(() => { const s = document.getElementById('statusbar'); if (s) s.click(); }); await H.sleep(900); await shot(); await H.page.keyboard.press('Escape'); await H.sleep(500); } },
    { name: 'phone_pad', run: async (H, shot) => { await H.app('phone'); await shot(); } },
    { name: 'phone_recent', run: async (H, shot) => { await H.tap('phone.tab:recent', { after: 900 }); await shot(); } },
    { name: 'phone_contacts', run: async (H, shot) => { await H.tap('phone.tab:contacts', { after: 900 }); await shot(); } },
    { name: 'phone_menu', run: async (H, shot) => { await H.tap('phone.menu', { after: 800 }); await shot(); } },
    { name: 'rec_list', run: async (H, shot) => { await H.tap('phone.menu.rec', { after: 1100 }); await shot(); } },
    { name: 'rec_player', run: async (H, shot) => { await H.tap('rec.item:sea0333', { after: 1300 }); await shot(); } },
    { name: 'rec_more', run: async (H, shot) => { await H.tap('rec.more', { after: 800 }); await shot(); } },
    { name: 'rec_text', run: async (H, shot) => { await H.tap('rec.more.text', { after: 1200 }); await shot('loading'); await H.waitFor('rec.line:1', 20000).catch(() => {}); await H.sleep(1500); await shot(); } },
    { name: 'blocked_calls', run: async (H, shot) => { await H.home(); await H.app('phone'); await H.tap('phone.menu', { after: 700 }); await H.tap('phone.menu.block', { after: 1100 }); await shot('menu'); await H.tap('block.calls', { after: 1100 }); await shot(); } },
    { name: 'blocked_msgs', run: async (H, shot) => { await H.back(); await H.tapIf('block.msgs', 1500, 1100); await shot(); } },
    { name: 'sms_list', run: async (H, shot) => { await H.app('sms'); await shot(); } },
    { name: 'sms_thread', run: async (H, shot) => { await H.tap('sms.thread:kang', { after: 1200 }); await shot(); } },
    { name: 'talk_list', run: async (H, shot) => { await H.app('talk'); await shot(); } },
    { name: 'talk_sea', run: async (H, shot) => { await H.tap('talk.thread:sea', { after: 1400 }); await shot(); } },
    { name: 'talk_jimin', run: async (H, shot) => { await H.back(); await H.tap('talk.thread:jimin', { after: 1400 }); await shot(); } },
    { name: 'moim', run: async (H, shot) => { await H.app('moim'); await shot(); } },
    { name: 'gallery', run: async (H, shot) => { await H.app('gallery'); await shot(); } },
    { name: 'gallery_albums', run: async (H, shot) => { await H.tap('gallery.tab:albums', { after: 900 }); await shot(); } },
    { name: 'gallery_shared', run: async (H, shot) => { await H.tap('gallery.album:shared', { after: 1200 }); await shot(); } },
    { name: 'gallery_members', run: async (H, shot) => { await H.tap('gallery.more', { after: 800 }); await H.tapIf('gallery.members', 1500, 1000); await shot(); } },
    { name: 'viewer', run: async (H, shot) => { await H.back(); await H.tapIf('gallery.photo:1130', 1500, 1300); await shot(); await H.tapIf('viewer.info', 1500, 1000); await shot('info'); } },
    { name: 'settings', run: async (H, shot) => { await H.app('settings'); await shot(); } },
    { name: 'settings_display', run: async (H, shot) => { await H.tap('settings.row:display', { after: 900 }); await shot(); await H.tapIf('settings.row:display.easy', 1500, 900); await shot('easy'); } },
    { name: 'settings_notif', run: async (H, shot) => { await H.home(); await H.app('settings'); await H.tap('settings.row:notif', { after: 900 }); await shot(); await H.tapIf('settings.row:dnd', 1500, 900); await shot('dnd'); } },
    { name: 'calendar', run: async (H, shot) => { await H.app('calendar'); await shot(); } },
    { name: 'clock', run: async (H, shot) => { await H.app('clock'); await shot(); } },
    { name: 'mail', run: async (H, shot) => { await H.home(); await H.tap('home.folder', { after: 900 }); await H.tap('home.app:mail', { after: 1200 }); await shot(); } },
    { name: 'browser', run: async (H, shot) => { await H.home(); await H.tap('home.folder', { after: 900 }); await H.tap('home.app:browser', { after: 1200 }); await shot(); } },
    { name: 'memo', run: async (H, shot) => { await H.home(); await H.tap('home.folder', { after: 900 }); await H.tap('home.app:memo', { after: 1200 }); await shot(); } },
    { name: 'voicerec', run: async (H, shot) => { await H.home(); await H.tap('home.folder', { after: 900 }); await H.tap('home.app:voicerec', { after: 1200 }); await shot(); } },
    { name: 'files', run: async (H, shot) => { await H.home(); await H.tap('home.folder', { after: 900 }); await H.tap('home.app:files', { after: 1200 }); await shot(); } },
    { name: 'weather', run: async (H, shot) => { await H.home(); await H.tap('home.folder', { after: 900 }); await H.tap('home.app:weather', { after: 1200 }); await shot(); } },
    { name: 'rec_item_more', run: async (H, shot) => { await H.home(); await H.app('phone'); await H.tap('phone.menu', { after: 700 }); await H.tap('phone.menu.rec', { after: 1100 }); await H.tap('rec.item.more:sea0333', { after: 900 }); await shot(); await H.page.keyboard.press('Escape'); await H.sleep(400); } },
    { name: 'call_screen', run: async (H, shot) => { await H.home(); await H.app('phone'); await H.tapIf('phone.tab:pad', 1200, 600); for (const d of ['0', '1', '0']) await H.tapIf('dial.key:' + d, 800, 150); await H.tapIf('dial.call', 1200, 1800); await shot(); await H.tapIf('call.end', 1500, 900); } },
    { name: 'contact', run: async (H, shot) => { await H.home(); await H.app('phone'); await H.tap('phone.tab:contacts', { after: 900 }); await tapFirst(H, 'phone.contact:', 1000); await shot(); } },
    { name: 'call_detail', run: async (H, shot) => { await H.home(); await H.app('phone'); await H.tap('phone.tab:recent', { after: 900 }); await tapFirst(H, 'phone.recent.info:', 1000); await shot(); } },
    { name: 'sms_menu', run: async (H, shot) => { await H.home(); await H.app('sms'); await H.tap('sms.menu', { after: 800 }); await shot(); await H.page.keyboard.press('Escape'); await H.sleep(300); } },
    { name: 'banner', run: async (H, shot) => { await H.home(); await H.ev(() => window.haru.time(12)); const t0 = Date.now(); while (Date.now() - t0 < 40000 && !(await H.count('banner:N01'))) await H.sleep(400); await H.ev(() => window.haru.time(1)); await H.sleep(500); await shot(); } },
    { name: 'notif_panel', run: async (H, shot) => { await H.ev(() => { const s = document.getElementById('statusbar'); if (s) s.click(); }); await H.sleep(900); await shot(); await H.page.keyboard.press('Escape'); await H.sleep(500); } },
    { name: 'pause', run: async (H, shot) => { await H.home(); await H.tap('statusbar.pause', { after: 1000 }); await shot(); await H.tapIf('pause.resume', 800, 600); } },
    { name: 'show_card', run: async (H, shot) => { await H.home(); await H.app('phone'); await H.tap('phone.menu', { after: 700 }); await H.tap('phone.menu.block', { after: 1100 }); await H.tap('block.calls', { after: 1100 }); await shot('btn'); await H.tapIf('show.btn', 1500, 1800); await shot('card'); await H.cards(25000); } },
    { name: 'camera', run: async (H, shot) => { await H.app('camera'); await H.sleep(1500); await shot(); } },
    { name: 'notebook', run: async (H, shot) => { await H.home(); await H.tap('nb.fab', { after: 900 }); await shot(); await H.tapIf('nb.close', 800, 500); } },
  ] },

  /* ---------------- media apps on the standard phone, deeper screens (owner: media polish) ---------------- */
  { id: 'md3', query: 'jump=M2', setup: async (H) => { await H.cards(15000); await H.sleep(1500); await H.home(); }, steps: [
    { name: 'gallery', run: async (H, shot) => { await H.app('gallery'); await H.sleep(500); await shot(); await scrollApp(H, 1400); await H.sleep(500); await shot('scrolled'); } },
    { name: 'albums', run: async (H, shot) => { await H.tap('gallery.tab:albums', { after: 900 }); await shot(); } },
    { name: 'shared', run: async (H, shot) => { await H.tap('gallery.album:shared', { after: 1200 }); await shot(); } },
    { name: 'members', run: async (H, shot) => { await H.tap('gallery.avatars', { after: 1000 }); await shot(); await H.tap('gallery.member:sea', { after: 1000 }); await shot('detail'); await H.back(); await H.back(); } },
    { name: 'menu', run: async (H, shot) => { await H.tap('gallery.more', { after: 800 }); await shot(); await H.tap('gallery.activity', { after: 1000 }); await shot('activity'); await H.tap('gallery.act:4', { after: 1000 }); await shot('deleted'); await H.back(); await H.back(); } },
    { name: 'albuminfo', run: async (H, shot) => { await H.tap('gallery.more', { after: 800 }); await H.tap('gallery.albuminfo', { after: 1000 }); await shot(); await H.back(); } },
    { name: 'viewer', run: async (H, shot) => { await H.tap('gallery.photo:0317', { after: 1300 }); await shot(); await H.tap('viewer.info', { after: 900 }); await shot('info'); await H.tap('viewer.info', { after: 600 }); } },
    { name: 'calendar', run: async (H, shot) => { await H.app('calendar'); await shot(); await tapFirst(H, 'cal.event:', 1000); await shot('event'); await H.back(); await H.tap('cal.prev', { after: 600 }); await shot('dec'); } },
    { name: 'clock', run: async (H, shot) => { await H.app('clock'); await shot(); await H.tap('clock.tab:world', { after: 800 }); await shot('world'); await H.tap('clock.tab:sw', { after: 800 }); await shot('sw'); await H.tap('clock.tab:timer', { after: 800 }); await shot('timer'); await H.tap('clock.tab:alarm', { after: 600 }); await tapFirst(H, 'clock.alarm:', 900); await shot('detail'); } },
    { name: 'mail', run: async (H, shot) => { await H.home(); await H.tap('home.folder', { after: 900 }); await H.tap('home.app:mail', { after: 1200 }); await shot(); await H.tap('mail.item:shop', { after: 1000 }); await shot('view'); } },
    { name: 'moim', run: async (H, shot) => { await H.app('moim'); await shot(); await H.tap('moim.post:p0123', { after: 1000 }); await shot('post'); } },
    { name: 'files', run: async (H, shot) => { await H.home(); await H.tap('home.folder', { after: 900 }); await H.tap('home.app:files', { after: 1200 }); await shot(); } },
    { name: 'weather', run: async (H, shot) => { await H.home(); await H.tap('home.folder', { after: 900 }); await H.tap('home.app:weather', { after: 1200 }); await shot(); } },
    { name: 'browser', run: async (H, shot) => { await H.home(); await H.tap('home.folder', { after: 900 }); await H.tap('home.app:browser', { after: 1200 }); await shot(); await H.tap('browser.menu', { after: 700 }); await H.tap('browser.history', { after: 900 }); await shot('history'); await H.back(); await H.tap('browser.search', { after: 900 }); await H.ev(() => window.haru.type('해솔빌')); await H.sleep(400); await H.page.keyboard.press('Enter'); await H.sleep(1000); await shot('results'); await H.tapIf('browser.result:0', 1200, 1000); await shot('article'); } },
    { name: 'memo', run: async (H, shot) => { await H.home(); await H.tap('home.folder', { after: 900 }); await H.tap('home.app:memo', { after: 1200 }); await shot(); } },
  ] },

  /* ---------------- the ending side: tail cards, chips, 06:00, credits, check card, hook ---------------- */
  /* ---------------- shell extras (D1): call-screen variants · 설정 search / DND log · notifications in the panel ---------------- */
  { id: 'shell', query: 'jump=M2', setup: async (H) => { await H.cards(15000); await H.sleep(1500); await H.home(); }, steps: [
    { name: 'call_talk', run: async (H, shot) => { await H.home(); await H.ev(() => { window.__c = window.G.phone.callScreen({ name: '세아 💛', kind: 'talk', avatar: 'avatar_sea', script: async (api) => { await api.wait(600); api.connect(); await api.card({ who: '세아', text: '엄마, 나야.' }); await api.card('…'); await api.wait(60000); } }); }); await H.sleep(3800); await shot(); await H.tapIf('call.btn:speaker', 800, 300); await shot('speaker'); await H.tapIf('call.end', 800, 1600); } },
    { name: 'call_big', run: async (H, shot) => { await H.home(); await H.ev(() => { window.G.phone.callScreen({ name: '세아 💛', number: '010-0592-1163', kind: 'cell', big: true, script: async (api) => { await api.wait(800); await api.card('신호가 갑니다.'); await api.wait(60000); } }); }); await H.sleep(3000); await shot(); await H.tapIf('call.end', 800, 1600); } },
    { name: 'call_emerg', run: async (H, shot) => { await H.home(); await H.ev(() => { window.G.phone.callScreen({ name: '112', kind: 'emergency', script: async (api) => { await api.wait(60000); } }); }); await H.sleep(1500); await shot(); await H.tapIf('call.end', 800, 1600); } },
    { name: 'settings_search', run: async (H, shot) => { await H.app('settings'); await H.tap('settings.search', { after: 900 }); await shot('recent'); await H.ev(() => window.haru.type('방해')); await H.sleep(700); await shot(); } },
    { name: 'settings_dndlog', run: async (H, shot) => { await H.app('settings'); await H.tap('settings.row:notif', { after: 900 }); await H.tap('settings.row:dnd', { after: 900 }); await H.tap('settings.row:dnd.log', { after: 1100 }); await shot(); } },
    { name: 'notifs', run: async (H, shot) => { await H.home(); await H.ev(() => window.haru.time(12)); const t0 = Date.now(); while (Date.now() - t0 < 40000 && !(await H.count('banner:N01'))) await H.sleep(400); await H.ev(() => window.haru.time(1)); await H.sleep(500); await shot('banner'); await H.sleep(6000); await H.ev(() => { const s = document.getElementById('statusbar'); if (s) s.click(); }); await H.sleep(900); await shot(); await H.page.keyboard.press('Escape'); await H.sleep(500); await shot('home_badge'); } },
  ] },

  { id: 'late', query: 'jump=END', steps: [
    { name: 'tail', run: async (H, shot) => {
      const seen = {}; const t0 = Date.now();
      const kinds = async () => H.ev(() => ({
        card: !!document.querySelector('[data-qa="card"]'), chips: !!document.querySelector('[data-qa^="chip.opt:"]'), endNext: !!document.querySelector('[data-qa="end.next"]'),
        credits: !!document.querySelector('[data-qa="credits.skip"]'), check: !!document.querySelector('[data-qa="check.continue"]'), hook: !!document.querySelector('[data-qa="hook.home"]'),
        easyHome: !!document.querySelector('[data-qa="easy.home"]') }));
      await H.ev(() => window.haru.time(10));
      while (Date.now() - t0 < 150000) {
        const k = await kinds();
        if (k.hook) { if (!seen.hook) { seen.hook = 1; await H.sleep(1500); await shot('hook'); } break; }
        if (k.check) { if (!seen.check) { seen.check = 1; await H.sleep(900); await shot('check'); } await H.tapIf('check.continue', 1500, 800); continue; }
        if (k.credits) { if (!seen.credits) { seen.credits = 1; await H.sleep(2500); await shot('credits'); } await H.tapIf('credits.skip', 1500, 800); continue; }
        if (await H.ev(() => !!document.querySelector('.fl3-credits')) && !seen.cred2) { seen.cred2 = 1; await H.sleep(3500); await shot('credits2'); }
        if (k.endNext) { if (!seen.endNext) { seen.endNext = 1; await H.sleep(1200); await shot('0600'); } await H.tapIf('end.next', 1500, 800); continue; }
        if (k.chips) {
          const q = await first(H, 'chip.opt:');
          if (q && !seen['chip:' + q]) { seen['chip:' + q] = 1; await H.sleep(700); await shot('chip-' + q.replace(/[^a-z0-9]/gi, '')); }
          if (q) await H.tapIf(q, 1500, 500); await H.tapIf('chip.send', 1500, 800); continue;
        }
        if (k.card) { const n = Object.keys(seen).filter((x) => /^card/.test(x)).length; if (n < 3) { seen['card' + n] = 1; await H.sleep(2200); await shot('card' + n); } await H.tapIf('card.next', 800, 350); continue; }
        await H.sleep(500);
      }
      await H.ev(() => window.haru.time(1));
    } },
  ] },
  /* agent E (flow polish): failure dialog, recap, cold-open "eyes adjusting", pause from the game, credits at rest */
  { id: 'eflow', query: '', steps: [
    { name: 'soundcard', run: async (H, shot) => { await H.waitFor('title.start'); await H.tap('title.start', { after: 1400 }); await H.tap('warn.ok', { after: 1500 }); await H.waitFor('ear.ok'); await H.tap('ear.none', { after: 900 }); await shot(); await H.tap('ear.silent', { after: 900 }); } },
    { name: 'recap', run: async (H, shot) => { await H.tap('ear.start', { after: 2600 }); if (await H.count('recap.skip')) { await shot(); await H.tapIf('recap.skip', 800, 300); } } },
    { name: 'cold', run: async (H, shot) => { await H.ev(() => { const t0 = Date.now(); return new Promise((r) => { const f = () => (document.querySelector('.fl3-cold') || Date.now() - t0 > 8000 ? r() : setTimeout(f, 50)); f(); }); }); await H.sleep(2500); await shot('a'); await H.sleep(2600); await shot('b'); } },
    { name: 'pause', run: async (H, shot) => { await H.waitFor('room.eye', 20000); await H.sleep(2000); await H.ev(() => window.G.scenes.pause()); await H.sleep(900); await shot(); await H.ev(() => { const b = document.querySelector('.fl3-pause-in'); if (b) b.scrollTop = 9999; }); await H.sleep(300); await shot('bottom'); await H.tapIf('pause.resume', 800, 600); } },
  ] },
  { id: 'ecred', query: 'jump=END', steps: [
    { name: 'credits', run: async (H, shot) => {
      await H.ev(() => window.haru.time(10)); const t0 = Date.now();
      while (Date.now() - t0 < 150000 && !(await H.count('credits.skip'))) { if (await H.count('end.next')) { await H.ev(() => window.haru.time(1)); await H.tapIf('end.next', 1500, 400); continue; } await H.tapIf('chip.send', 300, 300); const q = await first(H, 'chip.opt:'); if (q) await H.tapIf(q, 800, 300); await H.tapIf('card.next', 300, 200); await H.sleep(200); }
      await H.ev(() => window.haru.time(1)); await H.sleep(3800); await shot(); await H.tapIf('credits.skip', 1500, 1200); await H.waitFor('check.continue', 8000).catch(() => {}); await H.sleep(1800); await shot('check'); } },
  ] },
  { id: 'hook', query: 'jump=HOOK', steps: [
    { name: 'hook', run: async (H, shot) => { await H.sleep(4000); await shot('a'); await H.sleep(5000); await shot('b'); } },
  ] },
  /* ---------------- module ② callrec (통화 녹음 · 텍스트 변환 · 번호 차단) — every screen + the 06:10 hook cut via the title replay ---------------- */
  { id: 'callrec', query: 'jump=M2', setup: async (H) => { await H.cards(15000); await H.sleep(1500); await H.home(); }, steps: [
    { name: 'list', run: async (H, shot) => { await H.ev(() => G.callrec.open('rec.list')); await H.sleep(900); await shot(); } },
    { name: 'player', run: async (H, shot) => { await H.tap('rec.item:sea0333', { after: 1200 }); await shot(); await H.tap('rec.play', { after: 2600 }); await shot('playing'); await H.tap('rec.play', { after: 500 }); } },
    { name: 'list_playing', run: async (H, shot) => { await H.tap('rec.play', { after: 300 }); await H.back(); await H.sleep(700); await shot(); await H.ev(() => G.callrec.stop()); } },
    { name: 'more', run: async (H, shot) => { await H.tap('rec.item:jimin0123', { after: 1100 }); await H.tap('rec.more', { after: 800 }); await shot(); await H.tap('rec.more.detail', { after: 900 }); await shot('detail'); await H.page.keyboard.press('Escape'); await H.sleep(500); await H.back(); } },
    { name: 'text', run: async (H, shot) => { await H.tap('rec.item.more:sea0333', { after: 800 }); await H.tap('rec.more.text', { after: 900 }); await shot('loading'); await H.waitFor('rec.line:1', 20000); await H.sleep(900); await shot(); await H.tap('rec.line:5', { after: 1700 }); await shot('playing'); await H.tap('rec.mini.play', { after: 400 }); } },
    { name: 'text_long', run: async (H, shot) => { await H.back(); await H.back(); await H.ev(() => G.callrec.open('rec.text', { id: 'kwon0121' })); await H.waitFor('rec.line:0', 20000); await H.sleep(800); await shot(); } },
    { name: 'voice', run: async (H, shot) => { await H.home(); await H.ev(() => G.callrec.open('voice')); await H.sleep(900); await shot(); await H.tap('rec.voice.chip:plain', { after: 600 }); await shot('empty'); } },
    { name: 'settings', run: async (H, shot) => { await H.home(); await H.ev(() => G.callrec.open('settings')); await H.sleep(900); await shot(); await H.tap('callrec.row:rec', { after: 900 }); await shot('rec'); await H.back(); await H.tap('callrec.row:spam', { after: 900 }); await shot('spam'); await H.back(); await H.tap('callrec.row:reject', { after: 900 }); await shot('reject'); await H.back(); await H.tap('callrec.row:ring', { after: 900 }); await shot('ring'); } },
    { name: 'block', run: async (H, shot) => { await H.home(); await H.ev(() => G.callrec.open('block')); await H.sleep(900); await shot(); await H.tap('block.add', { after: 900 }); for (const d of ['0', '1', '0', '5']) await H.tap('block.pad.key:' + d, { after: 120 }); await shot('pad'); await H.tap('block.pad.ok', { after: 900 }); await shot('mine'); await H.tap('block.spam', { after: 900 }); await shot('spam'); await H.back(); } },
    { name: 'calls', run: async (H, shot) => { await H.tap('block.calls', { after: 1000 }); await shot(); await H.tap('block.row:2', { after: 900 }); await shot('number'); await H.back(); } },
    { name: 'msgs', run: async (H, shot) => { await H.back(); await H.tap('block.msgs', { after: 1000 }); await shot(); await H.tap('block.msg:0', { after: 900 }); await shot('msg'); } },
    { name: 'hookcut', run: async (H, shot) => { await H.ev(() => { const n = document.createElement('div'); n.id = 'crhk'; n.style.cssText = 'position:fixed;left:20px;top:80px;width:240px;height:500px;z-index:9999;overflow:hidden;border-radius:18px;background:#000'; document.body.appendChild(n); const r = G.callrec.renderBlockedMsgs(n, { hook: true }); window.__crhk = r; }); await H.sleep(400); await shot('a'); await H.ev(() => window.__crhk.push()); await H.sleep(900); await shot('b'); await H.ev(() => document.getElementById('crhk').remove()); } },
  ] },
  { id: 'crhook', query: 'jump=HOOK', steps: [
    { name: 'replay', run: async (H, shot) => { await H.sleep(2500); await H.tap('title.hookReplay', { after: 4300 }); await shot('a'); await H.sleep(1600); await shot('b'); } },
  ] },
];
