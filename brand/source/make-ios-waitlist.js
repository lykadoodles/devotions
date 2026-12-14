// iPhone waitlist post (1080×1350) and story (1080×1920), in the brand style (brand/BRAND.md).
// Run from the repo root: node brand/source/make-ios-waitlist.js
// Uses brand/social/app-today-streak.jpg (a real app screen with sample data).
const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const F = path.join(ROOT, 'www/fonts/');
const font = (n, f) => `@font-face{font-family:${n};src:url(data:font/woff2;base64,${fs.readFileSync(F + f).toString('base64')})}`;
const img = (f) => `data:image/jpeg;base64,${fs.readFileSync(f).toString('base64')}`;
const FLAME = (w) => `<svg viewBox="0 0 100 130" width="${w}" style="display:block;overflow:visible;filter:drop-shadow(0 0 ${w / 4}px rgba(255,150,60,.9)) drop-shadow(0 0 ${w / 14}px rgba(255,210,120,.9))"><defs><radialGradient id="g${w}" cx="50%" cy="78%" r="70%"><stop offset="0" stop-color="#fff7d6"/><stop offset=".3" stop-color="#ffd166"/><stop offset=".65" stop-color="#f4892f"/><stop offset="1" stop-color="#d9480f"/></radialGradient></defs><path d="M50 4C58 27 84 42 84 78c0 27-16 48-34 48S16 105 16 78c0-20 12-31 19-47 4 14 10 20 15 22C50 37 45 21 50 4z" fill="url(#g${w})"/><path d="M50 62c6 12 17 20 17 36 0 14-8 22-17 22s-17-8-17-22c0-12 11-21 17-36z" fill="#fff4c9" opacity=".95"/></svg>`;
const SHOT = path.join(ROOT, 'brand/social/app-today-streak.jpg');

const page = (w, h, story) => `<style>
${font('M8', 'manrope-latin-800-normal.woff2')}${font('M6', 'manrope-latin-600-normal.woff2')}${font('M5', 'manrope-latin-500-normal.woff2')}
*{margin:0;box-sizing:border-box}
body{width:${w}px;height:${h}px;overflow:hidden;position:relative;color:#fff;font-family:M5;
  background:radial-gradient(60% 40% at 50% ${story ? 72 : 78}%,rgba(255,150,70,.20),rgba(255,150,70,0) 70%),
    radial-gradient(120% 60% at 85% -5%,#5b8cff,rgba(91,140,255,0) 55%),
    radial-gradient(90% 55% at 0% 100%,#3a2fd6,rgba(58,47,214,0) 60%),
    linear-gradient(180deg,#2a5be8,#1f44c4 45%,#172c88)}
.abs{position:absolute}
.brand{display:flex;align-items:center;justify-content:center;gap:12px;font-family:M8;letter-spacing:.2em;color:#dbe6ff}
h1{font-family:M8;letter-spacing:-2px;line-height:1.04;text-shadow:0 0 34px rgba(170,205,255,.6)}
.acc{color:#ffbf70;text-shadow:0 0 30px rgba(255,160,70,.8)}
p{color:#dbe6ff;line-height:1.35}
.pills{display:flex;justify-content:center;gap:14px;flex-wrap:wrap}
.pill{display:inline-flex;align-items:center;gap:12px;padding:14px 26px;border-radius:999px;background:rgba(23,58,158,.85);
  border:2px solid rgba(255,255,255,.35);font-family:M6;font-size:${story ? 32 : 28}px}
.dot{width:14px;height:14px;border-radius:50%;background:#7cffb2;box-shadow:0 0 14px #7cffb2}
.phone{border-radius:58px;padding:11px;background:linear-gradient(150deg,rgba(255,255,255,.6),rgba(255,255,255,.18) 40%,rgba(255,255,255,.38));
  box-shadow:0 40px 80px -20px rgba(5,10,50,.85),0 0 70px -10px rgba(160,196,255,.5)}
.screen{border-radius:48px;overflow:hidden;height:100%}.screen img{width:100%;display:block}
.cta{display:inline-flex;align-items:center;gap:14px;padding:22px 44px;border-radius:999px;background:#fff;color:#1f44c4;
  font-family:M8;font-size:${story ? 40 : 36}px;box-shadow:0 20px 50px -14px rgba(5,10,50,.8),0 0 50px -6px rgba(255,191,112,.55)}
</style>
<div class="brand abs" style="top:${story ? 140 : 64}px;left:0;right:0;font-size:${story ? 34 : 28}px">${FLAME(story ? 36 : 30)}LAMP</div>
<div class="abs" style="top:${story ? 240 : 132}px;left:56px;right:56px;text-align:center">
  <h1 style="font-size:${story ? 112 : 92}px">Coming to<br><span class="acc">iPhone</span></h1>
  <p style="font-size:${story ? 42 : 36}px;margin-top:20px">Join the waitlist and be the first to try it 📖</p>
</div>
<div class="abs pills" style="left:40px;right:40px;top:${story ? 640 : 446}px">
  <span class="pill"><span class="dot"></span>Android: on Google Play</span>
  <span class="pill">📱 iPhone: join the waitlist</span>
</div>
<div class="abs" style="left:0;right:0;top:${story ? 800 : 560}px;display:flex;justify-content:center">
  <div class="phone" style="width:${story ? 560 : 520}px;height:${story ? 760 : 1060}px"><div class="screen"><img src="${img(SHOT)}"></div></div>
</div>
<div class="abs" style="left:0;right:0;${story ? 'top:1600px' : 'bottom:56px'};display:flex;justify-content:center">
  <span class="cta">${story ? 'Join the waitlist: tap the link 👇' : 'Sign up: link in the comments 👇'}</span>
</div>`;

(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  for (const [f, w, h, st] of [['fb-ios-waitlist-post.png', 1080, 1350, false], ['fb-ios-waitlist-story.png', 1080, 1920, true]]) {
    await p.setViewportSize({ width: w, height: h });
    await p.setContent(page(w, h, st)); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
    await p.screenshot({ path: path.join(ROOT, 'brand/social', f) });
  }
  await b.close();
})();
