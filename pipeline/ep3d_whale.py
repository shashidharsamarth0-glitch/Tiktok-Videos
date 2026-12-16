"""3D episode data for 'What if a whale fell from a skyscraper... onto a cat?' (pairs with three3d/ep_whale.js).
Viewer request "WHALE". SUNSET city sky, HUD = weight / speed / energy in pianos / parachute. Facts: see script_whale.py."""
import math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import fx
from fx import W, H
from overlays import clamp, ease, sentence_t
from ep3d_cheetah import TOP_SHADE, _bubble
from ep3d_penny import _uplines, _burst

HOOK_TEXT = "What if a *whale* fell from a skyscraper?"
CTA_TEXT = "Asteroid or a *T. rex* next?"

SKY = Image.fromarray(np.clip(fx.gradient((112, 72, 140), (255, 176, 120)), 0, 255).astype(np.uint8))
_m = Image.new("RGBA", (W, H), (0, 0, 0, 0)); _d = ImageDraw.Draw(_m); _r = np.random.default_rng(5)
for _ in range(16):   # soft pink cloud streaks
    x, y, w = _r.random() * W, 150 + _r.random() * 1100, 160 + _r.random() * 260
    for k in range(4): _d.ellipse([x - w / 2 + k * w * .2, y - 16 - 9 * (k % 2), x + w * .1 + k * w * .2, y + 22], fill=(255, 205, 190, 95))
_m = _m.filter(ImageFilter.GaussianBlur(14)); SKY.paste(_m, (0, 0), _m)

def background(sid, T): return SKY.copy()
def post(img, sid, T): img.paste(TOP_SHADE, (0, 0), TOP_SHADE)

def overlay(sid, lt, sc, d, a, img):
    st = lambda i: sentence_t(sc, i)
    if sid == "hook":
        img._hud = ("Falling whale", "40 tons", "lunch, apparently")
        if lt > st(1) + 2.55: img._hud2 = ("Cat", "Lives: 8", "weapon: 1 fork")
        if lt < 0.5: d.rectangle([0, 0, W, H], fill=(255, 255, 255, int(66 * (1 - lt / 0.5))))
    elif sid == "drop":
        if lt < 1.9: img._hud = ("Humpback whale", f"{40 * ease(lt / 1.0):.0f} tons", "up to 60 ft long")
        else: img._hud = ("Drop height", "100 floors", "≈ 400 m / 1,300 ft")
        if lt > 2.5: x, y = a["head"]; _bubble(d, x + 40, y - 90, "bye!", 46, int(255 * clamp((lt - 2.5) / .15)))
    elif sid == "fall":
        t1, t4 = st(1), st(2)
        if lt < t1 + .95:
            img._hud = ("Falling cat", f"~{60 * ease(lt / 1.0):.0f} mph", "top speed, basically a kite"); _uplines(d, lt, 110, 1500)
            if lt > t1 + .3: img._hud2 = ("Whale", "Passing", "on your left")
        else:
            v = 95 + 55 * clamp((lt - t1 - .95) / (t4 - t1 - .95)) if lt < t4 else 150 + 40 * ease((lt - t4) / 1.7)
            img._hud = ("Falling whale", f"~{v:.0f} mph", "still speeding up" if v < 189 else "estimated, at the bottom"); img._hud2 = ("Cat", "~60 mph", "way up there"); _uplines(d, lt, 190, 2700)
    elif sid == "energy":
        if lt < .95: img._hud = ("Shadow", "Growing", "cat: \"finally\"")
        else: img._hud = ("Impact energy", f"{500 * ease((lt - .95) / 1.1):.0f} pianos", "all at once, roughly"); _uplines(d, lt, 170, 2500)
    elif sid == "chute":
        if lt < 1.0: img._hud = ("Whale", "~190 mph", "not ideal"); _uplines(d, lt, 190, 2700)
        else:
            v = 190 - 178 * ease((lt - 1.0) / 1.2); img._hud = ("Speed", f"~{v:.0f} mph", "much better"); img._hud2 = ("Parachute", "3 fields", "football fields, not to scale")
            if lt < 1.9: _burst(d, 330, 640, lt, 1.02, "FWOOMP!")
    elif sid == "end":
        tS = st(1) + .78; tF = st(2) + .45
        if lt < st(1): img._hud = ("Damage", "0", "everyone is fine")
        elif lt < tS + .75: img._hud = ("Whale", "Ah... ah..." if lt < tS else "CHOO", "bless you")
        elif lt < tF: img._hud = ("Cat", "Soaked", "dignity: 0")
        else: img._hud = ("Lunch", "Served", "not how blowholes work"); img._hud2 = ("Lives", "8", "still 8!")
        if lt > st(2) + 5.4: img._hud = ("Whale", "Ah... ah...", "again")
        if tF <= lt < tF + .9: x, y = a["plate"]; _burst(d, x + 190, y - 90, lt, tF, "plop")
        if lt > tF + .75: img._cta = clamp((lt - tF - .75) / .4)
