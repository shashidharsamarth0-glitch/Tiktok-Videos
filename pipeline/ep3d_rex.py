"""3D episode data for 'What if a T. rex chased you?' (pairs with three3d/ep_rex.js).
Golden Cretaceous valley sky; HUD = effort / leg bones / speeds / movement / flip-flops. Facts: see script_rex.py."""
import math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import fx, overlays
from fx import W, H
from overlays import clamp, ease, sentence_t
from ep3d_cheetah import TOP_SHADE, _bubble
from ep3d_penny import _burst

overlays.HOOK_Y = 420      # hook sits in the sky, above the T. rex's face
HOOK_TEXT = "What if a *T. rex* chased you?"
CTA_TEXT = "*Megalodon* or an asteroid?"

SKY = Image.fromarray(np.clip(fx.gradient((58, 150, 190), (250, 232, 190)), 0, 255).astype(np.uint8))
_m = Image.new("RGBA", (W, H), (255, 248, 232, 0)); _d = ImageDraw.Draw(_m); _r = np.random.default_rng(8)
for _ in range(9):     # puffy clouds
    x, y, w = _r.random() * W, 130 + _r.random() * 700, 120 + _r.random() * 170
    for k in range(6): q = w * (.28 + .2 * _r.random()); cx = x + (k - 2.5) * w * .3; _d.ellipse([cx - q, y - q * .55, cx + q, y + q * .4], fill=(255, 248, 232, 150))
_m = _m.filter(ImageFilter.GaussianBlur(9)); SKY.paste(_m, (0, 0), _m)

def background(sid, T): return SKY.copy()
def post(img, sid, T): img.paste(TOP_SHADE, (0, 0), TOP_SHADE)

def overlay(sid, lt, sc, d, a, img):
    st = lambda i: sentence_t(sc, i); hx, hy = a["head"]
    if sid == "hook":
        if lt < st(1) + 2.6: img._hud = ("Distance to teeth", f"{max(1.2, 3.1 - lt * .5):.1f} m", "and closing"); 
        else: img._hud = ("T. rex effort", "4%", "just a stroll"); img._hud2 = ("Your effort", f"{min(140, 100 + int((lt - st(1) - 2.6) * 25))}%", "not helping")
    elif sid == "bones":
        u = lt - st(1)
        if u < -.1: img._hud = ("T. rex top run", "0 mph", "probably couldn't")
        else:
            img._hud = ("Body weight", f"{8 * ease((u + .1) / .7):.1f} tons", "on two legs")
            if u > .9: img._hud2 = ("Leg bones", "Fine" if u < 1.95 else "SNAP", "while walking" if u < 1.95 else "if it ran, probably")
            if 1.95 < u < 2.9: _burst(d, 600, 800, u, 1.95, "CRACK!")
    elif sid == "speed":
        t2 = st(1)
        if lt < t2: img._hud = ("T. rex walking", f"{17 * ease((lt - .3) / 2.2):.0f} mph", "up to, estimated")
        else: img._hud = ("T. rex", "17 mph", "still walking"); img._hud2 = ("You", f"{10 * ease((lt - t2) / 1.4):.0f} mph", "flip-flops: 1 of 2")
    elif sid == "freeze":
        t2 = st(1)
        if lt < t2 - .8: img._hud = ("Your movement", "0", "nailed it")
        elif lt < t2: img._hud = ("Your movement", "0", "eyes don't count")
        elif lt < t2 + 2.05: img._hud = ("Can it see you?", "Yes", "eyes face forward, like a hawk's")
        else:
            img._hud = ("Can it smell you?", "Also yes", "huge smell center")
            if (lt - t2 - 2.05) < 1.2: _bubble(d, 700, 560, "sniff sniff", 46, int(255 * clamp((lt - t2 - 2.1) / .15)))
    elif sid == "end":
        t2, t3 = st(1), st(2)
        if lt < t2: img._hud = ("Distance to teeth", "0.0 m", "oh no")
        elif lt < t2 + .75: img._hud = ("Your heart rate", f"{190 + int(6 * math.sin(lt * 9))} bpm", "wait... what")
        else: img._hud = ("Flip-flops", "2", "of 2. thank you, sir")
        if lt > t3 - .2: img._cta = clamp((lt - t3 + .2) / .4)
