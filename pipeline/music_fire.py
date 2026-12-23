"""Original synthesized music bed for 'What if your Christmas tree caught fire?' -> music_bed.wav
Holiday-heist mood: staccato celesta/bell arpeggio in D minor + sleigh-bell shaker + pizzicato bass (~144 BPM) during the escape; a soft D-major
bell waltz-ish ending once everyone is outside. Original melody (no existing carol quoted)."""
import json, numpy as np, soundfile as sf
SR = 44100
meta = json.load(open("timing.json")); TOTAL = meta[-1]["end"] + 2.0
N = int(TOTAL * SR); st = {m["id"]: m["start"] for m in meta}; buf = np.zeros(N); rng = np.random.default_rng(3); BEAT = 60 / 144
def add(t0, sig, g):
    i = int(t0 * SR); L = min(len(sig), N - i)
    if L > 0: buf[i:i + L] += sig[:L] * g
m2f = lambda m: 440 * 2 ** ((m - 69) / 12)
def bell(m, d=.7):
    t = np.arange(int(d * SR)) / SR; f = m2f(m); return (np.sin(2 * np.pi * f * t) * np.exp(-t * 6) + .35 * np.sin(2 * np.pi * f * 3.01 * t) * np.exp(-t * 13) + .15 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 22))
def pizz(m, d=.35):
    t = np.arange(int(d * SR)) / SR; f = m2f(m); return sum(np.sin(2 * np.pi * f * k * t) / k ** 1.6 for k in (1, 2, 3, 4)) * np.exp(-t * 11) * np.clip(t / .004, 0, 1)
def sleigh(d=.11):
    t = np.arange(int(d * SR)) / SR; return sum(np.sin(2 * np.pi * f * t + p) for f, p in ((5200, 0), (6470, 1), (7810, 2), (9130, 3))) * np.exp(-t * 32) * .2 + rng.normal(0, 1, len(t)) * np.exp(-t * 60) * .08
def kick(d=.25):
    t = np.arange(int(d * SR)) / SR; return np.sin(2 * np.pi * np.cumsum(52 + 90 * np.exp(-t * 32)) / SR) * np.exp(-t * 10)
minor = [(38, [74, 69, 65, 70, 69, 62, 65, 61]), (34, [70, 65, 62, 67, 65, 58, 62, 65]), (31, [67, 74, 70, 69, 67, 62, 70, 67]), (33, [73, 69, 64, 70, 69, 61, 64, 73])]
major = [(38, [74, 78, 81, 78]), (35, [74, 71, 78, 74]), (31, [71, 74, 79, 74]), (33, [73, 76, 81, 76])]
calm = st["out"] + 1.4; x, b = 0.0, 0
while x < TOTAL - 1:
    bar, s = (b // 8) % 4, b % 8
    if x < calm:
        root, ar = minor[bar]; add(x, bell(ar[s]), .42)
        if s in (0, 3, 6): add(x, pizz(root + (0 if s != 6 else 7)), .7)
        if s in (0, 4): add(x, kick(), .65)
        add(x, sleigh(), .5 if s % 2 == 0 else .25)
    else:
        root, ar = major[bar]
        if s % 2 == 0: add(x, bell(ar[s // 2], 1.1), .45)
        if s in (0, 4): add(x, pizz(root + (7 if s else 0), .5), .6)
        add(x, sleigh(), .4 if s % 4 == 0 else .15)
    x += BEAT / 2; b += 1
buf[-int(1.5 * SR):] *= np.linspace(1, 0, int(1.5 * SR)); buf /= np.max(np.abs(buf)) * 1.1
sf.write("music_bed.wav", buf.astype(np.float32), SR); print("music_bed.wav", round(TOTAL, 2), "s")
