# Episode: What if you grew back to normal size — from a bacterium to human?
# Viewer request ("Back to normal" — reply to the bacterium video's CTA), part 3 of the shrink saga. GROWTH mode (25-40 s).
# (scene_id, title, [sentences]) — *word* = caption keyword (red); stripped before speaking.
# Facts (checked 2026-12-04): Haldane, "On Being the Right Size" (1926): small animals survive falls that kill big ones
# (air resistance ~ surface area, weight ~ volume, so tiny bodies hit a low terminal velocity) — insects survive any fall.
# Square-cube law: muscle strength ~ cross-section (L^2), weight ~ volume (L^3), so a 5 mm human would be far stronger
# for his weight (ants carry many times their own weight). Growing back undoes both.
# Clean continuity: the bacterium episode ended with the buddy sipping the cocoa — retcon: the hero got stuck in the
# buddy's cocoa mustache (the buddy wore a cocoa mustache in that episode's last shot). Nothing inside the body.
SCENES = [
    ("hook", None, [
        "What's up *bitches*!",
        "This man is about to fall off his best friend's *mustache*.",
    ]),
    ("stache", None, [
        "Last time, his buddy sipped him. Good news... he got stuck in the cocoa *mustache*.",
    ]),
    ("fall", None, [
        "He grows. At ant size he's too heavy... and falls from face height.",
        "And lands totally *fine*. Tiny bodies barely feel falls.",
    ]),
    ("strong", None, [
        "Bonus: he's super strong for his size. A crumb way heavier than him? *Easy*.",
    ]),
    ("normal", None, [
        "Then... full size. Superpowers *gone*. Falls hurt again. Crumbs are just crumbs.",
    ]),
    ("end", None, [
        "His buddy offers him a *cocoa*. He'll pass.",
        "Giant, or invisible next? Tell me in the *comments*.",
    ]),
]

TWIST = "end"
SFX = [("stache", 0.3, "boing"),       # wobbly mustache foam
       ("fall", 0.4, "sparkle"),       # growing
       ("fall", 3.0, "whoosh"),        # the fall
       ("strong", 0.6, "pop"),         # crumb up
       ("normal", 0.3, "sparkle"),     # grows to full size
       ("normal", 2.6, "tick"),        # crumb drops
       ("end", 0.6, "pop")]            # mug offered
