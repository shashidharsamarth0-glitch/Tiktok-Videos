"""More natural Kokoro narration: phrase-level synthesis, varied pacing, natural pauses,
optional voice blend, and warm 'studio' post-processing (EQ, compression, light room)."""
import re, numpy as np, soundfile as sf, subprocess, os, tempfile
from kokoro_onnx import Kokoro

SR = 24000
# Pacing (user asked for faster videos on 2026-12-01: short attention spans). Tighter pauses, same voice.
PACE = {"comma": (0.07, 0.11), "pause_long": (0.2, 0.28), "phrase": 0.1, "short_phrase_slow": 0.98}
_k = None
def kok():
    global _k
    if _k is None: _k = Kokoro("kokoro.onnx", "voices.bin")
    return _k

def voice(blend):
    """blend: 'af_heart' or {'af_heart':0.6,'af_bella':0.4}"""
    if isinstance(blend, str): return blend
    k = kok(); return sum(w * k.get_voice_style(n) for n, w in blend.items()).astype(np.float32)

def phrases(sentence):
    # split on commas / ellipses / dashes / em-dash, keep the punctuation that ended each piece
    parts = re.split(r"(\.\.\.|…|,|—| - )", sentence)
    out = []; buf = ""
    for p in parts:
        if p in ("...", "…", ",", "—", " - "):
            out.append((buf.strip(), "pause_long" if p in ("...", "…", "—", " - ") else "comma")); buf = ""
        else: buf += p
    if buf.strip(): out.append((buf.strip(), "end"))
    return [(t, e) for t, e in out if t]

def synth_sentence(text, v, base_speed=0.95, rng=None, segments=None):
    """Returns audio. If `segments` (a list) is given, appends (phrase_text, t0, t1) in seconds
    relative to the sentence start — use these for perfectly timed captions.
    *asterisks* in text mark caption keywords; they are stripped before speaking."""
    rng = rng or np.random.default_rng(0)
    k = kok(); chunks = []; tpos = 0.0
    ps = phrases(text)
    for i, (t, end) in enumerate(ps):
        sp = base_speed * rng.uniform(0.96, 1.04)
        if len(t.split()) <= 3: sp *= PACE["short_phrase_slow"]  # short punchy phrases a touch slower
        if t.endswith("?"): sp *= 0.97
        a, _ = k.create(t.replace("*", ""), voice=v, speed=sp, lang="en-us")
        nz = np.where(np.abs(a) > 0.008)[0]
        if len(nz): a = a[max(0, nz[0] - 240):nz[-1] + 900]
        chunks.append(a)
        if segments is not None:
            segments.append((t + ("," if end == "comma" else "..." if end == "pause_long" else ""), tpos, tpos + len(a) / SR))
        tpos += len(a) / SR
        if i < len(ps) - 1:
            gap = {"comma": rng.uniform(*PACE["comma"]), "pause_long": rng.uniform(*PACE["pause_long"])}.get(end, PACE["phrase"])
            chunks.append(np.zeros(int(gap * SR), np.float32)); tpos += gap
    return np.concatenate(chunks)

def studio(in_wav, out_wav):
    """Warm, broadcast-style polish: gentle highpass, low-mid warmth, de-harsh, compression,
    tiny room ambience, loudness normalize."""
    af = ("highpass=f=75,equalizer=f=180:t=q:w=1:g=2.5,equalizer=f=3200:t=q:w=1.5:g=-2,"
          "equalizer=f=7000:t=q:w=2:g=-3,acompressor=threshold=-20dB:ratio=3:attack=8:release=120:makeup=2,"
          "aecho=0.8:0.85:28|47:0.10|0.06,loudnorm=I=-16:TP=-1.5")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", in_wav, "-af", af, "-ar", "24000", out_wav], check=True)
