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
5. Audio: `python3 music_<slug>.py` (or music.py) writes music_bed.wav (music only), then
   `python3 mix.py script_<slug>` → mix.wav = voice + ducked music bed + synthesized SFX (sfx.py).
   SFX are placed automatically (whoosh on every cut, pop on every red-keyword caption, riser → impact
   on the twist scene). Per episode, set `TWIST = "<scene id>"` and add comedic beats in the script
   module: `SFX = [("scene_id", seconds_into_scene, "pop|tick|sparkle|boing|whoosh|riser|impact")]`.
6. Concat scenes (`-c copy`) → video.mp4, then the FINAL ENCODE
   (required — film grain makes raw renders 300 MB+, GitHub rejects files over 100 MB):
   `ffmpeg -i video.mp4 -i mix.wav -map 0:v -map 1:a -vf hqdn3d=1.2:1.2:4:4 -c:v libx264 -preset medium -crf 21 -maxrate 5M -bufsize 10M -pix_fmt yuv420p -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 44100 -c:a aac -b:a 192k -shortest -movflags +faststart final.mp4`
7. QA GATE (required): `python3 qa.py final.mp4` must print `QA: PASS` (duration 62–72 s, 1080x1920
   h264 + aac, < 45 MB, -14 LUFS ±1, true peak ≤ -1 dBTP, no black frames, no dead air). Then LOOK at
   qa_sheet.jpg (red bands = TikTok UI zones: nothing important there). Never post a video that fails.

## Short-form rules (adapted from OpenMontage's short-form + sound-design guides — ideas only)
- Hook text on screen within 0.5 s, voice from frame 1, movement in frame 1.
- Something changes every 1–3 s: HUD tick, pose/face change, prop pop, or the keyword punch-zoom
  (`punch()` in render.py — part of the overlay code you keep; it fires on every *keyword* phrase,
  synced with the SFX pop). Never hold a static frame > 3 s.
- Captions pop in (scale 1.14 → 1.0 over 0.22 s). Keep text inside x 0–960, y 108–1600.
- Music ~19 dB under the voice while speaking (mix.py handles this).

## Experimental: 3D episodes (free — three.js + headless Chromium software WebGL)
`render3d.py` + `three3d/scene.js` re-make the -40° episode with low-poly 3D characters (hero: white
tee, red shorts, flip-flops, glasses; buddy: yellow hoodie + beanie) and reuse the 2D layer from
render_cold.py (aurora sky, snow, HUD, captions, hook, CTA, props). Setup: `cd three3d && npm install`
(three@0.160.0). Render like render.py: `python3 render3d.py test 2 10 ...`, then
`python3 render3d.py render 0 2 4 6 & python3 render3d.py render 1 3 5 & wait` (~0.6 s/frame, ~12 min).
Not yet used by the daily task — the user is comparing it with the stick-figure style.
