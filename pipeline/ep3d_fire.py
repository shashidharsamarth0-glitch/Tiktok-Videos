"""3D episode data for 'What if your Christmas tree caught fire?' (pairs with three3d/ep_fire.js).
Snowy night sky outside; HUD = fire clock / cocoa / smoke / survival STEPS / presents. Facts: see script_fire.py (NIST, Ready.gov, fire marshals)."""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import fx, overlays
from fx import W, H
from overlays import clamp, ease, sentence_t
from ep3d_cheetah import TOP_SHADE, _bubble
from ep3d_penny import _burst

HOOK_TEXT = "What if your *Christmas tree* caught fire?"
CTA_TEXT = "*Rip current* or a stuck elevator?"

SKY = Image.fromarray(np.clip(fx.gradient((8, 12, 36), (62, 72, 124)), 0, 255).astype(np.uint8))
STARS = fx.Stars(n=380, seed=12, ymax=0.5)
_b = Image.new("L", (W, H), 0); ImageDraw.Draw(_b).rounded_rectangle([40, 440, W - 40, 690], radius=90, fill=165)
HOOK_BAND = Image.merge("RGBA", [Image.new("L", (W, H), 0)] * 3 + [_b.filter(ImageFilter.GaussianBlur(50))])   # the hook sits on bright flames

def background(sid, T):
    img = SKY.copy(); STARS.draw(img, T, bright=1.0); return img
def post(img, sid, T):
    img.paste(TOP_SHADE, (0, 0), TOP_SHADE)
    if sid == "hook" and T < 3.6: img.paste(HOOK_BAND, (0, 0), HOOK_BAND)

def overlay(sid, lt, sc, d, a, img):
    st = lambda i: sentence_t(sc, i)
    if sid == "hook":
        img._hud = ("Party status", "On fire", f"0:{min(59, 38 + int(lt * 1.5)):02d} since the spark")
        if lt > 2.75: img._hud2 = ("Exit speed", "Crawl", "on purpose")
    elif sid == "tree":
        t2 = st(1)
        if lt < 2.72: img._hud = ("Dry tree", f"{min(6.9, lt * 2.7):.1f} s", "from spark to flames")
        elif lt < t2: img._hud = ("Fire clock", f"{7 + int(clamp((lt - 2.72) / 1.5) * 53)} s", "the tree is nearly gone")
        else:
            img._hud = ("Cocoa used", "1 mug", "effect: none")
            _burst(d, 330, 700, lt, t2 + .82, "psst")
    elif sid == "smoke":
        if lt < 3.93: img._hud = ("Step 1", "Get low", "cleaner air is near the floor")
        else: img._hud = ("Presents", "Leave" if lt > 4.6 else "Grab?", "they're replaceable")
        if 1.05 < lt < 3.1: img._hud2 = ("Smoke", "Deadlier", "than the flames")
        if lt > 4.6: _burst(d, 330, 720, lt, 4.65, "NOPE")
    elif sid == "door":
        t2 = st(1)
        if lt < t2: img._hud = ("Step 2", "Feel it", "back of your hand")
        elif lt < 3.72:
            img._hud = ("Door", "HOT", "keep it shut, use exit #2"); _burst(d, 720, 640, lt, t2 + .03, "OW")
        elif lt < 4.86: img._hud = ("Door", "Cool", "go, slowly")
        else:
            img._hud = ("Step 3", "Close it", "slows smoke, heat and fire"); _burst(d, 700, 560, lt, 5.46, "SLAM")
    elif sid == "out":
        if lt < .68: img._hud = ("Step 4", "Get out", "go straight there")
        elif lt < 1.45: img._hud = ("Step 5", "Stay out", "never go back in")
        else: img._hud = ("Step 6", "911", "once you're outside")
    elif sid == "end":
        t3 = st(1)
        img._hud = ("Presents saved", "0" if lt < .4 else "1", "by the professionals" if lt < 2.0 else "socks. again")
        if lt > t3: img._cta = clamp((lt - t3) / .3)
