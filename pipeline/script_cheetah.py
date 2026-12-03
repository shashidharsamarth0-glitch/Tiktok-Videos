# Episode: What if you had a cheetah's speed for 10 seconds?  (animals / everyday life)  GROWTH mode (25-40 s).
# (scene_id, title, [sentences]) — *word* = caption keyword (red); stripped before speaking.
# Facts: cheetah top speed ~58-65 mph (~93-104 km/h), usually quoted "about 60-70 mph"; 60 mph = 26.8 m/s -> ~270 m in 10 s;
# a football field (100 m incl. no end zones / 91 m) in under 4 s; wind at 60 mph = head out of a car window on the highway;
# cheetahs use the tail as a counterbalance/rudder in sharp turns (widely reported; how much it helps is still studied -> "steer
# with their tail" kept simple); real cheetah sprints usually last only a few hundred metres.
SCENES = [
    ("hook", None, [
        "What's up *bitches*!",
        "This man is outrunning a *bus*... in flip-flops.",
    ]),
    ("power", None, [
        "You've got cheetah speed for ten seconds. About sixty miles an *hour*, on foot.",
    ]),
    ("wind", None, [
        "The wind hits like sticking your head out of a car *window*.",
        "Your flip-flops? *Gone*.",
    ]),
    ("turn", None, [
        "A football field in under four seconds. But cheetahs steer with their *tail*.",
        "You don't have one. So the bus stop comes up... and you *miss* it.",
    ]),
    ("twist", None, [
        "Ten seconds later, you're three hundred meters down the road. Barefoot.",
        "And your buddy waves from the *bus*.",
    ]),
    ("end", None, [
        "Shark or eagle powers next? Tell me in the *comments*.",
    ]),
]

TWIST = "twist"
SFX = [("power", 0.2, "sparkle"),    # power-up
       ("wind", 2.9, "boing"),       # flip-flops fly off
       ("turn", 4.4, "whoosh"),      # zooms past the stop
       ("twist", 0.3, "tick")]
