// Real app screens for the New Year Challenge post (sample data, Manila time). Run from the repo root
// with the app served on localhost:8080: node brand/source/nt30-capture.js
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const OUT = path.join(__dirname, '..', 'social');
(async () => {
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const seed = JSON.parse(fs.readFileSync(path.join(__dirname, '../../tests/seed.json'))); seed.translation = 'BSB';
  const t = '2027-01-01';
  seed.startDate = t; seed.done = { ot: {}, nt: {}, ps: {}, pr: {} }; seed.log = {}; seed.prayed = {};
  seed.nt30 = { start: t, read: { '39.1': t, '39.2': t, '39.3': t, '39.4': t }, finished: null };
  const ctx = await b.newContext({ viewport: { width: 400, height: 800 }, deviceScaleFactor: 3, timezoneId: 'Asia/Manila' });
  await ctx.addInitScript((st) => { localStorage.setItem('lamp.state.v1', JSON.stringify(st)); localStorage.setItem('lamp.opens', '2'); }, seed);
  for (const [h, f] of [['#/challenge', 'app-nt30-challenge.jpg'], ['#/today', 'app-nt30-today.jpg']]) {
    const p = await ctx.newPage(); await p.goto('http://localhost:8080/' + h); await p.waitForTimeout(2200);
    for (let k = 0; k < 6; k++) { const c = await p.$('.overlay [data-close]'); if (!c) break; await c.click(); await p.waitForTimeout(300); }
    await p.waitForTimeout(500); await p.screenshot({ path: path.join(OUT, f), type: 'jpeg', quality: 92 }); await p.close();
  }
  await b.close();
})();
