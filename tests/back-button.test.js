// Android back button: closes pop-ups first, then goes back through screens,
// goes up a level when there's no history, and on Today puts Lamp in the background.
const { chromium, devices } = require('playwright'); const fs = require('fs'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const errs = [];
  const seed = JSON.parse(fs.readFileSync(path.join(__dirname, 'seed.json')));
  const ctx = await b.newContext({ ...devices['Pixel 7'] });
  await ctx.addInitScript((st) => {
    if (!sessionStorage.s) { localStorage.setItem('lamp.state.v1', JSON.stringify(st)); sessionStorage.s = 1; }
    window.__minimized = 0;
    window.Capacitor = { isNativePlatform: () => false, Plugins: { App: { minimizeApp: () => { window.__minimized++; }, addListener: () => {} } } };
  }, seed);
  const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message));
  const closeAll = async () => { for (let k = 0; k < 8; k++) { const el = await p.$('[data-close]'); if (!el) break; await el.click(); await p.waitForTimeout(250); } };
  const back = async () => { const r = await p.evaluate(() => window.lampBack()); await p.waitForTimeout(500); return `${r} → ${await p.evaluate(() => location.hash)}`; };

  // 1) Today → Journey → Notebook → new page, then back out step by step
  await p.goto('http://localhost:8080/#/today'); await p.waitForTimeout(1500); await closeAll();
  await p.click('#tabs a[data-tab=journey]'); await p.waitForTimeout(600);
  await p.click('a[href="#/notebook"]'); await p.waitForTimeout(600);
  await p.click('a[href="#/notebook/new/note"]'); await p.waitForTimeout(800);
  await p.fill('#nb-title', 'Back button test'); await p.fill('#nb-body', 'Typing, then pressing back.'); await p.waitForTimeout(700);
  console.log('1. from notebook page:', await back());
  console.log('   page kept:', await p.$$eval('.nb-card b', (x) => x.map((y) => y.textContent).includes('Back button test')));
  console.log('   again:', await back());
  console.log('   again:', await back());
  console.log('   on Today:', await back(), '| minimized:', await p.evaluate(() => window.__minimized));

  // 2) a pop-up closes first, the screen stays
  await p.goto('http://localhost:8080/#/bible/19/23'); await p.waitForTimeout(1500); await closeAll();
  await p.$eval('[data-action=reading-sheet]', (e) => e.click()); await p.waitForTimeout(600);
  console.log('2. Aa panel open:', !!(await p.$('.sheet')), '| back:', await back(), '| panel closed:', !(await p.$('.sheet')));

  // 3) opened straight on a page (as from a widget): goes up, never bounces back down
  const id = await p.evaluate(() => JSON.parse(localStorage.getItem('lamp.state.v1')).notebook.find((n) => !n.deleted).id);
  await p.goto(`http://localhost:8080/#/notebook/${id}`); await p.reload(); await p.waitForTimeout(1500); // fresh load: no history
  console.log('3. no history:', await back(), '|', await back(), '|', await back(), '|', await back());
  await p.goto('http://localhost:8080/#/bible/19/23'); await p.reload(); await p.waitForTimeout(1500); await closeAll();
  console.log('   free reader:', await back(), '|', await back(), '|', await back());

  // 4) verse picture pop-up closes with back
  await p.goto('http://localhost:8080/#/today'); await p.waitForTimeout(1500); await closeAll();
  await p.$eval('[data-action=rhema-share]', (e) => e.click()); await p.waitForTimeout(800);
  console.log('4. verse picture open:', !!(await p.$('.card-sheet')), '| back:', await back(), '| closed:', !(await p.$('.card-sheet')));
  console.log('errors', JSON.stringify(errs)); await b.close();
})();
