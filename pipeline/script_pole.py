# Episode: What if you licked a frozen lamppost?   GROWTH mode (25-40 s). Made on request for a manual post (2026-12-05).
# (scene_id, title, [sentences]) — *word* = caption keyword (red); stripped before speaking.
# Facts (checked 2026-12-05): Live Science "Will your tongue really stick to a frozen flagpole?" — the metal pulls heat out
# of the tongue's moisture faster than blood can replace it; the moisture freezes in tiny pores/irregularities of the metal
# and bonds the tongue to it; metal conducts heat far better than tissue. Pulling tears skin. Fix: pour WARM (not hot)
# water where tongue meets pole (Live Science; Alberta Health "Frozen or stuck tongue": don't pull, warm water, breathe on it).
SCENES = [
    ("hook", None, [
        "What's up *bitches*!",
        "This man's tongue is now officially part of a *lamppost*.",
    ]),
    ("dare", None, [
        "It's minus twenty. His buddy says, bet you won't.",
        "He *licks* it.",
    ]),
    ("freeze", None, [
        "Metal pulls heat out of his tongue way faster than his blood can put it back. His spit *freezes*.",
    ]),
    ("stuck", None, [
        "The ice locks into tiny pits in the metal. Pull, and you lose *skin*. So... don't pull.",
    ]),
    ("fix", None, [
        "The fix? *Warm* water. Not hot. His buddy pours on... his lukewarm cocoa. Free!",
    ]),
    ("end", None, [
        "Then his buddy licks it. For *science*.",
        "Frozen lake, or snow day on Mars next? Tell me in the *comments*.",
    ]),
]

TWIST = "end"
SFX = [("dare", 0.2, "tick"),
       ("freeze", 0.5, "sparkle"),
       ("stuck", 0.8, "boing"),
       ("fix", 0.9, "whoosh"),
       ("end", 0.5, "boing")]
