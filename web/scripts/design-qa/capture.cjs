// Design reference capture: DOM JSON + desktop/mobile full-page screenshots per page.
// ROLE=superadmin (default) -> $QA_OUT/ref ; ROLE=group -> $QA_OUT/group/ref
const { PW, R, designUrl, QA_OUT, designGo } = require('./roles.cjs');
const { chromium } = require(PW);
const fs = require('fs');
const OUT = QA_OUT + '/' + R.refDir; fs.mkdirSync(OUT, { recursive: true });
const PAGES = Object.keys(R.pages);
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  for (const [w,h,tag] of [[1440,900,'d'],[375,812,'m']]) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    p.on('pageerror', e => console.log('ERR', e.message));
    await p.goto(designUrl);
    await p.waitForTimeout(800);
    for (const pg of PAGES) {
      await designGo(p, pg);
      await p.waitForTimeout(1500);
      if (tag === 'd') {
        const html = await p.evaluate(() => { const o = s => document.querySelector(s)?.outerHTML ?? null; return { content: o('#content'), sidebar: o('#sidebar'), topbar: o('.topbar'), ticker: o('#ticker'), bnav: o('#bnav'), footer: o('.footer'), bodyClass: document.body.className }; });
        fs.writeFileSync(`${OUT}/${pg}.json`, JSON.stringify(html, null, 1));
      }
      await p.screenshot({ path: `${OUT}/${pg}-${tag}.png`, fullPage: true });
      console.log('captured', pg, tag);
    }
    await p.close();
  }
  await b.close();
})();
