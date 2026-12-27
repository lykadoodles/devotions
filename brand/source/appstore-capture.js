const { chromium } = require('playwright'); const fs = require('fs');
const OUT = '/home/claude/work/shots/';
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  const seed = JSON.parse(fs.readFileSync('/home/claude/devotions/tests/seed.json')); seed.nltKey = ''; seed.esvKey=''; seed.translation = 'BSB';
  const t = new Date(); t.setHours(12); const iso = (d) => d.toISOString().slice(0, 10); const add = (n) => { const d = new Date(t); d.setDate(d.getDate() + n); return iso(d); };
  seed.startDate = add(-47); seed.done = { ot: {}, nt: {}, ps: {}, pr: {} }; seed.log = {}; seed.prayed = {};
  for (let i = 0; i < 47; i++) { const d = add(i - 47), day = String(i + 1); seed.done.ot[day] = d; seed.done.nt[day] = d; seed.done.ps[day] = d; seed.done.pr[d] = d; seed.log[d] = 4; seed.prayed[d] = { open: true, close: true }; }
  seed.done.ot['48'] = add(0); seed.done.nt['48'] = add(0); seed.log[add(0)] = 2; seed.prayed[add(0)] = { open: true };
  const ts = new Date().toISOString(); const R = (o) => ({ id: crypto.randomUUID(), createdAt: ts, updatedAt: ts, deleted: false, ...o });
  const dow = (t.getDay() + 6) % 7; const mon = add(-dow);
  const it = (text, date, hour) => R({ text, week: mon, date, hour, done: false, carried: false });
  const bday = R({ name: 'Joy', month: t.getMonth() + 1, day: t.getDate(), year: 1996, lang: 'en', years: {} });
  const note = R({ kind: 'sermon', title: 'Walking in the Light', date: add(-1), speaker: 'Ptr. Mark', place: 'Sunday service', images: [],
    body: 'Main text: 1 John 1:5-7\n\nGod is light, and in Him there is no darkness at all.\n\n1. Light shows us the way. Psalm 119:105: His word is a lamp to our feet.\n2. Light exposes what is hidden, so we can confess and be cleansed.\n3. Walking in the light brings fellowship with one another.\n\nApplication: Read the Word first thing each morning this week, and ask God to show me one thing to obey.\n\nPrayer: Lord, help me walk in Your light today.' });
  seed.planner = { on: true, from: 7, to: 21, bdayNotif: true,
    items: [it('Morning devotion', add(0), 6 < 7 ? 7 : 7), it('Team meeting', add(0), 10), it('Lunch with Mom', add(0), 12), it('Bible study at church', add(0), 19),
      it('Run 5K', add(1), 7), it('Client call', add(1), 14), it('Choir practice', add(2), 18), it('Buy gift for Joy', mon, null), it('Pay electric bill', null, null), it('Call Lola', null, null), it('Prepare Sunday school lesson', null, null)],
    goals: [R({ week: mon, goal: 'Memorize Psalm 23', next: 'Verses 1–3 this week', due: add(6), result: '' }), R({ week: mon, goal: 'Finish the Gospel of John', next: 'Two chapters a day', due: add(5), result: '' })],
    birthdays: [bday, R({ name: 'Tita Grace', month: ((t.getMonth() + 1) % 12) + 1, day: 5, year: null, lang: 'fil', years: {} })],
    dayNotes: [], monthGoals: [], monthly: [], routine: { blocks: [], days: [0,1,2,3,4], show: true, week: ['','','','','','',''] } };
  seed.notebook = [note, R({ kind: 'letter', title: 'Thank You, Lord', date: add(-3), speaker: '', place: '', images: [], body: 'Dear God, thank You for this year...' }), R({ kind: 'devotion', title: 'Psalm 23', date: add(-5), speaker: '', place: '', images: [], body: 'The Lord is my shepherd...' })];
  seed.plannerShownByDefault = true;
  const ctx = await b.newContext({ viewport: { width: 400, height: 800 }, deviceScaleFactor: 3, colorScheme: 'dark' });
  const FAKE = () => { window.Capacitor = { isNativePlatform: () => false, Plugins: { TextToSpeech: { getSupportedVoices: async () => ({ voices: [] }), speak: async () => {}, stop: async () => {} } } }; };
  await ctx.addInitScript(FAKE);
  await ctx.addInitScript((st) => { localStorage.setItem('lamp.state.v1', JSON.stringify(st)); localStorage.setItem('lamp.opens', '2'); }, seed);
  let p; const errs = [];
  const closeAll = async () => { for (let k = 0; k < 8; k++) { const el = await p.$('[data-close]'); if (!el) break; await el.click().catch(()=>{}); await p.waitForTimeout(350); } };
  const go = async (h, wait = 2200) => { if (p) await p.close(); p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message)); await p.goto('http://localhost:8080/' + h); await p.waitForTimeout(wait); };
  const shot = async (n) => { await p.waitForTimeout(700); await p.screenshot({ path: OUT + n + '.png' }); console.log('shot', n); };
  const only = process.argv[2];
  const want = (n) => !only || only.split(',').includes(n);
  if (want('today')) { await go('#/today'); await closeAll(); await shot('today'); }
  if (want('reader')) { await go('#/read/ot/48'); await closeAll(); await p.$eval('.takeaway', (e) => e.scrollIntoView({ block: 'center' })).catch(e=>console.log('no takeaway')); await shot('reader'); }
  if (want('bible')) { await go('#/bible'); await closeAll(); await shot('bible'); }
  if (want('card')) { await go('#/bible/18/23'); await closeAll();
    await (await p.$$('.scripture span.v[data-k="18.23.1"]'))[0].click(); await p.waitForTimeout(200);
    await (await p.$$('.scripture span.v[data-k="18.23.2"]'))[0].click(); await p.waitForTimeout(300);
    await p.click('[data-action=v-share]'); await p.waitForTimeout(1200); await p.click('[data-bg=night]').catch(()=>{}); await p.click('[data-font=script]').catch(()=>{}); await shot('card'); }
  if (want('planner')) { await go('#/planner'); await closeAll(); await shot('planner'); }
  if (want('bday')) { await go('#/planner/bday/' + bday.id, 3000); await shot('bday'); await closeAll(); }
  if (want('notebook')) { await go('#/notebook/' + note.id); await p.evaluate(()=>document.activeElement?.blur()); await shot('notebook'); }
  if (want('prayer')) { await go('#/prayer'); await closeAll(); await shot('prayer'); }
  if (want('journey')) { await go('#/journey'); await closeAll(); await shot('journey'); }
  console.log('errors', JSON.stringify(errs)); await b.close();
})();
