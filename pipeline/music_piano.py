"""Original synthesized music bed for 'What if a cat caught a falling piano?' -> music_bed.wav
Sneaky low pulse while the piano falls; from the moment the cat starts playing, an original bouncy stride-piano tune
(G major, ~138 BPM: oompah left hand + syncopated right hand, additive piano tone) takes over until the end."""
import json, numpy as np, soundfile as sf
SR = 44100
meta = json.load(open("timing.json")); TOTAL = meta[-1]["end"] + 2.0
N = int(TOTAL * SR); st = {m["id"]: m["start"] for m in meta}; BEAT = 60 / 138
hz = lambda m: 440 * 2 ** ((m - 69) / 12)

def piano(m, dur, g=1.0):
    t = np.arange(int(min(dur * 2.2, 1.6) * SR)) / SR; f = hz(m); out = np.zeros(len(t))
    for h in range(1, 7):
        fh = f * h * np.sqrt(1 + 0.0005 * h * h)
        out += np.sin(2 * np.pi * fh * t) * np.exp(-t * (2.2 + h * 1.3 + f / 400)) / h ** 1.25
    out *= np.clip(t / 0.003, 0, 1) * np.where(t > dur, np.exp(-(t - dur) * 14), 1)
    return out * g

def add(buf, x, sig, g):
    i = int(x * SR); L = min(len(sig), N - i)
    if i >= 0 and L > 0: buf[i:i + L] += sig[:L] * g

mus = np.zeros(N); catch = st["catch"]; p0 = st["play"]
# --- part 1: suspense (E minor low octaves + plucked answers), speeding up in the fall, silent bar before the catch
x, b = 0.0, 0; hit = catch + [q["start"] for q in meta[[m["id"] for m in meta].index("catch")]["sents"]][2] - catch
LOW = [40, 40, 43, 40, 45, 43, 42, 39]; ANS = [[64, 67], [66, 71], [64, 69], [63, 66]]
while x < hit - 0.1:
    add(mus, x, piano(LOW[b % 8], BEAT * .8), .5); add(mus, x, piano(LOW[b % 8] - 12, BEAT * .8), .35)
    if b % 2: [add(mus, x + BEAT * .5, piano(n, BEAT * .3), .22) for n in ANS[(b // 4) % 4]]
    if st["fall"] <= x < catch: add(mus, x + BEAT * .25, piano(76 - (b % 8), BEAT * .2), .16); add(mus, x + BEAT * .75, piano(75 - (b % 8), BEAT * .2), .14)
    x += BEAT; b += 1
# --- part 2: the cat plays
CH = [(43, [59, 62, 67]), (40, [59, 64, 67]), (45, [60, 64, 69]), (38, [60, 66, 69])]   # G  Em  Am  D7
RH = [(0, 79), (.5, 78), (1, 79), (1.5, 83), (2.5, 81), (3, 79), (3.5, 76),
      (4, 76), (4.5, 75), (5, 76), (5.5, 79), (6.5, 83), (7.5, 79),
      (8, 81), (8.5, 80), (9, 81), (9.5, 84), (10.5, 83), (11, 81), (11.5, 79),
      (12, 78), (12.5, 81), (13, 84), (13.5, 81), (14.5, 78), (15, 74)]
x0 = p0 - 0.05
for bar in range(40):
    x = x0 + bar * 4 * BEAT
    if x > TOTAL: break
    root, ch = CH[bar % 4]
    for q, n in ((0, root), (2, root + (7 if bar % 4 != 3 else -5))): add(mus, x + q * BEAT, piano(n, BEAT * .8), .5)
    for q in (1, 3): [add(mus, x + q * BEAT, piano(n, BEAT * .35), .2) for n in ch]
for rep in range(10):
    for q, n in RH:
        sw = BEAT * .1 if q % 1 else 0; x = x0 + (rep * 16 + q) * BEAT + sw
        if x < TOTAL - .4: add(mus, x, piano(n, BEAT * .55), .42); add(mus, x, piano(n - 12, BEAT * .4), .12)
fo = int(1.2 * SR); mus[-fo:] *= np.linspace(1, 0, fo); mus /= np.max(np.abs(mus)) * 1.1
sf.write("music_bed.wav", mus.astype(np.float32), SR); print("music_bed.wav", round(TOTAL, 2), "s")
