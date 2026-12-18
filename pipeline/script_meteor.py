# Episode: What if a meteor exploded over your town?   2026-12-18. Space / Earth / safety.
# GROWTH mode (25-40 s). (scene_id, title, [sentences]) — *word* = caption keyword (red); stripped before speaking.
# Facts (checked 2026-12-18; modeled on the 2013 Chelyabinsk airburst — The Planetary Society, Sky & Telescope):
# - rock about 20 m (66 ft) across  -> "the size of a building"
# - about 19-20 km/s (~42,000 mph) -> "forty thousand miles an hour"
# - burst about 30 km (~18 mi) up, never hit the ground as one piece -> "explodes eighteen miles up"
# - ~500 kilotons of TNT (~30x the Hiroshima bomb); the flash was briefly brighter than the Sun
# - the shock wave reached the city ~1 min 28 s after the flash (S&T) -> "about a minute and a half behind"
# - ~1,500 people needed medical help, mostly cut by flying glass; many had gone to their windows to look at the flash;
#   ~7,200 buildings damaged -> lesson: after a bright flash in the sky, get away from windows.
SCENES = [
    ("hook", None, [
        "What's up *bitches*!",
        "This guy is filming a *second sun*... and it's about to break his window.",
    ]),
    ("rock", None, [
        "It's a space rock the size of a *building*... going forty thousand miles an hour.",
    ]),
    ("boom", None, [
        "It never lands. It *explodes* eighteen miles up... brighter than the Sun.",
    ]),
    ("trap", None, [
        "And the flash is *silent*... so everyone runs to the window to look.",
    ]),
    ("rule", None, [
        "Bad idea. The blast is about a *minute and a half* behind.",
        "Get away from the *glass*.",
    ]),
    ("end", None, [
        "He ducks. *BOOM*.",
        "Windows shatter all over town...",
        "and he filmed it all on *selfie* mode.",
        "Megalodon or a volcano? Comment your idea and *follow*... it might get featured.",
    ]),
]
TWIST = "end"
SFX = [("hook", 1.2, "whoosh"), ("hook", 2.9, "whoosh"), ("rock", .4, "boing"), ("rock", 2.3, "whoosh"), ("rock", 2.5, "riser"),
       ("boom", 1.15, "sparkle"), ("boom", 2.9, "whoosh"), ("boom", 3.3, "pop"), ("trap", 1.45, "whoosh"), ("trap", 1.9, "pop"), ("trap", 2.3, "pop"), ("trap", 2.7, "pop"),
       ("rule", 3.5, "whoosh"), ("rule", 3.65, "boing"), ("end", .5, "impact"), ("end", .52, "glass"), ("end", 1.15, "glass"), ("end", 1.5, "glass"),
       ("end", 2.75, "whoosh"), ("end", 3.3, "tick"), ("end", 4.1, "boing"), ("end", 4.92, "whoosh"), ("end", 5.4, "sparkle"), ("end", 7.3, "pop")]
