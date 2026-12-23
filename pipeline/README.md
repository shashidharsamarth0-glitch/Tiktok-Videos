# "What if" video pipeline — 3D low-poly (free: three.js + headless Chromium + PIL + ffmpeg + kokoro)

The daily scheduled task uses this. **Current style (chosen by the user 2026-12-01) = 3D low-poly
"simulator" what-ifs — read STYLE.md first.** Reference episode: the -40° one:
`three3d/core.js` (reusable: renderer, recurring cast, poses/faces, helpers) +
`three3d/ep_cold.js` (that episode's sets + per-scene choreography/cameras) +
`ep3d_cold.py` (its hook/CTA text, sky/snow, HUD values and 2D props) + `script_cold.py`.
`render3d.py` is generic; `overlays.py` is the shared 2D channel layer (hook, HUD, captions, CTA, punch-zoom).
**For a new topic:** keep core.js / render3d.py / overlays.py; write `script_<slug>.py`,
`three3d/ep_<slug>.js` (new set + SCENES with one function per script scene id) and `ep3d_<slug>.py`.
The old 2D stick-figure renderers (render.py, render_cold.py, stick.py) are kept as references
(stick.py still provides fonts/HUD/rich_text used by overlays.py).

## Topic choice: viewer requests come first
Before researching a topic, open `requests.md` at the repo root. If it has an open request, make the
oldest one today (still do the trend research for hook/caption/hashtags), credit the viewer in the caption,
and move it to Done with the date and video file.

## 3D world-building rules (learned the hard way — follow them)
- Camera: PerspectiveCamera fov 50 (vertical). Keep characters ~250–450 px tall in wide shots and put
  their feet ABOVE y≈1120 px (captions live at y 1150–1320): place the camera higher than the look-at
  target (e.g. cam y 2.6–3.3, look y 1.1–1.3). Close-ups for big reactions (face ~40% of the width).
- Show faces: when a character walks sideways, rotate them ~20–30° toward the camera and put the camera
  3/4 in front (camera x ahead of the walker). A pure side view reads as the back of the head.
- Nothing floats: characters stand on y=0 (or on a real floor/ledge). Someone "in a window" stands
  INSIDE a recess behind a wall that has a real opening (see the house in ep_cold.js), never in front of it.
- Every scene function sets ALL shared state it depends on (door/lid angles, visibility of FX) because
  crossfades render the previous scene in the same frame.
- Keep important things inside x 0–960 and away from the caption band; check every test frame.
- Big text/UI props (thermometers, phones, calendars, signs) are drawn in 2D in ep3d_<slug>.py, anchored
  to screen positions the JS returns (anchors(): head/foot/root; add your own, e.g. mailbox).
- Recurring cast in core.js: HERO_LOOK (ginger hair, round glasses, white tee, red shorts, flip-flops)
  and BUDDY_LOOK (yellow hoodie, blue scarf, beanie, mug). Change outfits per topic with
  `makeChar(Object.assign({}, HERO_LOOK, {...}))` but keep faces/hair/glasses so viewers recognise them.
  Poses: stand walk trudge hug hugstill wave point shrug throw mug sit lift float yell sprint crouch swim; pointup phone lick hold land catch play shove film duck (+ stretchArms, makePiano/playKeys, makeWhale/whaleFace/whaleSwim, makeParachute, makeRex/rexPose/rexFace/rexXray, makeShark/sharkJaw/sharkSwim/sharkFace — the megalodon; makeBear/bearPose(gallop|walk|skid|rear)/bearFace + poseProne (play dead, set root.rotation.order "YXZ") — ep_bear.js; poseCrawl (hands-and-knees crawl, opt.up = kneel) + fire/smoke/room/hall set — ep_fire.js; ep_mega.js shows an animated water plane + underwater camera switch); faces: happy smug shock scared sad neutral;
  `frost(C,k)`, `breath(C,T)`, `look(C,x,y)`. Add new poses to core.js (they are reusable).

## Steps
1. `pip install --break-system-packages kokoro-onnx soundfile`; download into work dir:
   - https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.int8.onnx → kokoro.onnx
   - https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin → voices.bin
2. `script.py`: SCENES (hook, timeline cards, CTA).
3. `python3 gen_tts.py script_<slug>` → vo.wav + timing.json. Voice **"D"** (chosen by the user — never change
   the voice): blend af_heart 50% + af_nicole 50%, phrase-level natural pacing and studio polish via
   `natural_tts.py`. **FAST PACING (user request 2026-12-01 — short attention spans): speed 1.15, tight
   pauses (gen_tts gaps 0.15/0.3 s, natural_tts.PACE) ≈ 170 words/min.** Video length comes from
   `config.py`: GROWTH mode (now, until 10K followers) = 25–40 s video ≈ 75–105 spoken words in 4–6 short
   scenes; REWARDS mode = 62–72 s ≈ 185–205 words. gen_tts.py prints whether the voiceover fits; if not,
   add or trim a line (never pad with pauses). The last scene ALWAYS ends with the sign-off: comment your idea + follow to get it featured (STYLE.md). Scene 1 ALWAYS starts with the trademark opener "What's up *bitches*!" (auto-boosted louder/brighter by gen_tts.py) + an out-of-pocket line (STYLE.md).
   Write conversationally so the voice sounds human: contractions, short sentences, the odd "..." pause.
4. 3D setup once per session: `cd three3d && npm install && cd ..` (three@0.160.0; Playwright/Chromium
   are preinstalled). `python3 render3d.py <slug> test <seconds...>` → LOOK at test3d_*.jpg for every
   scene (framing, faces visible, nothing floating, nothing under captions); fix and re-test. Then render
   in 2 parallel processes: `python3 render3d.py <slug> render 0 2 4 6 & python3 render3d.py <slug> render 1 3 5 & wait`
   (~0.6 s/frame, ~12 min; run it in the background and poll if a command time limit applies).
   Scenes land in scenes3d/; concat those in step 6.
5. Audio: `python3 music_<slug>.py` (or music.py) writes music_bed.wav (music only), then
   `python3 mix.py script_<slug>` → mix.wav = voice + ducked music bed + synthesized SFX (sfx.py).
   SFX are placed automatically (whoosh on every cut, pop on every red-keyword caption, riser → impact
   on the twist scene). Per episode, set `TWIST = "<scene id>"` and add comedic beats in the script
   module: `SFX = [("scene_id", seconds_into_scene, "pop|tick|sparkle|boing|whoosh|riser|impact")]`.
6. Concat scenes3d/s*.mp4 (`-c copy`) → video.mp4, then the FINAL ENCODE
   (required — film grain makes raw renders 300 MB+, GitHub rejects files over 100 MB):
   `ffmpeg -i video.mp4 -i mix.wav -map 0:v -map 1:a -vf hqdn3d=1.2:1.2:4:4 -c:v libx264 -preset medium -crf 21 -maxrate 5M -bufsize 10M -pix_fmt yuv420p -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 44100 -c:a aac -b:a 192k -shortest -movflags +faststart final.mp4`
7. QA GATE (required): `python3 qa.py final.mp4` must print `QA: PASS` (duration per config.py, 1080x1920
   h264 + aac, < 45 MB, -14 LUFS ±1, true peak ≤ -1 dBTP, no black frames, no dead air). Then LOOK at
   qa_sheet.jpg (red bands = TikTok UI zones: nothing important there). Never post a video that fails.

## Short-form rules (adapted from OpenMontage's short-form + sound-design guides — ideas only)
- FAST: a new camera angle or shot every ~2–4 s (cut, push-in, close-up for reactions), scenes ≤ ~8 s,
  the first spoken word within 0.3 s, no slow establishing holds. More beats > longer beats.
- Hook text on screen within 0.5 s, voice from frame 1, movement in frame 1.
- Something changes every 1–3 s: HUD tick, pose/face change, prop pop, or the keyword punch-zoom
  (`punch()` in overlays.py; it fires on every *keyword* phrase,
  synced with the SFX pop). Never hold a static frame > 3 s.
- Captions pop in (scale 1.14 → 1.0 over 0.22 s). Keep text inside x 0–960, y 108–1600.
- Music ~19 dB under the voice while speaking (mix.py handles this).
