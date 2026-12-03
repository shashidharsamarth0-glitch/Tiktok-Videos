"""3D episode data for 'What if you had a cheetah's speed for 10 seconds?' (pairs with three3d/ep_cheetah.js).
Provides HOOK_TEXT, CTA_TEXT, background(), post() and overlay() for render3d.py."""
import math
import numpy as np
from PIL import Image
import stick, fx
from fx import W, H
from overlays import clamp, ease, lerp, sentence_t

HOOK_TEXT = "What if you had *cheetah* speed for 10 seconds?"
CTA_TEXT = "Shark or *eagle* powers next?"

SKY = Image.fromarray(np.clip(fx.gradient((96, 160, 226), (246, 226, 196)), 0, 255).astype(np.uint8))
_g = np.zeros((H, W), np.float32); _y = np.arange(H)[:, None]
_g[:] = np.clip(1 - _y / 820, 0, 1) ** 1.6 * 140
TOP_SHADE = Image.merge("RGBA", [Image.new("L", (W, H), 12)] * 3 + [Image.fromarray(_g.astype(np.uint8))])
_rng = np.random.default_rng(3)
LINES = [(_rng.random() * W, 250 + _rng.random() * 1300, 120 + _rng.random() * 260, _rng.random()) for _ in range(26)]

def background(sid, T):
    return SKY.copy()

def post(img, sid, T):
    img.paste(TOP_SHADE, (0, 0), TOP_SHADE)

def _speedlines(d, T, al):
    for x0, y, ln, p in LINES:
        x = W + 200 - ((T * 2600 + p * 3000) % (W + 600))
        d.line([(x, y), (x + ln, y)], fill=(255, 255, 255, int(al * (0.35 + 0.4 * p))), width=4 if p > 0.5 else 2)

def _star(d, x, y, r, al, col=(255, 236, 150)):
    pts = []
    for k in range(8):
        a = k * math.pi / 4; rr = r if k % 2 == 0 else r * 0.35
        pts.append((x + rr * math.cos(a), y + rr * math.sin(a)))
    d.polygon(pts, fill=col + (al,))

def _bubble(d, x, y, text, size, al, tail=True):
    f = stick.F(stick.SANS_B, size); tw = d.textlength(text, font=f)
    x = min(max(x, tw / 2 + 40), W - tw / 2 - 40)
    d.rounded_rectangle([x - tw / 2 - 16, y - size * 0.8, x + tw / 2 + 16, y + size * 0.8], radius=int(size * 0.7), fill=(255, 255, 255, al), outline=(20, 20, 30, al), width=3)
    if tail: d.polygon([(x - 8, y + size * 0.8 - 1), (x + 8, y + size * 0.8 - 1), (x - 4, y + size * 1.4)], fill=(255, 255, 255, al))
    d.text((x, y), text, font=f, fill=(20, 20, 30, al), anchor="mm")

def overlay(sid, lt, sc, d, a, img):
    if sid == "hook":
        img._hud = ("Your speed", "61 mph", "the bus: 30 mph")
        _speedlines(d, lt, 200)
    elif sid == "power":
        tGo = 2.6
        if lt < tGo:
            img._hud = ("Cheetah mode", "ON" if lt > 0.3 else "OFF", "10 seconds only")
            if 0.2 < lt < 1.8:
                hx, hy = a["head"]; al = int(255 * clamp((1.8 - lt) / 0.4))
                for j in range(7):
                    ang = j * 0.9 + lt * 3; r = 110 + 50 * math.sin(lt * 5 + j)
                    _star(d, hx + r * math.cos(ang), hy + 90 + r * math.sin(ang) * 0.8, 26 + 8 * math.sin(lt * 9 + j), al)
            if lt < 1.4:
                hx, hy = a["head"]; _bubble(d, hx + 150, hy - 40, "my bus!", 36, int(255 * clamp(lt / 0.2) * clamp((1.4 - lt) / 0.2)))
        else:
            k = clamp((lt - tGo) / 1.6)
            img._hud = ("Your speed", f"{60 * k:.0f} mph", "0 to 60 faster than most cars")
            _speedlines(d, lt, int(220 * k))
    elif sid == "wind":
        t2 = sentence_t(sc, 1)
        img._hud = ("Wind in your face", "60 mph", "highway car-window strength")
        img._hud2 = ("Flip-flops", "2" if lt < t2 + 0.1 else "0", "on your feet")
        _speedlines(d, lt, 230)
    elif sid == "turn":
        t2 = sentence_t(sc, 1); tPass = t2 + 2.6
        if lt < t2:
            img._hud = ("Distance", f"{min(100, lt / t2 * 100):.0f} m", "one football field")
            _speedlines(d, lt, 220)
        else:
            img._hud = ("Tail for steering", "None", "you're not a cheetah")
            if lt > tPass: img._hud2 = ("Bus stop", "Missed", "by a lot")
            if t2 + 0.3 < lt < tPass + 0.3:
                x, y = a["stop"]; _bubble(d, x, y - 70, "BUS STOP", 34, int(255 * clamp((lt - t2 - 0.3) / 0.3)), tail=False)
    elif sid == "twist":
        t2 = sentence_t(sc, 1)
        img._hud = ("Distance", "270 m", "past the bus stop")
        img._hud2 = ("Shoes", "0", "barefoot")
        if lt < t2:
            hx, hy = a["head"]; _bubble(d, hx + 130, hy - 50, "*wheeze*", 34, int(255 * clamp(lt / 0.3) * clamp((t2 - lt) / 0.3)))
    elif sid == "end":
        img._hud = ("Flip-flops", "1 of 2", "found one")
        t_cta = 0.3
        if lt > t_cta: img._cta = clamp((lt - t_cta) / 0.4)
