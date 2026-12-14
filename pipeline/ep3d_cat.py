"""3D episode data for 'What if a bowling ball fell from a skyscraper... onto a cat with 9 lives?' (pairs with three3d/ep_cat.js).
Viewer request @gillavanillaa. Same bright city sky as the penny episode (it's the sequel). HUD = LIVES counter (the running gag)
+ drop height / speed / cat vs human terminal velocity. Facts: see script_cat.py."""
import math
from PIL import Image
import stick, fx
from fx import W, H
from overlays import clamp, ease, lerp, sentence_t
from ep3d_cheetah import TOP_SHADE, _star, _bubble
from ep3d_penny import SKY, _uplines, _burst

HOOK_TEXT = "What if a *bowling ball* fell on a cat with 9 lives?"
CTA_TEXT = "Piano or an *anvil* next?"

def background(sid, T):
    return SKY.copy()

def post(img, sid, T):
    img.paste(TOP_SHADE, (0, 0), TOP_SHADE)

def _downlines(d, T, al, speed=1800):
    """Streaks falling DOWN the screen = something big is coming down at us."""
    from ep3d_penny import LINES
    for x, y0, ln, p in LINES:
        y = -400 + ((T * speed * (0.7 + 0.6 * p) + y0 * 3) % (H + 700))
        d.line([(x, y), (x, y + ln)], fill=(255, 255, 255, int(al * (0.3 + 0.4 * p))), width=4 if p > 0.5 else 2)

def overlay(sid, lt, sc, d, a, img):
    if sid == "hook":
        img._hud = ("Lives", "9", "standard cat package")
        if lt > sentence_t(sc, 1) + 1.65:
            img._hud2 = ("Bowling ball", "7 kg", "incoming")
        if lt < 0.5:   # record-scratch freeze flash
            al = int(200 * (1 - lt / 0.5)); d.rectangle([0, 0, W, H], fill=(255, 255, 255, al // 3))
    elif sid == "drop":
        t2 = sentence_t(sc, 0) + 2.58; t3 = sentence_t(sc, 1)
        if lt < 0.95:
            img._hud = ("Drop height", "100 floors", "≈ 400 m / 1,300 ft")
        elif lt < t2:
            img._hud = ("Bowling ball", "7 kg", "dense + round")
            if lt < 2.2:
                x, y = a["ball"]; _bubble(d, x + 30, y - 110, "oops", 40, int(255 * clamp((lt - 1.0) / 0.2) * clamp((2.2 - lt) / 0.2)))
        elif lt < t3:
            v = 30 + 70 * ease((lt - t2) / (t3 - t2))
            img._hud = ("Speed", f"{v:.0f} mph", "air barely slows it")
            img._hud2 = ("Penny", "25 mph", "flutters, lol")
            _uplines(d, lt, 200, 2400)
        else:
            v = 100 + 50 * ease((lt - t3) / 1.6)
            img._hud = ("Speed", f"~{v:.0f} mph", "roughly, near the bottom")
            img._hud2 = ("Penny", "25 mph", "flutters, lol")
            _uplines(d, lt, 230, 3000)
    elif sid == "hit":
        tHit = sentence_t(sc, 1)
        if lt < tHit:
            img._hud = ("Lives", "9", "busy licking paw")
            if lt > tHit - 0.9: _downlines(d, lt, 160, 2600)
        else:
            img._hud = ("Lives", "8", "-1 (rude)")
            x, y = a["head"]; _burst(d, x - 60, y - 40, lt, tHit, "POOF!")
            if lt > tHit + 0.8 and "ghost" in a:
                gx, gy = a["ghost"]; _bubble(d, gx + 110, gy - 120, "bye!", 38, int(255 * clamp((lt - tHit - 0.8) / 0.2)))
    elif sid == "slip":
        tSlip = 2.88
        img._hud = ("Lives", "8", "mood: furious")
        if 1.4 < lt < tSlip:
            x, y = a["head"]; _bubble(d, x + 40, y - 90, "HEY!", 52, int(255 * clamp((lt - 1.4) / 0.15)))
        if lt > tSlip:
            img._hud2 = ("Height", "100 floors", "again")
    elif sid == "para":
        tTw, tSp, tTop = sentence_t(sc, 1), sentence_t(sc, 1) + 1.22, sentence_t(sc, 1) + 2.9
        if lt < tTw:
            v = 10 + 30 * ease(lt / tTw)
            img._hud = ("Cat speed", f"{v:.0f} mph", "upside down")
        elif lt < tSp:
            img._hud = ("Righting reflex", "ON", "twist feet-first")
        else:
            v = 40 + 20 * ease((lt - tSp) / max(0.5, tTop - tSp))
            img._hud = ("Cat speed", f"{v:.0f} mph" if lt < tTop else "~60 mph", "spread out = more drag")
            if lt > tTop - 0.2:
                img._hud2 = ("You", "~120 mph", "humans fall ~2x faster")
        _uplines(d, lt, 170, 2200)
    elif sid == "end":
        t2, t3 = sentence_t(sc, 1), sentence_t(sc, 2)
        if lt < t2:
            img._hud = ("Lives", "8", "nailed the landing")
            if lt > 0.35:
                x, y = a["head"]
                for j in range(3):
                    ang = j * 2.1 + lt * 2; _star(d, x + 150 * math.cos(ang), y + 60 + 60 * math.sin(ang), 24, int(255 * clamp((t2 - lt) / 0.3)))
        else:
            img._hud = ("Lives", "8", "for now")
            img._hud2 = ("Ball #2", "Incoming", "buddy: \"oops\"")
            if lt < t3: _downlines(d, lt, 150, 2200)
        if lt > t3 - 0.2: img._cta = clamp((lt - t3 + 0.2) / 0.4)
