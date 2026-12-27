const { chromium } = require('playwright');
const L = [
 ['today','Keep your lamp lit','The whole Bible in a year, about 15 minutes a day.'],
 ['reader','Read, reflect, apply','A takeaway, a way to live it out, and audio for every reading.'],
 ['planner','Plan your week with God','Schedule, to-dos and goals, with each day’s readings.'],
 ['notebook','Sermon notes and letters to God','Write, add photos, and keep every lesson.'],
 ['bday','Never miss a birthday','A greeting and a blessing verse, ready to send.'],
 ['card','Share a verse as a picture','Pick a background or your own photo, and a font.'],
 ['prayer','Pray fervently','Keep a prayer list and see how God answers.'],
 ['bible','The whole Bible, anytime','Seven translations, including Tagalog and Cebuano.'],
 ['journey','See how far you’ve come','Progress, streaks, badges and your journal.'],
];
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  const p = await b.newPage({ viewport: { width: 440, height: 956 }, deviceScaleFactor: 3 });
  let n = 1;
  for (const [i, h, s] of L) {
    await p.goto(`http://localhost:8080/_store/frame.html?i=${i}&h=${encodeURIComponent(h)}&s=${encodeURIComponent(s)}`);
    await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400);
    await p.screenshot({ path: `/home/claude/work/appstore/${String(n++).padStart(2,'0')}-${i}.png` });
  }
  await b.close();
})();
