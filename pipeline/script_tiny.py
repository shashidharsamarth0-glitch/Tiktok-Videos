# Episode: What if you shrank to the size of an ant?  (3D low-poly "simulator" style)
# (scene_id, title, [sentences]) — title unused (HUD replaces title cards).
# *word* = caption keyword (shown in red); stripped before speaking.
SCENES = [
    ("hook", None, [
        "What if you shrank to the size of an *ant*?",
        "Don't worry. The fall is the *easy* part.",
    ]),
    ("shrink", None, [
        "One second you're normal. The next, you're half a centimeter tall... on the kitchen *table*.",
        "And weirdly? For your size, you're way *stronger*.",
    ]),
    ("fall", None, [
        "Then your buddy bumps the table, and you go over the *edge*.",
        "But at this size, air resistance wins. You just drift down... *unharmed*.",
    ]),
    ("water", None, [
        "Then a drop of water lands on you. It's twenty times your weight... and it sticks like *glue*.",
        "You wriggle out, *freezing*.",
    ]),
    ("crumb", None, [
        "Tiny bodies lose heat *fast*, so you'd need to eat almost nonstop.",
        "Luckily... there's a crumb the size of a *sofa*.",
    ]),
    ("ant", None, [
        "Then an ant shows up. It wants the *crumb*.",
        "You yell for help, but your voice is too tiny. Your buddy hears... *nothing*.",
    ]),
    ("vacuum", None, [
        "Instead, he grabs the *vacuum*.",
        "You survived the fall, the drop, and the ant... and got *tidied*.",
    ]),
    ("end", None, [
        "Honestly? It's kind of *cozy* in here.",
        "Giant, or even tinier next? Tell me in the *comments*.",
    ]),
]

TWIST = "vacuum"                       # riser builds into this scene, impact lands on its first frame
SFX = [("shrink", 0.6, "sparkle"),     # shrink sparkle
       ("fall", 6.3, "boing"),         # soft landing
       ("water", 0.9, "pop"),          # drop splat
       ("crumb", 5.0, "tick"),         # crumb reveal
       ("ant", 0.6, "tick")]           # ant arrives
