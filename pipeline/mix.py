"""Final audio mix: voice + original music bed + synthesized SFX  ->  mix.wav

Usage: python3 mix.py [script_module]      (after gen_tts.py and music*.py, which writes music_bed.wav)
Levels follow broadcast short-form practice (adapted from OpenMontage's sound-design guide):
  - music bed ~19 dB under the voice while speaking, ~10 dB under between lines (sidechain duck)
  - music bed EQ dip at 2-4 kHz so the voice stays clear on phone speakers
  - SFX peaks ~6 dB under voice peaks
Final loudness (-14 LUFS, true peak -1.5 dBTP) is set by the encode step (loudnorm).
"""
import sys, json, importlib, subprocess
import numpy as np, soundfile as sf
import sfx

SR = sfx.SR
END_HOLD = 2.0
meta = json.load(open("timing.json"))
mod = importlib.import_module(sys.argv[1]) if len(sys.argv) > 1 else None
TOTAL = meta[-1]["end"] + END_HOLD
N = int(TOTAL * SR)

def load(path):
    x, sr = sf.read(path)
    if x.ndim > 1: x = x.mean(1)
    if sr != SR: x = np.interp(np.arange(int(len(x) * SR / sr)) / SR, np.arange(len(x)) / sr, x)
    out = np.zeros(N); out[:min(N, len(x))] = x[:N]; return out

def rms(x): return np.sqrt(np.mean(x ** 2) + 1e-12)

voice = load("vo.wav"); voice *= 0.5 / np.max(np.abs(voice))
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "music_bed.wav", "-af",
                "equalizer=f=3000:t=q:w=1.2:g=-5,highpass=f=35", "music_bed_eq.wav"], check=True)
music = load("music_bed_eq.wav")

# speech mask (smoothed) from the voice envelope
env = np.convolve(np.abs(voice), np.ones(2205) / 2205, "same")
speech = np.clip(env / (np.percentile(env[env > 1e-4], 50) * 0.35), 0, 1)
speech = np.convolve(speech, np.ones(8820) / 8820, "same")  # ~200 ms attack/release
v_rms = rms(voice[env > np.percentile(env, 40)])
m_rms = rms(music)
db = lambda d: 10 ** (d / 20)
gain_speech, gain_gap = v_rms / m_rms * db(-19), v_rms / m_rms * db(-10)
music *= gain_gap + (gain_speech - gain_gap) * speech

fx = sfx.render(sfx.events(meta, mod), N)
if np.max(np.abs(fx)) > 0: fx *= (np.max(np.abs(voice)) * db(-6)) / np.max(np.abs(fx))

mix = voice + music + fx
fo = int(1.5 * SR); mix[-fo:] *= np.linspace(1, 0, fo)
fi = int(0.05 * SR); mix[:fi] *= np.linspace(0, 1, fi)
mix /= np.max(np.abs(mix)) * 1.05
sf.write("mix.wav", np.stack([mix, mix], 1).astype(np.float32), SR)
print("mix.wav", round(TOTAL, 2), "s;", len(sfx.events(meta, mod)), "sfx events")
