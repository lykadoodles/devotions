const { chromium } = require('/home/claude/pw/node_modules/playwright'); const fs = require('fs'); const { spawn } = require('child_process');
const mode = process.argv[2]; const BOX = fs.readFileSync(__dirname + '/app/boxes.json', 'utf8');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto('file://' + __dirname + '/motion.html#' + encodeURIComponent(BOX)); await p.evaluate(() => document.fonts.ready);
  await p.evaluate(() => Promise.all([...document.images].map((i) => i.decode())));
  if (mode === 'preview') {
    for (const t of [1.0, 4.6, 8.35, 12.05, 16.5, 19.0, 24.0]) { await p.evaluate((t) => render(t), t); await p.screenshot({ path: `pv-${t}.jpg`, type: 'jpeg', quality: 85 }); }
  } else {
    const DUR = 26, FPS = 30;
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', 'video_tmp.mp4'], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let f = 0; f < DUR * FPS; f++) {
      await p.evaluate((t) => render(t), f / FPS);
      const buf = await p.screenshot({ type: 'jpeg', quality: 92 });
      if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
      if (f % 150 === 0) console.log('frame', f);
    }
    ff.stdin.end(); await new Promise((r, j) => ff.on('close', (c) => (c === 0 ? r() : j(new Error('ffmpeg ' + c)))));
    fs.renameSync('video_tmp.mp4', 'video.mp4');
  }
  await b.close();
})();
