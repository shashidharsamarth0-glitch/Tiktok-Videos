# Episode: What if you stepped outside at -40 in shorts?  (stick-figure "simulator" style)
# (scene_id, title, [sentences])  — title unused in this style (HUD replaces title cards).
# *word* = caption keyword (shown in red); stripped before speaking.
SCENES = [
    ("hook", None, [
        "What if you stepped outside at minus forty... in *shorts*?",
        "The worst part isn't the cold. It's the *mailbox*.",
    ]),
    ("door", None, [
        "Minus forty is where Fahrenheit and Celsius finally *agree*.",
        "You open the door anyway. You just want the *mail*.",
    ]),
    ("breath", None, [
        "First breath? Your nose hairs *freeze* together. Crunchy.",
        "Your buddy tosses hot water out the window... and it turns into *snow*. Show-off.",
    ]),
    ("walk", None, [
        "Within a minute, your body pulls warm blood away from your *hands* and feet, to protect your organs.",
        "You start *shivering*, burning energy just to make heat.",
        "And your phone? *Dead*.",
    ]),
    ("frost", None, [
        "With a light breeze, bare skin can get *frostbite* in about ten minutes.",
        "Your toes, in flip flops, would like to file a *complaint*.",
    ]),
    ("mailbox", None, [
        "Ten minutes later, you reach the mailbox. It's *empty*.",
        "It's Sunday. There's no mail on *Sunday*.",
    ]),
    ("end", None, [
        "Your buddy hands you cocoa, and says nothing. Which is somehow *worse*.",
        "So... what should we survive next? Tell me in the *comments*.",
    ]),
]

TWIST = "mailbox"                      # riser builds into this scene, impact lands on its first frame
SFX = [("breath", 5.5, "sparkle"),     # hot water -> snow
       ("walk", 9.7, "boing"),         # phone dies
       ("frost", 5.3, "pop"),          # the toes' complaint sign
       ("mailbox", 1.3, "tick")]       # mailbox lid opens
