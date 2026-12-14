# Episode: What if a bowling ball fell from a skyscraper... onto a cat with 9 lives?   2026-12-14.
# Viewer request @gillavanillaa (reply to the penny video's "bowling ball or water balloon" CTA). Animals / physics.
# GROWTH mode (25-40 s). (scene_id, title, [sentences]) — *word* = caption keyword (red); stripped before speaking.
# Facts (checked 2026-12-14):
# - bowling ball (~7 kg, 22 cm): drag estimate (Cd 0.47) gives terminal ≈ 80 m/s ≈ 180 mph; from ~400 m it would be
#   doing ≈ 150 mph -> "roughly a hundred and fifty" (hedged; vacuum would be ~200 mph). Air barely slows it vs a penny.
# - cats: righting reflex (twist upright mid-fall), then spread their legs out horizontally (more drag, "parachute");
#   terminal velocity ≈ 60 mph vs ≈ 120 mph for a human (Catster; Wikipedia "High-rise syndrome", "Cat righting reflex").
#   Real high falls still injure cats -> "weirdly good at this" (no survival claims), and a window-safety note in the caption.
# - "nine lives" is a saying; played as a cartoon counter only (poof + ghost gag, no injury).
SCENES = [
    ("hook", None, [
        "What's up *bitches*!",
        "This cat has nine lives... and he's about to lose one to a *bowling ball*.",
    ]),
    ("drop", None, [
        "Unlike a penny, a bowling ball is *heavy*... air barely slows it.",
        "It hits roughly a *hundred and fifty* miles an hour.",
    ]),
    ("hit", None, [
        "Meanwhile, our cat's licking his paw.",
        "*Poof*. Eight lives.",
    ]),
    ("slip", None, [
        "So he storms up to the roof to yell at your buddy... and slips off the *edge*.",
    ]),
    ("para", None, [
        "Luckily, cats are weirdly good at this.",
        "They twist *upright*, spread out like a parachute... and top out near *sixty*.",
    ]),
    ("end", None, [
        "He lands perfectly.",
        "Then your buddy drops the *second* ball.",
        "Piano or an anvil? Comment your idea and *follow*... it might get featured.",
    ]),
]

TWIST = "end"
SFX = [("hook", 1.5, "tick"), ("hit", 2.26, "impact"), ("hit", 2.6, "sparkle"),
       ("drop", 0.9, "whoosh"),
       ("drop", 2.2, "riser"),
       ("slip", 2.95, "boing"),
       ("para", 2.36, "whoosh"),
       ("end", 0.25, "boing"),
       ("end", 0.6, "sparkle")]
