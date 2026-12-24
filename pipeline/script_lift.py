# Episode: What if you got stuck in an elevator?   2026-12-24 (Christmas Eve). Everyday life / real-life SURVIVAL (stuck elevator = option from the tree-fire CTA).
# GROWTH mode (25-40 s). (scene_id, title, [sentences]) — *word* = caption keyword (red); stripped before speaking.
# Facts (checked 2026-12-24):
# - kone.com "Top 6 elevator myths debunked": multiple steel cables, "each cable alone can support a fully loaded car"; cars are well-ventilated (can't run out of
#   oxygen); passengers should never use the roof hatch as an escape route. howstuffworks: 4-8 cables + "safeties" that grab the guide rails.
# - otis.com "5 steps to take if your elevator stops": stay calm, alarm button / intercom / phone, keep away from the doors and don't force them, air won't run out, wait.
# - technicalsafetybc.ca "Stuck elevator: 3 things you must know": a stuck elevator can start moving again at any time -> no hatch, no forcing doors; call for help.
SCENES = [
    ("hook", None, [
        "What's up *bitches*!",
        "This man is having Christmas dinner... in a broken *elevator*.",
    ]),
    ("fall", None, [
        "It jerks. It stops. You think you're gonna *fall*.",
        "You're hanging from several steel *cables*... and just one can hold a full car.",
    ]),
    ("air", None, [
        "Running out of *air*? Nope. There are vents. Breathe.",
    ]),
    ("escape", None, [
        "Don't pry the *doors*. Don't climb out the hatch.",
        "It could start *moving* any second.",
    ]),
    ("help", None, [
        "Hit the *alarm* button. Talk to the intercom.",
        "Then sit down... and *wait*.",
    ]),
    ("end", None, [
        "Help finally shows up... and stays for *dinner*.",
        "Lightning or an earthquake? Comment your idea and *follow*... it might get featured.",
    ]),
]
TWIST = "end"
SFX = [("hook", 2.95, "whoosh"), ("hook", 3.0, "impact"), ("fall", .38, "impact"), ("fall", .5, "boing"), ("fall", 3.3, "tick"), ("fall", 3.52, "tick"), ("fall", 3.74, "tick"), ("fall", 3.96, "tick"), ("fall", 4.18, "tick"),
       ("fall", 4.9, "sparkle"), ("fall", 6.15, "whoosh"), ("air", 1.12, "whoosh"), ("air", 2.35, "whoosh"), ("escape", .85, "boing"), ("escape", 1.28, "whoosh"), ("escape", 1.95, "boing"), ("escape", 2.83, "impact"),
       ("escape", 4.08, "boing"), ("help", .42, "bell"), ("help", 1.0, "whoosh"), ("help", 1.35, "pop"), ("help", 3.0, "boing"), ("help", 4.0, "tick"), ("help", 4.3, "tick"), ("help", 4.6, "tick"),
       ("end", .05, "ding"), ("end", .85, "whoosh"), ("end", 1.5, "sparkle"), ("end", 4.42, "whoosh"), ("end", 6.02, "whoosh")]
