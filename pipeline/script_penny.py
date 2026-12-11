# Episode: What if a penny fell from a skyscraper onto you?   2026-12-11. Physics / everyday myth.
# GROWTH mode (25-40 s). (scene_id, title, [sentences]) — *word* = caption keyword (red); stripped before speaking.
# Facts (checked 2026-12-11, Scientific American "Could a penny dropped off a skyscraper kill you?" — UVA physicist
# Louis Bloomfield, wind tunnel + balloon tests; Live Science "Life's Little Mysteries"; HowStuffWorks):
# - a penny is flat and light, so it tumbles/flutters and tops out around 25 mph (~40 km/h), reached within ~50 ft;
# - it feels like a flick on the forehead, "not even very hard" — no injury;
# - in a vacuum the same drop (~Empire State height) would reach roughly 200 mph (Sci Am: ~208 mph);
# - 100 floors ≈ 400 m; at ~11 m/s that's ~35-40 s of fall -> "half a minute later" (loose, hedged);
# - pens are the real danger: depending on design they can drop nose-first like a dart, much faster (Bloomfield) ->
#   "pens can fall like darts" (no speed claim spoken).
SCENES = [
    ("hook", None, [
        "What's up *bitches*!",
        "This man just took a penny from a *skyscraper* to the face... and he's mad it's only one cent.",
    ]),
    ("drop", None, [
        "Your buddy drops it from a hundred floors up.",
        "Legend says it could *kill* you.",
    ]),
    ("fall", None, [
        "With no air, it'd hit about *two hundred* miles an hour.",
        "But air's in the way.",
    ]),
    ("flutter", None, [
        "A penny's flat and light... so it *flutters*.",
        "Top speed? About *twenty-five*.",
    ]),
    ("hit", None, [
        "Half a minute later... *tink*.",
        "Like a *flick* on the forehead.",
    ]),
    ("end", None, [
        "Then your buddy drops his *pen*.",
        "Pens can fall like darts... run.",
        "Bowling ball or water balloon? Comment your idea and *follow*... it might get featured.",
    ]),
]

TWIST = "end"
SFX = [("hook", 1.6, "tick"),
       ("drop", 0.6, "whoosh"),
       ("fall", 0.3, "riser"),
       ("fall", 2.6, "boing"),
       ("flutter", 0.4, "whoosh"),
       ("hit", 1.19, "pop"),
       ("hit", 1.22, "sparkle"),
       ("end", 0.3, "whoosh"),
       ("end", 1.2, "whoosh"),
       ("end", 3.6, "boing"),
       ("end", 4.7, "impact")]
