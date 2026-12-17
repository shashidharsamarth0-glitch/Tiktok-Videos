"""Original synthesized music bed for 'What if a T. rex chased you?' -> music_bed.wav
Jungle chase: tom-tom groove + low marimba riff (~132 BPM, D minor); near-silent tiptoe plucks while he freezes; sunny D major
marimba + shaker once the flip-flop is returned."""
import json, numpy as np, soundfile as sf
SR = 44100
meta = json.load(open("timing.json")); TOTAL = meta[-1]["end"] + 2.0
N = int(TOTAL * SR); st = {m["id"]: m["start"] for m in meta}; endt = meta[-1]["sents"][1]["start"]
BEAT = 60 / 132; buf = np.zeros(N)
def add(t0, sig, g):
    i = int(t0 * SR); L = min(len(sig), N - i)
    if L > 0: buf[i:i + L] += sig[:L] * g
def mar(f, d=0.5):
    t = np.arange(int(d * SR)) / SR; return (np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 25)) * np.exp(-t * 9) * np.clip(t / .002, 0, 1)
def tom(f, d=0.35):
    t = np.arange(int(d * SR)) / SR; return np.sin(2 * np.pi * np.cumsum(f * (1 + .6 * np.exp(-t * 30))) / SR) * np.exp(-t * 11)
def shk(seed, d=0.07):
    t = np.arange(int(d * SR)) / SR; return np.diff(np.random.default_rng(seed).normal(0, 1, len(t)), prepend=0) * np.exp(-t * 50) * .3
m2f = lambda m: 440 * 2 ** ((m - 69) / 12)
riffs = [[38, 50, 45, 50, 41, 50, 45, 48], [36, 48, 43, 48, 40, 48, 43, 46], [34, 46, 41, 46, 38, 46, 41, 45], [33, 45, 40, 45, 37, 45, 40, 43]]
mel = [[62, None, 65, None, 69, 67, 65, None], [64, None, 60, None, 67, None, 64, None], [62, None, 65, 70, None, 69, 65, None], [61, None, 64, None, 69, None, 64, 61]]
sun = [[(50, [66, 69, 74, 69])], [(43, [67, 71, 74, 71])], [(45, [64, 69, 73, 69])], [(50, [66, 69, 74, 78])]]
x, b = 0.0, 0
while x < TOTAL - 1:
    bar, s = (b // 8) % 4, b % 8
    if st["freeze"] <= x < endt:
        if s % 4 == 0: add(x, mar(m2f([50, 49, 48, 47][bar]), .4), .5)
        if s == 6: add(x, mar(m2f(62), .3), .18)
    elif x < st["freeze"]:
        add(x, mar(m2f(riffs[bar][s] + 12)), .42); add(x, tom([80, 0, 110, 80, 80, 0, 125, 110][s] or 60), .6 if s in (0, 3, 4, 6) else .18)
        if mel[bar][s]: add(x, mar(m2f(mel[bar][s] + 12)), .2)
        add(x, shk(b), .2 if s % 2 else .1)
    else:
        root, arp = sun[bar][0]
        if s % 4 == 0: add(x, mar(m2f(root), .7), .6)
        if s in (3, 6): add(x, mar(m2f(root + 7), .5), .3)
        add(x, mar(m2f(arp[s % 4] + 12 * (s // 6))), .24); add(x, shk(b), .25 if s % 2 else .12)
        if s in (2, 6): add(x, tom(120, .2), .25)
    x += BEAT / 2; b += 1
buf[-int(1.5 * SR):] *= np.linspace(1, 0, int(1.5 * SR)); buf /= np.max(np.abs(buf)) * 1.1
sf.write("music_bed.wav", buf.astype(np.float32), SR); print("music_bed.wav", round(TOTAL, 2), "s")
