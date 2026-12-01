# Channel style guide (from the user's 3 reference TikToks — study the *style*, never copy content)

Reference style = "simulator" what-ifs: you are dropped into a specific scenario and watch it play
out in real time with simple figures, a live counter, calm narration, and a dry, funny twist.

## Premise (most important)
- Personal + specific + a little absurd: "What if YOU fell off a cruise ship?", "What if every human
  clapped at once?", "What if electrons vanished for 5 seconds?". Prefer: you / everyone / for N seconds.
- Real science underneath, played straight; humor comes from understatement and the characters.
- Escalate in real time, then land a **twist** or ironic punchline at the end
  (e.g. "It wasn't the clap. It never is." / "You were going to be late anyway.").
- Creative, funny, interesting > dramatic. Avoid repeating the reference creators' exact premises.

## Visual language
- **3D low-poly cartoon world** (since 2026-12-01, chosen by the user over stick figures): flat-shaded
  three.js sets, soft shadows, fog/depth, rich sky behind (aurora/stars/gradients from fx.py), bloom + grain.
- **Recurring cast** (core.js): the hero (ginger hair, round glasses, white tee, red shorts, flip-flops)
  and the buddy (yellow hoodie, blue scarf, beanie, cocoa mug). Expressive faces (happy, smug, shock,
  scared, sad) and poses; comedy beats = face/pose changes and physical gags. Outfits may change with the
  topic; faces stay recognisable. Crowds = more makeChar() copies with varied colours.
- Cinematic but simple camera: wide establishing shot → close-up for reactions → tracking shots.
- **No title cards.** Instead a **live HUD top-left** (stick.hud): small caps LABEL, big serif
  NUMBER that keeps changing (countdown, distance, heart rate, people count, temperature…), tiny
  sublabel. The label changes as the story moves on. Optional second HUD on the right for contrast.
- **Hook** (first ~3.5 s): centered serif question, ONE keyword in red: "What if you fell into a *black hole*?"
- **Captions**: one short phrase at a time, italic serif, keyword in red (mark with *asterisks* in
  script.py; stripped before speaking), soft dark backing band, y≈1230.
- **CTA** at the end in the same serif style ("What should we ___ *next*?" + "comment below").
  Comments drive reach: make it easy to answer with two concrete options in the voiceover
  (e.g. "Lava or a tornado? Tell me in the *comments*.").
- **Sound design**: synthesized SFX on every beat (sfx.py via mix.py) — whoosh on cuts, pop on keywords,
  riser → impact on the twist, plus a few comedic beats (boing/tick/sparkle) per episode.

## Audio
- Voice "D" (gen_tts.py), conversational script with pauses; original synth music under it.

## Reference implementation
- 3D (current): three3d/core.js + three3d/ep_cold.js + ep3d_cold.py + script_cold.py via render3d.py
  ("What if you stepped outside at -40° in shorts?").
- 3D example #2 (interior, "giant world" scale trick: cast stays normal size, props/buddy scaled up; top shade for
  readable white text on bright sets): three3d/ep_tiny.js + ep3d_tiny.py + script_tiny.py + music_tiny.py.
- 2D stick-figure (previous style, reference only): render.py (black hole), render_cold.py.
- render_moon.py / script_moon.py = older v2 style (kept for reference only).
