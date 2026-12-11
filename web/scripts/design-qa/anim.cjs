// Running animations right after sidebar navigation (design vs app). ROLE=superadmin (default) | group.
const { PW, R, designUrl, appLogin } = require('./roles.cjs');
// The app samples 120ms after its route has actually swapped (#content h1 changed + URL matches), so dev-server
// compile latency does not show up as missing animations.
const { chromium } = require(PW);
const MAP = R.labels;
const first = Object.keys(MAP)[0];
const collect = `() => { const m = {}; document.getAnimations().forEach(a => { const t = a.effect && a.effect.target; if(!t) return;
  const cls = (t.getAttribute('class')||'').split(/\\s+/).filter(Boolean).slice(0,2).join('.');
  const k = t.tagName.toLowerCase()+(cls?'.'+cls:'')+' :: '+(a.animationName || ('transition:'+a.transitionProperty));
  m[k]=(m[k]||0)+1; }); return m; }`;
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  const ctx = await b.newContext({ viewport:{width:1440,height:900} });
  const d = await ctx.newPage();
  await d.goto(designUrl); await d.waitForTimeout(1500);
  const a = await ctx.newPage();
  await appLogin(a); await a.waitForTimeout(2500);
  // visit every page, then the first page again (re-entry animation)
  for (const pg of [...Object.keys(MAP), first + '#2']) {
    const id = pg.replace('#2',''), label = MAP[id];
    try {
      await d.evaluate(id => { const b = document.querySelector(`.nav-item[data-v="${id}"]`); b.click(); }, id);
      await d.waitForTimeout(120); var D = await d.evaluate(eval(collect));
      const h0 = await a.evaluate(() => document.querySelector('#content h1')?.textContent || '');
      await a.click(`.nav-item[title="${label}"]`, { timeout: 5000 });
      const path = R.base + (R.pages[id] ?? '');
      await a.waitForFunction(([path, h0, same]) => location.pathname === path && document.querySelector('#content h1') && (same || document.querySelector('#content h1').textContent !== h0), [path, h0, pg.endsWith('#2') ], { timeout: 60000, polling: 10 }).catch(() => console.log('   (app route swap not detected)'));
    } catch (e) { console.log('==', pg, 'NAV FAIL', e.message.split('\n')[0]); continue; }
    await a.waitForTimeout(110);
    const A = await a.evaluate(eval(collect));
    const keys = [...new Set([...Object.keys(D), ...Object.keys(A)])].sort();
    const diff = keys.filter(k => (D[k]||0) !== (A[k]||0));
    console.log('==', pg, 'design', Object.values(D).reduce((x,y)=>x+y,0), 'app', Object.values(A).reduce((x,y)=>x+y,0));
    diff.forEach(k => console.log('   ', k, 'design='+(D[k]||0), 'app='+(A[k]||0)));
    await d.waitForTimeout(1500); await a.waitForTimeout(1500);
  }
  await b.close();
})();
