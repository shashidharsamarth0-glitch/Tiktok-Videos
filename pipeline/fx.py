"""Reusable visual-effects engine for the 'What if' videos (free, numpy + PIL only).

Provides: 3D-lit procedural planets (moon, earth) with rotation/tilt/clouds/atmosphere,
nebula + parallax starfield backgrounds, bloom, film grain, vignette, chromatic
aberration, camera zoom/drift, and particles.
"""
import math
import numpy as np
from PIL import Image, ImageFilter, ImageDraw

W, H = 1080, 1920


# ---------------------------------------------------------------- noise
def vnoise3(P, freq, rng):
    """3D value noise at unit-sphere points P (N,3), lattice frequency `freq`."""
    G = int(freq) + 3
    lat = rng.random((G, G, G)).astype(np.float32)
    Q = (P + 1.0) * 0.5 * freq + 1.0
    i = np.floor(Q).astype(np.int32)
    f = Q - i
    f = f * f * (3 - 2 * f)
    out = 0
    for dx in (0, 1):
        wx = f[:, 0] if dx else 1 - f[:, 0]
        for dy in (0, 1):
            wy = f[:, 1] if dy else 1 - f[:, 1]
            for dz in (0, 1):
                wz = f[:, 2] if dz else 1 - f[:, 2]
                out = out + wx * wy * wz * lat[i[:, 0] + dx, i[:, 1] + dy, i[:, 2] + dz]
    return out


def fbm3(P, base, octaves, seed):
    rng = np.random.default_rng(seed)
    total = 0; amp = 1.0; norm = 0
    for o in range(octaves):
        total = total + amp * vnoise3(P, base * 2 ** o, rng)
        norm += amp; amp *= 0.5
    return total / norm


def fbm2(w, h, base, octaves, seed):
    rng = np.random.default_rng(seed)
    total = np.zeros((h, w), np.float32); amp = 1.0; norm = 0
    for o in range(octaves):
        g = int(base * 2 ** o) + 2
        small = rng.random((g, g)).astype(np.float32)
        im = Image.fromarray(small, "F").resize((w, h), Image.BICUBIC)
        total += amp * np.asarray(im); norm += amp; amp *= 0.5
    return total / norm


def smoothstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


# ---------------------------------------------------------------- planet textures
TW, TH = 1024, 512


def _sphere_points():
    lon = (np.arange(TW) + 0.5) / TW * 2 * np.pi - np.pi
    lat = np.pi / 2 - (np.arange(TH) + 0.5) / TH * np.pi
    LON, LAT = np.meshgrid(lon, lat)
    P = np.stack([np.cos(LAT) * np.cos(LON), np.sin(LAT), np.cos(LAT) * np.sin(LON)], -1).reshape(-1, 3)
    return P.astype(np.float32), LAT


def moon_texture(seed=4):
    P, LAT = _sphere_points()
    rng = np.random.default_rng(seed)
    alb = 0.62 + 0.22 * (fbm3(P, 6, 5, seed) - 0.5)
    maria = smoothstep(0.52, 0.62, fbm3(P, 2.2, 4, seed + 1))
    alb = alb - 0.30 * maria + 0.08 * (fbm3(P, 24, 3, seed + 5) - 0.5)
    height = np.zeros(len(P), np.float32)
    for _ in range(420):
        c = rng.normal(size=3); c /= np.linalg.norm(c)
        r = min(0.16, 0.012 * (1 / rng.uniform(0.04, 1)) ** 0.75)
        d = np.arccos(np.clip(P @ c, -1, 1)) / r
        bowl = np.where(d < 1, -(1 - d ** 2), 0)
        rim = 0.22 * np.exp(-((d - 1.0) / 0.25) ** 2)
        height += (bowl + rim) * min(r * 4, 0.6)
        alb += np.where(d < 0.95, 0.03, 0) * (r < 0.08)  # bright young craters
    alb = alb.reshape(TH, TW); height = height.reshape(TH, TW)
    # bake relief shading from a light up-left
    gx = np.roll(height, -1, 1) - np.roll(height, 1, 1)
    gy = np.roll(height, -1, 0) - np.roll(height, 1, 0)
    relief = 1 + 1.3 * (-gx * 0.7 + gy * 0.7)
    a = np.clip(alb * relief, 0, 1.2)
    rgb = np.stack([a * 1.0, a * 0.985, a * 0.95], -1)
    return rgb.astype(np.float32), None, None


def earth_texture(seed=11):
    P, LAT = _sphere_points()
    h = fbm3(P, 2.5, 6, seed).reshape(TH, TW)
    land = smoothstep(0.475, 0.49, h)
    v = fbm3(P, 5, 4, seed + 3).reshape(TH, TW)
    absl = np.abs(LAT) / (np.pi / 2)
    ocean = np.stack([0.02 + 0.06 * h, 0.12 + 0.25 * h, 0.35 + 0.35 * h], -1)
    green = np.array([0.16, 0.38, 0.14]); desert = np.array([0.62, 0.52, 0.32]); rock = np.array([0.38, 0.32, 0.26])
    dry = smoothstep(0.45, 0.65, v) * (1 - smoothstep(0.35, 0.6, absl))
    landc = green * (1 - dry[..., None]) + desert * dry[..., None]
    mtn = smoothstep(0.6, 0.72, h)[..., None]
    landc = landc * (1 - mtn) + rock * mtn
    rgb = ocean * (1 - land[..., None]) + landc * land[..., None]
    ice = smoothstep(0.78, 0.86, absl + 0.06 * (v - 0.5))[..., None]
    rgb = rgb * (1 - ice) + np.array([0.92, 0.95, 1.0]) * ice
    clouds = smoothstep(0.52, 0.68, fbm3(P, 4, 6, seed + 7).reshape(TH, TW))
    rng = np.random.default_rng(seed + 9)
    cities = (land > 0.5) * (rng.random((TH, TW)) > 0.985) * (absl < 0.7)
    cities = np.asarray(Image.fromarray((cities * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8)), np.float32) / 255 * 3
    return rgb.astype(np.float32), clouds.astype(np.float32), (land * (1 - ice[..., 0])).astype(np.float32), cities.astype(np.float32)


class Planet:
    """Renders a textured, lit, rotating sphere as an RGBA PIL image."""

    def __init__(self, kind, R):
        self.kind, self.R = kind, R
        if kind == "moon":
            self.tex, _, _ = moon_texture()
            self.clouds = self.land = self.cities = None
        else:
            self.tex, self.clouds, self.land, self.cities = earth_texture()
        S = 2 * R
        y, x = np.mgrid[0:S, 0:S].astype(np.float32)
        x = (x + 0.5 - R) / R; y = (y + 0.5 - R) / R
        r2 = x * x + y * y
        self.alpha = np.clip((1 - np.sqrt(r2)) * R * 0.9, 0, 1).astype(np.float32)
        self.mask = r2 < 1
        z = np.sqrt(np.clip(1 - r2, 0, 1))
        self.n = np.stack([x, -y, z], -1)[self.mask]
        self.rim = (1 - z)[self.mask]

    def render(self, rot=0.0, tilt=0.0, light=(-0.55, 0.35, 0.76), ambient=0.035, tint=None, cloud_rot=None):
        n = self.n
        ct, st = math.cos(tilt), math.sin(tilt)
        nx = n[:, 0] * ct - n[:, 1] * st
        ny = n[:, 0] * st + n[:, 1] * ct
        nz = n[:, 2]
        lon = np.arctan2(nx, nz) + rot
        lat = np.arcsin(np.clip(ny, -1, 1))
        u = ((lon / (2 * np.pi) + 0.5) % 1.0 * TW).astype(np.int32) % TW
        v = np.clip(((0.5 - lat / np.pi) * TH).astype(np.int32), 0, TH - 1)
        col = self.tex[v, u]
        L = np.array(light, np.float32); L /= np.linalg.norm(L)
        d = n @ L
        diff = smoothstep(-0.08, 0.35, d) * (0.35 + 0.65 * np.clip(d, 0, 1))
        if self.kind == "earth":
            if self.clouds is not None:
                cu = u if cloud_rot is None else (((lon + (cloud_rot - rot)) / (2 * np.pi) + 0.5) % 1.0 * TW).astype(np.int32) % TW
                c = self.clouds[v, cu][:, None]
                col = col * (1 - c * 0.9) + c * 0.95
            Hh = L + np.array([0, 0, 1], np.float32); Hh /= np.linalg.norm(Hh)
            spec = np.clip(n @ Hh, 0, 1) ** 80 * (1 - self.land[v, u]) * 0.45
            lit = col * (ambient + diff)[:, None] + spec[:, None]
            night = (1 - smoothstep(-0.1, 0.15, d)) * self.cities[v, u]
            lit = lit + night[:, None] * np.array([1.0, 0.72, 0.35])
            atm = (self.rim ** 2.2 * 0.9)[:, None] * np.array([0.35, 0.6, 1.0]) * (0.25 + smoothstep(-0.3, 0.4, d))[:, None]
            lit = lit + atm
        else:
            lit = col * (ambient + diff)[:, None]
        if tint is not None:
            lit = lit * np.array(tint, np.float32)
        S = 2 * self.R
        out = np.zeros((S, S, 4), np.float32)
        out[self.mask, :3] = np.clip(lit, 0, 1) * 255
        out[..., 3] = self.alpha * 255
        return Image.fromarray(out.astype(np.uint8), "RGBA")


def halo(R, color=(150, 190, 255), strength=120, spread=0.45):
    G = int(R * 2 * 1.9)
    gl = Image.new("L", (G, G), 0)
    ImageDraw.Draw(gl).ellipse([G / 2 - R * 1.02, G / 2 - R * 1.02, G / 2 + R * 1.02, G / 2 + R * 1.02], fill=strength)
    gl = gl.filter(ImageFilter.GaussianBlur(R * spread))
    return Image.merge("RGBA", [Image.new("L", (G, G), c) for c in color] + [gl])


def paste_center(img, layer, cx, cy, alpha=1.0, scale=1.0):
    if alpha <= 0.01: return
    if scale != 1.0:
        layer = layer.resize((max(1, int(layer.width * scale)), max(1, int(layer.height * scale))), Image.BILINEAR)
    if alpha < 1:
        layer = layer.copy(); layer.putalpha(layer.getchannel("A").point(lambda a: int(a * alpha)))
    img.alpha_composite(layer, (int(cx - layer.width / 2), int(cy - layer.height / 2))) if img.mode == "RGBA" else \
        img.paste(layer, (int(cx - layer.width / 2), int(cy - layer.height / 2)), layer)


# ---------------------------------------------------------------- backgrounds
def nebula(seed=2, c1=(70, 40, 140), c2=(20, 90, 160), strength=0.55):
    a = fbm2(W // 4, H // 4, 3, 5, seed)
    b = fbm2(W // 4, H // 4, 2, 5, seed + 1)
    m = smoothstep(0.45, 0.85, a)[..., None]
    col = np.array(c1) * smoothstep(0.3, 0.8, b)[..., None] + np.array(c2) * (1 - smoothstep(0.3, 0.8, b))[..., None]
    neb = (m * col * strength).astype(np.float32)
    return np.asarray(Image.fromarray(np.clip(neb, 0, 255).astype(np.uint8)).resize((W, H), Image.BICUBIC), np.float32)


def gradient(top, bottom):
    t = np.linspace(0, 1, H, dtype=np.float32)[:, None, None]
    return np.broadcast_to(np.array(top, np.float32) * (1 - t) + np.array(bottom, np.float32) * t, (H, W, 3)).copy()


class Stars:
    def __init__(self, n=900, seed=5, ymax=1.0):
        r = np.random.default_rng(seed)
        self.x = r.uniform(0, W, n); self.y = r.uniform(0, H * ymax, n)
        self.depth = r.choice([0.3, 0.6, 1.0], n, p=[0.6, 0.3, 0.1])
        self.b = r.uniform(0.3, 1, n) ** 2; self.p = r.uniform(0, 6.28, n)
        self.extra = r.uniform(0, 1, n)
        self.col = np.array([[255, 255, 255], [200, 215, 255], [255, 230, 200]])[r.choice(3, n, p=[0.6, 0.25, 0.15])]

    def draw(self, img, t, bright=1.0, extra=0.0, drift=(0, 0)):
        d = ImageDraw.Draw(img)
        tw = 0.7 + 0.3 * np.sin(t * 2.0 + self.p)
        for i in range(len(self.x)):
            vis = 1.0 if self.extra[i] < 0.5 else np.clip((extra - (self.extra[i] - 0.5) / 0.5) * 3, 0, 1)
            b = self.b[i] * tw[i] * bright * vis
            if b < 0.04: continue
            x = (self.x[i] + drift[0] * self.depth[i]) % W; y = (self.y[i] + drift[1] * self.depth[i]) % H
            s = 0.8 + 1.8 * self.depth[i] * (0.6 + 0.4 * self.b[i])
            c = tuple(int(min(255, v * min(b, 1))) for v in self.col[i])
            d.ellipse([x - s, y - s, x + s, y + s], fill=c)


# ---------------------------------------------------------------- post FX
_yy, _xx = np.mgrid[0:H, 0:W].astype(np.float32)
VIGNETTE = (1 - 0.55 * smoothstep(0.55, 1.25, np.sqrt(((_xx - W / 2) / (W * 0.62)) ** 2 + ((_yy - H / 2) / (H * 0.62)) ** 2)))[..., None]
del _yy, _xx
_gr = np.random.default_rng(1)
GRAIN = [(_gr.normal(0, 7, (H // 2, W // 2))).astype(np.float32) for _ in range(6)]


def bloom(img, threshold=150, radius=18, amount=0.7):
    small = img.resize((W // 4, H // 4), Image.BILINEAR)
    a = np.asarray(small, np.float32)
    lum = a.mean(-1, keepdims=True)
    br = a * smoothstep(threshold, 255, lum)
    b = Image.fromarray(np.clip(br, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(radius / 4))
    b = np.asarray(b.resize((W, H), Image.BILINEAR), np.float32)
    return np.asarray(img, np.float32) + b * amount


def finish(arr, frame_idx, grain=True, vignette=True):
    """arr float32 HxWx3 -> uint8 with vignette + grain."""
    if vignette: arr = arr * VIGNETTE
    if grain:
        g = GRAIN[frame_idx % len(GRAIN)]
        g = np.repeat(np.repeat(g, 2, 0), 2, 1)[..., None]
        arr = arr + g
    return np.clip(arr, 0, 255).astype(np.uint8)


def chroma(arr, shift):
    if shift == 0: return arr
    out = arr.copy()
    out[..., 0] = np.roll(arr[..., 0], shift, 1)
    out[..., 2] = np.roll(arr[..., 2], -shift, 1)
    return out


def camera(img, zoom=1.0, dx=0.0, dy=0.0):
    if zoom == 1.0 and dx == 0 and dy == 0: return img
    w2, h2 = W / zoom, H / zoom
    x0 = (W - w2) / 2 + dx; y0 = (H - h2) / 2 + dy
    return img.transform((W, H), Image.EXTENT, (x0, y0, x0 + w2, y0 + h2), Image.BILINEAR)


def glow_text_layer(draw_fn, radius=10, color=(255, 220, 80), alpha=150):
    """Return an RGBA layer with a soft colored glow of whatever draw_fn draws."""
    m = Image.new("L", (W, H), 0)
    draw_fn(ImageDraw.Draw(m))
    m = m.filter(ImageFilter.GaussianBlur(radius)).point(lambda v: min(255, int(v * alpha / 255 * 2)))
    return Image.merge("RGBA", [Image.new("L", (W, H), c) for c in color] + [m])
