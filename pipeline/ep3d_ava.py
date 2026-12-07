"""3D episode data for 'What if you got caught in an avalanche?' (pairs with three3d/ep_ava.js). Viewer request @ava.
Clear alpine sky behind; HUD = slope angle / snow speed / buried timer (Utah Avalanche Center facts, see script_ava.py)."""
import numpy as np
from PIL import Image
import fx
from fx import W, H
from overlays import clamp, ease, lerp, sentence_t
from ep3d_micro import TOP_SHADE, _bubble

HOOK_TEXT = "What if you got caught in an *avalanche*?"
CTA_TEXT = "Quicksand or a *tornado*?"

_S = fx.gradient((52, 104, 196), (214, 230, 250))
_S += np.exp(-((np.arange(W)[None, :, None] - 860) ** 2 + (np.arange(H)[:, None, None] - 420) ** 2) / (2 * 160 ** 2)) * np.array([80, 70, 45])
SKY = Image.fromarray(np.clip(_S, 0, 255).astype(np.uint8))

def background(sid, T):
    return SKY.copy()

def post(img, sid, T):
    img.paste(TOP_SHADE, (0, 0), TOP_SHADE)

def _mmss(sec):
    sec = max(0, int(sec)); return f"{sec // 60}:{sec % 60:02d}"

def overlay(sid, lt, sc, d, a, img):
    if sid == "hook":
        img._hud = ("Av-alanche", "@ava", "requested it. obviously.")
    elif sid == "slope":
        img._hud = ("Slope angle", "34°", "classic avalanche terrain")
        if lt > 3.0: img._hud2 = ("Triggered by", "You", "9 out of 10 times")
    elif sid == "slide":
        v = 70 * clamp(lt / 4.2) ** 0.8
        img._hud = ("Snow speed", f"{int(v)} mph", "in about 5 seconds")
        if lt > 4.7: img._hud2 = ("Swim", "Hard", "stay near the top")
        elif lt > 3.3: img._hud2 = ("Tree", "Missed", "")
    elif sid == "slow":
        img._hud = ("Snow speed", f"{max(0, int(70 * np.exp(-lt * 0.8) - 2))} mph", "slowing down: act NOW")
        if lt > 2.5: img._hud2 = ("Air pocket", "Open", "in front of your face")
        elif lt > 1.1: img._hud2 = ("Hand", "Up", "so they can find you")
    elif sid == "stop":
        if lt < 3.0:
            img._hud = ("Snow speed", "0 mph", "")
            if lt > 1.1: img._hud2 = ("Debris", "Concrete", "you can't move")
        else:
            img._hud = ("Buried for", _mmss((lt - 3.0) * 90), "most survive if found < 15:00")
    elif sid == "end":
        t2 = 3.0   # "still waving"
        img._hud = ("Found in", "4:00", "beacon + probe + shovel")
        if lt > t2 - 0.15: img._hud2 = ("Waving", "Still", "")
        if t2 - 0.05 < lt < t2 + 1.0:
            hx, hy = a["head"]; al = int(255 * clamp((lt - t2 + 0.05) / 0.15) * clamp((t2 + 1.0 - lt) / 0.2))
            _bubble(d, hx + 120, hy - 70, "hi ava!", 40, al)
        t_cta = sentence_t(sc, 1) - 0.2
        if lt > t_cta: img._cta = clamp((lt - t_cta) / 0.4)
