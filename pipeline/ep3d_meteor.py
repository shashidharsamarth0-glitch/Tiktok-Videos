"""3D episode data for 'What if a meteor exploded over your town?' (pairs with three3d/ep_meteor.js).
Dawn sky (space gradient + stars for the rock scene); HUD = suns in the sky / rock size + speed / altitude + energy /
sound + people at windows / blast countdown / windows + footage. 2D extras: 'for scale' tag, 'the actual Sun',
white flash, yell bubble, phone-camera UI for the selfie twist. Facts: see script_meteor.py."""
import math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import fx, overlays, stick
from fx import W, H
from overlays import clamp, ease, lerp, sentence_t, hud_time, meta
from ep3d_cheetah import TOP_SHADE, _bubble, _star

HOOK_TEXT = "What if a *meteor* exploded over your town?"
CTA_TEXT = "Megalodon or a *volcano*?"
ST = {m["id"]: m["start"] for m in meta}
TB = ST["boom"] + 1.15          # the burst (matches ep_meteor.js boom tb)
TBOOM = ST["end"] + 0.5         # the blast hits (ep_meteor.js end tB)

SKY = Image.fromarray(np.clip(fx.gradient((92, 132, 196), (250, 214, 178)), 0, 255).astype(np.uint8))
_m = Image.new("RGBA", (W, H), (255, 240, 230, 0)); _d = ImageDraw.Draw(_m); _r = np.random.default_rng(4)
for _ in range(7):
    x, y, w = _r.random() * W, 200 + _r.random() * 600, 140 + _r.random() * 200
    for k in range(5): q = w * (.25 + .18 * _r.random()); cx = x + (k - 2) * w * .32; _d.ellipse([cx - q, y - q * .35, cx + q, y + q * .3], fill=(255, 236, 224, 110))
_m = _m.filter(ImageFilter.GaussianBlur(12)); SKY.paste(_m, (0, 0), _m)
SPACE = fx.gradient((4, 5, 16), (12, 22, 52)); _y = np.arange(H)[:, None, None]
SPACE += np.clip((_y - 1250) / 670, 0, 1) ** 2 * np.array([60, 130, 230], np.float32)
SPACE = Image.fromarray(np.clip(SPACE, 0, 255).astype(np.uint8)); STARS = fx.Stars(700, seed=9)

def background(sid, T):
    if sid == "rock":
        img = SPACE.copy(); STARS.draw(img, T, 1.0, 1.0, drift=(T * 900, -T * 400)); return img
    img = SKY.copy()
    if sid == "boom" and T - ST["boom"] > 2.95:     # the actual Sun, small and sad, for comparison
        d = ImageDraw.Draw(img, "RGBA"); d.ellipse([90, 760, 160, 830], fill=(255, 244, 214, 255))
        for r in (60, 90): d.ellipse([125 - r, 795 - r, 125 + r, 795 + r], fill=(255, 236, 200, 26))
    return img

def post(img, sid, T):
    img.paste(TOP_SHADE, (0, 0), TOP_SHADE)
    for t0, peak, dec in ((TB, 235, 2.2), (TBOOM, 150, 3.5)):
        b = T - t0
        if b > 0 and (sid in ("boom", "end")):
            a = int(peak * math.exp(-b * dec) * clamp(b / 0.05))
            if a > 2: img.paste(Image.new("RGB", (W, H), (255, 250, 238)), (0, 0), Image.new("L", (W, H), a))

def _phone_ui(d, k):
    al = int(255 * k); x0, y0, x1, y1 = 70, 380, W - 70, 1560
    for i, w in enumerate((26, 6)):
        d.rounded_rectangle([x0 - w + 10, y0 - w + 10, x1 + w - 10, y1 + w - 10], radius=70, outline=(16, 16, 20, al) if i == 0 else (70, 70, 80, al), width=w)
    d.ellipse([x0 + 50, y0 + 50, x0 + 80, y0 + 80], fill=(240, 50, 50, al))
    d.text((x0 + 100, y0 + 65), "REC  01:31", font=stick.F(stick.SANS_B, 38), fill=(255, 255, 255, al), anchor="lm")
    f = stick.F(stick.SANS_B, 34); y = y1 - 150
    for txt, x, hi in (("VIDEO", W / 2 - 190, False), ("SELFIE", W / 2, True), ("PHOTO", W / 2 + 190, False)):
        if hi: d.rounded_rectangle([x - 95, y - 32, x + 95, y + 32], radius=32, fill=(255, 214, 40, al))
        d.text((x, y), txt, font=f, fill=(20, 20, 24, al) if hi else (255, 255, 255, int(al * .8)), anchor="mm")
    d.ellipse([x1 - 130, y0 + 40, x1 - 50, y0 + 120], outline=(255, 255, 255, al), width=5)   # flip-camera button
    d.arc([x1 - 112, y0 + 58, x1 - 68, y0 + 102], 200, 340, fill=(255, 255, 255, al), width=5); d.arc([x1 - 112, y0 + 58, x1 - 68, y0 + 102], 20, 160, fill=(255, 255, 255, al), width=5)

def overlay(sid, lt, sc, d, a, img):
    st = lambda i: sentence_t(sc, i); hx, hy = a["head"]
    if sid == "hook":
        img._hud = ("Suns in the sky", "2" if lt > 0.25 else "1", "one too many")
    elif sid == "rock":
        if lt < 2.4:
            img._hud = ("Rock size", "~20 m", "about 6 stories")
            k = clamp((lt - .3) / .2) * clamp((2.4 - lt) / .2)
            if k > 0: x, y = a["scaleTop"]; _bubble(d, x, y - 70, "for scale", 44, int(255 * k))
        else:
            img._hud = ("Speed", f"{int(42000 * ease((lt - 2.4) / 1.6)):,} mph", "~19 km every second")
    elif sid == "boom":
        b = lt - 1.15
        if b < 0: img._hud = ("Altitude", f"{int(lerp(30, 18, ease(lt / 1.15)))} mi", "falling fast")
        else:
            img._hud = ("Bursts at", "18 mi", "~30 km up, never lands")
            if b > .6: img._hud2 = ("Energy", f"~{int(500 * ease((b - .6) / .9))} kt", "of TNT, estimated")
        if lt > 2.95:
            k = clamp((lt - 3.1) / .25); _bubble(d, 200, 690, "the actual Sun", 38, int(255 * k))
    elif sid == "trap":
        if lt < st(0) + 1.45: img._hud = ("Sound so far", "0 dB", "total silence")
        else: n = min(11, int((lt - 1.45) * 1.15 / .15) + 1) if lt > 1.75 else 0; img._hud = ("People at windows", str(n), "all filming")
    elif sid == "rule":
        dur = sc["end"] - sc["start"]; rem = max(3, 88 - 85 * ease(lt / dur) ** .8)
        img._hud = ("Blast arrives in", hud_time(rem), "sound: only ~770 mph")
        t2 = st(1)
        if lt > t2 - .1:
            k = clamp((lt - t2 + .1) / .15); _bubble(d, 560, 430, "GET AWAY FROM THE GLASS!", 44, int(255 * k))
    elif sid == "end":
        t2, t3, t4 = st(1), st(2), st(3)
        if lt < t2: img._hud = ("Blast arrives in", "0:00", "duck!" if lt < .5 else "BOOM")
        elif lt < t3: img._hud = ("Buildings damaged", f"{int(7200 * ease((lt - t2) / 1.2)):,}", "Russia, 2013 (real)")
        elif lt < t4:
            img._hud = ("Meteor footage", "0 s", "his face: 91 s")
            _phone_ui(d, clamp((lt - t3 + .05) / .15) * clamp((t4 - .05 - lt) / .12))
        else: img._hud = ("Windows left", "0", "phone: fine")
        if lt > t4 + .02: img._cta = clamp((lt - t4 - .02) / .4)
