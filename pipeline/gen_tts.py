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

t = 0.0; audio = []; meta = []
for scene in SCENES:
    sid, title, sents = scene[0], scene[1], scene[2]
    sc = {"id": sid, "title": title, "start": t, "sents": []}
    if title:
        audio.append(np.zeros(int(gap_title * SR), np.float32)); t += gap_title
    for s in sents:
        segs = []
        a = N.synth_sentence(s, VOICE, SPEED, np.random.default_rng(len(s)), segs)
        sc["sents"].append({"text": s, "start": t, "end": t + len(a) / SR,
                            "phrases": [{"text": p, "start": t + a0, "end": t + a1} for p, a0, a1 in segs]})
        audio.append(a); t += len(a) / SR
        audio.append(np.zeros(int(gap_sent * SR), np.float32)); t += gap_sent
    audio.append(np.zeros(int(gap_scene * SR), np.float32)); t += gap_scene
    sc["end"] = t; meta.append(sc)
sf.write("vo_raw.wav", np.concatenate(audio).astype(np.float32), SR)
N.studio("vo_raw.wav", "vo.wav")
json.dump(meta, open("timing.json", "w"), indent=1)
import config
lo, hi = config.VO_TARGET
print("total", round(t, 2), f"s  (target {lo:.1f}-{hi:.1f} s in {config.MODE} mode, {config.WORDS};", "OK)" if lo <= t <= hi else "OUT OF RANGE: add or trim a line)")
for m in meta: print(m["id"], round(m["start"], 2), round(m["end"], 2))
