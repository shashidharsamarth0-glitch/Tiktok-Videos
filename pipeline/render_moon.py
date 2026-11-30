"""Episode renderer: 'What if the Moon vanished tonight?' (v2 visuals).

Uses fx.py for planets, sky, bloom, grain, camera. Scene timing comes from timing.json
(written by gen_tts.py). To make a new episode: keep frame()/overlays, write new scene_*
functions and register them in SCENE_FN.
Usage: python3 render.py test 1.5 12 ...   |   python3 render.py render 0 2 4 6
"""
import json, math, sys, subprocess, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import fx
from fx import W, H, smoothstep

FPS = 30
FONT = "/usr/share/fonts/opentype/inter/InterDisplay-Black.otf"
FONT_B = "/usr/share/fonts/opentype/inter/InterDisplay-Bold.otf"
YELLOW = (255, 214, 10)
END_HOLD = 2.0
XFADE = 0.3

meta = json.load(open("timing.json"))
meta[-1]["end"] += END_HOLD
TOTAL = meta[-1]["end"]

KEYWORDS = {"moon", "vanished", "tonight?", "scariest.", "nothing", "gone.", "dark.", "stars",
            "blaze", "tides", "collapse.", "third", "confused.", "clocks", "break.", "full",
            "eclipses.", "ever", "forever.", "scary", "tilt", "wobble,", "wildly.", "comments,",
            "two.", "next?", "moonless", "second,"}

_fonts = {}
def font(size, bold=False):
    k = (size, bold)
    if k not in _fonts: _fonts[k] = ImageFont.truetype(FONT_B if bold else FONT, size)
    return _fonts[k]

def ease(x):
    x = min(max(x, 0), 1); return 1 - (1 - x) ** 3

def clamp(x, a=0.0, b=1.0): return min(max(x, a), b)

# ---------------------------------------------------------------- assets
MOON = fx.Planet("moon", 380)
EARTH = fx.Planet("earth", 330)
MOON_HALO = fx.halo(380, (190, 205, 255), 120, 0.5)
EARTH_HALO = fx.halo(330, (90, 150, 255), 150, 0.25)
STARS = fx.Stars(900, 5, 0.85)
NEB = fx.nebula(2)
NEB_RED = fx.nebula(7, (150, 30, 50), (90, 20, 70), 0.6)
SKY = fx.gradient((4, 7, 24), (16, 24, 60))
SKY_DARK = fx.gradient((1, 2, 8), (5, 7, 20))
SKY_RED = fx.gradient((14, 2, 6), (40, 6, 16))
MOON_SMALL = MOON.render(rot=0.4).resize((84, 84), Image.LANCZOS)

def make_hills():
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    xs = np.arange(0, W + 8, 8)
    for layer, (base, amp, col) in enumerate([(1600, 55, (14, 18, 40, 255)), (1660, 40, (7, 9, 22, 255)), (1730, 30, (2, 3, 10, 255))]):
        y = base + amp * np.sin(xs / (190 - layer * 40) + layer * 2) + amp * 0.5 * np.sin(xs / 47 + layer)
        d.polygon([(0, H)] + list(zip(xs, y)) + [(W, H)], fill=col)
    r = np.random.default_rng(3)
    for _ in range(140):
        x = r.uniform(0, W); y = 1700 + r.uniform(0, 190)
        d.ellipse([x - 2, y - 2, x + 2, y + 2], fill=(255, 205, 130, int(r.uniform(90, 230))))
    haze = Image.new("L", (W, H), 0)
    ImageDraw.Draw(haze).rectangle([0, 1540, W, 1680], fill=70)
    haze = haze.filter(ImageFilter.GaussianBlur(60))
    hz = Image.merge("RGBA", [Image.new("L", (W, H), c) for c in (90, 110, 200)] + [haze])
    hz.alpha_composite(img)
    return hz
HILLS = make_hills()

# moon disintegration particles sampled from the moon image
_mi = np.asarray(MOON.render(rot=0.55).resize((470, 470)), np.float32)
_ys, _xs = np.nonzero(_mi[..., 3] > 200)
_sel = np.random.default_rng(9).choice(len(_xs), 2200, replace=False)
PX = _xs[_sel] - 235.0; PY = _ys[_sel] - 235.0; PC = _mi[_ys[_sel], _xs[_sel], :3]
_pr = np.random.default_rng(10)
PV = _pr.uniform(40, 260, len(PX)); PD = _pr.uniform(0, 0.9, len(PX)); PJ = _pr.normal(0, 0.25, len(PX))

def sky(T, kind="night", neb=0.7, stars=1.0, extra=0.0, drift=None):
    base = {"night": SKY, "dark": SKY_DARK, "red": SKY_RED}[kind] if isinstance(kind, str) else kind
    arr = base + (NEB_RED if isinstance(kind, str) and kind == "red" else NEB) * neb
    img = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
    STARS.draw(img, T, stars, extra, drift or (T * 6, T * 2))
    return img

# ---------------------------------------------------------------- scenes
def scene_hook(T, lt, sc):
    dur = sc["end"] - sc["start"]
    img = sky(T, neb=0.8)
    s = 1.0 + 0.06 * lt / dur
    fx.paste_center(img, MOON_HALO, W / 2, 820, 1.0, s)
    glitch = lt > dur - 1.5 and int(lt * 30) % 6 in (0, 1, 3)
    m = MOON.render(rot=0.5 + 0.02 * T, tint=(1.25, 0.6, 0.55) if glitch else None)
    jx = np.random.default_rng(int(lt * 30)).integers(-30, 30) if glitch else 0
    fx.paste_center(img, m, W / 2 + jx, 820, 0.6 if glitch else 1.0, s)
    img.paste(HILLS, (0, 0), HILLS)
    if lt < 3.3:
        k = ease(lt / 0.35)
        d = ImageDraw.Draw(img)
        f = font(int(92 * (0.75 + 0.25 * k)))
        d.text((W / 2, 300), "WHAT IF THE MOON", font=f, fill="white", stroke_width=9, stroke_fill="black", anchor="mm")
        d.text((W / 2, 415), "VANISHED TONIGHT?", font=f, fill=YELLOW, stroke_width=9, stroke_fill="black", anchor="mm")
    img._chroma = 9 if glitch else 0
    return img

def scene_sec(T, lt, sc):
    dur = sc["end"] - sc["start"]
    img = sky(T, neb=0.8)
    fade_start = dur - 2.8
    q = lt - fade_start
    a = 1 - clamp(q / 0.5)
    cx, cy, sc_ = W / 2, 700, 0.62
    fx.paste_center(img, MOON_HALO, cx, cy, a, sc_)
    if a > 0: fx.paste_center(img, MOON.render(rot=0.55), cx, cy, a, sc_)
    d = ImageDraw.Draw(img, "RGBA")
    if q < 0.3:
        top, bot = cy + 250, 1590
        d.line([cx, top, cx, bot], fill=(255, 240, 200, 50), width=6)
        for i in range(5):
            p = ((lt * 0.55) + i / 5) % 1
            y = top + p * (bot - top)
            for rr, al in ((26, 40), (14, 90), (6, 255)):
                d.ellipse([cx - rr, y - rr, cx + rr, y + rr], fill=(255, 236, 180, al))
        d.text((cx + 70, 1120), "1.3 SEC", font=font(70), fill=YELLOW, stroke_width=8, stroke_fill="black", anchor="lm")
        d.text((cx + 72, 1185), "light travel time", font=font(38, True), fill=(220, 225, 255), stroke_width=5, stroke_fill="black", anchor="lm")
    if q > 0:
        t2 = q - PD
        vis = t2 > 0
        ang = np.arctan2(PY, PX) + PJ
        dist = np.hypot(PX, PY) + PV * np.clip(t2, 0, None) * (1 + 0.4 * np.clip(t2, 0, None))
        x = cx + np.cos(ang) * dist; y = cy + np.sin(ang) * dist + 30 * np.clip(t2, 0, None) ** 2
        al = np.clip(1 - t2 / 2.0, 0, 1)
        for i in np.nonzero(vis & (al > 0.02))[0]:
            c = PC[i]; r = 2.5
            d.ellipse([x[i] - r, y[i] - r, x[i] + r, y[i] + r], fill=(int(c[0]), int(c[1]), int(c[2]), int(255 * al[i])))
        # unbroken remainder
        rem = (~vis)
        for i in np.nonzero(rem)[0][::2]:
            c = PC[i]; xx = cx + PX[i]; yy = cy + PY[i]
            d.rectangle([xx - 2, yy - 2, xx + 2, yy + 2], fill=(int(c[0]), int(c[1]), int(c[2]), 255))
    img.paste(HILLS, (0, 0), HILLS)
    return img

def scene_hour(T, lt, sc):
    dur = sc["end"] - sc["start"]
    k = ease(lt / (dur * 0.7))
    base = SKY * (1 - k) + SKY_DARK * k
    img = sky(T, base, neb=0.7 + 1.1 * k, stars=0.8 + 0.7 * k, extra=k)
    d = ImageDraw.Draw(img, "RGBA")
    # shooting star
    st = lt - 2.2
    if 0 < st < 0.7:
        x0, y0 = 900 - st * 900, 250 + st * 380
        for j in range(20):
            d.line([x0 + j * 9, y0 - j * 3.8, x0 + (j + 1) * 9, y0 - (j + 1) * 3.8], fill=(255, 255, 255, int(230 * (1 - j / 20) * (1 - st / 0.7))), width=4)
    img.paste(HILLS, (0, 0), HILLS)
    # moonlight meter
    v = 1 - k
    d = ImageDraw.Draw(img, "RGBA")
    d.rounded_rectangle([190, 560, 890, 610], radius=25, fill=(255, 255, 255, 30), outline=(255, 255, 255, 140), width=3)
    if v > 0.01: d.rounded_rectangle([196, 566, 196 + 688 * v, 604], radius=20, fill=(255, 230, 140, 230))
    d.text((W / 2, 510), f"MOONLIGHT  {int(round(v * 100))}%", font=font(58), fill="white", stroke_width=7, stroke_fill="black", anchor="mm")
    return img

def scene_tide(T, lt, sc):
    dur = sc["end"] - sc["start"]
    img = sky(T, "dark", neb=1.6, stars=1.4, extra=1)
    k = ease((lt - 0.6) / (dur * 0.6))
    level = 1080 + k * 330
    d = ImageDraw.Draw(img, "RGBA")
    # exposed wet sand + rocks
    sand = np.linspace(0, 1, H - 1000)[:, None]
    sand_img = Image.fromarray(np.clip(np.broadcast_to((np.array([62, 50, 40]) * (1 - sand[..., None] * 0.5)), (H - 1000, W, 3)), 0, 255).astype(np.uint8)).convert("RGBA")
    sm = Image.new("L", (W, H - 1000), 0)
    ImageDraw.Draw(sm).polygon([(0, H)] + [(x, 40 + 35 * math.sin(x / 210 + 1) + 15 * math.sin(x / 70)) for x in range(0, W + 20, 20)] + [(W, H)], fill=255)
    img.paste(sand_img, (0, 1000), sm)
    d = ImageDraw.Draw(img, "RGBA")
    for rx, ry, rw in ((160, 1190, 120), (430, 1240, 80), (780, 1210, 150), (980, 1260, 90)):
        d.ellipse([rx - rw, ry - rw * 0.45, rx + rw, ry + rw * 0.45], fill=(28, 24, 22, 255))
    # water body
    water = Image.new("RGBA", (W, H), (0, 0, 0, 0)); wd = ImageDraw.Draw(water)
    pts = [(0, H)] + [(x, level + 14 * math.sin(x / 95 + T * 1.7) + 6 * math.sin(x / 31 - T * 2.4)) for x in range(0, W + 12, 12)] + [(W, H)]
    wd.polygon(pts, fill=(255, 255, 255, 255))
    grad = np.linspace(0, 1, H)[:, None]
    wcol = np.broadcast_to(np.array([8, 38, 90]) * (1 - grad[..., None]) * 0.6 + np.array([4, 18, 48]), (H, W, 3))
    wimg = Image.fromarray(np.clip(wcol, 0, 255).astype(np.uint8)).convert("RGBA"); wimg.putalpha(water.getchannel("A"))
    img.paste(wimg, (0, 0), wimg)
    d = ImageDraw.Draw(img, "RGBA")
    r = np.random.default_rng(4)
    for i in range(70):  # star glints on water
        x = r.uniform(0, W); y = level + 40 + r.uniform(0, H - level - 60)
        a = int(120 * (0.5 + 0.5 * math.sin(T * 3 + i)))
        d.line([x - 10, y, x + 10, y], fill=(200, 220, 255, a), width=2)
    for j in range(3):  # foam line
        y0 = level + j * 6
        d.line([(x, y0 + 14 * math.sin(x / 95 + T * 1.7) + 6 * math.sin(x / 31 - T * 2.4)) for x in range(0, W + 12, 12)], fill=(220, 235, 255, 140 - j * 40), width=3)
    # gauge
    gx, gy0, gy1 = 150, 620, 1040
    frac = 1 - 0.67 * k
    d.rounded_rectangle([gx - 40, gy0, gx + 40, gy1], radius=30, fill=(255, 255, 255, 25), outline=(255, 255, 255, 200), width=5)
    d.rounded_rectangle([gx - 27, gy1 - 13 - (gy1 - gy0 - 26) * frac, gx + 27, gy1 - 13], radius=20, fill=(80, 180, 255, 240))
    d.text((gx, gy0 - 50), "TIDE", font=font(48), fill="white", stroke_width=6, stroke_fill="black", anchor="mm")
    d.text((gx + 70, gy1 - 13 - (gy1 - gy0 - 26) * frac), f"{int(round(frac * 100))}%", font=font(66), fill=YELLOW, stroke_width=7, stroke_fill="black", anchor="lm")
    return img

def scene_week(T, lt, sc):
    img = sky(T, "dark", neb=1.4, stars=1.2, extra=1)
    d = ImageDraw.Draw(img, "RGBA")
    # beach
    d.rectangle([0, 1430, W, H], fill=(10, 22, 44, 255))
    d.polygon([(0, 1520)] + [(x, 1520 + 18 * math.sin(x / 140 + T * 0.8)) for x in range(0, W + 20, 20)] + [(W, H), (0, H)], fill=(52, 44, 36, 255))
    # lost hatchlings wandering the wrong way
    r = np.random.default_rng(11)
    for i in range(26):
        px, py = r.uniform(80, W - 80), r.uniform(1580, 1850)
        f1, f2 = r.uniform(0.3, 0.9, 2); ph = r.uniform(0, 6, 2)
        x = px + 110 * math.sin(T * f1 + ph[0]); y = py + 40 * math.sin(T * f2 + ph[1])
        ang = math.atan2(40 * f2 * math.cos(T * f2 + ph[1]), 110 * f1 * math.cos(T * f1 + ph[0]))
        hx, hy = x + 16 * math.cos(ang), y + 16 * math.sin(ang)
        d.ellipse([x - 13, y - 9, x + 13, y + 9], fill=(30, 26, 20, 255), outline=(120, 255, 170, 120), width=2)
        d.ellipse([hx - 6, hy - 6, hx + 6, hy + 6], fill=(30, 26, 20, 255))
    # broken clock with glow
    cx, cy, R = W / 2, 760, 250
    glow = Image.new("L", (W, H), 0); ImageDraw.Draw(glow).ellipse([cx - R, cy - R, cx + R, cy + R], outline=255, width=18)
    glow = glow.filter(ImageFilter.GaussianBlur(22))
    gl_ = Image.merge("RGBA", [Image.new("L", (W, H), c) for c in (120, 160, 255)] + [glow]); img.paste(gl_, (0, 0), gl_)
    d = ImageDraw.Draw(img, "RGBA")
    d.ellipse([cx - R, cy - R, cx + R, cy + R], fill=(14, 18, 40, 235), outline=(235, 240, 255, 255), width=10)
    for i in range(12):
        a = i / 12 * 6.283
        d.line([cx + math.cos(a) * R * 0.8, cy + math.sin(a) * R * 0.8, cx + math.cos(a) * R * 0.93, cy + math.sin(a) * R * 0.93], fill="white", width=8)
    a1 = T * 3.1 + 2 * math.sin(T * 5.3); a2 = -T * 7.7 + 1.5 * math.sin(T * 3.9)
    d.line([cx, cy, cx + math.cos(a1) * R * 0.5, cy + math.sin(a1) * R * 0.5], fill=YELLOW, width=18)
    d.line([cx, cy, cx + math.cos(a2) * R * 0.78, cy + math.sin(a2) * R * 0.78], fill=(255, 80, 80), width=10)
    d.ellipse([cx - 18, cy - 18, cx + 18, cy + 18], fill="white")
    d.line([(cx - 60, cy - R + 8), (cx - 20, cy - 120), (cx - 75, cy - 60), (cx - 10, cy + 10)], fill=(255, 255, 255, 210), width=5)
    return img

def scene_year(T, lt, sc):
    dur = sc["end"] - sc["start"]
    img = sky(T, "dark", neb=1.3, stars=1.1, extra=1)
    months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"]
    d = ImageDraw.Draw(img, "RGBA")
    for i, m in enumerate(months):
        r_, c = divmod(i, 3)
        x = 210 + c * 330; y = 560 + r_ * 180
        tg = 0.5 + i * (dur * 0.5 / 12)
        k = clamp((lt - tg) / 0.35)
        d.rounded_rectangle([x - 145, y - 78, x + 145, y + 78], radius=24, fill=(255, 255, 255, 26), outline=(255, 255, 255, 80), width=2)
        d.text((x - 115, y), m, font=font(46, True), fill=(255, 255, 255, 235), anchor="lm")
        mx = x + 78
        if k < 1:
            fx.paste_center(img, MOON_SMALL, mx, y, 1 - k)
        if k > 0:
            d = ImageDraw.Draw(img, "RGBA")
            for a in range(0, 360, 30):
                d.arc([mx - 42, y - 42, mx + 42, y + 42], a, a + 18, fill=(255, 90, 90, int(255 * k)), width=5)
            d.line([mx - 26, y - 26, mx + 26, y + 26], fill=(255, 90, 90, int(255 * k)), width=7)
        d = ImageDraw.Draw(img, "RGBA")
    return img

def scene_million(T, lt, sc):
    pulse = 0.5 + 0.5 * math.sin(lt * 3.5)
    img = sky(T, "red", neb=0.8 + 0.5 * pulse, stars=0.9, extra=1)
    tilt = 23.5 + 22 * math.sin(lt * 0.9) * math.sin(lt * 0.37 + 0.6) + 9 * math.sin(lt * 2.3)
    if lt < 1.6: tilt = 23.5
    cx, cy = W / 2, 880
    fx.paste_center(img, EARTH_HALO, cx, cy)
    e = EARTH.render(rot=lt * 0.5, tilt=math.radians(tilt), cloud_rot=lt * 0.58, light=(-0.6, 0.25, 0.75))
    fx.paste_center(img, e, cx, cy)
    d = ImageDraw.Draw(img, "RGBA")
    a = math.radians(tilt); L = 440
    d.line([cx, cy - 420, cx, cy + 420], fill=(255, 255, 255, 60), width=3)
    for w_, al in ((14, 50), (6, 255)):
        d.line([cx - math.sin(a) * L, cy - math.cos(a) * L, cx + math.sin(a) * L, cy + math.cos(a) * L], fill=(255, 120, 120, al) if abs(tilt - 23.5) > 5 else (255, 255, 255, al), width=w_)
    col = (255, 100, 100) if abs(tilt - 23.5) > 5 else (255, 255, 255)
    d.text((W / 2, 1530), f"EARTH'S TILT: {tilt:4.1f}°", font=font(74), fill=col, stroke_width=8, stroke_fill="black", anchor="mm")
    img._shake = 18 * (1 - lt / 0.6) if lt < 0.6 else 0
    return img

def scene_cta(T, lt, sc):
    img = sky(T, neb=0.8)
    k = ease(lt / 1.6)
    y = 1250 - 480 * k
    fx.paste_center(img, MOON_HALO, W / 2, y, k, 0.6)
    fx.paste_center(img, MOON.render(rot=0.5 + 0.02 * T), W / 2, y, 0.3 + 0.7 * k, 0.6)
    img.paste(HILLS, (0, 0), HILLS)
    d = ImageDraw.Draw(img)
    d.text((W / 2, 380), "PART 2?", font=font(130), fill=YELLOW, stroke_width=11, stroke_fill="black", anchor="mm")
    if lt > 1.2:
        bob = 14 * math.sin(lt * 6)
        d.text((W / 2, 1560), "COMMENT YOUR WHAT IF", font=font(64), fill="white", stroke_width=7, stroke_fill="black", anchor="mm")
        yy = 1650 + bob
        d.polygon([(W / 2 - 40, yy), (W / 2 + 40, yy), (W / 2, yy + 50)], fill=YELLOW)
    return img

SCENE_FN = {"hook": scene_hook, "sec": scene_sec, "hour": scene_hour, "tide": scene_tide,
            "week": scene_week, "year": scene_year, "million": scene_million, "cta": scene_cta}

# ---------------------------------------------------------------- overlays
def caption_words():
    words = []
    for sc in meta:
        for s in sc["sents"]:
            ws = s["text"].split()
            total = sum(len(w) + 1.5 for w in ws)
            t = s["start"]; dur = s["end"] - s["start"]
            for w in ws:
                L = (len(w) + 1.5) / total * dur
                words.append([t, t + L, w]); t += L
    chunks, cur = [], []
    for w in words:
        cur.append(w)
        if len(cur) >= 3 or w[2][-1] in ".?,!":
            chunks.append(cur); cur = []
    if cur: chunks.append(cur)
    return chunks
CHUNKS = caption_words()

def draw_caption(img, T):
    cur = None
    for c in CHUNKS:
        if c[0][0] <= T < c[-1][1] + 0.1: cur = c
    if not cur: return
    k = ease((T - cur[0][0]) / 0.12)
    size = int(92 * (0.86 + 0.14 * k))
    f = font(size)
    d = ImageDraw.Draw(img, "RGBA")
    sp = d.textlength(" ", font=f)
    ws = [(w[2].upper(), d.textlength(w[2].upper(), font=f), w) for w in cur]
    lines = [[]]; lw = 0
    for item in ws:
        if lw + item[1] > W - 170 and lines[-1]: lines.append([]); lw = 0
        lines[-1].append(item); lw += item[1] + sp
    y0 = 1290 - (len(lines) - 1) * size * 0.6
    for li, line in enumerate(lines):
        lw = sum(i[1] for i in line) + sp * (len(line) - 1)
        x = W / 2 - lw / 2; y = y0 + li * size * 1.18
        for word, wd, w in line:
            active = w[0] <= T < w[1] + 0.05
            key = w[2].lower().strip('"') in KEYWORDS
            if active:
                d.rounded_rectangle([x - 14, y - size * 0.62, x + wd + 14, y + size * 0.58], radius=18, fill=(255, 214, 10, 255))
                d.text((x, y), word, font=f, fill=(15, 15, 20), anchor="lm")
            else:
                d.text((x + 4, y + 6), word, font=f, fill=(0, 0, 0, 140), anchor="lm")
                d.text((x, y), word, font=f, fill=YELLOW if key else (255, 255, 255), stroke_width=10, stroke_fill=(0, 0, 0), anchor="lm")
            x += wd + sp

def draw_title(img, sc, T):
    if not sc["title"]: return
    lt = T - sc["start"]; k = ease(lt / 0.4)
    d = ImageDraw.Draw(img, "RGBA")
    red = sc["id"] == "million"
    f = font(100 if len(sc["title"]) < 16 else 74)
    tw = d.textlength(sc["title"], font=f)
    y = 360 - (1 - k) * 90; pad = 40
    box = [W / 2 - tw / 2 - pad, y - 76, W / 2 + tw / 2 + pad, y + 76]
    d.rounded_rectangle([box[0] + 6, box[1] + 10, box[2] + 6, box[3] + 10], radius=34, fill=(0, 0, 0, 120))
    d.rounded_rectangle(box, radius=34, fill=(225, 35, 55, 255) if red else (255, 255, 255, 255))
    d.text((W / 2, y + 2), sc["title"], font=f, fill="white" if red else (12, 12, 24), anchor="mm")

def draw_progress(img, T):
    d = ImageDraw.Draw(img, "RGBA")
    d.rectangle([0, 0, W, 14], fill=(255, 255, 255, 60))
    d.rectangle([0, 0, int(W * T / TOTAL), 14], fill=YELLOW)

# ---------------------------------------------------------------- frame assembly
def scene_at(T):
    for i, s in enumerate(meta):
        if s["start"] <= T < s["end"]: return i
    return len(meta) - 1

def base_frame(i, T):
    sc = meta[i]; lt = T - sc["start"]
    img = SCENE_FN[sc["id"]](T, lt, sc)
    dur = sc["end"] - sc["start"]
    z = 1.0 + 0.035 * clamp(lt / dur) + (0.07 * (1 - ease(lt / 0.35)) if sc["id"] != "hook" else 0)
    sh = getattr(img, "_shake", 0); ch = getattr(img, "_chroma", 0)
    dx = math.sin(T * 0.4) * 10 + (np.random.default_rng(int(T * 30)).uniform(-sh, sh) if sh else 0)
    dy = math.cos(T * 0.3) * 8
    out = fx.camera(img.convert("RGB"), z, dx, dy)
    out._chroma = ch
    return out

def frame(n):
    T = n / FPS
    i = scene_at(T); sc = meta[i]; lt = T - sc["start"]
    img = base_frame(i, T)
    ch = img._chroma
    if i > 0 and lt < XFADE:
        prev = base_frame(i - 1, T)
        img = Image.blend(prev, img, ease(lt / XFADE))
    arr = fx.bloom(img, threshold=170, radius=22, amount=0.55)
    if ch: arr = fx.chroma(arr, ch)
    img = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
    draw_title(img, sc, T)
    draw_caption(img, T)
    draw_progress(img, T)
    arr = np.asarray(img, np.float32)
    if 0 < lt < 0.1 and i > 0:
        arr = arr + 90 * (1 - lt / 0.1)
    if T < 0.2: arr = arr * (T / 0.2)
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
