/* =========================================================
 * tools/qa/_cdn_stub.js — optional sandbox helper for the QA drivers (portability only; no check is loosened).
 *
 * The games load Pretendard from cdn.jsdelivr.net. Where that host is unreachable (a locked-down CI / cloud sandbox) Chromium reports
 * the stylesheet as a failed request + console error and the drivers' "0 failed requests / 0 console errors" rule trips for a reason
 * that has nothing to do with the game. With QA_CDN_STUB=1 the driver answers that one host locally (an empty stylesheet — the
 * font family 'Pretendard Variable' is installed on the machine instead) so the rest of the network rules stay exactly as strict.
 * Unset (the default) → this is a no-op and the drivers behave exactly as before.
 *   usage in a driver:  await require('./_cdn_stub')(ctx);   right after browser.newContext(...)
 * ========================================================= */
'use strict';
module.exports = async function stubCdn(ctx) {
  if (!process.env.QA_CDN_STUB || !ctx || !ctx.route) return ctx;
  await ctx.route(/^https:\/\/cdn\.jsdelivr\.net\//, (route) => route.fulfill({ status: 200, contentType: 'text/css; charset=utf-8', body: '/* QA_CDN_STUB: cdn.jsdelivr.net answered locally */' }));
  return ctx;
};
