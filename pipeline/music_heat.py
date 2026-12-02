"""Original synthesized music bed for 'What if you wore a parka in Death Valley?' -> music_bed.wav
Lazy desert western feel: twangy plucked bass on a slow shuffle, a wobbly "heat-haze" lead (detuned
sine with vibrato), shaker ticks, ~100 BPM. Gets tenser (faster ticks, higher drone) in the core scene,
cuts to a near-silent hum at the twist, then back to the relaxed groove for the CTA."""
import json, numpy as np, soundfile as sf
SR = 44100
meta = json.load(open("timing.json")); TOTAL = meta[-1]["end"] + 2.0
N = int(TOTAL * SR); t = np.arange(N) / SR
st = {m["id"]: m["start"] for m in meta}
BEAT = 60 / 100

def add(buf, i0, sig, g):
    i = int(i0 * SR); L = min(len(sig), N - i)
    if L > 0: buf[i:i + L] += sig[:L] * g

def twang(f, dur):
    tt = np.arange(int(dur * SR)) / SR
    bend = f * (1 + 0.03 * np.exp(-tt * 20))           # slight pitch drop = twang
    ph = 2 * np.pi * np.cumsum(bend) / SR
    return (np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.25 * np.sin(3 * ph)) * np.exp(-tt * 5)

def lead(f, dur):
    tt = np.arange(int(dur * SR)) / SR
    vib = 1 + 0.012 * np.sin(2 * np.pi * 5.5 * tt)
    ph = 2 * np.pi * np.cumsum(f * vib) / SR
    env = np.clip(tt / 0.08, 0, 1) * np.clip((dur - tt) / 0.2, 0, 1)
    return (np.sin(ph) + 0.6 * np.sin(ph * 1.003)) * env

def shaker(seed):
    tt = np.arange(int(0.06 * SR)) / SR
    return np.random.default_rng(seed).normal(0, 1, len(tt)) * np.exp(-tt * 70) * 0.35

# E minor-ish desert progression: Em - D - C - B7
prog = [(82.4, [329.6, 392.0, 493.9]), (73.4, [293.7, 370.0, 440.0]), (65.4, [261.6, 329.6, 392.0]), (61.7, [311.1, 370.0, 493.9])]
melody = [659.3, 587.3, 493.9, 587.3, 659.3, 784.0, 659.3, 587.3]
bass, ld, sh, pad = np.zeros(N), np.zeros(N), np.zeros(N), np.zeros(N)
x, b = 0.0, 0
t_core, t_tw, t_end = st["core"], st["twist"], st["end"]
while x < TOTAL - 0.8:
    tense = t_core <= x < t_tw
    root, chord = prog[(b // 8) % 4]
    swing = 0.06 if b % 2 else 0.0
    if b % 4 in (0, 3): add(bass, x + swing, twang(root * 2, 0.5), 0.5)
    if b % 8 == 0: add(ld, x, lead(melody[(b // 8) % 8], BEAT * 3.2), 0.07)
    if tense or b % 2 == 1: add(sh, x + swing, shaker(b), 0.3 if tense else 0.18)
    x += BEAT / 2; b += 1
for k in range(int(TOTAL / (BEAT * 4)) + 1):
    x0 = k * BEAT * 4; root, chord = prog[k % 4]
    s, e = int(x0 * SR), min(N, int((x0 + BEAT * 4 + 0.5) * SR))
    if s >= N: break
    tt = t[s:e] - x0
    sig = sum(np.sin(2 * np.pi * f * tt) for f in chord)
    pad[s:e] += sig * np.clip(tt / 0.6, 0, 1) * np.clip((BEAT * 4 + 0.5 - tt) / 0.6, 0, 1) * 0.03
mus = bass + ld + sh + pad
# tension drone in the core scene
cs, ce = int(t_core * SR), int(t_tw * SR)
mus[cs:ce] += 0.05 * np.sin(2 * np.pi * 246.9 * t[cs:ce]) * np.linspace(0.3, 1, ce - cs)
# twist: groove drops out to a low hum, back in at the end
vs, ve = int(t_tw * SR), int(t_end * SR)
mus[vs:ve] = mus[vs:ve] * 0.3 + 0.04 * np.sin(2 * np.pi * 82.4 * t[vs:ve])
fo = int(1.5 * SR); mus[-fo:] *= np.linspace(1, 0, fo)
mus /= np.max(np.abs(mus)) * 1.1
sf.write("music_bed.wav", mus.astype(np.float32), SR)
print("music_bed.wav", round(TOTAL, 2), "s")
