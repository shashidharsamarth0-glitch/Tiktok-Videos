// Episode: What if you shrank even tinier — to the size of a bacterium?  (needs core.js loaded first)
// Viewer request (@Layni Leon), sequel to ep_tiny.js. The cast stays normal size; the WORLD is scaled.
// Sets: COCOA (inside the buddy's mug, giant buddy face over the rim), DUST (floorboards, dust-bunny mountains,
// a dust mite), WATER (microbe world: bacteria with corkscrew flagella, water molecules), ROOM (buddy, normal size).
let CUR = null;
function lights(S, col, sky, gnd, hi, pos) {
  S.add(new THREE.HemisphereLight(sky, gnd, hi));
  const d = new THREE.DirectionalLight(col, 2.0); d.position.set(...pos); d.castShadow = true; d.shadow.mapSize.set(2048, 2048);
  Object.assign(d.shadow.camera, { left: -25, right: 25, top: 25, bottom: -25, near: 1, far: 140 }); d.shadow.bias = -0.0008;
  S.add(d); S.add(d.target); return d;
}

// ================================================================== COCOA (inside the mug)
const COCOA = new THREE.Scene();
COCOA.background = new THREE.Color(0xf3dcc0); COCOA.fog = new THREE.Fog(0xf3dcc0, 60, 160);
lights(COCOA, 0xfff0d8, 0xfff1dc, 0x7a5a40, 1.3, [10, 40, 20]);
const MUG = grp(COCOA), LQ = grp(MUG);
let ripples = [], marsh = [], steam = [];
{
  const inner = mat(0xf4f1ea, { side: THREE.DoubleSide, flatShading: false, roughness: 0.35 });
  mk(new THREE.CylinderGeometry(16, 15.5, 11, 48, 1, true), inner, MUG, [0, -2.5, 0], [0, 0, 0], [1, 1, 1], false);
  mk(new THREE.TorusGeometry(16.3, 0.7, 10, 64), mat(0x3b6fd8, { flatShading: false, roughness: 0.35 }), MUG, [0, 3, 0], [Math.PI / 2, 0, 0]);
  const cv = document.createElement("canvas"); cv.width = cv.height = 512; const g = cv.getContext("2d");
  const gr = g.createRadialGradient(256, 256, 20, 256, 256, 256); gr.addColorStop(0, "#7a4a2c"); gr.addColorStop(1, "#4e2c18");
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(230,190,150,${0.05 + rnd() * 0.08})`; g.beginPath(); g.ellipse(rnd() * 512, rnd() * 512, 20 + rnd() * 60, 6 + rnd() * 14, rnd() * 3, 0, 6.3); g.fill(); }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  mk(new THREE.CircleGeometry(15.9, 48), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.18, metalness: 0.05 }), LQ, [0, 0, 0], [-Math.PI / 2, 0, 0], [1, 1, 1], false);
  for (let i = 0; i < 3; i++) ripples.push(mk(new THREE.TorusGeometry(1, 0.05, 6, 40), new THREE.MeshBasicMaterial({ color: 0xc89a72, transparent: true, opacity: 0.6 }), LQ, [0, 0.03, 0], [Math.PI / 2, 0, 0], [1, 1, 1], false));
  const mm = mat(0xfffaf2, { roughness: 0.9 });
  for (const [x, z, s, r] of [[-6.5, -4, 3.2, 0.4], [5.5, -7.5, 3.8, 1.1], [-2.5, -11, 3.0, 2.0], [8.5, -1.5, 2.6, 0.7]]) {
    const b = mk(new THREE.BoxGeometry(s, s * 0.85, s), mm, LQ, [x, s * 0.2, z], [0.1, r, 0.08]); marsh.push(b); }
  const sm = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.18, roughness: 1, depthWrite: false });
  for (let i = 0; i < 10; i++) steam.push({ m: mk(new THREE.IcosahedronGeometry(1.6, 1), sm, COCOA, [0, 0, 0], [0, 0, 0], [1, 1, 1], false), x: (rnd() - 0.5) * 22, z: -4 - rnd() * 10, p: rnd() });
}
const cHero = makeChar(HERO_LOOK); LQ.add(cHero.root);
const GB = 9;
const gBud = makeChar(BUDDY_LOOK); COCOA.add(gBud.root); gBud.root.scale.setScalar(GB);

function cocoaScene(lt, T, f, p, sip) {   // sip 0..1 = the mug tilts toward the buddy's mouth
  CUR = COCOA;
  MUG.rotation.set(-0.3 * sip, 0, 0); MUG.position.set(0, -1.5 * sip, 0);
  const hz = lerp(0, -9, sip * sip), hx = lerp(0, -1.0, sip);
  cHero.root.position.set(hx, -1.3 + 0.08 * Math.sin(T * 2.2), hz); cHero.root.rotation.set(0, 0.15 * Math.sin(T * 0.9), sip * 0.6);
  pose(cHero, p, T, { y: -1.3 + 0.08 * Math.sin(T * 2.2) }); face(cHero, f, T); look(cHero, 0, 0.1);
  ripples.forEach((r, i) => { const k = ((T * 0.6 + i / 3) % 1); r.scale.setScalar(1.2 + k * 3.5); r.material.opacity = 0.6 * (1 - k); r.position.set(hx, 0.03, hz); });
  marsh.forEach((b, i) => { b.position.y = b.geometry.parameters.height * 0.15 + 0.12 * Math.sin(T * 1.7 + i * 2); b.rotation.z = 0.06 * Math.sin(T * 1.3 + i); });
  steam.forEach(s => { const k = (T * 0.25 + s.p) % 1; s.m.position.set(s.x + Math.sin(k * 6 + s.p * 9) * 1.5, 1 + k * 16, s.z); s.m.scale.setScalar(0.6 + k * 2.2); s.m.material.opacity = 0.18 * Math.sin(k * Math.PI); });
  // giant buddy leaning over the rim, face looking down into the mug
  pose(gBud, "stand", T); gBud.root.position.set(0.8, lerp(-9.8, -11.5, sip), lerp(-24, -20.5, sip)); gBud.root.rotation.set(0, -0.05, 0); gBud.torso.rotation.x = 0.1 * sip; gBud.head.rotation.x = 0.35 + 0.15 * sip;
  face(gBud, sip > 0.05 ? "shock" : "happy", T); look(gBud, -0.1, -0.9);
  if (sip > 0.05) gBud.mouth.o.scale.set(1.4, 1.0 + 0.3 * sip, 0.45);
}

// ================================================================== DUST (under the sofa)
const DUST = new THREE.Scene();
DUST.background = new THREE.Color(0xc9b9a2); DUST.fog = new THREE.Fog(0xc9b9a2, 30, 110);
const dSun = lights(DUST, 0xffe8c8, 0xfff0dc, 0x6a5240, 1.2, [12, 30, 18]);
const DW = grp(DUST);
let mite, dHero;
{
  mk(new THREE.PlaneGeometry(400, 400), mat(0xb07a4a, { roughness: 0.7 }), DW, [0, 0, 0], [-Math.PI / 2, 0, 0], [1, 1, 1], false);
  for (let i = -6; i <= 6; i++) mk(new THREE.BoxGeometry(1.4, 0.4, 400), mat(0x5a3a22), DW, [i * 24 + 9, -0.1, 0], [0, 0, 0], [1, 1, 1], false);
  for (let i = 0; i < 30; i++) mk(new THREE.BoxGeometry(0.5 + rnd() * 2, 0.05, 6 + rnd() * 20), mat(0x9a6638), DW, [(rnd() - 0.5) * 120, 0.02, (rnd() - 0.5) * 120], [0, 0, 0], [1, 1, 1], false);
  const bun = (x, z, s) => { const g = grp(DW, [x, 0, z]); const m = mat(0xb9b2a8, { roughness: 1 }), m2 = mat(0x9e968c, { roughness: 1 });
    for (let i = 0; i < 16; i++) { const r = s * (0.35 + rnd() * 0.4), a = rnd() * 6.28, d = rnd() * s * 0.7;
      mk(new THREE.IcosahedronGeometry(r, 1), i % 3 ? m : m2, g, [Math.cos(a) * d, r * 0.7 + rnd() * s * 0.5, Math.sin(a) * d], [rnd(), rnd(), rnd()], [1, 0.8, 1]); }
    for (let i = 0; i < 10; i++) mk(new THREE.CylinderGeometry(0.06, 0.06, s * 1.6, 4), m2, g, [(rnd() - 0.5) * s, s * 0.6, (rnd() - 0.5) * s], [rnd() * 3, rnd() * 3, rnd() * 3]);
    return g; };
  bun(-14, -26, 9); bun(10, -34, 12); bun(26, -18, 7); bun(-30, -10, 6); bun(-4, -48, 15);
  // a human hair (≈70 µm thick, so ~1/3 of you) lying across the floor
  const pts = []; for (let i = 0; i <= 20; i++) pts.push(new THREE.Vector3(-40 + i * 4, 0.3, -8 + Math.sin(i * 0.5) * 3 - i * 0.2));
  mk(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.3, 8), mat(0x3a2414, { flatShading: false, roughness: 0.4 }), DW, [0, 0, 0]);
  // a crumb boulder
  mk(new THREE.IcosahedronGeometry(3, 1), mat(0xe0a75a), DW, [-9, 1.8, -14], [0.3, 0.5, 0], [1.3, 0.7, 1]);
  // dust mite (about your size now): plump beige body, 8 legs, tiny eyes
  mite = { root: grp(DW, [0, 0, 0]), legs: [] }; const bm = mat(0xe3d2b4, { roughness: 0.6 }), lm = mat(0xb99d78);
  mk(new THREE.IcosahedronGeometry(1.0, 2), bm, mite.root, [0, 0.9, 0], [0, 0, 0], [1.4, 0.75, 1.0]);
  mk(new THREE.IcosahedronGeometry(0.42, 1), bm, mite.root, [1.45, 0.85, 0]);
  for (const s of [-1, 1]) { mk(new THREE.SphereGeometry(0.11, 8, 6), mat(0x111111), mite.root, [1.78, 0.98, s * 0.18], [0, 0, 0], [1, 1, 1], false);
    for (let i = 0; i < 4; i++) { const p = grp(mite.root, [0.8 - i * 0.55, 0.8, s * 0.5]); mite.legs.push(p);
      mk(new THREE.CylinderGeometry(0.07, 0.05, 1.3, 5), lm, p, [0, -0.25, s * 0.45], [s * -0.95, 0, 0]); } }
  dHero = makeChar(HERO_LOOK); DUST.add(dHero.root);
}

// ================================================================== WATER (microbe scale)
const WATER = new THREE.Scene();
WATER.background = new THREE.Color(0x1d6f7a); WATER.fog = new THREE.Fog(0x1d6f7a, 8, 42);
lights(WATER, 0xd8fff4, 0xbff5ff, 0x0b3a40, 1.5, [6, 30, 14]);
const WW = grp(WATER);
const bugs = [], mols = [], specks = [];
function makeBug(col) {
  const B = { root: new THREE.Group() }; const m = mat(col, { flatShading: false, roughness: 0.45, transparent: true, opacity: 0.92 });
  mk(new THREE.CapsuleGeometry(0.42, 1.5, 6, 14), m, B.root, [0, 0, 0], [0, 0, Math.PI / 2]);
  for (let i = 0; i < 4; i++) mk(new THREE.SphereGeometry(0.1, 8, 6), mat(new THREE.Color(col).multiplyScalar(0.6).getHex()), B.root, [-0.7 + i * 0.45, (rnd() - 0.5) * 0.3, 0.38], [0, 0, 0], [1, 1, 1], false);
  for (const s of [-1, 1]) { mk(new THREE.SphereGeometry(0.13, 10, 8), mat(0xffffff, { flatShading: false }), B.root, [1.05, 0.12, s * 0.2], [0, 0, 0], [1, 1, 1], false);
    mk(new THREE.SphereGeometry(0.065, 8, 6), mat(0x111111, { flatShading: false }), B.root, [1.15, 0.12, s * 0.22], [0, 0, 0], [1, 1, 1], false); }
  const pts = []; for (let i = 0; i <= 40; i++) { const t = i / 40; pts.push(new THREE.Vector3(-1.2 - t * 2.6, 0.2 * Math.sin(t * 25), 0.2 * Math.cos(t * 25))); }
  B.fl = grp(B.root); mk(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.045, 5), mat(new THREE.Color(col).multiplyScalar(0.75).getHex(), { flatShading: false }), B.fl, [0, 0, 0], [0, 0, 0], [1, 1, 1], false);
  return B;
}
{
  const cols = [0x8ad84a, 0xf28ab0, 0xb48af0, 0xf2c94a];
  for (let i = 0; i < 9; i++) { const b = makeBug(cols[i % 4]); WW.add(b.root);
    bugs.push({ b, x: (rnd() - 0.5) * 22, y: 0.5 + rnd() * 6, z: -3 - rnd() * 16, v: 0.5 + rnd() * 0.8, ry: (rnd() - 0.5) * 1.2, p: rnd() * 6 }); }
  const oM = mat(0xe8494a, { flatShading: false, roughness: 0.35 }), hM = mat(0xf4f4f4, { flatShading: false, roughness: 0.35 });
  for (let i = 0; i < 70; i++) { const g = grp(WW); mk(new THREE.SphereGeometry(0.22, 12, 10), oM, g, [0, 0, 0], [0, 0, 0], [1, 1, 1], false);
    for (const s of [-1, 1]) mk(new THREE.SphereGeometry(0.14, 10, 8), hM, g, [s * 0.18, 0.14, 0], [0, 0, 0], [1, 1, 1], false);
    mols.push({ g, a: rnd() * 6.28, b: rnd() * 3.14, r: 1.2 + rnd() * 5, sp: 2 + rnd() * 4, p: rnd(), rx: rnd() * 6, ry: rnd() * 6 }); }
  const sM = new THREE.MeshBasicMaterial({ color: 0xbff7ef, transparent: true, opacity: 0.5 });
  for (let i = 0; i < 90; i++) specks.push({ m: mk(new THREE.IcosahedronGeometry(0.03 + rnd() * 0.05, 0), sM, WW, [0, 0, 0], [0, 0, 0], [1, 1, 1], false), x: (rnd() - 0.5) * 30, y: rnd() * 14 - 3, z: -rnd() * 26 + 6, p: rnd() });
}
const wHero = makeChar(HERO_LOOK); WATER.add(wHero.root);
function waterBase(lt, T, grow, molOn) {
  CUR = WATER; WW.scale.setScalar(grow);
  bugs.forEach((u, i) => { const x = ((u.x + T * u.v * 1.2 + 30) % 30) - 15; u.b.root.position.set(x, u.y + 0.3 * Math.sin(T + u.p), u.z);
    u.b.root.rotation.set(0.15 * Math.sin(T * 0.7 + u.p), u.ry, 0.1 * Math.sin(T * 1.1 + u.p)); u.b.fl.rotation.x = T * 14 + u.p; });
  mols.forEach(m => { m.g.visible = molOn > 0; });
  specks.forEach(s => s.m.position.set(s.x + 0.4 * Math.sin(T * 0.5 + s.p * 9), s.y + ((T * 0.15 + s.p) % 1) * 1.5, s.z));
}
function molsAround(c, T, k) {   // molecules zip around and slam into the hero from every side
  mols.forEach((m, i) => { const ph = (T * m.sp * 0.35 + m.p) % 1; const r = m.r * (1 - ph) + 0.55;
    const a = m.a + T * 0.3, b = m.b;
    m.g.position.set(c.x + r * Math.sin(b) * Math.cos(a), c.y + 1.2 + r * Math.cos(b), c.z + r * Math.sin(b) * Math.sin(a));
    m.g.rotation.set(m.rx + T * 3, m.ry + T * 2, 0); m.g.scale.setScalar(k / WW.scale.x); });
}

// ================================================================== ROOM (end: the buddy, normal size)
const ROOM = new THREE.Scene();
ROOM.background = new THREE.Color(0xf6e7c9); ROOM.fog = new THREE.Fog(0xf6e7c9, 20, 60);
lights(ROOM, 0xfff0d8, 0xfff1dc, 0x8a7a66, 1.25, [6, 14, 10]);
const rBud = makeChar(BUDDY_LOOK); ROOM.add(rBud.root);
let stache;
{
  const cv = document.createElement("canvas"); cv.width = cv.height = 256; const g = cv.getContext("2d");
  g.fillStyle = "#efe4cf"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#9fb8a6"; g.fillRect(0, 0, 128, 128); g.fillRect(128, 128, 128, 128);
  const tex = new THREE.CanvasTexture(cv); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(12, 12); tex.colorSpace = THREE.SRGBColorSpace;
  mk(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 }), ROOM, [0, 0, 0], [-Math.PI / 2, 0, 0], [1, 1, 1], false);
  mk(new THREE.PlaneGeometry(60, 20), mat(0xf6e7c9), ROOM, [0, 10, -4]);
  const cab = mat(0x6f9c88);
  for (let i = 0; i < 5; i++) { mk(new THREE.BoxGeometry(1.3, 1.0, 0.7), cab, ROOM, [-2.8 + i * 1.4, 0.5, -3.6]); mk(new THREE.BoxGeometry(1.3, 0.8, 0.5), cab, ROOM, [-2.8 + i * 1.4, 3.2, -3.7]); }
  mk(new THREE.BoxGeometry(7.2, 0.1, 0.8), mat(0xe9e4dc), ROOM, [0, 1.05, -3.6]);
  mk(new THREE.PlaneGeometry(1.8, 1.2), new THREE.MeshBasicMaterial({ color: 0xa9d8ff }), ROOM, [2.2, 2.1, -3.95]);
  for (const [w, h, x, y] of [[1.9, 0.07, 2.2, 2.7], [1.9, 0.07, 2.2, 1.5], [0.07, 1.25, 1.27, 2.1], [0.07, 1.25, 3.13, 2.1], [0.05, 1.25, 2.2, 2.1]])
    mk(new THREE.BoxGeometry(w, h, 0.05), mat(0xffffff), ROOM, [x, y, -3.9]);
  stache = mk(new THREE.BoxGeometry(0.34, 0.06, 0.05), mat(0x5b3420), rBud.head, [0, 0.29, 0.46], [0, 0, 0], [1, 1, 1], false);
}

// ================================================================== choreography
const SCENES = {
  hook(lt, T, s, dur) {   // cold open: the absurd moment first — tiny hero in the buddy's cocoa, deadpan wave
    const t2 = s[1];
    cocoaScene(lt, T, lt < t2 ? "neutral" : (lt < 2.9 ? "smug" : "neutral"), "wave", 0);
    const k = ease(lt / dur);
    camAt([lerp(0.9, 0.5, k), 0.9, lerp(6.6, 6.0, k)], [0, -0.43, -14]);
    return anchors(cHero);
  },
  shrink(lt, T, s, dur) {
    CUR = DUST; const t2 = s[1];
    const g = lerp(0.06, 1, ease((lt - t2 - 0.3) / 1.4)); DW.scale.setScalar(g);
    dHero.root.position.set(0, 0, 0); dHero.root.rotation.set(0, lt < t2 ? 0.25 : 0.55, 0); dHero.root.scale.setScalar(1);
    const shocked = lt > t2 + 0.3;
    pose(dHero, lt < t2 ? (lt < 1.4 ? "stand" : "shrug") : (shocked ? "hug" : "stand"), T, {}); face(dHero, lt < 1.4 ? "neutral" : (lt < t2 ? "smug" : "shock"), T);
    look(dHero, lt < t2 ? 0.3 : -0.4, lt < t2 ? 0 : 0.6); if (shocked && lt > t2 + 1.6) dHero.head.rotation.x = -0.2;
    frost(dHero, 0); dHero.icicles.forEach(i => (i.visible = false));
    // the mite wanders in after the world has grown
    const mx = lerp(8, 2.4, ease((lt - t2 - 1.4) / 2.0)); mite.root.position.set(mx / Math.max(g, 0.01), 0, -3.2 / Math.max(g, 0.01)); mite.root.rotation.set(0, Math.PI + 0.3, 0);
    mite.root.scale.setScalar(1 / Math.max(g, 0.01)); mite.root.visible = g > 0.9;
    mite.legs.forEach((l, i) => (l.rotation.y = 0.35 * Math.sin(T * 12 + i * 1.7)));
    const c = ease((lt - t2 - 0.2) / 2.0), c1 = ease(lt / t2);
    camAt([lerp(lerp(1.5, 1.2, c1), 3.2, c), lerp(2.0, 3.0, c), lerp(lerp(6.6, 5.8, c1), 10.5, c)], [lerp(0.1, 1.2, c), lerp(1.35, 0.7, c), lerp(0, -4, c)]);
    dSun.position.set(14, 36, 22); dSun.target.position.set(0, 0, -6);
    return Object.assign(anchors(dHero), { mite: proj(new THREE.Vector3(2.4, 2.2, -3.2)) });
  },
  micro(lt, T, s, dur) {
    const t2 = s[1], tStop = s[1] + 2.67;   // "and you stop..." = sentence 2 + ~2.67 s
    const grow = lerp(0.12, 1, ease((lt - 0.2) / 1.3)); waterBase(lt, T, grow, 0);
    const swimming = lt > t2 && lt < tStop;
    // honey: slow, heavy strokes; then stops dead (no glide at all)
    const xs = lt < t2 ? 0 : (lt < tStop ? (lt - t2) * 0.55 : (tStop - t2) * 0.55);
    wHero.root.position.set(-1.0 + xs, 1.6 + 0.08 * Math.sin(T * 1.5), 0); wHero.root.rotation.set(0, 0.45, swimming ? -0.95 : (lt < t2 ? 0.05 * Math.sin(T) : -0.95));
    pose(wHero, lt < t2 ? "float" : "float", swimming ? T * 0.45 : T * 0.12, { y: 1.6 + 0.08 * Math.sin(T * 1.5) });
    face(wHero, lt < 1.2 ? "shock" : (lt < t2 ? "happy" : (lt < tStop ? "sad" : "shock")), T); look(wHero, 0.4, 0.2);
    frost(wHero, 0);
    const k = ease(lt / dur), c2 = ease((lt - tStop + 0.2) / 0.5);
    const hx = wHero.root.position.x;
    camAt([hx + lerp(lerp(3.2, 2.4, k), 2.0, c2), lerp(2.9, 2.6, k), lerp(lerp(8.5, 7.0, k), 5.6, c2)], [hx + lerp(0.4, 1.0, c2), lerp(2.0, 2.0, c2), 0]);
    return anchors(wHero);
  },
  jiggle(lt, T, s, dur) {
    waterBase(lt, T, 1, 1);
    // Brownian jitter: random kicks, tumbling, zig-zag path
    const n = (a) => Math.sin(T * 23 + a) * 0.5 + Math.sin(T * 37 + a * 2.3) * 0.3 + Math.sin(T * 11 + a * 4.1) * 0.4;
    const pos = new THREE.Vector3(0.2 + 0.25 * n(1) + Math.sin(lt * 2.6) * 0.6, 1.6 + 0.22 * n(2), 0.2 * n(3));
    wHero.root.position.copy(pos); wHero.root.rotation.set(0.25 * n(4), 0.4 + 0.4 * n(5), -0.6 + 0.5 * n(6) + lt * 0.25);
    pose(wHero, lt < 2.8 ? "float" : "yell", T * 1.6, { y: pos.y }); face(wHero, lt < 2.8 ? "scared" : "shock", T); look(wHero, 0.5 * n(7), 0.3 * n(8));
    frost(wHero, 0);
    molsAround(pos, T, 1);
    const sh = 0.08 * n(9), k = ease(lt / dur);
    camAt([lerp(2.6, 1.4, k) + sh, 2.7 + sh, lerp(6.8, 5.2, k)], [pos.x * 0.6 + 0.2, 2.0, 0]);
    return anchors(wHero);
  },
  twist(lt, T, s, dur) {
    const tCut = s[0] + 2.0, t2 = s[1];
    if (lt < tCut) {   // corkscrew swim behind a bacterium
      waterBase(lt, T, 1, 0);
      const x = -2 + lt * 2.2; const lead = bugs[1].b.root;
      lead.position.set(x + 4.0, 1.9, 0.3); lead.rotation.set(0, 0.25, 0);
      wHero.root.position.set(x, 1.7, 0); wHero.root.rotation.set(T * 9, 0.35, -Math.PI / 2 + 0.1);   // drill-spin
      pose(wHero, "lift", T, { y: 1.7 }); wHero.root.position.y = 1.7; face(wHero, "happy", T); look(wHero, 0.5, 0); frost(wHero, 0);
      camAt([x + 3.6, 3.0, 6.6], [x + 1.8, 1.9, 0]);
      return anchors(wHero);
    }
    const sip = ease((lt - t2 - 0.25) / 1.1);
    cocoaScene(lt, T, lt < t2 ? "happy" : "shock", lt < t2 ? "stand" : "yell", sip);
    const k = ease((lt - tCut) / 1.2);
    camAt([lerp(1.8, 0.5, k), 0.9 + 0.12 * Math.sin(T * 20) * sip, lerp(7.6, 6.0, k)], [0, -0.43, -14]);
    return Object.assign(anchors(cHero), { sip });
  },
  end(lt, T, s, dur) {
    CUR = ROOM;
    rBud.root.position.set(0, 0, 0); rBud.root.rotation.set(0, -0.15, 0);
    pose(rBud, "mug", T); rBud.mug.visible = true; face(rBud, lt < s[1] ? "happy" : "smug", T); look(rBud, 0.15, 0.1);
    stache.visible = true;
    const k = ease(lt / dur); camAt([lerp(0.9, 0.6, k), lerp(2.5, 2.4, k), lerp(4.6, 4.1, k)], [0, 2.15, 0]);
    return Object.assign(anchors(rBud), { belly: proj(new THREE.Vector3(0.05, 1.25, 0.45)) });
  },
};

window.EP = {
  scenes: SCENES,
  sceneFor: id => CUR,
  interior: id => true,
};
window.ready = true;
