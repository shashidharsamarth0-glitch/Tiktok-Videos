# Episode: What if you got caught outside in a tornado?   2026-12-09. Viewer request ("Tornado", reply to the avalanche CTA).
# GROWTH mode (25-40 s). (scene_id, title, [sentences]) — *word* = caption keyword (red); stripped before speaking.
# Facts (checked 2026-12-09): NWS EF scale — EF5 = 3-second gusts over 200 mph (estimated from damage).
# NWS "During a tornado": get into a sturdy building; vehicles, sheds, mobile homes, tents are not safe; if you can't reach
# shelter, get down and cover your head or lie in a low spot such as a ditch or ravine. Flying debris causes most tornado
# injuries/deaths (NWS/CDC guidance). Average warning lead time is roughly 8-13 minutes -> "around ten minutes".
# Debris: a photo from Phil Campbell, AL flew ~219 mi to Lenoir City, TN in the 2011 EF5 (longest documented); a cancelled
# check flew ~210 mi in 1915 -> "over two hundred miles".
SCENES = [
    ("hook", None, [
        "What's up *bitches*!",
        "This man is face-down in a ditch... and his selfie is flying to another *state*.",
    ]),
    ("warn", None, [
        "Say you're outside when the *sirens* go off.",
        "You get about ten minutes.",
    ]),
    ("wind", None, [
        "The strongest ones spin over *200* miles an hour.",
        "You can't outrun that in flip-flops.",
    ]),
    ("ditch", None, [
        "No building? Find a *ditch*. Lie flat, cover your head.",
        "The wind isn't the killer... *debris* is.",
    ]),
    ("photo", None, [
        "It sucks up everything. Even your *selfie*.",
        "One photo once flew over *200 miles*.",
    ]),
    ("end", None, [
        "Two states away, your buddy finds it.",
        "Bro... you look *great*.",
        "Volcano or tsunami? Comment your idea and *follow*... it might get featured.",
    ]),
]

TWIST = "end"
SFX = [("hook", 1.6, "tick"),
       ("warn", 0.3, "whoosh"),
       ("wind", 2.4, "boing"),
       ("ditch", 0.5, "impact"),
       ("photo", 0.4, "whoosh"),
       ("photo", 2.0, "sparkle"),
       ("end", 0.4, "pop"),
       ("end", 2.3, "boing")]
