"""Original synthesized music bed for 'What if you shrank to the size of a bacterium?' -> music_bed.wav
Bouncy pizzicato + marimba (callback to the ant episode), ~120 BPM; bubbly blips in the microbe water world,
tense minor + fast ticks while the molecules hit, a drop-out with a low hum on the sip, then warm and slow."""
import json, numpy as np, soundfile as sf
SR = 44100
meta = json.load(open("timing.json")); TOTAL = meta[-1]["end"] + 2.0
N = int(TOTAL * SR); t = np.arange(N) / SR
st = {m["id"]: m["start"] for m in meta}; en = {m["id"]: m["end"] for m in meta}
BEAT = 60 / 120

def note(f, dur, kind, seed=0):
    tt = np.arange(int(dur * SR)) / SR
    if kind == "pluck":
        return (np.sin(2 * np.pi * f * tt) + 0.35 * np.sin(4 * np.pi * f * tt)) * np.exp(-tt * 7)
    if kind == "mar":
        return (np.sin(2 * np.pi * f * tt) + 0.25 * np.sin(2 * np.pi * f * 3.9 * tt) * np.exp(-tt * 20)) * np.exp(-tt * 9)
    if kind == "tick":
        return np.random.default_rng(seed).normal(0, 1, len(tt)) * np.exp(-tt * 90) * 0.4
    if kind == "blip":   # bubble: fast upward sine sweep
        ph = 2 * np.pi * np.cumsum(f * (1 + 2.5 * tt / dur)) / SR
        return np.sin(ph) * np.exp(-tt * 18)

def add(buf, i0, sig, g):
    i = int(i0 * SR); L = min(len(sig), N - i)
    if L > 0: buf[i:i + L] += sig[:L] * g

major = [(261.6, [523.3, 659.3, 784.0, 659.3]), (220.0, [440.0, 523.3, 659.3, 523.3]),
         (174.6, [349.2, 440.0, 523.3, 440.0]), (196.0, [392.0, 493.9, 587.3, 493.9])]
minor = [(220.0, [440.0, 523.3, 659.3, 523.3]), (174.6, [440.0, 523.3, 698.5, 523.3]),
         (164.8, [415.3, 493.9, 659.3, 493.9]), (220.0, [440.0, 523.3, 659.3, 880.0])]
bass, mar, ticks, pad, bub = (np.zeros(N) for _ in range(5))
x, b = 0.0, 0
t_j0, t_j1, t_end = st["jiggle"], en["jiggle"], st["end"]
water = (st["micro"], st["twist"] + 2.0)
rng = np.random.default_rng(7)
while x < TOTAL - 1.0:
    tense = t_j0 <= x < t_j1; cozy = x >= t_end
    prog = minor if tense else major
    root, arp = prog[(b // 8) % 4]
    if b % 2 == 0: add(bass, x, note(root / 2, 0.6, "pluck"), 0.5)
    step = 2 if cozy else 1
    if b % step == 0: add(mar, x, note(arp[b % 4] * (0.5 if cozy else 1), 0.5, "mar"), 0.16 if cozy else 0.22)
    if tense or b % 2 == 1: add(ticks, x, note(0, 0.05, "tick", 1000 + b), 0.28 if tense else 0.12)
    if water[0] <= x < water[1] and rng.random() < 0.45: add(bub, x + rng.random() * 0.2, note(500 + rng.random() * 700, 0.12, "blip"), 0.1)
    x += BEAT / 2; b += 1
for k in range(int(TOTAL / (BEAT * 4)) + 1):
    x0 = k * BEAT * 4; tense = t_j0 <= x0 < t_j1
    root = (minor if tense else major)[k % 4][0]
    s, e = int(x0 * SR), min(N, int((x0 + BEAT * 4 + 0.5) * SR))
    if s >= N: break
    tt = t[s:e] - x0
    sig = sum(np.sin(2 * np.pi * f * tt) for f in (root, root * (1.19 if tense else 1.26), root * 1.5))
    pad[s:e] += sig * np.clip(tt / 0.6, 0, 1) * np.clip((BEAT * 4 + 0.5 - tt) / 0.6, 0, 1) * 0.035
mus = bass + mar + ticks + pad + bub
# the sip: music drops to a low hum from "He takes a sip" to the end scene
tw = next(m for m in meta if m["id"] == "twist")
vs, ve = int(tw["sents"][1]["start"] * SR), int(t_end * SR)
hum = 0.05 * np.sin(2 * np.pi * 98 * t[vs:ve]) + 0.03 * np.sin(2 * np.pi * 196 * t[vs:ve])
mus[vs:ve] = mus[vs:ve] * 0.3 + hum
fo = int(1.5 * SR); mus[-fo:] *= np.linspace(1, 0, fo)
mus /= np.max(np.abs(mus)) * 1.1
sf.write("music_bed.wav", mus.astype(np.float32), SR)
print("music_bed.wav", round(TOTAL, 2), "s")
