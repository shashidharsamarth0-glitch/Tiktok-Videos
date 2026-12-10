# Episode: What if you stepped into space without a spacesuit?   2026-12-10. Space / human body.
# GROWTH mode (25-40 s). (scene_id, title, [sentences]) — *word* = caption keyword (red); stripped before speaking.
# Facts (checked 2026-12-10, Live Science "How long could a person survive in space without a spacesuit?" quoting ESA;
# Scientific American "Survival in space unprotected is possible--briefly"):
# - unconscious in roughly 10-15 s (oxygen-poor blood reaches the brain) -> "about fifteen seconds";
# - empty your lungs: holding your breath lets the air expand and can rupture the lungs;
# - saliva/tears boil (at near-zero pressure water boils at body temperature); body swells but the skin holds — no exploding;
# - freezing is not instant: a vacuum carries heat away slowly;
# - brought back to pressure within about a minute or so, survival is likely (animal tests) -> "you'll probably be okay";
# - water exposed to vacuum boils and the evaporation cools the rest until it freezes -> cocoa "boiled... and froze".
SCENES = [
    ("hook", None, [
        "What's up *bitches*!",
        "This man is in space in flip-flops... chasing a *mug*.",
    ]),
    ("mug", None, [
        "Your buddy's cocoa floats out the *airlock*.",
        "You go after it. No suit.",
    ]),
    ("air", None, [
        "Rule one... *breathe out*.",
        "Hold it, and your lungs can tear.",
    ]),
    ("boil", None, [
        "Your spit starts to *boil* on your tongue.",
        "You puff up... but you don't *explode*.",
    ]),
    ("clock", None, [
        "You won't freeze right away.",
        "But in about *fifteen* seconds... you pass out.",
    ]),
    ("end", None, [
        "Your buddy yanks you back in. You'll probably be okay.",
        "The cocoa? It boiled... and *froze*.",
        "Mars or the Moon? Comment your idea and *follow*... it might get featured.",
    ]),
]

TWIST = "end"
SFX = [("hook", 1.5, "tick"),
       ("mug", 0.3, "whoosh"),
       ("mug", 2.0, "boing"),
       ("air", 0.5, "pop"),
       ("boil", 2.2, "boing"),
       ("clock", 0.4, "tick"),
       ("end", 0.3, "whoosh"),
       ("end", 3.4, "sparkle")]
