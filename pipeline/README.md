# "What if" video pipeline — v2 visuals (free: numpy + PIL + ffmpeg + kokoro)

The daily scheduled task uses this. **Current style = stick-figure "simulator" what-ifs —
read STYLE.md first.** `render.py` (black hole episode) is the reference implementation, built on
`fx.py` (effects) + `stick.py` (stick figures, HUD, serif hook/captions). For a new topic keep
fx.py/stick.py and the overlay + frame code in render.py; write a new script.py and new scene_*
functions. Episode files: `render_<slug>.py` + `script_<slug>.py` (+ optional `music_<slug>.py`);
`python3 gen_tts.py script_<slug>` reads that script. Example: render_cold.py (-40° in shorts: winter
backdrop, aurora, snow, house, mailbox, flip-flops/shorts on the hero, bell music in music_cold.py). Captions are timed from per-phrase timings that gen_tts.py writes into timing.json.

## Look & feel (keep consistent)
- `fx.Planet("moon"|"earth", R)`: 3D-lit, rotating procedural planets (tilt, clouds,
  atmosphere, city lights, ocean glints). `fx.halo()` for glow behind them.
- Sky: `sky()` = gradient + `fx.nebula()` + parallax `fx.Stars`. Add depth layers (hills,
  horizon haze) in front.
- Every frame: slow camera drift/zoom (`fx.camera`), bloom (`fx.bloom`), vignette + film
  grain (`fx.finish`), 0.3 s crossfade + soft flash + punch-zoom between scenes.
- Captions: word-by-word — active word in a yellow box, keywords in yellow, chunks of ≤3 words
  at y≈1290 (clear of TikTok UI). Title cards: white pill (red for the scariest beat).
- IMPORTANT PIL gotcha: draw semi-transparent shapes with `ImageDraw.Draw(img, "RGBA")`
  on an **RGB** image (blends). On an RGBA image it overwrites pixels instead.

## Steps
1. `pip install --break-system-packages kokoro-onnx soundfile`; download into work dir:
   - https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.int8.onnx → kokoro.onnx
   - https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin → voices.bin
2. `script.py`: SCENES (hook, timeline cards, CTA).
3. `python3 gen_tts.py` → vo.wav + timing.json. Voice **"D"** (chosen by the user — never change it):
   blend af_heart 50% + af_nicole 50%, phrase-level natural pacing and studio polish via
   `natural_tts.py`, speed 1.03. Voiceover must total ≥ 60.5 s (plus 2 s end hold → 62–72 s
   video); if short add a line, if long trim a line.
   Write scripts conversationally so the voice sounds human: contractions, short sentences,
   commas and "..." where a person would pause, the odd natural aside ("and honestly?").
4. `python3 render.py test <seconds...>` → check key frames; then render scenes in 2
   parallel processes: `python3 render.py render 0 2 4 6 & python3 render.py render 1 3 5 7 & wait`
   (~0.5 s/frame; ~8 min).
5. `python3 music.py` → mix.wav. Concat scenes (`-c copy`) → video.mp4, then the FINAL ENCODE
   (required — film grain makes raw renders 300 MB+, GitHub rejects files over 100 MB):
   `ffmpeg -i video.mp4 -i mix.wav -map 0:v -map 1:a -vf hqdn3d=1.2:1.2:4:4 -c:v libx264 -preset medium -crf 21 -maxrate 5M -bufsize 10M -pix_fmt yuv420p -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 44100 -c:a aac -b:a 192k -shortest -movflags +faststart final.mp4`
   Check final.mp4 is under 45 MB before committing.