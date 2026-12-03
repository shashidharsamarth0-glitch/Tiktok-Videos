"""3D episode data for 'What if you shrank even tinier — to the size of a bacterium?' (pairs with three3d/ep_micro.js).
Viewer request from @Layni Leon. Provides HOOK_TEXT, CTA_TEXT, background(), post() and overlay() for render3d.py."""
import math
import numpy as np
from PIL import Image, ImageDraw
import stick
from fx import W, H
from overlays import clamp, ease, lerp, sentence_t

HOOK_TEXT = "What if you shrank to the size of a *bacterium*?"
CTA_TEXT = "Atom-sized or back to *normal*?"

_g = np.zeros((H, W), np.float32); _y = np.arange(H)[:, None]
_g[:] = np.clip(1 - _y / 820, 0, 1) ** 1.6 * 150
TOP_SHADE = Image.merge("RGBA", [Image.new("L", (W, H), 12)] * 3 + [Image.fromarray(_g.astype(np.uint8))])

def background(sid, T):
    return None   # every set is an opaque interior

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
    x = min(max(x, tw / 2 + 40), W - tw / 2 - 40)
    d.rounded_rectangle([x - tw / 2 - 16, y - size * 0.8, x + tw / 2 + 16, y + size * 0.8], radius=int(size * 0.7), fill=(255, 255, 255, al), outline=(20, 20, 30, al), width=3)
    if tail: d.polygon([(x - 8, y + size * 0.8 - 1), (x + 8, y + size * 0.8 - 1), (x - 4, y + size * 1.4)], fill=(255, 255, 255, al))
    d.text((x, y), text, font=f, fill=(20, 20, 30, al), anchor="mm")

def _comment(d, x, y, al, s):
    """TikTok-style viewer comment card (the request that started this episode)."""
    w, h = int(430 * s), int(120 * s)
    d.rounded_rectangle([x - w / 2, y - h / 2, x + w / 2, y + h / 2], radius=int(26 * s), fill=(255, 255, 255, al), outline=(20, 20, 30, al), width=3)
    d.ellipse([x - w / 2 + 18 * s, y - 34 * s, x - w / 2 + 86 * s, y + 34 * s], fill=(242, 140, 176, al))
    d.text((x - w / 2 + 108 * s, y - 24 * s), "a viewer, last episode", font=stick.F(stick.SANS_B, int(24 * s)), fill=(120, 120, 130, al), anchor="lm")
    d.text((x - w / 2 + 108 * s, y + 18 * s), "Tinier!!!", font=stick.F(stick.SANS_B, int(46 * s)), fill=(20, 20, 30, al), anchor="lm")
    d.text((x + w / 2 - 34 * s, y), "♥", font=stick.F(stick.SANS_B, int(40 * s)), fill=(235, 64, 64, al), anchor="mm")

def _size(um):
    if um >= 1000: return f"{um / 1000:.2f} mm" if um < 10000 else f"{um / 10000:.1f} cm"
    return f"{um:.0f} µm"

def _mm(um, k):
    """Height in plain millimetres (no µm/nm): snaps to the clean target value once the shrink is done."""
    mm = um / 1000
    if k >= 1: mm = round(mm, 3)
    if mm >= 1: return f"{mm:.0f} mm" if mm >= 2 else f"{mm:.1f} mm"
    if mm >= 0.1: return f"{mm:.2f} mm"
    if mm >= 0.01: return f"{mm:.3f}".rstrip("0") + " mm"
    return f"{mm:.3f} mm"

def overlay(sid, lt, sc, d, a, img):
    if sid == "hook":
        img._hud = ("Your height", "0.002 mm", "about one bacterium")
        pass
    elif sid == "shrink":
        t2 = sentence_t(sc, 1)
        if lt < t2:
            img._hud = ("Your height", "5 mm", "last episode: ant size")
            if lt > 0.5:
                k = ease((lt - 0.5) / 0.3); al = int(255 * clamp((lt - 0.5) / 0.15) * clamp((t2 - lt) / 0.25))
                hx, hy = a["head"]; _comment(d, 610, 440, al, 0.85 + 0.15 * k)
        else:
            k = ease((lt - t2 - 0.3) / 1.4)
            um = math.exp(lerp(math.log(5000), math.log(250), k))
            img._hud = ("Your height", _mm(um, k), "shrinking…" if k < 1 else "dust-mite size")
            if 0.1 < lt - t2 < 1.9:
                hx, hy = a["head"]; al = int(255 * clamp((t2 + 1.9 - lt) / 0.4))
                for j in range(6):
                    ang = j * 1.05 + lt * 2.5; r = 110 + 60 * math.sin(lt * 4 + j)
                    _star(d, hx + r * math.cos(ang), hy + 60 + r * math.sin(ang) * 0.7, 24 + 8 * math.sin(lt * 9 + j), al)
            if lt > t2 + 2.2:
                img._hud2 = ("Dust bunny", "40×", "your height")
    elif sid == "micro":
        t2 = sentence_t(sc, 1); tStop = t2 + 2.67
        if lt < t2:
            k = ease((lt - 0.2) / 1.3)
            um = math.exp(lerp(math.log(250), math.log(2), k))
            img._hud = ("Your height", _mm(um, k), "shrinking…" if k < 1 else "bacterium size")
            if lt < 1.6:
                hx, hy = a["head"]; al = int(255 * clamp((1.6 - lt) / 0.4))
                for j in range(6):
                    ang = j * 1.05 + lt * 2.5; r = 120 + 50 * math.sin(lt * 4 + j)
                    _star(d, hx + r * math.cos(ang), hy + 80 + r * math.sin(ang) * 0.7, 24, al)
        elif lt < tStop:
            img._hud = ("Water feels like", "Honey", "at your size")
        else:
            img._hud = ("Coasting distance", "0 mm", "you stop instantly")
            hx, hy = a["head"]; al = int(255 * clamp((lt - tStop - 0.9) / 0.2))
            if lt > tStop + 0.9: _bubble(d, hx + 150, hy - 60, "…oh.", 40, al)
    elif sid == "jiggle":
        hits = int(1e12 * (1 + lt * lt * 40))
        img._hud = ("Molecule hits", f"{hits / 1e12:,.0f} trillion", "per second, at least")
        img._hud2 = ("Straight lines", "0", "swum so far")
    elif sid == "twist":
        tCut = 2.0; t2 = sentence_t(sc, 1)
        if lt < tCut:
            img._hud = ("Swim style", "Corkscrew", "like a bacterium")
        elif lt < t2:
            img._hud = ("Location", "Cocoa", "buddy's mug")
        else:
            img._hud = ("Location", "Cocoa", "…moving")
            img._hud2 = ("Buddy's mouth", f"{max(0, 6 - (lt - t2) * 6):.0f} cm", "and closing")
    elif sid == "end":
        img._hud = ("Location", "Your buddy", "honestly? warm")
        t_cta = sentence_t(sc, 1) - 0.2
        if 0.2 < lt < t_cta:
            x, y = a["belly"]; al = int(255 * clamp((lt - 0.2) / 0.2) * clamp((t_cta - lt) / 0.3))
            _bubble(d, x + 40, y - 20, "hello?", 30, al)
        if lt > t_cta: img._cta = clamp((lt - t_cta) / 0.4)
