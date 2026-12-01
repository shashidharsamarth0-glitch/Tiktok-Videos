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
- **Stick figures** (stick.py) are the cast: a white hero, a yellow buddy/side character, crowds of
  tiny figures. Use expressive poses (panic, wave, point, sit, cheer, float, fall) and faces
  (happy, smug, shock, scared, sad, dead). Comedy beats = pose/face changes.
- Clean, rich backgrounds from fx.py (sky/nebula/planets/glow), slow camera drift/zoom, bloom, grain.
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
- render.py = "What if you fell into a black hole?" in this style (scenes, HUD, hook, captions, CTA).
- render_moon.py / script_moon.py = older v2 style (kept for reference only).
