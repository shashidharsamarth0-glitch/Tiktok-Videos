"""Episode renderer — 'What if you stepped outside at -40° in shorts?' (stick-figure simulator style).

Winter blue-hour suburb: aurora sky, parallax mountains/pines, snowy ground, falling snow, house,
mailbox at the end of a long driveway. Overlay + frame code identical to render.py (reference).
Usage: python3 render_cold.py test 2 10 ... | python3 render_cold.py render 0 2 4 & python3 render_cold.py render 1 3 5
"""
import json, math, sys, subprocess, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import fx, stick
from fx import W, H, smoothstep

FPS = 30
END_HOLD = 2.0
XFADE = 0.35
RED = (235, 64, 64)

meta = json.load(open("timing.json"))
meta[-1]["end"] += END_HOLD
TOTAL = meta[-1]["end"]

def ease(x):
    x = min(max(x, 0), 1); return 1 - (1 - x) ** 3
def clamp(x, a=0.0, b=1.0): return min(max(x, a), b)
def lerp(a, b, k): return a + (b - a) * k
def sentence_t(sc, i): return sc["sents"][min(i, len(sc["sents"]) - 1)]["start"] - sc["start"]
def ltc(c, k): return tuple(int(lerp(a, b, k)) for a, b in zip(c[0], c[1]))

# ---------------------------------------------------------------- assets
GROUND = 1060          # snow line (feet stand at ~GROUND+20)
STARS = fx.Stars(500, 8, 0.45)
SKY = fx.gradient((8, 14, 44), (120, 110, 170))
_t = np.linspace(0, 1, H, dtype=np.float32)[:, None, None]
SKY = SKY * (1 - 0.0 * _t)
# aurora: soft green/teal ribbons in the upper sky, tileable horizontally (2W wide), scrolled over time
def _aurora():
    w, h = W * 2, 900
    n = fx.fbm2(w // 4, h // 4, 3, 4, 77)
    n = np.concatenate([n[:, : n.shape[1] // 2], n[:, : n.shape[1] // 2][:, ::-1]], 1)
    xs = np.linspace(0, 4 * np.pi, n.shape[1])
    ys = np.arange(n.shape[0])[:, None]
    band = 0
    for ph, amp, yc in ((0.0, 18, 70), (1.7, 14, 120)):
        c = yc + amp * np.sin(xs * 1.0 + ph) + 10 * np.sin(xs * 2.3 + ph * 2)
        band = band + np.exp(-((ys - c[None, :]) / (16 + 18 * n)) ** 2) * (0.5 + n)
    curtain = smoothstep(0, 1, band)
    a = np.clip(curtain * 170, 0, 255).astype(np.uint8)
    col = np.zeros(n.shape + (3,), np.uint8); col[..., 0] = 90; col[..., 1] = 255; col[..., 2] = 190
    img = Image.fromarray(np.dstack([col, a]), "RGBA").resize((w, h), Image.BICUBIC)
    return img.filter(ImageFilter.GaussianBlur(6))
AURORA = _aurora()
_r = np.random.default_rng(3)
FLAKES = np.stack([_r.uniform(0, W, 220), _r.uniform(0, H, 220), _r.uniform(0.4, 1.0, 220), _r.uniform(0, 6.3, 220)], 1)
MOUNT = [(x, 760 + 120 * math.sin(x / 210) + 60 * math.sin(x / 77 + 1)) for x in range(-200, 4400, 60)]
PINES = [(x, s) for x, s in zip(np.arange(-300, 5200, 230) + _r.uniform(-60, 60, 24), _r.uniform(0.7, 1.25, 24))]
SPARK = np.stack([_r.uniform(0, 5000, 260), _r.uniform(GROUND + 10, H, 260), _r.uniform(0, 6.3, 260)], 1)

HERO = stick.StickFigure((255, 255, 255))
BUDDY = stick.StickFigure((255, 225, 120))
HOUSE_X = 230; MAILBOX_X = 2350

def legs(fig, pose, t, x, y, h):
    """Return hip, left foot, right foot screen positions (rot=0, stretch=1)."""
    u = h / 7.0
    a = [math.radians(v) for v in fig.pose_angles(pose, t)]
    hip = (x, y - 3.2 * u); out = [hip]
    for a1, a2 in ((a[4], a[5]), (a[6], a[7])):
        m = (hip[0] + math.sin(a1) * 1.6 * u, hip[1] + math.cos(a1) * 1.6 * u)
        out.append((m[0] + math.sin(a1 + a2) * 1.6 * u, m[1] + math.cos(a1 + a2) * 1.6 * u))
    return out

def hero(d, x, y, h, pose, T, face, tint=0.0, lean=0.0, rot=0.0, toes=0.0, shiver=0.0):
    jx = math.sin(T * 55) * shiver * h * 0.012
    x += jx
    col = ltc(((255, 255, 255), (150, 195, 255)), tint)
    HERO.draw(d, x, y, h, pose, T, face, color=col, lean=lean, rot=rot)
    if abs(rot) > 0.01: return
    hip, lf, rf = legs(HERO, pose, T, x, y, h); u = h / 7
    # red shorts (the whole problem)
    d.polygon([(hip[0] - 0.55 * u, hip[1] - 0.35 * u), (hip[0] + 0.55 * u, hip[1] - 0.35 * u),
               (hip[0] + 0.85 * u, hip[1] + 1.05 * u), (hip[0] + 0.1 * u, hip[1] + 1.05 * u), (hip[0], hip[1] + 0.5 * u),
               (hip[0] - 0.1 * u, hip[1] + 1.05 * u), (hip[0] - 0.85 * u, hip[1] + 1.05 * u)],
              fill=(225, 60, 60, 255), outline=(0, 0, 0, 255), width=max(2, int(u * 0.12)))
    # flip-flops (+ toes glowing cold-red when toes>0)
    for f in (lf, rf):
        d.ellipse([f[0] - 0.55 * u, f[1] - 0.12 * u, f[0] + 0.65 * u, f[1] + 0.22 * u], fill=(60, 150, 235, 255), outline=(0, 0, 0, 255), width=2)
        if toes > 0:
            r = 0.3 * u * (1 + 0.15 * math.sin(T * 8))
            d.ellipse([f[0] + 0.35 * u - r, f[1] - r, f[0] + 0.35 * u + r, f[1] + r], fill=(255, 80, 90, int(200 * toes)))

def head_pos(x, y, h, lean=0.0):
    u = h / 7.0
    return (x + math.sin(lean) * 2.4 * u + math.sin(lean) * 0.9 * u, y - 3.2 * u - 2.4 * u * math.cos(lean) - 0.9 * u), 0.68 * u

def breath(d, hx, hy, R, T, period=1.7, strength=1.0):
    for k in range(3):
        p = ((T / period) + k / 3) % 1.0
        if p > 0.85: continue
        a = int(150 * strength * (1 - p / 0.85))
        cx = hx + R * 1.1 + p * R * 3.2; cy = hy + R * 0.3 - p * R * 1.2; rr = R * (0.35 + 1.2 * p)
        for j in range(3):
            o = j * rr * 0.45
            d.ellipse([cx + o - rr, cy - rr * 0.8 - j * 4, cx + o + rr, cy + rr * 0.8 - j * 4], fill=(235, 245, 255, a // 2))

def winter_bg(T, camx=0.0, wind=0.0, snow=1.0, house=True, mailbox=True, door=0.0, buddy_face="happy", buddy_pose="wave"):
    img = Image.fromarray(np.clip(SKY, 0, 255).astype(np.uint8))
    STARS.draw(img, T, 0.7, 0.0, (T * 2, 0))
    ox = int((T * 18 + camx * 0.1) % W)
    img.paste(AURORA.crop((ox, 0, ox + W, AURORA.height)), (0, 60), AURORA.crop((ox, 0, ox + W, AURORA.height)))
    d = ImageDraw.Draw(img, "RGBA")
    # mountains (parallax 0.25)
    pts = [(x - camx * 0.25, y) for x, y in MOUNT]
    d.polygon(pts + [(pts[-1][0], GROUND + 5), (pts[0][0], GROUND + 5)], fill=(150, 160, 205, 255))
    pts2 = [(x - camx * 0.4 + 90, y + 110 + 40 * math.sin(x / 130)) for x, y in MOUNT]
    d.polygon(pts2 + [(pts2[-1][0], GROUND + 5), (pts2[0][0], GROUND + 5)], fill=(110, 122, 175, 255))
    # pines (parallax 0.7)
    for px, s in PINES:
        x = px - camx * 0.7
        if x < -150 or x > W + 150: continue
        base = GROUND + 10; hh = 260 * s
        d.rectangle([x - 8 * s, base - 30 * s, x + 8 * s, base], fill=(45, 40, 55, 255))
        for k in range(3):
            y0 = base - 30 * s - k * hh * 0.28; ww = 90 * s * (1 - k * 0.25)
            d.polygon([(x - ww, y0), (x + ww, y0), (x, y0 - hh * 0.45)], fill=(28, 62, 70, 255))
            d.polygon([(x - ww * 0.45, y0 - hh * 0.25), (x + ww * 0.45, y0 - hh * 0.25), (x, y0 - hh * 0.45)], fill=(235, 240, 255, 255))
    # ground
    d.rectangle([0, GROUND, W, H], fill=(105, 118, 170, 255))
    d.rectangle([0, GROUND, W, GROUND + 14], fill=(205, 215, 245, 255))
    for k in range(6):
        d.rectangle([0, GROUND + 14 + k * 140, W, GROUND + 14 + (k + 1) * 140], fill=(int(lerp(170, 70, k / 5)), int(lerp(182, 80, k / 5)), int(lerp(228, 130, k / 5)), 255))
    # driveway
    d.polygon([(HOUSE_X + 80 - camx, GROUND + 14), (MAILBOX_X + 60 - camx, GROUND + 14), (MAILBOX_X + 260 - camx, H), (HOUSE_X - 150 - camx, H)], fill=(80, 88, 130, 120))
    for sx, sy, ph in SPARK:
        x = sx - camx
        if 0 <= x <= W:
            b = 0.5 + 0.5 * math.sin(T * 3 + ph)
            if b > 0.75: d.ellipse([x - 2, sy - 2, x + 2, sy + 2], fill=(255, 255, 255, int(255 * b)))
    if house: draw_house(d, HOUSE_X - camx, T, door, buddy_face, buddy_pose)
    if mailbox: draw_mailbox(d, MAILBOX_X - camx, GROUND + 25, 1.0, 0.0)
    img._snow = (snow, wind)
    return img, d

def draw_snow(img, T, snow, wind):
    if snow <= 0: return
    d = ImageDraw.Draw(img, "RGBA")
    for x0, y0, z, ph in FLAKES:
        y = (y0 + T * 90 * z * (1 + wind)) % H
        x = (x0 + T * (20 + 600 * wind) * z + 14 * math.sin(T * 1.3 + ph)) % W
        r = 1.5 + 3.5 * z
        if wind > 0.3:
            d.line([(x, y), (x - 30 * wind * z, y - 4)], fill=(255, 255, 255, int(160 * snow * z)), width=max(1, int(r * 0.8)))
        else:
            d.ellipse([x - r, y - r, x + r, y + r], fill=(255, 255, 255, int(200 * snow * z)))

def draw_house(d, x, T, door=0.0, bface="happy", bpose="wave"):
    if x < -500 or x > W + 400: return
    b = GROUND + 20
    d.rectangle([x - 260, b - 380, x + 170, b], fill=(120, 70, 62, 255), outline=(30, 20, 30, 255), width=6)
    d.polygon([(x - 300, b - 375), (x + 210, b - 375), (x - 45, b - 600)], fill=(70, 50, 60, 255), outline=(30, 20, 30, 255))
    d.polygon([(x - 300, b - 375), (x + 210, b - 375), (x + 120, b - 425), (x - 210, b - 425)], fill=(235, 240, 255, 255))
    d.polygon([(x - 160, b - 520), (x + 70, b - 520), (x - 45, b - 600)], fill=(235, 240, 255, 255))
    # window with buddy (warm)
    wx0, wy0, wx1, wy1 = x - 230, b - 330, x - 60, b - 170
    d.rectangle([wx0, wy0, wx1, wy1], fill=(255, 190, 90, 255))
    BUDDY.draw(d, (wx0 + wx1) / 2, wy1 + 60, 150, bpose, T, bface)
    d.rectangle([wx0, wy0, wx1, wy1], outline=(30, 20, 30, 255), width=8)
    d.line([((wx0 + wx1) / 2, wy0), ((wx0 + wx1) / 2, wy0 + 30)], fill=(30, 20, 30, 255), width=6)
    # door (opens into warm light)
    dx0, dx1 = x + 20, x + 135
    d.rectangle([dx0, b - 230, dx1, b], fill=(255, 200, 110, 255) if door > 0 else (90, 50, 45, 255), outline=(30, 20, 30, 255), width=6)
    if door > 0:
        d.polygon([(dx0, b - 230), (dx0 + (dx1 - dx0) * (1 - door), b - 230 - 18 * door), (dx0 + (dx1 - dx0) * (1 - door), b + 6 * door), (dx0, b)], fill=(90, 50, 45, 255))
        d.polygon([(dx0, b), (dx1, b), (dx1 + 140, b + 120), (dx0 - 40, b + 120)], fill=(255, 200, 110, 60))
    # little thermometer on the wall
    tx = x + 150
    d.rounded_rectangle([tx - 12, b - 330, tx + 12, b - 210], radius=12, fill=(240, 240, 250, 255), outline=(30, 20, 30, 255), width=3)
    d.ellipse([tx - 18, b - 225, tx + 18, b - 190], fill=(220, 50, 50, 255), outline=(30, 20, 30, 255), width=3)

def draw_mailbox(d, x, y, s, lid):
    """lid 0 closed .. 1 open (door folds down)."""
    if x < -300 or x > W + 300: return
    d.rectangle([x - 10 * s, y - 230 * s, x + 10 * s, y], fill=(90, 60, 45, 255), outline=(20, 15, 20, 255), width=3)
    bx0, by0, bx1, by1 = x - 95 * s, y - 330 * s, x + 95 * s, y - 225 * s
    d.rounded_rectangle([bx0, by0, bx1, by1], radius=int(50 * s), fill=(70, 80, 95, 255), outline=(20, 15, 20, 255), width=max(3, int(5 * s)))
    d.rounded_rectangle([bx0 + 6 * s, by0 - 10 * s, bx1 - 6 * s, by0 + 18 * s], radius=int(14 * s), fill=(240, 245, 255, 255))  # snow cap
    d.rectangle([bx1 - 30 * s, by0 + 5 * s, bx1 - 20 * s, by0 + 60 * s], fill=(225, 60, 60, 255))  # flag down
    if lid > 0:
        d.ellipse([bx0 - 10 * s, by0 + 6 * s, bx0 + 34 * s, by1 - 6 * s], fill=(15, 15, 22, 255))  # dark empty mouth
        L = 100 * s * lid
        d.polygon([(bx0 + 4 * s, by1 - 4 * s), (bx0 + 4 * s - L, by1 - 4 * s + 20 * s * lid), (bx0 + 4 * s - L, by0 + 30 * s), (bx0 + 4 * s, by0 + 10 * s)], fill=(85, 95, 110, 255), outline=(20, 15, 20, 255))

def hud_time(sec):
    sec = int(sec); return f"{sec // 60}:{sec % 60:02d}"

# ---------------------------------------------------------------- scenes
def scene_hook(T, lt, sc):
    img, d = winter_bg(T, 0, door=1.0, buddy_face="shock" if lt > 1.5 else "happy", buddy_pose="stand")
    x = 470 + 30 * ease(lt / 2)
    hero(d, x, GROUND + 25, 300, "stand" if lt < 4 else "point", T, "happy" if lt < sentence_t(sc, 1) else "smug")
    hx, hy = head_pos(x, GROUND + 25, 300)[0]
    breath(d, hx, hy, 300 / 7 * 0.68, T, strength=0.8)
    img._hud = ("Outside temperature", "-40°", "you: wearing shorts")
    return img

def scene_door(T, lt, sc):
    img, d = winter_bg(T, 0, door=1.0, buddy_face="smug", buddy_pose="stand")
    t2 = sentence_t(sc, 1)
    x = 500 + 220 * ease((lt - t2) / 3.0) if lt > t2 else 500
    walking = t2 < lt < t2 + 3.0
    hero(d, x, GROUND + 25, 300, "walk" if walking else "shrug", T, "neutral" if lt < t2 else "happy", shiver=0.3)
    hx, hy = head_pos(x, GROUND + 25, 300)[0]
    breath(d, hx, hy, 300 / 7 * 0.68, T)
    # thermometer prop: °F and °C scale meeting at -40
    if lt < t2 + 0.3:
        a = int(255 * clamp(lt / 0.4) * clamp((t2 + 0.3 - lt) / 0.3))
        tx, ty = 870, 640
        d.rounded_rectangle([tx - 26, ty - 260, tx + 26, ty + 120], radius=26, fill=(245, 245, 255, a), outline=(20, 20, 30, a), width=4)
        d.ellipse([tx - 46, ty + 90, tx + 46, ty + 182], fill=(225, 55, 55, a), outline=(20, 20, 30, a), width=4)
        d.rectangle([tx - 10, ty + 60, tx + 10, ty + 110], fill=(225, 55, 55, a))
        d.text((tx - 44, ty - 252), "°F", font=stick.F(stick.SANS_B, 30), fill=(20, 20, 30, a), anchor="ra")
        d.text((tx + 44, ty - 252), "°C", font=stick.F(stick.SANS_B, 30), fill=(20, 20, 30, a), anchor="la")
        d.line([(tx - 120, ty + 70), (tx + 120, ty + 70)], fill=(235, 64, 64, a), width=4)
        d.text((tx - 44, ty + 70), "-40", font=stick.F(stick.SANS_B, 34), fill=(255, 255, 255, a), anchor="rm", stroke_width=3, stroke_fill=(0, 0, 0, a))
        d.text((tx + 44, ty + 70), "-40", font=stick.F(stick.SANS_B, 34), fill=(255, 255, 255, a), anchor="lm", stroke_width=3, stroke_fill=(0, 0, 0, a))
    if lt < t2:
        img._hud = ("Fahrenheit", "-40°", "")
        img._hud2 = ("Celsius", "-40°", "finally agree")
    else:
        img._hud = ("Distance to mailbox", f"{max(0, 60 - 6 * (lt - t2)):.0f} m", "mission: get the mail")
    return img

def scene_breath(T, lt, sc):
    t2 = sentence_t(sc, 1)
    img, d = winter_bg(T, 0, door=1.0, buddy_face="smug", buddy_pose="point" if lt > t2 + 1.0 else "stand")
    x, y, h = 690, GROUND + 260, 820
    (hx, hy), R = head_pos(x, y, h)
    hero(d, x, y, h, "stand", T, "shock" if lt < t2 else "neutral", shiver=0.25, tint=0.15)
    # frozen nose hairs: tiny icicles under the nose + frosty brows
    if lt > 1.0:
        a = int(255 * clamp((lt - 1.0) / 0.6))
        for j in range(5):
            ix = hx + R * (0.15 + 0.08 * (j - 2)); iy = hy + R * 0.12
            d.polygon([(ix - 5, iy), (ix + 5, iy), (ix, iy + 22 + 8 * (j % 2))], fill=(210, 240, 255, a))
        for sx in (-1, 1):
            d.line([(hx + sx * R * 0.2, hy - R * 0.42), (hx + sx * R * 0.55, hy - R * 0.36)], fill=(235, 250, 255, a), width=8)
    breath(d, hx, hy, R, T, 1.9, 1.0)
    # hot water from the window -> instant snow cloud
    tw = lt - (t2 + 1.4)
    wx, wy = HOUSE_X - 145, GROUND + 20 - 250
    if tw > 0:
        for i in range(60):
            rr = np.random.default_rng(i)
            vx, vy = rr.uniform(150, 420), rr.uniform(-520, -250)
            tt = min(tw, 0.9) + 0.15 * max(0, tw - 0.9)
            px = wx + 60 + vx * tt; py = wy + vy * tt + 300 * tt * tt
            if tw < 0.35:  # still liquid
                d.ellipse([px - 7, py - 7, px + 7, py + 7], fill=(120, 190, 255, 230))
            else:
                k = clamp((tw - 0.35) / 0.5); s = 6 + 26 * k
                px += rr.uniform(-60, 60) * k; py -= 30 * k + tw * 10
                d.ellipse([px - s, py - s, px + s, py + s], fill=(250, 252, 255, int(170 * (1 - clamp((tw - 2.5) / 2)))))
    img._hud = ("Time outside", hud_time(lt * 0.9 + 1), "nose hairs: frozen" if lt > 1.2 else "first breath")
    return img

def scene_walk(T, lt, sc):
    dur = sc["end"] - sc["start"]
    camx = 300 + lt * 70
    t2, t3 = sentence_t(sc, 1), sentence_t(sc, 2)
    img, d = winter_bg(T, camx, buddy_face="smug", buddy_pose="stand", door=1.0)
    k = clamp(lt / (t2 + 1))
    x = 500
    face = "neutral" if lt < t2 else ("scared" if lt < t3 else "sad")
    hero(d, x, GROUND + 25, 340, "walk", T * 0.8, face, tint=lerp(0.15, 0.7, k), shiver=0.0 if lt < t2 else 1.0)
    (hx, hy), R = head_pos(x, GROUND + 25, 340)
    breath(d, hx, hy, R, T)
    # little body heat map inset (hands/feet going blue, core stays warm)
    if lt < t3:
        a = int(230 * clamp(lt / 0.5) * clamp((t3 - lt) / 0.4))
        ix, iy = 870, 610
        d.rounded_rectangle([ix - 110, iy - 175, ix + 110, iy + 175], radius=24, fill=(10, 14, 30, int(a * 0.6)))
        core = (255, 150, 60, a); cold = ltc(((255, 150, 60), (80, 160, 255)), k) + (a,)
        d.ellipse([ix - 22, iy - 140, ix + 22, iy - 96], fill=core)
        d.line([(ix, iy - 96), (ix, iy + 20)], fill=core, width=16)
        for sx in (-1, 1):
            d.line([(ix, iy - 70), (ix + sx * 55, iy - 10)], fill=core, width=12)
            d.line([(ix + sx * 55, iy - 10), (ix + sx * 72, iy + 30)], fill=cold, width=12)
            d.line([(ix, iy + 20), (ix + sx * 30, iy + 85)], fill=core, width=14)
            d.line([(ix + sx * 30, iy + 85), (ix + sx * 40, iy + 150)], fill=cold, width=14)
        d.text((ix, iy + 168), "BLOOD → CORE", font=stick.F(stick.SANS_B, 20), fill=(255, 255, 255, a), anchor="mb")
    # phone dies
    if lt > t3:
        a = int(255 * clamp((lt - t3) / 0.3))
        px, py = 850, 640
        d.rounded_rectangle([px - 70, py - 130, px + 70, py + 130], radius=22, fill=(20, 22, 30, a), outline=(220, 225, 240, a), width=6)
        bat = max(0.0, 0.38 - (lt - t3) * 0.6)
        d.rectangle([px - 40, py - 20, px + 30, py + 20], outline=(255, 255, 255, a), width=4)
        d.rectangle([px + 30, py - 8, px + 38, py + 8], fill=(255, 255, 255, a))
        d.rectangle([px - 34, py - 14, px - 34 + 58 * bat, py + 14], fill=(235, 64, 64, a))
        img._hud2 = ("Phone battery", f"{int(bat / 0.38 * 38)}%", "batteries hate cold")
    temp = lerp(91, 60, clamp(lt / (dur * 0.8)))
    img._hud = ("Finger temperature", f"{temp:.0f}°F", "blood rerouted to core" if lt < t2 + 2 else "shivering: on")
    return img

def scene_frost(T, lt, sc):
    camx = 1350 + lt * 55
    t2 = sentence_t(sc, 1)
    img, d = winter_bg(T, camx, wind=0.9, snow=1.0, door=1.0)
    x = 520
    hero(d, x, GROUND + 25, 340, "walk", T * 0.5, "scared", tint=0.8, lean=0.28 if lt < t2 else 0.0, shiver=0.8, toes=clamp((lt - t2) / 0.4))
    # wind gust streaks
    for i in range(14):
        p = (T * 1.4 + i / 14) % 1
        yy = 520 + (i * 97) % 520
        d.line([(W * (1.2 - p * 1.6), yy), (W * (1.2 - p * 1.6) + 220, yy - 10)], fill=(255, 255, 255, 70), width=3)
    if lt > t2 + 0.5:  # the toes' complaint
        k = ease((lt - t2 - 0.5) / 0.35)
        hip, lf, rf = legs(HERO, "walk", T * 0.5, x, GROUND + 25, 340)
        sx, sy = lf[0] + 170, lf[1] - 210 * k
        d.line([(lf[0] + 20, lf[1] - 6), (sx - 40, sy + 70)], fill=(230, 230, 240, 255), width=4)
        d.rectangle([sx - 120, sy - 60, sx + 120, sy + 70], fill=(250, 245, 230, 255), outline=(20, 20, 30, 255), width=4)
        d.text((sx, sy - 22), "FORMAL", font=stick.F(stick.SANS_B, 26), fill=(30, 30, 40, 255), anchor="mm")
        d.text((sx, sy + 18), "COMPLAINT", font=stick.F(stick.SANS_B, 34), fill=(225, 50, 50, 255), anchor="mm")
        d.text((sx, sy + 52), "— the toes", font=stick.F(stick.SERIF_I, 22), fill=(30, 30, 40, 255), anchor="mm")
    t_out = lerp(90, 598, clamp(lt / (sc["end"] - sc["start"])))
    img._hud = ("Time outside", hud_time(t_out), "frostbite risk ~10 min")
    img._hud2 = ("Wind chill", "-57°F", "5 mph breeze")
    return img

def scene_mailbox(T, lt, sc):
    t2 = sentence_t(sc, 1)
    camx = MAILBOX_X - 650
    img, d = winter_bg(T, camx, snow=0.8, mailbox=False)
    mx = MAILBOX_X - camx
    lid = ease((lt - 1.3) / 0.5)
    draw_mailbox(d, mx, GROUND + 25, 1.8, lid)
    hero(d, mx - 330, GROUND + 25, 380, "point" if lt > 1.0 else "walk", T * 0.5, "happy" if lt < 2.2 else "sad", tint=0.8, shiver=0.6)
    if lt > 2.0:  # one lonely snowflake drifts out
        p = lt - 2.0
        fx_, fy_ = mx - 160 - p * 40, GROUND + 25 - 520 + p * 60 + 12 * math.sin(p * 4)
        d.ellipse([fx_ - 8, fy_ - 8, fx_ + 8, fy_ + 8], fill=(255, 255, 255, 230))
    if lt > t2 - 0.1:  # calendar page: SUNDAY
        k = ease((lt - t2 + 0.1) / 0.35); s = 0.6 + 0.4 * k
        cx, cy = 760, 600
        d.rounded_rectangle([cx - 150 * s, cy - 150 * s, cx + 150 * s, cy + 150 * s], radius=int(20 * s), fill=(250, 250, 255, int(255 * k)), outline=(20, 20, 30, int(255 * k)), width=5)
        d.rectangle([cx - 150 * s, cy - 150 * s, cx + 150 * s, cy - 75 * s], fill=(225, 55, 55, int(255 * k)))
        d.text((cx, cy - 112 * s), "SUNDAY", font=stick.F(stick.SANS_B, int(46 * s)), fill=(255, 255, 255, int(255 * k)), anchor="mm")
        d.text((cx, cy + 30 * s), "NO MAIL", font=stick.F(stick.SERIF, int(52 * s)), fill=(30, 30, 40, int(255 * k)), anchor="mm")
        d.text((cx, cy + 95 * s), "(obviously)", font=stick.F(stick.SERIF_I, int(32 * s)), fill=(90, 90, 110, int(255 * k)), anchor="mm")
    img._hud = ("Pieces of mail", "0" if lt > 1.8 else "?", "time outside: 10:00")
    return img

def scene_end(T, lt, sc):
    # cozy inside: warm wall, window showing the cold blue night
    arr = fx.gradient((70, 38, 28), (140, 80, 45))
    img = Image.fromarray(arr.astype(np.uint8)); d = ImageDraw.Draw(img, "RGBA")
    wx0, wy0, wx1, wy1 = 120, 420, 520, 820
    d.rectangle([wx0, wy0, wx1, wy1], fill=(40, 55, 110, 255))
    for x0, y0, z, ph in FLAKES[:50]:
        x = wx0 + (x0 + T * 20) % (wx1 - wx0); y = wy0 + (y0 + T * 60 * z) % (wy1 - wy0)
        d.ellipse([x - 3, y - 3, x + 3, y + 3], fill=(255, 255, 255, 200))
    d.rectangle([wx0, wy0, wx1, wy1], outline=(50, 30, 20, 255), width=14)
    d.line([((wx0 + wx1) / 2, wy0), ((wx0 + wx1) / 2, wy1)], fill=(50, 30, 20, 255), width=10)
    d.rectangle([0, GROUND + 10, W, H], fill=(95, 55, 38, 255))
    # fireplace glow right
    glow = fx.halo(160, (255, 150, 60), 120, 0.6)
    fx.paste_center(img, glow, 960, GROUND - 60, 0.8 + 0.2 * math.sin(T * 7))
    d = ImageDraw.Draw(img, "RGBA")
    # hero in a blanket on the floor, still frosty
    hx, hy = 400, GROUND + 25
    HERO.draw(d, hx, hy, 300, "sit", T, "sad", color=ltc(((150, 195, 255), (255, 255, 255)), clamp(lt / 8)))
    d.rounded_rectangle([hx - 120, hy - 190, hx + 120, hy + 5], radius=60, fill=(70, 120, 200, 255), outline=(0, 0, 0, 255), width=5)
    d.line([(hx - 100, hy - 120), (hx + 100, hy - 120)], fill=(240, 240, 255, 200), width=6)
    # buddy with cocoa, saying nothing
    bx = 760
    BUDDY.draw(d, bx, GROUND + 25, 340, "point", T, "smug")
    mx_, my_ = bx - 105, GROUND + 25 - 250
    d.rounded_rectangle([mx_ - 32, my_ - 30, mx_ + 32, my_ + 40], radius=10, fill=(235, 235, 240, 255), outline=(0, 0, 0, 255), width=4)
    for j in range(3):
        p = (T * 0.6 + j / 3) % 1
        d.line([(mx_ - 14 + j * 14 + 8 * math.sin(T * 3 + j), my_ - 40 - p * 80), (mx_ - 14 + j * 14 + 8 * math.sin(T * 3 + j + 1), my_ - 60 - p * 80)], fill=(255, 255, 255, int(160 * (1 - p))), width=4)
    img._snow = (0, 0)
    img._hud = ("Mail received", "0", "cocoa received: 1")
    t_cta = sentence_t(sc, 1) - 0.2
    if lt > t_cta: img._cta = clamp((lt - t_cta) / 0.4)
    return img

SCENE_FN = {"hook": scene_hook, "door": scene_door, "breath": scene_breath, "walk": scene_walk,
            "frost": scene_frost, "mailbox": scene_mailbox, "end": scene_end}

# ---------------------------------------------------------------- overlays (keep for every episode)
HOOK_TEXT = "What if you stepped outside at -40° in *shorts*?"
CTA_TEXT = "What should we survive *next*?"
PHRASES = [p for sc in meta for s in sc["sents"] for p in s["phrases"]]
_band = Image.new("L", (W, H), 0)
ImageDraw.Draw(_band).rounded_rectangle([60, 1150, W - 60, 1320], radius=80, fill=130)
_band = _band.filter(ImageFilter.GaussianBlur(45))
CAP_BAND = Image.merge("RGBA", [Image.new("L", (W, H), 0)] * 3 + [_band])

def caption_backing(img, T):
    for p in PHRASES:
        if p["start"] - 0.05 <= T < p["end"] + 0.25:
            img.paste(CAP_BAND, (0, 0), CAP_BAND); return

def draw_caption(d, T):
    cur = None
    for p in PHRASES:
        if p["start"] - 0.05 <= T < p["end"] + 0.25: cur = p
    if not cur: return
    a = clamp((T - cur["start"] + 0.05) / 0.12) * clamp((cur["end"] + 0.25 - T) / 0.12)
    pop = 1 + 0.14 * (1 - ease((T - cur["start"] + 0.05) / 0.22))  # scale-pop entrance (short-form text rule)
    stick.rich_text(d, cur["text"], W / 2, 1230, int(60 * pop), stick.SERIF_I, W - 180, alpha=int(255 * a), hl=RED)

KEY_TIMES = [p["start"] for p in PHRASES if "*" in p["text"]]
def punch(T):
    """Pattern interrupt: quick 4% camera punch-in on every red-keyword phrase (synced with the SFX pop)."""
    z = 0.0
    for t0 in KEY_TIMES:
        dt = T - t0
        if 0 <= dt < 0.6: z = max(z, 0.04 * math.exp(-dt * 7) * min(1, dt / 0.04))
    return z

def draw_hook(d, T):
    if T > 3.6: return
    a = clamp(T / 0.25) * clamp((3.6 - T) / 0.3)
    stick.rich_text(d, HOOK_TEXT, W / 2, 560, 86, stick.SERIF, W - 140, alpha=int(255 * a), hl=RED)

def draw_hud(d, src, lt):
    k = clamp(lt / 0.3)
    h = getattr(src, "_hud", None)
    if h: stick.hud(d, h[0], h[1], h[2], x=50, y=190, alpha=int(255 * max(k, 0.35)))
    h2 = getattr(src, "_hud2", None)
    if h2: stick.hud(d, h2[0], h2[1], h2[2], x=590, y=190, alpha=int(255 * k), vcolor=(255, 120, 120))

def draw_cta(d, k):
    stick.rich_text(d, CTA_TEXT, W / 2, 560, 80, stick.SERIF, W - 140, alpha=int(255 * k), hl=RED)
    stick.rich_text(d, "comment below", W / 2, 680, 48, stick.SERIF_I, W - 140, alpha=int(220 * k))

# ---------------------------------------------------------------- frame assembly
def scene_at(T):
    for i, s in enumerate(meta):
        if s["start"] <= T < s["end"]: return i
    return len(meta) - 1

def base_frame(i, T):
    sc = meta[i]; lt = T - sc["start"]; dur = sc["end"] - sc["start"]
    img = SCENE_FN[sc["id"]](T, lt, sc)
    sn = getattr(img, "_snow", (0, 0)); draw_snow(img, T, *sn)
    out = fx.camera(img, 1.0 + 0.05 * clamp(lt / dur) + punch(T), math.sin(T * 0.4) * 10, math.cos(T * 0.3) * 8)
    for k in ("_hud", "_hud2", "_cta"):
        if hasattr(img, k): setattr(out, k, getattr(img, k))
    return out

def frame(n):
    T = n / FPS
    i = scene_at(T); sc = meta[i]; lt = T - sc["start"]
    img = base_frame(i, T); src = img
    if i > 0 and lt < XFADE:
        img = Image.blend(base_frame(i - 1, T), img, ease(lt / XFADE))
    arr = fx.bloom(img, threshold=165, radius=26, amount=0.75)
    img = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
    caption_backing(img, T)
    d = ImageDraw.Draw(img, "RGBA")
    draw_hud(d, src, lt)
    draw_hook(d, T)
    if hasattr(src, "_cta"): draw_cta(d, src._cta)
    draw_caption(d, T)
    arr = np.asarray(img, np.float32)
    if T < 0.2: arr = arr * (T / 0.2)
    if T > TOTAL - 0.6: arr = arr * clamp((TOTAL - T) / 0.6)
    return Image.fromarray(fx.finish(arr, n))

def render_scene(i):
    sc = meta[i]
    n0 = round(sc["start"] * FPS); n1 = round(sc["end"] * FPS)
    os.makedirs("scenes", exist_ok=True)
    tmp = f"scenes/s{i:02d}.tmp.mp4"; out = f"scenes/s{i:02d}.mp4"
    p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                          "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "veryfast", "-crf", "19",
                          "-pix_fmt", "yuv420p", tmp], stdin=subprocess.PIPE)
    for n in range(n0, n1):
        p.stdin.write(frame(n).tobytes())
    p.stdin.close()
    if p.wait() == 0: os.replace(tmp, out)

if __name__ == "__main__":
    if sys.argv[1] == "test":
        for T in map(float, sys.argv[2:]):
            frame(round(T * FPS)).save(f"test_{T:.1f}.jpg", quality=85)
    else:
        for i in map(int, sys.argv[2:]): render_scene(i)
