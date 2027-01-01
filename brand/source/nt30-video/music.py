# Gentle piano: arpeggiated chords with soft pad and simple reverb, 26 s.
import numpy as np, wave
SR = 44100; DUR = 26.0; N = int(SR * DUR)
out = np.zeros(N)
def note(f, t0, length, vel):
    n = int(SR * length); i0 = int(SR * t0)
    if i0 >= N: return
    n = min(n, N - i0); t = np.arange(n) / SR
    env = np.exp(-t * 2.2) * (1 - np.exp(-t * 300))
    s = sum(a * np.sin(2 * np.pi * f * k * t * (1 + 0.0004 * k)) for k, a in [(1, 1), (2, .45), (3, .18), (4, .09), (5, .04)])
    out[i0:i0 + n] += vel * env * s
midi = lambda m: 440 * 2 ** ((m - 69) / 12)
bpm = 80; beat = 60 / bpm
# Fmaj9 - C/E - Dm7 - Bbmaj7 - (repeat) - Fsus - F
chords = [[53, 60, 65, 69, 72, 76], [52, 60, 64, 67, 72, 74], [50, 57, 62, 65, 69, 72], [46, 58, 62, 65, 69, 74]]
t = 0.3; bar = 0
while t < DUR - 3.5:
    ch = chords[bar % 4]
    note(midi(ch[0] - 12), t, 4, .35); note(midi(ch[0]), t, 4, .22)
    pat = [1, 2, 3, 4, 5, 4, 3, 2]
    for i, p in enumerate(pat):
        note(midi(ch[p]), t + i * beat / 2, 2.5, .16 + (.05 if i == 0 else 0))
    if bar % 2 == 1: note(midi(ch[5] + 12), t + 3 * beat, 3, .07)  # sparkle
    t += 4 * beat; bar += 1
# final chord
for m, v in [(41, .3), (53, .22), (60, .16), (65, .16), (69, .15), (72, .12), (77, .08)]: note(midi(m), t, 5, v)
# pad
tt = np.arange(N) / SR
pad = sum(np.sin(2 * np.pi * midi(m) * tt + np.sin(tt * .7 + m)) for m in (65, 69, 72)) * .018
out += pad * np.clip(tt / 3, 0, 1)
# reverb: a few feedback combs
rev = np.zeros(N)
for d, g in [(1557, .5), (1617, .48), (1491, .46), (1422, .45)]:
    y = np.copy(out)
    for k in range(d, N, d): pass
    buf = np.zeros(N); buf[:] = out
    for i in range(1, 8): 
        sh = d * i
        if sh < N: buf[sh:] += out[:N - sh] * (g ** i)
    rev += buf
mix = out * .7 + rev * .12
fade = np.ones(N); fi = int(SR * 1.0); fo = int(SR * 2.5)
fade[:fi] = np.linspace(0, 1, fi); fade[-fo:] = np.linspace(1, 0, fo)
mix *= fade; mix /= np.max(np.abs(mix)) * 1.12
st = np.stack([mix, np.roll(mix, 300) * .96], 1)
w = wave.open('music.wav', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((st * 32767).astype(np.int16).tobytes()); w.close()
print('ok')
