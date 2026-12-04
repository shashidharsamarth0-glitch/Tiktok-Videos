"""Original synthesized music bed for 'What if you grew back to normal size?' -> music_bed.wav
Bouncy pizzicato + marimba (shrink-saga callback), ~124 BPM; rising "growth" sweeps when he grows, a held breath
(music thins to a tense tremolo) during the fall, a bright brassy-square stab on the crumb lift, then warm and slow."""
import json, numpy as np, soundfile as sf
SR = 44100
meta = json.load(open("timing.json")); TOTAL = meta[-1]["end"] + 2.0
N = int(TOTAL * SR); t = np.arange(N) / SR
st = {m["id"]: m["start"] for m in meta}; en = {m["id"]: m["end"] for m in meta}
sc = {m["id"]: m for m in meta}
BEAT = 60 / 124

def note(f, dur, kind, seed=0):
    tt = np.arange(int(dur * SR)) / SR
    if kind == "pluck": return (np.sin(2 * np.pi * f * tt) + 0.35 * np.sin(4 * np.pi * f * tt)) * np.exp(-tt * 7)
    if kind == "mar": return (np.sin(2 * np.pi * f * tt) + 0.25 * np.sin(2 * np.pi * f * 3.9 * tt) * np.exp(-tt * 20)) * np.exp(-tt * 9)
    if kind == "tick": return np.random.default_rng(seed).normal(0, 1, len(tt)) * np.exp(-tt * 90) * 0.4
    if kind == "sq":   # soft square stab
        return np.tanh(3 * np.sin(2 * np.pi * f * tt)) * np.exp(-tt * 3) * np.clip(tt / 0.01, 0, 1)
    if kind == "rise":  # upward sweep (growing)
        ph = 2 * np.pi * np.cumsum(f * (1 + 3 * tt / dur)) / SR
        return np.sin(ph) * np.sin(np.pi * tt / dur) ** 2

def add(buf, i0, sig, g):
    i = int(i0 * SR); L = min(len(sig), N - i)
    if L > 0: buf[i:i + L] += sig[:L] * g

major = [(261.6, [523.3, 659.3, 784.0, 659.3]), (220.0, [440.0, 523.3, 659.3, 523.3]),
         (174.6, [349.2, 440.0, 523.3, 440.0]), (196.0, [392.0, 493.9, 587.3, 493.9])]
fsc = sc["fall"]; t_fall0 = fsc["start"] + max(1.9, fsc["sents"][1]["start"] - fsc["start"] - 2.0); t_land = fsc["sents"][1]["start"] - 0.15
t_end = st["end"]
bass, mar, ticks, pad, fx = (np.zeros(N) for _ in range(5))
x, b = 0.0, 0
while x < TOTAL - 1.0:
    falling = t_fall0 <= x < t_land; cozy = x >= t_end
    root, arp = major[(b // 8) % 4]
    if not falling:
        if b % 2 == 0: add(bass, x, note(root / 2, 0.6, "pluck"), 0.5)
        step = 2 if cozy else 1
        if b % step == 0: add(mar, x, note(arp[b % 4] * (0.5 if cozy else 1), 0.5, "mar"), 0.16 if cozy else 0.22)
        if b % 2 == 1: add(ticks, x, note(0, 0.05, "tick", 1000 + b), 0.12)
    else:
        add(ticks, x, note(0, 0.05, "tick", 2000 + b), 0.2)
    x += BEAT / 2; b += 1
# tense tremolo during the fall
s0, s1 = int(t_fall0 * SR), int(t_land * SR); tt = t[s0:s1] - t_fall0
pad[s0:s1] += (np.sin(2 * np.pi * 440 * tt) + np.sin(2 * np.pi * 466.2 * tt)) * (0.5 + 0.5 * np.sin(2 * np.pi * 12 * tt)) * 0.03 * np.clip(tt / 0.3, 0, 1)
# growth sweeps
for t0, d in ((st["fall"] + 0.2, 1.6), (st["normal"] + 0.15, 1.7)):
    add(fx, t0, note(220, d, "rise"), 0.12); add(fx, t0, note(330, d, "rise"), 0.08)
# landing + crumb-lift stabs
add(fx, t_land, note(130.8, 0.6, "sq"), 0.18)
for k, f in enumerate((392.0, 523.3, 659.3)): add(fx, st["strong"] + 0.55 + k * 0.08, note(f, 0.5, "sq"), 0.08)
# soft pad underneath
for k in range(int(TOTAL / (BEAT * 4)) + 1):
    x0 = k * BEAT * 4; root = major[k % 4][0]
    s, e = int(x0 * SR), min(N, int((x0 + BEAT * 4 + 0.5) * SR))
    if s >= N: break
    tt = t[s:e] - x0
    sig = sum(np.sin(2 * np.pi * f * tt) for f in (root, root * 1.26, root * 1.5))
    pad[s:e] += sig * np.clip(tt / 0.6, 0, 1) * np.clip((BEAT * 4 + 0.5 - tt) / 0.6, 0, 1) * 0.03
mus = bass + mar + ticks + pad + fx
fo = int(1.5 * SR); mus[-fo:] *= np.linspace(1, 0, fo)
mus /= np.max(np.abs(mus)) * 1.1
sf.write("music_bed.wav", mus.astype(np.float32), SR)
print("music_bed.wav", round(TOTAL, 2), "s")
