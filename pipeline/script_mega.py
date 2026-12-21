# Episode: What if you met a megalodon?   2026-12-21. Animals (extinct) / ocean. Viewer request @twinkletoes_pep9 ("Megalodon").
# GROWTH mode (25-40 s). (scene_id, title, [sentences]) — *word* = caption keyword (red); stripped before speaking.
# Facts (checked 2026-12-21):
# - Extinct ~3.6 million years ago (Boessenecker et al. 2019, PeerJ) -> "about three point six million years".
# - Length: estimates vary a lot: ~16 m / 52 ft (Cooper et al. 2022, Science Advances), up to ~80 ft in a 2025 sleeker-body
#   study (Sternes, Higham et al., Palaeontologia Electronica). "Maybe sixty feet" sits inside the range; a bowling lane is 60 ft.
# - Teeth: largest fossils ~7 in (≈18 cm) slant height ≈ an adult hand -> "up to the size of your hand".
# - Bite force: Wroe et al. 2008 estimated 108,514-182,201 N for the largest individuals ≈ 11-18.6 tonnes-force -> "up to eighteen tons" (estimate).
# - Diet: whales and other marine mammals; Cooper 2022: an orca-sized meal (~6 t) in ~5 bites. A ~70 kg person ≈ 1% of that -> "about one percent of a meal".
# - The inflatable-whale twist is a joke, not a behaviour claim.
SCENES = [
    ("hook", None, [
        "What's up *bitches*!",
        "This man is floating next to a *megalodon*... and it isn't even looking at him.",
    ]),
    ("extinct", None, [
        "Good news. Megalodons died out about three point six *million* years ago.",
        "Bad news... not *today*.",
    ]),
    ("size", None, [
        "It's huge. Maybe *sixty feet*... a whole bowling lane.",
        "Each tooth? Up to the size of your *hand*.",
    ]),
    ("bite", None, [
        "Its bite was estimated at up to *eighteen tons*.",
    ]),
    ("snack", None, [
        "But it hunted *whales*. To it, you're about one percent of a meal.",
        "Basically a breath *mint*.",
    ]),
    ("end", None, [
        "So it swims right past you...",
        "and eats your buddy's *inflatable whale*.",
        "Rip current or a bear? Comment your idea and *follow*... it might get featured.",
    ]),
]
TWIST = "end"
SFX = [("hook", 1.0, "whoosh"), ("hook", 3.6, "whoosh"), ("hook", 4.4, "boing"),
       ("extinct", 2.4, "whoosh"), ("extinct", 3.1, "tick"), ("extinct", 3.5, "tick"), ("extinct", 3.9, "tick"), ("extinct", 4.3, "tick"), ("extinct", 4.78, "whoosh"), ("extinct", 5.75, "impact"),
       ("size", 2.22, "whoosh"), ("size", 3.63, "whoosh"), ("size", 2.9, "boing"),
       ("bite", 0.5, "splash"), ("bite", 1.85, "impact"), ("bite", 1.9, "clang"),
       ("snack", 0.1, "whale"), ("snack", 1.71, "whoosh"), ("snack", 3.34, "whoosh"), ("snack", 3.7, "boing"),
       ("end", 1.7, "whoosh"), ("end", 2.0, "splash"), ("end", 2.55, "impact"), ("end", 3.4, "whoosh"), ("end", 3.87, "whoosh"), ("end", 6.37, "whoosh"), ("end", 8.77, "whoosh"), ("end", 9.2, "sparkle")]
