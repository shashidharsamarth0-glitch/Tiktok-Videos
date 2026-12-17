# Episode: What if a T. rex chased you?   2026-12-17. Animals (extinct) / survival.
# GROWTH mode (25-40 s). (scene_id, title, [sentences]) — *word* = caption keyword (red); stripped before speaking.
# Facts (checked 2026-12-17):
# - Sellers et al. 2017 (PeerJ; snexplores, NatGeo): running would probably have broken its leg bones; top "fast walk" just under
#   28 km/h (17 mph); "probably could catch most people". Other studies: preferred stroll only ~3 mph. -> "might hit seventeen".
# - mass: adults roughly 8 tons or more -> "eight tons".
# - "it can't see you if you don't move" is a movie myth: forward-facing eyes, ~55° binocular range, better than hawks (Stevens 2006);
#   very large olfactory bulbs = strong sense of smell. -> "may have seen better than a hawk".
# - "You ... maybe ten" = a casual runner in ONE flip-flop (HUD: estimated).
SCENES = [
    ("hook", None, [
        "What's up *bitches*!",
        "This man is losing a race to a *T. rex*... and the T. rex is walking.",
    ]),
    ("bones", None, [
        "Good news. It probably couldn't *run*.",
        "At eight tons, its leg bones might *snap*.",
    ]),
    ("speed", None, [
        "Bad news. Its fast *walk* could hit seventeen miles an hour.",
        "You, in flip-flops? Maybe *ten*.",
    ]),
    ("freeze", None, [
        "So you freeze. It can't see you if you don't *move*... right?",
        "*Wrong*. It may have seen better than a hawk... and it can smell you.",
    ]),
    ("end", None, [
        "It leans in. It opens its claw...",
        "and gives you back your *flip-flop*.",
        "Megalodon or an asteroid? Comment your idea and *follow*... it might get featured.",
    ]),
]
TWIST = "end"
SFX = [("hook", 3.55, "whoosh"), ("hook", 4.6, "boing"), ("bones", .5, "impact"), ("bones", 1.4, "impact"), ("bones", 2.0, "whoosh"), ("bones", 2.3, "sparkle"), ("bones", 4.09, "clang"),
       ("speed", 1.75, "whoosh"), ("speed", 3.9, "whoosh"), ("speed", 5.2, "boing"), ("freeze", .1, "boing"), ("freeze", 1.45, "whoosh"), ("freeze", 3.1, "tick"), ("freeze", 3.3, "tick"), ("freeze", 3.76, "impact"), ("freeze", 5.8, "whoosh"),
       ("end", 1.0, "whoosh"), ("end", 1.3, "tick"), ("end", 1.5, "tick"), ("end", 2.15, "sparkle"), ("end", 2.89, "whoosh"), ("end", 3.1, "boing"), ("end", 5.69, "whoosh"), ("end", 7.39, "whoosh"), ("end", 8.99, "whoosh"), ("end", 9.3, "sparkle")]
