"""Original synthesized music bed for 'What if you got stuck in an elevator?' -> music_bed.wav
Cheesy elevator bossa nova (~132 BPM; soft electric piano, round bass, rim + shaker, vibraphone doodle, original changes in F). It dies with a tape-stop when
the car jerks (low hum + heartbeat), sneaks back in once the cables turn out fine, and gets sleigh bells when help arrives."""
import json, numpy as np, soundfile as sf
SR = 44100
meta = json.load(open("timing.json")); TOTAL = meta[-1]["end"] + 2.0
N = int(TOTAL * SR); st = {m["id"]: m["start"] for m in meta}; stop = st["fall"] + .38; back = st["fall"] + 4.9; bells = st["end"] + .85
E8 = 60 / 132 / 2; rng = np.random.default_rng(9); m2f = lambda m: 440 * 2 ** ((m - 69) / 12)
T = lambda d: np.arange(int(d * SR)) / SR
def add(b, t0, s, g):
    i = int(t0 * SR); L = min(len(s), len(b) - i)
    if L > 0: b[i:i + L] += s[:L] * g
def ep(f, d=.5): t = T(d); return (np.sin(2 * np.pi * f * t + 1.1 * np.exp(-t * 7) * np.sin(2 * np.pi * f * t)) + .15 * np.sin(8 * np.pi * f * t) * np.exp(-t * 20)) * np.exp(-t * 4) * np.clip(t / .006, 0, 1) * np.clip((d - t) / .05, 0, 1)
def bass(f, d=.42): t = T(d); return (np.sin(2 * np.pi * f * t) + .3 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 3.5) * np.clip(t / .008, 0, 1) * np.clip((d - t) / .05, 0, 1)
def vib(f, d=1.0): t = T(d); return np.sin(2 * np.pi * f * t) * (1 + .3 * np.sin(2 * np.pi * 5.5 * t)) * np.exp(-t * 3.2) * np.clip(t / .004, 0, 1)
def rim(): t = T(.05); return (np.sin(2 * np.pi * 1700 * t) + .5 * rng.normal(0, 1, len(t))) * np.exp(-t * 90)
def shk(): t = T(.06); return np.diff(rng.normal(0, 1, len(t)), prepend=0) * np.exp(-t * 50)
def slb(): t = T(.18); return sum(np.sin(2 * np.pi * f * t) for f in (4200, 5300, 6700)) * np.exp(-t * 22) * .3
CH = [([57, 60, 64, 67], 41), ([58, 62, 65, 69], 43), ([58, 62, 64, 69], 36), ([57, 60, 64, 67], 41), ([57, 60, 62, 65], 38), ([55, 58, 62, 65], 43), ([58, 62, 64, 67], 36), ([57, 60, 64, 65], 41)]
MEL = [[72, 0, 0, 76, 0, 74, 0, 72], [0, 0, 70, 0, 74, 0, 77, 0], [76, 0, 74, 0, 0, 70, 0, 69], [72, 0, 0, 0, 0, 0, 0, 0], [69, 0, 72, 0, 74, 0, 0, 77], [0, 74, 0, 0, 70, 0, 74, 0], [72, 0, 70, 0, 0, 67, 0, 70], [69, 0, 0, 0, 72, 0, 77, 0]]
def bossa(d, bar0=0, bell_from=1e9, t_off=0):
    b = np.zeros(int((d + 1.5) * SR)); x = 0; k = 0
    while x < d:
        c, root = CH[(k // 8 + bar0) % 8]; s = k % 8
        if s in (0, 3, 4, 7): add(b, x, bass(m2f(root + (7 if s in (4, 3) else 0))), .55)
        if s in (1, 3, 6) or (s == 4 and k % 16 > 7): [add(b, x, ep(m2f(n)), .13) for n in c]
        if s in (0, 3, 6) or (k % 16 in (10, 13)): add(b, x, rim(), .09)
        add(b, x, shk(), .07 if s % 2 else .035); n = MEL[(k // 8 + bar0) % 8][s]
        if n: add(b, x, vib(m2f(n)), .2)
        if x + t_off > bell_from and s % 2 == 0: add(b, x, slb(), .16)
        x += E8; k += 1
    return b
buf = np.zeros(N); a = bossa(stop + .8); i = int(stop * SR); buf[:i] = a[:i]
n = int(.55 * SR); rate = np.linspace(1, 0, n) ** .8; buf[i:i + n] += np.interp(i + np.cumsum(rate), np.arange(len(a)), a) * np.linspace(1, .4, n)      # tape stop
t = T(back - stop - .4); hum = (np.sin(2 * np.pi * 55 * t) + .4 * np.sin(2 * np.pi * 82.5 * t)) * np.clip(t / .6, 0, 1) * np.clip((t[-1] - t) / .4, 0, 1); add(buf, stop + .4, hum, .2)
x = stop + .7
while x < back - .5:
    for o, g in ((0, .5), (.17, .3)): u = T(.2); add(buf, x + o, np.sin(2 * np.pi * np.cumsum(50 + 50 * np.exp(-u * 30)) / SR) * np.exp(-u * 14), g)
    x += .78
add(buf, back, bossa(TOTAL - back, 0, bells, back), 1)
buf[-int(1.5 * SR):] *= np.linspace(1, 0, int(1.5 * SR)); buf /= np.max(np.abs(buf)) * 1.1
sf.write("music_bed.wav", buf.astype(np.float32), SR); print("music_bed.wav", round(TOTAL, 2), "s")
