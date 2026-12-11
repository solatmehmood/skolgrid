// Click-through smoke + console/page errors. ROLE=superadmin (default) | group.
// ROLE=group TARGET=design runs the same group steps against the locked design (validates the cases themselves).
const { PW, KEY } = require('./roles.cjs');
const { chromium } = require(PW);
const B='http://127.0.0.1:3010';
if (KEY === 'group') { require('./smoke-group.cjs'); return; }
if (KEY === 'admin') { require('./smoke-admin.cjs'); return; }
if (KEY === 'accountant') { require('./smoke-accountant.cjs'); return; }
if (KEY === 'teacher') { require('./smoke-teacher.cjs'); return; }
if (KEY === 'parent') { require('./smoke-parent.cjs'); return; }
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  const p = await (await b.newContext({ viewport:{width:1440,height:900} })).newPage();
  const errs=[]; p.on('pageerror', e => errs.push('PAGEERR '+e.message)); p.on('console', m => { if(m.type()==='error') errs.push('CONSOLE '+m.text().slice(0,200)); });
  const step = async (name, fn) => { try { await fn(); console.log('OK  ', name); } catch(e){ console.log('FAIL', name, e.message.split('\n')[0]); } };
  await p.goto(B+'/login'); await p.fill('input[type=email]','owner@ilmchain.com'); await p.fill('input[type=password]','Ilmchain@2026'); await p.keyboard.press('Enter'); await p.waitForURL(/super-admin/);
  await p.waitForTimeout(1500);
  await step('bell menu opens', async()=>{ await p.click('#bell-wrap .icon-btn'); await p.waitForSelector('#bell-menu.open',{timeout:3000}); await p.mouse.click(700,500); });
  await step('profile menu opens', async()=>{ await p.click('#role-wrap .menu-btn'); await p.waitForSelector('#profile-menu.open',{timeout:3000}); await p.mouse.click(700,500); });
  await step('sidebar collapse', async()=>{ await p.click('.menu-toggle'); await p.waitForFunction(()=>document.body.classList.contains('side-collapsed')); await p.click('.menu-toggle'); });
  await step('nav to schools', async()=>{ await p.click('.nav-item[title="Schools And Billing"]'); await p.waitForURL(/schools/); await p.waitForTimeout(1200); });
  await step('open school drawer', async()=>{ await p.click('#sa-body tr:nth-child(2) .cell-title'); await p.waitForSelector('.drawer.open .dtabs',{timeout:3000}); });
  await step('drawer modules tab', async()=>{ await p.click('.drawer.open .dtab:nth-child(2)'); await p.waitForSelector('.drawer.open .module-row'); });
  await step('drawer campuses tab', async()=>{ await p.click('.drawer.open .dtab:nth-child(3)'); await p.waitForSelector('.drawer.open .cp-item'); });
  await step('drawer edit mode', async()=>{ await p.click('.drawer.open .d-foot button:has-text("Edit details")'); await p.waitForSelector('#edit-school-form'); });
  await step('edit change + discard ask', async()=>{ await p.fill('#edit-school-form input[name=city]','Multan'); await p.click('.drawer.open .d-head .icon-btn'); await p.waitForSelector(':is(.modal,.drawer).open:has-text("Discard")'); await p.click(':is(.modal,.drawer).open button:has-text("Discard changes")'); await p.waitForTimeout(500); });
  await step('add school drawer + create', async()=>{ await p.click('.page-actions .btn-primary'); await p.waitForSelector('#school-form'); await p.fill('#school-form input[name=name]','Smoke Test School'); await p.fill('#school-form input[name=city]','Quetta'); await p.fill('#school-form input[name=admin]','p@smoke.edu'); await p.click('button[form=school-form]'); await p.waitForSelector('#sa-body :text("Smoke Test School")',{timeout:3000}); });
  await step('toast shown', async()=>{ await p.waitForSelector('#toasts .toast',{timeout:3000}); });
  await step('delete modal + delete', async()=>{ await p.click('#sa-body tr:has-text("Smoke Test School") .icon-btn.danger'); await p.waitForSelector('#del-school-form'); await p.fill('#del-school-form input[name=confirm]','Smoke Test School'); await p.click('#del-school-btn'); await p.waitForTimeout(600); });
  await step('deleted page + purge modal', async()=>{ await p.goto(B+'/super-admin/deleted'); await p.waitForTimeout(1500); await p.click('tr:has-text("Smoke Test School") .icon-btn.danger'); await p.waitForSelector('#purge-form'); await p.fill('#purge-form input[name=confirm]','Smoke Test School'); await p.click('#purge-btn'); await p.waitForTimeout(500); });
  await step('features toggle + disable-all modal', async()=>{ await p.goto(B+'/super-admin/features'); await p.waitForTimeout(1500); await p.click('.sg-ft-tile .switch >> nth=0'); await p.click('#ft-panel button:has-text("Disable All")'); await p.waitForSelector(':is(.modal,.drawer).open:has-text("Disable Every Module")'); await p.click(':is(.modal,.drawer).open button:has-text("Cancel")'); await p.click('.sg-ft-tile .switch >> nth=0'); });
  await step('feature scope campus', async()=>{ await p.click('.scope-seg button >> nth=1'); await p.waitForSelector('.scope-hint:has-text("Campus override")'); });
  await step('plans toggle + save', async()=>{ await p.goto(B+'/super-admin/plans'); await p.waitForTimeout(1500); await p.click('.sg-stat-click >> nth=1'); await p.click('button:has-text("Save Growth Plan")'); });
  await step('billing savebar', async()=>{ await p.goto(B+'/super-admin/billing'); await p.waitForTimeout(1500); await p.click('button:has-text("14 Days")'); await p.waitForSelector('#savebar.show'); await p.click('#savebar button:has-text("Discard")'); });
  await step('billing exception modal', async()=>{ await p.click('button:has-text("Add Exception")'); await p.waitForSelector('#ov-form'); await p.click('button[form=ov-form]'); await p.waitForSelector('.ov-it'); });
  await step('revenue filter + chart tip', async()=>{ await p.goto(B+'/super-admin/revenue'); await p.waitForTimeout(1500); await p.selectOption('select[aria-label="Filter plan"]','Growth'); await p.hover('.ch-ov'); });
  await step('guides open player', async()=>{ await p.goto(B+'/super-admin/guides'); await p.waitForTimeout(1500); await p.click('.vg-card.big'); await p.waitForSelector(':is(.modal,.drawer).open .vp'); await p.click(':is(.modal,.drawer).open .vp-big'); await p.waitForTimeout(600); await p.keyboard.press('Escape'); });
  await step('guides add drawer', async()=>{ await p.click('.page-actions .btn-primary'); await p.waitForSelector('#guide-form'); await p.keyboard.press('Escape'); });
  await step('settings page', async()=>{ await p.goto(B+'/super-admin/settings'); await p.waitForSelector('#sg-prof-name'); });
  await step('mobile sidebar', async()=>{ await p.setViewportSize({width:375,height:812}); await p.goto(B+'/super-admin'); await p.waitForTimeout(1500); await p.click('.bn-it:last-child'); await p.waitForFunction(()=>document.body.classList.contains('side-open')); await p.click('.side-x'); });
  await step('cmdk quick search', async()=>{ await p.keyboard.press('Control+k'); await p.waitForSelector('#cmdk:not([hidden])'); await p.keyboard.type('Northfield'); await p.keyboard.press('Enter'); await p.waitForURL(/open=/); await p.waitForSelector('.drawer.open .dtabs'); await p.keyboard.press('Escape'); });
  await step('toast undo (feature)', async()=>{ await p.goto(B+'/super-admin/features'); await p.waitForTimeout(1500); await p.click('.sg-ft-tile .switch >> nth=0'); await p.waitForSelector('#toasts .t-act'); await p.click('#toasts .t-act'); await p.waitForTimeout(400); const on = await p.getAttribute('.sg-ft-tile .switch >> nth=0','aria-checked'); if(on!=='true') throw new Error('undo failed '+on); });
  await step('overview add school in place', async()=>{ await p.goto(B+'/super-admin'); await p.waitForTimeout(1500); await p.click('.page-actions .btn-primary'); await p.waitForSelector('.drawer.open #school-form'); if(!/super-admin$/.test(p.url())) throw new Error('navigated '+p.url()); await p.keyboard.press('Escape'); });
  await step('logout', async()=>{ await p.setViewportSize({width:1440,height:900}); await p.click('#role-wrap .menu-btn'); await p.click('#profile-menu .menu-item:has-text("Logout")'); await p.waitForURL(/login/,{timeout:5000}); });
  await step('admin role still renders', async()=>{ await p.goto(B+'/beacons/campus-1/login'); await p.waitForTimeout(1000); await p.fill('input[type=email]','admin.c1@beacons.edu'); await p.fill('input[type=password]','Beacons@2026'); await p.keyboard.press('Enter'); await p.waitForURL(/\/admin/,{timeout:15000}); await p.waitForTimeout(1500); const t = await p.textContent('h1'); if(!t) throw new Error('no h1'); });
  console.log('ERRORS:', errs.length); errs.slice(0,15).forEach(e=>console.log(e));
  await b.close();
})();
