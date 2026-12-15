"""3D episode data for 'What if a piano fell from a skyscraper... and a cat caught it?' (pairs with three3d/ep_piano.js).
Viewer request @gillavanillaa. NIGHT city sky (gradient + stars + moon), HUD = weight / speed / energy / strings. Facts: see script_piano.py."""
import math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import stick, fx
from fx import W, H
from overlays import clamp, ease, lerp, sentence_t
from ep3d_cheetah import TOP_SHADE, _star, _bubble
from ep3d_penny import _uplines, _burst

HOOK_TEXT = "What if a cat caught a falling *piano*?"
CTA_TEXT = "Elephant or a *whale* next?"

_S = fx.gradient((20, 22, 66), (150, 84, 140))
SKY = Image.fromarray(np.clip(_S, 0, 255).astype(np.uint8))
_d = ImageDraw.Draw(SKY); _r = np.random.default_rng(8)
for _ in range(150):
    x, y, q = _r.random() * W, _r.random() * 1200, _r.random(); s = 1 + 2 * q
    _d.ellipse([x - s, y - s, x + s, y + s], fill=(int(160 + 90 * q),) * 2 + (255,))
_m = Image.new("RGBA", (W, H), (0, 0, 0, 0)); ImageDraw.Draw(_m).ellipse([760, 420, 940, 600], fill=(255, 240, 205, 120)); _m = _m.filter(ImageFilter.GaussianBlur(40))
SKY.paste(_m, (0, 0), _m); ImageDraw.Draw(SKY).ellipse([790, 450, 910, 570], fill=(255, 244, 214))

def background(sid, T): return SKY.copy()
def post(img, sid, T): img.paste(TOP_SHADE, (0, 0), TOP_SHADE)

COL = [(255, 214, 90), (255, 120, 120), (130, 220, 255), (190, 255, 160)]
def _note(d, x, y, s, al, col, two=False):
    """Little drawn music note (no font glyphs needed)."""
    c = col + (al,)
    for dx in ((0, s * 1.3) if two else (0,)):
        d.ellipse([x + dx - s * .5, y - s * .36, x + dx + s * .5, y + s * .36], fill=c); d.line([(x + dx + s * .43, y), (x + dx + s * .43, y - s * 1.9)], fill=c, width=max(3, int(s * .16)))
    if two: d.line([(x + s * .43, y - s * 1.85), (x + s * 1.73, y - s * 1.85)], fill=c, width=int(s * .34))
    else: d.line([(x + s * .43, y - s * 1.85), (x + s * .95, y - s * 1.2)], fill=c, width=max(3, int(s * .22)))

def _notes(d, x, y, lt, n=8):
    for i in range(n):
        q = (lt * 0.55 + i / n) % 1
        _note(d, x + 150 * math.sin(i * 2.3 + q * 3) + 60 * q, y - q * 430, 34 + 10 * (i % 3), int(235 * clamp(q / .12) * clamp((1 - q) / .35)), COL[i % 4], i % 2 == 0)

def overlay(sid, lt, sc, d, a, img):
    st = lambda i: sentence_t(sc, i)
    if sid == "hook":
        img._hud = ("Falling piano", "500 lb", "about one grand problem")
        if lt > st(1) + 1.35: img._hud2 = ("Cat", "Lives: 8", "zero piano lessons")
        if lt < 0.5: d.rectangle([0, 0, W, H], fill=(255, 255, 255, int(66 * (1 - lt / 0.5))))
    elif sid == "drop":
        if lt < st(0) + 1.35: img._hud = ("Bowling balls left", "0", "upgrading...")
        else: img._hud = ("Drop height", "100 floors", "≈ 400 m / 1,300 ft")
        if lt > st(0) + 3.7:
            x, y = a["head"]; _bubble(d, x + 60, y - 110, "oops", 46, int(255 * clamp((lt - st(0) - 3.7) / .15)))
    elif sid == "fall":
        t2, t4 = st(0) + 1.87, st(1)
        v = 25 + 60 * ease(lt / t4) if lt < t4 else 85 + 15 * ease((lt - t4) / 1.6)
        if lt < t2: img._hud = ("Weight", "~500 lb", "about 230 kg")
        else: img._hud = ("Speed", f"{v:.0f} mph" if v < 99.5 else "~100 mph", "big box = big drag" if lt < t4 else "estimated top speed")
        if lt > t4 + .4: img._hud2 = ("Bowling ball", "~150 mph", "small + dense")
        _uplines(d, lt, 190, 2500)
    elif sid == "catch":
        tHit = st(2) + .35
        if lt < st(1): img._hud = ("Impact energy", "~230 kJ", "≈ a car at 40 mph")
        elif lt < tHit: img._hud = ("Odds of catching it", "0%", "physics says no")
        else:
            img._hud = ("Odds of catching it", "Cat", "physics left the chat")
            x, y = a["piano"]; _burst(d, x - 190, y - 10, lt, tHit, "CLANG!")
    elif sid == "play":
        if lt < st(0) + .7: img._hud = ("Damage", "0", "don't ask")
        elif lt < st(1):
            q = ease((lt - st(0) - .7) / 1.1); img._hud = ("Strings", f"{230 * q:.0f}", "inside one piano")
            if lt > st(0) + 2.1: img._hud2 = ("Total pull", f"~{18 * ease((lt - st(0) - 2.1) / .8):.0f} tons", "all the time")
        else: img._hud = ("Tuning", "Perfect", "somehow")
        x, y = a["piano"]; _notes(d, x, y, lt)
    elif sid == "end":
        tB = st(0) + 1.3; tL = tB + .3
        img._hud = ("Lives", "8", "still 8!")
        if lt > tB - .2: img._hud2 = ("Bench", "Incoming" if lt < tL else "Nailed it", "buddy: \"you forgot this\"")
        if tB - .5 < lt < tL: _downl(d, lt)
        if tL + .3 < lt < st(1) - .2 or lt < tB - .5: _notes(d, 760, 900, lt, 6)
        if lt > st(1) - .2: img._cta = clamp((lt - st(1) + .2) / .4)

def _downl(d, T):
    from ep3d_cat import _downlines
    _downlines(d, T, 150, 2400)
