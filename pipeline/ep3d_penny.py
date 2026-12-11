"""3D episode data for 'What if a penny fell from a skyscraper onto you?' (pairs with three3d/ep_penny.js).
Bright city-day sky; HUD = impact speed / drop height / vacuum speed / terminal velocity / fall time / pen alert.
Facts: Sci Am + Live Science (Louis Bloomfield, UVA), see script_penny.py."""
import math
import numpy as np
from PIL import Image
import stick, fx
from fx import W, H
from overlays import clamp, ease, lerp, sentence_t
from ep3d_cheetah import TOP_SHADE, _star, _bubble

HOOK_TEXT = "What if a *penny* from a skyscraper hit you?"
CTA_TEXT = "Bowling ball or water *balloon*?"

_S = fx.gradient((70, 135, 215), (214, 230, 244))
_yy, _xx = np.mgrid[0:H, 0:W]
_S += (np.exp(-((_xx - 860) ** 2 + (_yy - 300) ** 2) / (2 * 160.0 ** 2)) * 90)[..., None] * np.array([1.0, 0.95, 0.8])
SKY = Image.fromarray(np.clip(_S, 0, 255).astype(np.uint8))
del _yy, _xx
_rng = np.random.default_rng(5)
LINES = [(_rng.random() * W, _rng.random() * H, 140 + _rng.random() * 260, _rng.random()) for _ in range(24)]

def background(sid, T):
    return SKY.copy()

def post(img, sid, T):
    img.paste(TOP_SHADE, (0, 0), TOP_SHADE)

def _uplines(d, T, al, speed=2400):
    """Streaks rushing UP the screen = we are falling fast."""
    for x, y0, ln, p in LINES:
        y = H + 300 - ((T * speed * (0.7 + 0.6 * p) + y0 * 3) % (H + 700))
        d.line([(x, y), (x, y + ln)], fill=(255, 255, 255, int(al * (0.3 + 0.4 * p))), width=4 if p > 0.5 else 2)

def _burst(d, x, y, lt, t0, text):
    q = lt - t0
    if 0 <= q < 1.0:
        al = int(255 * clamp(q / 0.06) * clamp((1.0 - q) / 0.25)); r = 70 + 40 * ease(q / 0.25)
        _star(d, x, y, r, al)
        _bubble(d, x + 120, y - 90, text, 46, al, tail=False)

def overlay(sid, lt, sc, d, a, img):
    if sid == "hook":
        img._hud = ("Penny impact", "25 mph", "dropped from 100 floors")
        hx, hy = a["head"]
        _burst(d, hx - 10, hy + 40, lt, 0.12, "tink!")
        if lt > sentence_t(sc, 1) + 3.4:
            img._hud2 = ("Value", "1¢", "he's not impressed")
    elif sid == "drop":
        t2 = sentence_t(sc, 1)
        if lt < t2:
            img._hud = ("Height", "100 floors", "≈ 400 m / 1,300 ft")
            if lt < 1.0:
                x, y = a["penny"]; _bubble(d, x + 40, y - 90, "oops", 40, int(255 * clamp((lt - 0.2) / 0.2)))
        else:
            img._hud = ("Urban legend", "Deadly?", "let's check")
    elif sid == "fall":
        t2 = sentence_t(sc, 1); t1 = sc["sents"][0]["phrases"][1]["start"] - sc["start"] if len(sc["sents"][0]["phrases"]) > 1 else 0.8
        if lt < t2:
            v = 208 * ease(clamp((lt - 0.1) / max(0.5, t2 - 0.3)))
            img._hud = ("Speed (no air)", f"{v:.0f} mph", "a vacuum drop, ≈ 400 m")
            _uplines(d, lt, int(220 * clamp(lt / 0.6)), 2600)
        else:
            v = 208 - (208 - 60) * ease((lt - t2) / 1.2)
            img._hud = ("Speed (real air)", f"{v:.0f} mph", "air pushes back")
            img._hud2 = ("Air", "Exists", "rude")
            _uplines(d, lt, 140, 1400)
    elif sid == "flutter":
        t2 = sentence_t(sc, 1)
        if lt < t2:
            v = 60 - 35 * ease(lt / t2)
            img._hud = ("Speed", f"{v:.0f} mph", "flat + light = flutter")
        else:
            img._hud = ("Top speed", "25 mph", "terminal velocity")
            img._hud2 = ("Pigeon", "Faster", "rude again")
            if lt > t2 + 0.3:
                x, y = a["bird"]; _bubble(d, x + 60, y - 80, "coo", 36, int(255 * clamp((lt - t2 - 0.3) / 0.2)))
        _uplines(d, lt, 90, 700)
    elif sid == "hit":
        t2 = sentence_t(sc, 1); tHit = 1.19
        if lt < tHit:
            img._hud = ("Fall time", f"0:{min(36, int(lt / tHit * 36)):02d}", "≈ half a minute")
        else:
            img._hud = ("Damage", "1 flick", "not even very hard")
        hx, hy = a["head"]
        if lt < t2: _burst(d, hx, hy + 30, lt, tHit, "tink!")
    elif sid == "end":
        t2, t4 = sentence_t(sc, 1), sentence_t(sc, 2); t3 = t2 + 1.9
        if lt < t2:
            img._hud = ("Next item", "1 pen", "pointy end down")
        elif lt < t4:
            img._hud = ("Pen", "Incoming", "falls like a dart")
        else:
            img._hud = ("You", "Safe", "behind a planter")
        tRun = t2 + 1.75
        if lt > tRun + 1.2 and "pen" in a:
            x, y = a["pen"]; _burst(d, x, y - 20, lt, tRun + 1.2, "CLACK")
        t_cta = t4 - 0.2
        if lt > t_cta: img._cta = clamp((lt - t_cta) / 0.4)
