# Episode: What if you had to deliver every present on Earth in one night?   2026-12-08 (posted Dec 8 -> the twist).
# GROWTH mode (25-40 s). (scene_id, title, [sentences]) — *word* = caption keyword (red); stripped before speaking.
# Facts (checked 2026-12-08, Big Think "The physics of Santa Claus", Ethan Siegel): ~1.6 billion households worldwide,
# ~500 million (about 31%) would get a visit; first sundown on Christmas Eve to last dawn ≈ 31 hours with time zones;
# ≈ 223 microseconds per house (≈ 4,500 houses a second); ~6,400 mph (≈ Mach 8) if half the time is travel; air friction
# at that speed produces trillions of joules of heat per second -> needs a heat shield. Estimates vary widely between
# writers (other classic estimates give far higher speeds) -> script says "one physicist", "about", "even at".
SCENES = [
    ("hook", None, [
        "What's up *bitches*!",
        "This man is on *fire*... and he's still delivering socks.",
    ]),
    ("night", None, [
        "Say you're Santa for one night.",
        "One physicist counted about *500 million* homes.",
    ]),
    ("math", None, [
        "Time zones stretch the night to about *31 hours*.",
        "That's four thousand houses every *second*.",
    ]),
    ("throw", None, [
        "A quarter of a millisecond per house.",
        "No cookies. Just *throw*.",
    ]),
    ("heat", None, [
        "And at eight times the speed of sound, the air piles up and cooks you like a *meteor*.",
    ]),
    ("end", None, [
        "Your buddy opens the door.",
        "Dude... it's December *eighth*.",
        "Flying reindeer or Santa on *Mars*? Tell me in the *comments*.",
    ]),
]

TWIST = "end"
SFX = [("hook", 1.6, "tick"),
       ("night", 2.2, "pop"),
       ("math", 0.2, "whoosh"),
       ("throw", 0.6, "boing"),
       ("throw", 1.6, "pop"),
       ("heat", 0.3, "riser"),
       ("end", 0.3, "impact"),     # crash landing
       ("end", 2.2, "sparkle"),
       ("end", 3.6, "boing")]
