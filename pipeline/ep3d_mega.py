"""3D episode data for 'What if you met a megalodon?' (pairs with three3d/ep_mega.js).
Viewer request @twinkletoes_pep9. Bright tropical-noon sky; underwater frames are opaque (JS sets the blue background).
HUD = years extinct / length / tooth / bite force / menu / your meal share. Facts: see script_mega.py."""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import fx
from fx import W, H
from overlays import clamp, ease, sentence_t
from ep3d_cheetah import TOP_SHADE, _bubble
from ep3d_penny import _burst

HOOK_TEXT = "What if you met a *megalodon*?"
CTA_TEXT = "Rip current or a *bear* next?"

SKY = Image.fromarray(np.clip(fx.gradient((40, 120, 205), (200, 236, 245)), 0, 255).astype(np.uint8))
_m = Image.new("RGBA", (W, H), (255, 255, 255, 0)); _d = ImageDraw.Draw(_m); _r = np.random.default_rng(21)
for _ in range(10):     # puffy trade-wind clouds
    x, y, w = _r.random() * W, 140 + _r.random() * 640, 110 + _r.random() * 160
    for k in range(6): q = w * (.26 + .2 * _r.random()); cx = x + (k - 2.5) * w * .3; _d.ellipse([cx - q, y - q * .55, cx + q, y + q * .4], fill=(255, 255, 255, 165))
_m = _m.filter(ImageFilter.GaussianBlur(8)); SKY.paste(_m, (0, 0), _m)

def background(sid, T): return SKY.copy()
def post(img, sid, T): img.paste(TOP_SHADE, (0, 0), TOP_SHADE)

def overlay(sid, lt, sc, d, a, img):
    st = lambda i: sentence_t(sc, i)
    if sid == "hook":
        if lt < st(1) + 2.6: img._hud = ("Megalodon", "1", "distance: rude")
        else: img._hud = ("It's looking at", "Not you", "the pink one"); img._hud2 = ("Your ego", "-40%", "")
        if lt < 0.5: d.rectangle([0, 0, W, H], fill=(255, 255, 255, int(66 * (1 - lt / 0.5))))
    elif sid == "extinct":
        t2 = st(1)
        if lt < 2.4: img._hud = ("Years extinct", "3,600,000", "about, give or take")
        elif lt < t2: v = int(3_600_000 * (1 - ease((lt - 2.4) / (t2 - 2.4 - .2)))); img._hud = ("Years extinct", f"{v:,}", "counting down...")
        else: img._hud = ("Years extinct", "0", "as of today")
    elif sid == "size":
        t2 = st(1)
        if lt < 2.22: img._hud = ("Megalodon length", f"{60 * ease(lt / 2.0):.0f} ft", "maybe; estimates 50-80")
        elif lt < t2: img._hud = ("Megalodon", "1 lane", "bowling lane = 60 ft"); img._hud2 = ("You", "6 ft", "the dot")
        else: img._hud = ("One tooth", "~7 in", "about your hand")
    elif sid == "bite":
        img._hud = ("Bite force", f"~{18 * ease((lt - .2) / 1.6):.0f} tons", "estimated, top end")
        if lt > 1.85 and lt < 2.9: x, y = a["bite"]; _burst(d, x, y - 120, lt, 1.85, "CHOMP!")
    elif sid == "snack":
        t1, t2 = 1.71, st(1)
        if lt < t1: img._hud = ("Megalodon menu", "Whales", "and seals, dolphins")
        elif lt < t2: img._hud = ("You", f"~{max(1, int(9 - 8 * ease((lt - t1) / 1.0)))}%", "of one meal")
        else:
            img._hud = ("You", "Breath mint", "rating: no thanks")
            x, y = a["head"]
            if lt > t2 + .3: _bubble(d, x + 60, y - 170, "excuse me?", 44, int(255 * clamp((lt - t2 - .3) / .15)))
    elif sid == "end":
        t1, t2 = st(1), st(2); tc = t1 + .85
        if lt < t1: img._hud = ("Megalodon", "Passing", "on your left")
        elif lt < t2: img._hud = ("Inflatable whale", "1" if lt < tc else "0", "was a whale" if lt < tc else "pop.")
        else: img._hud = ("Inflatable whales", "0", "megalodon: 1"); img._hud2 = ("Buddy", "Dry-ish", "cocoa: saved")
        if tc <= lt < tc + 1.0: x, y = a["pop"]; _burst(d, x, y - 60, lt, tc, "POP!")
        if lt > t2 - .2: img._cta = clamp((lt - t2 + .2) / .4)
