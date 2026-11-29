import json, math, sys, subprocess, os, random
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H, FPS = 1080, 1920, 30
FONT = "/usr/share/fonts/opentype/inter/InterDisplay-Black.otf"
FONT_B = "/usr/share/fonts/opentype/inter/InterDisplay-Bold.otf"
YELLOW = (255, 214, 10)
END_HOLD = 2.0

meta = json.load(open("timing.json"))
meta[-1]["end"] += END_HOLD
TOTAL = meta[-1]["end"]

KEYWORDS = {"moon", "vanished", "tonight?", "scariest.", "nothing", "gone.", "dark.", "stars",
            "blaze", "tides", "collapse.", "third", "confused.", "clocks", "break.", "full",
            "eclipses.", "ever", "forever.", "scary", "tilt", "wobble,", "wildly.", "comments,",
            "part", "two.", "next?", "moonless", "second,", "second"}

rng = np.random.default_rng(7)
fonts = {}
def font(size, bold=False):
    key = (size, bold)
    if key not in fonts:
        fonts[key] = ImageFont.truetype(FONT_B if bold else FONT, size)
    return fonts[key]

def ease(x):
    x = min(max(x, 0), 1)
    return 1 - (1 - x) ** 3

def clamp(x, a=0, b=1):
    return min(max(x, a), b)

# ---------- precomputed layers ----------
yy = np.linspace(0, 1, H)[:, None]
def gradient(top, bottom):
    top = np.array(top, float); bottom = np.array(bottom, float)
    g = top + (bottom - top) * yy
    return np.repeat(g[:, None, :], W, axis=1).reshape(H, W, 3)
BG_NIGHT = gradient((6, 10, 32), (14, 22, 58))
BG_DARK = gradient((1, 2, 8), (4, 6, 18))
BG_RED = gradient((20, 2, 6), (50, 8, 18))

# stars
NS = 650
star_x = rng.uniform(0, W, NS); star_y = rng.uniform(0, H * 0.82, NS)
star_b = rng.uniform(0.25, 1, NS) ** 2; star_p = rng.uniform(0, 6.28, NS)
star_s = rng.choice([1, 1, 1, 2, 2, 3], NS)
star_extra = rng.uniform(0, 1, NS)  # threshold for appearing when sky darkens

def milky_way():
    small = rng.normal(0, 1, (96, 54))
    img = Image.fromarray(np.uint8(np.clip((small + 2) * 40, 0, 255))).resize((W, H), Image.BICUBIC)
    img = img.filter(ImageFilter.GaussianBlur(40))
    a = np.asarray(img, float) / 255
    X, Y = np.meshgrid(np.arange(W), np.arange(H))
    d = np.abs((Y - 0.9 * X - 350)) / 260
    band = np.exp(-d ** 2) * a
    col = np.array([150, 160, 230], float)
    return band[..., None] * col[None, None, :]
MILKY = milky_way()

def make_moon(R=420):
    S = 2 * R
    X, Y = np.meshgrid(np.arange(S) - R + 0.5, np.arange(S) - R + 0.5)
    r = np.sqrt(X ** 2 + Y ** 2) / R
    inside = r <= 1
    base = np.full((S, S), 205.0)
    # large maria
    for _ in range(9):
        cx, cy = rng.uniform(-0.6, 0.6, 2) * R; rr = rng.uniform(0.15, 0.38) * R
        d = np.sqrt((X - cx) ** 2 + (Y - cy) ** 2) / rr
        base -= 55 * np.exp(-d ** 4)
    # craters
    for _ in range(140):
        cx, cy = rng.uniform(-1, 1, 2) * R; rr = rng.uniform(0.01, 0.09) * R
        d = np.sqrt((X - cx) ** 2 + (Y - cy) ** 2) / rr
        base -= 30 * (d < 1) * (1 - d ** 2)
        base += 18 * np.exp(-((d - 1.05) / 0.12) ** 2)
    n = np.asarray(Image.fromarray(np.uint8(rng.uniform(0, 255, (S // 8, S // 8)))).resize((S, S), Image.BICUBIC), float)
    base += (n - 128) * 0.12
    limb = np.sqrt(np.clip(1 - r ** 2, 0, 1)) ** 0.35
    v = np.clip(base * limb, 0, 255)
    rgb = np.stack([v * 1.0, v * 0.98, v * 0.92], -1)
    alpha = np.clip((1 - r) * R * 0.8, 0, 1) * 255
    moon = Image.fromarray(np.uint8(np.dstack([rgb, alpha])), "RGBA")
    # glow
    G = int(S * 1.9)
    gl = Image.new("L", (G, G), 0)
    ImageDraw.Draw(gl).ellipse([G / 2 - R * 1.05, G / 2 - R * 1.05, G / 2 + R * 1.05, G / 2 + R * 1.05], fill=110)
    gl = gl.filter(ImageFilter.GaussianBlur(R * 0.35))
    glow = Image.merge("RGBA", [Image.new("L", (G, G), 200), Image.new("L", (G, G), 215), Image.new("L", (G, G), 255), gl])
    return moon, glow
MOON, GLOW = make_moon()

def make_earth(R=330):
    S = 2 * R
    X, Y = np.meshgrid(np.arange(S) - R + 0.5, np.arange(S) - R + 0.5)
    r = np.sqrt(X ** 2 + Y ** 2) / R
    n = np.asarray(Image.fromarray(np.uint8(rng.uniform(0, 255, (14, 14)))).resize((S, S), Image.BICUBIC), float)
    n2 = np.asarray(Image.fromarray(np.uint8(rng.uniform(0, 255, (40, 40)))).resize((S, S), Image.BICUBIC), float)
    land = (n * 0.75 + n2 * 0.25) > 150
    rgb = np.zeros((S, S, 3)); rgb[:] = (20, 80, 190)
    rgb[land] = (40, 140, 70)
    ice = np.abs(Y / R) > 0.8 + 0.12 * (n2 / 255 - 0.5)
    rgb[ice] = (235, 240, 250)
    shade = np.clip(0.25 + 0.9 * (1 - ((X / R + 0.5) ** 2 + (Y / R + 0.4) ** 2) * 0.45), 0.15, 1.1)
    rgb = np.clip(rgb * shade[..., None], 0, 255)
    atm = np.exp(-((r - 1) / 0.05) ** 2)
    rgb = np.clip(rgb + atm[..., None] * np.array([25, 60, 140]), 0, 255)
    alpha = np.clip((1.04 - r) * R, 0, 1) * 255
    return Image.fromarray(np.uint8(np.dstack([rgb, alpha])), "RGBA")
EARTH = make_earth()

# hills silhouette
def hills():
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    xs = np.arange(0, W + 10, 10)
    y1 = 1640 + 40 * np.sin(xs / 170) + 25 * np.sin(xs / 61 + 1)
    d.polygon([(0, H)] + list(zip(xs, y1)) + [(W, H)], fill=(4, 6, 14, 255))
    # city lights
    for _ in range(90):
        x = rng.uniform(0, W); y = 1700 + rng.uniform(0, 200)
        d.rectangle([x, y, x + 3, y + 3], fill=(255, 200, 120, int(rng.uniform(80, 220))))
    return img
HILLS = hills()

# ---------- drawing helpers ----------
def to_img(arr):
    return Image.fromarray(np.uint8(np.clip(arr, 0, 255)), "RGB")

def draw_stars(img, t, bright=1.0, extra=0.0):
    d = ImageDraw.Draw(img)
    tw = 0.65 + 0.35 * np.sin(t * 2.2 + star_p)
    for i in range(NS):
        vis = 1.0 if star_extra[i] < 0.55 else clamp((extra - (star_extra[i] - 0.55) / 0.45) * 3)
        b = star_b[i] * tw[i] * bright * vis
        if b < 0.03: continue
        c = int(255 * clamp(b))
        s = star_s[i] * (1 + 0.5 * extra * (star_b[i] > 0.6))
        x, y = star_x[i], star_y[i]
        d.ellipse([x - s, y - s, x + s, y + s], fill=(c, c, min(255, c + 20)))

def paste_moon(img, cx, cy, scale, alpha=1.0, tint=None):
    if alpha <= 0.01: return
    g = GLOW.resize((int(GLOW.width * scale), int(GLOW.height * scale)), Image.BILINEAR)
    m = MOON.resize((int(MOON.width * scale), int(MOON.height * scale)), Image.BILINEAR)
    if tint is not None:
        r, gg, b, a = m.split()
        arr = np.asarray(m.convert("RGB"), float) * np.array(tint)[None, None, :]
        m = Image.fromarray(np.uint8(np.clip(arr, 0, 255))).convert("RGBA"); m.putalpha(a)
    if alpha < 1:
        for layer in (g, m):
            a = layer.getchannel("A").point(lambda v: int(v * alpha)); layer.putalpha(a)
    img.paste(g, (int(cx - g.width / 2), int(cy - g.height / 2)), g)
    img.paste(m, (int(cx - m.width / 2), int(cy - m.height / 2)), m)

def text_center(d, xy, s, f, fill=(255, 255, 255), stroke=10, sfill=(0, 0, 0), anchor="mm"):
    d.text(xy, s, font=f, fill=fill, stroke_width=stroke, stroke_fill=sfill, anchor=anchor)

# ---------- captions ----------
def caption_chunks():
    chunks = []
    for sc in meta:
        for s in sc["sents"]:
            words = s["text"].split()
            groups = []; cur = []
            for w in words:
                cur.append(w)
                if len(cur) >= 3 or w[-1] in ".?,!":
                    groups.append(cur); cur = []
            if cur: groups.append(cur)
            total = sum(len(" ".join(g)) + 2 for g in groups)
            t = s["start"]; dur = s["end"] - s["start"]
            for g in groups:
                L = (len(" ".join(g)) + 2) / total * dur
                chunks.append((t, t + L, g)); t += L
    return chunks
CHUNKS = caption_chunks()

def draw_caption(img, T):
    cur = None
    for c in CHUNKS:
        if c[0] <= T < c[1] + 0.12: cur = c
    if not cur: return
    st, en, words = cur
    k = ease((T - st) / 0.12)
    size = int(92 * (0.85 + 0.15 * k))
    f = font(size)
    d = ImageDraw.Draw(img)
    words_up = [w.upper() for w in words]
    widths = [d.textlength(w + " ", font=f) for w in words_up]
    total = sum(widths) - d.textlength(" ", font=f)
    lines = [[]]; lw = 0
    for w, wd in zip(words_up, widths):
        if lw + wd > W - 160 and lines[-1]:
            lines.append([]); lw = 0
        lines[-1].append((w, wd)); lw += wd
    y0 = 1290 - (len(lines) - 1) * size * 0.6
    for li, line in enumerate(lines):
        lw = sum(wd for _, wd in line) - d.textlength(" ", font=f)
        x = W / 2 - lw / 2
        for w, wd in line:
            key = w.lower().strip('"')
            col = YELLOW if key in KEYWORDS else (255, 255, 255)
            d.text((x, y0 + li * size * 1.15), w, font=f, fill=col, stroke_width=11, stroke_fill=(0, 0, 0), anchor="lm")
            x += wd

def draw_title(img, sc, T):
    if not sc["title"]: return
    lt = T - sc["start"]
    d = ImageDraw.Draw(img)
    k = ease(lt / 0.35)
    f = font(104 if len(sc["title"]) < 16 else 78)
    y = 360 - (1 - k) * 80
    # pill behind
    tw = d.textlength(sc["title"], font=f)
    pad = 36
    d.rounded_rectangle([W / 2 - tw / 2 - pad, y - 78, W / 2 + tw / 2 + pad, y + 78], radius=30,
                        fill=(220, 30, 50) if sc["id"] == "million" else (255, 255, 255))
    d.text((W / 2, y), sc["title"], font=f, fill=(255, 255, 255) if sc["id"] == "million" else (10, 10, 20), anchor="mm")

def draw_progress(img, T):
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, W, 14], fill=(255, 255, 255, 60))
    d.rectangle([0, 0, int(W * T / TOTAL), 14], fill=YELLOW)

# ---------- scenes ----------
def scene_hook(T, lt, sc):
    img = to_img(BG_NIGHT + MILKY * 0.25)
    draw_stars(img, T, 0.8)
    dur = sc["end"] - sc["start"]
    s = 0.85 + 0.12 * lt / dur
    glitch = lt > dur - 1.4 and int(lt * 30) % 7 in (0, 3)
    jx = rng.integers(-25, 25) if glitch else 0
    paste_moon(img, W / 2 + jx, 820, s, 0.55 if glitch else 1.0, tint=(1.1, 0.55, 0.5) if glitch else None)
    img.paste(HILLS, (0, 0), HILLS)
    d = ImageDraw.Draw(img)
    k = ease(lt / 0.3)
    if lt < 3.2:
        text_center(d, (W / 2, 300), "WHAT IF THE MOON", font(int(88 * (0.7 + 0.3 * k))), stroke=8)
        text_center(d, (W / 2, 410), "VANISHED TONIGHT?", font(int(88 * (0.7 + 0.3 * k))), fill=YELLOW, stroke=8)
    return img

def scene_sec(T, lt, sc):
    img = to_img(BG_NIGHT + MILKY * 0.3)
    draw_stars(img, T, 0.85)
    dur = sc["end"] - sc["start"]
    fade_start = dur - 2.6
    a = 1 - clamp((lt - fade_start) / 1.4)
    paste_moon(img, W / 2, 700, 0.62, a)
    d = ImageDraw.Draw(img)
    # light travel dots moon -> earth
    if a > 0.05:
        for i in range(14):
            p = ((lt * 0.75) + i / 14) % 1
            y = 700 + 260 + p * 640
            d.ellipse([W / 2 - 7, y - 7, W / 2 + 7, y + 7], fill=(255, 240, 180, int(255 * a)))
        text_center(d, (W / 2 + 230, 1060), "1.3 SEC", font(64), fill=YELLOW, stroke=7)
    # dissolve particles
    if lt > fade_start:
        pr = np.random.default_rng(3)
        q = lt - fade_start
        for i in range(260):
            ang = pr.uniform(0, 6.28); sp = pr.uniform(60, 420)
            r0 = pr.uniform(0, 250)
            x = W / 2 + math.cos(ang) * (r0 + sp * q); y = 700 + math.sin(ang) * (r0 + sp * q)
            al = clamp(1 - q / 2.2)
            c = int(220 * al)
            rr = pr.uniform(2, 6)
            d.ellipse([x - rr, y - rr, x + rr, y + rr], fill=(c, c, c))
    img.paste(HILLS, (0, 0), HILLS)
    return img

def scene_hour(T, lt, sc):
    dur = sc["end"] - sc["start"]
    k = ease(lt / (dur * 0.7))
    bg = BG_NIGHT * (1 - k) + BG_DARK * k + MILKY * (0.3 + 0.9 * k)
    img = to_img(bg)
    draw_stars(img, T, 0.8 + 0.6 * k, extra=k)
    # hills with city lights dimmed (keep)
    img.paste(HILLS, (0, 0), HILLS)
    d = ImageDraw.Draw(img)
    text_center(d, (W / 2, 560), "MOONLIGHT: 0%", font(70), fill=(255, 255, 255), stroke=7)
    return img

def scene_tide(T, lt, sc):
    img = to_img(BG_DARK + MILKY * 0.6)
    draw_stars(img, T, 1.1, extra=1)
    dur = sc["end"] - sc["start"]
    k = ease((lt - 0.6) / (dur * 0.6))
    level = 1080 + k * 330  # water drops
    d = ImageDraw.Draw(img, "RGBA")
    # rocks / shore revealed
    d.polygon([(0, 1200), (180, 1150), (330, 1230), (520, 1180), (760, 1260), (W, 1210), (W, H), (0, H)], fill=(40, 34, 30, 255))
    for layer in range(4):
        pts = [(0, H)]
        for x in range(0, W + 20, 20):
            y = level + layer * 40 + 18 * math.sin(x / 90 + T * (1.6 + layer * 0.4)) + 8 * math.sin(x / 33 - T * 2)
            pts.append((x, y))
        pts.append((W, H))
        col = (10 + layer * 6, 40 + layer * 14, 110 + layer * 20, 255)
        d.polygon(pts, fill=col)
    # gauge
    gx, gy0, gy1 = 140, 640, 1060
    d.rounded_rectangle([gx - 34, gy0, gx + 34, gy1], radius=20, outline=(255, 255, 255, 230), width=6)
    frac = 1 - 0.67 * k
    d.rounded_rectangle([gx - 22, gy1 - 12 - (gy1 - gy0 - 24) * frac, gx + 22, gy1 - 12], radius=12, fill=(80, 170, 255, 255))
    text_center(d, (gx, gy0 - 50), "TIDE", font(50), stroke=6)
    text_center(d, (gx + 150, gy1 - 12 - (gy1 - gy0 - 24) * frac), f"{int(round(frac*100))}%", font(64), fill=YELLOW, stroke=7)
    return img

def scene_week(T, lt, sc):
    img = to_img(BG_DARK + MILKY * 0.6)
    draw_stars(img, T, 1.0, extra=1)
    d = ImageDraw.Draw(img, "RGBA")
    # wandering lights (hatchlings / creatures lost)
    pr = np.random.default_rng(11)
    for i in range(40):
        px, py = pr.uniform(80, W - 80), pr.uniform(1450, 1800)
        f1, f2 = pr.uniform(0.3, 1.2, 2); ph = pr.uniform(0, 6, 2)
        x = px + 120 * math.sin(T * f1 + ph[0]); y = py + 60 * math.sin(T * f2 + ph[1])
        d.ellipse([x - 9, y - 9, x + 9, y + 9], fill=(140, 255, 170, 200))
        d.ellipse([x - 22, y - 22, x + 22, y + 22], fill=(140, 255, 170, 40))
    # broken clock
    cx, cy, R = W / 2, 760, 250
    d.ellipse([cx - R, cy - R, cx + R, cy + R], fill=(20, 24, 44, 255), outline=(255, 255, 255, 255), width=12)
    for i in range(12):
        a = i / 12 * 6.283
        d.line([cx + math.cos(a) * R * 0.82, cy + math.sin(a) * R * 0.82, cx + math.cos(a) * R * 0.94, cy + math.sin(a) * R * 0.94], fill=(255, 255, 255, 255), width=8)
    a1 = T * 3.1 + 2 * math.sin(T * 5.3); a2 = -T * 7.7 + 1.5 * math.sin(T * 3.9)
    d.line([cx, cy, cx + math.cos(a1) * R * 0.5, cy + math.sin(a1) * R * 0.5], fill=YELLOW, width=18)
    d.line([cx, cy, cx + math.cos(a2) * R * 0.78, cy + math.sin(a2) * R * 0.78], fill=(255, 80, 80, 255), width=10)
    d.ellipse([cx - 18, cy - 18, cx + 18, cy + 18], fill=(255, 255, 255, 255))
    # crack
    d.line([(cx - 60, cy - R + 10), (cx - 20, cy - 120), (cx - 70, cy - 60), (cx - 10, cy + 10)], fill=(255, 255, 255, 200), width=5)
    return img

def scene_year(T, lt, sc):
    img = to_img(BG_DARK + MILKY * 0.5)
    draw_stars(img, T, 1.0, extra=1)
    d = ImageDraw.Draw(img, "RGBA")
    months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"]
    dur = sc["end"] - sc["start"]
    for i, m in enumerate(months):
        r, c = divmod(i, 3)
        x = 210 + c * 330; y = 560 + r * 175
        gone = lt > 0.5 + i * (dur * 0.55 / 12)
        d.rounded_rectangle([x - 140, y - 75, x + 140, y + 75], radius=22, fill=(255, 255, 255, 22), outline=(255, 255, 255, 90), width=3)
        d.text((x - 110, y), m, font=font(44, True), fill=(255, 255, 255, 230), anchor="lm")
        mx = x + 75
        if not gone:
            d.ellipse([mx - 42, y - 42, mx + 42, y + 42], fill=(235, 232, 220, 255))
        else:
            d.ellipse([mx - 42, y - 42, mx + 42, y + 42], outline=(255, 90, 90, 255), width=5)
            d.line([mx - 30, y - 30, mx + 30, y + 30], fill=(255, 90, 90, 255), width=7)
    return img

def scene_million(T, lt, sc):
    pulse = 0.5 + 0.5 * math.sin(lt * 3.5)
    img = to_img(BG_DARK * 0.7 + BG_RED * (0.4 + 0.3 * pulse) + MILKY * 0.3)
    draw_stars(img, T, 0.9, extra=1)
    tilt = 23.5 + 22 * math.sin(lt * 0.9) * math.sin(lt * 0.37 + 0.6) + 9 * math.sin(lt * 2.3)
    if lt < 1.6: tilt = 23.5
    e = EARTH.rotate(-tilt + 23.5, resample=Image.BICUBIC, expand=False)
    shake = (rng.integers(-14, 14), rng.integers(-14, 14)) if lt < 0.6 else (0, 0)
    cx, cy = W / 2 + shake[0], 860 + shake[1]
    img.paste(e, (int(cx - e.width / 2), int(cy - e.height / 2)), e)
    d = ImageDraw.Draw(img, "RGBA")
    a = math.radians(tilt)
    L = 420
    d.line([cx - math.sin(a) * L, cy - math.cos(a) * L, cx + math.sin(a) * L, cy + math.cos(a) * L], fill=(255, 255, 255, 230), width=7)
    d.line([cx, cy - 430, cx, cy + 430], fill=(255, 255, 255, 70), width=3)
    text_center(d, (W / 2, 1520), f"TILT: {tilt:4.1f}°", font(80), fill=(255, 90, 90) if abs(tilt - 23.5) > 5 else (255, 255, 255), stroke=8)
    return img

def scene_cta(T, lt, sc):
    img = to_img(BG_NIGHT + MILKY * 0.3)
    draw_stars(img, T, 0.8)
    k = ease(lt / 1.5)
    paste_moon(img, W / 2, 760, 0.55, 0.25 + 0.5 * k)
    d = ImageDraw.Draw(img)
    text_center(d, (W / 2, 380), "PART 2?", font(120), fill=YELLOW, stroke=10)
    if lt > 1.2:
        bob = 14 * math.sin(lt * 6)
        text_center(d, (W / 2, 1560), "COMMENT YOUR WHAT IF", font(64), stroke=7)
        y = 1650 + bob
        d.polygon([(W / 2 - 40, y), (W / 2 + 40, y), (W / 2, y + 50)], fill=YELLOW)
    return img

SCENE_FN = {"hook": scene_hook, "sec": scene_sec, "hour": scene_hour, "tide": scene_tide,
            "week": scene_week, "year": scene_year, "million": scene_million, "cta": scene_cta}

def frame(T):
    sc = next(s for s in meta if s["start"] <= T < s["end"]) if T < TOTAL else meta[-1]
    lt = T - sc["start"]
    img = SCENE_FN[sc["id"]](T, lt, sc)
    # punch zoom at scene start
    if lt < 0.25 and sc["id"] != "hook":
        z = 1 + 0.08 * (1 - lt / 0.25)
        w2, h2 = int(W * z), int(H * z)
        img = img.resize((w2, h2), Image.BILINEAR).crop(((w2 - W) // 2, (h2 - H) // 2, (w2 - W) // 2 + W, (h2 - H) // 2 + H))
    img = img.convert("RGBA")
    draw_title(img, sc, T)
    draw_caption(img, T)
    draw_progress(img, T)
    img = img.convert("RGB")
    # flash at scene start
    if lt < 0.12 and sc["id"] != "hook":
        a = 1 - lt / 0.12
        img = Image.blend(img, Image.new("RGB", (W, H), (255, 255, 255)), 0.6 * a)
    # fade in from black at very start, out at end
    if T < 0.15:
        img = Image.blend(Image.new("RGB", (W, H)), img, T / 0.15)
    return img

def render_scene(i):
    sc = meta[i]
    n0 = round(sc["start"] * FPS); n1 = round(sc["end"] * FPS)
    tmp = f"scenes/s{i:02d}.tmp.mp4"; out = f"scenes/s{i:02d}.mp4"
    p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                          "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "veryfast", "-crf", "19",
                          "-pix_fmt", "yuv420p", tmp], stdin=subprocess.PIPE)
    for n in range(n0, n1):
        p.stdin.write(frame(n / FPS).tobytes())
    p.stdin.close()
    if p.wait() == 0: os.replace(tmp, out)

if __name__ == "__main__":
    if sys.argv[1] == "test":
        for T in map(float, sys.argv[2:]):
            frame(T).save(f"test_{T:.1f}.jpg", quality=85)
    else:
        os.makedirs("scenes", exist_ok=True)
        for i in map(int, sys.argv[2:]):
            render_scene(i)
