"""Original synthesized music bed for 'What if a grizzly charged you?' -> music_bed.wav
Campfire-folk chase: plucked-string (Karplus-Strong) riff in E minor over a stomping kick (~138 BPM) while it charges; a held low
drone + heartbeat while he stands his ground / plays dead; a sunny G-major pluck + shaker once the bear wanders off with the sandwich."""
import json, numpy as np, soundfile as sf
SR = 44100
meta = json.load(open("timing.json")); TOTAL = meta[-1]["end"] + 2.0
N = int(TOTAL * SR); st = {m["id"]: m["start"] for m in meta}; calm0 = st["stand"] + meta[[m["id"] for m in meta].index("stand")]["sents"][1]["start"] - st["stand"] + 1.6
sunny = st["end"] + 2.0
BEAT = 60 / 138; buf = np.zeros(N)
def add(t0, sig, g):
    i = int(t0 * SR); L = min(len(sig), N - i)
    if L > 0: buf[i:i + L] += sig[:L] * g
_rng = np.random.default_rng(5)
def pluck(f, d=0.6, damp=0.996):
    n = int(d * SR); p = max(2, int(SR / f)); b = _rng.uniform(-1, 1, p); out = np.zeros(n)
    for i in range(n): out[i] = b[i % p]; b[i % p] = damp * 0.5 * (b[i % p] + b[(i + 1) % p])
    return out
def kick(d=0.3):
    t = np.arange(int(d * SR)) / SR; return np.sin(2 * np.pi * np.cumsum(55 + 90 * np.exp(-t * 30)) / SR) * np.exp(-t * 9)
def shk(d=0.06):
    t = np.arange(int(d * SR)) / SR; return np.diff(_rng.normal(0, 1, len(t)), prepend=0) * np.exp(-t * 55) * .3
def drone(f, d):
    t = np.arange(int(d * SR)) / SR; return (np.sin(2 * np.pi * f * t) + .4 * np.sin(2 * np.pi * f * 1.5 * t)) * np.clip(t / .4, 0, 1) * np.clip((d - t) / .4, 0, 1)
m2f = lambda m: 440 * 2 ** ((m - 69) / 12)
riff = [[52, 55, 59, 55, 57, 55, 52, 50], [52, 55, 59, 62, 60, 59, 57, 55], [48, 52, 55, 52, 50, 52, 55, 57], [47, 50, 54, 50, 52, 54, 55, 54]]
sun = [[55, 59, 62, 67], [52, 55, 59, 64], [48, 52, 55, 60], [50, 54, 57, 62]]
cache = {}
def P(m, d=.5):
    if (m, d) not in cache: cache[(m, d)] = pluck(m2f(m), d)
    return cache[(m, d)]
x, b = 0.0, 0
while x < TOTAL - 1:
    bar, s = (b // 8) % 4, b % 8
    if x < calm0:
        add(x, P(riff[bar][s] + 12), .5)
        if s in (0, 4): add(x, P(riff[bar][0] - 12, .9), .7)
        if s in (0, 3, 4, 6): add(x, kick(), .7)
        add(x, shk(), .22 if s % 2 else .1)
    elif x < sunny:
        if s == 0 and bar % 2 == 0: add(x, drone(m2f(40), BEAT * 8), .35)
        if s in (0, 1): add(x, kick(.2), .35 if s == 0 else .2)       # heartbeat
    else:
        if s in (0, 4): add(x, P(sun[bar][0] - 12, .9), .6)
        add(x, P(sun[bar][s % 4] + 12 * (s // 4)), .35); add(x, shk(), .25 if s % 2 else .12)
        if s in (2, 6): add(x, kick(.15), .25)
    x += BEAT / 2; b += 1
buf[-int(1.5 * SR):] *= np.linspace(1, 0, int(1.5 * SR)); buf /= np.max(np.abs(buf)) * 1.1
sf.write("music_bed.wav", buf.astype(np.float32), SR); print("music_bed.wav", round(TOTAL, 2), "s")
