"""3D episode data for 'What if you licked a frozen lamppost?' (pairs with three3d/ep_pole.js).
Sunny winter-afternoon sky + light 2D snowfall behind/over the 3D street; HUD values and 2D props (speech bubbles,
heat-flow dots from the tongue into the metal)."""
import math
import numpy as np
from PIL import Image
import stick, fx
from fx import W, H
from overlays import clamp, ease, lerp, sentence_t
from ep3d_micro import TOP_SHADE, _bubble

HOOK_TEXT = "What if you licked a frozen *lamppost*?"
CTA_TEXT = "Frozen lake or snow on *Mars*?"

_SKY = fx.gradient((92, 132, 206), (252, 206, 170))
_y = np.arange(H)[:, None, None] / H
_SKY = _SKY + np.exp(-((np.arange(W)[None, :, None] - 860) ** 2 + (np.arange(H)[:, None, None] - 980) ** 2) / (2 * 260 ** 2)) * np.array([60, 40, 10])
SKY = Image.fromarray(np.clip(_SKY, 0, 255).astype(np.uint8))
_r = np.random.default_rng(3); FL = [(_r.uniform(0, W), _r.uniform(0, H), _r.uniform(2, 6), _r.uniform(0, 6.3)) for _ in range(140)]

def background(sid, T):
    return SKY.copy()

def post(img, sid, T):
    img.paste(TOP_SHADE, (0, 0), TOP_SHADE)
    from PIL import ImageDraw
    d = ImageDraw.Draw(img, "RGBA")
    for x, y, r, p in FL:
        yy = (y + T * (40 + r * 18)) % H; xx = (x + 25 * math.sin(T * 0.8 + p)) % W
        d.ellipse([xx - r, yy - r, xx + r, yy + r], fill=(255, 255, 255, int(70 + r * 25)))

def _heat(d, a, lt, al):
    """Red/orange dots flowing from the tongue tip into the pole (heat leaving the tongue)."""
    tx, ty = a["tip"]
    for j in range(10):
        k = (lt * 0.9 + j / 10) % 1
        x = tx + 70 - 80 * k; y = ty + (j % 3 - 1) * 14 + (k ** 2) * 160 * (1 if j % 2 else -1)
        r = 15 * (1 - k * 0.5); c = (int(255), int(150 - 80 * k), int(60 + 160 * k))
        d.ellipse([x - r, y - r, x + r, y + r], fill=c + (int(al * (1 - k)),))

def overlay(sid, lt, sc, d, a, img):
    if sid == "hook":
        img._hud = ("Outside", "-20°C", "-4°F · tongue: attached")
    elif sid == "dare":
        t2 = sentence_t(sc, 1)
        img._hud = ("Outside", "-20°C", "-4°F")
        if 1.6 < lt < t2:
            al = int(255 * clamp((lt - 1.6) / 0.15) * clamp((t2 - lt) / 0.2))
            _bubble(d, 300, 640, "bet you won't.", 40, al)
        if lt > t2: img._hud2 = ("Dares accepted", "1", "regrets: loading")
    elif sid == "freeze":
        temp = max(0.0, 35 - lt * 14)
        img._hud = ("Tongue surface", f"{temp:.0f}°C" if temp > 0 else "0°C", "cooling…" if temp > 0 else "spit: frozen")
        if lt < 3.0: _heat(d, a, lt, 230)
    elif sid == "stuck":
        img._hud = ("Pulling", "Bad idea", "skin stays on the pole")
        img._hud2 = ("Tongue", "Stuck", "")
    elif sid == "fix":
        tFree = sc["end"] - sc["start"] - 1.0
        if lt < tFree: img._hud = ("Cocoa temp", "Lukewarm", "warm, not hot")
        else: img._hud = ("Tongue", "Free", "back in the mouth")
    elif sid == "end":
        t2 = sentence_t(sc, 1)
        img._hud = ("Tongues stuck", "1" if lt < 1.0 else "2", "lessons learned: 0")
        if 1.3 < lt < t2:
            hx, hy = a["bud"]; al = int(255 * clamp((lt - 1.3) / 0.15) * clamp((t2 - lt) / 0.2))
            _bubble(d, hx, hy - 50, "for science.", 34, al)
        t_cta = t2 - 0.2
        if lt > t_cta: img._cta = clamp((lt - t_cta) / 0.4)
