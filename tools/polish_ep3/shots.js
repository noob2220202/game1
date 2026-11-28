/* =========================================================
 * tools/polish_ep3/shots.js — take the inventory screenshots (ep3 + the closest ep2 screens).
 *   node tools/polish_ep3/shots.js --ep=3 --size=390x844 --ts=1 --out=work/polish/before [--group=easy,std] [--only=regex] [--dsf=2]
 * Output: <out>/ep<N>_<size>_ts<ts>/<name>.png (name = group.step)
 * ========================================================= */
'use strict';
const path = require('path');
const fs = require('fs');
const L = require('./lib');

const ARG = L.parseArgs(process.argv);
const EP = String(ARG.ep || 3);
const SIZE = ARG.size || '390x844';
const TS = Number(ARG.ts || 1);
const DSF = Number(ARG.dsf || process.env.SHOT_DSF || 1);
const ROOT = path.resolve(__dirname, '..', '..');
const OUT = path.resolve(ROOT, ARG.out || 'work/polish/shots', `ep${EP}_${SIZE}_ts${TS}`);
const ONLY = ARG.only ? new RegExp(ARG.only) : null;
const GROUPS = ARG.group ? String(ARG.group).split(',') : null;

const defs = require(EP === '3' ? './scenes_ep3.js' : './scenes_ep2.js');

(async () => {
  const browser = await L.chromium.launch();
  const summary = [];
  for (const g of defs.groups) {
    if (GROUPS && !GROUPS.includes(g.id)) continue;
    const H = await L.openGroup(browser, { size: SIZE, dsf: DSF, ts: TS, out: OUT, prefix: '' });
    H.group = g.id;
    const t0 = Date.now();
    try {
      await L.gotoEp(H, EP, g.query || '');
      if (g.setup) await g.setup(H);
      await H.setTs(TS);
      await H.sleep(500);
      for (const st of g.steps) {
        const name = g.id + '.' + st.name;
        if (ONLY && !ONLY.test(name)) continue;
        try {
          H.prefix = '';
          const before = H.shots.length;
          await st.run(H, (suffix) => H.shot(name + (suffix ? '-' + suffix : '')));
          if (H.shots.length === before) await H.shot(name);   // step did not shoot itself
          if (ARG.audit) { const a = await H.audit(); if (a.overflowX.length || a.small.length) summary.push({ name, ...a }); }
        } catch (e) {
          console.log(`  ✗ ${name}: ${e.message.split('\n')[0].slice(0, 160)}`);
          await H.shot(name + '.FAILED').catch(() => {});
          try { await H.home(); } catch (e2) {}
        }
      }
    } catch (e) {
      console.log(`group ${g.id} failed: ${e.message.split('\n')[0]}`);
    }
    console.log(`group ${g.id}: ${H.shots.length} shots, ${((Date.now() - t0) / 1000).toFixed(0)}s, errors: ${H.errs.length}${H.errs.length ? ' ' + H.errs.slice(0, 3).join(' | ') : ''}`);
    await H.close();
  }
  await browser.close();
  if (summary.length) fs.writeFileSync(path.join(OUT, '_audit.json'), JSON.stringify(summary, null, 1));
})();
