"""3D episode data for 'What if you grew back to normal size — from a bacterium to human?' (pairs with three3d/ep_grow.js).
Viewer request ("Back to normal"). Provides HOOK_TEXT, CTA_TEXT, background(), post() and overlay() for render3d.py."""
import math
import numpy as np
from PIL import Image
import stick
from fx import W, H
from overlays import clamp, ease, lerp, sentence_t
from ep3d_micro import TOP_SHADE, _star, _bubble

HOOK_TEXT = "What if you grew back to *normal* size?"
CTA_TEXT = "Giant or *invisible* next?"

def background(sid, T):
    return None   # opaque kitchen

def post(img, sid, T):
    img.paste(TOP_SHADE, (0, 0), TOP_SHADE)

def _comment(d, x, y, al, s, text="Back to normal"):
    w, h = int(470 * s), int(120 * s)
    d.rounded_rectangle([x - w / 2, y - h / 2, x + w / 2, y + h / 2], radius=int(26 * s), fill=(255, 255, 255, al), outline=(20, 20, 30, al), width=3)
    d.ellipse([x - w / 2 + 18 * s, y - 34 * s, x - w / 2 + 86 * s, y + 34 * s], fill=(120, 180, 240, al))
    d.text((x - w / 2 + 108 * s, y - 24 * s), "a viewer, last episode", font=stick.F(stick.SANS_B, int(24 * s)), fill=(120, 120, 130, al), anchor="lm")
    d.text((x - w / 2 + 108 * s, y + 18 * s), text, font=stick.F(stick.SANS_B, int(42 * s)), fill=(20, 20, 30, al), anchor="lm")
    d.text((x + w / 2 - 34 * s, y), "♥", font=stick.F(stick.SANS_B, int(40 * s)), fill=(235, 64, 64, al), anchor="mm")

def _mm(mm, done):
    if done: mm = round(mm, 3)
    if mm >= 1000: return f"{mm / 1000:.2f} m"
    if mm >= 10: return f"{mm / 10:.0f} cm"
    if mm >= 1: return f"{mm:.0f} mm" if mm >= 2 else f"{mm:.1f} mm"
    if mm >= 0.1: return f"{mm:.2f} mm"
    if mm >= 0.01: return f"{mm:.3f}".rstrip("0") + " mm"
    return f"{mm:.3f} mm"

def _sparkles(d, a, lt, t0, t1):
    if t0 < lt < t1:
        hx, hy = a["head"]; al = int(255 * clamp((t1 - lt) / 0.4) * clamp((lt - t0) / 0.15))
        for j in range(6):
            ang = j * 1.05 + lt * 2.5; r = 120 + 60 * math.sin(lt * 4 + j)
            _star(d, hx + r * math.cos(ang), hy + 90 + r * math.sin(ang) * 0.7, 24 + 8 * math.sin(lt * 9 + j), al)

def overlay(sid, lt, sc, d, a, img):
    if sid == "hook":
        img._hud = ("Your height", "0.002 mm", "hanging on")
    elif sid == "stache":
        img._hud = ("Location", "Mustache", "100% cocoa")
        if 0.3 < lt < 2.3:
            al = int(255 * clamp((lt - 0.3) / 0.15) * clamp((2.3 - lt) / 0.25)); k = ease((lt - 0.3) / 0.3)
            _comment(d, 600, 470, al, 0.85 + 0.15 * k)
    elif sid == "fall":
        t2 = sentence_t(sc, 1); tLet = max(1.9, t2 - 2.0)
        if lt < tLet:
            k = ease((lt - 0.2) / 1.5)
            mm = math.exp(lerp(math.log(0.002), math.log(5), k))
            img._hud = ("Your height", _mm(mm, k >= 1), "growing…" if k < 1 else "ant size")
            _sparkles(d, a, lt, 0.2, 1.8)
        elif lt < t2:
            img._hud = ("Fall height", "1.5 m", "face to floor")
        else:
            img._hud = ("Fall damage", "0", "tiny bodies fall slowly")
    elif sid == "strong":
        img._hud = ("Your height", "5 mm", "ant size")
        if lt > 0.9: img._hud2 = ("Strength", "Ant-level", "for your size")
    elif sid == "normal":
        k = ease((lt - 0.15) / 1.6)
        mm = math.exp(lerp(math.log(5), math.log(1750), k))
        img._hud = ("Your height", _mm(mm, k >= 1), "growing…" if k < 1 else "normal again")
        _sparkles(d, a, lt, 0.15, 1.7)
        if lt > 2.0: img._hud2 = ("Superpowers", "0", "left")
        if lt > 3.4:
            x, y = a["foot"]; al = int(255 * clamp((lt - 3.4) / 0.15))
            _bubble(d, x + 120, y - 150, "ow.", 40, al)
    elif sid == "end":
        t2 = sentence_t(sc, 1)
        img._hud = ("Cocoa offered", "1", "declined" if lt > 1.2 else "…")
        if 1.2 < lt < t2:
            hx, hy = a["head"]; al = int(255 * clamp((lt - 1.2) / 0.15) * clamp((t2 - lt) / 0.25))
            _bubble(d, hx + 40, hy - 40, "never again.", 36, al)
        t_cta = t2 - 0.2
        if lt > t_cta: img._cta = clamp((lt - t_cta) / 0.4)
