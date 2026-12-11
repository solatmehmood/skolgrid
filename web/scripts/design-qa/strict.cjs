// Page strict diff (tag + class + text + icon) per region. ROLE=superadmin (default) | group.
// Optional: PAGES=gp-overview,gp-campus to limit; SHOTS=1 to also save app screenshots (desktop + mobile).
const { PW, R, designUrl, designGo, appLogin, appUrl, WALK } = require('./roles.cjs');
const { chromium } = require(PW);
const fs=require('fs'); const {execSync}=require('child_process');
const walk = WALK(false);
const ONLY = process.env.PAGES ? process.env.PAGES.split(',') : null;
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  const ctx = await b.newContext({ viewport:{width:1440,height:900} });
  const a = await ctx.newPage();
  const errs = []; a.on('pageerror', e => errs.push('PAGEERR '+e.message.slice(0,200)));
  await appLogin(a);
  for (const pg of Object.keys(R.pages)) {
    if (ONLY && !ONLY.includes(pg)) continue;
    const d = await ctx.newPage();
    await d.goto(designUrl); await d.waitForTimeout(400);
    await designGo(d, pg); await d.waitForTimeout(1800);
    try { await a.goto(appUrl(pg), { timeout: 90000 }); } catch (e) { console.log(pg.padEnd(12), 'APP LOAD FAIL', e.message.split('\n')[0]); await d.close(); continue; }
    await a.waitForTimeout(2600);
    for (const sel of R.regions) {
      const A1 = await d.evaluate(eval(walk), sel), B1 = await a.evaluate(eval(walk), sel);
      const f=`st-${pg}-${sel.replace(/\W/g,'')}`; fs.writeFileSync(f+'-d.txt',A1.join('\n')); fs.writeFileSync(f+'-a.txt',B1.join('\n'));
      let out=''; try{ execSync(`diff ${f}-d.txt ${f}-a.txt`);}catch(e){out=e.stdout.toString();}
      fs.writeFileSync(f+'.diff', out);
      console.log(pg.padEnd(12), sel.padEnd(9), out.split('\n').filter(l=>/^[<>]/.test(l)).length);
    }
    if (process.env.SHOTS) {
      await a.screenshot({ path: `app-${pg}-d.png`, fullPage: true });
      await a.setViewportSize({ width: 375, height: 812 }); await a.waitForTimeout(1800);
      await a.screenshot({ path: `app-${pg}-m.png`, fullPage: true });
      await a.setViewportSize({ width: 1440, height: 900 });
    }
    await d.close();
  }
  // sub-views (#content only). SUBS=0 skips; SUBS=name1,name2 limits.
  for (const [name, pg, djs, clicks, apath] of (process.env.SUBS === '0' ? [] : (R.subviews || []))) {
    if (process.env.SUBS && !process.env.SUBS.split(',').includes(name)) continue;
    const d = await ctx.newPage();
    await d.goto(designUrl); await d.waitForTimeout(400); await designGo(d, pg); await d.waitForTimeout(900);
    await d.evaluate(djs); await d.waitForTimeout(1500);
    try { await a.goto(apath ? require('./roles.cjs').APP + apath : appUrl(pg), { timeout: 90000 }); await a.waitForTimeout(2000); for (const c of clicks) { await a.click(c, { timeout: 6000 }); await a.waitForTimeout(1200); } }
    catch (e) { console.log(name.padEnd(22), 'APP ACTION FAIL', e.message.split('\n')[0]); await d.close(); continue; }
    const A1 = await d.evaluate(eval(walk), '#content'), B1 = await a.evaluate(eval(walk), '#content');
    const f=`st-sub-${name}`; fs.writeFileSync(f+'-d.txt',A1.join('\n')); fs.writeFileSync(f+'-a.txt',B1.join('\n'));
    let out=''; try{ execSync(`diff ${f}-d.txt ${f}-a.txt`);}catch(e){out=e.stdout.toString();}
    fs.writeFileSync(f+'.diff', out);
    console.log(name.padEnd(22), '#content', out.split('\n').filter(l=>/^[<>]/.test(l)).length);
    if (process.env.SHOTS) await a.screenshot({ path: `app-sub-${name}-d.png`, fullPage: true });
    await d.close();
  }
  if (errs.length) { console.log('APP PAGE ERRORS:', errs.length); errs.slice(0,10).forEach(e=>console.log(e)); }
  await b.close();
})();
