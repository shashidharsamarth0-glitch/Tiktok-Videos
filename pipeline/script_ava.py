# Episode: What if you got caught in an avalanche?   Viewer request @ava ("do avalanche because it sounds like ava"), 2026-12-07.
# GROWTH mode (25-40 s). (scene_id, title, [sentences]) — *word* = caption keyword (red); stripped before speaking.
# Facts (checked 2026-12-07): Utah Avalanche Center FAQ — in ~90% of avalanche incidents the victim or someone in their
# party triggers it; dry slabs typically travel 60-80 mph, reaching that ~5 s after fracture; if caught: get off the slab /
# grab a tree early / swim hard; as it slows clear an air space in front of your mouth and push a hand up; debris "sets up
# like concrete"; ~93% recovered alive within 15 min, 20-30% after 45 min. PopSci (Birkeland / Van Tilburg) agrees.
SCENES = [
    ("hook", None, [
        "What's up *bitches*!",
        "This man is buried in an avalanche... and he's *waving*.",
    ]),
    ("slope", None, [
        "Fresh snow, steep slope. Nine out of ten times, the victim or their group *triggers* it.",
    ]),
    ("slide", None, [
        "Five seconds later it's doing about *seventy* miles an hour. Grab a tree... or *swim*.",
    ]),
    ("slow", None, [
        "As it slows down, push one hand *up*. Clear a space in front of your face.",
    ]),
    ("stop", None, [
        "Then it stops... and sets like *concrete*. Most people dug out within fifteen minutes *survive*.",
    ]),
    ("end", None, [
        "His buddy had a beacon. Found him in four minutes... still *waving*.",
        "Quicksand or a tornado next? Tell me in the *comments*.",
    ]),
]

TWIST = "end"
SFX = [("hook", 1.5, "tick"),
       ("slope", 2.6, "impact"),   # the slab cracks
       ("slide", 0.1, "whoosh"),
       ("slow", 1.0, "pop"),
       ("stop", 0.6, "impact"),    # sets like concrete
       ("end", 0.4, "sparkle"),
       ("end", 3.0, "boing")]
