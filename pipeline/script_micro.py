# Episode: What if you shrank even tinier — down to the size of a bacterium?
# Viewer request from @Layni Leon ("Tinier!!!"), sequel to the ant episode.  GROWTH mode (25-40 s).
# (scene_id, title, [sentences]) — *word* = caption keyword (red); stripped before speaking.
# Facts (checked 2026-12-03): dust mite ~0.2-0.3 mm; E. coli-type bacterium ~1-2 µm; at that scale water acts like
# molasses/honey to a swimmer (low Reynolds number; Purcell) and a bacterium that stops swimming halts almost instantly
# (Berg: coasts < 1/10 of an atom's width); Brownian motion = water molecules hitting from all sides, random tumbling;
# bacteria swim by rotating a corkscrew flagellum. People swallow bacteria all the time (harmless cartoon punchline).
SCENES = [
    ("hook", None, [
        "What's up *bitches*!",
        "This man is about to get *sipped*... by his best friend.",
    ]),
    ("shrink", None, [
        "Last time he shrank to ant size. You said *tinier*.",
        "So... a quarter millimeter. Dust bunnies are now *mountains*.",
    ]),
    ("micro", None, [
        "Smaller. Two microns, the size of a *bacterium*.",
        "Now water feels like *honey*. Stop kicking, and you stop... instantly.",
    ]),
    ("jiggle", None, [
        "And water molecules slam you from every side, nonstop. You can't even swim *straight*.",
    ]),
    ("twist", None, [
        "So you corkscrew like a bacterium... right into your buddy's *cocoa*.",
        "He takes a *sip*.",
    ]),
    ("end", None, [
        "Relax. He swallows bacteria all day.",
        "Atom-sized, or back to normal? Tell me in the *comments*.",
    ]),
]

TWIST = "twist"
SFX = [("shrink", 0.4, "sparkle"),     # shrink sparkle
       ("micro", 0.3, "sparkle"),      # shrink again
       ("jiggle", 0.5, "tick"),        # molecule hits
       ("jiggle", 1.4, "tick"),
       ("jiggle", 2.3, "boing"),
       ("end", 0.2, "pop")]            # tiny "hello?" bubble
