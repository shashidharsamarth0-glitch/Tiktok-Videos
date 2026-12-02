"""3D episode data for 'What if you wore a parka in Death Valley?' (pairs with three3d/ep_heat.js).
Viewer request from @Saltwatercowboy. Provides HOOK_TEXT, CTA_TEXT, background(), post() and overlay()."""
import math
import numpy as np
from PIL import Image, ImageDraw
import stick, fx
from fx import W, H
from overlays import clamp, ease, lerp, sentence_t, hud_time

HOOK_TEXT = "What if you wore a *parka* in Death Valley?"
CTA_TEXT = "Volcano or the *Sun* next?"

# ---------------------------------------------------------------- hot hazy sky with a blazing sun
_SKY = fx.gradient((92, 150, 214), (250, 222, 176))
_yy, _xx = np.mgrid[0:H, 0:W].astype(np.float32)
_r = np.sqrt((_xx - 820) ** 2 + (_yy - 420) ** 2)
_SKY += (np.clip(1 - _r / 520, 0, 1) ** 2.2 * 150)[..., None] * np.array([1.0, 0.92, 0.7], np.float32)
_SKY[_r < 95] = (255, 252, 236)
SKY = Image.fromarray(np.clip(_SKY, 0, 255).astype(np.uint8))
del _yy, _xx, _r

# soft dark gradient at the top so the white HUD / hook / CTA stay readable over the bright desert
_g = np.zeros((H, W), np.float32); _y = np.arange(H)[:, None]
_g[:] = np.clip(1 - _y / 820, 0, 1) ** 1.6 * 150
TOP_SHADE = Image.merge("RGBA", [Image.new("L", (W, H), 12)] * 3 + [Image.fromarray(_g.astype(np.uint8))])

def background(sid, T):
    return SKY.copy()

def post(img, sid, T):
    # heat shimmer: wobble horizontal strips (the whole frame is baking)
    a = np.asarray(img).copy()
    for y0 in range(700, 1900, 6):
        sh = int(round(3.2 * math.sin(y0 * 0.045 + T * 9.0)))
        if sh: a[y0:y0 + 6] = np.roll(a[y0:y0 + 6], sh, axis=1)
    img.paste(Image.fromarray(a))
    img.paste(TOP_SHADE, (0, 0), TOP_SHADE)

def _bubble(d, x, y, text, size, al, tail=True, fill=(255, 255, 255), col=(20, 20, 30)):
    f = stick.F(stick.SANS_B, size); tw = d.textlength(text, font=f)
    x = min(max(x, tw / 2 + 40), W - tw / 2 - 40)
    d.rounded_rectangle([x - tw / 2 - 16, y - size * 0.8, x + tw / 2 + 16, y + size * 0.8], radius=int(size * 0.7), fill=fill + (al,), outline=(20, 20, 30, al), width=3)
    if tail: d.polygon([(x - 8, y + size * 0.8 - 1), (x + 8, y + size * 0.8 - 1), (x - 4, y + size * 1.4)], fill=fill + (al,))
    d.text((x, y), text, font=f, fill=col + (al,), anchor="mm")

def _thermo(d, tx, ty, k, al, label):
    """2D thermometer, mercury fill k (0..1)."""
    d.rounded_rectangle([tx - 26, ty - 260, tx + 26, ty + 120], radius=26, fill=(245, 245, 255, al), outline=(20, 20, 30, al), width=4)
    d.ellipse([tx - 46, ty + 90, tx + 46, ty + 182], fill=(225, 55, 55, al), outline=(20, 20, 30, al), width=4)
    top = lerp(ty + 110, ty - 240, k)
    d.rectangle([tx - 10, top, tx + 10, ty + 110], fill=(225, 55, 55, al))
    d.text((tx, ty - 290), label, font=stick.F(stick.SANS_B, 34), fill=(255, 255, 255, al), anchor="mm", stroke_width=3, stroke_fill=(0, 0, 0, al))

def _star(d, x, y, r, al, col=(255, 236, 150)):
    pts = []
    for k in range(8):
        a = k * math.pi / 4; rr = r if k % 2 == 0 else r * 0.35
        pts.append((x + rr * math.cos(a), y + rr * math.sin(a)))
    d.polygon(pts, fill=col + (al,))

def overlay(sid, lt, sc, d, a, img):
    dur = sc["end"] - sc["start"]
    if sid == "hook":
        img._hud = ("Air temperature", "134°F", "you: dressed for -40°")
    elif sid == "heat":
        t2 = sentence_t(sc, 1)
        if lt < t2:
            k = ease(lt / 1.6)
            img._hud = ("Air temperature", f"{lerp(98, 134, k):.0f}°F", "official record · 1913")
            if 0.2 < lt < t2 + 0.2:
                al = int(255 * clamp((lt - 0.2) / 0.3) * clamp((t2 + 0.2 - lt) / 0.3))
                _thermo(d, 900, 700, 0.15 + 0.8 * k, al, "57°C")
        else:
            k = ease((lt - t2) / 1.2)
            img._hud = ("Ground temperature", f"{lerp(134, 201, k):.0f}°F", "record · 1972")
            img._hud2 = ("Your feet", "hopping" if lt > t2 + 0.6 else "fine", "")
    elif sid == "sweat":
        t2 = sentence_t(sc, 1)
        img._hud = ("Sweat lost", f"{lerp(0.2, 1.1, clamp(lt / dur)):.1f} L", "evaporated: 0%" if lt > t2 else "per hour, roughly")
        if 2.9 < lt < t2:
            al = int(255 * clamp((lt - 2.9) / 0.25) * clamp((t2 - lt) / 0.25))
            img._hud2 = ("Air vs skin", "134 > 95", "°F · heat flows IN")
        if lt > t2 + 0.3:
            al = int(255 * clamp((lt - t2 - 0.3) / 0.3)); hx, hy = a["head"]
            _bubble(d, hx + 210, hy - 60, "basically a sauna", 40, al, tail=False)
    elif sid == "core":
        t2 = sentence_t(sc, 1); tD = t2 + 0.85
        if lt < tD:
            k = clamp(lt / (t2 - 0.2))
            v = lerp(99.5, 104.0, ease(k))
            img._hud = ("Core temperature", f"{v:.1f}°F", "heat stroke: 104°F+" )
            if v >= 103.9: img._hud2 = ("Status", "DANGER", "get to shade, call for help")
        else:
            u = lt - tD
            img._hud = ("Core temperature", f"{lerp(104.0, 101.8, clamp(u / 2.0)):.1f}°F", "sweat evaporating: yes")
            if u < 1.6:
                hx, hy = a["head"]; al = int(255 * clamp((1.6 - u) / 0.4))
                for j in range(7):
                    ang = j * 0.9 + u * 3; r = 120 + 50 * math.sin(u * 5 + j)
                    _star(d, hx + r * math.cos(ang), hy + 80 + r * math.sin(ang) * 0.7, 20 + 8 * math.sin(u * 9 + j), al)
    elif sid == "twist":
        t2 = sentence_t(sc, 1)
        if lt < t2:
            img._hud = ("Buddy's sunscreen", "0", "applied: never")
        else:
            u = lt - t2; img._hud = ("Buddy's sunscreen", "0", "applied: never")
            k = ease(u / 0.3); s = 0.6 + 0.4 * k; cx, cy = 290, 700; al = int(255 * k)
            d.rounded_rectangle([cx - 170 * s, cy - 90 * s, cx + 170 * s, cy + 90 * s], radius=int(18 * s), fill=(250, 245, 230, al), outline=(20, 20, 30, al), width=5)
            d.text((cx, cy - 42 * s), "DONENESS", font=stick.F(stick.SANS_B, int(36 * s)), fill=(30, 30, 40, al), anchor="mm")
            d.text((cx, cy + 22 * s), "Medium rare", font=stick.F(stick.SERIF, int(56 * s)), fill=(225, 50, 50, al), anchor="mm")
    elif sid == "end":
        img._hud = ("Parkas worn", "0", "lesson: learned")
        t_cta = sentence_t(sc, 0) + 0.1
        if lt > t_cta: img._cta = clamp((lt - t_cta) / 0.4)
