# Episode: What if a piano fell from a skyscraper... and a cat caught it?   2026-12-15.
# Viewer request @gillavanillaa (reply to the bowling-ball cat's "piano or an anvil" CTA). Animals / physics / music.
# GROWTH mode (25-40 s). (scene_id, title, [sentences]) — *word* = caption keyword (red); stripped before speaking.
# Facts (checked 2026-12-15):
# - upright piano ≈ 300-800 lb (moving guides) -> "about five hundred pounds".
# - no measured falling-piano speed found. Own drag estimate (230-300 kg box, face 0.9-1.8 m², Cd 1.05-1.3) gives
#   ≈ 85-140 mph terminal, broadside ≈ 90-110 -> "maybe a hundred" (hedged; the bowling ball was ≈ 150).
# - energy ≈ 0.2-0.35 MJ ≈ a 1.5 t car at ~35-50 mph -> "like stopping a moving car".
# - Yamaha: ~230 strings, ~18 tonnes total string tension.
# - nobody could catch it; said out loud, then played as a cartoon gag with no injury.
SCENES = [
    ("hook", None, [
        "What's up *bitches*!",
        "This cat is about to catch a falling *piano*... with his bare paws.",
    ]),
    ("drop", None, [
        "Your buddy ran out of bowling balls... so he shoves a *piano* off the roof.",
    ]),
    ("fall", None, [
        "It's about five hundred pounds... but it's a giant *box*, so the air fights back.",
        "It tops out at maybe a *hundred* miles an hour.",
    ]),
    ("catch", None, [
        "Catching that is like stopping a moving *car*.",
        "Nobody could do it.",
        "He does it *anyway*.",
    ]),
    ("play", None, [
        "Inside, two hundred and thirty strings pull with about eighteen *tons*.",
        "And somehow... it's still in *tune*.",
    ]),
    ("end", None, [
        "Then your buddy drops... the *bench*.",
        "Elephant or a whale? Comment your idea and *follow*... it might get featured.",
    ]),
]
TWIST = "end"
SFX = [("hook", 2.35, "whoosh"), ("drop", 2.95, "whoosh"), ("drop", 3.75, "boing"), ("fall", 1.87, "whoosh"), ("fall", 4.6, "whoosh"),
       ("catch", 2.35, "tick"), ("catch", 3.79, "whoosh"), ("catch", 3.91, "clang"), ("catch", 4.51, "sparkle"),
       ("play", 5.3, "sparkle"), ("end", 1.6, "boing")]
