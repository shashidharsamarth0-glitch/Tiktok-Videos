"""Expressive stick figures + 'simulator' HUD/caption overlays (free, PIL only).

StickFigure: draw(d, x, y, h, pose=..., t=..., face=..., color=...)
  poses: stand, walk, run, panic (arms waving), clap, wave, point, sit, fall, float, shrug, cheer
  faces: happy, neutral, shock, scared, sad, smug, dead
  (x, y) = feet position, h = figure height in px, rot = whole-body rotation (radians),
  stretch = vertical stretch factor (e.g. spaghettification), lean = forward lean.
Crowd: many tiny figures with individual poses/phases.
HUD: top-left label + big live counter + sublabel (the key retention device in the style).
Hook + captions: serif text with ONE highlighted keyword (wrap it in *asterisks*).
"""
import math
from PIL import Image, ImageDraw, ImageFont

SERIF = "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf"
SERIF_I = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Italic.ttf"
SANS_B = "/usr/share/fonts/opentype/inter/Inter-SemiBold.otf"
SANS_M = "/usr/share/fonts/opentype/inter/Inter-Medium.otf"
_f = {}
def F(path, size):
    k = (path, size)
    if k not in _f: _f[k] = ImageFont.truetype(path, size)
    return _f[k]

def _pick_fonts():
    import os
    global SERIF, SERIF_I
    for cand in ["/usr/share/fonts/truetype/google-fonts/ofl/crimsontext/CrimsonText-SemiBold.ttf",
                 "/usr/share/fonts/truetype/google-fonts/ofl/crimsontext/CrimsonText-Regular.ttf",
                 "/usr/share/fonts/truetype/google-fonts/ofl/playfairdisplay/PlayfairDisplay[wght].ttf",
                 "/usr/share/fonts/truetype/google-fonts/ofl/lora/Lora[wght].ttf",
                 "/usr/share/fonts/truetype/google-fonts/ofl/ebgaramond/EBGaramond[wght].ttf"]:
        if os.path.exists(cand): SERIF = cand; break
    for cand in ["/usr/share/fonts/truetype/google-fonts/ofl/crimsontext/CrimsonText-SemiBoldItalic.ttf",
                 "/usr/share/fonts/truetype/google-fonts/ofl/crimsontext/CrimsonText-Italic.ttf",
                 "/usr/share/fonts/truetype/google-fonts/ofl/lora/Lora-Italic[wght].ttf",
                 "/usr/share/fonts/truetype/google-fonts/ofl/ebgaramond/EBGaramond-Italic[wght].ttf",
                 "/usr/share/fonts/truetype/google-fonts/ofl/playfairdisplay/PlayfairDisplay-Italic[wght].ttf"]:
        if os.path.exists(cand): SERIF_I = cand; break
_pick_fonts()

POSES = {
    #        l_shoulder, l_elbow, r_shoulder, r_elbow, l_hip, l_knee, r_hip, r_knee   (degrees; 0 = straight down)
    "stand":  (15, 5, -15, -5, 6, 0, -6, 0),
    "point":  (15, 5, -95, 0, 6, 0, -6, 0),
    "wave":   (15, 5, -150, -40, 6, 0, -6, 0),
    "cheer":  (160, 10, -160, -10, 10, 0, -10, 0),
    "clap":   (60, 160, -60, -160, 6, 0, -6, 0),
    "sit":    (25, -20, -25, 20, -80, 80, 80, -80),
    "shrug":  (55, 110, -55, -110, 6, 0, -6, 0),
    "float":  (110, 20, -110, -20, 25, 15, -25, -15),
    "fall":   (140, 30, -150, -40, 30, -40, -20, 50),
}

def _seg(d, p, ang, L, w, col):
    q = (p[0] + math.sin(ang) * L, p[1] + math.cos(ang) * L)
    d.line([p, q], fill=col, width=w); return q

class StickFigure:
    def __init__(self, color=(255, 255, 255), outline=(0, 0, 0), accent=None):
        self.color, self.outline, self.accent = color, outline, accent

    def pose_angles(self, pose, t):
        if pose == "walk" or pose == "run":
            sp, amp = (6, 35) if pose == "walk" else (11, 55)
            s = math.sin(t * sp)
            return (-s * amp * 0.8, -20 if pose == "run" else 5, s * amp * 0.8, 20 if pose == "run" else -5,
                    s * amp, max(0, -s) * amp * 0.9, -s * amp, max(0, s) * amp * 0.9)
        if pose == "panic":
            a = math.sin(t * 14) * 25
            return (125 + a, 20, -125 + a, -20, 8 + math.sin(t * 12) * 10, 0, -8 - math.sin(t * 12) * 10, 0)
        if pose == "clap":
            k = (math.sin(t * 9) + 1) / 2
            return (52 + 14 * k, 160, -52 - 14 * k, -160, 6, 0, -6, 0)
        return POSES.get(pose, POSES["stand"])

    def draw(self, d, x, y, h, pose="stand", t=0.0, face="neutral", rot=0.0, stretch=1.0, lean=0.0, color=None, alpha=255, helmet=False):
        col = (color or self.color) + (alpha,) if len(color or self.color) == 3 else (color or self.color)
        oc = self.outline + (alpha,)
        u = h / 7.0  # unit: head diameter ~1.25u
        w = max(2, int(u * 0.38))
        ls, le, rs, re_, lh, lk, rh, rk = [math.radians(a) for a in self.pose_angles(pose, t)]
        # skeleton in local coords (feet at 0,0, up = -y), then transform
        pts = {}
        hip = (0, -3.2 * u * stretch)
        neck = (math.sin(lean) * 2.4 * u * stretch, hip[1] - 2.4 * u * stretch * math.cos(lean))
        head = (neck[0] + math.sin(lean) * 0.9 * u, neck[1] - 0.9 * u * stretch)
        def tf(p):
            c, s = math.cos(rot), math.sin(rot)
            return (x + p[0] * c - p[1] * s, y + p[0] * s + p[1] * c)
        segs = []
        def limb(start, a1, a2, L1, L2):
            m = (start[0] + math.sin(a1) * L1, start[1] + math.cos(a1) * L1)
            e = (m[0] + math.sin(a1 + a2) * L2, m[1] + math.cos(a1 + a2) * L2)
            segs.append((start, m)); segs.append((m, e)); return e
        shoulder = (neck[0] + (hip[0] - neck[0]) * 0.15, neck[1] + (hip[1] - neck[1]) * 0.15)
        limb(shoulder, ls, le, 1.25 * u * stretch, 1.15 * u * stretch)
        limb(shoulder, rs, re_, 1.25 * u * stretch, 1.15 * u * stretch)
        limb(hip, lh, lk, 1.6 * u * stretch, 1.6 * u * stretch)
        limb(hip, rh, rk, 1.6 * u * stretch, 1.6 * u * stretch)
        segs.append((hip, neck))
        # outline pass then color pass (reads on any background)
        for wid, c in ((w + max(2, w // 2) * 2, oc), (w, col)):
            for a, b in segs:
                d.line([tf(a), tf(b)], fill=c, width=wid)
            for a, b in segs:  # round joints
                for p in (a, b):
                    q = tf(p); r = wid / 2
                    d.ellipse([q[0] - r, q[1] - r, q[0] + r, q[1] + r], fill=c)
        hc = tf(head); R = 0.68 * u * (stretch ** 0.5)
        d.ellipse([hc[0] - R - max(2, w // 2), hc[1] - R - max(2, w // 2), hc[0] + R + max(2, w // 2), hc[1] + R + max(2, w // 2)], fill=oc)
        d.ellipse([hc[0] - R, hc[1] - R, hc[0] + R, hc[1] + R], fill=col)
        if R > 7: self.face(d, hc, R, face, rot, alpha)
        if helmet:
            HR = R * 1.5
            d.ellipse([hc[0] - HR, hc[1] - HR, hc[0] + HR, hc[1] + HR], fill=(160, 210, 255, int(alpha * 0.18)),
                      outline=(190, 225, 255, int(alpha * 0.9)), width=max(2, w // 2))
            d.arc([hc[0] - HR * 0.75, hc[1] - HR * 0.8, hc[0] + HR * 0.2, hc[1] - HR * 0.1], 190, 250,
                  fill=(255, 255, 255, int(alpha * 0.8)), width=max(2, w // 2))

    def face(self, d, c, R, face, rot, alpha):
        ink = (20, 20, 25, alpha)
        ex = R * 0.36; ey = -R * 0.12; er = max(1.5, R * 0.11)
        def P(px, py):
            cs, sn = math.cos(rot), math.sin(rot)
            return (c[0] + px * cs - py * sn, c[1] + px * sn + py * cs)
        if face == "dead":
            for sx in (-1, 1):
                a = P(sx * ex - er * 1.5, ey - er * 1.5); b = P(sx * ex + er * 1.5, ey + er * 1.5)
                a2 = P(sx * ex - er * 1.5, ey + er * 1.5); b2 = P(sx * ex + er * 1.5, ey - er * 1.5)
                d.line([a, b], fill=ink, width=max(1, int(er * 0.8))); d.line([a2, b2], fill=ink, width=max(1, int(er * 0.8)))
        else:
            big = face in ("shock", "scared")
            for sx in (-1, 1):
                p = P(sx * ex, ey); r = er * (1.6 if big else 1)
                d.ellipse([p[0] - r, p[1] - r, p[0] + r, p[1] + r], fill=ink)
                if face == "smug":
                    q1 = P(sx * ex - r * 1.6, ey - r * 1.4); q2 = P(sx * ex + r * 1.6, ey - r * 1.4)
                    d.line([q1, q2], fill=ink, width=max(1, int(er * 0.7)))
        my = R * 0.38; mw = R * 0.42; lw = max(1, int(R * 0.1))
        if face == "happy" or face == "smug":
            pts = [P(-mw + i * mw / 4, my - (0 if face == "smug" and i < 4 else 0) + math.sin(i / 8 * math.pi) * R * 0.18) for i in range(9)]
            d.line(pts, fill=ink, width=lw)
        elif face in ("shock", "scared"):
            p = P(0, my + R * 0.05); r = R * (0.2 if face == "shock" else 0.14)
            d.ellipse([p[0] - r * 0.8, p[1] - r, p[0] + r * 0.8, p[1] + r], fill=ink)
            if face == "scared":  # sweat drop
                s = P(R * 0.95, -R * 0.3)
                d.ellipse([s[0] - R * 0.1, s[1] - R * 0.12, s[0] + R * 0.1, s[1] + R * 0.15], fill=(120, 190, 255, alpha))
        elif face == "sad":
            pts = [P(-mw + i * mw / 4, my + R * 0.12 - math.sin(i / 8 * math.pi) * R * 0.15) for i in range(9)]
            d.line(pts, fill=ink, width=lw)
        else:
            d.line([P(-mw * 0.7, my), P(mw * 0.7, my)], fill=ink, width=lw)


# ---------------------------------------------------------------- HUD + text (reference style)
def hud(d, label, value, sub="", x=46, y=150, color=(255, 255, 255), vcolor=None, alpha=255):
    """Small caps label, big live number, tiny sublabel — top-left."""
    a = alpha
    d.text((x, y), label.upper(), font=F(SANS_B, 26), fill=color + (int(a * 0.85),), spacing=4)
    d.text((x - 2, y + 30), value, font=F(SERIF, 76), fill=(vcolor or color) + (a,), stroke_width=2, stroke_fill=(0, 0, 0, int(a * 0.35)))
    if sub: d.text((x, y + 122), sub.upper(), font=F(SANS_M, 20), fill=color + (int(a * 0.65),))

def _rich(text):
    """'What if *electrons* vanished' -> [(word, highlighted)]"""
    out = []; hl = False
    for tok in text.split():
        if tok.startswith("*"): hl = True; tok = tok[1:]
        if "*" in tok:
            out.append((tok.replace("*", ""), True)); hl = False
        else:
            out.append((tok, hl))
    return out

def rich_text(d, text, cx, cy, size, font_path, max_w, color=(255, 255, 255), hl=(235, 60, 60), alpha=255, shadow=True, line_gap=1.2):
    f = F(font_path, size)
    words = _rich(text); sp = d.textlength(" ", font=f)
    lines = [[]]; lw = 0
    for w, h in words:
        wd = d.textlength(w, font=f)
        if lw + wd > max_w and lines[-1]: lines.append([]); lw = 0
        lines[-1].append((w, h, wd)); lw += wd + sp
    y = cy - (len(lines) - 1) * size * line_gap / 2
    for line in lines:
        tw = sum(i[2] for i in line) + sp * (len(line) - 1); x = cx - tw / 2
        for w, h, wd in line:
            if shadow:
                d.text((x + 2, y + 3), w, font=f, fill=(0, 0, 0, int(alpha * 0.55)), anchor="lm")
            d.text((x, y), w, font=f, fill=(hl if h else color) + (alpha,), anchor="lm",
                   stroke_width=max(1, size // 30), stroke_fill=(0, 0, 0, int(alpha * 0.6)))
            x += wd + sp
        y += size * line_gap
