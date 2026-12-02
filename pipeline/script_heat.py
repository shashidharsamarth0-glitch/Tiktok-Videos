# Episode: What if you went to Death Valley on its hottest day... in full winter clothing?
# Viewer request from @Saltwatercowboy (sequel / role swap of "-40° in shorts").  GROWTH mode (25-40 s).
# (scene_id, title, [sentences]) — *word* = caption keyword (red); stripped before speaking.
# Facts: 134°F (57°C) Furnace Creek, 10 Jul 1913 = official WMO record (questioned by some researchers);
# ground 201°F, Furnace Creek, 15 Jul 1972 (NPS). Air hotter than skin -> evaporation of sweat is the only
# way to lose heat; a sealed parka blocks it. Heat stroke: core above 104°F / 40°C (AAFP).
SCENES = [
    ("hook", None, [
        "What's up *bitches*!",
        "This man is wearing a *parka*... in Death Valley.",
    ]),
    ("heat", None, [
        "It's a hundred thirty-four degrees. The hottest air ever officially *recorded*.",
        "And the ground? Around *two hundred*.",
    ]),
    ("sweat", None, [
        "Problem is, the air's hotter than your *skin*. So your only way to cool off is *sweat*.",
        "But the parka traps it. Nothing *evaporates*.",
    ]),
    ("core", None, [
        "Your core hits a hundred and two... a hundred and *four*. That's heat stroke.",
        "So you ditch the parka, and your sweat finally *works*.",
    ]),
    ("twist", None, [
        "Meanwhile your buddy, in shorts, laughing at you this whole time?",
        "Medium *rare*.",
    ]),
    ("end", None, [
        "Volcano or the *Sun* next? Tell me in the comments.",
    ]),
]

TWIST = "twist"
SFX = [("heat", 2.6, "tick"),          # HUD flips to ground temp
       ("sweat", 0.4, "pop"),          # sweat drop
       ("core", 5.0, "sparkle"),       # parka off
       ("twist", 3.85, "boing")]        # buddy turns red
