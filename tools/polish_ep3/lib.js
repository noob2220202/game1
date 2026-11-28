/* =========================================================
 * tools/polish_ep3/lib.js — screenshot harness for the ep3 polish pass (not a QA gate; it only takes pictures).
 *
 * Reaches screens through data-qa taps and (debug only) window.haru.jump; shoots at 390x844 / 360x640, text size 1 / 1.3.
 * Needs a static server on the repo root (python3 -m http.server 8080) because file:// has no AI voice files, and Playwright.
 * Clean pictures: ?debug=1&app=1 (window.haru present, no debug visuals on screen).
 *   env SHOT_BASE=http://127.0.0.1:8080   env SHOT_DSF=1|2
 * ========================================================= */
'use strict';
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');

const BASE = process.env.SHOT_BASE || 'http://127.0.0.1:8080';
const SIZES = { '390x844': { width: 390, height: 844 }, '360x640': { width: 360, height: 640 } };

function parseArgs(argv) {
  return Object.fromEntries(argv.slice(2).map((a) => { const m = /^--([^=]+)(?:=(.*))?$/.exec(a); return m ? [m[1], m[2] === undefined ? true : m[2]] : [a, true]; }));
}

async function newCtx(browser, size, dsf) {
  const ctx = await browser.newContext({ viewport: SIZES[size], deviceScaleFactor: dsf || 1, isMobile: true, hasTouch: true, locale: 'ko-KR', timezoneId: 'Asia/Seoul' });
  await ctx.route(/^https:\/\/cdn\.jsdelivr\.net\//, (r) => r.fulfill({ status: 200, contentType: 'text/css; charset=utf-8', body: '/* local font */' }));
  return ctx;
}

/** one page + helper bag for a group of shots */
async function openGroup(browser, o) {
  const ctx = await newCtx(browser, o.size, o.dsf);
  if (o.init) await ctx.addInitScript(o.init);
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push('PAGEERROR ' + (e.stack || e.message).slice(0, 300)));
  page.on('console', (m) => { if (m.type() === 'error' && !/jsdelivr|ERR_TUNNEL/.test(m.text())) errs.push('CONSOLE ' + m.text().slice(0, 200)); });
  const sleep = (ms) => page.waitForTimeout(ms);
  const sel = (v) => `[data-qa="${v}"]:visible`;
  const loc = (v) => page.locator(sel(v)).last();
  const H = { page, ctx, errs, sleep, sel, loc, shots: [], out: o.out, prefix: o.prefix || '', ts: o.ts || 1 };
  H.ev = (fn, arg) => page.evaluate(fn, arg);
  H.visible = (v) => loc(v).isVisible().catch(() => false);
  H.count = (v) => page.locator(`[data-qa="${v}"]:visible`).count();
  H.tap = async (v, op) => {
    op = op || {};
    const l = loc(v);
    await l.waitFor({ state: 'visible', timeout: op.timeout || 12000 });
    await l.scrollIntoViewIfNeeded({ timeout: 2500 }).catch(() => {});
    await l.click({ timeout: op.timeout || 12000, position: op.position });
    await sleep(op.after == null ? 600 : op.after);
  };
  H.tapIf = async (v, ms, after) => { try { await H.tap(v, { timeout: ms || 1200, after }); return true; } catch (e) { return false; } };
  H.tapText = async (text, op) => {
    op = op || {};
    const l = page.getByText(text, { exact: !!op.exact }).locator('visible=true').last();
    await l.waitFor({ state: 'visible', timeout: op.timeout || 8000 });
    await l.click({ timeout: op.timeout || 8000 });
    await sleep(op.after == null ? 600 : op.after);
  };
  H.flags = () => H.ev(() => (window.haru && window.haru.flags ? window.haru.flags() : []));
  H.flag = (f) => H.ev((f) => !!(window.G && G.flag && G.flag(f)), f);
  H.setTs = (ts) => H.ev((ts) => {
    if (!window.G) return; G.settings = G.settings || {}; G.settings.textSize = ts;
    document.documentElement.style.setProperty('--ts', String(ts));
    ['stage', 'phone', 'screen'].forEach((id) => { const n = document.getElementById(id); if (n) n.style.setProperty('--ts', String(ts)); });
    if (G.easy && G.easy._applyScale) G.easy._applyScale();
  }, ts);
  H.waitFor = async (v, ms) => { await loc(v).waitFor({ state: 'visible', timeout: ms || 12000 }); };
  H.waitFlag = async (f, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 20000)) { if (await H.flag(f)) return true; await sleep(250); } throw new Error('flag timeout ' + f); };
  H.cards = async (maxMs) => {
    const t0 = Date.now(); await sleep(250);
    while (Date.now() - t0 < (maxMs || 40000)) {
      if (!(await page.locator('[data-qa="card"]').count())) return true;
      if (await page.locator('[data-qa^="chip.opt:"]:visible').count()) return 'chips';
      const n = page.locator('[data-qa="card.next"]:visible').last();
      if (await n.count()) { try { await n.click({ timeout: 1200 }); } catch (e) {} }
      await sleep(400);
    }
    return false;
  };
  H.home = async () => {
    for (let i = 0; i < 4; i++) {
      if (await H.visible('home.folder.close')) await H.tapIf('home.folder.close', 800, 500);
      if (await H.visible('viewer.close')) { await H.tapIf('viewer.close', 800, 500); continue; }
      if (await H.visible('room.close')) { await H.tapIf('room.close', 800, 600); continue; }
      const onHome = await H.ev(() => { const h = document.getElementById('home'); return !!(h && (h.dataset.scr === 'easy.home' || h.querySelector('[data-qa^="home.app:"]')) && !document.querySelector('#app-stack > *')); });
      if (onHome) return true;
      await H.tapIf('home.bar', 1200, 700);
    }
    return false;
  };
  H.back = async () => { if (await H.visible('viewer.close')) return H.tapIf('viewer.close', 800, 500); if (await H.visible('nav.back')) return H.tapIf('nav.back', 800, 500); await page.keyboard.press('Escape'); await sleep(450); };
  H.app = async (id) => { await H.home(); await H.tap('home.app:' + id, { after: 1100 }); };
  H.shot = async (name, op) => {
    op = op || {};
    await sleep(op.wait == null ? 350 : op.wait);
    const f = path.join(H.out, (H.prefix ? H.prefix + '_' : '') + name + '.png');
    fs.mkdirSync(path.dirname(f), { recursive: true });
    try { await page.screenshot({ path: f }); H.shots.push(f); } catch (e) { console.log('  shot failed', name, e.message.slice(0, 100)); }
    return f;
  };
  /** measurements for the screen on top: overflow + tap targets < 44 px (touch only) */
  H.audit = () => H.ev(() => {
    const out = { overflowX: [], small: [] };
    const root = document.getElementById('phone') || document.body;
    const vw = window.innerWidth;
    const vis = (e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && Number(cs.opacity) > 0.05; };
    root.querySelectorAll('button, [role="button"], a, [data-qa]').forEach((e) => {
      if (!vis(e)) return;
      const r = e.getBoundingClientRect();
      if (r.right > vw + 1 || r.left < -1) out.overflowX.push((e.getAttribute('data-qa') || e.className || e.tagName).toString().slice(0, 40));
      const qa0 = e.getAttribute('data-qa') || '';
      if (/^(home\.bar|nb\.fab|home\.widget\.date|room\.spot:|room\.close|easy\.toggle|easy\.gate\.switch|settings\.toggle:|clock\.toggle:)/.test(qa0)) return;   // hit areas extended by ::before (drawn size smaller on purpose)
      const t = e.tagName === 'BUTTON' || e.getAttribute('role') === 'button' || e.tagName === 'A';
      if (t && (r.width < 43.5 || r.height < 43.5) && r.bottom > 0 && r.top < innerHeight) out.small.push((e.getAttribute('data-qa') || e.className || e.tagName).toString().slice(0, 40) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height));
    });
    return out;
  });
  H.close = async () => { try { await ctx.close(); } catch (e) {} };
  return H;
}

async function gotoEp(H, ep, query) {
  const url = `${BASE}/ep${ep}/index.html?debug=1&app=1${query ? '&' + query : ''}`;
  await H.page.goto(url, { waitUntil: 'load' });
  await H.sleep(1800);
}

module.exports = { chromium, SIZES, BASE, parseArgs, openGroup, gotoEp, newCtx };
