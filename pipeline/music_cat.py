"""Original synthesized music bed for 'What if a bowling ball fell on a cat with 9 lives?' -> music_bed.wav
Sequel to the penny episode, so the same family of sound but faster and sneakier (~132 BPM, F major / D minor):
plucked walking bass + staccato marimba + swung hats; the cat's free fall drops to floaty marimba arpeggios,
ball #2 at the end goes minor with stabs."""
import json, numpy as np, soundfile as sf
SR = 44100
meta = json.load(open("timing.json")); TOTAL = meta[-1]["end"] + 2.0
N = int(TOTAL * SR); t = np.arange(N) / SR
st = {m["id"]: m["start"] for m in meta}
BEAT = 60 / 132
SHIFT = 2 ** (5 / 12)   # up a fourth from the penny key

def note(f, dur, kind, seed=0):
    tt = np.arange(int(dur * SR)) / SR
    if kind == "bass": return (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(4 * np.pi * f * tt)) * np.exp(-tt * 5) * np.clip(tt / 0.004, 0, 1)
    if kind == "mar": return (np.sin(2 * np.pi * f * tt) + 0.25 * np.sin(2 * np.pi * f * 4 * tt) * np.exp(-tt * 30)) * np.exp(-tt * 9)
    if kind == "hat":
        r = np.random.default_rng(seed).normal(0, 1, len(tt)); r = np.diff(r, prepend=0)
        return r * np.exp(-tt * 60) * 0.25

def add(buf, i0, sig, g):
    i = int(i0 * SR); L = min(len(sig), N - i)
    if L > 0: buf[i:i + L] += sig[:L] * g

# C major-ish I-vi-ii-V walking lines (4 bass notes per bar) + chord tones
BARS = [([130.8, 164.8, 196.0, 220.0], [261.6, 329.6, 392.0]), ([110.0, 130.8, 164.8, 196.0], [220.0, 261.6, 329.6]),
        ([146.8, 174.6, 220.0, 196.0], [293.7, 349.2, 440.0]), ([98.0, 123.5, 146.8, 174.6], [246.9, 293.7, 392.0])]
MIN = [([110.0, 130.8, 164.8, 130.8], [220.0, 261.6, 329.6]), ([87.3, 110.0, 130.8, 110.0], [174.6, 220.0, 261.6])]
f0, f1 = st["para"], st["end"]            # floaty free-fall section
p0, p1 = st["end"] + 1.3, st["end"] + 6.0  # ball #2: minor stabs
bass, mar, hat = (np.zeros(N) for _ in range(3))
x, b = 0.0, 0
while x < TOTAL - 1.0:
    floaty = f0 <= x < f1; tense = p0 <= x < p1
    bar = (MIN[(b // 4) % 2] if tense else BARS[(b // 4) % 4]); bl, ch = [f * SHIFT for f in bar[0]], [f * SHIFT for f in bar[1]]
    if not floaty: add(bass, x, note(bl[b % 4], BEAT * 0.9, "bass"), 0.55)
    if floaty:
        for j, f in enumerate(ch): add(mar, x + j * BEAT / 3, note(f * 2, 0.5, "mar"), 0.10)
    elif tense:
        if b % 2 == 0:
            for f in ch: add(mar, x, note(f, 0.3, "mar"), 0.12)
    else:
        if b % 2 == 1:
            for f in ch: add(mar, x + BEAT * 0.1, note(f, 0.25, "mar"), 0.09)   # off-beat skank
    if not floaty:
        add(hat, x, note(0, 0.06, "hat", 400 + b), 0.18)
        add(hat, x + BEAT * 0.66, note(0, 0.05, "hat", 900 + b), 0.10)                 # swung 'and'
    x += BEAT; b += 1
mus = bass + mar + hat
fo = int(1.5 * SR); mus[-fo:] *= np.linspace(1, 0, fo)
mus /= np.max(np.abs(mus)) * 1.1
sf.write("music_bed.wav", mus.astype(np.float32), SR)
print("music_bed.wav", round(TOTAL, 2), "s")
