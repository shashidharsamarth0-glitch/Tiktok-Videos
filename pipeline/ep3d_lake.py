"""3D episode data for 'What if you fell through a frozen lake?' (pairs with three3d/ep_lake.js). Viewer request @ava.
Clear cold-blue winter sky behind the lake; HUD = the 1-10-1 rule ticking (Lifesaving Society)."""
import math
import numpy as np
from PIL import Image, ImageDraw
import fx
from fx import W, H
from overlays import clamp, ease, lerp, sentence_t
from ep3d_micro import TOP_SHADE, _bubble

HOOK_TEXT = "What if you fell through a frozen *lake*?"
CTA_TEXT = "Avalanche or *quicksand*?"

_S = fx.gradient((70, 128, 214), (226, 238, 250))
_S += np.exp(-((np.arange(W)[None, :, None] - 820) ** 2 + (np.arange(H)[:, None, None] - 520) ** 2) / (2 * 170 ** 2)) * np.array([70, 60, 40])
SKY = Image.fromarray(np.clip(_S, 0, 255).astype(np.uint8))

def background(sid, T):
    return SKY.copy()

def post(img, sid, T):
    img.paste(TOP_SHADE, (0, 0), TOP_SHADE)

def _mmss(sec):
    sec = max(0, int(sec)); return f"{sec // 60}:{sec % 60:02d}"

def overlay(sid, lt, sc, d, a, img):
    if sid == "hook":
        img._hud = ("Water", "0°C", "32°F · you: in it")
    elif sid == "ice":
        img._hud = ("Ice thickness", "2 in", "safe to walk: 4 in+")
        if lt > 3.1: img._hud2 = ("Ice", "Nope", "")
    elif sid == "shock":
        img._hud = ("Breathing", "Gasp!" if lt < 1.4 else _mmss(60 - (lt - 1.4) * 4), "cold shock" if lt < 1.4 else "1 min to calm it")
    elif sid == "turn":
        img._hud = ("Useful strength", _mmss(600 - lt * 5), "about 10 min")
        if lt > 1.2: img._hud2 = ("Facing", "Shore", "the ice that held you")
    elif sid == "roll":
        img._hud = ("Standing up", "Nope", "spread your weight")
        if lt > 0.8: img._hud2 = ("Burrito mode", "On", "")
    elif sid == "end":
        t2 = sentence_t(sc, 1)
        img._hud = ("Rope", "1", "available the whole time")
        if 0.4 < lt < t2:
            hx, hy = a["head"]; al = int(255 * clamp((lt - 0.4) / 0.15) * clamp((t2 - lt) / 0.2))
            _bubble(d, 700, 560, "...seriously?", 36, al)
        t_cta = t2 - 0.2
        if lt > t_cta: img._cta = clamp((lt - t_cta) / 0.4)
