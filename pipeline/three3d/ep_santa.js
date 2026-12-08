// Episode: What if you had to deliver every present on Earth in one night?  (needs core.js loaded first)
// Night-time snowy town (rows of houses along +x), a launch hill at x ≈ -70, the buddy's house at x = BX (end of town).
// The sleigh flies along +x at z = 0 over the rooftops. 1 unit ≈ 1 m.
const S = new THREE.Scene();
S.fog = new THREE.Fog(0x27325f, 38, 150);
S.add(new THREE.HemisphereLight(0x8a9ad8, 0x2a3050, 1.15));
const moon = new THREE.DirectionalLight(0xc8d4ff, 1.6); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048);
Object.assign(moon.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 120 }); moon.shadow.bias = -0.0008;
S.add(moon); S.add(moon.target);
const key = new THREE.PointLight(0xffe0c0, 0, 14, 1.6); S.add(key);           // soft face light that follows the camera
const fireL = new THREE.PointLight(0xff7a2a, 0, 16, 1.5); S.add(fireL);        // orange glow from the flames
const BX = 300, HILL = -70;

// ------------------------------------------------------------------ town
const glowM = new THREE.MeshBasicMaterial({ color: 0xffc46a });
const snowM = mat(0xf2f6ff), chimM = mat(0x6a4a44);
function houseAt(x, z, h, i) {
  const g = grp(S, [x, 0, z]); const w = 5 + (i % 3), hh = 3.2 + (i % 2) * 1.2;
  const wallC = [0xd98c6a, 0x8fb0c8, 0xe8d6b0, 0xb88aa8, 0xa8c49a, 0xf0e8dc], roofC = [0x8a3a34, 0x3e4f78, 0x5a3c34, 0x2f5a4c];
  mk(new THREE.BoxGeometry(w, hh, 5), mat(wallC[i % 6]), g, [0, hh / 2, 0]);
  const roof = new THREE.ConeGeometry(w * 0.8, 2.6, 4); roof.rotateY(Math.PI / 4);
  mk(roof, mat(roofC[i % 4]), g, [0, hh + 1.3, 0], [0, 0, 0], [1, 1, 0.82]);
  const cap = new THREE.ConeGeometry(w * 0.5, 1.6, 4); cap.rotateY(Math.PI / 4);
  mk(cap, snowM, g, [0, hh + 1.95, 0], [0, 0, 0], [1, 1, 0.82]);
  const ch = mk(new THREE.BoxGeometry(0.7, 1.6, 0.7), chimM, g, [w * 0.22, hh + 1.9, -0.6]);
  mk(new THREE.BoxGeometry(0.8, 0.15, 0.8), snowM, g, [w * 0.22, hh + 2.75, -0.6]);
  for (const wx of [-w * 0.25, w * 0.25]) mk(new THREE.PlaneGeometry(1.1, 1.0), glowM, g, [wx, hh * 0.55, 2.51], [0, 0, 0], [1, 1, 1], false);
  mk(new THREE.PlaneGeometry(1.0, 1.9), new THREE.MeshBasicMaterial({ color: 0x5a3328 }), g, [0, 0.95, 2.51], [0, 0, 0], [1, 1, 1], false);
  return [x + w * 0.22, hh + 2.8, z - 0.6];   // chimney top (world)
}
const CHIMS = [];
{
  mk(new THREE.PlaneGeometry(1200, 400), mat(0xdfe7fb), S, [150, 0, -60], [-Math.PI / 2, 0, 0], [1, 1, 1], false);
  let i = 0;
  for (let x = -44; x < 285; x += 9) for (const z of [-18, -7, 5]) { CHIMS.push(houseAt(x + (i % 2) * 2, z, 0, i)); i++; }
  // pines and snow lumps
  for (let k = 0; k < 120; k++) {
    const x = -95 + rnd() * 420, z = -30 + rnd() * 48; if (Math.abs(z + 1) < 2.2) continue;
    const t = grp(S, [x, 0, z]); const s = 0.7 + rnd() * 0.8;
    mk(new THREE.CylinderGeometry(0.15, 0.2, 0.8, 5), mat(0x5a3e2c), t, [0, 0.4, 0]);
    mk(new THREE.ConeGeometry(1.1 * s, 2.4 * s, 6), mat(0x2f5a46), t, [0, 0.8 + 1.2 * s, 0]);
    mk(new THREE.ConeGeometry(0.75 * s, 1.4 * s, 6), snowM, t, [0, 1.2 + 2.0 * s, 0]);
  }
}

// ------------------------------------------------------------------ the buddy's house (front door with a real recess)
let door;
{
  const g = grp(S, [BX, 0, 2]), wall = mat(0x9a5a48), trim = mat(0x2b2028);
  mk(new THREE.BoxGeometry(7, 3.6, 3.2), wall, g, [0, 1.8, -0.6]);                         // body, front face z = 1.0
  mk(new THREE.BoxGeometry(2.9, 3.6, 1.5), wall, g, [-2.05, 1.8, 1.75]);                    // front wall left of the door
  mk(new THREE.BoxGeometry(2.9, 3.6, 1.5), wall, g, [2.05, 1.8, 1.75]);                     // right
  mk(new THREE.BoxGeometry(1.2, 1.3, 1.5), wall, g, [0, 2.95, 1.75]);                       // above the door
  mk(new THREE.PlaneGeometry(1.2, 2.3), new THREE.MeshBasicMaterial({ color: 0xffb860 }), g, [0, 1.15, 1.01], [0, 0, 0], [1, 1, 1], false);
  const inl = new THREE.PointLight(0xffb060, 14, 6, 2); inl.position.set(0, 1.8, 2.0); g.add(inl);
  const hinge = grp(g, [-0.6, 0, 2.5]); door = hinge;
  mk(new THREE.BoxGeometry(1.2, 2.3, 0.08), mat(0x2f6a48), hinge, [0.6, 1.15, 0]);
  mk(new THREE.TorusGeometry(0.22, 0.07, 6, 12), mat(0x2f7a3c), hinge, [0.6, 1.7, 0.07]);   // a wreath
  const roof = mk(new THREE.CylinderGeometry(3.4, 3.4, 4.4, 3), mat(0x4b3640), g, [0, 4.6, 0.2], [Math.PI / 2, 0, Math.PI / 2], [1, 1.2, 1]);
  mk(new THREE.CylinderGeometry(3.45, 3.45, 4.5, 3), snowM, g, [0, 4.8, 0.2], [Math.PI / 2, 0, Math.PI / 2], [0.8, 1.22, 0.5]);
  for (const wx of [-2.2, 2.2]) { mk(new THREE.PlaneGeometry(1.4, 1.2), glowM, g, [wx, 2.0, 2.51], [0, 0, 0], [1, 1, 1], false);
    mk(new THREE.BoxGeometry(1.6, 0.12, 0.3), snowM, g, [wx, 2.66, 2.6]); }
  for (let k = 0; k < 10; k++) { const c = [0xff4a4a, 0x4aff7a, 0xffd84a, 0x4ab4ff][k % 4];   // string lights under the eave
    mk(new THREE.SphereGeometry(0.08, 6, 5), new THREE.MeshBasicMaterial({ color: c }), g, [-3.2 + k * 0.71, 3.45 - 0.1 * Math.sin(k * 1.4), 2.56], [0, 0, 0], [1, 1, 1], false); }
  mk(new THREE.BoxGeometry(2.0, 0.2, 1.0), mat(0x7a6a68), g, [0, 0.1, 3.0]);               // step
}

// ------------------------------------------------------------------ sleigh + reindeer + flames (sleigh faces +x)
const sl = grp(S); const deer = [];
const fire = grp(sl); const fireM = [];
{
  const red = mat(0xc8262a, { roughness: 0.6 }), gold = mat(0xe8b84a, { metalness: 0.6, roughness: 0.35 });
  mk(new THREE.BoxGeometry(2.4, 0.12, 1.3), red, sl, [0, 0.4, 0]);                               // floor
  for (const z of [-0.62, 0.62]) { mk(new THREE.BoxGeometry(2.4, 0.75, 0.08), red, sl, [0, 0.78, z]);
    mk(new THREE.BoxGeometry(2.45, 0.07, 0.12), gold, sl, [0, 1.17, z]);
    mk(new THREE.BoxGeometry(3.0, 0.07, 0.09), gold, sl, [0.1, 0.05, z]);                       // runner
    for (const x of [-0.8, 0.8]) mk(new THREE.BoxGeometry(0.07, 0.36, 0.07), gold, sl, [x, 0.22, z]);
    mk(new THREE.TorusGeometry(0.28, 0.04, 6, 10, Math.PI), gold, sl, [1.6, 0.33, z], [0, 0, -Math.PI / 2]); }
  mk(new THREE.BoxGeometry(0.1, 0.95, 1.3), red, sl, [1.2, 0.85, 0], [0, 0, -0.25]);             // front
  mk(new THREE.BoxGeometry(0.16, 1.4, 1.3), red, sl, [-1.2, 1.05, 0], [0, 0, 0.12]);             // tall back
  mk(new THREE.BoxGeometry(0.5, 0.35, 1.16), mat(0x7a2a2a), sl, [-0.75, 0.62, 0]);               // seat
  mk(new THREE.IcosahedronGeometry(0.75, 1), mat(0x8a6a44), sl, [-1.75, 1.3, 0], [0.2, 0.4, 0], [1, 1.15, 1]); // sack
  mk(new THREE.CylinderGeometry(0.08, 0.12, 0.25, 6), mat(0x6a4a30), sl, [-1.75, 2.15, 0]);
  // reindeer pair
  for (const z of [-0.5, 0.5]) {
    const d = grp(sl, [3.3, 0.6, z]), fur = mat(0x8a5a3a), dark = mat(0x4a3022); const D = { g: d, legs: [] };
    mk(new THREE.BoxGeometry(1.3, 0.55, 0.48), fur, d, [0, 0.75, 0]);
    mk(new THREE.BoxGeometry(0.3, 0.7, 0.3), fur, d, [0.6, 1.15, 0], [0, 0, -0.45]);
    mk(new THREE.BoxGeometry(0.5, 0.3, 0.3), fur, d, [0.95, 1.5, 0]);
    mk(new THREE.BoxGeometry(0.2, 0.2, 0.22), dark, d, [1.2, 1.45, 0]);
    for (const s of [-1, 1]) { mk(new THREE.SphereGeometry(0.05, 6, 5), mat(0x111111), d, [1.05, 1.58, s * 0.14], [0, 0, 0], [1, 1, 1], false);
      const a = grp(d, [0.85, 1.65, s * 0.1]); a.rotation.set(s * 0.4, 0, -0.3);
      mk(new THREE.CylinderGeometry(0.03, 0.035, 0.55, 4), dark, a, [0, 0.27, 0]);
      mk(new THREE.CylinderGeometry(0.025, 0.03, 0.3, 4), dark, a, [0.1, 0.4, 0], [0, 0, -0.9]);
      mk(new THREE.CylinderGeometry(0.025, 0.03, 0.25, 4), dark, a, [-0.07, 0.48, 0], [0, 0, 0.8]); }
    mk(new THREE.IcosahedronGeometry(0.1, 0), mat(0xf4f0e8), d, [-0.68, 0.9, 0]);
    for (const [lx, lz] of [[0.45, 0.15], [0.45, -0.15], [-0.45, 0.15], [-0.45, -0.15]]) { const l = grp(d, [lx, 0.55, lz]); D.legs.push(l);
      mk(new THREE.CylinderGeometry(0.06, 0.05, 0.6, 5), fur, l, [0, -0.3, 0]); mk(new THREE.BoxGeometry(0.1, 0.08, 0.12), dark, l, [0.02, -0.62, 0]); }
    mk(new THREE.CylinderGeometry(0.02, 0.02, 2.4, 4), gold, sl, [2.15, 1.1, z], [0, 0, Math.PI / 2 - 0.12]);   // harness
    deer.push(D);
  }
  // flames: cones pointing backwards (-x) wrapped around the front + a hot glow shell
  const add = (c, o) => { const m = new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false }); fireM.push([m, o]); return m; };
  const f1 = add(0xff6a1a, 0.75), f2 = add(0xffc23a, 0.8), f3 = add(0xff3a10, 0.5), sh = add(0xff8a3a, 0.1), cap = add(0xfff0c0, 0.85);
  for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2, r = 0.55 + (k % 3) * 0.25;
    mk(new THREE.ConeGeometry(0.32 + (k % 2) * 0.15, 2.8 + (k % 4) * 0.8, 6), [f1, f2, f3][k % 3], fire, [4.5 - (k % 4) * 0.3, 1.4 + Math.sin(a) * r, Math.cos(a) * r * 1.3], [0, 0, Math.PI / 2], [1, 1, 1], false); }
  for (let k = 0; k < 10; k++) mk(new THREE.ConeGeometry(0.3, 2.2 + (k % 3) * 0.7, 6), [f1, f3][k % 2], fire, [1.6 + (k % 5) * 0.55, 1.45, k < 5 ? 0.75 : -0.75], [0, 0, Math.PI / 2 + 0.25], [1, 1, 1], false);
  mk(new THREE.SphereGeometry(1, 16, 10), sh, fire, [2.6, 1.3, 0], [0, 0, 0], [2.8, 1.5, 1.5], false);
  mk(new THREE.SphereGeometry(0.9, 14, 10), cap, fire, [4.75, 1.4, 0], [0, 0, 0], [0.35, 1.1, 1.2], false);
}
function heat(k, T) {
  fire.visible = k > 0.01; fireM.forEach(([m, o]) => (m.opacity = o * k));
  fire.children.forEach((c, i) => { c.scale.y = (0.7 + 0.3 * k) * (1 + 0.18 * Math.sin(T * 23 + i * 1.7)); });
  fireL.intensity = 40 * k; fireL.position.copy(sl.position).add(new THREE.Vector3(2.5, 2, 1.5));
}
const hero = makeChar(Object.assign({}, HERO_LOOK, { shirt: 0xc8262a, longSleeves: true, santaHat: true })); S.add(hero.root);
const bud = makeChar(BUDDY_LOOK); S.add(bud.root);
function inSleigh(f, T, p = "sit", opt = {}) {
  if (hero.root.parent !== sl) sl.add(hero.root);
  pose(hero, p, T, opt); hero.root.position.set(-0.75, p === "sit" ? 0.0 : 0.45, 0); hero.root.rotation.set(0, Math.PI / 2 - 0.75, 0);
  if (p !== "sit") { hero.legs.forEach(l => l.rotation.x = -1.5); }   // keep legs tucked in the sleigh while the arms act
  face(hero, f, T);
}
function onGround() { if (hero.root.parent !== S) S.add(hero.root); }
function sleighAt(x, y, T, tilt = 0) {
  sl.position.set(x, y + 0.15 * Math.sin(T * 3), 0); sl.rotation.set(0, 0, tilt);
  deer.forEach((D, i) => { D.g.position.y = 0.6 + 0.12 * Math.sin(T * 7 + i); D.legs.forEach((l, j) => (l.rotation.z = 0.7 * Math.sin(T * 9 + j * 1.6 + i))); });
}
// presents (pool) + a sock + cookies + smoke puffs
const PRES = [];
for (let k = 0; k < 18; k++) { const g = grp(S); const s = 0.35 + (k % 3) * 0.12;
  mk(new THREE.BoxGeometry(s, s, s), mat([0x3b8ad8, 0x2fae5a, 0xe8b84a, 0xb04ad8, 0xe84a4a, 0xf2f2f2][k % 6]), g);
  mk(new THREE.BoxGeometry(s * 1.02, s * 1.02, s * 0.2), mat(k % 6 === 4 ? 0xf2f2f2 : 0xd82a3a), g, [0, 0, 0], [0, 0, 0], [1, 1, 1], false);
  mk(new THREE.BoxGeometry(s * 0.2, s * 1.02, s * 1.02), mat(k % 6 === 4 ? 0xf2f2f2 : 0xd82a3a), g, [0, 0, 0], [0, 0, 0], [1, 1, 1], false);
  PRES.push(g); }
const sock = grp(S); { const r = mat(0xd82a3a);
  mk(new THREE.BoxGeometry(0.22, 0.55, 0.18), r, sock, [0, 0.2, 0]); mk(new THREE.BoxGeometry(0.4, 0.2, 0.18), r, sock, [0.1, -0.08, 0]);
  mk(new THREE.BoxGeometry(0.27, 0.12, 0.22), mat(0xf6f2ea), sock, [0, 0.48, 0]); }
const cookies = grp(S); { mk(new THREE.CylinderGeometry(0.45, 0.4, 0.06, 14), mat(0xf6f6f6), cookies, [0, 0, 0]);
  for (let k = 0; k < 3; k++) mk(new THREE.CylinderGeometry(0.14, 0.14, 0.05, 10), mat(0xb07a44), cookies, [-0.15 + k * 0.15, 0.06 + k * 0.03, 0.05 * k]);
  mk(new THREE.CylinderGeometry(0.11, 0.1, 0.36, 10), mat(0xfafafa, { roughness: 0.3 }), cookies, [0.25, 0.2, -0.15]);
  mk(new THREE.BoxGeometry(1.1, 3.0, 1.1), chimM, cookies, [0, -1.55, 0]); mk(new THREE.BoxGeometry(1.2, 0.12, 1.2), snowM, cookies, [0, -0.08, 0]); }
const smokeM = new THREE.MeshStandardMaterial({ color: 0x3a3a40, transparent: true, opacity: 0.6, roughness: 1, depthWrite: false });
const smoke = []; for (let k = 0; k < 14; k++) smoke.push({ m: mk(new THREE.IcosahedronGeometry(0.5, 1), smokeM, S, [0, 0, 0], [0, 0, 0], [1, 1, 1], false), p: k / 14 });
function soot(C, k) { C.m.skin.color.copy(C.skin0).lerp(new THREE.Color(0x5a4038), k * 0.6); C.m.hair.color.copy(C.hair0).lerp(new THREE.Color(0x2a2220), k * 0.7); }

function reset() {
  PRES.forEach(p => (p.visible = false, p.scale.setScalar(1))); sock.visible = false; cookies.visible = false; smoke.forEach(s => (s.m.visible = false));
  heat(0, 0); soot(hero, 0); bud.root.visible = false; bud.mug.visible = false; door.rotation.y = 0; key.intensity = 0; key.distance = 14;
  hero.root.visible = true; sl.visible = true; sl.rotation.set(0, 0, 0);
}
function lightAt() { const c = cam.position; moon.target.position.set(c.x - 4, 0, 0); moon.position.set(c.x + 14, 40, 26);
  if (key.intensity > 0) key.position.set(c.x, c.y + 1, c.z); }
function toss(p, x0, y0, q, vx, tx, ty) {   // a present flying from the sleigh down to a chimney-ish target
  p.visible = q >= 0 && q <= 1; if (!p.visible) return;
  p.position.set(lerp(x0, tx, q), lerp(y0, ty, q) + 2.2 * Math.sin(q * Math.PI) * 0.6, lerp(0, -0.6, q)); p.rotation.set(q * 7, q * 5, q * 9);
}
function trail(x, y, T, n = 14) { smoke.forEach((s, i) => { const q = (T * 1.6 + s.p) % 1; s.m.visible = i < n;
  s.m.position.set(x - 1.5 - q * 14, y + 1.3 + q * 1.2 + Math.sin(i * 3) * 0.5, Math.cos(i * 2.3) * 0.6); s.m.scale.setScalar(0.6 + q * 2.2); smokeM.opacity = 0.5; }); }

// ------------------------------------------------------------------ choreography
const ALT = 11;
const SCENES = {
  hook(lt, T, s, dur) {   // flash-forward: sleigh on fire over the town, deadpan hero tosses a sock
    reset(); const x = 40 + lt * 24, tS = s[1] + 1.5;
    sleighAt(x, ALT, T); heat(1, T); trail(x, ALT, T);
    inSleigh(lt < tS ? "neutral" : "smug", T, lt < tS ? "sit" : "throw", { k: clamp((lt - tS) / 0.35) }); look(hero, 0.5, 0.2);
    hero.head.rotation.y = 0.45;
    if (lt > tS + 0.25) { const q = lt - tS - 0.25; sock.visible = true; sock.position.set(x - 0.7 - q * 6, ALT + 2.3 + q * 2 - q * q * 6, 0.6 + q * 3); sock.rotation.set(q * 6, q * 3, q * 8); }
    const k = ease(lt / dur);
    camAt([x + lerp(3.8, 3.0, k), ALT + 3.0, lerp(9.0, 8.0, k)], [x + 0.6, ALT + 1.75, 0]);
    key.intensity = 8;
    return anchors(hero);
  },
  night(lt, T, s, dur) {   // on the hill above the town, sleigh parked: "one night" -> close-up shock at 500 million
    reset(); const tC = s[1] - 0.1; onGround();
    sleighAt(HILL - 2.5, 0, 0); sl.position.y = 0; sl.position.z = -4.5;
    hero.root.position.set(HILL, 0, 0.6); hero.root.rotation.set(0, -0.9, 0);
    key.intensity = 10;
    if (lt < tC) { pose(hero, "point", T); hero.root.rotation.y = 0.35; face(hero, "happy", T); look(hero, 0.6, 0.1);
      const k = ease(lt / tC); camAt([HILL - lerp(2.0, 1.4, k), 3.1, lerp(10.0, 8.8, k)], [HILL + 1.2, 0.9, 0]); }
    else { pose(hero, "shrug", T); hero.root.rotation.y = -0.35; face(hero, lt < tC + 0.9 ? "shock" : "scared", T); look(hero, 0, 0.1);
      const k = ease((lt - tC) / (dur - tC)); camAt([HILL - lerp(2.4, 1.9, k), 2.45, lerp(4.4, 3.6, k)], [HILL - 0.1, 2.0, 0.6]); }
    return anchors(hero);
  },
  math(lt, T, s, dur) {   // takeoff, then high tracking shot: presents rain onto every roof
    reset(); const t2 = s[1] - 0.05;
    if (lt < t2) { const q = lt / t2, x = HILL + 4 + q * q * 70, y = ease(q * 1.3) * ALT;
      sleighAt(x, y, T, 0.18 * (1 - q)); inSleigh("happy", T, "wave", {}); look(hero, 0.3, 0.3);
      camAt([x + lerp(6, 9, q), lerp(2.4, ALT + 1.5, q), 9.5], [x + 1.5, y + 1.0, 0]); key.intensity = 6; }
    else { const u = lt - t2, x = 120 + u * 26;
      sleighAt(x, ALT, T); inSleigh("smug", T, "throw", { k: (u * 4) % 1 }); look(hero, 0.5, -0.4);
      PRES.forEach((p, i) => { const ph = (u * 2.6 + i / PRES.length) % 1, launch = x - ph * 12;
        const c = CHIMS[(Math.floor(launch / 3) * 7 + i) % CHIMS.length]; toss(p, launch, ALT + 1.2, ph, 0, launch + 3, c[1] + 0.2 - (c[2] === 5 ? 0 : 0)); p.position.z = lerp(0, i % 2 ? 5 : -7, ph); });
      const k = ease(u / (dur - t2)); camAt([x + lerp(2, 5, k), ALT + 9.5, lerp(11, 13, k)], [x + 1, ALT - 3.5, -1]); key.intensity = 10; }
    return anchors(hero);
  },
  throw(lt, T, s, dur) {   // close-up: machine-gun present tossing; the cookie plate whizzes past ignored
    reset(); const x = 200 + lt * 20, t2 = s[1];
    sleighAt(x, ALT, T); inSleigh(lt < t2 ? "smug" : "sad", T, "throw", { k: (lt * 4.5) % 1 }); look(hero, lt < t2 ? 0.6 : -0.3, lt < t2 ? -0.3 : -0.6);
    PRES.forEach((p, i) => { if (i > 8) return; const ph = (lt * 4.5 + i / 9) % 1; p.visible = true;
      p.position.set(x - 0.9 - ph * 4.5, ALT + 2.2 + ph * 0.8 - ph * ph * 5.5, 0.6 + ph * 1.2 * ((i % 3) - 1)); p.rotation.set(ph * 8, i, ph * 6); });
    if (lt > t2 - 0.5) { cookies.visible = true; cookies.position.set(x + 2.2 - (lt - t2 + 0.5) * 2.0, ALT + 0.9, 2.3); cookies.rotation.set(0.2, 0, 0); }
    key.intensity = 9;
    const k = ease(lt / dur); camAt([x + lerp(2.2, 2.0, k), ALT + 2.5, lerp(5.0, 4.3, k)], [x - 0.5, ALT + 1.7, 0]);
    return anchors(hero);
  },
  heat(lt, T, s, dur) {   // flames build up on a close front shot, then a wide shot of the fireball streaking over the town
    reset(); const t2 = s[0] + 1.85;
    if (lt < t2) { const x = 240 + lt * 30, k = sstep(0.1, t2, lt);
      sleighAt(x, ALT, T); heat(k, T); inSleigh(k < 0.4 ? "shock" : "scared", T, "hugstill"); look(hero, 0.5, 0.1); soot(hero, k * 0.5);
      hero.root.rotation.y = Math.PI / 2 - 1.0;
      key.intensity = 7; camAt([x + 4.8, ALT + 2.2, 4.9], [x + 0.6, ALT + 1.6, 0]); }
    else { const u = lt - t2, x = 150 + u * 45;
      sleighAt(x, ALT + 2, T, 0.05); heat(1, T); trail(x, ALT + 2, T); inSleigh("scared", T, "hugstill"); soot(hero, 0.6);
      camAt([x - 6 + u * 4, ALT - 4.5, 24], [x + 1, ALT + 0.4, 0]); }
    return anchors(hero);
  },
  end(lt, T, s, dur) {   // crash-landed at the buddy's house, sooty; buddy opens the door: "it's December eighth"
    reset(); onGround(); const tD = 0.35, t2 = s[1];
    sl.position.set(BX + 5.6, -0.05, 4.2); sl.rotation.set(0.1, 0.5, -0.1); deer.forEach(D => (D.g.position.y = 0.6, D.legs.forEach(l => (l.rotation.z = 0.2))));
    smoke.forEach((sm, i) => { if (i > 8) return; const q = (T * 0.4 + sm.p) % 1; sm.m.visible = true; sm.m.position.set(BX + 4.0 + Math.sin(i) * 0.6, 1.0 + q * 4.5, 6.2 + Math.cos(i) * 0.5); sm.m.scale.setScalar(0.3 + q * 1.3); });
    smokeM.opacity = 0.45;
    soot(hero, 0.8); hero.root.position.set(BX + 1.6, 0.2, 4.4); hero.root.rotation.set(0, -0.35, 0);
    if (lt < t2) { pose(hero, "lift", T); face(hero, "happy", T); look(hero, -0.6, 0.2); }
    else { pose(hero, "stand", T); face(hero, lt < t2 + 1.2 ? "shock" : "sad", T); look(hero, -0.7, 0.1); }
    const g = PRES[0]; g.visible = lt < t2; const hp = wp(hero.arms[0]); g.position.set(BX + 1.6, 3.2, 4.4); g.rotation.set(0, 0.3, 0); g.scale.setScalar(1.3);
    door.rotation.y = 1.45 * ease((lt - tD) / 0.5);
    bud.root.visible = true; pose(bud, "mug", T); bud.mug.visible = true; bud.root.position.set(BX, 0.2, 3.65); bud.root.rotation.set(0, 0.35, 0);
    face(bud, lt < t2 ? "neutral" : "smug", T); look(bud, 0.6, 0);
    key.intensity = 30; key.distance = 32;
    const k = ease(lt / 2.0), k2 = ease((lt - t2) / 1.2);
    camAt([BX + lerp(5.0, 3.0, k) - k2 * 0.4, lerp(4.2, 3.6, k), lerp(23, 19.5, k) - k2 * 1.2], [BX + lerp(1.8, 1.0, k), 0.8, 3.4]);
    return Object.assign(anchors(hero), { buddy: anchors(bud).head });
  },
};

window.EP = { scenes: SCENES, sceneFor: () => S, interior: () => false, beforeRender: lightAt };
window.ready = true;
