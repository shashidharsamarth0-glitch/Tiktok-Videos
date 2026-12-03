"""Original synthesized music bed for 'What if you had cheetah speed for 10 seconds?' -> music_bed.wav
Driving chase groove (~140 BPM: kick, offbeat hats, pizzicato bass, marimba arp) from the power-up through the
bus stop; it stalls to a slow, deflated pluck + pad when the run ends (twist) and stays dry for the end."""
import json, numpy as np, soundfile as sf
SR = 44100
meta = json.load(open("timing.json")); TOTAL = meta[-1]["end"] + 2.0
N = int(TOTAL * SR); t = np.arange(N) / SR
st = {m["id"]: m["start"] for m in meta}
BEAT = 60 / 140

def note(f, dur, kind, seed=0):
    tt = np.arange(int(dur * SR)) / SR
    if kind == "pluck":
        return (np.sin(2 * np.pi * f * tt) + 0.35 * np.sin(4 * np.pi * f * tt)) * np.exp(-tt * 7)
    if kind == "mar":
        return (np.sin(2 * np.pi * f * tt) + 0.25 * np.sin(2 * np.pi * f * 3.9 * tt) * np.exp(-tt * 20)) * np.exp(-tt * 9)
    if kind == "hat":
        return np.random.default_rng(seed).normal(0, 1, len(tt)) * np.exp(-tt * 120) * 0.35
    if kind == "kick":
        ph = 2 * np.pi * np.cumsum(50 + 90 * np.exp(-tt * 30)) / SR
        return np.sin(ph) * np.exp(-tt * 9)

def add(buf, i0, sig, g):
    i = int(i0 * SR); L = min(len(sig), N - i)
    if L > 0: buf[i:i + L] += sig[:L] * g

prog = [(220.0, [440.0, 523.3, 659.3, 523.3]), (174.6, [349.2, 440.0, 523.3, 440.0]),
        (261.6, [523.3, 659.3, 784.0, 659.3]), (196.0, [392.0, 493.9, 587.3, 493.9])]
mus = np.zeros(N)
run0, run1 = st["power"] + 2.4, st["twist"]
x, b = 0.0, 0
while x < TOTAL - 1.0:
    running = run0 <= x < run1
    root, arp = prog[(b // 8) % 4]
    if running:
        if b % 2 == 0: add(mus, x, note(0, 0.35, "kick"), 0.55)
        if b % 2 == 1: add(mus, x, note(0, 0.05, "hat", b), 0.3)
        add(mus, x, note(root / 2, 0.3, "pluck"), 0.35)
        add(mus, x, note(arp[b % 4], 0.3, "mar"), 0.2)
    elif x < run0:       # hook + setup: light, bouncy
        if b % 2 == 0: add(mus, x, note(root / 2, 0.5, "pluck"), 0.45)
        if b % 2 == 1: add(mus, x, note(arp[b % 4], 0.4, "mar"), 0.2)
        if b % 4 == 0: add(mus, x, note(0, 0.35, "kick"), 0.35)
    else:                # deflated: half-time sad plucks
        if b % 4 == 0: add(mus, x, note(prog[(b // 16) % 2][0] / 2 * 0.94, 0.9, "pluck"), 0.4)
        if b % 4 == 2: add(mus, x, note(prog[(b // 16) % 2][1][0] * 0.5, 0.7, "mar"), 0.15)
    x += BEAT / 2; b += 1
for k in range(int(TOTAL / (BEAT * 4)) + 1):
    x0 = k * BEAT * 4; root = prog[(k // 2) % 4][0]
    s, e = int(x0 * SR), min(N, int((x0 + BEAT * 4 + 0.5) * SR))
    if s >= N: break
    tt = t[s:e] - x0
    sig = sum(np.sin(2 * np.pi * f * tt) for f in (root, root * 1.19, root * 1.5))
    mus[s:e] += sig * np.clip(tt / 0.6, 0, 1) * np.clip((BEAT * 4 + 0.5 - tt) / 0.6, 0, 1) * 0.03
fo = int(1.5 * SR); mus[-fo:] *= np.linspace(1, 0, fo)
mus /= np.max(np.abs(mus)) * 1.1
sf.write("music_bed.wav", mus.astype(np.float32), SR)
print("music_bed.wav", round(TOTAL, 2), "s")
