"""Voiceover for an episode -> vo.wav + timing.json.
Voice "D" chosen by the user: blend of af_heart 50% + af_nicole 50%, natural phrase pacing,
studio polish (natural_tts.studio). Keep this voice for every video."""
import json, numpy as np, soundfile as sf
import natural_tts as N
import sys, importlib
SCENES = importlib.import_module(sys.argv[1] if len(sys.argv) > 1 else "script").SCENES  # e.g. python3 gen_tts.py script_cold

VOICE = N.voice({"af_heart": 0.5, "af_nicole": 0.5})
SPEED = 1.15   # was 1.03; sped up 2026-12-01 at the user's request (same voice D)
SR = N.SR
gap_sent, gap_scene, gap_title = 0.15, 0.3, 0.2   # tighter pacing (was 0.32, 0.7, 0.35)

# HYPE OPENER (user request 2026-12-01: "make the start more enthusiastic / louder"): the trademark opener
# ("What's up bitches!") is pitched up ~1.5 semitones (brighter, more excited) and, after the studio
# polish, boosted ~+5 dB with a soft limiter so it punches above the rest of the narration.
HYPE_PREFIX, HYPE_SEMITONES, HYPE_DB = "what's up", 1.5, 5.0
def hype_pitch(a, segs):
    r = 2 ** (HYPE_SEMITONES / 12)
    out = np.interp(np.arange(0, len(a), r), np.arange(len(a)), a).astype(np.float32)
    segs[:] = [(p, a0 / r, a1 / r) for p, a0, a1 in segs]
    return out
hype_ranges = []

t = 0.0; audio = []; meta = []
for scene in SCENES:
    sid, title, sents = scene[0], scene[1], scene[2]
    sc = {"id": sid, "title": title, "start": t, "sents": []}
    if title:
        audio.append(np.zeros(int(gap_title * SR), np.float32)); t += gap_title
    for s in sents:
        segs = []
        hype = s.replace("*", "").lower().startswith(HYPE_PREFIX)
        a = N.synth_sentence(s, VOICE, SPEED * (1.06 if hype else 1.0), np.random.default_rng(len(s)), segs)
        if hype: a = hype_pitch(a, segs); hype_ranges.append((t, t + len(a) / SR))
        sc["sents"].append({"text": s, "start": t, "end": t + len(a) / SR,
                            "phrases": [{"text": p, "start": t + a0, "end": t + a1} for p, a0, a1 in segs]})
        audio.append(a); t += len(a) / SR
        audio.append(np.zeros(int(gap_sent * SR), np.float32)); t += gap_sent
    audio.append(np.zeros(int(gap_scene * SR), np.float32)); t += gap_scene
    sc["end"] = t; meta.append(sc)
sf.write("vo_raw.wav", np.concatenate(audio).astype(np.float32), SR)
N.studio("vo_raw.wav", "vo.wav")
if hype_ranges:  # boost the opener after polishing so loudness normalisation can't flatten it
    v, vsr = sf.read("vo.wav"); g = 10 ** (HYPE_DB / 20); env = np.ones(len(v))
    for a0, a1 in hype_ranges:
        i0, i1 = int(a0 * vsr), int(a1 * vsr); ramp = int(0.03 * vsr)
        env[i0:i1] = g; env[max(0, i0 - ramp):i0] = np.linspace(1, g, i0 - max(0, i0 - ramp))
        env[i1:i1 + ramp] = np.linspace(g, 1, len(env[i1:i1 + ramp]))
    v = v * env; pk = np.max(np.abs(v))
    v = np.where(np.abs(v) > 0.6, np.sign(v) * (0.6 + 0.39 * np.tanh((np.abs(v) - 0.6) / 0.39)), v)  # soft limit
    sf.write("vo.wav", v.astype(np.float32), vsr)
json.dump(meta, open("timing.json", "w"), indent=1)
import config
lo, hi = config.VO_TARGET
print("total", round(t, 2), f"s  (target {lo:.1f}-{hi:.1f} s in {config.MODE} mode, {config.WORDS};", "OK)" if lo <= t <= hi else "OUT OF RANGE: add or trim a line)")
for m in meta: print(m["id"], round(m["start"], 2), round(m["end"], 2))
