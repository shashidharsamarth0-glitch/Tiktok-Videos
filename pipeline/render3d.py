"""3D episode renderer: low-poly three.js world (three3d/scene.js, software WebGL in headless Chromium)
+ the channel's 2D layer from render_cold.py (aurora sky, snow, HUD, hook, captions, CTA, props, bloom, grain).

Usage (from pipeline/, after gen_tts.py so timing.json exists):
  python3 render3d.py test 2 10 ...        -> test3d_<t>.jpg
  python3 render3d.py render 0 2 4 6 & python3 render3d.py render 1 3 5 & wait   -> scenes3d/sNN.mp4
"""
import sys, os, json, math, io, subprocess
import numpy as np
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright
import render_cold as RC
import fx, stick
from fx import W, H

meta, FPS, XFADE = RC.meta, RC.FPS, RC.XFADE
clamp, ease, lerp, sentence_t = RC.clamp, RC.ease, RC.lerp, RC.sentence_t
HERE = os.path.dirname(os.path.abspath(__file__))
THREE_JS = open(os.path.join(HERE, "three3d/node_modules/three/build/three.min.js")).read()
SCENE_JS = open(os.path.join(HERE, "three3d/scene.js")).read()

class Engine:
    def __init__(self):
        self.p = sync_playwright().start()
        self.b = self.p.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
        self.pg = self.b.new_page(viewport={"width": W, "height": H})
        self.pg.on("console", lambda m: print("[js]", m.text) if m.type == "error" else None)
        self.pg.on("pageerror", lambda e: print("[js error]", e))
        self.pg.set_content("<html><body style='margin:0;background:transparent;overflow:hidden'></body></html>")
        self.pg.add_script_tag(content=THREE_JS); self.pg.add_script_tag(content=SCENE_JS)
        self.pg.wait_for_function("window.ready === true")
    def render(self, sid, lt, T, sents, dur):
        a = self.pg.evaluate("([i,l,t,s,d]) => renderAt(i,l,t,s,d)", [sid, lt, T, sents, dur])
        png = self.pg.screenshot(type="png", omit_background=True, clip={"x": 0, "y": 0, "width": W, "height": H})
        return Image.open(io.BytesIO(png)).convert("RGBA"), a
ENG = None

def sky(T):
    img = Image.fromarray(np.clip(RC.SKY, 0, 255).astype(np.uint8))
    RC.STARS.draw(img, T, 0.7, 0.0, (T * 2, 0))
    ox = int((T * 18) % W); au = RC.AURORA.crop((ox, 0, ox + W, RC.AURORA.height))
    img.paste(au, (0, 60), au)
    return img

# ---------------------------------------------------------------- per-scene 2D layer (HUD + props)
def overlay(sid, lt, sc, d, a, img):
    dur = sc["end"] - sc["start"]
    if sid == "hook":
        img._hud = ("Outside temperature", "-40°", "you: wearing shorts")
    elif sid == "door":
        t2 = sentence_t(sc, 1)
        if lt < t2 + 0.3:
            al = int(255 * clamp(lt / 0.4) * clamp((t2 + 0.3 - lt) / 0.3)); tx, ty = 870, 640
            d.rounded_rectangle([tx - 26, ty - 260, tx + 26, ty + 120], radius=26, fill=(245, 245, 255, al), outline=(20, 20, 30, al), width=4)
            d.ellipse([tx - 46, ty + 90, tx + 46, ty + 182], fill=(225, 55, 55, al), outline=(20, 20, 30, al), width=4)
            d.rectangle([tx - 10, ty + 60, tx + 10, ty + 110], fill=(225, 55, 55, al))
            d.text((tx - 44, ty - 252), "°F", font=stick.F(stick.SANS_B, 30), fill=(20, 20, 30, al), anchor="ra")
            d.text((tx + 44, ty - 252), "°C", font=stick.F(stick.SANS_B, 30), fill=(20, 20, 30, al), anchor="la")
            d.line([(tx - 120, ty + 70), (tx + 120, ty + 70)], fill=(235, 64, 64, al), width=4)
            for anc, xx in (("rm", tx - 44), ("lm", tx + 44)):
                d.text((xx, ty + 70), "-40", font=stick.F(stick.SANS_B, 34), fill=(255, 255, 255, al), anchor=anc, stroke_width=3, stroke_fill=(0, 0, 0, al))
            img._hud = ("Fahrenheit", "-40°", ""); img._hud2 = ("Celsius", "-40°", "finally agree")
        else:
            img._hud = ("Distance to mailbox", f"{max(0, 60 - 6 * (lt - t2)):.0f} m", "mission: get the mail")
    elif sid == "breath":
        img._hud = ("Time outside", RC.hud_time(lt * 0.9 + 1), "nose hairs: frozen" if lt > 1.2 else "first breath")
    elif sid == "walk":
        t2, t3 = sentence_t(sc, 1), sentence_t(sc, 2); k = clamp(lt / (t2 + 1))
        if lt < t3:
            al = int(230 * clamp(lt / 0.5) * clamp((t3 - lt) / 0.4)); ix, iy = 870, 610
            d.rounded_rectangle([ix - 110, iy - 175, ix + 110, iy + 175], radius=24, fill=(10, 14, 30, int(al * 0.6)))
            core = (255, 150, 60, al); cold = RC.ltc(((255, 150, 60), (80, 160, 255)), k) + (al,)
            d.ellipse([ix - 22, iy - 140, ix + 22, iy - 96], fill=core); d.line([(ix, iy - 96), (ix, iy + 20)], fill=core, width=16)
            for sx in (-1, 1):
                d.line([(ix, iy - 70), (ix + sx * 55, iy - 10)], fill=core, width=12); d.line([(ix + sx * 55, iy - 10), (ix + sx * 72, iy + 30)], fill=cold, width=12)
                d.line([(ix, iy + 20), (ix + sx * 30, iy + 85)], fill=core, width=14); d.line([(ix + sx * 30, iy + 85), (ix + sx * 40, iy + 150)], fill=cold, width=14)
            d.text((ix, iy + 168), "BLOOD → CORE", font=stick.F(stick.SANS_B, 20), fill=(255, 255, 255, al), anchor="mb")
        if lt > t3:
            al = int(255 * clamp((lt - t3) / 0.3)); px, py = 850, 640
            d.rounded_rectangle([px - 70, py - 130, px + 70, py + 130], radius=22, fill=(20, 22, 30, al), outline=(220, 225, 240, al), width=6)
            bat = max(0.0, 0.38 - (lt - t3) * 0.6)
            d.rectangle([px - 40, py - 20, px + 30, py + 20], outline=(255, 255, 255, al), width=4); d.rectangle([px + 30, py - 8, px + 38, py + 8], fill=(255, 255, 255, al))
            d.rectangle([px - 34, py - 14, px - 34 + 58 * bat, py + 14], fill=(235, 64, 64, al))
            img._hud2 = ("Phone battery", f"{int(bat / 0.38 * 38)}%", "batteries hate cold")
        img._hud = ("Finger temperature", f"{lerp(91, 60, clamp(lt / (dur * 0.8))):.0f}°F", "blood rerouted to core" if lt < t2 + 2 else "shivering: on")
    elif sid == "frost":
        t2 = sentence_t(sc, 1)
        if lt > t2 + 0.5:
            k = ease((lt - t2 - 0.5) / 0.35); fx_, fy_ = a["foot"]
            sx, sy = min(fx_ + 230, 820), fy_ - 60 - 240 * k
            d.line([(fx_ + 10, fy_ - 10), (sx - 60, sy + 70)], fill=(230, 230, 240, 255), width=4)
            d.rectangle([sx - 120, sy - 60, sx + 120, sy + 70], fill=(250, 245, 230, 255), outline=(20, 20, 30, 255), width=4)
            d.text((sx, sy - 22), "FORMAL", font=stick.F(stick.SANS_B, 26), fill=(30, 30, 40, 255), anchor="mm")
            d.text((sx, sy + 18), "COMPLAINT", font=stick.F(stick.SANS_B, 34), fill=(225, 50, 50, 255), anchor="mm")
            d.text((sx, sy + 52), "— the toes", font=stick.F(stick.SERIF_I, 22), fill=(30, 30, 40, 255), anchor="mm")
        img._hud = ("Time outside", RC.hud_time(lerp(90, 598, clamp(lt / dur))), "frostbite risk ~10 min")
        img._hud2 = ("Wind chill", "-57°F", "5 mph breeze")
    elif sid == "mailbox":
        t2 = sentence_t(sc, 1)
        if lt > t2 - 0.1:
            k = ease((lt - t2 + 0.1) / 0.35); s = 0.6 + 0.4 * k; cx, cy = 300, 600; al = int(255 * k)
            d.rounded_rectangle([cx - 150 * s, cy - 150 * s, cx + 150 * s, cy + 150 * s], radius=int(20 * s), fill=(250, 250, 255, al), outline=(20, 20, 30, al), width=5)
            d.rectangle([cx - 150 * s, cy - 150 * s, cx + 150 * s, cy - 75 * s], fill=(225, 55, 55, al))
            d.text((cx, cy - 112 * s), "SUNDAY", font=stick.F(stick.SANS_B, int(46 * s)), fill=(255, 255, 255, al), anchor="mm")
            d.text((cx, cy + 30 * s), "NO MAIL", font=stick.F(stick.SERIF, int(52 * s)), fill=(30, 30, 40, al), anchor="mm")
            d.text((cx, cy + 95 * s), "(obviously)", font=stick.F(stick.SERIF_I, int(32 * s)), fill=(90, 90, 110, al), anchor="mm")
        img._hud = ("Pieces of mail", "0" if lt > 1.8 else "?", "time outside: 10:00")
    elif sid == "end":
        mx, my = a["mug"]
        for j in range(3):  # cocoa steam
            p = (lt * 0.6 + j / 3) % 1
            d.line([(mx - 14 + j * 14 + 8 * math.sin(lt * 3 + j), my - 10 - p * 90), (mx - 14 + j * 14 + 8 * math.sin(lt * 3 + j + 1), my - 30 - p * 90)], fill=(255, 255, 255, int(160 * (1 - p))), width=4)
        img._hud = ("Mail received", "0", "cocoa received: 1")
        t_cta = sentence_t(sc, 1) - 0.2
        if lt > t_cta: img._cta = clamp((lt - t_cta) / 0.4)

WIND = {"frost": 0.9}
def base_frame(i, T):
    sc = meta[i]; lt = T - sc["start"]; dur = sc["end"] - sc["start"]
    sents = [s["start"] - sc["start"] for s in sc["sents"]]
    layer, a = ENG.render(sc["id"], lt, T, sents, dur)
    if a["interior"]:
        img = Image.new("RGB", (W, H), (60, 32, 22)); img.paste(layer, (0, 0), layer)
    else:
        img = sky(T); img.paste(layer, (0, 0), layer)
        RC.draw_snow(img, T, 1.0, WIND.get(sc["id"], 0.0))
        if sc["id"] == "frost":
            dd = ImageDraw.Draw(img, "RGBA")
            for k in range(14):
                p = (T * 1.4 + k / 14) % 1; yy = 520 + (k * 97) % 520
                dd.line([(W * (1.2 - p * 1.6), yy), (W * (1.2 - p * 1.6) + 220, yy - 10)], fill=(255, 255, 255, 70), width=3)
    d = ImageDraw.Draw(img, "RGBA")
    overlay(sc["id"], lt, sc, d, a, img)
    out = fx.camera(img, 1.0 + RC.punch(T), 0, 0)
    for k in ("_hud", "_hud2", "_cta"):
        if hasattr(img, k): setattr(out, k, getattr(img, k))
    return out

def frame(n):
    T = n / FPS
    i = RC.scene_at(T); sc = meta[i]; lt = T - sc["start"]
    img = base_frame(i, T); src = img
    if i > 0 and lt < XFADE:
        img = Image.blend(base_frame(i - 1, T), img, ease(lt / XFADE))
    arr = fx.bloom(img, threshold=190, radius=26, amount=0.5)
    img = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
    RC.caption_backing(img, T)
    d = ImageDraw.Draw(img, "RGBA")
    RC.draw_hud(d, src, lt); RC.draw_hook(d, T)
    if hasattr(src, "_cta"): RC.draw_cta(d, src._cta)
    RC.draw_caption(d, T)
    arr = np.asarray(img, np.float32)
    if T < 0.2: arr = arr * (T / 0.2)
    if T > RC.TOTAL - 0.6: arr = arr * clamp((RC.TOTAL - T) / 0.6)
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
    if sys.argv[1] == "test":
        for T in map(float, sys.argv[2:]): frame(round(T * FPS)).save(f"test3d_{T:.1f}.jpg", quality=85)
    else:
        for i in map(int, sys.argv[2:]): render_scene(i)
