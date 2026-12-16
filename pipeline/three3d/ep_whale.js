// Episode: What if a whale fell from a skyscraper... onto a cat?  (needs core.js loaded first)
// Viewer request "WHALE", sequel #4. Same city at SUNSET, plus the cat's little sidewalk sushi table. ST = street (ground y = 0.22), RF = roof.
let CUR = null; const TOWER_H = 160, FACE_Z = -6, G = 0.22;

function facadeTex(base, glass, lit, cols, rows, seed) {   // SUNSET version: returns {map, em}: some windows glow
  const mkC = () => { const c = document.createElement("canvas"); c.width = c.height = 256; return c; };
  const c = mkC(), e = mkC(), g = c.getContext("2d"), h = e.getContext("2d");
  g.fillStyle = base; g.fillRect(0, 0, 256, 256); h.fillStyle = "#000"; h.fillRect(0, 0, 256, 256); let s = seed;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647); for (let i = 0; i < 5; i++) r();
  const cw = 256 / cols, rh = 256 / rows;
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const on = r() < 0.2, b = [i * cw + cw * 0.14, j * rh + rh * 0.2, cw * 0.72, rh * 0.62];
    g.fillStyle = on ? lit : glass; g.fillRect(...b); if (on) { h.fillStyle = lit; h.fillRect(...b); } }
  return [c, e].map(k => { const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; });
}
const TEX = [facadeTex("#d09a88", "#a87484", "#ffd98a", 6, 6, 7), facadeTex("#b98a94", "#8f687f", "#ffe7b0", 6, 7, 11),
             facadeTex("#dcaa8c", "#b07c80", "#ffc870", 7, 6, 19), facadeTex("#a88098", "#d79a8c", "#fff0c8", 5, 8, 23)];
function tower(parent, x, z, w, d, h, ti, y0 = 0) {
  const rep = [Math.max(1, Math.round(w / 6)), Math.max(1, Math.round(h / 8))];
  const [map, em] = TEX[ti % TEX.length].map(q => { const t = q.clone(); t.needsUpdate = true; t.repeat.set(...rep); return t; });
  const b = mk(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ map, emissiveMap: em, emissive: 0xffffff, emissiveIntensity: 0.28, roughness: 0.8 }), parent, [x, y0 + h / 2, z]);
  mk(new THREE.BoxGeometry(w + 0.6, 0.8, d + 0.6), mat(0x8a5f6c), parent, [x, y0 + h + 0.4, z]); return b;
}
function lights(S, fogC, near, far) {
  S.fog = new THREE.Fog(fogC, near, far); S.add(new THREE.HemisphereLight(0xffdcc8, 0x7a5a70, 1.5));
  const sun = new THREE.DirectionalLight(0xffc890, 2.3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 140 }); sun.shadow.bias = -0.0008; S.add(sun); S.add(sun.target);
  const key = new THREE.PointLight(0xffe0b8, 12, 16, 1.6); S.add(key); sun.key = key; return sun;
}
// ------------------------------------------------------------------ STREET set
const ST = new THREE.Scene(); const sunS = lights(ST, 0xf0a088, 60, 300);
{
  mk(new THREE.PlaneGeometry(800, 800), mat(0xa07a80), ST, [0, -0.02, 0], [-Math.PI / 2, 0, 0], [1, 1, 1], false);
  mk(new THREE.BoxGeometry(400, 0.22, 10), mat(0xd8b4a2), ST, [0, 0.11, -1], [0, 0, 0], [1, 1, 1], false);       // sidewalk z -6..4
  for (let x = -200; x < 200; x += 2.5) mk(new THREE.BoxGeometry(0.05, 0.23, 10), mat(0xb8948a), ST, [x, 0.115, -1], [0, 0, 0], [1, 1, 1], false);
  mk(new THREE.BoxGeometry(400, 0.26, 0.3), mat(0xe8ccb8), ST, [0, 0.13, 4.0], [0, 0, 0], [1, 1, 1], false);       // curb
  mk(new THREE.PlaneGeometry(400, 14), mat(0x5c4a5e, { roughness: 0.95 }), ST, [0, 0.0, 11], [-Math.PI / 2, 0, 0], [1, 1, 1], false);
  for (let x = -200; x < 200; x += 7) mk(new THREE.PlaneGeometry(3.5, 0.25), mat(0xf2d24a), ST, [x, 0.01, 11], [-Math.PI / 2, 0, 0], [1, 1, 1], false);
  // the tower (face at z = FACE_Z) + entrance canopy
  tower(ST, 0, FACE_Z - 12, 26, 24, TOWER_H, 0);
  mk(new THREE.BoxGeometry(6, 3.8, 0.2), new THREE.MeshStandardMaterial({ color: 0x5d7aa4, roughness: 0.75, metalness: 0 }), ST, [0, 1.9, FACE_Z + 0.05]);
  // neighbours on our side and across the street
  const hs = [70, 120, 55, 95, 140, 60, 85, 110];
  for (let i = 0; i < 8; i++) { const x = (i % 2 ? 1 : -1) * (24 + Math.floor(i / 2) * 22); tower(ST, x, FACE_Z - 12 - (i % 3) * 3, 18, 22, hs[i], i + 1); }
  for (let i = 0; i < 9; i++) tower(ST, -88 + i * 22, 32 + (i % 2) * 4, 18, 18, 40 + ((i * 37) % 90), i + 2);
  // lamps, planter trees, parked cars
  for (let x = -60; x <= 60; x += 15) { const l = grp(ST, [x + 6, 0.22, 3.3]);
    mk(new THREE.CylinderGeometry(0.08, 0.1, 5, 6), mat(0x2f343d), l, [0, 2.5, 0]); mk(new THREE.BoxGeometry(0.4, 0.22, 0.9), mat(0xffe2a0, { emissive: 0xffc860, emissiveIntensity: 1.6 }), l, [0, 5, -0.35]); }
  for (const x of [-9, 9, -24, 24]) { const t = grp(ST, [x, 0.22, 2.4]); mk(new THREE.BoxGeometry(1.4, 0.7, 1.4), mat(0x8a8276), t, [0, 0.35, 0]);
    mk(new THREE.CylinderGeometry(0.12, 0.16, 1.6, 6), mat(0x6a4a2c), t, [0, 1.3, 0]); mk(new THREE.IcosahedronGeometry(1.2, 0), mat(0x5f9a45), t, [0, 2.6, 0]); }
  const carC = [0xe2a23a, 0x3b6fd8, 0xd8d8d8, 0xc0392b];
  for (let i = 0; i < 6; i++) { const c = grp(ST, [-40 + i * 15 + (i % 2) * 3, 0, 6.2]);
    mk(new THREE.BoxGeometry(4.2, 0.9, 1.9), mat(carC[i % 4], { roughness: 0.5 }), c, [0, 0.75, 0]);
    mk(new THREE.BoxGeometry(2.4, 0.75, 1.7), new THREE.MeshStandardMaterial({ color: 0x2a3644, roughness: 0.2 }), c, [-0.2, 1.55, 0]);
    for (const wx of [-1.3, 1.3]) for (const wz of [-0.85, 0.85]) mk(new THREE.CylinderGeometry(0.38, 0.38, 0.25, 12), mat(0x15161a), c, [wx, 0.38, wz], [Math.PI / 2, 0, 0]); }
}
// ------------------------------------------------------------------ ROOF set
const RF = new THREE.Scene(); const sunR = lights(RF, 0xf0a088, 60, 380);
{
  mk(new THREE.BoxGeometry(26, 1, 24), mat(0xc09a90), RF, [0, -0.5, -9]);                    // deck (edge at z = 3)
  tower(RF, 0, -9, 26, 24, TOWER_H - 1, 0, -TOWER_H);                                        // the tower below the deck
  mk(new THREE.BoxGeometry(26, 1.05, 0.35), mat(0xd8b0a0), RF, [0, 0.52, 2.85]);              // parapet
  mk(new THREE.BoxGeometry(3.4, 2.2, 2.4), mat(0xa8adb5), RF, [-6.5, 1.1, -4]); mk(new THREE.CylinderGeometry(0.9, 0.9, 0.3, 12), mat(0x60656e), RF, [-6.5, 2.3, -4]);
  mk(new THREE.CylinderGeometry(1.6, 1.6, 3, 10), mat(0x8a5a3a), RF, [7, 3.2, -8]); mk(new THREE.ConeGeometry(1.75, 1.1, 10), mat(0x6a4430), RF, [7, 5.2, -8]);
  for (const x of [5.8, 8.2]) mk(new THREE.CylinderGeometry(0.1, 0.1, 1.8, 6), mat(0x5a3a28), RF, [x, 0.9, -8]);
  mk(new THREE.CylinderGeometry(0.08, 0.12, 14, 6), mat(0xd8d8d8), RF, [-2, 7, -14]);
  // the city far below
  mk(new THREE.PlaneGeometry(1600, 1600), mat(0x9a7078), RF, [0, -TOWER_H, 0], [-Math.PI / 2, 0, 0], [1, 1, 1], false);
  for (let i = -10; i <= 10; i++) { mk(new THREE.PlaneGeometry(1600, 6), mat(0x5c4a5e), RF, [0, -TOWER_H + 0.05, i * 40 + 20], [-Math.PI / 2, 0, 0], [1, 1, 1], false);
    mk(new THREE.PlaneGeometry(6, 1600), mat(0x5c4a5e), RF, [i * 40 + 20, -TOWER_H + 0.05, 0], [-Math.PI / 2, 0, 0], [1, 1, 1], false); }
  let k = 0;
  for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) { if (Math.abs(i) <= 0 && Math.abs(j) <= 0) continue; k++;
    const h = 30 + ((k * 53) % 110) * (Math.abs(i) + Math.abs(j) < 3 ? 1 : 0.7);
    tower(RF, i * 40 + ((k * 7) % 9) - 4, j * 40 + ((k * 13) % 9) - 4, 16 + (k % 3) * 4, 16 + (k % 2) * 6, h, k, -TOWER_H); }
}

// tall skyline behind the roof so it reads as a city, not a desert
[[-34, -62, 40], [-12, -78, 22], [10, -66, 55], [32, -74, 30], [54, -60, 12], [-58, -58, 18], [-80, -40, 46], [76, -44, 38], [-52, -24, 8], [24, -100, 70], [-24, -110, 62], [-70, -86, 28], [100, -70, 20], [58, -96, 50]].forEach(([x, z, up], i) => tower(RF, x, z, 15 + (i % 3) * 3, 15, TOWER_H + up, i, -TOWER_H));
// ------------------------------------------------------------------ cast + props
const CS = 0.8;
const cat = makeCat(CAT_HERO_LOOK); ST.add(cat.root);
const bud = makeChar(BUDDY_LOOK); RF.add(bud.root);
const wS = makeWhale(ST), wR = makeWhale(RF);
const chute = makeParachute(ST, 7.5, 9);
const steel = mat(0xe8ecf2, { roughness: 0.3, metalness: 0.2, emissive: 0x555a62 });
{ const f = grp(cat.arms[1], [0, -0.42, 0.02]); f.rotation.x = Math.PI / 2;   // fork (points up when the arm is held forward)
  mk(new THREE.CylinderGeometry(0.028, 0.034, 0.6, 6), steel, f, [0, 0.2, 0]); mk(new THREE.BoxGeometry(0.24, 0.07, 0.04), steel, f, [0, 0.52, 0]);
  for (const x of [-0.1, 0, 0.1]) mk(new THREE.BoxGeometry(0.04, 0.26, 0.04), steel, f, [x, 0.67, 0]);
  const n = grp(cat.arms[0], [0, -0.42, 0.02]); n.rotation.x = Math.PI / 2; mk(new THREE.CylinderGeometry(0.034, 0.034, 0.34, 6), mat(0x5a2c1c), n, [0, 0.08, 0]); mk(new THREE.BoxGeometry(0.1, 0.5, 0.025), steel, n, [0.02, 0.5, 0]); }
{ const b = grp(cat.torso, [0, 0.36, 0.36]); mk(new THREE.SphereGeometry(0.27, 14, 10), mat(0xffffff, { emissive: 0x444444 }), b, [0, 0, 0], [0, 0, 0], [1, 1.05, 0.22]);   // bib with a little fish
  const r = mat(0xe23b3b); mk(new THREE.SphereGeometry(0.1, 10, 8), r, b, [-0.03, -0.03, 0.06], [0, 0, 0], [1.2, 0.7, 0.3]); mk(new THREE.ConeGeometry(0.075, 0.11, 3), r, b, [0.12, -0.03, 0.06], [0, 0, Math.PI / 2], [1, 1, 0.3]); }
const TZ = 2.45, TY = 0.66;
const table = grp(ST, [0, G, TZ]);
{ const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d"); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? "#e0453e" : "#fff6ea"; x.fillRect(i * 32, j * 32, 32, 32); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 });
  mk(new THREE.CylinderGeometry(0.82, 0.86, 0.07, 22), m, table, [0, TY - 0.03, 0]); mk(new THREE.CylinderGeometry(0.06, 0.06, TY, 8), mat(0x4a3a40), table, [0, TY / 2, 0]); mk(new THREE.CylinderGeometry(0.4, 0.42, 0.05, 14), mat(0x4a3a40), table, [0, 0.03, 0]);
  mk(new THREE.CylinderGeometry(0.36, 0.26, 0.05, 22), mat(0xffffff, { flatShading: false }), table, [0, TY + 0.03, 0.12]); }
const stool = mk(new THREE.CylinderGeometry(0.4, 0.44, 0.2, 14), mat(0x8a4a32), ST, [0, G + 0.1, 1.45]);
// chalkboard sign: CATCH OF THE DAY (arrow up)
const sign = grp(ST, [-1.75, G, 1.5]); sign.rotation.y = 0.28;
{ const c = document.createElement("canvas"); c.width = 256; c.height = 340; const x = c.getContext("2d"); x.fillStyle = "#26302e"; x.fillRect(0, 0, 256, 340); x.fillStyle = "#fff4dc"; x.textAlign = "center"; x.font = "bold 46px DejaVu Sans, sans-serif";
  x.fillText("CATCH", 128, 62); x.fillText("OF THE", 128, 114); x.fillText("DAY", 128, 166); x.fillStyle = "#ff6a5a"; x.beginPath(); x.moveTo(128, 190); x.lineTo(188, 254); x.lineTo(148, 254); x.lineTo(148, 318); x.lineTo(108, 318); x.lineTo(108, 254); x.lineTo(68, 254); x.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; mk(new THREE.BoxGeometry(1.0, 1.32, 0.08), mat(0x8a5a36), sign, [0, 0.82, 0], [-0.1, 0, 0]);
  mk(new THREE.PlaneGeometry(0.88, 1.18), new THREE.MeshBasicMaterial({ map: t }), sign, [0, 0.825, 0.05], [-0.1, 0, 0], [1, 1, 1], false); for (const s of [-1, 1]) mk(new THREE.BoxGeometry(0.07, 0.3, 0.07), mat(0x8a5a36), sign, [s * 0.42, 0.12, 0.05]); }
const blob = mk(new THREE.CircleGeometry(1, 32), new THREE.MeshBasicMaterial({ color: 0x2a1428, transparent: true, opacity: 0.5, depthWrite: false }), ST, [0, G + 0.02, 1], [-Math.PI / 2, 0, 0], [1, 1, 1], false);
const pianos = []; for (let i = 0; i < 11; i++) { const p = makePiano(ST); p.rotation.order = "YXZ"; pianos.push(p); }
const fish = grp(ST); { const m = mat(0xf0525a, { roughness: 0.4, emissive: 0x40080a }); mk(new THREE.SphereGeometry(0.2, 12, 8), m, fish, [0, 0, 0], [0, 0, 0], [1.35, 0.75, 0.5]); fish.tail = grp(fish, [0.25, 0, 0]); mk(new THREE.ConeGeometry(0.15, 0.2, 3), m, fish.tail, [0.07, 0, 0], [0, 0, Math.PI / 2], [1, 1, 0.35]);
  mk(new THREE.SphereGeometry(0.045, 8, 6), mat(0xffffff), fish, [-0.17, 0.04, 0.085]); mk(new THREE.SphereGeometry(0.022, 8, 6), mat(0x111118), fish, [-0.18, 0.04, 0.125]); }
// water spray (instanced droplets)
const ND = 520, drops = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.055, 1), new THREE.MeshStandardMaterial({ color: 0x8fd6f7, emissive: 0x3a86b0, emissiveIntensity: 0.5, roughness: 0.2, transparent: true, opacity: 0.88 }), ND); drops.frustumCulled = false; ST.add(drops);
const DR = []; for (let i = 0; i < ND; i++) DR.push([rnd(), rnd(), rnd(), rnd()]);
const puddle = mk(new THREE.CircleGeometry(1, 26), new THREE.MeshStandardMaterial({ color: 0x9fd4ee, roughness: 0.1, transparent: true, opacity: 0.6, depthWrite: false }), ST, [0, G + 0.03, 1.9], [-Math.PI / 2, 0, 0], [1, 1, 1], false);
function spray(q, from, to) { drops.visible = q >= 0 && q < 2.2; if (!drops.visible) return; const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), V = new THREE.Vector3(), FL = 1.0;
  for (let i = 0; i < ND; i++) { const [a, b, c, e] = DR[i], t = q - a * 0.75, k = t / FL; let s = 0;
    if (t > 0 && t < FL) { s = 0.6 + 1.3 * e * e; V.set(lerp(from.x, to.x + (b - 0.5) * 2.8, k), lerp(from.y, to.y, k) + (11 + 3.5 * (c - 0.5)) * k * (1 - k), lerp(from.z, to.z + (c - 0.5) * 2, k)); }
    S.setScalar(s); M.compose(V, Q, S); drops.setMatrixAt(i, M); } drops.instanceMatrix.needsUpdate = true; }

// ------------------------------------------------------------------ helpers
const fur0 = new THREE.Color(CAT_HERO_LOOK.fur);
function reset() {
  for (const o of [wS.root, wR.root, chute, blob, fish, drops, puddle]) o.visible = false; pianos.forEach(p => p.visible = false);
  for (const o of [table, stool, sign]) o.visible = true;
  wS.root.scale.setScalar(1); wR.root.scale.setScalar(1); chute.scale.setScalar(1); chute.canopy.scale.setScalar(1); chute.rotation.set(0, 0, 0);
  cat.root.visible = true; cat.root.rotation.set(0, 0, 0); cat.root.scale.setScalar(CS); cat.m.skin.color.copy(fur0); bud.mug.visible = false; bud.root.rotation.set(0, 0, 0);
}
const CY = G + 0.2;   // cat stands on the stool
function dine(T, f, lx = 0, ly = 0, chop = 0) {   // cat at the table, cutlery up
  pose(cat, "hold", T, { y: CY }); cat.root.position.x = 0; cat.root.position.z = 1.45; cat.arms[0].rotation.set(-1.4 + chop * 0.35 * Math.sin(T * 14), 0, -0.25); cat.arms[1].rotation.set(-1.4 - chop * 0.35 * Math.sin(T * 14), 0, 0.25);
  cat.head.rotation.x = 0; catTail(cat, T, 0.4, 4); face(cat, f, T); look(cat, lx, ly);
}
function shade(k) { blob.visible = k > 0; blob.scale.set(0.5 + 3.4 * k, 0.3 + 2.1 * k, 1); blob.material.opacity = 0.2 + 0.35 * k; }
function beforeR() { const S = CUR === RF ? sunR : sunS, c = cam.position;
  S.target.position.set(c.x * 0.6, CUR === RF ? 0 : Math.max(0, c.y - 4), CUR === RF ? 0 : c.z > 20 ? 0 : c.z - 8); S.position.set(S.target.position.x + 14, S.target.position.y + 24, S.target.position.z + 22);
  S.key.position.set(c.x * 0.6 + 0.8, c.y + 1.2, c.z * 0.75); }
function catA() { const a = anchors(cat); const h = wp(cat.head); h.y += 0.8 * CS; a.head = proj(h); return a; }

// ------------------------------------------------------------------ choreography
const SCENES = {
  hook(lt, T, s, dur) {   // FLASH-FORWARD near-freeze: whale right overhead, cat with bib + fork, unbothered
    reset(); CUR = ST; const t2 = s[1] + 1.55, t3 = s[1] + 2.55, k = ease(lt / dur);
    dine(T, lt < t3 ? "happy" : "smug", 0, lt < t2 ? 0.9 : 0, lt > t3 ? 1 : 0.35); if (lt < t2) cat.head.rotation.x = -0.15; shade(1);
    wS.root.visible = true; wS.root.position.set(-0.3, 4.75 - 0.06 * lt, -0.4); wS.root.rotation.set(0.1 + 0.03 * Math.sin(T * 2), 0.5, 0.06 * Math.sin(T * 2.6)); whaleSwim(wS, T, 0.5, 9); whaleFace(wS, "panic", -0.5, -0.8);
    if (lt < t2) camAt([lerp(0.9, 0.6, k), 1.5, lerp(12.4, 11.2, k)], [0.25, 2.0, 1]);
    else if (lt < t3) camAt([-2.0, 1.1, 9.0], [0.35, 1.75, 1]);
    else camAt([0.5, 1.75, lerp(6.4, 6.0, (lt - t3) / 2)], [0, 1.15, 1.6]);
    return Object.assign(catA(), { whale: proj(wp(wS.root)) });
  },
  drop(lt, T, s, dur) {   // roof at sunset: one finger, one whale
    reset(); CUR = RF; const tPush = 1.25, tTip = 1.9; wR.root.visible = true; const q = Math.max(0, lt - tTip), rock = lt < tTip ? 0.03 * Math.sin(T * 5) : 0;
    const sl = lt < tPush ? 0 : lerp(0, 0.9, ease((Math.min(lt, tTip) - tPush) / (tTip - tPush)));
    wR.root.position.set(0.4, 2.75 - 6.5 * Math.max(0, q - 0.2) ** 2, 1.6 + sl + q * 1.9); wR.root.rotation.set(rock + Math.min(1.5, 0.5 * q + 1.1 * q * q), 0, 0); whaleSwim(wR, T, lt < tTip ? 0.15 : 0.6, lt < tTip ? 2 : 12); whaleFace(wR, lt < tPush ? "happy" : "panic", -0.5, lt < tPush ? 0 : -0.7);
    bud.root.position.set(-0.75, 0, -2.6); bud.root.rotation.y = 0.15;
    if (lt < tTip) { pose(bud, "point", T); bud.arms[1].rotation.set(-1.75 - 0.1 * sl, 0, 0.1); face(bud, lt < tPush ? "happy" : "smug", T); bud.head.rotation.y = -0.45; look(bud, -0.2, 0); bud.root.position.z = -2.6 + sl; bud.root.rotation.y = 0.15; }
    else { pose(bud, lt > tTip + 0.6 ? "wave" : "stand", T); face(bud, lt > tTip + 0.6 ? "happy" : "shock", T); bud.root.position.z = -1.0 + 1.6 * ease(q / 0.6); bud.root.rotation.y = -0.45; }
    const k = ease(lt / dur);
    if (lt < tPush) camAt([lerp(-10.2, -9.6, k), 3.6, 11.5], [0.1, 1.95, 1.1]);
    else if (lt < tTip) camAt([-5.4, 2.6, 2.4], [-0.4, 1.75, -1.7]);
    else camAt([-7.0, 3.0, 11.5], [0, lerp(1.9, 0.9, clamp(q)), 2.6]);
    return Object.assign(anchors(bud), { whale: proj(wp(wR.root)) });
  },
  fall(lt, T, s, dur) {   // spread-out cat falls "slowly" -> the whale rockets past -> tracking shots -> vertigo shot down to the street
    reset(); CUR = ST; const t1 = s[1], t2 = s[1] + 0.95, t3 = s[1] + 2.1, t4 = s[2]; const y = lt < t4 ? 140 - lt * 9 : 78 - (lt - t4) * 15;
    const p = new THREE.Vector3(0, y, FACE_Z + 7); pose(cat, "float", T); cat.root.scale.setScalar(1.15); catTail(cat, T, 0.5, 8);
    wS.root.visible = lt > t1 - 0.2; whaleSwim(wS, T, 0.6, 13); whaleFace(wS, "panic", -0.3, -0.8);
    if (lt < t2) {
      cat.root.position.set(p.x - 0.1, p.y - 0.8 + 0.12 * Math.sin(T * 5), p.z + 1.2); cat.root.rotation.set(-0.5, 0.15 * Math.sin(T * 2), 0.14 * Math.sin(T * 3)); face(cat, lt < t1 ? "smug" : "shock", T); look(cat, 0.3, lt < t1 ? 0 : 0.9 - 2 * clamp((lt - t1) / 0.6));
      const q = (lt - t1) / 0.8; wS.root.position.set(1.3, p.y + lerp(11, -13, q), p.z - 2.6); wS.root.rotation.set(1.05, 0.35, 0);
      if (lt < 1.15) camAt([0.5, p.y + 0.4, p.z + 6.2], [0, p.y + 0.3, p.z + 1]); else camAt([-0.9, p.y - 1.1, p.z + lerp(6.6, 8.4, ease((lt - t1 + 0.1) / 0.4))], [0.2, p.y + 0.45, p.z]);
    } else {
      cat.root.visible = false; const r = 0.05 * Math.sin(T * 21); wS.root.position.copy(p);
      if (lt < t3) { wS.root.rotation.set(0.75, 0.7, r); camAt([p.x + 1.6, p.y + 0.6, p.z + lerp(13.5, 12, (lt - t2))], [p.x + 0.4, p.y - 0.4, p.z]); }
      else if (lt < t4) { wS.root.rotation.set(0.95, 0.25, r); camAt([p.x - 1.4, p.y - 7.5, p.z + 8.2], [p.x, p.y - 0.8, p.z]); }
      else { const q = lt - t4; wS.root.position.z = p.z + 1.5; wS.root.rotation.set(1.15, -0.5, r); camAt([p.x + 2.2, p.y + 8.5, p.z + 8 - q * 0.5], [p.x, p.y - 2.6, p.z + 1]); }
    }
    const a = proj(wp(lt < t2 ? cat.root : wS.root)); return { head: a, foot: a, root: a };
  },
  energy(lt, T, s, dur) {   // cat sharpens his cutlery in a growing shadow -> whale + a rain of pianos
    reset(); CUR = ST; const t1 = 0.95;
    if (lt < t1) { dine(T, "smug", 0, 0.9, 1); shade(0.25 + 0.6 * lt); camAt([1.5 - lt * 0.5, 1.75, 6.6], [-0.35, 1.15, 1.5]); return catA(); }
    cat.root.visible = false; const y = 120 - lt * 10, p = new THREE.Vector3(0, y, FACE_Z + 8); wS.root.visible = true; wS.root.position.copy(p); wS.root.rotation.set(0.7, 0.45, 0.05 * Math.sin(T * 19)); whaleSwim(wS, T, 0.6, 13); whaleFace(wS, "panic", -0.5, 0.2);
    const SP = [[-2.6, 3.3, 1], [2.6, 3.9, 0], [0.2, 5.8, -2], [-3.4, -0.4, -1], [3.4, 0.4, -1], [-2.1, -3.2, 2], [2.4, -3.4, 1], [-4.4, 6.8, -3], [4.2, 7.2, -3], [0.4, -5.0, 0], [-0.6, 8.6, -2]];
    pianos.forEach((o, i) => { const q = ease((lt - t1 - 0.06 * i) / 0.45); o.visible = q > 0; o.scale.setScalar(0.85); o.position.set(p.x + SP[i][0], p.y + SP[i][1] + (1 - q) * 14 + 0.2 * Math.sin(T * 4 + i), p.z + SP[i][2]); o.rotation.set(0.5 * Math.sin(T * 2 + i), T * 0.8 + i * 1.3, 0.5 * Math.sin(T * 1.7 + i * 2)); });
    camAt([1.0, y - 0.5, p.z + lerp(16.5, 15, (lt - t1) / 2)], [0, y + 0.5, p.z]); const a = proj(p); return { head: a, foot: a, root: a };
  },
  chute(lt, T, s, dur) {   // FWOOMP: parachute -> relieved whale -> disappointed cat below
    reset(); CUR = ST; const tO = 1.0, t2 = s[0] + 2.75; wS.root.visible = true; const o = ease((lt - tO) / 0.35), q = Math.max(0, lt - tO), w = 0.12 * Math.exp(-q * 3) * Math.sin(q * 16);
    const y = lt < tO ? 64 - lt * 10 : 54 - q * 2.2, p = new THREE.Vector3(0, y, FACE_Z + 11);
    if (lt < t2) { cat.root.visible = false; wS.root.position.copy(p); wS.root.position.y += 1.4 * Math.exp(-q * 4) * Math.sin(Math.min(q * 9, 3.1)); wS.root.rotation.set(lerp(0.75, 0.06, o), 0.65, 0.07 * Math.sin(T * 1.8)); whaleSwim(wS, T, 0.4, lt < tO ? 13 : 2.5); whaleFace(wS, lt < tO + 0.45 ? "panic" : "happy", -0.3, lt < tO + 0.45 ? 0.6 : 0);
      chute.visible = lt > tO; chute.position.copy(wS.root.position); chute.position.y += 1.2; chute.canopy.scale.set(o * (1 + w), 0.4 + 0.6 * o - w, o * (1 + w)); chute.scale.set(Math.max(0.05, o), 1, Math.max(0.05, o)); chute.rotation.z = 0.06 * Math.sin(T * 1.8);
      if (lt < tO) camAt([1.2, y + 0.3, p.z + 12.5], [0.3, y, p.z]); else camAt([lerp(3.5, 2.0, clamp(q / 2)), y + 2.2, p.z + lerp(25, 29, ease(q / 0.6))], [0.3, y + 4.6, p.z]);
      const a = proj(wp(wS.root)); return { head: a, foot: a, root: a }; }
    dine(T, "sad", 0.2, 0.9); cat.arms[1].rotation.x = -0.9; shade(0.8); const d = lt - t2; wS.root.position.set(0.3, 7.6 - d * 1.2, -2.2); wS.root.rotation.set(0.06, 0.55, 0.06 * Math.sin(T * 1.8)); whaleSwim(wS, T, 0.3, 2.5); whaleFace(wS, "happy", -0.3, -0.6);
    chute.visible = true; chute.position.copy(wS.root.position); chute.position.y += 1.2; chute.rotation.z = 0.06 * Math.sin(T * 1.8); camAt([-1.3, 1.1, 12.6], [0.3, 2.35, 0]); return catA();
  },
  end(lt, T, s, dur) {   // feather-soft touchdown, sneeze, soaked cat ... and a fish lands on the plate
    reset(); CUR = ST; const tL = 1.0, tS = s[1] + 0.78, tW = tS + 0.75, tF = s[2] + 0.45, tC = s[2] + 1.35, t5 = s[2] + 3.4, t6 = s[2] + 5.15, again = sstep(t6, t6 + 1.6, lt); wS.root.visible = true;
    const land = ease(lt / tL), sq = lt > tL ? 0.07 * Math.exp(-(lt - tL) * 5) * Math.cos((lt - tL) * 14) : 0, inh = sstep(s[1], tS - 0.06, lt) * (lt < tS ? 1 : 0) + again * 0.9, blow = lt >= tS ? Math.exp(-(lt - tS) * 5) : 0;
    wS.root.position.set(0.55, lerp(4.8, G + 1.62, land), -2.5); wS.root.rotation.set(-0.2 * inh + 0.16 * blow, 0.82, 0); wS.root.scale.set(1 + sq + 0.08 * inh, 1 - sq + 0.09 * inh - 0.1 * blow, 1);
    whaleSwim(wS, T, 0.12, 2); whaleFace(wS, lt > s[1] + 0.12 && lt < tS + 0.35 || lt > t6 + 0.25 ? "squint" : "happy", -0.6, -0.4);
    if (lt < tL + 0.5) { chute.visible = true; const c = ease((lt - tL) / 0.5); chute.position.copy(wS.root.position); chute.position.y += 1.2; chute.canopy.scale.set(1, 1 - 0.8 * c, 1); chute.position.y -= 4 * c; }
    const bl = wp(wS.blow); spray(lt - tS, bl, new THREE.Vector3(0, G + 0.4, 2.1)); const wet = sstep(tS + 0.55, tW + 0.2, lt); cat.m.skin.color.copy(fur0).lerp(new THREE.Color(0x9a5220), wet * 0.75); puddle.visible = wet > 0; puddle.scale.setScalar(Math.max(0.01, 2.0 * wet));
    const tw = lt - tW;
    if (lt < tS) dine(T, lt < s[1] ? "sad" : "neutral", 0.6, 0.2); else if (lt < tW - 0.2) dine(T, "shock", 0.2, 0.9); else if (lt < tF + 0.1) dine(T, "angry", 0, -0.1); else dine(T, lt < tF + 0.3 ? "shock" : "smug", 0, lt < tC ? -0.9 : 0, lt > tC ? 0.6 : 0);
    if (lt > t6 + 0.35) { dine(T, "scared", 0.7, 0.4); cat.head.rotation.y = 0.5; } else if (lt > t5) look(cat, 0.5, -0.5);
    if (lt > s[0] + 0.3 && lt < tS) cat.head.rotation.y = 0.55; if (tw > -0.15 && lt < tF) cat.head.rotation.z = 0.16 * Math.sin(T * 34) * Math.exp(-Math.max(0, tw) * 4);
    fish.visible = lt > tF - 0.45; const qf = lt - tF; fish.position.set(0, G + TY + 0.14 + (qf < 0 ? -qf * 9 : 0.28 * Math.abs(Math.sin(qf * 9)) * Math.exp(-qf * 3)), TZ + 0.12); fish.rotation.set(0, 0.25, qf < 0 ? T * 9 : 0.12 * Math.sin(qf * 20) * Math.exp(-qf * 1.2)); fish.tail.rotation.y = 0.5 * Math.sin(T * 16) * Math.exp(-Math.max(0, qf) * 0.8);
    const k = ease((lt - tC) / 4), sh = 0.16 * blow;
    if (lt < tL + 0.15) camAt([0.2, 2.4, lerp(14.2, 13.4, lt)], [0.5, 1.75, 0]);
    else if (lt < s[1] + 0.12) camAt([-0.5, 1.5, 7.6], [0.35, 1.6, 1]);
    else if (lt < tS) camAt([2.6, 2.1, lerp(8.4, 7.4, inh)], [1.9, 2.0, 0]);
    else if (lt < tW + 0.05) camAt([0.2 + sh * Math.sin(T * 70), 2.6 + sh * Math.cos(T * 61), 12.8], [0.5, 1.95, 0]);
    else if (lt < tC) camAt([0.35, 1.85, lerp(6.6, 6.1, clamp((lt - tW) / 1.5))], [0, 1.15, 1.8]);
    else if (lt > t5 && lt < t6) camAt([-0.9, 2.0, lerp(8.6, 8.0, (lt - t5) / 1.7)], [0.5, 1.75, 0.9]);
    else if (lt >= t6) camAt([lerp(0.9, 1.1, (lt - t6) / 2.5), 2.4, lerp(11.8, 10.8, (lt - t6) / 2.5)], [0.6, 1.95, 0.4]);
    else camAt([lerp(0.9, 0.4, k), 2.5, lerp(11.6, 11.0, k)], [0.45, 1.9, 0.6]);
    return Object.assign(catA(), { whale: proj(bl), plate: proj(new THREE.Vector3(0, G + TY + 0.3, TZ)) });
  },
};
window.EP = { scenes: SCENES, sceneFor: () => CUR, interior: () => false, beforeRender: beforeR };
window.ready = true;
