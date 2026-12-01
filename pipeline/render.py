"""Episode renderer — 'What if you fell into a black hole?' (stick-figure simulator style).

Style (from the user's reference videos): personal POV-style premise, stick figures, a live HUD
counter top-left (label / big number / sublabel), elegant serif hook with ONE red keyword,
one short italic caption phrase at a time with a red keyword, dry humor, twist ending.
Built on fx.py (sky, bloom, grain, camera) + stick.py (figures, HUD, rich text).
To make a new episode: keep the overlay + frame code, write new scene_* functions & HUD values.
Usage: python3 render.py test 2 10 ... | python3 render.py render 0 2 4 & python3 render.py render 1 3 5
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

# ---------------------------------------------------------------- assets
STARS = fx.Stars(1000, 21, 1.0)
NEB = fx.nebula(31, (120, 50, 120), (150, 70, 30), 0.55)
SKY = fx.gradient((3, 3, 10), (10, 6, 20))
HERO = stick.StickFigure((255, 255, 255))
BUDDY = stick.StickFigure((255, 225, 120))

class BlackHole:
    """Accretion disk + photon ring + lensed back-arc, rendered at fixed res then scaled."""
    def __init__(self, D=1100, Rh=110):
        self.D, self.Rh = D, Rh
        y, x = np.mgrid[0:D, 0:D].astype(np.float32)
        x -= D / 2; y -= D / 2
        X, Y = x, y / 0.27
        self.r = np.sqrt(X * X + Y * Y) / Rh
        self.th = np.arctan2(Y, X)
        self.rs = np.sqrt(x * x + y * y) / Rh
        self.ths = np.arctan2(y, x)
        n = fx.fbm2(512, 128, 6, 5, 3)
        self.noise = np.concatenate([n, n[:, ::-1]], 1)  # tileable in theta
        self.front = (y > 0).astype(np.float32)

    def _tex(self, th, r):
        u = (((th / (2 * np.pi)) % 1.0) * 1023).astype(np.int32)
        v = np.clip((r / 8 * 127).astype(np.int32), 0, 127)
        return self.noise[v, u]

    def render(self, t, spin=1.0):
        r, th, rs, ths = self.r, self.th, self.rs, self.ths
        sw = th - spin * t * 0.9 / np.maximum(r, 1.5) ** 1.5
        band = smoothstep(1.7, 2.3, r) * (1 - smoothstep(3.4, 4.85, r))
        I = band * (0.45 + 0.9 * self._tex(sw, r)) * (1.25 - 0.5 * np.cos(th)) / np.maximum(r, 1.8) * 2.6
        arc = smoothstep(1.2, 1.45, rs) * (1 - smoothstep(1.7, 2.6, rs)) * smoothstep(0.35, -0.6, np.sin(ths))
        Ia = arc * (0.4 + 0.8 * self._tex(ths - spin * t * 0.5, rs * 3)) * 0.9
        photon = np.exp(-((rs - 1.08) / 0.035) ** 2) * 1.2
        hole = smoothstep(1.02, 0.97, rs)
        back = (1 - self.front) * I
        frontI = self.front * I
        def col(k): return np.stack([k * 255, k * 158, k * 72], -1)
        def hot(k): return np.stack([k * 255, k * 235, k * 200], -1)
        img = col(back) + col(Ia) + hot(photon * 0.8)
        img = img * (1 - hole[..., None])
        img = img + col(frontI) + hot(np.clip(frontI - 0.9, 0, 3) * 0.6)
        a = np.clip(np.maximum(np.maximum(back, Ia), np.maximum(photon, frontI)) * 1.4, 0, 1)
        a = np.maximum(a, hole)
        rgba = np.dstack([np.clip(img, 0, 255), a * 255]).astype(np.uint8)
        return Image.fromarray(rgba, "RGBA")
BH = BlackHole()

def sky(T, drift=(0, 0)):
    img = Image.fromarray(np.clip(SKY + NEB, 0, 255).astype(np.uint8))
    STARS.draw(img, T, 1.0, 1.0, (T * 5 + drift[0], T * 2 + drift[1]))
    return img

def place_bh(img, T, cx, cy, scale, spin=1.0):
    fx.paste_center(img, BH.render(T, spin), cx, cy, 1.0, scale)

def draw_ship(d, x, y, s, T):
    """Little capsule ship, nose to the right. (x,y)=center, s=scale(1 ~ 360px long)."""
    L, Hh = 360 * s, 150 * s
    d.rounded_rectangle([x - L / 2, y - Hh / 2, x + L / 2, y + Hh / 2], radius=Hh / 2, fill=(205, 212, 225, 255), outline=(40, 44, 60, 255), width=max(3, int(6 * s)))
    d.rectangle([x - L / 2 + 30 * s, y + Hh * 0.18, x + L / 2 - 40 * s, y + Hh * 0.3], fill=(225, 70, 70, 255))
    wx = x + L * 0.18; wr = Hh * 0.33
    d.ellipse([wx - wr, y - wr - 8 * s, wx + wr, y + wr - 8 * s], fill=(30, 60, 110, 255), outline=(40, 44, 60, 255), width=max(3, int(5 * s)))
    fl = 30 * s * (1 + 0.25 * math.sin(T * 30))
    d.polygon([(x - L / 2 + 6 * s, y - 30 * s), (x - L / 2 - fl * 2, y), (x - L / 2 + 6 * s, y + 30 * s)], fill=(255, 170, 60, 220))
    return (wx, y - 8 * s, wr)

# ---------------------------------------------------------------- scenes
def scene_hook(T, lt, sc):
    img = sky(T); dur = sc["end"] - sc["start"]
    place_bh(img, T, 560, 1150, 1.0 + 0.1 * lt / dur)
    d = ImageDraw.Draw(img, "RGBA")
    win = draw_ship(d, 300, 820, 0.8, T)
    BUDDY.draw(d, win[0], win[1] + win[2] * 0.9, win[2] * 2.1, "stand", T, "happy")
    HERO.draw(d, 600 + 10 * math.sin(T), 880 + 8 * math.sin(T * 1.3), 150, "wave", T, "happy", rot=0.15, helmet=True)
    img._hud = ("Distance to black hole", "10,000 km", "stellar mass · 10 suns")
    return img

def scene_letgo(T, lt, sc):
    img = sky(T); dur = sc["end"] - sc["start"]
    k = ease(lt / dur)
    place_bh(img, T, 560, lerp(1150, 1080, k), lerp(1.1, 1.6, k))
    d = ImageDraw.Draw(img, "RGBA")
    sx, sy = lerp(300, 170, k), lerp(820, 700, k)
    win = draw_ship(d, sx, sy, 0.8, T)
    BUDDY.draw(d, win[0], win[1] + win[2] * 0.9, win[2] * 2.1, "wave", T * 1.5, "smug")
    fall = clamp(lt / dur) ** 2.2
    hx, hy = lerp(600, 560, fall), lerp(880, 990, fall)
    late = lt > sentence_t(sc, 2) + 1.2
    HERO.draw(d, hx, hy, lerp(150, 110, fall), "panic" if late else "float", T, "shock" if late else "neutral", rot=0.2 + 0.8 * fall, helmet=True)
    dist = 10000 * (1 - fall) ** 1.8 + 1200 * fall
    img._hud = ("Distance to black hole", f"{int(dist):,} km", "speed increasing")
    return img

def scene_stretch(T, lt, sc):
    img = sky(T); dur = sc["end"] - sc["start"]
    k = clamp(lt / dur)
    place_bh(img, T, 540, 1800, 2.6, 1.6)
    d = ImageDraw.Draw(img, "RGBA")
    st = 1 + 2.4 * ease(k * 1.1) ** 1.3
    HERO.draw(d, 540, 1330, 180, "panic", T, "scared" if k < 0.7 else "shock", stretch=st, rot=math.sin(T * 7) * 0.05, helmet=True)
    height = 1.8 * (1 + 30 * k ** 2.5)
    img._hud = ("Your height", f"{height:.1f} m", "feet pulled harder than head")
    return img

def scene_big(T, lt, sc):
    img = sky(T); dur = sc["end"] - sc["start"]
    k = ease(lt / dur)
    place_bh(img, T, 540, 1300, lerp(3.0, 4.0, k), 0.5)
    d = ImageDraw.Draw(img, "RGBA")
    t3 = lt - sentence_t(sc, 2)
    if t3 > 0:  # light rays curving back in
        for i in range(9):
            p = ((t3 * 0.35) + i / 9) % 1
            a0 = -math.pi / 2 + (i - 4) * 0.22
            rr = 200 + 300 * (1 - p)
            x = 540 + math.cos(a0 + p * 1.4) * rr; y = 1300 + math.sin(a0 + p * 1.4) * rr * 0.9
            for rad, al in ((16, 50), (7, 255)):
                d.ellipse([x - rad, y - rad, x + rad, y + rad], fill=(255, 240, 160, al))
    HERO.draw(d, 540 + 40 * math.sin(T * 0.6), 830 + 12 * math.sin(T * 1.2), 220, "float", T, "happy" if t3 < 0 else "neutral", rot=0.1 * math.sin(T), helmet=True)
    img._hud = ("Black hole mass", "4,000,000", "suns · supermassive") if t3 < 0 else ("Ways back out", "0", "not even light")
    return img

def scene_friend(T, lt, sc):
    img = sky(T); dur = sc["end"] - sc["start"]
    k = clamp(lt / dur)
    place_bh(img, T, 620, 1000, 1.25, 0.6)
    d = ImageDraw.Draw(img, "RGBA")
    fade = 1 - smoothstep(0.35, 1.0, k)
    g = int(lerp(255, 70, smoothstep(0.1, 0.8, k)))
    if fade > 0.02:
        HERO.draw(d, 620, 905, lerp(70, 62, k), "panic", 0.3 + 0.02 * T * (1 - k), "shock",
                  rot=0.6, color=(255, g, g), alpha=int(255 * fade), helmet=True)
    d.rounded_rectangle([-40, 1360, W + 40, H + 40], radius=60, fill=(150, 160, 180, 255), outline=(40, 44, 60, 255), width=10)
    BUDDY.draw(d, 300, 1640, 340, "point", T, "shock" if k > 0.4 else "neutral", lean=0.1)
    yours = 7 * smoothstep(0, 0.45, k)
    theirs = (lt * 3.2) ** 2.4
    img._hud = ("Your watch", f"0:0{int(yours)}", "time slows near the edge")
    img._hud2 = ("Friend's watch", f"{int(theirs // 60)} min" if theirs < 3600 else f"{theirs / 3600:.0f} hr", "")
    return img

def scene_end(T, lt, sc):
    img = sky(T)
    place_bh(img, T, 760, 900, 0.8, 0.6)
    d = ImageDraw.Draw(img, "RGBA")
    d.rounded_rectangle([-40, 1360, W + 40, H + 40], radius=60, fill=(150, 160, 180, 255), outline=(40, 44, 60, 255), width=10)
    sad = lt > 0.6
    BUDDY.draw(d, 330, 1640, 300, "sit" if sad else "stand", T, "sad" if sad else "neutral")
    if lt > 3:  # cobwebs on the waiting friend
        a = int(200 * clamp((lt - 3) / 1.0))
        for j in range(5):
            d.line([(520, 1380), (520 - 80 * math.cos(j * 0.35), 1380 + 80 * math.sin(j * 0.35))], fill=(230, 230, 240, a), width=2)
        for rr in (28, 50, 72):
            d.arc([520 - rr, 1380 - rr, 520 + rr, 1380 + rr], 90, 180, fill=(230, 230, 240, a), width=2)
    img._hud = ("Friend has been waiting", f"{3 + lt ** 1.6:.0f} years", "still waiting")
    t_cta = sentence_t(sc, 2) - 0.2
    if lt > t_cta: img._cta = clamp((lt - t_cta) / 0.4)
    return img

SCENE_FN = {"hook": scene_hook, "letgo": scene_letgo, "stretch": scene_stretch, "big": scene_big,
            "friend": scene_friend, "end": scene_end}

# ---------------------------------------------------------------- overlays (keep for every episode)
HOOK_TEXT = "What if you fell into a *black hole*?"
CTA_TEXT = "What should we fall into *next*?"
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
