"""Original synthesized music bed for 'What if you shrank to the size of an ant?' -> music_bed.wav
Playful, small-sounding: plucked pizzicato bass + marimba-like arpeggio + soft pad, ~112 BPM.
Turns tense (minor, faster ticks) for the ant/vacuum scenes, then warm and slow inside the bag."""
import json, numpy as np, soundfile as sf
SR = 44100
meta = json.load(open("timing.json")); TOTAL = meta[-1]["end"] + 2.0
N = int(TOTAL * SR); t = np.arange(N) / SR
ids = [m["id"] for m in meta]; st = {m["id"]: m["start"] for m in meta}
BEAT = 60 / 112

def note(f, dur, kind):
    tt = np.arange(int(dur * SR)) / SR
    if kind == "pluck":   # pizzicato bass
        return (np.sin(2 * np.pi * f * tt) + 0.35 * np.sin(4 * np.pi * f * tt)) * np.exp(-tt * 7)
    if kind == "mar":     # marimba-ish
        return (np.sin(2 * np.pi * f * tt) + 0.25 * np.sin(2 * np.pi * f * 3.9 * tt) * np.exp(-tt * 20)) * np.exp(-tt * 9)
    if kind == "tick":
        return np.random.default_rng(int(f)).normal(0, 1, len(tt)) * np.exp(-tt * 90) * 0.4

def add(buf, i0, sig, g):
    i = int(i0 * SR); L = min(len(sig), N - i)
    if L > 0: buf[i:i + L] += sig[:L] * g

major = [(261.6, [523.3, 659.3, 784.0, 659.3]), (220.0, [440.0, 523.3, 659.3, 523.3]),
         (174.6, [349.2, 440.0, 523.3, 440.0]), (196.0, [392.0, 493.9, 587.3, 493.9])]
minor = [(220.0, [440.0, 523.3, 659.3, 523.3]), (174.6, [440.0, 523.3, 698.5, 523.3]),
         (164.8, [415.3, 493.9, 659.3, 493.9]), (220.0, [440.0, 523.3, 659.3, 880.0])]
bass, mar, ticks, pad = np.zeros(N), np.zeros(N), np.zeros(N), np.zeros(N)
x, b = 0.0, 0
t_ant, t_end = st["ant"], st["end"]
while x < TOTAL - 1.0:
    tense = t_ant <= x < t_end; cozy = x >= t_end
    prog = minor if tense else major
    root, arp = prog[(b // 8) % 4]
    if b % 2 == 0: add(bass, x, note(root / 2, 0.6, "pluck"), 0.5)
    step = 2 if cozy else 1
    if b % step == 0: add(mar, x, note(arp[b % 4] * (1 if not cozy else 0.5), 0.5, "mar"), 0.22 if not cozy else 0.16)
    if tense or b % 2 == 1: add(ticks, x, note(1000 + b, 0.05, "tick"), 0.25 if tense else 0.12)
    x += BEAT / 2; b += 1
# soft pad underneath (chord roots, slow)
for k in range(int(TOTAL / (BEAT * 4)) + 1):
    x0 = k * BEAT * 4; tense = t_ant <= x0 < t_end
    root = (minor if tense else major)[(k // 1) % 4][0]
    s, e = int(x0 * SR), min(N, int((x0 + BEAT * 4 + 0.5) * SR))
    if s >= N: break
    tt = t[s:e] - x0
    sig = sum(np.sin(2 * np.pi * f * tt) for f in (root, root * 1.26 if not tense else root * 1.19, root * 1.5))
    pad[s:e] += sig * np.clip(tt / 0.6, 0, 1) * np.clip((BEAT * 4 + 0.5 - tt) / 0.6, 0, 1) * 0.035
# the drop + fall: music thins out (bass only) for a beat of comedy
mus = bass + mar + ticks + pad
fs, fe = int((st["fall"] + 2.2) * SR), int((st["fall"] + 6.3) * SR)
mus[fs:fe] = (bass[fs:fe] * 0.6 + pad[fs:fe])
# the vacuum: everything cuts out at the twist except a low hum, back in at the end
vs, ve = int(st["vacuum"] * SR), int(st["end"] * SR)
hum = 0.05 * np.sin(2 * np.pi * 98 * t[vs:ve]) + 0.03 * np.sin(2 * np.pi * 196 * t[vs:ve])
mus[vs:ve] = mus[vs:ve] * 0.35 + hum
fo = int(1.5 * SR); mus[-fo:] *= np.linspace(1, 0, fo)
mus /= np.max(np.abs(mus)) * 1.1
sf.write("music_bed.wav", mus.astype(np.float32), SR)
print("music_bed.wav", round(TOTAL, 2), "s")
