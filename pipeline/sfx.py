"""Original synthesized sound effects + auto placement from timing.json (free, numpy only).

Rules adapted from OpenMontage's sound-design / short-form guides (ideas only, no code copied):
  - whoosh on every scene change, starting ~15 ms BEFORE the cut, 400-500 ms long
  - soft pop when a caption with a red *keyword* appears (text-pop accent, <200 ms)
  - riser (1.5-2.5 s) building into the twist, impact on the twist itself
  - SFX sit between voice and music: ~6 dB under the voice, above the music bed
Episodes can add their own beats in their script module:
  SFX = [("mailbox", 1.3, "pop"), ("breath", 7.2, "sparkle")]   # (scene id, seconds into scene, kind)
and pick the twist scene with TWIST = "mailbox" (default: second-to-last scene).
"""
import numpy as np

SR = 44100
_rng = np.random.default_rng(7)

def _t(d): return np.arange(int(d * SR)) / SR

def _lowpass(x, k):
    k = max(1, int(k)); return np.convolve(x, np.ones(k) / k, "same")

def whoosh(d=0.45):
    t = _t(d); n = _rng.normal(0, 1, len(t))
    # sweep: blend from dark to bright and back (moving-average widths), bell envelope
    dark, bright = _lowpass(n, 28), _lowpass(n, 4) - _lowpass(n, 40)
    p = np.sin(np.pi * t / d)
    sig = dark * (1 - p) + bright * p * 1.6
    return sig * p ** 2 * 0.5

def pop(f=880):
    t = _t(0.12)
    fr = f * (1.6 - 0.6 * np.minimum(t / 0.03, 1))
    return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 38) * 0.55

def tick():
    t = _t(0.05)
    return (np.sin(2 * np.pi * 2200 * t) * 0.6 + _rng.normal(0, 0.3, len(t))) * np.exp(-t * 120) * 0.35

def sparkle():
    out = np.zeros(int(0.7 * SR))
    for i, f in enumerate([1568, 2093, 2637, 3136]):
        t = _t(0.45); s = int(i * 0.06 * SR)
        out[s:s + len(t)] += np.sin(2 * np.pi * f * t) * np.exp(-t * 9) * 0.18
    return out

def riser(d=2.0):
    t = _t(d); k = t / d
    tone = np.sin(2 * np.pi * np.cumsum(180 + 900 * k ** 2) / SR) * 0.25
    noise = (_lowpass(_rng.normal(0, 1, len(t)), 6) - _lowpass(_rng.normal(0, 1, len(t)), 30)) * 0.5
    return (tone + noise * k) * k ** 2 * 0.6

def impact():
    t = _t(0.9)
    thump = np.sin(2 * np.pi * np.cumsum(90 - 50 * np.minimum(t / 0.25, 1)) / SR) * np.exp(-t * 6)
    crack = _lowpass(_rng.normal(0, 1, len(t)), 3) * np.exp(-t * 35) * 0.5
    return (thump + crack) * 0.8

def boing():  # comedic beat
    t = _t(0.5)
    fr = 220 + 120 * np.sin(2 * np.pi * 9 * t) * np.exp(-t * 4)
    return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 5) * 0.45

def clang():  # dropped piano: low thud + smashed cluster chord ringing out
    t = _t(1.3); out = np.zeros(len(t)); r = np.random.default_rng(3)
    for f in (55, 58.3, 87.3, 92.5, 130.8, 138.6, 185, 196, 277.2, 311.1, 415.3):
        for h in (1, 2, 3): out += np.sin(2 * np.pi * f * h * (1 + 0.0004 * h * h) * t + r.random() * 6) * np.exp(-t * (2.5 + h * 1.5)) / h * 0.12
    return out * np.clip(t / 0.002, 0, 1) + impact_thud(t)

def impact_thud(t): return np.sin(2 * np.pi * np.cumsum(80 - 40 * np.minimum(t / 0.2, 1)) / SR) * np.exp(-t * 8) * 0.7

def splash():  # big wet burst + droplets pattering
    t = _t(1.2); n = np.random.default_rng(11).normal(0, 1, len(t)); out = (_lowpass(n, 3) - _lowpass(n, 60)) * np.clip(t / 0.02, 0, 1) * np.exp(-t * 4.5) * 0.9
    r = np.random.default_rng(12)
    for _ in range(26):
        i = int((0.25 + r.random() * 0.7) * SR); u = _t(0.05); f = 900 + r.random() * 1600; out[i:i + len(u)] += np.sin(2 * np.pi * f * (1 + 4 * u) * u) * np.exp(-u * 90) * 0.18
    return out

def whale():  # falling whale-song moan
    t = _t(1.3); f = 420 - 250 * (t / 1.3) ** 0.8 + 9 * np.sin(2 * np.pi * 6 * t); p = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(p) + 0.5 * np.sin(2 * p) + 0.25 * np.sin(3 * p)) * np.clip(t / 0.12, 0, 1) * np.clip((1.3 - t) / 0.4, 0, 1) * 0.4

def glass():  # window shatter: sharp crack + a shower of high glassy tinkles
    t = _t(1.2); out = _lowpass(_rng.normal(0, 1, len(t)), 2) * np.exp(-t * 25) * 0.7
    for _ in range(26):
        t0 = _rng.random() * 0.9; f = 2500 + _rng.random() * 4500; i0 = int(t0 * SR); tt = _t(0.12)
        seg = np.sin(2 * np.pi * f * tt) * np.exp(-tt * 45) * (0.2 + 0.25 * _rng.random()); L = min(len(seg), len(out) - i0); out[i0:i0 + L] += seg[:L]
    return out * 0.8

def bell():  # elevator alarm bell: fast clapper on a small gong
    t = _t(0.85); out = np.zeros(len(t))
    for k in range(17):
        i = int(k * 0.045 * SR); u = t[:len(t) - i]
        out[i:] += sum(np.sin(2 * np.pi * f * u) * g for f, g in ((1180, .5), (2790, .3), (4310, .18))) * np.exp(-u * 16) * 0.3
    return out * np.clip((0.85 - t) / 0.1, 0, 1)

def ding():  # elevator arrival chime: two soft notes
    out = np.zeros(int(1.3 * SR))
    for i, f in enumerate((1046.5, 784)):
        t = _t(0.9); a = int(i * 0.28 * SR); out[a:a + len(t)] += (np.sin(2 * np.pi * f * t) + .3 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 5) * .45
    return out

KINDS = {"bell": bell, "ding": ding, "glass": glass, "splash": splash, "whale": whale, "clang": clang, "whoosh": whoosh, "pop": pop, "tick": tick, "sparkle": sparkle, "riser": riser, "impact": impact, "boing": boing}
GAIN = {"bell": 0.4, "ding": 0.55, "glass": 0.7, "splash": 0.75, "whale": 0.4, "clang": 0.85, "whoosh": 0.55, "pop": 0.32, "tick": 0.25, "sparkle": 0.35, "riser": 0.5, "impact": 0.8, "boing": 0.45}

def events(meta, script_module=None):
    """Auto SFX timeline from timing.json (+ optional episode extras)."""
    ev = []
    for sc in meta[1:]:
        ev.append((sc["start"] - 0.015 - 0.2, "whoosh"))   # whoosh peak lands on the cut
    for sc in meta:
        for s in sc["sents"]:
            for p in s["phrases"]:
                if "*" in p["text"]: ev.append((p["start"] + 0.02, "pop"))
    s0 = meta[0]["sents"][0]
    if s0["text"].replace("*", "").lower().startswith("what's up"):   # trademark opener: whoosh-in + impact + sparkle
        ev += [(s0["start"] + 0.01, "impact"), (s0["start"] + 0.02, "sparkle")]
    ids = [sc["id"] for sc in meta]
    twist = getattr(script_module, "TWIST", None) or (ids[-2] if len(ids) > 2 else ids[-1])
    tw = meta[ids.index(twist)]["start"]
    ev.append((tw - 2.0, "riser")); ev.append((tw - 0.01, "impact"))
    for sid, off, kind in getattr(script_module, "SFX", []):
        ev.append((meta[ids.index(sid)]["start"] + off, kind))
    return sorted(ev)

def render(ev, n_samples):
    out = np.zeros(n_samples)
    cache = {}
    for t0, kind in ev:
        if kind not in cache: cache[kind] = KINDS[kind]()
        s = cache[kind]; i = int(max(0, t0) * SR); L = min(len(s), n_samples - i)
        if L > 0: out[i:i + L] += s[:L] * GAIN[kind]
    return out
