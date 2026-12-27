// iPhone checks: Apple voice names sort into Men/Women, and a big single photo stays inside the notebook column
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const V = [['Samantha','en-US'],['Daniel','en-GB'],['Alex','en-US'],['Serena','en-GB'],['Karen','en-AU'],['Fred','en-US'],['Ava (Enhanced)','en-US'],['Arthur','en-GB']]
  .map(([n, l]) => ({ name: n, lang: l, voiceURI: `com.apple.voice.compact.${l}.${n.split(' ')[0]}` }));
(async () => {
  const b = await chromium.launch(); const seed = JSON.parse(fs.readFileSync(path.join(__dirname, 'seed.json'))); seed.translation = 'BSB';
  const ctx = await b.newContext({ viewport: { width: 390, height: 800 } });
  await ctx.addInitScript((V) => { window.Capacitor = { isNativePlatform: () => false, Plugins: { TextToSpeech: { getSupportedVoices: async () => ({ voices: V }), speak: async () => {}, stop: async () => {} } } }; }, V);
  await ctx.addInitScript((st) => { if (!sessionStorage.s) { localStorage.setItem('lamp.state.v1', JSON.stringify(st)); sessionStorage.s = 1; } }, seed);
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://localhost:8080/#/settings'); await p.waitForTimeout(1500);
  await p.click('[data-voicepick=en]'); await p.waitForTimeout(500);
  const show = async (r) => { await p.click(`[data-role=${r}]`); await p.waitForTimeout(200); return (await p.$$eval('.voice-row b', (x) => x.map((y) => y.textContent))).join(', '); };
  console.log('MEN:', await show('male')); console.log('WOMEN:', await show('female'));
  await p.goto('http://localhost:8080/#/notebook/new/sermon'); await p.waitForTimeout(1500);
  await p.fill('#nb-title', 'Big photo'); await p.setInputFiles('#nb-file', path.join(__dirname, 'fixtures/wide-photo.jpg')); await p.waitForTimeout(1500);
  const w = await p.evaluate(() => ({ page: document.documentElement.scrollWidth, screen: innerWidth, pic: Math.round(document.querySelector('.nb-pic')?.getBoundingClientRect().right || 0) }));
  console.log('page width', w.page, 'screen', w.screen, 'photo right edge', w.pic, w.page <= w.screen && w.pic <= w.screen ? 'OK' : 'OVERFLOW');
  await p.screenshot({ path: path.join(__dirname, 'out', 'iphone-photo.png') });
  console.log('errors', JSON.stringify(errs)); await b.close();
})();
