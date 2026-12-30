const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' }); const p = await b.newPage();
  await p.goto('http://localhost:8080/store/appstore/guide.html'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500);
  await p.pdf({ path: '/home/claude/devotions/store/appstore/Lamp-App-Store-Guide.pdf', format: 'A4', printBackground: true, preferCSSPageSize: true });
  await b.close(); })();
