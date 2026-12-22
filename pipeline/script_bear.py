# Episode: What if a grizzly charged you?   2026-12-22. Animals / real-life SURVIVAL (first survival-mode topic, option from the megalodon CTA).
# GROWTH mode (25-40 s). (scene_id, title, [sentences]) — *word* = caption keyword (red); stripped before speaking.
# Facts (checked 2026-12-22, National Park Service):
# - nps.gov/articles/bearattacks.htm: don't run (it can trigger a chase; you can't outrun a bear); don't climb a tree (you can't out-climb one);
#   most charges are bluff charges -> hold your ground, stay calm; grizzly/brown bear that makes contact -> play dead: lie flat on your
#   stomach, legs apart, hands clasped behind your neck, keep your pack on; stay still until it leaves (wait several minutes).
#   (Black bear or a predatory attack -> fight back instead: hedged with "grizzly" throughout.)
# - nps.gov/yell safety press kit: bears can run ~40 ft/s (~27 mph); have bear spray ready, use it at ~30-60 ft. -> "about thirty miles an hour".
SCENES = [
    ("hook", None, [
        "What's up *bitches*!",
        "This man is standing still while a *grizzly* charges him... on purpose.",
    ]),
    ("run", None, [
        "Your brain says *run*. Don't.",
        "It can hit about thirty miles an hour... and running says *chase me*.",
    ]),
    ("tree", None, [
        "Climb a *tree*? You can't out-climb a bear.",
    ]),
    ("stand", None, [
        "So stand your *ground*. Talk calmly. Bear spray ready.",
        "Most charges are *bluffs*... and it skids to a stop.",
    ]),
    ("dead", None, [
        "If a grizzly makes contact? Flat on your *stomach*, hands behind your neck, pack on.",
        "Play *dead*.",
    ]),
    ("end", None, [
        "It sniffs... gets bored... and steals your buddy's *sandwich*.",
        "Rip current or a house fire? Comment your idea and *follow*... it might get featured.",
    ]),
]
TWIST = "end"
SFX = [("hook", 2.55, "whoosh"), ("hook", 4.42, "boing"), ("run", 1.15, "impact"), ("run", 3.99, "whoosh"), ("tree", .25, "boing"),
       ("stand", 1.25, "tick"), ("stand", 2.45, "sparkle"), ("stand", 5.3, "whoosh"), ("stand", 5.75, "impact"), ("dead", .45, "boing"), ("dead", 1.4, "impact"),
       ("dead", 4.45, "tick"), ("dead", 4.65, "tick"), ("dead", 4.85, "tick"), ("end", .2, "tick"), ("end", .4, "tick"), ("end", 1.2, "boing"), ("end", 2.95, "whoosh"),
       ("end", 3.84, "sparkle"), ("end", 5.74, "whoosh"), ("end", 7.34, "whoosh"), ("end", 8.94, "whoosh")]
