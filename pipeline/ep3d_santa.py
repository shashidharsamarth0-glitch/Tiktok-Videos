"""3D episode data for 'What if you had to deliver every present on Earth in one night?' (pairs with three3d/ep_santa.js).
Night sky (gradient + stars + moon); HUD = homes / night length / time per house / sleigh speed (Big Think figures,
see script_santa.py)."""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import fx
from fx import W, H
from overlays import clamp, ease, lerp, sentence_t
from ep3d_micro import TOP_SHADE, _bubble
from ep3d_cheetah import _speedlines

HOOK_TEXT = "What if you had to deliver every *present* in one night?"
CTA_TEXT = "Flying reindeer or Santa on *Mars*?"

_S = fx.gradient((6, 9, 30), (44, 56, 108))
_yy, _xx = np.mgrid[0:H, 0:W]
_S += (np.exp(-((_xx - 830) ** 2 + (_yy - 470) ** 2) / (2 * 150.0 ** 2)) * 70)[..., None] * np.array([0.8, 0.85, 1.0])
SKY = Image.fromarray(np.clip(_S, 0, 255).astype(np.uint8))
ImageDraw.Draw(SKY).ellipse([830 - 62, 470 - 62, 830 + 62, 470 + 62], fill=(246, 244, 226))
ImageDraw.Draw(SKY).ellipse([830 - 30, 470 - 34, 830 - 6, 470 - 10], fill=(226, 224, 206))
STARS = fx.Stars(n=420, seed=8, ymax=0.55)

def background(sid, T):
    img = SKY.copy(); STARS.draw(img, T, bright=1.0); return img

def post(img, sid, T):
    img.paste(TOP_SHADE, (0, 0), TOP_SHADE)

def _num(v): return f"{int(v):,}"

def overlay(sid, lt, sc, d, a, img):
    if sid == "hook":
        img._hud = ("Sleigh speed", "6,400 mph", "≈ 8x the speed of sound")
        if lt > sentence_t(sc, 1) + 1.6: img._hud2 = ("Gift", "Socks", "again")
        _speedlines(d, lt, 150)
    elif sid == "night":
        t2 = sentence_t(sc, 1)
        if lt < t2:
            img._hud = ("Santa for", "1 night", "you. apparently.")
        else:
            k = ease((lt - t2 - 0.3) / 2.2)
            img._hud = ("Homes to visit", _num(500_000_000 * k), "≈ 1 in 3 of Earth's 1.6 billion")
    elif sid == "math":
        t2 = sentence_t(sc, 1)
        if lt < t2:
            n = 12 + 19 * ease((lt - 0.3) / 2.6)
            img._hud = ("Length of the night", f"{n:.0f} hours", "sunset to sunrise, every time zone")
        else:
            img._hud = ("Homes left", _num(500_000_000 - (lt - t2) * 4500), "")
            img._hud2 = ("Per second", "4,500", "houses")
    elif sid == "throw":
        t2 = sentence_t(sc, 1)
        img._hud = ("Time per house", "0.22 ms", "a blink takes ~100 ms")
        if lt > t2 + 0.2: img._hud2 = ("Cookies eaten", "0", "no time")
    elif sid == "heat":
        k = ease(lt / 1.6)
        img._hud = ("Sleigh speed", f"{int(6400 * k):,} mph", "≈ 8x the speed of sound")
        if lt > 2.0: img._hud2 = ("Heat", "Meteor", "trillions of joules / sec")
        _speedlines(d, lt, int(200 * k))
    elif sid == "end":
        t1, t2 = sentence_t(sc, 1), sentence_t(sc, 2)
        img._hud = ("Days till Christmas", "17", "today: December 8")
        if 0.3 < lt < t1:
            hx, hy = a["head"]; _bubble(d, hx + 170, hy - 110, "Delivery!", 40, int(255 * clamp((lt - 0.3) / 0.2) * clamp((t1 - lt) / 0.2)))
        t_cta = sentence_t(sc, 2) - 0.2
        if t1 - 0.05 < lt < t_cta:
            bx, by = a["buddy"]; al = int(255 * clamp((lt - t1 + 0.05) / 0.2))
            _bubble(d, bx - 40, by - 70, "it's Dec 8th.", 40, al)
        if lt > t_cta: img._cta = clamp((lt - t_cta) / 0.4)
