"""Shared 2D channel layer for every episode (2D or 3D): serif hook, live HUD, italic captions with a red
*keyword*, CTA, keyword punch-zoom timing, caption backing band. Call setup(hook, cta) first.
Reads timing.json (written by gen_tts.py)."""
import json, math
from PIL import Image, ImageDraw, ImageFilter
import stick
from fx import W, H

FPS, END_HOLD, XFADE, RED = 30, 2.0, 0.35, (235, 64, 64)
meta = json.load(open("timing.json")); meta[-1]["end"] += END_HOLD
TOTAL = meta[-1]["end"]
PHRASES = [p for sc in meta for s in sc["sents"] for p in s["phrases"]]
KEY_TIMES = [p["start"] for p in PHRASES if "*" in p["text"]]
HOOK_TEXT, CTA_TEXT = "", ""
HOOK_Y = 560   # an episode may override (overlays.HOOK_Y = 425) when a face sits behind the hook

def setup(hook, cta):
    global HOOK_TEXT, CTA_TEXT; HOOK_TEXT, CTA_TEXT = hook, cta

def ease(x): x = min(max(x, 0), 1); return 1 - (1 - x) ** 3
def clamp(x, a=0.0, b=1.0): return min(max(x, a), b)
def lerp(a, b, k): return a + (b - a) * k
def sentence_t(sc, i): return sc["sents"][min(i, len(sc["sents"]) - 1)]["start"] - sc["start"]
def hud_time(sec): sec = int(sec); return f"{sec // 60}:{sec % 60:02d}"
def scene_at(T):
    for i, s in enumerate(meta):
        if s["start"] <= T < s["end"]: return i
    return len(meta) - 1

_band = Image.new("L", (W, H), 0)
ImageDraw.Draw(_band).rounded_rectangle([60, 1150, W - 60, 1320], radius=80, fill=130)
_band = _band.filter(ImageFilter.GaussianBlur(45))
CAP_BAND = Image.merge("RGBA", [Image.new("L", (W, H), 0)] * 3 + [_band])

def _cur(T):
    cur = None
    for p in PHRASES:
        if p["start"] - 0.05 <= T < p["end"] + 0.25: cur = p
    return cur

def caption_backing(img, T):
    if _cur(T): img.paste(CAP_BAND, (0, 0), CAP_BAND)

def draw_caption(d, T):
    cur = _cur(T)
    if not cur: return
    a = clamp((T - cur["start"] + 0.05) / 0.12) * clamp((cur["end"] + 0.25 - T) / 0.12)
    pop = 1 + 0.14 * (1 - ease((T - cur["start"] + 0.05) / 0.22))  # scale-pop entrance
    stick.rich_text(d, cur["text"], W / 2, 1230, int(60 * pop), stick.SERIF_I, W - 180, alpha=int(255 * a), hl=RED)

def punch(T):
    """Pattern interrupt: quick 4% punch-in on every red-keyword phrase (synced with the SFX pop)."""
    z = 0.0
    for t0 in KEY_TIMES:
        dt = T - t0
        if 0 <= dt < 0.6: z = max(z, 0.04 * math.exp(-dt * 7) * min(1, dt / 0.04))
    return z

def draw_hook(d, T):
    if T > 3.6: return
    a = clamp(T / 0.25) * clamp((3.6 - T) / 0.3)
    stick.rich_text(d, HOOK_TEXT, W / 2, HOOK_Y, 86, stick.SERIF, W - 140, alpha=int(255 * a), hl=RED)

def draw_hud(d, src, lt):
    k = clamp(lt / 0.3)
    h = getattr(src, "_hud", None)
    if h: stick.hud(d, h[0], h[1], h[2], x=50, y=190, alpha=int(255 * max(k, 0.35)))
    h2 = getattr(src, "_hud2", None)
    if h2: stick.hud(d, h2[0], h2[1], h2[2], x=590, y=190, alpha=int(255 * k), vcolor=(255, 120, 120))

def draw_cta(d, k):
    stick.rich_text(d, CTA_TEXT, W / 2, 480, 80, stick.SERIF, W - 140, alpha=int(255 * k), hl=RED)
    # channel-wide sign-off (user request 2026-12-08): comment ideas + follow to be featured
    stick.rich_text(d, "comment your idea + *follow*", W / 2, 615, 48, stick.SERIF_I, W - 140, alpha=int(220 * k), hl=RED)
    stick.rich_text(d, "to get it featured", W / 2, 675, 48, stick.SERIF_I, W - 140, alpha=int(220 * k))
