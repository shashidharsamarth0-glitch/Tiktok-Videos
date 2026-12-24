# Channel style guide (from the user's 3 reference TikToks — study the *style*, never copy content)

Reference style = "simulator" what-ifs: you are dropped into a specific scenario and watch it play
out in real time with simple figures, a live counter, calm narration, and a dry, funny twist.

## GROWTH MODE — short + "What's up" cold open (user decision 2026-12-01, until 10K followers)
- **Length 25–40 s** (config.py MODE="growth"; ≈ 75–105 spoken words at the fast pace, 4–6 short scenes).
  Creator Rewards (60 s+) needs 10K followers anyway; completion rate matters more right now.
  When Metricool shows ≥ 10,000 followers, set config.MODE = "rewards" (62–72 s) and tell the user.
- **TRADEMARK OPENER (user decision 2026-12-01), every video:** the very first spoken words are exactly
  **"What's up *bitches*!"** (keep this wording, written as one burst with "!" and no comma; it is
  auto-boosted: pitched up + ~5 dB louder + an impact/sparkle hit — see gen_tts.py HYPE and sfx.py; it's the channel's signature — the red keyword is
  "bitches"). Right after it comes one out-of-pocket line — weird, unexpected, funny — that is a TRUE
  flash-forward of the most absurd moment, ideally pointing at the hero ("This man is wearing a snowsuit…
  in Death Valley."). The first frame shows that moment (hero mid-disaster, deadpan or waving at the
  camera; a freeze-frame / record-scratch SFX beat works well), never a calm establishing shot. Then the
  story plays fast to the twist. The serif "What if…" hook text with its red keyword is on screen from
  frame 1 so it works muted. Swearing stays limited to the opener — the rest of the script is clean.
- Out-of-pocket ≠ fake: never invent a false science claim for shock value; exaggerate the situation,
  not the facts. Nothing gross, cruel, sexual or about real people.

## SURVIVAL MODE (user decision 2026-12-19) — starts AFTER the megalodon request is made
- Once the queued megalodon episode (@twinkletoes_pep9) is done, every topic is a REAL-LIFE survival scenario +
  how to survive it: "What if you got caught in a rip current?", "...your car went into water?", "...lightning
  struck near you?", "...you got lost in the woods?", "...a bear charged you?", "...your house caught fire?",
  "...an earthquake hit while you're in bed?", "...you got stuck in an elevator?". Situations real people can
  actually face — no extinct animals, sci-fi, space or cartoon-physics premises.
- Same channel style (3D cast, trademark opener, HUD, captions, fast pacing, twist, CTA), but the story now
  teaches the CORRECT steps (2–4 clear actions on screen, e.g. HUD "STEP 2 / swim parallel to shore"). Take the
  steps from official sources (Red Cross, NOAA / National Weather Service, NPS, CDC, FEMA, USGS, fire services),
  cite them in research.md, and bust the popular myth where there is one. Never show a dangerous wrong method as
  if it worked; the twist / joke must not undermine the real advice (the hero survives BECAUSE he did it right,
  or the buddy does the wrong thing and the hero corrects him).
- Viewer requests still come first; reshape a request into its real-life survival angle when it isn't one already
  (credit the viewer as usual). CTA = two concrete survival scenarios to pick from.
- Don't repeat survival topics already in topics.md (avalanche, tornado, frozen lake, frozen lamppost, -40°,
  Death Valley heat, meteor airburst, grizzly charge, Christmas tree fire, stuck elevator).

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
- **CTA** at the end in the same serif style ("What should we ___ *next*?"; overlays.draw_cta adds the
  sign-off "comment your idea + *follow* / to get it featured" automatically; the end card spans y ≈ 400–710, so keep
  faces below y ≈ 740 in the last scene).
  Comments drive reach: make it easy to answer with two concrete options in the voiceover.
- **SIGN-OFF (user request 2026-12-08), every video:** the last spoken line tells viewers to comment their
  ideas and follow to get them featured, e.g. "Lava or a tornado? Comment your idea and *follow*... it
  might get featured." (fits in ~3–4 s; keep the whole video inside the growth-mode length). Featured
  ideas come from requests.md, so the promise is real: credit the viewer when their idea is made.
- **Sound design**: synthesized SFX on every beat (sfx.py via mix.py) — whoosh on cuts, pop on keywords,
  riser → impact on the twist, plus a few comedic beats (boing/tick/sparkle) per episode.

## Audio
- Voice "D" (gen_tts.py), conversational script with pauses; original synth music under it.

## Reference implementation
- 3D (current): three3d/core.js + three3d/ep_cold.js + ep3d_cold.py + script_cold.py via render3d.py
  ("What if you stepped outside at -40° in shorts?").
- 3D example #2 (interior, "giant world" scale trick: cast stays normal size, props/buddy scaled up; top shade for
  readable white text on bright sets): three3d/ep_tiny.js + ep3d_tiny.py + script_tiny.py + music_tiny.py.
- 3D example #3 (several sets in one episode — sceneFor returns a CUR set chosen inside each scene function, so one
  scene can cut between sets mid-way; world-scaling instead of character-scaling): three3d/ep_micro.js + ep3d_micro.py.
- 2D stick-figure (previous style, reference only): render.py (black hole), render_cold.py.
- render_moon.py / script_moon.py = older v2 style (kept for reference only).
