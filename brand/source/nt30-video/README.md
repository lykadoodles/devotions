New Year Challenge video (1080×1920, 26 s, 30 fps), brand/social/lamp-new-year-challenge.mp4.
1. Serve www on :8080 and run `node brand/source/nt30-video-capture.js <workdir>/app` (real app states + tap positions).
2. In <workdir> with these three files: `python3 music.py` (gentle piano, made from scratch), `node frames.js preview`, `node frames.js render`.
3. `ffmpeg -i video.mp4 -i music.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest lamp-new-year-challenge.mp4`
motion.html and frames.js use absolute paths under /home/claude; adjust when running elsewhere.
