"""Original synthesized music bed for 'What if you stepped into space without a spacesuit?' -> music_bed.wav
Floaty orbital glockenspiel + pluck bass + soft shaker (~112 BPM): bright and curious for the cold open and the mug escape,
minor and sparse from 'breathe out' through the countdown, then bright again once he's back inside."""
import json, numpy as np, soundfile as sf
SR = 44100
meta = json.load(open("timing.json")); TOTAL = meta[-1]["end"] + 2.0
N = int(TOTAL * SR); t = np.arange(N) / SR
st = {m["id"]: m["start"] for m in meta}; en = {m["id"]: m["end"] for m in meta}
BEAT = 60 / 112

def note(f, dur, kind, seed=0):
    tt = np.arange(int(dur * SR)) / SR
    if kind == "pluck": return (np.sin(2 * np.pi * f * tt) + 0.35 * np.sin(4 * np.pi * f * tt)) * np.exp(-tt * 7)
    if kind == "glock": return (np.sin(2 * np.pi * f * tt) + 0.4 * np.sin(2 * np.pi * f * 2.76 * tt) * np.exp(-tt * 12)) * np.exp(-tt * 5)
    if kind == "shk":
        r = np.random.default_rng(seed).normal(0, 1, len(tt)); r = np.diff(r, prepend=0)   # bright high-passed noise
        return r * np.exp(-tt * 45) * 0.3

def add(buf, i0, sig, g):
    i = int(i0 * SR); L = min(len(sig), N - i)
    if L > 0: buf[i:i + L] += sig[:L] * g

major = [(293.7, [587.3, 740.0, 880.0, 740.0]), (246.9, [493.9, 587.3, 740.0, 587.3]),
         (196.0, [392.0, 493.9, 587.3, 493.9]), (220.0, [440.0, 554.4, 659.3, 554.4])]
minor = [(220.0, [440.0, 523.3, 659.3, 523.3]), (174.6, [349.2, 440.0, 523.3, 440.0]),
         (164.8, [329.6, 415.3, 493.9, 415.3]), (220.0, [440.0, 523.3, 659.3, 523.3])]
t_s0, t_s1 = st["air"], st["end"] + 1.5
bass, gl, sh, pad = (np.zeros(N) for _ in range(4))
x, b = 0.0, 0
while x < TOTAL - 1.0:
    tense = t_s0 <= x < t_s1; prog = minor if tense else major
    root, arp = prog[(b // 8) % 4]
    if b % 2 == 0: add(bass, x, note(root / 2, 0.6, "pluck"), 0.5)
    if (not tense) or b % 2 == 0: add(gl, x, note(arp[b % 4] * (1 if not tense else 0.5), 0.7, "glock"), 0.14)
    if not tense: add(sh, x, note(0, 0.08, "shk", 300 + b), 0.22 if b % 2 else 0.12)
    x += BEAT / 2; b += 1
for k in range(int(TOTAL / (BEAT * 4)) + 1):
    x0 = k * BEAT * 4; tense = t_s0 <= x0 < t_s1; root = (minor if tense else major)[k % 4][0]
    s, e = int(x0 * SR), min(N, int((x0 + BEAT * 4 + 0.5) * SR))
    if s >= N: break
    tt = t[s:e] - x0
    sig = sum(np.sin(2 * np.pi * f * tt) for f in (root, root * (1.19 if tense else 1.26), root * 1.5))
    pad[s:e] += sig * np.clip(tt / 0.6, 0, 1) * np.clip((BEAT * 4 + 0.5 - tt) / 0.6, 0, 1) * 0.03
mus = bass + gl + sh + pad
fo = int(1.5 * SR); mus[-fo:] *= np.linspace(1, 0, fo)
mus /= np.max(np.abs(mus)) * 1.1
sf.write("music_bed.wav", mus.astype(np.float32), SR)
print("music_bed.wav", round(TOTAL, 2), "s")
