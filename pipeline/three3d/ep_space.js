// Episode: What if you stepped into space without a spacesuit?  (needs core.js loaded first)  2026-12-10.
// Two sets: SP = outside a low-poly space station in orbit (module along x with an open hatch on its +z side at x=0,
// solar wings, a node + side module, a big textured Earth below; the starfield is drawn in 2D behind, ep3d_space.py);
// IN = inside the station module (cylinder along z, racks, handrails, round window with Earth) for the twist.
// Zero-g: characters float — no floor. 1 unit ≈ 1 m.
let CUR = null;

function setLink(m, a, b) {   // stretch a unit-height cylinder mesh between world points a and b
  const d = b.clone().sub(a), L = d.length(); m.position.copy(a).addScaledVector(d, 0.5);
  m.scale.set(1, L, 1); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
}
function hand(C, i) { return wp(C.arms[i].children[C.arms[i].children.length - 1]); }

// ------------------------------------------------------------------ Earth texture (procedural, no assets)
function earthTexture() {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 512; const g = c.getContext("2d");
  const oc = g.createLinearGradient(0, 0, 0, 512); oc.addColorStop(0, "#1d4f9a"); oc.addColorStop(0.5, "#2a6cc4"); oc.addColorStop(1, "#1d4f9a");
  g.fillStyle = oc; g.fillRect(0, 0, 1024, 512);
  let s = 77; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const blob = (cx, cy, R, col) => { g.fillStyle = col; g.beginPath();
    for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * 2, rr = R * (0.65 + 0.5 * r()); g.lineTo(cx + Math.cos(a) * rr * 1.4, cy + Math.sin(a) * rr); }
    g.closePath(); g.fill(); };
  for (let k = 0; k < 9; k++) { const cx = r() * 1024, cy = 140 + r() * 240;
    for (let j = 0; j < 6; j++) blob(cx + (r() - 0.5) * 140, cy + (r() - 0.5) * 90, 30 + r() * 50, j % 3 ? "#4f8a3e" : "#b89a62"); }
  g.globalAlpha = 0.85; g.fillStyle = "#f4f8ff";
  for (let k = 0; k < 70; k++) { const cx = r() * 1024, cy = r() * 512, w = 30 + r() * 110;
    g.beginPath(); g.ellipse(cx, cy, w, 6 + r() * 10, (r() - 0.5) * 0.5, 0, Math.PI * 2); g.fill(); }
  g.fillRect(0, 0, 1024, 26); g.fillRect(0, 486, 1024, 26);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5, 3); return t;
}
const EARTH_TEX = earthTexture();
function addEarth(S, pos, R) {
  const e = new THREE.Mesh(new THREE.SphereGeometry(R, 64, 40), new THREE.MeshStandardMaterial({ map: EARTH_TEX, roughness: 0.9, emissive: 0x0a1830, emissiveIntensity: 0.6 }));
  e.position.set(...pos); S.add(e);
  const atm = new THREE.Mesh(new THREE.SphereGeometry(R * 1.025, 64, 40), new THREE.MeshBasicMaterial({ color: 0x6fb4ff, transparent: true, opacity: 0.28, side: THREE.BackSide, depthWrite: false }));
  atm.position.set(...pos); S.add(atm); return e;
}

// ------------------------------------------------------------------ mugs + cocoa
function makeMug(parent) {
  const m = grp(parent);
  mk(new THREE.CylinderGeometry(0.13, 0.12, 0.26, 14), mat(0xf0ece4, { flatShading: false }), m, [0, 0, 0]);
  mk(new THREE.TorusGeometry(0.07, 0.022, 6, 12), mat(0xf0ece4, { flatShading: false }), m, [0.14, 0, 0], [0, 0, 0]);
  mk(new THREE.CylinderGeometry(0.135, 0.135, 0.03, 14), mat(0x3b6fd8), m, [0, 0.06, 0]);   // blue stripe like the buddy's scarf
  return m;
}
const cocoaM = mat(0x6b3a22, { roughness: 0.35, flatShading: false });
function makeBlob(parent) {   // floating cocoa sphere + boiling bubbles
  const b = grp(parent); b.userData.core = mk(new THREE.SphereGeometry(0.2, 18, 12), cocoaM, b, [0, 0, 0]);
  b.userData.bub = []; const bm = mat(0xc8a080, { roughness: 0.3, flatShading: false });
  for (let i = 0; i < 14; i++) b.userData.bub.push({ m: mk(new THREE.SphereGeometry(0.035, 8, 6), bm, b, [0, 0, 0], [0, 0, 0], [1, 1, 1], false), a: rnd() * 6.28, e: rnd() * 3, ph: rnd() });
  return b;
}
function animBlob(b, T, pos, boil = 1) {
  b.position.copy(pos); const c = b.userData.core;
  c.scale.set(1 + 0.12 * Math.sin(T * 5), 1 + 0.12 * Math.sin(T * 5 + 2), 1 + 0.1 * Math.sin(T * 4 + 1));
  b.userData.bub.forEach((u, i) => { const p = (T * 2.2 + u.ph) % 1, r = 0.2 + p * 0.18 * boil;
    u.m.position.set(Math.cos(u.a) * Math.cos(u.e) * r, Math.sin(u.e) * r * 0.9, Math.sin(u.a) * Math.cos(u.e) * r);
    u.m.scale.setScalar(boil * (1 - p) * 1.2); u.m.visible = boil > 0; });
}

// ------------------------------------------------------------------ SP: outside the station
const SP = new THREE.Scene();
SP.add(new THREE.HemisphereLight(0x9cc0ff, 0x203050, 0.55));
const sun = new THREE.DirectionalLight(0xfff6e8, 3.0); sun.position.set(12, 9, 14); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 70 }); sun.shadow.bias = -0.0008;
SP.add(sun); SP.add(sun.target);
const fill = new THREE.DirectionalLight(0x6a9cff, 0.6); fill.position.set(-4, -10, 3); SP.add(fill);   // blue Earthshine from below
const hullM = mat(0xe8e8e2, { roughness: 0.6 }), foilM = mat(0xd8a838, { metalness: 0.5, roughness: 0.35 }), greyM = mat(0x8a9098, { metalness: 0.4 }),
  panelM = mat(0x23356e, { metalness: 0.3, roughness: 0.35, emissive: 0x0a1030 }), railM = mat(0xf2c230), darkM = new THREE.MeshBasicMaterial({ color: 0x07080c });
let mugSP, blobSP, tether, spit = [];
{
  // Earth is drawn in 2D behind the 3D layer (ep3d_space.py, fx.Planet) so it always reads as a planet
  const mod = new THREE.CylinderGeometry(1.8, 1.8, 14, 20); mod.rotateZ(Math.PI / 2);
  mk(mod, hullM, SP, [-3, 0, 0]);
  for (const x of [-9.4, -6, -2.4, 1.6]) { const r = new THREE.CylinderGeometry(1.86, 1.86, 0.2, 20); r.rotateZ(Math.PI / 2); mk(r, greyM, SP, [x, 0, 0]); }
  for (let i = 0; i < 6; i++) { const a = -0.6 + i * 0.5; const b = new THREE.BoxGeometry(1.4, 0.9, 0.05);   // gold foil blankets
    if (i === 2) continue; const m = mk(b, foilM, SP, [-6.5 + (i % 2) * 2.2, Math.sin(a) * 1.82, Math.cos(a) * 1.82], [-a, 0, 0]); }
  // hatch on +z at x=0: collar + ring + dark opening + open door
  const col = new THREE.CylinderGeometry(0.95, 0.95, 0.5, 18); col.rotateX(Math.PI / 2); mk(col, hullM, SP, [0, 0, 1.75]);
  mk(new THREE.TorusGeometry(0.82, 0.12, 8, 20), greyM, SP, [0, 0, 2.0]);
  mk(new THREE.CircleGeometry(0.76, 20), darkM, SP, [0, 0, 2.01], [0, 0, 0], [1, 1, 1], false);
  const door = grp(SP, [0.95, 0, 2.0]); mk(new THREE.CylinderGeometry(0.8, 0.8, 0.12, 18), greyM, door, [0.8, 0, 0.05], [Math.PI / 2, 0, 0]); door.rotation.y = -0.35;
  for (const y of [-1.05, 1.05]) mk(new THREE.BoxGeometry(1.6, 0.06, 0.06), railM, SP, [0, y, Math.sqrt(1.8 * 1.8 - y * y) + 0.12]);
  // node + side module going back
  mk(new THREE.SphereGeometry(2.1, 18, 12), hullM, SP, [4.6, 0, 0]);
  const side = new THREE.CylinderGeometry(1.6, 1.6, 10, 18); side.rotateX(Math.PI / 2); mk(side, hullM, SP, [4.6, 0, -6.5]);
  const up = new THREE.CylinderGeometry(1.4, 1.4, 5, 18); mk(up, hullM, SP, [4.6, 3.6, 0]);
  mk(new THREE.CylinderGeometry(0.06, 0.06, 2.2, 6), greyM, SP, [4.6, 7.2, 0]); mk(new THREE.SphereGeometry(0.7, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), greyM, SP, [4.6, 8.3, 0], [Math.PI, 0, 0]);
  // solar wings on a truss at the far end
  mk(new THREE.BoxGeometry(0.4, 22, 0.4), greyM, SP, [-11.2, 0, 0]);
  const pc = document.createElement("canvas"); pc.width = 64; pc.height = 128; const pg = pc.getContext("2d");
  pg.fillStyle = "#24386e"; pg.fillRect(0, 0, 64, 128); pg.strokeStyle = "#7f96c8"; pg.lineWidth = 2;
  for (let x = 0; x <= 64; x += 16) { pg.beginPath(); pg.moveTo(x, 0); pg.lineTo(x, 128); pg.stroke(); }
  for (let y = 0; y <= 128; y += 16) { pg.beginPath(); pg.moveTo(0, y); pg.lineTo(64, y); pg.stroke(); }
  const ptex = new THREE.CanvasTexture(pc); ptex.colorSpace = THREE.SRGBColorSpace; ptex.wrapS = ptex.wrapT = THREE.RepeatWrapping; ptex.repeat.set(1, 3);
  const pm = new THREE.MeshStandardMaterial({ map: ptex, metalness: 0.4, roughness: 0.3, emissive: 0x0a1030, side: THREE.DoubleSide });
  for (const y of [-6.8, 6.8]) for (const z of [-1.8, 1.8]) mk(new THREE.BoxGeometry(0.05, 9, 3.2), pm, SP, [-11.2, y, z]);
  mk(new THREE.BoxGeometry(0.4, 0.4, 16), greyM, SP, [4.6, 0, -12]);
  for (const x of [1.4, 7.8]) mk(new THREE.BoxGeometry(3.2, 0.05, 7), pm, SP, [x, 0, -16]);
  mugSP = makeMug(SP); blobSP = makeBlob(SP);
  tether = mk(new THREE.CylinderGeometry(0.02, 0.02, 1, 5), mat(0xf6f6f2), SP, [0, 0, 0], [0, 0, 0], [1, 1, 1], false);
  const sm = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, roughness: 0.2 });
  for (let i = 0; i < 16; i++) spit.push({ m: mk(new THREE.SphereGeometry(0.03, 8, 6), sm, SP, [0, 0, 0], [0, 0, 0], [1, 1, 1], false), ph: rnd(), x: rnd() - 0.5, y: rnd() - 0.5 });
}
makePuffs(SP);
const hero = makeChar(HERO_LOOK); SP.add(hero.root);
const SUIT = Object.assign({}, BUDDY_LOOK, { shirt: 0xeeeeea, pants: 0xe0e0dc, mug: false });
function suitUp(C) {
  const hm = new THREE.MeshStandardMaterial({ color: 0xcfe6ff, transparent: true, opacity: 0.16, roughness: 0.05, metalness: 0.1, depthWrite: false });
  mk(new THREE.SphereGeometry(0.82, 20, 14), hm, C.head, [0, 0.5, 0], [0, 0, 0], [1, 1, 1], false);
  mk(new THREE.TorusGeometry(0.42, 0.08, 6, 16), mat(0xb0b4ba), C.torso, [0, 0.8, 0], [Math.PI / 2, 0, 0]);
  mk(new THREE.BoxGeometry(0.62, 0.72, 0.3), hullM, C.torso, [0, 0.42, -0.45]);
  mk(new THREE.BoxGeometry(0.3, 0.18, 0.08), mat(0xe23b3b), C.torso, [0, 0.5, 0.36]);   // chest control box
}
const bud = makeChar(SUIT); suitUp(bud); SP.add(bud.root);

function resetSP() {
  hero.root.visible = true; hero.root.scale.set(1, 1, 1); hero.m.skin.color.copy(hero.skin0); hero.root.rotation.set(0, 0, 0);
  bud.root.visible = false; tether.visible = false; mugSP.visible = false; blobSP.visible = false;
  spit.forEach(s => (s.m.visible = false)); breath(hero, 0, 0);
}
function spitFx(T, k = 1) {   // saliva fizzing off the tongue
  const mp = wp(hero.mouth.o), fw = new THREE.Vector3(0, 0, 1).applyQuaternion(hero.head.getWorldQuaternion(new THREE.Quaternion()));
  const upv = new THREE.Vector3(0, 1, 0).applyQuaternion(hero.head.getWorldQuaternion(new THREE.Quaternion()));
  const sd = new THREE.Vector3().crossVectors(fw, upv);
  spit.forEach((s, i) => { const p = (T * 1.8 + s.ph) % 1; s.m.visible = k > 0;
    s.m.position.copy(mp).addScaledVector(fw, 0.06 + p * 0.5).addScaledVector(sd, s.x * (0.05 + p * 0.3)).addScaledVector(upv, s.y * (0.05 + p * 0.3) + p * 0.1);
    s.m.scale.setScalar(k * (0.35 + p * 0.6) * (1 - p * 0.5)); });
}
function floatHero(x, y, z, T, ry = 0.3, f = "neutral") {
  hero.root.position.set(x, y, z); pose(hero, "float", T, { y }); hero.root.rotation.set(0.1 * Math.sin(T * 0.7), ry, 0.12 * Math.sin(T * 0.9));
  face(hero, f, T); return wp(hero.head).add(new THREE.Vector3(0, 0.42, 0));   // returns face centre
}

// ------------------------------------------------------------------ IN: inside the module
const IN = new THREE.Scene();
IN.add(new THREE.HemisphereLight(0xffffff, 0x8090a0, 1.3));
const lamp = new THREE.PointLight(0xfff4e0, 40, 30); lamp.position.set(0, 1.6, 2); IN.add(lamp);
const key = new THREE.DirectionalLight(0xffffff, 1.2); key.position.set(3, 4, 8); IN.add(key);
let mugIN, foam;
{
  const tube = new THREE.CylinderGeometry(2.3, 2.3, 26, 16, 1, true); tube.rotateX(Math.PI / 2);
  mk(tube, mat(0xd8dce0, { side: THREE.BackSide }), IN, [0, 0, -6], [0, 0, Math.PI / 16], [1, 1, 1], false);
  mk(new THREE.CircleGeometry(2.3, 16), mat(0xc8ccd2), IN, [0, 0, -19]);
  // racks on the side walls + lights + rails + cables
  const rackC = [0xc0c6ce, 0x9aa4b2, 0xd2d6dc, 0x7f8c9c];
  for (let z = 4; z > -18; z -= 2.2) for (const s of [-1, 1]) {
    const g = grp(IN, [s * 1.75, 0, z]); mk(new THREE.BoxGeometry(0.5, 2.4, 2.0), mat(rackC[(Math.abs(z * 3) + (s > 0 ? 1 : 0)) % 4 | 0]), g, [0, 0, 0]);
    for (let k = 0; k < 4; k++) mk(new THREE.BoxGeometry(0.04, 0.12, 0.12), mat([0xe23b3b, 0x3ee87a, 0xf2c230, 0x3b8ee8][(k + (z | 0)) & 3], { emissive: [0xe23b3b, 0x3ee87a, 0xf2c230, 0x3b8ee8][(k + (z | 0)) & 3], emissiveIntensity: 0.8 }), g, [-s * 0.27, 0.6 - k * 0.25, 0.6]);
    mk(new THREE.BoxGeometry(0.06, 0.06, 1.6), railM, g, [-s * 0.3, -0.9, 0]); }
  for (let z = 4; z > -18; z -= 3) mk(new THREE.BoxGeometry(1.2, 0.05, 0.4), mat(0xfffbe8, { emissive: 0xfff4d0, emissiveIntensity: 1.2 }), IN, [0, 2.05, z]);
  for (let z = 4; z > -18; z -= 2.2) mk(new THREE.BoxGeometry(2.2, 0.3, 1.8), mat(0xb8bec6), IN, [0, -1.95, z]);
  // round window (Earth) on the ceiling-left
  const wc = document.createElement("canvas"); wc.width = 256; wc.height = 256; const wg = wc.getContext("2d");
  wg.fillStyle = "#04060c"; wg.fillRect(0, 0, 256, 256); wg.drawImage(EARTH_TEX.image, 0, 0, 512, 256, -40, 120, 340, 200);
  const wt = new THREE.CanvasTexture(wc); wt.colorSpace = THREE.SRGBColorSpace;
  const win = grp(IN, [-1.45, 0.95, -4]); win.rotation.set(0, Math.PI / 2, 0.55);
  mk(new THREE.CircleGeometry(0.7, 24), new THREE.MeshBasicMaterial({ map: wt }), win, [0, 0, 0.02], [0, 0, 0], [1, 1, 1], false);
  mk(new THREE.TorusGeometry(0.72, 0.08, 8, 24), greyM, win, [0, 0, 0.03]);
  // stickers / stuff floating
  mk(new THREE.BoxGeometry(0.4, 0.3, 0.05), mat(0xf2c230), IN, [1.48, 0.9, -1], [0, -Math.PI / 2, 0]);
  mugIN = makeMug(IN);
  foam = grp(mugIN, [0, 0.12, 0]); const fm = mat(0x7a4a2c, { roughness: 1 }), fr = mat(0xe8eef6, { roughness: 0.5, emissive: 0x334455, emissiveIntensity: 0.3 });
  for (let i = 0; i < 16; i++) { const y = rnd() * 0.42, r = 0.13 * (1 - y * 1.2) + 0.02;
    mk(new THREE.IcosahedronGeometry(0.07 + rnd() * 0.06, 0), i % 3 ? fm : fr, foam, [(rnd() - 0.5) * r * 1.6, y, (rnd() - 0.5) * r * 1.6], [rnd() * 3, rnd() * 3, 0]); }
  mk(new THREE.ConeGeometry(0.12, 0.5, 6), fm, foam, [0, 0.2, 0]);
}
const heroIn = makeChar(HERO_LOOK); IN.add(heroIn.root);
const budIn = makeChar(SUIT); suitUp(budIn); IN.add(budIn.root);

const SCENES = {
  hook(lt, T, s, dur) {     // cold open: floating in orbit in flip-flops, reaching for the drifting mug; deadpan → smug wave
    CUR = SP; resetSP();
    const k = ease(lt / dur), hx = 10.0, hy = 1.0 + 0.08 * Math.sin(T * 1.3), hz = 6.0;
    const fc = floatHero(hx, hy, hz, T, -0.1, lt < s[1] + 1.6 ? "neutral" : "smug");
    look(hero, 0.25, 0.1);
    hero.arms[1].rotation.set(-1.3, 0, 0.6 + 0.1 * Math.sin(T * 2));          // reaching for the mug
    if (lt > s[1] + 1.6) hero.arms[0].rotation.set(0, 0, -2.5 - 0.35 * Math.sin(T * 9));   // waves at camera
    mugSP.visible = blobSP.visible = true;
    const hp = hand(hero, 1);
    mugSP.position.set(hp.x + 0.45, hp.y + 0.25, hp.z + 0.2); mugSP.rotation.set(T * 0.9, T * 0.6, 0.4);
    animBlob(blobSP, T, new THREE.Vector3(hp.x + 0.2, hp.y + 0.85, hp.z + 0.3), 1);
    camAt([hx - lerp(1.2, 1.0, k), hy + lerp(2.0, 1.9, k), hz + lerp(6.2, 5.4, k)], [hx + 0.35, hy + lerp(1.65, 1.7, k), hz]);
    return anchors(hero);
  },
  mug(lt, T, s, dur) {      // the mug drifts out of the hatch past the suited buddy; then the hero launches out after it
    CUR = SP; resetSP(); const t2 = s[1];
    bud.root.visible = true; bud.root.position.set(-1.5, -1.2, 2.7); bud.root.rotation.set(0, 0.55, 0.1);
    pose(bud, "point", T, { y: -1.2 }); look(bud, 0.6, 0.3);
    tether.visible = true; setLink(tether, wp(bud.torso).add(new THREE.Vector3(0, 0.1, 0)), new THREE.Vector3(-0.7, -0.4, 2.05));
    mugSP.visible = blobSP.visible = true;
    if (lt < t2) {
      hero.root.visible = false; face(bud, lt < 0.9 ? "neutral" : "shock", T);
      const u = lt / t2, mp = new THREE.Vector3(lerp(0.1, 1.5, u), lerp(0, 0.8, u), lerp(2.1, 3.8, u));
      mugSP.position.copy(mp); mugSP.rotation.set(T * 1.2, T * 0.8, 0);
      animBlob(blobSP, T, mp.clone().add(new THREE.Vector3(-0.15 + 0.3 * u, 0.35 + 0.2 * u, 0.2)), u);
      const k = ease(u); camAt([lerp(2.2, 1.9, k), lerp(1.6, 1.5, k), lerp(8.8, 8.0, k)], [-0.6, lerp(-0.1, 0.1, k), 2.4]);
      return anchors(bud);
    }
    face(bud, "scared", T); look(bud, 0.9, 0.5);
    const u = (lt - t2), k = ease(u / (dur - t2));
    const mp = new THREE.Vector3(1.5 + u * 0.5, 0.8 + u * 0.2, 3.8 + u * 0.5);
    mugSP.position.copy(mp); mugSP.rotation.set(T * 1.2, T * 0.8, 0); animBlob(blobSP, T, mp.clone().add(new THREE.Vector3(0.15, 0.55, 0.2)), 1);
    hero.root.position.set(lerp(0.0, 1.2, k), lerp(-0.3, 0.1, k), lerp(2.0, 3.9, k));
    pose(hero, "lift", T, { y: hero.root.position.y }); hero.root.rotation.set(1.15, 0.25, 0); hero.head.rotation.x = -0.95;
    face(hero, "happy", T); look(hero, 0.2, 0.6);
    hero.legs.forEach((l, i) => (l.rotation.x = 0.25 * Math.sin(T * 9 + i * 3)));
    const hd = wp(hero.head);
    camAt([hd.x + 1.3, hd.y + 1.0, hd.z + 3.6], [hd.x - 0.1, hd.y - 0.1, hd.z]);
    return anchors(hero);
  },
  air(lt, T, s, dur) {      // close-up: big exhale (good); then holding it — red face, puffed cheeks (bad)
    CUR = SP; resetSP(); const t2 = s[1];
    const hx = 2.0, hy = 0.6, hz = 5.2;
    if (lt < t2) {
      floatHero(hx, hy, hz, T, 0.2, lt < 0.45 ? "neutral" : "shock"); look(hero, 0, 0);
      hero.head.scale.set(lt < 0.45 ? 1.1 : 1, 1, 1);
      if (lt > 0.4) breath(hero, T * 1.6, 1.0, 0.9);
      const fc = wp(hero.head).add(new THREE.Vector3(0, 0.42, 0)), k = ease(lt / t2);
      camAt([fc.x + lerp(0.7, 0.5, k), fc.y + 0.15, fc.z + lerp(2.6, 2.2, k)], [fc.x, fc.y - 0.12, fc.z]);
      return anchors(hero);
    }
    const u = clamp((lt - t2) / 1.2);
    floatHero(hx, hy, hz, T, -0.35, "scared"); look(hero, -0.2, 0.3);
    hero.head.scale.set(1 + 0.18 * u, 1 + 0.04 * u, 1 + 0.08 * u);
    hero.m.skin.color.copy(hero.skin0).lerp(new THREE.Color(0xff6a5a), 0.55 * u);
    hero.arms[0].rotation.set(-1.4, 0, 0.9); hero.arms[1].rotation.set(-1.4, 0, -0.9);     // clutching the chest
    hero.torso.scale.set(1 + 0.12 * u, 1, 1 + 0.12 * u);
    const fc = wp(hero.head).add(new THREE.Vector3(0, 0.4, 0)), k = ease((lt - t2) / (dur - t2));
    camAt([fc.x - lerp(1.6, 1.3, k), fc.y + 0.6, fc.z + lerp(3.4, 3.0, k)], [fc.x, fc.y - 0.55, fc.z]);
    return anchors(hero);
  },
  boil(lt, T, s, dur) {     // macro on the open mouth: spit fizzing; then wide — puffy but fine, smug
    CUR = SP; resetSP(); const t2 = s[1];
    hero.torso.scale.set(1, 1, 1); hero.head.scale.set(1, 1, 1);
    if (lt < t2) {
      floatHero(1.0, 0.4, 5.0, T, 0.15, "shock"); look(hero, 0, 0.8);
      spitFx(T, 1);
      const fc = wp(hero.head).add(new THREE.Vector3(0, 0.25, 0)), k = ease(lt / t2);
      camAt([fc.x + lerp(0.6, 0.4, k), fc.y + lerp(0.1, 0.0, k), fc.z + lerp(2.9, 2.4, k)], [fc.x, fc.y - 0.05, fc.z]);
      return anchors(hero);
    }
    const u = ease((lt - t2) / 0.9);
    floatHero(1.0, 0.6, 5.0, T, 0.45, u > 0.7 ? "smug" : "shock"); look(hero, 0.3, 0.1);
    hero.root.scale.set(1 + 0.2 * u, 1 + 0.05 * u, 1 + 0.2 * u); hero.head.scale.set(1 + 0.08 * u, 1 + 0.08 * u, 1 + 0.08 * u);
    pose(hero, "shrug", T, { y: 0.6 });
    const k = ease((lt - t2) / (dur - t2));
    camAt([lerp(3.4, 3.0, k), lerp(3.6, 3.3, k), lerp(11.4, 10.4, k)], [1.0, 1.4, 4.4]);
    return anchors(hero);
  },
  clock(lt, T, s, dur) {    // wide: drifting by the station, chill; then countdown — grabs the mug, eyes drift, buddy comes on the tether
    CUR = SP; resetSP(); const t2 = s[1];
    mugSP.visible = blobSP.visible = true;
    if (lt < t2) {
      const fc = floatHero(3.0, 1.4, 6.4, T, 0.6, "neutral"); look(hero, 0.4, 0);
      hero.root.scale.set(1.12, 1.03, 1.12);
      const mp = new THREE.Vector3(4.3, 2.6, 6.8); mugSP.position.copy(mp); mugSP.rotation.set(T, T * 0.7, 0); animBlob(blobSP, T, mp.clone().add(new THREE.Vector3(0.4, 0.4, -0.3)), 1);
      const k = ease(lt / t2);
      camAt([lerp(9.5, 8.6, k), lerp(4.6, 4.2, k), lerp(16, 15, k)], [1.2, lerp(0.6, 0.9, k), 3]);
      return anchors(hero);
    }
    const u = lt - t2, sl = clamp((u - 1.2) / 1.6);
    const fc = floatHero(3.4, 1.7, 6.6, T * (1 - 0.6 * sl), 0.5, sl > 0.2 ? "sad" : "neutral");
    hero.root.scale.set(1.12, 1.03, 1.12);
    look(hero, 0.1, lerp(0.2, -1, sl));
    hero.arms[1].rotation.set(-1.2, 0, lerp(0.9, 0.3, sl));
    const hp = hand(hero, 1); mugSP.position.set(hp.x, hp.y + 0.06, hp.z + 0.05); mugSP.rotation.set(0, 0.5, 0);
    animBlob(blobSP, T, new THREE.Vector3(hp.x + 0.5, hp.y + 0.6, hp.z - 0.2), 1);
    hero.head.rotation.x = 0.35 * sl; hero.head.rotation.z = 0.25 * sl;
    bud.root.visible = true; bud.root.position.set(lerp(-1.4, 0.6, ease(u / (dur - t2))), 0.3, 4.4); bud.root.rotation.set(0, 0.9, 0);
    pose(bud, "point", T, { y: 0.3 }); face(bud, "shock", T); look(bud, 0.8, 0.3);
    tether.visible = true; setLink(tether, wp(bud.torso), new THREE.Vector3(-0.6, -0.3, 2.05));
    const k = ease(u / (dur - t2));
    camAt([fc.x + lerp(1.8, 1.1, k), fc.y + lerp(0.9, 0.5, k), fc.z + lerp(4.4, 3.0, k)], [fc.x - 0.3, fc.y - 0.35, fc.z]);
    return anchors(hero);
  },
  end(lt, T, s, dur) {      // yank back in; inside, puffy but okay; the cocoa: boiled and froze; CTA wide
    const t2 = s[1], t3 = s[2];
    if (lt < 1.5) {
      CUR = SP; resetSP(); const u = ease(lt / 1.5);
      bud.root.visible = true; bud.root.position.set(-1.6, -1.0, 2.9); bud.root.rotation.set(0, 0.7, 0.1);
      pose(bud, "point", T, { y: -1.0 }); face(bud, "scared", T); look(bud, 0.9, 0.2); bud.arms[1].rotation.set(-1.2, 0, 0.7);
      tether.visible = true; setLink(tether, wp(bud.torso), new THREE.Vector3(-0.6, -0.3, 2.05));
      hero.root.position.set(lerp(2.6, 0.0, u), lerp(1.0, -0.6, u), lerp(5.2, 3.4, u)); pose(hero, "float", T, { y: hero.root.position.y });
      hero.root.rotation.set(0, 0.5, lerp(-1.0, -1.35, u)); hero.root.scale.set(1.12, 1.03, 1.12); face(hero, "shock", T); look(hero, 0, 0.5);
      const hp = hand(hero, 1); mugSP.visible = true; mugSP.position.set(hp.x, hp.y + 0.06, hp.z); mugSP.rotation.set(0, 0, 0);
      camAt([2.2, 2.0, 13.4], [0.8, 0.0, 3.2]);
      return anchors(hero);
    }
    CUR = IN;
    heroIn.root.visible = true; budIn.root.visible = true;
    const hx = 0.45, hy = -0.6 + 0.08 * Math.sin(T * 1.2);
    heroIn.root.position.set(hx, hy, 0); heroIn.root.rotation.set(0.05 * Math.sin(T), -0.25, 0.06 * Math.sin(T * 0.8));
    const puffy = 1 + 0.1 * clamp(1 - (lt - 1.5) / 3);
    heroIn.head.scale.set(1, 1, 1); heroIn.root.scale.set(puffy, 1, puffy);
    budIn.root.position.set(-1.0, -0.7 + 0.06 * Math.sin(T * 1.1 + 2), -0.8); budIn.root.rotation.set(0, 0.45, 0.04);
    pose(budIn, "stand", T, { y: budIn.root.position.y });
    mugIN.visible = true;
    if (lt < t2) {
      pose(heroIn, "stand", T, { y: hy }); face(heroIn, "happy", T); look(heroIn, -0.3, 0.1);
      heroIn.arms[1].rotation.set(0, 0, 2.5 + 0.35 * Math.sin(T * 8));
      heroIn.arms[0].rotation.set(-0.6, 0, -0.3); foam.visible = false;
      face(budIn, "sad", T); look(budIn, 0.7, 0);
      const hp = hand(heroIn, 0); mugIN.position.set(hp.x, hp.y + 0.05, hp.z + 0.06); mugIN.rotation.set(0, 0.4, 0);
      const k = ease((lt - 1.5) / (t2 - 1.5));
      camAt([lerp(0.9, 0.6, k), lerp(0.9, 0.8, k), lerp(6.8, 6.0, k)], [lerp(-0.1, 0, k), 0.6, -0.4]);
      return anchors(heroIn);
    }
    foam.visible = true; const fz = ease((lt - t2) / 0.5); foam.scale.setScalar(Math.max(0.01, fz));
    pose(heroIn, "stand", T, { y: hy }); heroIn.arms[1].rotation.set(-1.35, 0, 0.75); heroIn.arms[0].rotation.set(0, 0, -0.2);
    const hp = hand(heroIn, 1); mugIN.position.set(hp.x, hp.y + 0.1, hp.z + 0.05); mugIN.rotation.set(0, 0.6, 0);
    if (lt < t3 - 0.15) {
      face(heroIn, "shock", T); look(heroIn, 0.4, 0.9); face(budIn, "shock", T); look(budIn, 0.8, 0.6);
      const k = ease((lt - t2) / (t3 - t2));
      camAt([hp.x + lerp(0.3, 0.1, k), hp.y + lerp(0.5, 0.4, k), hp.z + lerp(3.0, 2.6, k)], [hp.x - 0.45, hp.y + 0.15, hp.z - 0.3]);
      return anchors(heroIn);
    }
    face(heroIn, "smug", T); look(heroIn, -0.1, 0); face(budIn, "smug", T); look(budIn, 0.4, 0);
    budIn.arms[1].rotation.set(0, 0, 2.5 + 0.3 * Math.sin(T * 8));
    const k = ease((lt - t3 + 0.15) / 1.0);
    camAt([lerp(0.5, 0.2, k), lerp(1.2, 1.5, k), lerp(5.6, 8.4, k)], [-0.25, lerp(0.5, 0.7, k), -0.4]);
    return anchors(heroIn);
  },
};

window.EP = { scenes: SCENES, sceneFor: id => CUR, interior: id => CUR === IN };
window.ready = true;
