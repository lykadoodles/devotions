// App states for the New Year Challenge video (sample data, Manila time). Serve www on :8080 first.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const OUT = process.argv[2] || '/home/claude/work/video/app';
(async () => {
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const base = JSON.parse(fs.readFileSync(path.join(__dirname, '../../tests/seed.json'))); base.translation = 'BSB';
  const t = '2027-01-01', boxes = {};
  const T = (d) => { const x = new Date(t + 'T12:00:00'); x.setDate(x.getDate() + d); return x.toISOString().slice(0, 10); };
  base.startDate = T(-20); base.done = { ot: {}, nt: {}, ps: {}, pr: {} }; base.log = {}; base.prayed = {};
  for (let i = 0; i < 20; i++) { const d = T(i - 20), k = String(i + 1); base.done.ot[k] = d; base.done.nt[k] = d; base.done.ps[k] = d; base.done.pr[d] = d; base.log[d] = 4; base.prayed[d] = { open: true, close: true }; }
  delete base.nt30; base.nt30Dismissed = false;
  const shot = async (st, hash, name, fn, opts = {}) => {
    const ctx = await b.newContext({ viewport: { width: 400, height: 800 }, deviceScaleFactor: 3, timezoneId: 'Asia/Manila' });
    await ctx.addInitScript((s) => { if (sessionStorage.seeded) return; sessionStorage.seeded = 1; localStorage.setItem('lamp.state.v1', JSON.stringify(s)); localStorage.setItem('lamp.opens', '2'); }, st);
    const p = await ctx.newPage(); await p.goto('http://localhost:8080/' + hash); await p.waitForTimeout(2200);
    for (let k = 0; k < 6; k++) { const c = await p.$('.overlay [data-close]'); if (!c) break; await c.click(); await p.waitForTimeout(300); }
    if (fn) await fn(p);
    await p.waitForTimeout(opts.wait || 600);
    await p.screenshot({ path: path.join(OUT, name + '.jpg'), type: 'jpeg', quality: 92, fullPage: !!opts.full });
    await ctx.close();
  };
  const box = async (p, sel, n) => { const r = await p.$eval(sel, (e) => { const b = e.getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; }); boxes[n] = r; };
  // 1 Today with the invite
  const down = async (p) => { await p.evaluate(() => scrollTo(0, 230)); await p.waitForTimeout(300); };
  await shot(base, '#/today', 'today-invite', async (p) => { await down(p); await box(p, '[data-nt30=join]', 'join'); });
  const j = (read) => ({ ...base, nt30: { start: t, read, finished: null } });
  await shot(j({}), '#/today', 'today-joined', down);
  const M = ['39.1', '39.2', '39.3', '39.4', '39.5'];
  for (let n = 0; n <= 4; n++) {
    const read = Object.fromEntries(M.slice(0, n).map((k) => [k, t]));
    await shot(j(read), '#/challenge', 'ch-' + n, n === 0 ? async (p) => { const r = await p.$$eval('.readings [data-nt30=tick]', (els) => els.slice(0, 4).map((e) => { const b = e.getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; })); boxes.ticks = r; } : null);
  }
  // tall page with a few days done, for the scroll
  const many = {}; for (let d = 0; d < 3; d++) {} // filled below
  await shot(j({}), '#/challenge', 'ch-tall', async (p) => {
    await p.evaluate(async () => { const C = await import('/js/challenge.js'); const s = JSON.parse(localStorage.getItem('lamp.state.v1')); for (let d = 1; d <= 3; d++) for (const x of C.chaptersFor(d)) s.nt30.read[`${x.b}.${x.c}`] = '2027-01-01'; localStorage.setItem('lamp.state.v1', JSON.stringify(s)); });
    await p.reload(); await p.waitForTimeout(1800); await p.goto('http://localhost:8080/#/challenge/4'); await p.waitForTimeout(1200); await p.addStyleTag({ content: 'nav.tabs,.tabs{display:none!important}' });
  }, { full: true, wait: 900 });
  // finished
  await shot(j({}), '#/challenge/30', 'finished', async (p) => {
    await p.evaluate(async () => { const C = await import('/js/challenge.js'); const s = JSON.parse(localStorage.getItem('lamp.state.v1')); for (let d = 1; d <= 29; d++) for (const x of C.chaptersFor(d)) s.nt30.read[`${x.b}.${x.c}`] = '2027-01-01'; s.nt30.start = '2026-12-03'; localStorage.setItem('lamp.state.v1', JSON.stringify(s)); });
    await p.reload(); await p.waitForTimeout(1800); await p.click('[data-nt30=day]'); await p.waitForTimeout(400);
  }, { wait: 1400 });
  fs.writeFileSync(path.join(OUT, 'boxes.json'), JSON.stringify(boxes));
  await b.close();
})();
