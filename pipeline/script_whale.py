# Episode: What if a whale fell from a skyscraper... onto a cat?   2026-12-16.
# Viewer request "WHALE" (display name Bristøl, reply to the piano cat's "Elephant or a whale?" CTA). Animals / physics. Sequel #4.
# GROWTH mode (25-40 s). (scene_id, title, [sentences]) — *word* = caption keyword (red); stripped before speaking.
# Facts (checked 2026-12-16):
# - humpback: up to ~40 tons, ~60 ft (NOAA Fisheries).
# - speed: own estimate, 36,000 kg, 400 m drop. No-air limit 198 mph; broadside (35 m², Cd 1) ≈ 177 mph -> "almost two hundred".
#   Its terminal speed (≈ 290+ mph broadside) is never reached in 400 m -> "just keeps speeding up". Cat ≈ 60 mph (see script_cat).
# - energy ≈ 115 MJ ≈ 500 x the ≈ 0.23 MJ piano of the last episode -> "about five hundred falling pianos".
# - parachute: A = 2mg/(rho Cd v²), Cd 1.5, ~12 mph landing ≈ 13-16,000 m² ≈ 3 football fields.
# - cartoon payoff: nobody is hurt; whales breathe through blowholes, no fish come out (HUD says so).
SCENES = [
    ("hook", None, [
        "What's up *bitches*!",
        "This cat is about to get flattened by a *whale*... and he brought a fork.",
    ]),
    ("drop", None, [
        "Your buddy just pushed a forty-ton *humpback* off the roof.",
    ]),
    ("fall", None, [
        "A falling cat tops out around *sixty*.",
        "But a whale's so heavy for its size... it just keeps speeding *up*.",
        "By the bottom, almost two *hundred* miles an hour.",
    ]),
    ("energy", None, [
        "That hits like about five hundred falling *pianos*.",
    ]),
    ("chute", None, [
        "The only fix? A *parachute*... the size of three football fields.",
    ]),
    ("end", None, [
        "So it lands... softly.",
        "And then... it *sneezes*.",
        "Asteroid or a T. rex? Comment your idea and *follow*... it might get featured.",
    ]),
]
TWIST = "end"
SFX = [("hook", 2.45, "whoosh"), ("hook", 3.6, "tick"), ("hook", 3.8, "tick"), ("drop", 1.3, "boing"), ("drop", 1.95, "whale"), ("drop", 2.1, "whoosh"),
       ("fall", 2.4, "whoosh"), ("fall", 3.3, "whale"), ("fall", 5.7, "whoosh"), ("energy", 0.3, "tick"), ("energy", 0.5, "tick"), ("energy", 1.15, "clang"),
       ("chute", 0.85, "whoosh"), ("chute", 1.02, "impact"), ("chute", 2.8, "boing"), ("end", 1.0, "boing"), ("end", 2.57, "splash"), ("end", 3.99, "pop"), ("end", 4.05, "boing"), ("end", 4.9, "sparkle"), ("end", 6.85, "whoosh"), ("end", 8.6, "whoosh"), ("end", 9.4, "riser")]
