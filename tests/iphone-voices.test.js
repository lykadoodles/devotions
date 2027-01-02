// iPhone voices: novelty/Eloquence voices hidden; with no voices picked, Men/Women/God get real voices
// of the right sex (Enhanced preferred) instead of a pitch-shifted narrator.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const A = (id, lang, name) => ({ voiceURI: id, lang, name });
const V = [A('com.apple.voice.compact.en-US.Samantha', 'en-US', 'Samantha'), A('com.apple.voice.enhanced.en-US.Evan', 'en-US', 'Evan (Enhanced)'),
  A('com.apple.voice.compact.en-US.Aaron', 'en-US', 'Aaron'), A('com.apple.voice.enhanced.en-US.Zoe', 'en-US', 'Zoe (Enhanced)'),
  A('com.apple.voice.compact.en-GB.Daniel', 'en-GB', 'Daniel'), A('com.apple.speech.synthesis.voice.Albert', 'en-US', 'Albert'),
  A('com.apple.speech.synthesis.voice.Zarvox', 'en-US', 'Zarvox'), A('com.apple.eloquence.en-US.Rocko', 'en-US', 'Rocko'), A('com.apple.voice.compact.en-AU.Karen', 'en-AU', 'Karen')];
(async () => {
  const b = await chromium.launch(); const seed = JSON.parse(fs.readFileSync(path.join(__dirname, 'seed.json'))); seed.translation = 'BSB'; seed.voices = {}; seed.dramaVoices = {}; seed.drama = true;
  const ctx = await b.newContext({ viewport: { width: 390, height: 800 } });
  await ctx.addInitScript((V) => { window.__spoken = []; window.Capacitor = { isNativePlatform: () => false, Plugins: { TextToSpeech: { getSupportedVoices: async () => ({ voices: V }), speak: async (o) => { window.__spoken.push(o); await new Promise((r) => setTimeout(r, 30)); }, stop: async () => {} } } }; }, V);
  await ctx.addInitScript((st) => { if (!sessionStorage.s) { localStorage.setItem('lamp.state.v1', JSON.stringify(st)); sessionStorage.s = 1; } }, seed);
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://localhost:8080/#/today'); await p.waitForTimeout(1200);
  const r = await p.evaluate(async (V) => {
    const Au = await import('/js/audio.js');
    const listed = (await Au.voicesFor('en')).map((v) => v.name);
    Au.load([{ text: 'And God said', role: 'narrator' }, { text: 'Let there be light', role: 'god' }, { text: 'Where are you?', role: 'male' }, { text: 'The serpent deceived me', role: 'female' }]);
    await Au.play(0); await new Promise((r) => setTimeout(r, 600));
    return { listed, spoken: window.__spoken.map((o) => `${o.text} → ${o.voice != null ? V[o.voice].name : 'default'} @pitch ${o.pitch}`) };
  }, V);
  console.log('listed:', r.listed.join(', '));
  console.log('novelty hidden:', !r.listed.some((n) => /Albert|Zarvox|Rocko|Karen/.test(n)));
  r.spoken.forEach((x) => console.log('  ', x));
  console.log('errors', JSON.stringify(errs)); await b.close();
})();
