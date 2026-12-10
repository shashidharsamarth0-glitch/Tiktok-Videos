"""3D episode data for 'What if you stepped into space without a spacesuit?' (pairs with three3d/ep_space.js).
Deep-space gradient + stars + sun glare behind the station; HUD = altitude / airlock pressure / lungs / spit boiling point /
seconds of consciousness / cocoa state (ESA via Live Science + Scientific American, see script_space.py)."""
import numpy as np
from PIL import Image
import fx
from fx import W, H
from overlays import clamp, ease, lerp, sentence_t
from ep3d_micro import TOP_SHADE

HOOK_TEXT = "What if you went to space *without* a suit?"
CTA_TEXT = "Mars or the *Moon*?"

_S = fx.gradient((2, 3, 10), (12, 18, 40))
_yy, _xx = np.mgrid[0:H, 0:W]
_S += (np.exp(-((_xx - 900) ** 2 + (_yy - 260) ** 2) / (2 * 120.0 ** 2)) * 160)[..., None] * np.array([1.0, 0.95, 0.85])
_S += (np.exp(-((_xx - 900) ** 2 + (_yy - 260) ** 2) / (2 * 420.0 ** 2)) * 30)[..., None] * np.array([0.6, 0.7, 1.0])
SKY = Image.fromarray(np.clip(_S, 0, 255).astype(np.uint8))
del _yy, _xx
STARS = fx.Stars(n=700, seed=21, ymax=1.0)

# Earth: a huge lit planet (fx.Planet) whose limb crosses the lower part of the frame, + a soft blue atmosphere glow.
ER = 1700
_pl = fx.Planet("earth", ER).render(rot=1.9, tilt=0.25, light=(0.45, 0.55, 0.7), ambient=0.05)
_crop = _pl.crop((ER - 900, 0, ER + 900, 1100))           # only the top cap is ever on screen
_yy, _xx = np.mgrid[0:1250, 0:1800].astype(np.float32)
_d = np.sqrt((_xx - 900) ** 2 + (_yy - 150 - ER) ** 2) - ER
_g = np.clip(np.exp(-np.clip(_d, 0, None) / 38.0) * (_d > -4), 0, 1) * 200
GLOW = Image.merge("RGBA", [Image.new("L", (1800, 1250), c) for c in (120, 180, 255)] + [Image.fromarray(_g.astype(np.uint8))])
EARTH = Image.new("RGBA", (1800, 1250), (0, 0, 0, 0)); EARTH.alpha_composite(GLOW); EARTH.alpha_composite(_crop, (0, 150))
del _yy, _xx, _d, _g, _pl
LIMB = {"hook": 1180, "mug": 1260, "air": 1350, "boil": 1240, "clock": 980, "end": 1200}   # screen y of the limb top per scene

def background(sid, T):
    img = SKY.copy(); STARS.draw(img, T, bright=1.0)
    y = LIMB.get(sid, 1200) - 150 + int(6 * np.sin(T * 0.3))
    img.paste(EARTH, (540 - 900 + int(20 * np.sin(T * 0.2)), y), EARTH); return img

def post(img, sid, T):
    img.paste(TOP_SHADE, (0, 0), TOP_SHADE)

def overlay(sid, lt, sc, d, a, img):
    if sid == "hook":
        img._hud = ("Altitude", "400 km", "above Earth")
        if lt > sentence_t(sc, 1) + 1.4: img._hud2 = ("Spacesuit", "None", "flip-flops: 2")
    elif sid == "mug":
        t2 = sentence_t(sc, 1)
        if lt < t2:
            p = 14.7 * (1 - ease(lt / (t2 - 0.3)))
            img._hud = ("Airlock pressure", f"{p:.1f} psi", "Earth: 14.7")
        else:
            img._hud = ("Spacesuit", "0", "of 1 recommended")
    elif sid == "air":
        t2 = sentence_t(sc, 1)
        if lt < t2: img._hud = ("Lungs", "Empty", "breathe out = good")
        else: img._hud = ("Holding breath", "Bad idea", "the air inside expands")
    elif sid == "boil":
        t2 = sentence_t(sc, 1)
        if lt < t2: img._hud = ("Spit temperature", "37 °C", "enough to boil in a vacuum")
        else:
            img._hud = ("Swelling", f"+{int(20 * ease((lt - t2) / 0.9))}%", "your skin holds it in")
            if lt > t2 + 0.9: img._hud2 = ("Explosions", "0", "sorry, movies")
    elif sid == "clock":
        t2 = sentence_t(sc, 1)
        if lt < t2: img._hud = ("Body temp", "36.9 °C", "no air = slow to freeze")
        else:
            left = max(1, 15 - (lt - t2) * 4.2)
            img._hud = ("Conscious for", f"{int(left)} s", "≈ 10–15 s total")
    elif sid == "end":
        t2, t3 = sentence_t(sc, 1), sentence_t(sc, 2)
        if lt < t2: img._hud = ("Back inside", "Alive", "puffy, but probably okay")
        else: img._hud = ("Cocoa", "Freeze-dried", "boiled and froze at once")
        t_cta = t3 - 0.2
        if lt > t_cta: img._cta = clamp((lt - t_cta) / 0.4)
