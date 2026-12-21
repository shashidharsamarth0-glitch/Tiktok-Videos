"""Original synthesized music bed for 'What if you met a megalodon?' -> music_bed.wav
Tropical-noon steel-pan/marimba groove (~120 BPM, F major) that gets interrupted by a
heartbeat pulse (low D "lub-dub" + a quiet minor-third shimmer; deliberately NOT a two-note semitone shark motif) while the shark is described; sunny groove back for the twist + CTA."""
import json, numpy as np, soundfile as sf
SR = 44100
meta = json.load(open("timing.json")); TOTAL = meta[-1]["end"] + 2.0
N = int(TOTAL * SR); st = {m["id"]: m["start"] for m in meta}
BEAT = 60 / 120; buf = np.zeros(N)
def add(t0, sig, g):
    i = int(t0 * SR); L = min(len(sig), N - i)
    if L > 0: buf[i:i + L] += sig[:L] * g
def pan(f, d=0.55):   # steel-pan-ish: fundamental + detuned 2nd/3rd partials, quick decay
    t = np.arange(int(d * SR)) / SR
    return (np.sin(2 * np.pi * f * t) + .45 * np.sin(2 * np.pi * f * 2.01 * t) * np.exp(-t * 6) + .2 * np.sin(2 * np.pi * f * 3.98 * t) * np.exp(-t * 14)) * np.exp(-t * 5) * np.clip(t / .003, 0, 1)
def bass(f, d=0.45):
    t = np.arange(int(d * SR)) / SR; return (np.sin(2 * np.pi * f * t) + .3 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 4) * np.clip(t / .005, 0, 1)
def shk(seed, d=0.06):
    t = np.arange(int(d * SR)) / SR; return np.diff(np.random.default_rng(seed).normal(0, 1, len(t)), prepend=0) * np.exp(-t * 55) * .3
def kick():
    t = np.arange(int(.25 * SR)) / SR; return np.sin(2 * np.pi * np.cumsum(55 + 90 * np.exp(-t * 30)) / SR) * np.exp(-t * 12)
m2f = lambda m: 440 * 2 ** ((m - 69) / 12)
chords = [(41, [65, 69, 72, 69]), (46, [65, 70, 74, 70]), (48, [67, 72, 76, 72]), (41, [65, 69, 72, 77])]
tense0, tense1 = st["extinct"] + 4.6, st["end"] + 1.7     # tension from "Bad news..." until the float gets eaten
x, b = 0.0, 0
while x < TOTAL - 1:
    bar, s = (b // 8) % 4, b % 8
    if tense0 <= x < tense1:
        if s in (0, 4): add(x, kick(), .75); add(x, bass(m2f(38), .35), .6)          # heartbeat "lub"
        if s in (1, 5): add(x + .06, kick(), .45)                                    # "dub"
        if s == 2 and x > st["size"]: add(x, pan(m2f(74 if bar % 2 else 77), .6), .07)
        if s == 6 and x > st["size"]: add(x, pan(m2f(73), .6), .06)
        if s % 2 == 0: add(x, shk(b), .08)
    else:
        root, arp = chords[bar]
        if s in (0, 3, 6): add(x, bass(m2f(root)), .7)
        if s in (0, 4): add(x, kick(), .5)
        add(x, pan(m2f(arp[s % 4] + (12 if s >= 4 else 0))), .22); add(x, shk(b), .22 if s % 2 else .1)
        if s in (2, 5): add(x, pan(m2f(arp[(s + 1) % 4] + 12), .3), .12)
    x += BEAT / 2; b += 1
buf[-int(1.5 * SR):] *= np.linspace(1, 0, int(1.5 * SR)); buf /= np.max(np.abs(buf)) * 1.1
sf.write("music_bed.wav", buf.astype(np.float32), SR); print("music_bed.wav", round(TOTAL, 2), "s")
