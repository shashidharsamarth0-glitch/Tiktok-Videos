# Episode: What if you fell through a frozen lake?   Viewer request @ava ("frozen lake"), made 2026-12-06 for a manual post.
# GROWTH mode (25-40 s). (scene_id, title, [sentences]) — *word* = caption keyword (red); stripped before speaking.
# Facts (checked 2026-12-06): Lifesaving Society "Cold water and ice": 1-10-1 principle — 1 minute to control your breathing
# (cold shock gasp), ~10 minutes of meaningful movement to get out, up to ~1 hour before hypothermia (with a lifejacket);
# minimum ice for one person ~4 in / 10 cm ("no ice is safe ice"). Minnesota DNR "What if you fall in?": face the way you
# came (strongest ice), arms on the unbroken ice, kick to get out, then lie flat and roll away from the hole.
SCENES = [
    ("hook", None, [
        "What's up *bitches*!",
        "This man is about to escape a frozen lake... like a *burrito*.",
    ]),
    ("ice", None, [
        "The ice looks solid. It's two inches thick. You need at least *four*.",
    ]),
    ("shock", None, [
        "Freezing water makes you *gasp* on your own. You've got about a minute to slow your breathing.",
    ]),
    ("turn", None, [
        "Then about ten minutes to get out. Turn back the way you came, arms on the ice, and *kick*.",
    ]),
    ("roll", None, [
        "Don't stand up. Lie flat... and *roll*. Burrito mode.",
    ]),
    ("end", None, [
        "His buddy had a *rope* the whole time.",
        "Avalanche or quicksand next? Tell me in the *comments*.",
    ]),
]

TWIST = "end"
SFX = [("ice", 3.2, "impact"),     # crack
       ("shock", 0.05, "whoosh"),  # splash
       ("turn", 1.0, "tick"),
       ("roll", 1.5, "boing"),
       ("end", 0.3, "pop")]
