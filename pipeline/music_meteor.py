"""Original synthesized music bed for 'What if a meteor exploded over your town?' -> music_bed.wav
Space-disaster pulse: low synth bass + plucked arps (~128 BPM, E minor) under the fireball; a big hit at the burst; near-silence
(just a high shimmer) for 'the flash is silent'; ticking clock pulse for the countdown; hard stop at BOOM; goofy bright
plucks (E major) for the selfie reveal + CTA."""
import json, numpy as np, soundfile as sf
SR = 44100
meta = json.load(open("timing.json")); TOTAL = meta[-1]["end"] + 2.0
N = int(TOTAL * SR); st = {m["id"]: m["start"] for m in meta}; burst = st["boom"] + 1.15; boom = st["end"] + 0.5
BEAT = 60 / 128; buf = np.zeros(N)
def add(t0, sig, g):
    i = int(t0 * SR); L = min(len(sig), N - i)
    if L > 0 and i >= 0: buf[i:i + L] += sig[:L] * g
def pluck(f, d=0.45):
    t = np.arange(int(d * SR)) / SR; return (np.sin(2 * np.pi * f * t) + .35 * np.sin(2 * np.pi * f * 2 * t) + .15 * np.sign(np.sin(2 * np.pi * f * t))) * np.exp(-t * 8) * np.clip(t / .003, 0, 1)
def bass(f, d=0.4):
    t = np.arange(int(d * SR)) / SR; s = np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 2 * t + 1); return s * np.exp(-t * 4) * np.clip(t / .01, 0, 1)
def kick():
    t = np.arange(int(.3 * SR)) / SR; return np.sin(2 * np.pi * np.cumsum(55 + 90 * np.exp(-t * 35)) / SR) * np.exp(-t * 9)
def hat(seed):
    t = np.arange(int(.05 * SR)) / SR; return np.diff(np.random.default_rng(seed).normal(0, 1, len(t)), prepend=0) * np.exp(-t * 70) * .3
def shimmer(d):
    t = np.arange(int(d * SR)) / SR; return sum(np.sin(2 * np.pi * f * t + k) for k, f in enumerate([1318, 1976, 2637])) * .15 * np.clip(t / 1, 0, 1) * np.clip((d - t) / .5, 0, 1)
m2f = lambda m: 440 * 2 ** ((m - 69) / 12)
roots = [40, 36, 38, 35]; arps = [[64, 67, 71, 74], [60, 64, 67, 71], [62, 66, 69, 74], [59, 63, 66, 71]]
happy = [[52, [68, 71, 76, 71]], [45, [69, 73, 76, 73]], [47, [71, 75, 78, 75]], [52, [68, 71, 76, 80]]]
x, b = 0.0, 0
while x < TOTAL - 1:
    bar, s = (b // 8) % 4, b % 8
    if x < st["trap"]:
        if s % 2 == 0: add(x, bass(m2f(roots[bar])), .55)
        add(x, pluck(m2f(arps[bar][s % 4] + (12 if s > 3 else 0))), .22)
        if s in (0, 4): add(x, kick(), .6)
        add(x, hat(b), .25 if s % 2 else .1)
    elif st["rule"] <= x < boom - .05:
        if s % 2 == 0: add(x, pluck(m2f(88 if s % 4 == 0 else 83), .12), .18)   # clock tick
        if s == 0: add(x, bass(m2f(40), .8), .5)
        if x > st["rule"] + 2.5 and s % 2: add(x, kick(), .35)
    elif x >= st["end"] + 2.6:
        root, arp = happy[bar]
        if s % 4 == 0: add(x, bass(m2f(root), .5), .45)
        add(x, pluck(m2f(arp[s % 4])), .26); add(x, hat(b), .2 if s % 2 else .08)
        if s in (2, 6): add(x, kick(), .3)
    x += BEAT / 2; b += 1
add(st["trap"], shimmer(st["rule"] - st["trap"]), 1.0)   # the eerie silent stretch
t = np.arange(int(2.5 * SR)) / SR; 0 and add(burst, (np.sin(2 * np.pi * 41 * t) + .5 * np.random.default_rng(1).normal(0, 1, len(t)) * np.exp(-t * 3)) * np.exp(-t * 1.6), 1.0)
buf[-int(1.5 * SR):] *= np.linspace(1, 0, int(1.5 * SR)); buf /= np.max(np.abs(buf)) * 1.1
sf.write("music_bed.wav", buf.astype(np.float32), SR); print("music_bed.wav", round(TOTAL, 2), "s")
