"""Generic 3D episode renderer (the channel's default since 2026-12-01).

Low-poly three.js world in headless Chromium (software WebGL, free) + the shared 2D channel layer
(overlays.py: hook, HUD, captions, CTA, punch-zoom) + bloom/grain (fx.py).
Episode = two files:  three3d/ep_<slug>.js (sets + choreography, uses three3d/core.js cast/helpers)
                      ep3d_<slug>.py      (HOOK_TEXT, CTA_TEXT, background, post, overlay)
Usage (from pipeline/, after `python3 gen_tts.py script_<slug>`):
  python3 render3d.py <slug> test 2 10 ...      -> test3d_<t>.jpg   (LOOK at them)
  python3 render3d.py <slug> render 0 2 4 6 & python3 render3d.py <slug> render 1 3 5 & wait   -> scenes3d/sNN.mp4
"""
import sys, os, io, math, subprocess, importlib
import numpy as np
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright
import fx, overlays as O
from fx import W, H

SLUG = sys.argv[1]
EPI = importlib.import_module(f"ep3d_{SLUG}")
O.setup(EPI.HOOK_TEXT, EPI.CTA_TEXT)
meta, FPS = O.meta, O.FPS
HERE = os.path.dirname(os.path.abspath(__file__))
JS = [open(os.path.join(HERE, p)).read() for p in
      ("three3d/node_modules/three/build/three.min.js", "three3d/core.js", f"three3d/ep_{SLUG}.js")]

class Engine:
    def __init__(self):
        self.p = sync_playwright().start()
        self.b = self.p.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
        self.pg = self.b.new_page(viewport={"width": W, "height": H})
        self.pg.on("pageerror", lambda e: print("[js error]", e))
        self.pg.set_content("<html><body style='margin:0;background:transparent;overflow:hidden'></body></html>")
        for js in JS: self.pg.add_script_tag(content=js)
        self.pg.wait_for_function("window.ready === true")
    def render(self, sid, lt, T, sents, dur):
        a = self.pg.evaluate("([i,l,t,s,d]) => renderAt(i,l,t,s,d)", [sid, lt, T, sents, dur])
        png = self.pg.screenshot(type="png", omit_background=True, clip={"x": 0, "y": 0, "width": W, "height": H})
        return Image.open(io.BytesIO(png)).convert("RGBA"), a
ENG = None

def base_frame(i, T):
    sc = meta[i]; lt = T - sc["start"]; dur = sc["end"] - sc["start"]; sid = sc["id"]
    sents = [s["start"] - sc["start"] for s in sc["sents"]]
    layer, a = ENG.render(sid, lt, T, sents, dur)
    bg = None if a["interior"] else EPI.background(sid, T)
    img = bg if bg is not None else Image.new("RGB", (W, H), (20, 20, 26))
    img.paste(layer, (0, 0), layer)
    EPI.post(img, sid, T)
    EPI.overlay(sid, lt, sc, ImageDraw.Draw(img, "RGBA"), a, img)
    out = fx.camera(img, 1.0 + O.punch(T), 0, 0)
    for k in ("_hud", "_hud2", "_cta"):
        if hasattr(img, k): setattr(out, k, getattr(img, k))
    return out

def frame(n):
    T = n / FPS
    i = O.scene_at(T); sc = meta[i]; lt = T - sc["start"]
    img = base_frame(i, T); src = img
    if i > 0 and lt < O.XFADE:
        img = Image.blend(base_frame(i - 1, T), img, O.ease(lt / O.XFADE))
    arr = fx.bloom(img, threshold=190, radius=26, amount=0.5)
    img = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
    O.caption_backing(img, T)
    d = ImageDraw.Draw(img, "RGBA")
    O.draw_hud(d, src, lt); O.draw_hook(d, T)
    if hasattr(src, "_cta"): O.draw_cta(d, src._cta)
    O.draw_caption(d, T)
    arr = np.asarray(img, np.float32)
    if T < 0.2: arr = arr * (T / 0.2)
    if T > O.TOTAL - 0.6: arr = arr * O.clamp((O.TOTAL - T) / 0.6)
    return Image.fromarray(fx.finish(arr, n))

def render_scene(i):
    sc = meta[i]; n0 = round(sc["start"] * FPS); n1 = round(sc["end"] * FPS)
    os.makedirs("scenes3d", exist_ok=True); tmp, out = f"scenes3d/s{i:02d}.tmp.mp4", f"scenes3d/s{i:02d}.mp4"
    p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                          "-c:v", "libx264", "-preset", "veryfast", "-crf", "19", "-pix_fmt", "yuv420p", tmp], stdin=subprocess.PIPE)
    for n in range(n0, n1): p.stdin.write(frame(n).tobytes())
    p.stdin.close()
    if p.wait() == 0: os.replace(tmp, out)

if __name__ == "__main__":
    ENG = Engine()
    if sys.argv[2] == "test":
        for T in map(float, sys.argv[3:]): frame(round(T * FPS)).save(f"test3d_{T:.1f}.jpg", quality=85)
    else:
        for i in map(int, sys.argv[3:]): render_scene(i)
