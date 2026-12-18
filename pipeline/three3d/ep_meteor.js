// Episode: What if a meteor exploded over your town?  (needs core.js loaded first)  2026-12-18.
// Set S: dawn town street — the hero's 4-floor apartment block (facade faces +z, real window openings: his living room
// behind the three ground-floor windows, shallow recesses with neighbours on floors 1-3), buildings across the street,
// a fireball crossing the sky toward +x->-x at z≈150, its smoke trail, the airburst + an expanding shock-wave dome.
// Set S2: the rock in space (burning entry, a little apartment block "for scale").
const S = new THREE.Scene(); S.fog = new THREE.Fog(0xd9dcea, 70, 320);
const hemi = new THREE.HemisphereLight(0xdfe6ff, 0x6c6252, 1.05); S.add(hemi);
const sun = new THREE.DirectionalLight(0xffd2a8, 1.7); sun.position.set(-26, 16, 24); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 90 }); sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.03; S.add(sun); S.add(sun.target);
const fbL = new THREE.DirectionalLight(0xffc27a, 0); fbL.castShadow = true; fbL.shadow.mapSize.set(2048, 2048);
Object.assign(fbL.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 120 }); fbL.shadow.bias = -0.0008; fbL.shadow.normalBias = 0.03; S.add(fbL); S.add(fbL.target);
const roomL = new THREE.PointLight(0xffc890, 14, 10, 2); roomL.position.set(0, 3.0, -3.2); S.add(roomL);
const glowL = new THREE.PointLight(0xffa860, 0, 8, 2); glowL.position.set(0.6, 3.4, 1.6); S.add(glowL);

mk(new THREE.PlaneGeometry(700, 700), mat(0x8a956a, { roughness: 1 }), S, [0, -0.02, 0], [-Math.PI / 2, 0, 0]);
mk(new THREE.PlaneGeometry(700, 8), mat(0x4b4e57, { roughness: 1 }), S, [0, 0, 8], [-Math.PI / 2, 0, 0]);
mk(new THREE.BoxGeometry(700, 0.14, 4), mat(0xbdb7ac), S, [0, 0.05, 2]);
mk(new THREE.BoxGeometry(700, 0.14, 3.5), mat(0xbdb7ac), S, [0, 0.05, 13.7]);
for (let i = -30; i < 30; i++) mk(new THREE.BoxGeometry(1.6, 0.02, 0.16), mat(0xf2efe6), S, [i * 4, 0.01, 8], [0, 0, 0], [1, 1, 1], false);

// ------------------------------------------------------------------ the hero's apartment block
const F0 = 0.6, FH = 3.0, NF = 4, SILL = 0.95, TOP = 2.75, WW = 1.8, COLS = [-6, -3, 0, 3, 6], TOPY = F0 + NF * FH;
const wallM = mat(0xeadcc4), plinthM = mat(0x8f8477), recM = mat(0x7d6656), slabM = mat(0xa38d78), trimM = mat(0xfaf6ee), roofM = mat(0x55525c);
const panelMs = [0x8fc1bd, 0xe49a7a, 0x9fb3e0, 0xe7c66a].map(c => mat(c));
const B = (x0, x1, y0, y1, z0, z1, m, par = S) => mk(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), m, par, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]);
B(-9, 9, 0, F0, -7, 0.15, plinthM);
B(-9, 9, F0 + FH, TOPY, -7, -1.45, wallM); B(-9, 9, F0 + FH, TOPY, -1.45, -1.4, recM);
B(-9, -4.5, F0, F0 + FH, -7, -1.45, wallM); B(4.5, 9, F0, F0 + FH, -7, -1.45, wallM);
B(-9, -4.7, F0, F0 + FH, -1.45, -1.4, recM); B(4.7, 9, F0, F0 + FH, -1.45, -1.4, recM);
B(-4.7, -4.5, F0, F0 + FH, -6, -0.3, mat(0xd9c6a2)); B(4.5, 4.7, F0, F0 + FH, -6, -0.3, mat(0xd9c6a2));
B(-9.3, 9.3, TOPY, TOPY + 0.45, -7.3, 0.3, roofM); B(-9.3, 9.3, TOPY + 0.45, TOPY + 0.9, 0.1, 0.3, roofM);
for (let k = 1; k < NF; k++) B(-9, 9, F0 + k * FH - 0.2, F0 + k * FH, -1.4, -0.3, slabM);
const glass = [], gM = new THREE.MeshStandardMaterial({ color: 0xcfe6ff, transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0.5, depthWrite: false });
const heroGM = gM.clone(); const winC = [];
const curtM = [0xc84a4a, 0x4a7ac8, 0xe0b040, 0x6aa86a, 0xb070c0].map(c => mat(c));
for (let k = 0; k < NF; k++) {
  const y0 = F0 + k * FH;
  B(-9, 9, y0, y0 + SILL, -0.3, 0, wallM); B(-9, 9, y0 + TOP, y0 + FH, -0.3, 0, wallM);
  const ed = [-9]; COLS.forEach(c => ed.push(c - WW / 2, c + WW / 2)); ed.push(9);
  for (let i = 0; i < ed.length; i += 2) B(ed[i], ed[i + 1], y0 + SILL, y0 + TOP, -0.3, 0, wallM);
  COLS.forEach((cx, j) => {
    B(cx - 1.05, cx + 1.05, y0 + 0.12, y0 + SILL - 0.12, 0, 0.05, panelMs[(k + j) % 4]);
    B(cx - 1.05, cx + 1.05, y0 + SILL - 0.08, y0 + SILL, -0.3, 0.2, trimM);
    if (k > 0 || cx !== 0) B(cx - 0.03, cx + 0.03, y0 + SILL, y0 + TOP, -0.24, -0.18, trimM);
    const g = mk(new THREE.PlaneGeometry(WW, TOP - SILL), k === 0 && cx === 0 ? heroGM : gM, S, [cx, y0 + (SILL + TOP) / 2, -0.2], [0, 0, 0], [1, 1, 1], false);
    g.renderOrder = 2; glass.push(g); winC.push([cx, y0]);
    if (k > 0 || Math.abs(cx) > 4) for (const s of [-1, 1]) B(cx + s * 0.9 - 0.18, cx + s * 0.9 + 0.18, y0 + 0.2, y0 + TOP + 0.1, -1.38, -1.25, curtM[(k * 3 + j + (s > 0)) % 5]);
  });
}
// living room (ground floor, x -4.5..4.5, z -6..-0.3)
B(-4.5, 4.5, F0, F0 + 0.03, -6, -0.3, mat(0xb07c52));
B(-4.5, 4.5, F0, F0 + FH, -6.2, -6, mat(0xe3d2ae));
B(-4.5, 4.5, F0 + FH - 0.05, F0 + FH, -6, -1.4, mat(0xf2ece0));
const couch = grp(S, [-1.6, F0, -5.3]); { const cm = mat(0x3f7f86); B(-1.4, 1.4, 0, 0.5, -0.5, 0.5, cm, couch); B(-1.4, 1.4, 0.5, 1.2, -0.5, -0.2, cm, couch); B(-1.6, -1.3, 0, 0.8, -0.5, 0.5, cm, couch); B(1.3, 1.6, 0, 0.8, -0.5, 0.5, cm, couch); }
B(-3.2, -1.8, F0 + 1.5, F0 + 2.4, -5.98, -5.92, mat(0xf0a04a)); B(-1.1, 0.2, F0 + 1.4, F0 + 2.5, -5.98, -5.92, mat(0x5b8fd0));
B(1.2, 3.8, F0 + 0.03, F0 + 0.05, -4.6, -2.0, mat(0xc85a4a));
const lamp = grp(S, [3.6, F0, -5.2]); mk(new THREE.CylinderGeometry(0.04, 0.04, 1.8, 6), mat(0x333338), lamp, [0, 0.9, 0]); mk(new THREE.ConeGeometry(0.35, 0.4, 10, 1, true), mat(0xfff0c8, { emissive: 0xffd890, emissiveIntensity: 0.8, side: THREE.DoubleSide }), lamp, [0, 1.9, 0]);
const plant = grp(S, [-4.0, F0, -5.4]); mk(new THREE.CylinderGeometry(0.25, 0.2, 0.5, 8), mat(0xc0703a), plant, [0, 0.25, 0]); for (let i = 0; i < 7; i++) mk(new THREE.ConeGeometry(0.12, 0.9, 4), mat(0x4f8f3a), plant, [Math.sin(i) * 0.15, 0.85, Math.cos(i) * 0.15], [Math.sin(i * 2) * 0.4, 0, Math.cos(i * 2) * 0.4]);

// ------------------------------------------------------------------ across the street + trees
function block(x, z, w, h, d, c) {
  const g = grp(S, [x, 0, z]); mk(new THREE.BoxGeometry(w, h, d), mat(c), g, [0, h / 2, 0]); mk(new THREE.BoxGeometry(w + 0.4, 0.4, d + 0.4), roofM, g, [0, h + 0.2, 0]);
  const wm = mat(0x3d4a66, { emissive: 0x1a2030, emissiveIntensity: 0.4 }), lit = mat(0xffd890, { emissive: 0xffc060, emissiveIntensity: 0.9 });
  for (let y = 1.6; y < h - 1; y += 2.6) for (let xx = -w / 2 + 1.2; xx < w / 2 - 0.6; xx += 2.2) mk(new THREE.PlaneGeometry(1.2, 1.4), rnd() < 0.2 ? lit : wm, g, [xx, y, -d / 2 - 0.01], [0, Math.PI, 0], [1, 1, 1], false);
  return g;
}
[[-22, 20, 12, 7, 8, 0xd8c0a0], [-8, 21, 10, 9.5, 8, 0xb8c8d8], [5, 20, 12, 6.5, 8, 0xe0b8a8], [19, 21, 11, 10, 8, 0xc8d0b8], [33, 20, 12, 7.5, 8, 0xd8c8e0], [-36, 21, 12, 8, 8, 0xc0d0c8],
 [-14, 40, 14, 12, 10, 0xb0b8c8], [12, 42, 16, 14, 10, 0xc8bcb0], [40, 40, 14, 11, 10, 0xb8c0d0], [-42, 42, 14, 12, 10, 0xc8c0b8]].forEach(b => block(...b));
function tree(x, z, s) { const g = grp(S, [x, 0, z]); g.scale.setScalar(s); mk(new THREE.CylinderGeometry(0.15, 0.22, 2.2, 6), mat(0x6b4a32), g, [0, 1.1, 0]);
  for (let i = 0; i < 4; i++) mk(new THREE.IcosahedronGeometry(1.1 - i * 0.12, 0), mat([0x5e8a46, 0x739a4c, 0x4f7a3e][i % 3]), g, [Math.sin(i * 2) * 0.4, 2.6 + i * 0.5, Math.cos(i * 2) * 0.4]); return g; }
for (let i = -6; i <= 6; i++) { tree(i * 8 + 4, 13.4, 0.9 + 0.2 * Math.sin(i)); if (Math.abs(i) > 1) tree(i * 7.5 + 1, 3.0, 0.8); }
for (let i = -4; i <= 4; i++) { const p = grp(S, [i * 9 - 4.5, 0, 3.5]); mk(new THREE.CylinderGeometry(0.06, 0.08, 4, 6), mat(0x44444c), p, [0, 2, 0]); mk(new THREE.BoxGeometry(0.5, 0.15, 0.25), mat(0x44444c), p, [0.2, 4, 0]); }

// ------------------------------------------------------------------ the fireball, its smoke trail, the burst, the shock dome
const FP = p => new THREE.Vector3(lerp(260, -10, p), lerp(170, 80, p), lerp(150, 125, p));
const BURST = FP(1);
const fire = grp(S); const fbCore = mk(new THREE.IcosahedronGeometry(4, 2), new THREE.MeshBasicMaterial({ color: 0xfffbe8, fog: false }), fire, [0, 0, 0], [0, 0, 0], [1, 1, 1], false);
const glowM = new THREE.MeshBasicMaterial({ color: 0xffa040, transparent: true, opacity: 0.45, fog: false, blending: THREE.AdditiveBlending, depthWrite: false });
const fbGlow = mk(new THREE.IcosahedronGeometry(10, 2), glowM, fire, [0, 0, 0], [0, 0, 0], [1, 1, 1], false);
const tailG = grp(fire); const tails = [];
for (let i = 0; i < 4; i++) { const m = new THREE.MeshBasicMaterial({ color: [0xfff0b0, 0xffc060, 0xff8a30, 0xff5a20][i], transparent: true, opacity: 0.7 - i * 0.12, fog: false, blending: THREE.AdditiveBlending, depthWrite: false });
  tails.push(mk(new THREE.ConeGeometry(3.6 + i * 1.4, 1, 10, 1, true), m, tailG, [0, 0, 0], [0, 0, 0], [1, 1, 1], false)); }
const trail = []; const trM = [];
for (let i = 0; i < 70; i++) { const m = new THREE.MeshStandardMaterial({ color: 0xf4eee8, transparent: true, opacity: 0.8, fog: false, flatShading: true, depthWrite: false, roughness: 1 }); trM.push(m);
  trail.push(mk(new THREE.IcosahedronGeometry(1, 1), m, S, FP(i / 70).toArray(), [i, i * 2, 0], [1, 1, 1], false)); }
const cloud = grp(S, BURST.toArray()); const cloudM = new THREE.MeshStandardMaterial({ color: 0xf6efe8, transparent: true, opacity: 0.92, fog: false, flatShading: true, depthWrite: false, emissive: 0xff7a30, emissiveIntensity: 0.0 });
for (let i = 0; i < 14; i++) mk(new THREE.IcosahedronGeometry(6 + rnd() * 6, 1), cloudM, cloud, [(rnd() - 0.5) * 22, (rnd() - 0.5) * 12, (rnd() - 0.5) * 14], [rnd() * 3, rnd() * 3, 0], [1, 1, 1], false);
const flashM = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, fog: false, blending: THREE.AdditiveBlending, depthWrite: false });
const flash = mk(new THREE.IcosahedronGeometry(1, 3), flashM, S, BURST.toArray(), [0, 0, 0], [1, 1, 1], false);
const domeM = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, fog: false, depthWrite: false, side: THREE.DoubleSide });
const dome = mk(new THREE.SphereGeometry(1, 48, 24), domeM, S, [BURST.x, 0, BURST.z], [0, 0, 0], [1, 1, 1], false);
const domeEdgeM = new THREE.MeshBasicMaterial({ color: 0xfff6e8, transparent: true, opacity: 0, fog: false, depthWrite: false, blending: THREE.AdditiveBlending });
const domeEdge = mk(new THREE.TorusGeometry(1, 0.012, 6, 96), domeEdgeM, S, [BURST.x, 0.5, BURST.z], [Math.PI / 2, 0, 0], [1, 1, 1], false);

// sky state: p = fireball progress (0..1, 1 = burst), b = seconds since the burst (-1 = not yet)
function sky(T, p, b = -1, o = {}) {
  const pre = b < 0; fire.visible = pre && p > 0; const pos = FP(Math.min(p, 1)); fire.position.copy(pos);
  const dir = FP(Math.min(p, 1) - 0.02).sub(pos).normalize(); tailG.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir);
  tails.forEach((c, i) => { const L = (55 + i * 22) * (0.92 + 0.08 * Math.sin(T * 23 + i)); c.scale.set(1, L, 1); c.position.copy(dir).multiplyScalar(0); c.position.y = -L / 2; });
  const fl = 0.9 + 0.1 * Math.sin(T * 31) + 0.06 * Math.sin(T * 17); fbCore.scale.setScalar(fl * (1 + p * 0.6)); fbGlow.scale.setScalar(fl * (1 + p * 0.9));
  trail.forEach((m, i) => { const q = i / 70, age = Math.max(0, (pre ? p : 1) - q); m.visible = q < (pre ? p - 0.015 : 1) && p > 0;
    m.scale.setScalar(1.6 + age * 9 + (pre ? 0 : b * 0.25)); trM[i].opacity = 0.75 * (1 - age * 0.35); trM[i].color.setRGB(0.96, 0.92 - age * 0.05, 0.88 - age * 0.1); });
  cloud.visible = !pre; cloud.scale.setScalar(pre ? 1 : 0.5 + 0.7 * ease(b / 3) + b * 0.03); cloudM.emissiveIntensity = pre ? 0 : 0.25 + 1.0 * Math.exp(-b * 0.8);
  const fk = pre ? 0 : Math.exp(-b * 2.6) * clamp(b / 0.06); flash.visible = fk > 0.01; flash.scale.setScalar(10 + 90 * ease(b / 0.6)); flashM.opacity = fk;
  const dr = o.dome || 0; dome.visible = domeEdge.visible = dr > 0; dome.scale.setScalar(Math.max(dr, 1)); domeM.opacity = 0.16; domeEdge.scale.setScalar(Math.max(dr, 1)); domeEdgeM.opacity = 0.9;
  const src = pre ? pos : BURST, I = pre ? (p > 0 ? (o.fbI === undefined ? 2.4 : o.fbI) * fl : 0) : 16 * fk;
  fbL.intensity = I; fbL.position.copy(src).normalize().multiplyScalar(60); fbL.color.setHex(pre ? 0xffc27a : 0xfff4e0);
  hemi.intensity = 1.05 + (pre ? 0 : 2.2 * fk); sun.intensity = 1.7;
}

// ------------------------------------------------------------------ glass shards
const shM = new THREE.MeshStandardMaterial({ color: 0xdff0ff, emissive: 0x9cc8ff, emissiveIntensity: 0.5, transparent: true, opacity: 0.85, roughness: 0.1, metalness: 0.4, side: THREE.DoubleSide, flatShading: true });
const triG = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-0.09, -0.06, 0), new THREE.Vector3(0.1, -0.04, 0), new THREE.Vector3(0.0, 0.13, 0)]); triG.computeVertexNormals();
const shardsIn = []; for (let i = 0; i < 70; i++) shardsIn.push({ m: mk(triG, shM, S, [0, 0, 0], [0, 0, 0], [1 + rnd() * 1.6, 1 + rnd() * 1.6, 1], false), x: (rnd() - 0.5) * 1.7, y: F0 + SILL + rnd() * (TOP - SILL), vx: (rnd() - 0.5) * 4, vy: (rnd() - 0.2) * 3, vz: -(4 + rnd() * 6), r: rnd() * 6, d: rnd() * 0.08 });
const shardsOut = []; for (let i = 0; i < 90; i++) { const w = winC[i % winC.length]; shardsOut.push({ m: mk(triG, shM, S, [0, 0, 0], [0, 0, 0], [2.4, 2.4, 1], false), x: w[0] + (rnd() - 0.5) * 1.7, y: w[1] + SILL + rnd() * (TOP - SILL), vx: (rnd() - 0.5) * 2, vy: rnd() * 1.5, vz: 0.6 + rnd() * 1.6, r: rnd() * 6, d: rnd() * 0.12 }); }
const onHead = []; // glass bits stuck in his hair
function shards(tIn, tOut) {
  shardsIn.forEach(s => { const t = tIn - s.d; s.m.visible = t > 0; if (t <= 0) return; const y = Math.max(F0 + 0.04, s.y + s.vy * t - 4.9 * t * t), land = y <= F0 + 0.05;
    const tt = land ? Math.min(t, 0.9) : t; s.m.position.set(s.x + s.vx * tt * 0.6, y, -0.25 + Math.max(s.vz * tt, -5.4)); s.m.rotation.set(land ? -Math.PI / 2 : s.r + t * 9, s.r * 2 + t * 7, s.r); });
  shardsOut.forEach(s => { const t = tOut - s.d; s.m.visible = t > 0 && t < 3; if (!s.m.visible) return; const y = Math.max(0.1, s.y + s.vy * t - 4.9 * t * t);
    s.m.position.set(s.x + s.vx * t, y, 0.1 + s.vz * Math.min(t, 1.2)); s.m.rotation.set(s.r + t * 8, s.r + t * 6, 0); });
}
function glassOn(on, heroOn = on) { glass.forEach((g, i) => g.visible = i === 2 ? heroOn : on); }   // index 2 = ground floor, x = 0 (his window)

// ------------------------------------------------------------------ cast
const hero = makeChar(HERO_LOOK); S.add(hero.root);
const phone = grp(hero.arms[1], [0, -0.8, 0.06]); mk(new THREE.BoxGeometry(0.2, 0.34, 0.035), mat(0x1c1c22), phone);
mk(new THREE.PlaneGeometry(0.17, 0.3), new THREE.MeshBasicMaterial({ color: 0x9fd0ff }), phone, [0, 0, -0.02], [0, Math.PI, 0], [1, 1, 1], false);
mk(new THREE.SphereGeometry(0.02, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff3030 }), phone, [0.05, 0.13, 0.02], [0, 0, 0], [1, 1, 1], false);
phone.rotation.set(1.6, 0, 0);
const bitsG = grp(hero.head); for (let i = 0; i < 6; i++) mk(triG, shM, bitsG, [-0.3 + i * 0.12, 0.9 + (i % 2) * 0.06, -0.05 + (i % 3) * 0.12], [rnd() * 3, rnd() * 3, rnd() * 3], [1.3, 1.3, 1], false);
const bud = makeChar(BUDDY_LOOK); S.add(bud.root); bud.mug.visible = true;
const NBLOOK = [[0xe0a888, 0x5fa0d8, 0x2b1d18, 0x404a60], [0x8d5a3c, 0xe85a6a, 0x1a1210, 0x2a2a30], [0xf0c8a8, 0x70c070, 0xc8a050, 0x504040], [0xc68a64, 0xf0f0f0, 0x101010, 0x3a5a80],
  [0xf2d0b8, 0xb070d0, 0x903020, 0x303844], [0x6e4630, 0xf0b040, 0x0c0c0c, 0x44443c], [0xe8b898, 0x40b0b0, 0x606060, 0x2a3040], [0xa87050, 0xd04040, 0x2a1a10, 0x303030],
  [0xf0c0a0, 0x8080e0, 0xe0c080, 0x404040], [0xd0a080, 0xe07830, 0x3a2a20, 0x2a2a40], [0xf2c8b0, 0x60c890, 0x7a4a2a, 0x3a3a3a]];
const NB = []; const NBPOS = [[-3, 1], [0, 1], [3, 1], [-3, 2], [0, 2], [3, 2], [-3, 3], [0, 3], [3, 3], [6, 1], [-6, 2]];
NBPOS.forEach(([cx, k], i) => { const L = NBLOOK[i % NBLOOK.length]; const C = makeChar({ skin: L[0], shirt: L[1], hair: L[2], pants: L[3], tuft: true, glasses: i % 3 === 0 }); S.add(C.root);
  const ph = grp(C.arms[1], [0, -0.8, 0.06]); mk(new THREE.BoxGeometry(0.2, 0.34, 0.035), mat(0x1c1c22), ph); ph.rotation.set(1.6, 0, 0);
  C.home = [cx + (i % 2 ? 0.25 : -0.2), F0 + k * FH, -0.85]; C.t0 = [0.35, 0.15, 0.55, 0.75, 0.05, 0.95, 1.2, 0.5, 1.05, 1.35, 1.5][i]; NB.push(C); });
function neighbours(T, mode, u = 0) { // mode: off | pop (u = seconds into the pop-in) | all | duck
  NB.forEach((C, i) => { C.root.visible = mode !== "off" && mode !== "duck"; if (!C.root.visible) return; const k = mode === "pop" ? ease((u - C.t0) / 0.25) : 1;
    C.root.visible = k > 0.01; C.root.position.set(C.home[0], 0, C.home[2] + 0.6 * (1 - k)); C.root.scale.setScalar(Math.max(k, 0.01));
    pose(C, "film", T + i, { y: C.home[1] }); C.root.rotation.y = (i % 3 - 1) * 0.15; face(C, i % 4 === 1 ? "shock" : i % 4 === 3 ? "smug" : "happy", T); look(C, 0, 0.6); });
}
function heroAtWindow(T, o = {}) {
  hero.root.visible = true; hero.root.position.set(o.x || 0, 0, o.z === undefined ? -0.75 : o.z); hero.root.rotation.set(0, o.ry || 0, 0);
  pose(hero, o.pose || "film", T, { y: F0, k: o.k }); phone.visible = o.phone !== false; bitsG.visible = !!o.bits;
}
function lens(k) { glowL.intensity = 26 * k; hero.m.lens.color.setRGB(1, lerp(1, 0.7, k), lerp(1, 0.4, k)); hero.m.lens.opacity = lerp(0.08, 0.55, k); heroGM.opacity = 0.22; }
function reset() { bud.root.visible = false; hero.root.visible = false; neighbours(0, "off"); shards(-1, -1); glassOn(true); lens(0); sky(0, 0); roomL.intensity = 14; }
let shake = 0;
const cm = (p, l, T) => { const s = shake * 0.06; camAt([p[0] + s * Math.sin(T * 71), p[1] + s * Math.sin(T * 53 + 1), p[2]], [l[0] + s * Math.sin(T * 67 + 2), l[1] + s * Math.sin(T * 59), l[2]]); };

// ------------------------------------------------------------------ space set
const S2 = new THREE.Scene();
S2.add(new THREE.HemisphereLight(0x9fb8ff, 0x201018, 0.7));
const key2 = new THREE.DirectionalLight(0xfff0e0, 2.4); key2.position.set(-8, 10, 12); S2.add(key2);
const heatL = new THREE.PointLight(0xff8a3a, 90, 40, 2); S2.add(heatL);
const DIR = new THREE.Vector3(-1, -0.45, 0.35).normalize();
const rock = grp(S2); const rg = new THREE.IcosahedronGeometry(2.3, 2); { const p = rg.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = v.clone().normalize(); const k = 1 + 0.13 * Math.sin(n.x * 5 + 1) * Math.cos(n.y * 4) + 0.09 * Math.sin(n.z * 7 + n.x * 3) + 0.05 * Math.sin(n.y * 11);
    v.copy(n).multiplyScalar(2.3 * k); v.x *= 1.15; p.setXYZ(i, v.x, v.y, v.z); } rg.computeVertexNormals(); }
mk(rg, mat(0x6f625a, { roughness: 1 }), rock);
for (let i = 0; i < 7; i++) { const n = new THREE.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize(); mk(new THREE.IcosahedronGeometry(0.35 + rnd() * 0.3, 0), mat(0x4a403a), rock, n.multiplyScalar(2.2).toArray(), [0, 0, 0], [1, 0.5, 1]); }
const capM = new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false });
const cap = mk(new THREE.SphereGeometry(2.9, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2.2), capM, S2, [0, 0, 0], [0, 0, 0], [1, 1, 1], false);
cap.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), DIR); cap.position.copy(DIR).multiplyScalar(-0.3);
const flames = []; for (let i = 0; i < 6; i++) { const m = new THREE.MeshBasicMaterial({ color: [0xfff2c0, 0xffd070, 0xffa040, 0xff7a30, 0xff5a20, 0xd04020][i], transparent: true, opacity: 0.55 - i * 0.06, blending: THREE.AdditiveBlending, depthWrite: false });
  const g = grp(S2); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), DIR.clone().multiplyScalar(-1)); flames.push({ g, c: mk(new THREE.ConeGeometry(2.4 + i * 0.35, 1, 12, 1, true), m, g, [0, 0, 0], [Math.PI, 0, 0], [1, 1, 1], false), i }); }
const sparks = []; const spM = new THREE.MeshBasicMaterial({ color: 0xffb050, blending: THREE.AdditiveBlending, transparent: true });
for (let i = 0; i < 46; i++) sparks.push({ m: mk(new THREE.BoxGeometry(0.06, 0.06, 0.6), spM, S2, [0, 0, 0], [0, 0, 0], [1, 1, 1], false), o: new THREE.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize(), ph: rnd(), sp: 0.6 + rnd() });
const scaleB = grp(S2, [6.6, -1.2, -0.5]); { B(-1.2, 1.2, 0, 4.6, -1.2, 1.2, mat(0xeadcc4), scaleB); B(-1.35, 1.35, 4.6, 4.85, -1.35, 1.35, roofM, scaleB);
  const wm = mat(0xffd890, { emissive: 0xffc060, emissiveIntensity: 0.8 }); for (let y = 0.7; y < 4.4; y += 1.0) for (const x of [-0.6, 0, 0.6]) mk(new THREE.PlaneGeometry(0.35, 0.5), wm, scaleB, [x, y, 1.21], [0, 0, 0], [1, 1, 1], false); }
function space(T, heat = 1, scaleOn = false) {
  rock.rotation.set(T * 0.5, T * 0.8, T * 0.2); capM.opacity = 0.55 * heat * (0.9 + 0.1 * Math.sin(T * 29)); cap.visible = heat > 0.02; heatL.intensity = 90 * heat; heatL.position.copy(DIR).multiplyScalar(3.2);
  flames.forEach(f => { const L = (9 + f.i * 4) * heat * (0.85 + 0.15 * Math.sin(T * 19 + f.i * 2)); f.g.visible = heat > 0.02; f.c.scale.set(1 + 0.05 * Math.sin(T * 27 + f.i), Math.max(L, 0.01), 1); f.c.position.y = L / 2 - 1.2; });
  sparks.forEach(s => { const q = (T * 1.6 * s.sp + s.ph) % 1; s.m.visible = heat > 0.1; const p = s.o.clone().multiplyScalar(2.4).addScaledVector(DIR, -q * 22); p.addScaledVector(s.o, q * 3); s.m.position.copy(p); s.m.lookAt(p.clone().add(DIR)); s.m.scale.setScalar(1 - q * 0.6); });
  scaleB.visible = scaleOn; scaleB.rotation.y = 0.5 + T * 0.1;
}

// ------------------------------------------------------------------ scenes
let CUR = S;
const SCENES = {
  hook(lt, T, s, dur) {
    reset(); CUR = S; const c = 2.85; shake = 0;
    if (lt < c) { const k = lt / c;   // outside, close: his face lit orange through the glass, phone up
      sky(T, 0.5 + 0.08 * k, -1, { fbI: 3.2 }); heroAtWindow(T, { ry: 0.12 }); lens(0.9); face(hero, lt < 1.0 ? "shock" : "happy", T); look(hero, 0.5, 0.9);
      neighbours(T, "off"); cm([lerp(0.9, 0.7, k), lerp(2.35, 2.45, k), lerp(4.1, 3.4, k)], [0.05, lerp(2.75, 2.8, k), -0.8], T); return anchors(hero); }
    const k = (lt - c) / (dur - c);   // inside over the shoulder: the fireball streaks across the sky over the town
    const p = 0.56 + 0.07 * k; sky(T, p, -1, { fbI: 3.2 }); heroAtWindow(T, { ry: 0.12 }); const f = FP(p);   // street level, looking up: the second sun
    cm([lerp(-2.5, -2.2, k), 1.5, lerp(0.8, 1.2, k)], [f.x * 0.55, f.y * 0.55, f.z * 0.6], T); return { head: proj(f), foot: proj(f), root: proj(f) };
  },
  rock(lt, T, s, dur) {
    CUR = S2; const t2 = 2.4;
    if (lt < t2) { const k = lt / t2; space(T, 0.75, true);   // rock + a little apartment block "for scale"
      camAt([lerp(2.4, 3.6, k), lerp(1.2, 1.6, k), lerp(17, 15.5, k)], [3.1, 0.8, 0]); return { head: proj(new THREE.Vector3(6.6, 4.0, -0.5)), foot: proj(new THREE.Vector3(0, -2.6, 0)), root: proj(new THREE.Vector3(0, 0, 0)), scaleTop: proj(new THREE.Vector3(6.6, 3.9, -0.5)), rockTop: proj(new THREE.Vector3(0, 2.6, 0)) }; }
    const k = (lt - t2) / (dur - t2); space(T, 1, false);   // close tracking shot, burning
    const a = lerp(0.2, -0.35, k); camAt([Math.sin(a) * 9.5 - 1, lerp(-0.6, 0.4, k) + 0.08 * Math.sin(T * 40), Math.cos(a) * 9.5], [-1.2, 0.3, 0]);
    return { head: proj(new THREE.Vector3(0, 2.6, 0)), foot: proj(new THREE.Vector3(0, -2.6, 0)), root: proj(new THREE.Vector3(0, 0, 0)) };
  },
  boom(lt, T, s, dur) {
    reset(); CUR = S; const tb = 1.15, b = lt - tb, c = 2.95; shake = b > 0 ? 0.6 * Math.exp(-b * 2.5) : 0;
    sky(T, b < 0 ? lerp(0.86, 1, lt / tb) : 1, b < 0 ? -1 : b, { fbI: 4 });
    bud.root.visible = true; bud.root.position.set(1.4, 0.12, 5.4); pose(bud, b < 0 ? "mug" : "shrug", T, { y: 0.12 }); bud.root.rotation.y = Math.PI + 0.35; face(bud, b < 0 ? "neutral" : "shock", T); look(bud, -0.3, 1);
    if (b > 0) { bud.arms[0].rotation.set(-2.3, 0, -0.5); }   // shielding his eyes
    if (lt < c) { const k = lt / c; cm([lerp(2.3, 2.0, k), lerp(1.05, 1.1, k), lerp(1.6, 2.2, k)], [-1.0, lerp(13, 14, k), 40], T); return anchors(bud); }
    const k = (lt - c) / (dur - c);   // wide, high: the whole town in the flash
    hero.root.visible = false; cm([lerp(-7, -6, k), lerp(17, 16, k), lerp(-14, -12.5, k)], [-5, 40, 125], T); return Object.assign(anchors(bud), { burst: proj(BURST) });
  },
  trap(lt, T, s, dur) {
    reset(); CUR = S; const c = 1.45; shake = 0; sky(T, 1, 2.5 + lt, {});
    if (lt < c) { const k = lt / c;   // inside: silent, he stares at the giant smoke trail, phone up
      heroAtWindow(T, { ry: -0.1 }); face(hero, "happy", T); look(hero, 0.6, 1);
      cm([lerp(-1.3, -1.1, k), lerp(2.3, 2.4, k), lerp(4.4, 3.7, k)], [0.05, 2.75, -0.8], T); return anchors(hero); }
    const u = lt - c, k = u / (dur - c);   // outside, wide: everybody pops into their window to film it
    heroAtWindow(T, { ry: 0.12 }); face(hero, "happy", T); look(hero, 0.4, 1); neighbours(T, "pop", u * 1.15);
    cm([lerp(2.2, 1.8, k), lerp(3.0, 3.3, k), lerp(15.5, 14.5, k)], [0, lerp(6.4, 6.6, k), 0], T); return anchors(hero);
  },
  rule(lt, T, s, dur) {
    reset(); CUR = S; const c = s[1] - 0.15; shake = 0; sky(T, 1, 6.6 + lt, { dome: lerp(80, 128, lt / dur) });
    neighbours(T, "all");
    if (lt < c) { const k = lt / c;   // street: the buddy yells, the shock-wave dome rolls in behind him
      heroAtWindow(T, { ry: 0.12 }); face(hero, "happy", T);
      bud.root.visible = true; bud.root.position.set(2.2, 0.12, 4.8); pose(bud, "yell", T, { y: 0.12 }); bud.root.rotation.y = Math.PI - 0.25; face(bud, "shock", T); look(bud, 0, 0.4);
      bud.arms[1].rotation.set(-1.5, 0, 0.15); bud.mug.visible = true;
      cm([lerp(2.4, 2.1, k), lerp(1.1, 1.2, k), lerp(0.5, 0.9, k)], [1.0, lerp(12, 13, k), 40], T); return anchors(bud); }
    const k = (lt - c) / (dur - c);   // close on him at the window: wait... what?
    heroAtWindow(T, { ry: 0.05, k: 1 - ease(k * 3) * 0.5 }); face(hero, "shock", T); look(hero, 0.6, -0.4);
    bud.root.visible = true; bud.root.position.set(2.3, 0.12, 2.6); pose(bud, "point", T, { y: 0.12 }); bud.root.rotation.y = -2.4; face(bud, "shock", T);
    cm([lerp(1.3, 1.05, k), lerp(2.6, 2.65, k), lerp(4.4, 3.7, k)], [0.1, 2.75, -0.8], T); return anchors(hero);
  },
  end(lt, T, s, dur) {
    reset(); CUR = S; const tB = 0.5, t2 = s[1] - 0.05, t3 = s[2] - 0.05, t4 = s[3] - 0.05; sky(T, 1, 12 + lt, { dome: 0 });
    const hit = lt - tB; shake = hit > 0 ? 1.1 * Math.exp(-hit * 1.8) : 0;
    if (lt < t2) {   // inside: he ducks under the window — BOOM — the glass blows in over his head
      glassOn(true, hit < 0); shards(hit, -1); hero.root.visible = true; hero.root.position.set(0.1, 0, -0.75); hero.root.rotation.set(0, Math.PI, 0);
      pose(hero, "duck", T, { y: F0, shiver: hit > 0 ? 1 : 0 }); hero.head.rotation.x = -0.15; hero.torso.rotation.x = 0.25; phone.visible = false; face(hero, hit > 0 ? "scared" : "shock", T); look(hero, 0, 0.3);
      roomL.intensity = 14 + (hit > 0 ? 40 * Math.exp(-hit * 6) : 0);
      cm([lerp(1.3, 1.0, lt / t2), 1.55, -5.0], [0.0, 2.05, -0.6], T); return anchors(hero); }
    if (lt < t3) { const k = (lt - t2) / (t3 - t2);   // outside, wide: windows popping all over the block
      glassOn(false); shards(-1, lt - tB + 0.05); neighbours(T, "duck"); hero.root.visible = false;
      cm([lerp(0.4, -0.2, k), lerp(5.0, 5.2, k), lerp(17.5, 16.5, k)], [0, 6.3, 0], T); return { head: [540, 600], foot: [540, 1100], root: [540, 1100] }; }
    glassOn(false, false); shards(Math.min(hit, 3), -1);
    if (lt < t4) { const k = (lt - t3) / (t4 - t3);   // his footage: selfie mode the whole time
      hero.root.visible = true; hero.root.position.set(0.1, 0, -0.75); hero.root.rotation.set(0, Math.PI, 0); pose(hero, "sit", T, { y: F0 }); bitsG.visible = true; phone.visible = false;
      hero.arms[0].rotation.set(-0.6, 0, 0.5); hero.arms[1].rotation.set(-1.6, 0, -0.2); face(hero, k < 0.45 ? "scared" : "sad", T); look(hero, 0.1, -0.1);
      const h = wp(hero.head); cm([h.x - 0.05 + 0.03 * Math.sin(T * 5), h.y + 0.5, h.z - 2.5], [h.x, h.y + 0.2, h.z], T); return anchors(hero); }
    const u = lt - t4, k = u / (dur - t4);   // CTA: he leans out of the empty window frame, the buddy toasts with cocoa
    heroAtWindow(T, { z: -0.55, ry: 0.1, pose: "wave", bits: true, phone: false }); face(hero, "neutral", T); look(hero, 0.2, 0);
    bud.root.visible = true; bud.root.position.set(2.0, 0.12, 2.0); pose(bud, "mug", T, { y: 0.12 }); bud.root.rotation.y = -0.6; face(bud, "smug", T); look(bud, -0.5, 0.2);
    if (u > 1.2) bud.arms[1].rotation.set(-2.4, 0, 0.1);
    cm([lerp(2.3, 1.7, k), lerp(2.3, 2.4, k), lerp(8.4, 7.4, k)], [0.8, lerp(2.55, 2.65, k), 0], T); return anchors(hero);
  },
};
window.EP = { scenes: SCENES, sceneFor: id => CUR, interior: id => false };
window.ready = true;
