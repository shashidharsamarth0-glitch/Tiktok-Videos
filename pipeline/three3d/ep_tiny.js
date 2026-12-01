// Episode: What if you shrank to the size of an ant?  (needs core.js loaded first)
// The cast stays normal size; the WORLD is giant (table top at y=TY, giant buddy scaled GS).
const TY = 10, GS = 11;
const K = new THREE.Scene(), BAG = new THREE.Scene();
K.background = new THREE.Color(0xf3e2c4); K.fog = new THREE.Fog(0xf3e2c4, 55, 150);
K.add(new THREE.HemisphereLight(0xfff1dc, 0x8a7a66, 1.25));
const sun = new THREE.DirectionalLight(0xfff0d8, 2.2); sun.position.set(14, 40, 22); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 120 });
sun.shadow.bias = -0.0008; K.add(sun); K.add(sun.target);

// ------------------------------------------------------------------ floor (checker tiles), walls, cabinets
{
  const cv = document.createElement("canvas"); cv.width = cv.height = 256; const g = cv.getContext("2d");
  g.fillStyle = "#efe4cf"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#9fb8a6"; g.fillRect(0, 0, 128, 128); g.fillRect(128, 128, 128, 128);
  g.strokeStyle = "rgba(60,50,40,0.25)"; g.lineWidth = 3; g.strokeRect(0, 0, 128, 128); g.strokeRect(128, 128, 128, 128); g.strokeRect(128, 0, 128, 128); g.strokeRect(0, 128, 128, 128);
  const tex = new THREE.CanvasTexture(cv); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(30, 30); tex.colorSpace = THREE.SRGBColorSpace;
  mk(new THREE.PlaneGeometry(240, 240), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 }), K, [0, 0, 0], [-Math.PI / 2, 0, 0], [1, 1, 1], false);
  const wallM = mat(0xf6e7c9), cabM = mat(0x6f9c88), topM = mat(0xe9e4dc), knobM = mat(0xd8b04a, { metalness: 0.5, roughness: 0.4 });
  mk(new THREE.PlaneGeometry(240, 80), wallM, K, [0, 40, -44]);
  for (let i = 0; i < 9; i++) { const x = -60 + i * 15;
    mk(new THREE.BoxGeometry(14.4, 14, 8), cabM, K, [x, 7, -40]); mk(new THREE.SphereGeometry(0.5, 8, 6), knobM, K, [x + 5, 11, -35.9]);
    mk(new THREE.BoxGeometry(14.4, 10, 6), cabM, K, [x, 38, -41]); }
  mk(new THREE.BoxGeometry(140, 1.2, 9), topM, K, [0, 14.6, -40]);
  mk(new THREE.PlaneGeometry(22, 14), new THREE.MeshBasicMaterial({ color: 0xa9d8ff }), K, [22, 25, -43.9]);
  for (const [w, h, x, y] of [[23, 0.8, 22, 32], [23, 0.8, 22, 18], [0.8, 14, 11, 25], [0.8, 14, 33, 25], [0.6, 14, 22, 25]])
    mk(new THREE.BoxGeometry(w, h, 0.6), mat(0xffffff), K, [x, y, -43.6]);
  // skirting board
  mk(new THREE.BoxGeometry(240, 1.0, 0.6), mat(0xe0cfae), K, [0, 0.5, -43.6]);
}

// ------------------------------------------------------------------ the table (top at y=TY, front-right edge at x=4.5)
const table = grp(K);
let sugar;
{
  const wood = mat(0xc98a55), dark = mat(0x9a6238);
  mk(new THREE.BoxGeometry(48, 0.9, 32), wood, table, [-19.5, TY - 0.45, -10]);
  for (let i = 0; i < 8; i++) mk(new THREE.BoxGeometry(48, 0.02, 0.12), dark, table, [-19.5, TY + 0.01, -25 + i * 4], [0, 0, 0], [1, 1, 1], false);
  for (const [x, z] of [[2.8, 4.5], [2.8, -24.5], [-41, 4.5]]) mk(new THREE.CylinderGeometry(1.0, 0.8, TY - 0.9, 8), dark, table, [x, (TY - 0.9) / 2, z]);
  // giant mug
  const mug = grp(table, [-9, TY, -9]); const mugM = mat(0x3b6fd8, { flatShading: false, roughness: 0.4 });
  mk(new THREE.CylinderGeometry(3.4, 3.2, 7.5, 22, 1, true), mugM, mug, [0, 3.75, 0]);
  mk(new THREE.CylinderGeometry(3.15, 3.15, 0.1, 22), mat(0x5b3420), mug, [0, 6.8, 0]);
  mk(new THREE.TorusGeometry(2.0, 0.45, 8, 16, Math.PI), mugM, mug, [3.4, 3.8, 0], [0, 0, -Math.PI / 2]);
  mk(new THREE.CylinderGeometry(3.2, 3.2, 0.3, 22), mugM, mug, [0, 0.15, 0]);
  // giant cookie
  const ck = grp(table, [-5.5, TY, -2.5]); ck.rotation.y = 0.4;
  mk(new THREE.CylinderGeometry(3.2, 3.3, 0.7, 11), mat(0xd9a05b), ck, [0, 0.35, 0]);
  for (let i = 0; i < 9; i++) { const a = rnd() * 6.28, r = rnd() * 2.6; mk(new THREE.IcosahedronGeometry(0.32, 0), mat(0x4a2a18), ck, [Math.cos(a) * r, 0.72, Math.sin(a) * r]); }
  // salt shaker + sugar cubes
  mk(new THREE.CylinderGeometry(1.6, 1.8, 6, 10), mat(0xf4f6f8, { roughness: 0.3 }), table, [-17, TY + 3, -5]);
  mk(new THREE.CylinderGeometry(1.6, 1.6, 1.2, 10), mat(0xb8bcc4, { metalness: 0.6, roughness: 0.3 }), table, [-17, TY + 6.6, -5]);
  for (const [x, z] of [[-1.5, -4.5], [-2.6, -5.5]]) mk(new THREE.BoxGeometry(1.4, 1.4, 1.4), mat(0xffffff, { roughness: 0.9 }), table, [x, TY + 0.7, z], [0, rnd(), 0]);
  sugar = mk(new THREE.BoxGeometry(1.25, 1.25, 1.25), mat(0xffffff, { roughness: 0.9 }), K, [0, 0, 0]);
}

// ------------------------------------------------------------------ cast (normal size) + giant buddy
const hero = makeChar(HERO_LOOK); K.add(hero.root);
const giant = makeChar(BUDDY_LOOK); K.add(giant.root); giant.root.scale.setScalar(GS);
giant.hand = grp(giant.arms[1], [0, -0.7, 0]);

// ------------------------------------------------------------------ water drop, crumb, ant, vacuum, dust
const dropM = new THREE.MeshStandardMaterial({ color: 0x8fd0ff, transparent: true, opacity: 0.42, roughness: 0.05, metalness: 0.1, emissive: 0x2a6ab0, emissiveIntensity: 0.25, depthWrite: false });
const drop = mk(new THREE.SphereGeometry(1.7, 24, 18), dropM, K, [0, 0, 0], [0, 0, 0], [1, 1, 1], false);
const dropHi = mk(new THREE.SphereGeometry(0.28, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 }), drop, [-0.7, 0.8, 1.2], [0, 0, 0], [1, 0.6, 0.4], false);
const crumb = grp(K);
{
  const g = new THREE.IcosahedronGeometry(1.0, 1); const pa = g.attributes.position;
  for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i); const k = 0.88 + 0.12 * Math.sin(x * 4.1 + y * 2.3) * Math.cos(z * 3.7 - y * 1.9); pa.setXYZ(i, x * k, y * k, z * k); } g.computeVertexNormals();
  mk(g, mat(0xe0a75a), crumb, [0, 1.0, 0], [0, 0, 0], [2.1, 1.15, 1.5]);
  for (let i = 0; i < 6; i++) mk(new THREE.IcosahedronGeometry(0.26, 0), mat(0xa8652c), crumb, [(rnd() - 0.5) * 2.2, 2.0 + rnd() * 0.1, (rnd() - 0.5) * 1.2]);
}
function makeAnt() {
  const A = { root: new THREE.Group(), legs: [], ant: [] }; const m = mat(0x5a1e14, { roughness: 0.45 }), m2 = mat(0x3a120c);
  mk(new THREE.IcosahedronGeometry(0.62, 1), m, A.root, [-1.0, 0.95, 0], [0, 0, 0], [1.45, 1.0, 1.0]);   // gaster
  mk(new THREE.IcosahedronGeometry(0.38, 1), m, A.root, [0.15, 0.95, 0], [0, 0, 0], [1.4, 0.85, 0.85]);  // thorax
  const hd = grp(A.root, [0.95, 1.12, 0]); A.head = hd;
  mk(new THREE.IcosahedronGeometry(0.42, 1), m, hd, [0, 0, 0], [0, 0, 0], [1.05, 0.95, 1.0]);
  const eyeM = mat(0x111111, { roughness: 0.2, flatShading: false }), wM = mat(0xffffff, { flatShading: false });
  for (const s of [-1, 1]) { mk(new THREE.SphereGeometry(0.15, 10, 8), wM, hd, [0.28, 0.12, s * 0.27], [0, 0, 0], [1, 1, 1], false);
    mk(new THREE.SphereGeometry(0.08, 8, 6), eyeM, hd, [0.38, 0.12, s * 0.3], [0, 0, 0], [1, 1, 1], false);
    const an = grp(hd, [0.15, 0.32, s * 0.15]); A.ant.push(an);
    mk(new THREE.CylinderGeometry(0.03, 0.03, 0.7, 5), m2, an, [0.15, 0.32, s * 0.08], [s * 0.3, 0, -0.5]);
    mk(new THREE.CylinderGeometry(0.025, 0.025, 0.5, 5), m2, an, [0.55, 0.62, s * 0.18], [s * 0.3, 0, -1.4]);
    mk(new THREE.CylinderGeometry(0.06, 0.05, 0.22, 6), m2, hd, [0.42, -0.25, s * 0.1], [0, 0, 1.2]); }
  for (let i = 0; i < 3; i++) for (const s of [-1, 1]) {
    const p = grp(A.root, [0.4 - i * 0.28, 0.9, s * 0.18]); A.legs.push(p);
    mk(new THREE.CylinderGeometry(0.045, 0.04, 0.75, 5), m2, p, [0, 0.12, s * 0.33], [s * -1.1, 0, 0]);
    mk(new THREE.CylinderGeometry(0.04, 0.03, 0.95, 5), m2, p, [0, -0.35, s * 0.68], [s * 0.35, 0, 0]);
  }
  return A;
}
function antPose(A, T, walking) {
  A.legs.forEach((l, i) => { const ph = (i % 2 ? 0 : Math.PI) + Math.floor(i / 2) * Math.PI; l.rotation.y = walking ? 0.35 * Math.sin(T * 14 + ph) : 0.05 * Math.sin(T * 2 + i);
    l.rotation.x = walking ? 0.15 * Math.max(0, Math.sin(T * 14 + ph)) : 0; });
  A.ant.forEach((a, i) => (a.rotation.z = 0.15 * Math.sin(T * 4 + i * 1.7)));
  A.root.position.y = walking ? Math.abs(Math.sin(T * 14)) * 0.04 : 0;
}
const ant = makeAnt(); K.add(ant.root);

const vac = grp(K); let vacLight, wand;
{
  const body = mat(0x3a3f4a, { roughness: 0.5 }), red = mat(0xe23b3b, { roughness: 0.5 });
  mk(new THREE.BoxGeometry(3.4, 1.9, 10), body, vac, [0, 0.95, 0]);
  mk(new THREE.BoxGeometry(2.0, 0.5, 10.1), red, vac, [-0.4, 1.9, 0]);
  mk(new THREE.BoxGeometry(0.2, 0.9, 9.2), new THREE.MeshBasicMaterial({ color: 0x0a0a0e }), vac, [1.71, 0.55, 0], [0, 0, 0], [1, 1, 1], false);
  for (let i = 0; i < 20; i++) mk(new THREE.BoxGeometry(0.12, 0.25, 0.12), mat(0xe8c040), vac, [1.62, 0.12, -4.5 + i * 0.47], [0, 0, 0], [1, 1, 1], false);
  for (const z of [-4.2, 4.2]) mk(new THREE.CylinderGeometry(0.6, 0.6, 0.5, 12), mat(0x15161a), vac, [-1.2, 0.6, z], [Math.PI / 2, 0, 0]);
  vacLight = mk(new THREE.SphereGeometry(0.22, 10, 8), new THREE.MeshBasicMaterial({ color: 0x55ff7a }), vac, [0.8, 2.2, 3.5], [0, 0, 0], [1, 1, 1], false);
  mk(new THREE.CylinderGeometry(0.9, 1.0, 1.2, 12), body, vac, [-0.6, 2.4, 0]);
  wand = mk(new THREE.CylinderGeometry(0.45, 0.45, 1, 10), mat(0xb8bcc4, { metalness: 0.6, roughness: 0.3 }), K, [0, 0, 0]);
}
const dust = []; const dustM = mat(0xb8afa4, { roughness: 1 });
for (let i = 0; i < 46; i++) { const m = mk(new THREE.IcosahedronGeometry(0.08 + rnd() * 0.12, 0), dustM, K, [0, 0, 0], [rnd(), rnd(), rnd()], [1, 1, 1], false);
  dust.push({ m, x: rnd() * 18, z: -3 + rnd() * 7, y: rnd() * 1.6, s: rnd() }); }
function rod(m, a, b) { const d = b.clone().sub(a); m.position.copy(a).addScaledVector(d, 0.5); m.scale.set(1, d.length(), 1);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); }

// ------------------------------------------------------------------ inside the vacuum bag (end)
let bagHero, bagAnt, bagLight;
{
  BAG.background = new THREE.Color(0x3a322c); BAG.fog = new THREE.Fog(0x3a322c, 16, 46);
  BAG.add(new THREE.HemisphereLight(0xffe0c0, 0x4a3a30, 1.1));
  bagLight = new THREE.PointLight(0xffc48a, 60, 30, 1.5); bagLight.position.set(2, 9, 4); BAG.add(bagLight);
  const key = new THREE.DirectionalLight(0xffe2c0, 1.1); key.position.set(6, 12, 10); key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12 }); BAG.add(key);
  const g = new THREE.PlaneGeometry(80, 60, 50, 40); const pa = g.attributes.position;
  for (let i = 0; i < pa.count; i++) pa.setZ(i, Math.sin(pa.getX(i) * 0.7) * 0.15 + Math.sin(pa.getY(i) * 0.9 + 1) * 0.12 + rnd() * 0.12);
  g.computeVertexNormals(); mk(g, mat(0x9a9088, { roughness: 1 }), BAG, [0, 0, 0], [-Math.PI / 2, 0, 0], [1, 1, 1], false);
  const wall = new THREE.SphereGeometry(30, 22, 16); const wa = wall.attributes.position;
  for (let i = 0; i < wa.count; i++) { const k = 1 + (rnd() - 0.5) * 0.06; wa.setXYZ(i, wa.getX(i) * k, wa.getY(i) * k, wa.getZ(i) * k); } wall.computeVertexNormals();
  mk(wall, mat(0x7d7064, { side: THREE.BackSide, roughness: 1 }), BAG, [0, 0, -6], [0, 0, 0], [1, 0.7, 1], false);
  for (let i = 0; i < 28; i++) { const s = 0.5 + rnd() * 1.6, a = rnd() * 6.28, r = 4 + rnd() * 14;
    mk(new THREE.IcosahedronGeometry(s, 1), mat([0xb5aca2, 0x8f857b, 0xc9c0b5][i % 3], { roughness: 1 }), BAG, [Math.cos(a) * r, s * 0.5, -Math.abs(Math.sin(a) * r) - 1], [rnd(), rnd(), rnd()], [1, 0.75, 1]); }
  // a lost sock, a coin, a hair tie, a crumb
  const sock = grp(BAG, [-6.5, 0, -6]); sock.rotation.y = 0.5;
  mk(new THREE.CylinderGeometry(1.5, 1.5, 7, 12), mat(0xf0f0f0), sock, [0, 1.5, 0], [0, 0, Math.PI / 2]);
  for (const x of [-2, 0, 2]) mk(new THREE.CylinderGeometry(1.52, 1.52, 0.6, 12), mat(0xe23b3b), sock, [x, 1.5, 0], [0, 0, Math.PI / 2]);
  mk(new THREE.CylinderGeometry(2.6, 2.6, 0.35, 20), mat(0xe2b54a, { metalness: 0.7, roughness: 0.35 }), BAG, [6.2, 2.4, -7], [1.25, 0.3, 0]);
  mk(new THREE.TorusGeometry(1.6, 0.25, 8, 20), mat(0x7a4ad8), BAG, [-3.8, 0.25, -1.5], [-Math.PI / 2, 0, 0]);
  const c2 = crumb.clone(); c2.scale.setScalar(0.55); c2.position.set(0.9, 0, 0.6); BAG.add(c2);
  bagHero = makeChar(HERO_LOOK); BAG.add(bagHero.root);
  bagAnt = makeAnt(); BAG.add(bagAnt.root);
  // dust motes floating
  for (let i = 0; i < 40; i++) mk(new THREE.IcosahedronGeometry(0.05, 0), new THREE.MeshBasicMaterial({ color: 0xffe9cc }), BAG, [(rnd() - 0.5) * 14, 1 + rnd() * 8, (rnd() - 0.5) * 8 - 2], [0, 0, 0], [1, 1, 1], false);
}

// ------------------------------------------------------------------ helpers
function setHero(x, y, z, ry, s = 1) { hero.root.position.set(x, y, z); hero.root.rotation.set(0, ry, 0); hero.root.scale.setScalar(s); frost(hero, 0); hero.icicles.forEach(i => (i.visible = false)); }
function reset() { // shared state; every scene calls this first, then sets what it needs
  table.position.set(0, 0, 0); sugar.visible = false; sugar.scale.setScalar(1); drop.visible = false; crumb.visible = false; ant.root.visible = false;
  vac.visible = false; wand.visible = false; dust.forEach(d => (d.m.visible = false)); hero.root.scale.setScalar(1);
  giant.root.visible = true; giant.mug.visible = false; hero.root.rotation.set(0, 0, 0); hero.root.visible = true;
  crumb.scale.setScalar(1); crumb.rotation.set(0, 0.3, 0); ant.root.scale.setScalar(1);
}
function giantAt(x, z, ry, f, T, p = "stand") { giant.root.position.set(x, 0, z); giant.root.rotation.set(0, ry, 0); pose(giant, p, T); face(giant, f, T); giant.head.rotation.x = 0.35; look(giant, 0, -0.6); }
function heroOnTable(T) { return [1.6, TY, 1.2]; }

// ------------------------------------------------------------------ choreography
const SCENES = {
  hook(lt, T, s, dur) {
    reset(); const t2 = s[1];
    setHero(1.6, TY, 1.2, lt < t2 ? 0.35 : 1.2);
    pose(hero, lt < t2 ? "stand" : "point", T, { y: TY }); face(hero, lt < 1.0 ? "neutral" : (lt < t2 ? "shock" : "smug"), T); look(hero, lt < t2 ? -0.3 : 0.6, lt < t2 ? 0.8 : 0);
    if (lt < t2) hero.head.rotation.x = -0.3;
    giantAt(-3, -29, 0.1, "happy", T, "mug"); giant.mug.visible = true;
    const k = ease(lt / dur); camAt([lerp(5.5, 5.0, k), TY + lerp(4.0, 3.3, k), lerp(12.5, 10.5, k)], [0.6, TY + 0.5, 0]);
    return anchors(hero);
  },
  shrink(lt, T, s, dur) {
    reset(); const t2 = s[1];
    const k = ease((lt - 0.4) / 1.4), sc = lerp(GS, 1, k);
    setHero(1.6, TY, 1.2, 0.35, sc);
    const lifting = lt > t2 + 0.3;
    pose(hero, lifting ? "lift" : "stand", T, { y: TY }); face(hero, lt < 0.5 ? "happy" : (lt < t2 ? "shock" : "smug"), T); look(hero, 0, lt < t2 ? 0.5 : 0);
    if (lifting) { sugar.visible = true; const up = ease((lt - t2 - 0.3) / 0.5); sugar.position.set(1.6, TY + lerp(0.45, 2.75, up), 1.2); sugar.scale.setScalar(0.72); sugar.rotation.set(0, 0.3, 0); }
    giantAt(-3, -29, 0.1, lt < t2 ? "shock" : "neutral", T, "stand");
    // camera: starts framing the normal-size hero, pulls in as he shrinks; close-up for the lift
    const c = ease((lt - 0.2) / 2.0), c2 = ease((lt - t2) / 0.8);
    const cp = [lerp(lerp(26, 5.0, c), 4.2, c2), lerp(lerp(TY + 18, TY + 3.3, c), TY + 3.4, c2), lerp(lerp(50, 10.5, c), 9.6, c2)];
    const tp = [lerp(lerp(-2, 0.6, c), 1.0, c2), lerp(lerp(TY + 12, TY + 0.5, c), TY + 0.4, c2), 0];
    camAt(cp, tp);
    return anchors(hero);
  },
  fall(lt, T, s, dur) {
    reset(); const t2 = s[1];
    const bump = lt > 0.9 && lt < 1.6 ? Math.sin((lt - 0.9) * 40) * 0.12 * (1 - (lt - 0.9) / 0.7) : 0; table.position.y = bump;
    const tFall = 2.2, tLand = 6.3;
    let x = 1.6 + ease((lt - 1.0) / 1.2) * 3.2, y = TY, ry = 0.5, p = "stand", f = "neutral";
    if (lt > 0.9 && lt < tFall) { p = "hug"; f = "scared"; }
    if (lt >= tFall) { const k = clamp((lt - tFall) / (tLand - tFall)); y = lerp(TY, 0, k < 0.12 ? k * k / 0.24 * 1 : k); x = 4.8 + 0.6 * Math.sin(k * 3);
      p = lt < tLand ? "float" : (lt < tLand + 0.5 ? "stand" : "shrug"); f = lt < tFall + 1.2 ? "shock" : (lt < tLand ? "happy" : "smug"); ry = 0.6 + 0.2 * Math.sin(lt * 1.3); }
    setHero(x, y, 1.0, ry); pose(hero, p, T, { y });
    if (p === "float") hero.root.rotation.z = 0.15 * Math.sin(lt * 2.2);
    face(hero, f, T); look(hero, 0.2, 0);
    giantAt(-3, -29, 0.1, "neutral", T, "mug"); giant.mug.visible = true;
    const cy = Math.max(y, 0); camAt([x + 4.6, cy + 2.8, 10.5], [x + 0.2, cy + 0.2, 0.5]);
    return anchors(hero);
  },
  water(lt, T, s, dur) {
    reset(); const t2 = s[1], hx = 6.0;
    const tHit = 0.9; drop.visible = true;
    const out = ease((lt - t2 + 0.2) / 0.9);
    if (lt < tHit) { drop.position.set(hx, lerp(26, 1.6, (lt / tHit) ** 2), 1.0); drop.scale.set(0.85, 1.25, 0.85); }
    else { const w = Math.exp(-(lt - tHit) * 3) * 0.25; drop.position.set(hx, 1.45 - out * 0.7, 1.0);
      drop.scale.set(1 + w * Math.sin((lt - tHit) * 18) + out * 0.25, (1 - w * Math.sin((lt - tHit) * 18)) * (1 - out * 0.45), 1 + out * 0.25); }
    const inDrop = lt > tHit && out < 0.5;
    setHero(hx + out * 2.6, 0, 1.0, 0.45 + out * 0.4);
    pose(hero, lt < tHit ? "stand" : (out > 0.95 ? "hug" : "float"), T * (inDrop ? 0.6 : 1), { shiver: out });
    face(hero, lt < tHit ? "neutral" : (out < 1 ? "scared" : "sad"), T); look(hero, 0, lt < tHit ? 1 : 0);
    if (lt < tHit) hero.head.rotation.x = -0.35;
    frost(hero, out * 0.45);
    giantAt(14, -16, -0.3, "neutral", T, "mug"); giant.mug.visible = true;
    const k = ease(lt / dur); camAt([hx + lerp(4.0, 5.2, k), lerp(3.4, 3.0, k), lerp(10.5, 10.0, k)], [hx + 0.8 + out * 0.6, 0.4, 0.8]);
    return Object.assign(anchors(hero), { drop: proj(new THREE.Vector3(hx, 3.4, 1.0)) });
  },
  crumb(lt, T, s, dur) {
    reset(); const t2 = s[1];
    crumb.visible = true; crumb.position.set(15.5, 0, 0.3); crumb.rotation.y = 0.3;
    const x = lerp(8.6, 12.6, ease(lt / (t2 + 0.6))), walking = lt < t2 + 0.5;
    setHero(x, 0, 1.0, walking ? Math.PI / 2 - 0.45 : 0.9);
    pose(hero, walking ? "trudge" : (lt < t2 + 1.4 ? "point" : "hugstill"), T, { shiver: walking ? 0.8 : 0.2 });
    face(hero, walking ? "sad" : "happy", T); look(hero, walking ? 0.3 : 0.6, 0);
    frost(hero, lerp(0.45, 0.25, clamp((lt - t2) / 3)));
    giantAt(24, -18, -0.5, "neutral", T, "mug"); giant.mug.visible = true;
    const c = ease((lt - t2 + 0.4) / 1.2);
    camAt([lerp(x + 4.5, 17.5, c), lerp(2.9, 3.4, c), lerp(9.5, 10.5, c)], [lerp(x + 0.8, 14.0, c), 0.3, 0.6]);
    return Object.assign(anchors(hero), { crumb: proj(new THREE.Vector3(15.5, 2.6, 0.3)) });
  },
  ant(lt, T, s, dur) {
    reset(); const t2 = s[1];
    crumb.visible = true; crumb.position.set(15.5, 0, 0.3); crumb.rotation.y = 0.3;
    ant.root.visible = true; const ax = lerp(23, 17.6, ease(lt / 2.0)); ant.root.position.set(ax, 0, 2.2); ant.root.rotation.set(0, Math.PI + 0.25, 0); antPose(ant, T, lt < 2.0);
    ant.head.rotation.z = lt > 2.0 ? 0.1 * Math.sin(T * 3) : 0;
    const yelling = lt > t2 + 0.2;
    setHero(13.0, 0, 1.0, yelling ? 0.35 : 1.25); pose(hero, yelling ? "yell" : "stand", T);
    face(hero, yelling ? "shock" : (lt < 1.2 ? "happy" : "scared"), T); look(hero, yelling ? 0 : 0.8, yelling ? 0.8 : 0);
    giantAt(6, -18, 0.25, "neutral", T, "mug"); giant.mug.visible = true; look(giant, 0.8, 0.4); giant.head.rotation.x = -0.05;
    const up = ease((lt - t2 - 1.6) / 1.3);
    ant.root.visible = up < 0.35;   // keep its antennae out of the worm's-eye shot
    camAt([lerp(18.8, 16.5, up), lerp(3.3, 1.2, up), lerp(11.5, 4.0, up)], [lerp(15.3, 6.5, up), lerp(0.3, 19.5, up), lerp(0.7, -18, up)]);
    return Object.assign(anchors(hero), { ant: proj(new THREE.Vector3(ax, 2.2, 2.2)), up });
  },
  vacuum(lt, T, s, dur) {
    reset(); const t2 = s[1];
    vac.visible = true; wand.visible = true;
    const vx = lerp(-4, 10.2, ease(lt / 2.2)); vac.position.set(vx, 0, 0.6);
    vacLight.material.color.set(Math.sin(T * 8) > 0 ? 0x55ff7a : 0x1d6a30);
    giantAt(vx - 5, -8, 0.6, "neutral", T, "point"); look(giant, 0.6, -0.8);
    rod(wand, new THREE.Vector3(vx - 0.6, 2.6, 0.6), wp(giant.hand));
    const mouth = new THREE.Vector3(vx + 1.8, 0.7, 0.6);
    const suck = (x0, z0, t0) => { const k = clamp((lt - t0) / 0.55); return { k, x: lerp(x0, mouth.x, k * k), y: Math.sin(k * Math.PI) * 1.6 + lerp(0, 0.4, k), z: lerp(z0, mouth.z, k * k), s: 1 - k } };
    const h = suck(13.0, 1.0, 1.55), c = suck(15.5, 0.3, 1.85), a = suck(17.6, 2.2, 2.1);
    // objects stay at the mouth until the head passes them
    crumb.visible = c.k < 1; crumb.position.set(c.x, c.y * 0.5, c.z); crumb.scale.setScalar(Math.max(0.01, c.s)); crumb.rotation.set(c.k * 4, 0.3, c.k * 3);
    ant.root.visible = a.k < 1; ant.root.position.set(a.x, a.y, a.z); ant.root.scale.setScalar(Math.max(0.01, a.s)); ant.root.rotation.set(a.k * 5, Math.PI + 0.25, a.k * 3); antPose(ant, T, true);
    hero.root.visible = h.k < 1;
    setHero(h.x, h.y, h.z, 0.35 + h.k * 3, Math.max(0.01, h.s)); hero.root.rotation.z = h.k * 2.5;
    pose(hero, lt < 1.3 ? "stand" : "float", T * 2, { y: h.y }); face(hero, lt < 0.6 ? "neutral" : "shock", T); look(hero, -0.8, 0);
    dust.forEach((d, i) => { const p = ((lt * 1.4 + d.s) % 1); d.m.visible = lt > 0.4 && lt < 3.0;
      d.m.position.set(lerp(mouth.x + 6 + d.x * 0.5, mouth.x, p), lerp(d.y, 0.7, p), lerp(d.z, 0.6, p)); });
    const k = ease((lt - t2) / 2.5); camAt([lerp(20.5, 22, k), lerp(3.6, 8.5, k), lerp(12.5, 24, k)], [lerp(12.0, 8.5, k), lerp(0.8, 6.5, k), lerp(0, -5, k)]);
    hero.root.visible = h.k < 1;
    return Object.assign(anchors(hero), { vac: proj(new THREE.Vector3(vx, 3.5, 0.6)) });
  },
  end(lt, T, s, dur) {
    bagHero.root.position.set(-1.0, 0, 1.0); bagHero.root.rotation.set(0, 0.3, 0);
    pose(bagHero, "sit", T); face(bagHero, lt < s[1] ? "happy" : "smug", T); look(bagHero, 0.6, 0);
    bagHero.m.skin.color.copy(bagHero.skin0).lerp(new THREE.Color(0x9a9088), 0.15); bagHero.m.hair.color.copy(bagHero.hair0).lerp(new THREE.Color(0xbbbbbb), 0.35);
    bagAnt.root.position.set(2.7, 0, 0.6); bagAnt.root.rotation.set(0, Math.PI + 0.2, 0); antPose(bagAnt, T, false);
    bagAnt.head.rotation.z = -0.25 + 0.12 * Math.sin(T * 6);
    bagLight.intensity = 60 + 4 * Math.sin(T * 1.3);
    const k = ease(lt / dur); camAt([lerp(1.6, 1.1, k), lerp(4.6, 4.0, k), lerp(13.0, 10.8, k)], [0.7, 0.2, 0]);
    return anchors(bagHero);
  },
};

window.EP = {
  scenes: SCENES,
  sceneFor: id => (id === "end" ? BAG : K),
  interior: id => true,
  beforeRender: id => { const cx = cam.position.x, cz = cam.position.z; sun.target.position.set(cx - 3, 0, cz - 12); sun.position.set(cx + 11, 40, cz + 10); },
};
window.ready = true;
