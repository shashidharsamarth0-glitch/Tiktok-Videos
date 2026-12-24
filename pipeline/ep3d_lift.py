"""3D episode data for 'What if you got stuck in an elevator?' (pairs with three3d/ep_lift.js).
Fully interior (cutaway shaft); HUD = floor 6½ / cables / air / survival STEPS / wait clock. Facts: see script_lift.py (KONE, Otis, Technical Safety BC)."""
from PIL import Image, ImageDraw, ImageFilter
import overlays
from fx import W, H
from overlays import clamp, ease, sentence_t
from ep3d_cheetah import TOP_SHADE, _bubble
from ep3d_penny import _burst

HOOK_TEXT = "What if you got stuck in an *elevator*?"
CTA_TEXT = "*Lightning* or an earthquake?"
overlays.HOOK_Y = 440

def _bandimg(y0, y1, a):
    b = Image.new("L", (W, H), 0); ImageDraw.Draw(b).rounded_rectangle([40, y0, W - 40, y1], radius=90, fill=a)
    return Image.merge("RGBA", [Image.new("L", (W, H), 0)] * 3 + [b.filter(ImageFilter.GaussianBlur(50))])
HOOK_BAND, CTA_BAND = _bandimg(330, 560, 165), _bandimg(390, 700, 170)

_h = Image.new("L", (W, H), 0); ImageDraw.Draw(_h).rounded_rectangle([-80, 160, 440, 345], radius=60, fill=175)
HUD_BAND = Image.merge("RGBA", [Image.new("L", (W, H), 0)] * 3 + [_h.filter(ImageFilter.GaussianBlur(38))])

def background(sid, T): return None
def post(img, sid, T):
    img.paste(TOP_SHADE, (0, 0), TOP_SHADE); img.paste(HUD_BAND, (0, 0), HUD_BAND)
    if sid == "hook" and T < 3.6: img.paste(HOOK_BAND, (0, 0), HOOK_BAND)
    t3 = sentence_t(overlays.meta[-1], 1) + overlays.meta[-1]["start"]
    if sid == "end" and T > t3: img.paste(CTA_BAND, (0, 0), CTA_BAND)

def overlay(sid, lt, sc, d, a, img):
    st = lambda i: sentence_t(sc, i)
    if sid == "hook":
        img._hud = ("Floor", "6½", "which isn't a floor")
        if lt > 2.95: img._hud2 = ("Time stuck", f"0:{41 + int((lt - 1) * 2):02d}", "Christmas Eve")
    elif sid == "fall":
        t2 = st(1)
        if lt < .38: img._hud = ("Floor", "6", "going up")
        elif lt < 1.35: img._hud = ("Floor", "6½", "not going up"); _burst(d, 520, 640, lt, .4, "CLUNK")
        elif lt < t2: img._hud = ("Your brain", "Falling", "it is not falling")
        elif lt < 4.9: img._hud = ("Steel cables", str(max(1, min(5, int(clamp((lt - t2 - .55) / 1.1) * 5.01)))), "often four to eight"); img._hud2 = ("Rail brakes", "Ready", "backup for the backup")
        else: img._hud = ("Cables needed", "1", "for a full car")
    elif sid == "air":
        if lt < 1.12: img._hud = ("Holding breath", f"{lt * 9:.0f} s", "for no reason")
        elif lt < 2.3: img._hud = ("Air", "Unlimited", "see the vents?")
        else: img._hud = ("Step 1", "Breathe", "slowly")
    elif sid == "escape":
        t2 = st(1)
        if lt < 1.28: img._hud = ("Step 2", "Hands off", "the doors"); _burst(d, 300, 690, lt, .85, "NOPE")
        elif lt < t2: img._hud = ("Step 3", "Stay inside", "the hatch is for rescuers"); _burst(d, 300, 640, lt, 1.95, "ALSO NOPE")
        elif lt < 3.95: img._hud = ("Elevator", "Moving", "with no warning"); _burst(d, 260, 690, lt, t2 + .05, "LURCH")
        else: img._hud = ("Safest place", "In here", "on the floor is fine")
    elif sid == "help":
        t2 = st(1)
        if lt < 1.0: img._hud = ("Step 4", "Alarm", "press it (hold if needed)"); _burst(d, 620, 520, lt, .44, "BRRRING")
        elif lt < t2 - .05:
            img._hud = ("Step 5", "Talk", "intercom or call for help")
            if lt > 1.35: _bubble(d, 700, 560, "Stay put. We're coming!", 44, int(255 * clamp((lt - 1.35) / .15)))
        else: img._hud = ("Step 6", "Wait", f"0:{min(59, int(max(0, lt - t2) * 18)):02d} and counting")
    elif sid == "end":
        t3 = st(1)
        if lt < .85: img._hud = ("Floor", "7", "finally")
        elif lt < 1.5: img._hud = ("Rescuer", "Hungry", "it's Christmas Eve")
        else: img._hud = ("Dinner guests", "3", "one is on the clock")
        if lt > t3: img._cta = clamp((lt - t3) / .3)
