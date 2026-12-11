// Design-only behaviour inventory (developer checklist): for every page of ROLE, list each clickable
// (data-action / onclick / data-change / data-input / form[data-submit]) in #content + #ticker, click each unique
// action on a fresh design load and record what it does: page change, drawer/modal (title + inner actions + forms),
// toasts (title/desc/action), menus, plus toast strings found in the handler source and the page's animations.
// Output: inventory-<page>.json + inventory.md in cwd. ROLE=group node inventory.cjs  [PAGES=gp-ops]
const { PW, R, designUrl, designGo } = require('./roles.cjs');
const { chromium } = require(PW);
const fs = require('fs');
const ONLY = process.env.PAGES ? process.env.PAGES.split(',') : null;
// SETUP: JS run in the design after the page renders (to inventory a sub-view), e.g. SETUP="sgExploreCampus('1-DHA')" TAG=explore
const SETUP = process.env.SETUP || '', TAG = process.env.TAG ? '-' + process.env.TAG : '';
const setup = async p => { if (SETUP) { await p.evaluate(SETUP); await p.waitForTimeout(700); } };
const LIST = `(root) => { const N=s=>(s||'').replace(/\\s+/g,' ').trim(); const out=[];
  const scope = root ? [document.querySelector(root)].filter(Boolean) : [document.querySelector('#content'), document.querySelector('#ticker')].filter(Boolean);
  scope.forEach(sc => sc.querySelectorAll('[data-action],[onclick],[data-change],[data-input],form[data-submit],[onchange],[oninput]').forEach((el,i) => {
    const kind = el.matches('form[data-submit]') ? 'submit' : el.dataset.action ? 'action' : el.dataset.change ? 'change' : el.dataset.input ? 'input' : el.hasAttribute('onclick') ? 'onclick' : el.hasAttribute('onchange') ? 'onchange' : 'oninput';
    const key = kind==='submit' ? el.dataset.submit : kind==='action' ? el.dataset.action : kind==='change' ? el.dataset.change : kind==='input' ? el.dataset.input : N(el.getAttribute(kind)).slice(0,70);
    out.push({ kind, key, v: el.dataset.v ?? null, id: el.dataset.id ?? null, tag: el.tagName.toLowerCase(), cls: el.className && el.className.baseVal===undefined ? N(el.className).split(' ').slice(0,3).join('.') : '',
      text: N(el.innerText||el.value||'').slice(0,50), title: el.getAttribute('title') || el.getAttribute('aria-label') || '', region: sc.id, disabled: !!el.disabled,
      sel: kind==='action' ? '[data-action="'+el.dataset.action+'"]' + (el.dataset.v!=null ? '[data-v="'+CSS.escape(el.dataset.v)+'"]' : '') + (el.dataset.id!=null ? '[data-id="'+CSS.escape(el.dataset.id)+'"]' : '') : null,
      idx: [...sc.querySelectorAll('[onclick]')].indexOf(el) }); }));
  return out; }`;
const STATE = `(k) => { const N=s=>(s||'').replace(/\\s+/g,' ').trim();
  const dr=document.querySelector('#drawer'), md=document.querySelector('#modal');
  const inner = el => el ? [...el.querySelectorAll('[data-action],button[type=submit],form[data-submit],[onclick],[onchange],[oninput],[data-change],[data-input]')].map(x => x.matches('form[data-submit]') ? 'form:'+x.dataset.submit : (x.dataset.action ? x.dataset.action+(x.dataset.v!=null?'='+x.dataset.v:'') : x.dataset.change ? 'change:'+x.dataset.change : x.dataset.input ? 'input:'+x.dataset.input : x.getAttribute('onclick') ? 'onclick:'+N(x.getAttribute('onclick')).slice(0,50) : x.getAttribute('onchange') ? 'onchange:'+N(x.getAttribute('onchange')).slice(0,50) : x.getAttribute('oninput') ? 'oninput:'+N(x.getAttribute('oninput')).slice(0,50) : 'submit')+' "'+N(x.innerText).slice(0,30)+'"') : [];
  const ovSrc = el => el ? [...el.querySelectorAll('form[data-submit],[onclick]')].map(x => x.dataset.submit || x.getAttribute('onclick')) : [];
  return { page: ui.page[k], drawer: dr && dr.classList.contains('open') ? N(dr.querySelector('#drawer-title, h2, h3')?.innerText) || '(untitled)' : null,
    drawerTabs: dr && dr.classList.contains('open') ? [...dr.querySelectorAll('.dtab')].map(t=>N(t.innerText)) : [],
    drawerActions: dr && dr.classList.contains('open') ? [...new Set(inner(dr))] : [],
    modal: md && md.classList.contains('open') ? N(md.querySelector('#modal-title, h2, h3')?.innerText) || '(untitled)' : null,
    modalActions: md && md.classList.contains('open') ? [...new Set(inner(md))] : [],
    ovKeys: [...new Set([...(dr && dr.classList.contains('open') ? ovSrc(dr) : []), ...(md && md.classList.contains('open') ? ovSrc(md) : [])])],
    toasts: [...document.querySelectorAll('#toasts .toast')].map(t => ({kind:[...t.classList].filter(c=>c!=='toast')[0], title:N(t.querySelector('.t-title')?.innerText), desc:N(t.querySelector('.t-desc')?.innerText), act:N(t.querySelector('.t-act')?.innerText)})),
    menus: [...document.querySelectorAll('.menu.open')].map(m => m.id || m.className), cmdk: !document.querySelector('#cmdk')?.hidden,
    savebar: document.querySelector('#savebar')?.classList.contains('show'), scrollY: window.scrollY, hash: location.hash,
    contentSig: N(document.querySelector('#content')?.innerText).length }; }`;
// toast strings reachable from a handler (1 level of called global functions)
const SRC = `(key) => { const seen=new Set(), out=new Set(); const grab = src => { const re=/toast\\(\\s*(\`[^\`]*\`|'[^']*'|"[^"]*")/g; let m; while((m=re.exec(src))) out.add(m[1].slice(1,-1)); };
  const SKIP=['toast','render','esc','icon','$','$$','closeModal','closeDrawer','if','for','while','switch','return','function','catch','String','Number','Math','Object','Array','JSON','setTimeout','requestAnimationFrame','map','filter','forEach','find','some','reduce','join','slice','replace','push','includes','test','match','querySelector','querySelectorAll','getElementById','trim','toLowerCase','toUpperCase','padStart','toFixed','toLocaleString','sort','indexOf','splice','assign','keys','values','entries','round','max','min','floor','ceil'];
  const walkFn = (s, depth) => { grab(s); if(depth>=2) return; (s.match(/\\b([a-zA-Z_$][\\w$]*)\\(/g)||[]).map(x=>x.slice(0,-1)).forEach(n => { if(seen.has(n)||SKIP.includes(n)) return; seen.add(n); try { const f = window[n] || (0,eval)(n); if(typeof f==='function') walkFn(f.toString(), depth+1); } catch(e){} }); };
  const fn = (typeof A!=='undefined' && A[key]) || (typeof CH!=='undefined' && CH[key]) || (typeof IN!=='undefined' && IN[key]) || (typeof SUB!=='undefined' && SUB[key]);
  if(fn) walkFn(fn.toString(), 0); else if(/\\(/.test(key)) walkFn(key, 0);
  return [...out]; }`;
const ANIM = `() => { const m={}; document.getAnimations().forEach(a => { const t=a.effect&&a.effect.target; if(!t) return; const cls=(t.getAttribute('class')||'').split(/\\s+/).filter(Boolean).slice(0,2).join('.');
  const k=t.tagName.toLowerCase()+(cls?'.'+cls:'')+' :: '+(a.animationName||('transition:'+a.transitionProperty)); m[k]=(m[k]||0)+1; });
  const css={}; document.querySelectorAll('#content *, #ticker *').forEach(el => { const n=getComputedStyle(el).animationName; if(n && n!=='none'){ const cls=(el.getAttribute('class')||'').split(/\\s+/).filter(Boolean).slice(0,2).join('.'); const k=el.tagName.toLowerCase()+(cls?'.'+cls:'')+' :: '+n+' ('+getComputedStyle(el).animationIterationCount+')'; css[k]=(css[k]||0)+1; } });
  return { running: m, cssAnimated: css }; }`;
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  p.on('dialog', d => d.dismiss().catch(()=>{}));
  const fresh = async pg => { await p.goto(designUrl); await p.waitForTimeout(500); await designGo(p, pg); await p.waitForTimeout(900); await setup(p); await p.evaluate(()=>document.querySelectorAll('#toasts .toast').forEach(t=>t.remove())); };
  let md = `# ${R.design} — behaviour inventory${SETUP ? ' (sub-view: ' + SETUP + ')' : ''}\n`;
  for (const pg of Object.keys(R.pages)) {
    if (ONLY && !ONLY.includes(pg)) continue;
    await p.goto(designUrl); await p.waitForTimeout(500);
    await p.evaluate(id => document.querySelector(`.nav-item[data-v="${id}"]`)?.click(), pg); await p.waitForTimeout(130);
    const anim = await p.evaluate(eval(ANIM));
    await p.waitForTimeout(1500);
    await setup(p);
    const animSettled = await p.evaluate(eval(ANIM));
    const els = await p.evaluate(eval(LIST), null);
    const title = await p.evaluate(() => document.querySelector('#content h1, #content .page-title')?.innerText?.trim());
    // unique: action+v (row ids collapse to the first instance)
    const uniq = []; const seenK = new Set();
    const fnOf = e => (e.key.replace(/^event\.stopPropagation\(\);\s*/, '').match(/^([\w$.]+)\(/) || [])[1];
    const fnCount = {}; els.filter(e => e.kind==='onclick').forEach(e => { const f = fnOf(e); if (f) (fnCount[f] ||= new Set()).add(e.key.replace(/^event\.stopPropagation\(\);\s*/, '')); });
    const rowFns = new Set(Object.entries(fnCount).filter(([f, ks]) => ks.size > 3).map(([f]) => f));
    const rowSeen = {};
    for (const e of els) { const k = e.kind+'|'+e.key+'|'+(e.id!=null ? '' : (e.v ?? ''));
      if (e.kind==='onclick' && rowFns.has(fnOf(e))) { const f = fnOf(e), stop = /^event\.stopPropagation/.test(e.key) ? 'btn' : 'row', g = f+'|'+stop; const all = els.filter(x => x.kind==='onclick' && fnOf(x)===f && /^event\.stopPropagation/.test(x.key)===(stop==='btn'));
        if (!rowSeen[g]) { rowSeen[g] = 1; uniq.push({ ...e, count: all.length }); const last = all[all.length-1]; if (last !== e) uniq.push({ ...last, count: all.length, lastRow: true }); } continue; }
      if (seenK.has(k)) continue; seenK.add(k); uniq.push({ ...e, count: els.filter(x => x.kind===e.kind && x.key===e.key).length }); }
    // row actions: also click the last instance (first row is often a demo/persona record)
    for (const e of [...uniq]) { if (e.kind!=='action' || e.id==null) continue; const same = els.filter(x => x.kind==='action' && x.key===e.key && x.id!=null); const last = same[same.length-1]; if (last && last.sel!==e.sel) uniq.push({ ...last, count: same.length, lastRow: true }); }
    const results = [];
    for (const e of uniq) {
      const r = { ...e, src: await p.evaluate(eval(SRC), e.key) };
      if (e.kind === 'action' || e.kind === 'onclick') {
        await fresh(pg);
        const before = await p.evaluate(eval(STATE), R.stateKey);
        try {
          const loc = e.kind==='action' ? p.locator(`#${e.region} ${e.sel}`).first() : p.locator(`#${e.region} [onclick]`).nth(e.idx);
          if (e.kind==='onclick') { await p.evaluate(([reg,i]) => document.querySelectorAll('#'+reg+' [onclick]')[i]?.click(), [e.region, e.idx]); }
          else if (!(await loc.isVisible())) { await p.evaluate(([reg,s]) => document.querySelector('#'+reg+' '+s)?.click(), [e.region, e.sel]); r.hiddenClick = true; }
          else await loc.click({ timeout: 3000 });
          await p.waitForTimeout(700);
          const after = await p.evaluate(eval(STATE), R.stateKey);
          const now = await p.evaluate(eval(LIST), null); const pageKeys = new Set(els.map(x => x.kind+'|'+x.key));
          r.newActions = [...new Set(now.filter(x => !pageKeys.has(x.kind+'|'+x.key)).map(x => x.kind+':'+x.key+(x.v!=null&&x.id==null?'='+x.v:'')+' "'+(x.text||x.title).slice(0,30)+'"'))];
          r.overlayToasts = []; for (const k of after.ovKeys) r.overlayToasts.push(...await p.evaluate(eval(SRC), k)); r.overlayToasts = [...new Set(r.overlayToasts)];
          r.effect = {
            page: after.page !== before.page ? after.page : null, drawer: after.drawer, drawerTabs: after.drawerTabs, drawerActions: after.drawerActions,
            modal: after.modal, modalActions: after.modalActions, toasts: after.toasts, menus: after.menus, cmdk: after.cmdk || null, savebar: after.savebar || null,
            scrolled: after.scrollY !== before.scrollY || null, contentChanged: after.contentSig !== before.contentSig || null, hash: after.hash !== before.hash ? after.hash : null };
        } catch (err) { r.error = err.message.split('\n')[0]; }
      }
      results.push(r);
    }
    fs.writeFileSync(`inventory-${pg}${TAG}.json`, JSON.stringify({ page: pg, title, total: els.length, anim, animSettled, results }, null, 1));
    // markdown
    md += `\n## ${pg} — ${title || ''}  (${els.length} interactive elements, ${uniq.length} unique)\n\n| # | kind | key | v | label | count | effect | toasts (clicked / in handler) |\n|---|---|---|---|---|---|---|---|\n`;
    results.forEach((r, i) => {
      const ef = r.effect || {}; const parts = [];
      if (ef.page) parts.push('→ page ' + ef.page); if (ef.drawer) parts.push('drawer "' + ef.drawer + '"' + (ef.drawerTabs?.length ? ' tabs[' + ef.drawerTabs.join('/') + ']' : '')); if (ef.modal) parts.push('modal "' + ef.modal + '"');
      if (ef.menus?.length) parts.push('menu ' + ef.menus.join(',')); if (ef.cmdk) parts.push('cmdk'); if (ef.savebar) parts.push('savebar'); if (ef.scrolled) parts.push('scroll'); if (ef.contentChanged && !ef.page) parts.push('re-render'); if (ef.hash) parts.push('hash ' + ef.hash);
      if (r.error) parts.push('ERR ' + r.error); if (r.hiddenClick) parts.push('(hidden el)'); if (r.lastRow) parts.unshift('[last row]');
      if (r.newActions?.length) parts.push('new: ' + r.newActions.slice(0, 12).join(', ') + (r.newActions.length > 12 ? ' …+' + (r.newActions.length - 12) : ''));
      const t = [...(ef.toasts || []).map(t => `[${t.kind}] ${t.title}${t.desc ? ' — ' + t.desc : ''}${t.act ? ' {' + t.act + '}' : ''}`), ...(r.src || []).map(s => 'src: ' + s)].join('<br>');
      md += `| ${i + 1} | ${r.kind} | \`${r.key}\` | ${r.v ?? ''} | ${(r.text || r.title).replace(/\|/g, '/')} | ${r.count} | ${parts.join('; ').replace(/\|/g, '/')} | ${t.replace(/\|/g, '/')} |\n`;
    });
    const ov = results.filter(r => r.effect && (r.effect.drawer || r.effect.modal));
    if (ov.length) { md += `\n**Overlays (${ov.length})**\n`; ov.forEach(r => { const e = r.effect; md += `- \`${r.key}${r.v!=null?'='+r.v:''}\` → ${e.drawer ? 'drawer "' + e.drawer + '"' + (e.drawerTabs.length ? ' tabs[' + e.drawerTabs.join('/') + ']' : '') : 'modal "' + e.modal + '"'}; inner: ${(e.drawer ? e.drawerActions : e.modalActions).join(', ')}${r.overlayToasts?.length ? '; toasts: ' + r.overlayToasts.map(t => '"' + t + '"').join(', ') : ''}\n`; }); }
    md += `\n**Animations on entry (running @130ms)**: ${Object.entries(anim.running).map(([k, v]) => k + ' ×' + v).join('; ') || 'none'}\n`;
    md += `\n**CSS-animated elements after settle**: ${Object.entries(animSettled.cssAnimated).map(([k, v]) => k + ' ×' + v).join('; ') || 'none'}\n`;
    console.log('inventory', pg, els.length, 'elements', uniq.length, 'unique', ov.length, 'overlays');
  }
  fs.writeFileSync(`inventory${TAG}.md`, md);
  if (errs.length) { console.log('DESIGN PAGE ERRORS', errs.length); [...new Set(errs)].slice(0, 10).forEach(e => console.log(' ', e)); }
  await b.close();
})();
