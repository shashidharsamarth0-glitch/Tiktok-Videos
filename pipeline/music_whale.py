"""Original synthesized music bed for 'What if a whale fell from a skyscraper?' -> music_bed.wav
Playful tuba-and-marimba caper (F minor, 126 BPM) with whale-song glides; warm major waltz-like float once the parachute opens, caper returns for the end."""
import json, numpy as np, soundfile as sf
SR = 44100
meta = json.load(open("timing.json")); TOTAL = meta[-1]["end"] + 2.0; N = int(TOTAL * SR); st = {m["id"]: m["start"] for m in meta}; B = 60 / 126
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def env(n, a, r): t = np.arange(n) / SR; return np.clip(t / a, 0, 1) * np.clip((n / SR - t) / r, 0, 1)
def tuba(m, d):
    n = int(d * SR); t = np.arange(n) / SR; return sum(np.sin(2 * np.pi * hz(m) * h * t) / h ** 1.4 for h in range(1, 6)) * env(n, .02, .08) * np.exp(-t * 1.5)
def marimba(m, d=.5):
    t = np.arange(int(d * SR)) / SR; f = hz(m); return (np.sin(2 * np.pi * f * t) * np.exp(-t * 9) + .35 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t * 22)) * np.clip(t / .002, 0, 1)
def glide(m0, m1, d):   # whale song
    n = int(d * SR); t = np.arange(n) / SR; m = m0 + (m1 - m0) * (.5 - .5 * np.cos(np.pi * t / d)) + .25 * np.sin(2 * np.pi * 5 * t)
    ph = 2 * np.pi * np.cumsum(hz(m)) / SR; return (np.sin(ph) + .4 * np.sin(2 * ph) + .15 * np.sin(3 * ph)) * env(n, .2, .35)
def pad(ms, d):
    n = int(d * SR); t = np.arange(n) / SR; return sum(np.sin(2 * np.pi * hz(m) * t) + .5 * np.sin(2 * np.pi * hz(m) * 1.004 * t) for m in ms) * env(n, .25, .4)
mus = np.zeros(N)
def add(x, s, g):
    i = int(x * SR); L = min(len(s), N - i)
    if i >= 0 and L > 0: mus[i:i + L] += s[:L] * g
BASS = [29, 36, 29, 36, 32, 39, 32, 39, 34, 41, 34, 41, 36, 31, 36, 28]; MEL = [65, None, 68, 67, 65, None, 60, None, 68, None, 72, 70, 68, None, 63, None, 70, None, 73, 72, 70, 68, 65, None, 67, 64, 67, None, 72, None, 64, None]
op = st["chute"] + 1.0; x, b = 0.0, 0
while x < TOTAL - .3:
    if not (op - .05 <= x < st["end"] + 1.7):
        add(x, tuba(BASS[b % 16] + 12, B * .75), .55)
        fast = st["fall"] <= x < op
        for h in (0, 1):
            m = MEL[(b * 2 + h) % 32]
            if m: add(x + h * B / 2, marimba(m + 12), .42)
            if fast: add(x + h * B / 2 + B / 4, marimba(84 - (b % 12)), .16)
    x += B; b += 1
for i, (r, ch) in enumerate([(41, [60, 65, 69]), (46, [62, 65, 70]), (48, [60, 64, 67]), (41, [60, 65, 69])]):
    y = op + i * 1.2; add(y, pad(ch, 1.45), .1); add(y, tuba(r, .9), .3); [add(y + k * .2, marimba(ch[k % 3] + 12), .3) for k in range(6)]
for y, p, q, d in ((.2, 50, 62, 1.3), (st["drop"] + 1.8, 67, 48, 1.5), (st["fall"] + 2.4, 70, 45, 1.6), (st["energy"] + 1, 65, 50, 1.6), (op + .5, 53, 65, 1.4), (st["end"] + .3, 60, 55, 1.0)): add(y, glide(p, q, d), .2)
fo = int(1.2 * SR); mus[-fo:] *= np.linspace(1, 0, fo); mus /= np.max(np.abs(mus)) * 1.1
sf.write("music_bed.wav", mus.astype(np.float32), SR); print("music_bed.wav", round(TOTAL, 2), "s")
