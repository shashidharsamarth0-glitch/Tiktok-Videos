"""3D episode data for 'What if a grizzly charged you?' (pairs with three3d/ep_bear.js).
Clear mountain-morning sky; HUD = distance / speeds / out-climb / survival STEPS / plan B / sandwiches. Facts: see script_bear.py (NPS)."""
import math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import fx, overlays
from fx import W, H
from overlays import clamp, ease, sentence_t
from ep3d_cheetah import TOP_SHADE, _bubble
from ep3d_penny import _burst

HOOK_TEXT = "What if a *grizzly* charged you?"
CTA_TEXT = "*Rip current* or a house fire?"

SKY = Image.fromarray(np.clip(fx.gradient((70, 140, 210), (214, 236, 246)), 0, 255).astype(np.uint8))
_m = Image.new("RGBA", (W, H), (255, 255, 255, 0)); _d = ImageDraw.Draw(_m); _r = np.random.default_rng(22)
for _ in range(7):
    x, y, w = _r.random() * W, 140 + _r.random() * 520, 110 + _r.random() * 150
    for k in range(6): q = w * (.26 + .2 * _r.random()); cx = x + (k - 2.5) * w * .3; _d.ellipse([cx - q, y - q * .5, cx + q, y + q * .38], fill=(255, 255, 255, 140))
_m = _m.filter(ImageFilter.GaussianBlur(10)); SKY.paste(_m, (0, 0), _m)

def background(sid, T): return SKY.copy()
def post(img, sid, T): img.paste(TOP_SHADE, (0, 0), TOP_SHADE)

def overlay(sid, lt, sc, d, a, img):
    st = lambda i: sentence_t(sc, i)
    if sid == "hook":
        img._hud = ("Grizzly distance", f"{max(18, 60 - int(lt * 7))} ft", "and closing")
        if lt > st(1) + 3.4: img._hud2 = ("Your plan", "Stand still", "on purpose")
    elif sid == "run":
        t2 = st(1)
        if lt < t2:
            img._hud = ("Your brain", "RUN", "bad idea" if lt > 1.15 else "screaming")
            _burst(d, 700, 760, lt, 1.15, "NOPE")
        elif lt < t2 + 2.17: img._hud = ("Grizzly top speed", f"{30 * ease((lt - t2) / 1.6):.0f} mph", "about 40 ft per second")
        else: img._hud = ("Grizzly", "30 mph", "and now it's chasing"); img._hud2 = ("You", "~12 mph", "in flip-flops, est.")
    elif sid == "tree":
        img._hud = ("Out-climb a bear?", "No", "you can't, says the Park Service")
    elif sid == "stand":
        t2 = st(1)
        if lt < 1.25: img._hud = ("Step 1", "Stand", "your ground")
        elif lt < 2.45: img._hud = ("Step 2", "Talk", "calm, low voice")
        elif lt < t2: img._hud = ("Step 3", "Spray", "ready, safety off")
        elif lt < 5.26: img._hud = ("Grizzly distance", f"{max(10, 60 - int((lt - t2) * 30))} ft", "most charges are bluffs")
        else:
            img._hud = ("Bluff charge", "Stopped", "a few feet away")
            _burst(d, 250, 560, lt, 5.3, "SKRRT")
    elif sid == "dead":
        t2 = st(1)
        if lt < 2.93: img._hud = ("Plan B", "Contact", "grizzly only")
        elif lt < 4.23: img._hud = ("Step 4", "Lie flat", "hands behind your neck")
        elif lt < t2: img._hud = ("Step 5", "Pack on", "it protects your back")
        else: img._hud = ("Step 6", "Stay still", "until it leaves")
        if 4.4 < lt < t2 + .2: _bubble(d, 760, 640, "sniff sniff", 46, int(255 * clamp((lt - 4.4) / .15)))
    elif sid == "end":
        t3 = st(1)
        if lt < 2.01: img._hud = ("Bear interest", f"{max(3, 100 - int(lt * 95))}%", "you're boring. good")
        else: img._hud = ("Buddy's sandwiches", "1" if lt < 3.0 else "0", "it took the sandwich")
        if lt > t3 - .2: img._cta = clamp((lt - t3 + .2) / .4)
