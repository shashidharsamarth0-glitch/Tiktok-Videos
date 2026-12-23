# Episode: What if your Christmas tree caught fire?   2026-12-23. Everyday life / real-life SURVIVAL (house fire = option from the grizzly CTA).
# GROWTH mode (25-40 s). (scene_id, title, [sentences]) — *word* = caption keyword (red); stripped before speaking.
# Facts (checked 2026-12-23):
# - nist.gov 2010-12 "Fiery video shows moisture main ingredient for safe Christmas tree": DRY Fraser fir bursts into flames in < 7 s, consumed in
#   slightly more than a minute; the watered tree's flame "soon dies". Dry Scotch pine test room: ablaze, then total darkness within 46 s.
# - ready.gov/home-fires: life-threatening in two minutes; smoke + toxic gases kill more people than flames; crawl low under smoke; hot door = second way out.
# - ncosfm.gov home escape plan: close doors as you leave (slows smoke, heat, fire); go to the meeting place, don't stop for valuables; get out and stay out.
# - fortworthtexas.gov "Get out safely": back of the hand on the door; escape first, THEN call 911; never go back in.
SCENES = [
    ("hook", None, [
        "What's up *bitches*!",
        "This man is leaving his own Christmas party on his belly... because the *tree* is on fire.",
    ]),
    ("tree", None, [
        "A dry tree can go up in under seven *seconds*... and burn out in about a minute.",
        "Your *cocoa* won't fix this.",
    ]),
    ("smoke", None, [
        "Get *low*. Smoke kills more people than flames do.",
        "Crawl... and leave the *presents*.",
    ]),
    ("door", None, [
        "Door's shut? Back of your *hand* first.",
        "Hot? Find another way out. Cool? Go... and *close* it behind you.",
    ]),
    ("out", None, [
        "Get out, stay *out*, then call nine one one.",
    ]),
    ("end", None, [
        "Firefighters save one present... *socks*.",
        "Rip current or a stuck elevator? Comment your idea and *follow*... it might get featured.",
    ]),
]
TWIST = "end"
SFX = [("hook", 2.75, "whoosh"), ("hook", 4.55, "impact"), ("tree", .1, "tick"), ("tree", .5, "tick"), ("tree", .9, "tick"), ("tree", 1.25, "boing"), ("tree", 2.6, "whoosh"),
       ("tree", 4.75, "whoosh"), ("tree", 5.35, "boing"), ("smoke", .42, "whoosh"), ("smoke", 3.9, "sparkle"), ("smoke", 4.65, "boing"), ("door", 1.0, "tick"), ("door", 1.15, "tick"),
       ("door", 2.28, "boing"), ("door", 3.75, "sparkle"), ("door", 4.3, "whoosh"), ("door", 5.46, "impact"), ("out", .02, "impact"), ("out", 1.5, "tick"), ("out", 1.65, "tick"), ("out", 1.8, "tick"),
       ("end", 1.95, "sparkle"), ("end", 2.05, "boing"), ("end", 4.67, "whoosh"), ("end", 6.17, "whoosh"), ("end", 7.77, "whoosh")]
