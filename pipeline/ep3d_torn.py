"""3D episode data for 'What if you got caught outside in a tornado?' (pairs with three3d/ep_torn.js). Viewer request.
Green-grey storm sky over the plains, sunny blue sky on the porch two states away. HUD = wind speed / warning time /
shelter / selfie distance (NWS + debris-record facts, see script_torn.py)."""
import numpy as np
from PIL import Image
import fx
from fx import W, H
from overlays import clamp, ease, lerp, sentence_t
from ep3d_micro import TOP_SHADE, _bubble

HOOK_TEXT = "What if you got caught in a *tornado*?"
CTA_TEXT = "Volcano or *tsunami*?"

_S = fx.gradient((34, 40, 38), (132, 146, 128))
_n = fx.fbm2(W, H, 220, 4, 7) if hasattr(fx, "fbm2") else np.zeros((H, W))
_n = np.asarray(_n, np.float32)
if _n.shape != (H, W): _n = np.zeros((H, W), np.float32)
_S -= (_n[..., None] * 38) * np.linspace(1.0, 0.2, H)[:, None, None]
STORM = Image.fromarray(np.clip(_S, 0, 255).astype(np.uint8))
_B = fx.gradient((60, 128, 214), (206, 228, 248))
_B += np.exp(-((np.arange(W)[None, :, None] - 820) ** 2 + (np.arange(H)[:, None, None] - 380) ** 2) / (2 * 150 ** 2)) * np.array([70, 60, 30])
SUNNY = Image.fromarray(np.clip(_B, 0, 255).astype(np.uint8))

def background(sid, T):
    return (SUNNY if sid == "end" else STORM).copy()

def post(img, sid, T):
    img.paste(TOP_SHADE, (0, 0), TOP_SHADE)

def _ef(v):
    for lim, n in ((65, "breezy"), (86, "EF0"), (111, "EF1"), (136, "EF2"), (166, "EF3"), (201, "EF4")):
        if v < lim: return n
    return "EF5"

def overlay(sid, lt, sc, d, a, img):
    if sid == "hook":
        img._hud = ("Wind speed", "200+ mph", "EF5 territory")
        if lt > sentence_t(sc, 1) + 2.2: img._hud2 = ("Selfie", "Airborne", "")
    elif sid == "warn":
        t2 = sentence_t(sc, 1)
        if lt < t2: img._hud = ("Tornado selfie", "Nice", "the sirens disagree")
        else:
            rem = max(0, 600 - (lt - t2) * 37)
            img._hud = ("Warning time", f"{int(rem // 60)}:{int(rem % 60):02d}", "typical: about 10 min")
    elif sid == "wind":
        t2 = sentence_t(sc, 1)
        v = 210 * ease(lt / 2.6) if lt < t2 else 210
        img._hud = ("Wind speed", f"{int(v)}+ mph" if v >= 200 else f"{int(v)} mph", _ef(v))
        if lt > t2 + 0.6: img._hud2 = ("Flip-flops", "1", "of 2")
    elif sid == "ditch":
        t2 = sentence_t(sc, 1)
        img._hud = ("Shelter", "Ditch", "lie flat, cover your head")
        if lt > t2: img._hud2 = ("Real danger", "Debris", "not the wind")
    elif sid == "photo":
        t2 = sentence_t(sc, 1)
        if lt < t2: img._hud = ("Selfie altitude", f"{int(40 + 9000 * ease(lt / t2) ** 2):,} ft", "and climbing")
        else: img._hud = ("Selfie distance", f"{int(219 * ease((lt - t2) / 2.2))} mi", "record: a photo, 219 mi (2011)")
    elif sid == "end":
        t2, t3 = sentence_t(sc, 1), sentence_t(sc, 2)
        img._hud = ("Selfie traveled", "2 states", "it happens. really.")
        if lt > t2: img._hud2 = ("Selfie rating", "10/10", "per buddy")
        t_cta = t3 - 0.2
        if lt > t_cta: img._cta = clamp((lt - t_cta) / 0.4)
