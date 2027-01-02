// One-chapter books (3 John, Jude…): the back arrow leaves the reader, and NLT/ESV ask for the whole chapter by verses
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const seed = JSON.parse(fs.readFileSync(path.join(__dirname, 'seed.json'))); seed.translation = 'ESV'; seed.esvKey = 'test-key';
  const ctx = await b.newContext({ viewport: { width: 400, height: 860 } });
  await ctx.addInitScript((st) => { if (!sessionStorage.s) { localStorage.setItem('lamp.state.v1', JSON.stringify(st)); sessionStorage.s = 1; } }, seed);
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  const asked = []; await p.route('https://api.esv.org/**', (r) => { asked.push(decodeURIComponent(new URL(r.request().url()).searchParams.get('q'))); r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ passages: ['<p><b class="verse-num">1</b>The elder… <b class="verse-num">15</b>Peace be to you.</p>'] }) }); });
  await p.goto('http://localhost:8080/#/bible'); await p.waitForTimeout(1200);
  await p.goto('http://localhost:8080/#/bible/63'); await p.waitForTimeout(1500);
  console.log('3 John opens at', await p.evaluate(() => location.hash), '| ESV asked for', JSON.stringify(asked));
  const back = await p.$eval('.reader-top a.icon-btn, header a.icon-btn', (a) => a.getAttribute('href'));
  await p.click(`a.icon-btn[href="${back}"]`); await p.waitForTimeout(800);
  console.log('back arrow goes to', back, '| now at', await p.evaluate(() => location.hash), (await p.evaluate(() => location.hash)) === '#/bible' ? 'OK' : 'STUCK');
  const m = await p.evaluate(async () => (await import('/js/back.js')).parentOf('#/bible/63/1'));
  console.log('Android back from 3 John goes to', m);
  await p.goto('http://localhost:8080/#/bible/42/3'); await p.waitForTimeout(1500);
  console.log('John 3 back arrow:', await p.$eval('.reader-top a.icon-btn, header a.icon-btn', (a) => a.getAttribute('href')), '| ESV asked', JSON.stringify(asked.at(-1)));
  console.log('errors', JSON.stringify(errs)); await b.close();
})();
