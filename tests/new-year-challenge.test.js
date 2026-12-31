// New Year Challenge: NT in 30 days. Split, invite card, join, tick in reader, mark a day, finish.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const seed = JSON.parse(fs.readFileSync(path.join(__dirname, 'seed.json'))); seed.translation = 'BSB'; delete seed.nt30; delete seed.nt30Dismissed;
  const ctx = await b.newContext({ viewport: { width: 400, height: 860 } });
  await ctx.addInitScript((st) => { if (!sessionStorage.s) { localStorage.setItem('lamp.state.v1', JSON.stringify(st)); sessionStorage.s = 1; } }, seed);
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  const out = (n) => p.screenshot({ path: path.join(__dirname, 'out', `nt30-${n}.png`), fullPage: n === 'page' });
  await p.goto('http://localhost:8080/#/today'); await p.waitForTimeout(1500);
  for (let k = 0; k < 5; k++) { const c = await p.$('.overlay [data-close]'); if (!c) break; await c.click(); await p.waitForTimeout(300); }
  const split = await p.evaluate(async () => { const C = await import('/js/challenge.js'); const P = await import('/js/plan.js');
    const v = []; let ch = 0; for (let d = 1; d <= 30; d++) { const l = C.chaptersFor(d); ch += l.length; v.push(l.reduce((a, x) => a + x.v, 0)); }
    return { chapters: ch, min: Math.min(...v), max: Math.max(...v), day1: C.labelFor(1), day15: C.labelFor(15), day30: C.labelFor(30) }; });
  console.log('split', JSON.stringify(split));
  const invite = await p.$('.nt30.invite'); console.log('invite on Today:', !!invite);
  await (await p.$('.nt30.invite')).scrollIntoViewIfNeeded(); await out('invite');
  await p.click('[data-nt30=join]'); await p.waitForTimeout(800);
  console.log('card after join:', (await p.$eval('.nt30', (e) => e.innerText.replace(/\s+/g, ' '))).slice(0, 120));
  await p.click('a.nt30'); await p.waitForTimeout(800);
  console.log('page:', await p.$eval('header.top', (e) => e.innerText.replace(/\s+/g, ' ')));
  await out('page');
  // open first chapter, tick in reader
  await p.click('.readings .rcard[data-nt30-open]'); await p.waitForTimeout(1800);
  console.log('reader hash', await p.evaluate(() => location.hash), '| back goes to', await p.$eval('.reader-top a.icon-btn', (a) => a.getAttribute('href')));
  await p.click('[data-nt30=reader]'); await p.waitForTimeout(600);
  console.log('reader button now:', await p.$eval('[data-nt30=reader]', (e) => e.innerText.trim()));
  await p.goto('http://localhost:8080/#/challenge'); await p.waitForTimeout(800);
  console.log('ticked on page:', await p.$$eval('.readings .rcard.done', (x) => x.length));
  await p.click('[data-nt30=day]'); await p.waitForTimeout(600);
  console.log('day 1 done:', await p.$eval('.nt30-d', (e) => e.classList.contains('done')), '| bar', await p.$eval('.nt30-sum', (e) => e.innerText.replace(/\s+/g, ' ')));
  const st = await p.evaluate(() => JSON.parse(localStorage.getItem('lamp.state.v1')));
  console.log('plan/streak untouched:', JSON.stringify(st.done) === JSON.stringify(seed.done));
  // finish: mark days 2..30
  for (let d = 2; d <= 30; d++) { await p.goto(`http://localhost:8080/#/challenge/${d}`); await p.waitForTimeout(250); await p.click('[data-nt30=day]'); await p.waitForTimeout(150); }
  await p.waitForTimeout(800);
  console.log('finished modal:', await p.$eval('.overlay .modal', (e) => e.innerText.split('\n')[1]).catch(() => 'none'));
  await out('finished');
  console.log('errors', JSON.stringify(errs)); await b.close();
})();
