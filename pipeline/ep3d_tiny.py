"""3D episode data for 'What if you shrank to the size of an ant?' (pairs with three3d/ep_tiny.js).
Provides HOOK_TEXT, CTA_TEXT, background(), post() and overlay() for render3d.py."""
import math
import numpy as np
from PIL import Image, ImageDraw
import stick
from fx import W, H
from overlays import clamp, ease, lerp, sentence_t, hud_time

HOOK_TEXT = "What if you shrank to the size of an *ant*?"
CTA_TEXT = "Giant or even *tinier* next?"

# soft dark gradient at the top so the white HUD / hook / CTA stay readable over the bright kitchen
_g = np.zeros((H, W), np.float32); _y = np.arange(H)[:, None]
_g[:] = np.clip(1 - _y / 820, 0, 1) ** 1.6 * 150
TOP_SHADE = Image.merge("RGBA", [Image.new("L", (W, H), 12)] * 3 + [Image.fromarray(_g.astype(np.uint8))])

def background(sid, T):
    return None   # every scene is an opaque interior (kitchen / vacuum bag)

def post(img, sid, T):
    img.paste(TOP_SHADE, (0, 0), TOP_SHADE)

def _star(d, x, y, r, al, col=(255, 236, 150)):
    pts = []
    for k in range(8):
        a = k * math.pi / 4; rr = r if k % 2 == 0 else r * 0.35
        pts.append((x + rr * math.cos(a), y + rr * math.sin(a)))
    d.polygon(pts, fill=col + (al,))

def _bubble(d, x, y, text, size, al, tail=True):
    f = stick.F(stick.SANS_B, size); tw = d.textlength(text, font=f)
    d.rounded_rectangle([x - tw / 2 - 14, y - size * 0.8, x + tw / 2 + 14, y + size * 0.8], radius=int(size * 0.7), fill=(255, 255, 255, al), outline=(20, 20, 30, al), width=3)
    if tail: d.polygon([(x - 8, y + size * 0.8 - 1), (x + 8, y + size * 0.8 - 1), (x - 4, y + size * 1.4)], fill=(255, 255, 255, al))
    d.text((x, y), text, font=f, fill=(20, 20, 30, al), anchor="mm")

def overlay(sid, lt, sc, d, a, img):
    dur = sc["end"] - sc["start"]
    if sid == "hook":
        img._hud = ("Your height", "0.5 cm", "this morning: 175 cm")
    elif sid == "shrink":
        t2 = sentence_t(sc, 1)
        k = ease((lt - 0.4) / 1.4)
        h = 175 * (1 - k) + 0.5 * k
        if lt < t2:
            img._hud = ("Your height", f"{h:.0f} cm" if h >= 10 else f"{h:.1f} cm", "shrinking…" if k < 1 else "about one ant")
            if 0.3 < lt < 2.2:  # shrink sparkles around the hero's head
                hx, hy = a["head"]; al = int(255 * clamp((2.2 - lt) / 0.5))
                for j in range(6):
                    ang = j * 1.05 + lt * 2.5; r = 90 + 60 * math.sin(lt * 4 + j)
                    _star(d, hx + r * math.cos(ang), hy + 40 + r * math.sin(ang) * 0.7, 22 + 8 * math.sin(lt * 9 + j), al)
        else:
            img._hud = ("Strength vs. body weight", "×350", "rough scaling-law estimate")
            if lt > t2 + 0.8:
                hx, hy = a["head"]; al = int(255 * clamp((lt - t2 - 0.8) / 0.3))
                _bubble(d, min(hx + 220, 860), hy - 170, "one sugar cube", 40, al, tail=False)
    elif sid == "fall":
        tFall, tLand = 2.2, 6.3
        if lt < tFall:
            img._hud = ("Height above floor", "75 cm", "table: just bumped" if lt > 0.9 else "table: stable")
        elif lt < tLand:
            k = clamp((lt - tFall) / (tLand - tFall))
            img._hud = ("Height above floor", f"{75 * (1 - k):.0f} cm", "air resistance: winning")
        else:
            img._hud = ("Injuries", "0", "landed like a leaf")
    elif sid == "water":
        tHit, t2 = 0.9, sentence_t(sc, 1)
        img._hud = ("Water drop", "20×", "your body weight")
        if tHit + 0.3 < lt < t2:
            al = int(255 * clamp((lt - tHit - 0.3) / 0.3) * clamp((t2 - lt) / 0.3)); x, y = a["drop"]
            _bubble(d, min(max(x + 200, 200), 860), y - 60, "surface tension", 40, al, tail=False)
        if lt > t2: img._hud = ("Body temperature", f"{lerp(37.0, 35.6, clamp((lt - t2) / 2.5)):.1f}°C", "soaked")
    elif sid == "crumb":
        t2 = sentence_t(sc, 1)
        meals = int(1 + lt * 1.4) if lt < t2 else int(1 + t2 * 1.4)
        img._hud = ("Snacks needed today", f"{meals}" if lt < t2 else "∞", "small = cold = hungry")
        if lt > t2 + 0.3:
            al = int(255 * clamp((lt - t2 - 0.3) / 0.3)); x, y = a["crumb"]
            _bubble(d, min(max(x, 220), 820), y - 40, "1 crumb = 1 sofa", 40, al)
    elif sid == "ant":
        t2 = sentence_t(sc, 1)
        img._hud = ("Ants", "1" if lt > 0.4 else "0", "interested in: the crumb")
        if lt > t2 + 0.2:
            img._hud2 = ("Your voice", "0%", "heard by buddy")
            up = a.get("up", 0)
            if up < 0.3:
                hx, hy = a["head"]; al = int(255 * clamp((lt - t2 - 0.2) / 0.2) * clamp((0.3 - up) / 0.3))
                _bubble(d, hx + 60, hy - 90, "help!", 26, al)
            else:
                al = int(255 * clamp((up - 0.3) / 0.3))
                hx, hy = 540, 700; _bubble(d, 760, 640, "…?", 44, al)
    elif sid == "vacuum":
        t2 = sentence_t(sc, 1)
        if lt < t2:
            img._hud = ("Vacuum distance", f"{max(0, 30 - lt * 13):.0f} cm", "suction: yes")
        else:
            img._hud = ("Survived", "3 / 4", "fall ✓  drop ✓  ant ✓")
    elif sid == "end":
        img._hud = ("Location", "Bag", "vacuum, kitchen")
        t_cta = sentence_t(sc, 1) - 0.2
        if lt > t_cta: img._cta = clamp((lt - t_cta) / 0.4)
