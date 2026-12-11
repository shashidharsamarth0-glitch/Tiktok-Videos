// Episode: What if a penny fell from a skyscraper onto you?  (needs core.js loaded first)
// Two sets: ST = city street at the foot of a 100-floor tower (tower face at z = -6, hero on the sidewalk at z = 1.5);
//           RF = the tower's roof (deck at y = 0, parapet edge at z = 3) with the city ~160 units below.
// sceneFor returns CUR, chosen inside each scene function (a scene can cut between sets mid-way). 1 unit ≈ 2.5 m vertically
// for the tower (160 units ≈ 100 floors); the penny/pen are cartoon-sized so they read on a phone screen.
let CUR = null;
const TOWER_H = 160, FACE_Z = -6;

function facadeTex(base, glass, lit, cols, rows, seed) {
  const c = document.createElement("canvas"); c.width = 256; c.height = 256; const g = c.getContext("2d");
  g.fillStyle = base; g.fillRect(0, 0, 256, 256); let s = seed;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const cw = 256 / cols, rh = 256 / rows;
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    g.fillStyle = r() < 0.18 ? lit : glass; g.fillRect(i * cw + cw * 0.14, j * rh + rh * 0.2, cw * 0.72, rh * 0.62);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
const TEX = [facadeTex("#c9c2b4", "#5d7690", "#f6e7b0", 4, 4, 7), facadeTex("#8b95a5", "#3d5068", "#e9f1ff", 3, 5, 11),
             facadeTex("#d9b48c", "#4f6a84", "#ffe2a0", 4, 3, 19), facadeTex("#6f7d8c", "#9fc3e0", "#ffffff", 2, 6, 23)];
function tower(parent, x, z, w, d, h, ti, y0 = 0) {
  const t = TEX[ti % TEX.length].clone(); t.needsUpdate = true; t.repeat.set(Math.max(1, Math.round(w / 3)), Math.max(1, Math.round(h / 3)));
  const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.8, flatShading: true });
  const b = mk(new THREE.BoxGeometry(w, h, d), m, parent, [x, y0 + h / 2, z]);
  mk(new THREE.BoxGeometry(w + 0.6, 0.8, d + 0.6), mat(0x5a5f6a), parent, [x, y0 + h + 0.4, z]);   // roof cap
  return b;
}
function lights(S, fogC, near, far) {
  S.fog = new THREE.Fog(fogC, near, far);
  S.add(new THREE.HemisphereLight(0xeaf4ff, 0x6a6a72, 1.3));
  const sun = new THREE.DirectionalLight(0xfff0dc, 2.2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 140 }); sun.shadow.bias = -0.0008;
  S.add(sun); S.add(sun.target); return sun;
}
const pennyGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.035, 22);
const pennyM = mat(0xd07a3c, { metalness: 0.65, roughness: 0.3, flatShading: false, emissive: 0x5a2a0a, emissiveIntensity: 0.35 });
function makePenny(parent) { const g = grp(parent); mk(pennyGeo, pennyM, g, [0, 0, 0], [Math.PI / 2, 0, 0]);
  mk(new THREE.CylinderGeometry(0.13, 0.13, 0.04, 16), mat(0xb3612a, { metalness: 0.6, roughness: 0.4, flatShading: false }), g, [0, 0, 0], [Math.PI / 2, 0, 0], [1, 1, 1], false); return g; }
function makePen(parent) { const g = grp(parent);
  mk(new THREE.CylinderGeometry(0.045, 0.045, 0.62, 10), mat(0x2f5fd8, { flatShading: false }), g, [0, 0.05, 0]);
  mk(new THREE.ConeGeometry(0.045, 0.14, 10), mat(0xe8e4da, { flatShading: false }), g, [0, -0.32, 0], [Math.PI, 0, 0]);
  mk(new THREE.CylinderGeometry(0.05, 0.05, 0.16, 10), mat(0x1c2c6a), g, [0, 0.38, 0]);
  mk(new THREE.BoxGeometry(0.02, 0.18, 0.04), mat(0xc0c4cc, { metalness: 0.7 }), g, [0.055, 0.36, 0]); return g; }

// ------------------------------------------------------------------ STREET set
const ST = new THREE.Scene(); const sunS = lights(ST, 0xcfdcea, 70, 330);
{
  mk(new THREE.PlaneGeometry(800, 800), mat(0x6c6f76), ST, [0, -0.02, 0], [-Math.PI / 2, 0, 0], [1, 1, 1], false);
  mk(new THREE.BoxGeometry(400, 0.22, 10), mat(0xc9c4ba), ST, [0, 0.11, -1], [0, 0, 0], [1, 1, 1], false);       // sidewalk z -6..4
  for (let x = -200; x < 200; x += 2.5) mk(new THREE.BoxGeometry(0.05, 0.23, 10), mat(0xaaa59b), ST, [x, 0.115, -1], [0, 0, 0], [1, 1, 1], false);
  mk(new THREE.BoxGeometry(400, 0.26, 0.3), mat(0xe0dcd2), ST, [0, 0.13, 4.0], [0, 0, 0], [1, 1, 1], false);       // curb
  mk(new THREE.PlaneGeometry(400, 14), mat(0x3e4148, { roughness: 0.95 }), ST, [0, 0.0, 11], [-Math.PI / 2, 0, 0], [1, 1, 1], false);
  for (let x = -200; x < 200; x += 7) mk(new THREE.PlaneGeometry(3.5, 0.25), mat(0xf2d24a), ST, [x, 0.01, 11], [-Math.PI / 2, 0, 0], [1, 1, 1], false);
  // the tower (face at z = FACE_Z) + entrance canopy
  tower(ST, 0, FACE_Z - 12, 26, 24, TOWER_H, 0);
  mk(new THREE.BoxGeometry(9, 0.3, 2.4), mat(0xb5553c), ST, [0, 4.4, FACE_Z + 1.2]);
  mk(new THREE.BoxGeometry(6, 3.8, 0.2), new THREE.MeshStandardMaterial({ color: 0x7d9ab4, roughness: 0.25, metalness: 0.2 }), ST, [0, 1.9, FACE_Z + 0.05]);
  // neighbours on our side and across the street
  const hs = [70, 120, 55, 95, 140, 60, 85, 110];
  for (let i = 0; i < 8; i++) { const x = (i % 2 ? 1 : -1) * (24 + Math.floor(i / 2) * 22); tower(ST, x, FACE_Z - 12 - (i % 3) * 3, 18, 22, hs[i], i + 1); }
  for (let i = 0; i < 9; i++) tower(ST, -88 + i * 22, 32 + (i % 2) * 4, 18, 18, 40 + ((i * 37) % 90), i + 2);
  // lamps, planter trees, parked cars
  for (let x = -60; x <= 60; x += 15) { const l = grp(ST, [x + 6, 0.22, 3.3]);
    mk(new THREE.CylinderGeometry(0.08, 0.1, 5, 6), mat(0x2f343d), l, [0, 2.5, 0]); mk(new THREE.BoxGeometry(0.35, 0.18, 0.9), mat(0x2f343d), l, [0, 5, -0.35]); }
  for (const x of [-9, 9, -24, 24]) { const t = grp(ST, [x, 0.22, 2.4]); mk(new THREE.BoxGeometry(1.4, 0.7, 1.4), mat(0x8a8276), t, [0, 0.35, 0]);
    mk(new THREE.CylinderGeometry(0.12, 0.16, 1.6, 6), mat(0x6a4a2c), t, [0, 1.3, 0]); mk(new THREE.IcosahedronGeometry(1.2, 0), mat(0x5f9a45), t, [0, 2.6, 0]); }
  const carC = [0xe2a23a, 0x3b6fd8, 0xd8d8d8, 0xc0392b];
  for (let i = 0; i < 6; i++) { const c = grp(ST, [-40 + i * 15 + (i % 2) * 3, 0, 6.2]);
    mk(new THREE.BoxGeometry(4.2, 0.9, 1.9), mat(carC[i % 4], { roughness: 0.5 }), c, [0, 0.75, 0]);
    mk(new THREE.BoxGeometry(2.4, 0.75, 1.7), new THREE.MeshStandardMaterial({ color: 0x2a3644, roughness: 0.2 }), c, [-0.2, 1.55, 0]);
    for (const wx of [-1.3, 1.3]) for (const wz of [-0.85, 0.85]) mk(new THREE.CylinderGeometry(0.38, 0.38, 0.25, 12), mat(0x15161a), c, [wx, 0.38, wz], [Math.PI / 2, 0, 0]); }
}
const hero = makeChar(HERO_LOOK); ST.add(hero.root);
const phone = mk(new THREE.BoxGeometry(0.16, 0.3, 0.03), mat(0x15161c, { emissive: 0x3a6aa8, emissiveIntensity: 0.5 }), hero.arms[1], [0, -0.74, 0.1], [-0.5, 0, 0]);
const pennyS = makePenny(ST), penS = makePen(ST);
const penBits = [0, 1, 2].map(i => mk(new THREE.CylinderGeometry(0.045, 0.045, 0.2, 8), mat(i === 1 ? 0xe8e4da : 0x2f5fd8), ST, [0, 0, 0]));
// pigeon (overtakes the fluttering penny)
const bird = grp(ST); const wings = [];
{ const gm = mat(0x8e96a6), dk = mat(0x5f6676);
  mk(new THREE.SphereGeometry(0.35, 10, 8), gm, bird, [0, 0, 0], [0, 0, 0], [1.5, 0.85, 0.9]);
  mk(new THREE.SphereGeometry(0.2, 10, 8), mat(0x6f8a7e), bird, [0.48, 0.18, 0]);
  mk(new THREE.ConeGeometry(0.06, 0.16, 6), mat(0xe8b04a), bird, [0.7, 0.16, 0], [0, 0, -Math.PI / 2]);
  for (const s of [-1, 1]) { mk(new THREE.SphereGeometry(0.045, 6, 6), mat(0xff7a2a), bird, [0.6, 0.25, s * 0.12]);
    const w = grp(bird, [0, 0.1, s * 0.25]); mk(new THREE.BoxGeometry(0.6, 0.04, 0.7), dk, w, [0, 0, s * 0.35]); wings.push(w); }
  mk(new THREE.BoxGeometry(0.4, 0.05, 0.3), dk, bird, [-0.6, 0.02, 0]); }

// ------------------------------------------------------------------ ROOF set
const RF = new THREE.Scene(); const sunR = lights(RF, 0xc8d8ea, 60, 420);
{
  mk(new THREE.BoxGeometry(26, 1, 24), mat(0x9b968c), RF, [0, -0.5, -9]);                    // deck (edge at z = 3)
  tower(RF, 0, -9, 26, 24, TOWER_H - 1, 0, -TOWER_H);                                        // the tower below the deck
  mk(new THREE.BoxGeometry(26, 1.05, 0.35), mat(0xb8b2a6), RF, [0, 0.52, 2.85]);              // parapet
  for (let x = -12; x <= 12; x += 1.5) mk(new THREE.CylinderGeometry(0.04, 0.04, 1.0, 6), mat(0x6a707a, { metalness: 0.5 }), RF, [x, 1.5, 2.85]);
  mk(new THREE.BoxGeometry(26, 0.08, 0.08), mat(0x6a707a, { metalness: 0.5 }), RF, [0, 2.0, 2.85]);   // railing
  mk(new THREE.BoxGeometry(3.4, 2.2, 2.4), mat(0xa8adb5), RF, [-6.5, 1.1, -4]); mk(new THREE.CylinderGeometry(0.9, 0.9, 0.3, 12), mat(0x60656e), RF, [-6.5, 2.3, -4]);
  mk(new THREE.CylinderGeometry(1.6, 1.6, 3, 10), mat(0x8a5a3a), RF, [7, 3.2, -8]); mk(new THREE.ConeGeometry(1.75, 1.1, 10), mat(0x6a4430), RF, [7, 5.2, -8]);
  for (const x of [5.8, 8.2]) mk(new THREE.CylinderGeometry(0.1, 0.1, 1.8, 6), mat(0x5a3a28), RF, [x, 0.9, -8]);
  mk(new THREE.CylinderGeometry(0.08, 0.12, 14, 6), mat(0xd8d8d8), RF, [-2, 7, -14]);
  // the city far below
  mk(new THREE.PlaneGeometry(1600, 1600), mat(0x7a7e86), RF, [0, -TOWER_H, 0], [-Math.PI / 2, 0, 0], [1, 1, 1], false);
  for (let i = -10; i <= 10; i++) { mk(new THREE.PlaneGeometry(1600, 6), mat(0x3e4148), RF, [0, -TOWER_H + 0.05, i * 40 + 20], [-Math.PI / 2, 0, 0], [1, 1, 1], false);
    mk(new THREE.PlaneGeometry(6, 1600), mat(0x3e4148), RF, [i * 40 + 20, -TOWER_H + 0.05, 0], [-Math.PI / 2, 0, 0], [1, 1, 1], false); }
  let k = 0;
  for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) { if (Math.abs(i) <= 0 && Math.abs(j) <= 0) continue; k++;
    const h = 30 + ((k * 53) % 110) * (Math.abs(i) + Math.abs(j) < 3 ? 1 : 0.7);
    tower(RF, i * 40 + ((k * 7) % 9) - 4, j * 40 + ((k * 13) % 9) - 4, 16 + (k % 3) * 4, 16 + (k % 2) * 6, h, k, -TOWER_H); }
}
const bud = makeChar(BUDDY_LOOK); RF.add(bud.root);
const pennyR = makePenny(RF), penR = makePen(RF);

// ------------------------------------------------------------------ helpers
function reset() {
  for (const o of [pennyS, penS, pennyR, penR, bird, phone]) o.visible = false; penBits.forEach(b => (b.visible = false));
  hero.root.rotation.set(0, 0, 0); hero.root.position.set(0, 0.22, 1.5); bud.root.rotation.set(0, 0, 0); bud.mug.visible = false;
}
function sunAt() { const S = CUR === RF ? sunR : sunS; const c = cam.position;
  S.target.position.set(c.x, CUR === RF ? 0 : Math.max(0, c.y - 6), c.z - 6); S.position.set(c.x + 14, S.target.position.y + 30, c.z + 18); }
function handPos(C) { const v = new THREE.Vector3(0, -0.78, 0.12); return C.arms[1].localToWorld(v); }
function budEdge(T, f, p, rotY = 0) { CUR = RF; pose(bud, p, T); bud.root.position.set(0.5, 0, 2.15); bud.root.rotation.set(0, rotY, 0); face(bud, f, T); }
function spin(o, T, k) { o.rotation.set(Math.sin(T * 7) * 1.1 * k + 0.3, T * 5 * k, Math.cos(T * 6) * 0.9 * k); }
// penny path in the street set: falls from the roof edge (x 0.6, z FACE_Z+1) and drifts out to the hero's head (0, 2.35, 1.5)
function pennyFall(y) { const k = 1 - clamp(y / 40); return new THREE.Vector3(lerp(0.6, 0.02, k), y, lerp(FACE_Z + 1.2, 1.55, ease(k))); }
function hp() { const h = wp(hero.head); return new THREE.Vector3(h.x, h.y + 0.98, h.z + 0.05); }

// ------------------------------------------------------------------ choreography
const SCENES = {
  hook(lt, T, s, dur) {   // flash-forward: the penny bounces off his forehead; then he points up at the roof, furious about 1 cent
    reset(); CUR = ST; const t3 = 3.5;
    hero.root.rotation.set(0, 0.25, 0);
    if (lt < t3) { pose(hero, "stand", T); face(hero, lt < 0.25 ? "neutral" : lt < 1.6 ? "shock" : "sad", T); look(hero, lt < 1.6 ? 0 : 0.2, lt < 1.6 ? 1 : 0.1);
      hero.head.rotation.x = lt < 0.2 ? 0 : -0.18 * Math.exp(-(lt - 0.2) * 3) * Math.cos((lt - 0.2) * 18); }
    else { pose(hero, "pointup", T); face(hero, "sad", T); look(hero, 0.3, 0.3); }
    const h = hp(); pennyS.visible = true;
    if (lt < 0.12) pennyS.position.copy(h).add(new THREE.Vector3(0, 0.9 - lt * 7, 0.05));
    else { const q = Math.min(lt - 0.12, 0.9); pennyS.position.set(h.x + q * 1.6, h.y + q * 3.4 - 0.5 * 9.8 * q * q + 0.05, h.z + q * 1.4); if (lt > 1.02) pennyS.position.y = 0.26; }
    spin(pennyS, T, 1);
    const k = ease(lt / dur);
    if (lt < t3) camAt([lerp(1.6, 1.25, k), 1.15, lerp(5.6, 5.0, k)], [0.1, 2.55, 0.5]);
    else camAt([2.9, 0.9, 7.8], [0.3, 3.6, 0]);
    return Object.assign(anchors(hero), { penny: proj(pennyS.position) });
  },
  drop(lt, T, s, dur) {   // the roof: buddy holds the penny over the edge and lets go; then looking UP the tower from the street
    reset(); const tRel = 1.0, t2 = s[1];
    if (lt < t2) {
      budEdge(T, lt < tRel ? "smug" : "happy", "point", 0); look(bud, 0, -0.6); bud.head.rotation.x = 0.35;
      pennyR.visible = true; const hd = handPos(bud);
      if (lt < tRel) { pennyR.position.copy(hd); pennyR.rotation.set(0, 0, 0); }
      else { const q = lt - tRel; pennyR.position.set(hd.x, hd.y - 0.5 * 9.8 * q * q, hd.z + q * 0.3); spin(pennyR, T, 1); }
      const k = ease(lt / t2);
      camAt([lerp(2.6, 2.0, k), lerp(1.3, 1.0, k), lerp(7.8, 6.8, k)], [0.3, lerp(1.45, 1.2, k), 2.4]);
      return Object.assign(anchors(bud), { penny: proj(pennyR.position) });
    }
    CUR = ST; const k = ease((lt - t2) / (dur - t2));
    pose(hero, "phone", T); phone.visible = true; face(hero, "happy", T); look(hero, 0, -1); hero.root.rotation.set(0, 0.35, 0);
    camAt([lerp(2.6, 2.2, k), 0.7, lerp(8.0, 7.4, k)], [0, lerp(4.2, 6.0, k), -4]);
    return anchors(hero);
  },
  fall(lt, T, s, dur) {   // tracking the penny down the facade: (vacuum) dropping like a stone ... then air shoves back
    reset(); CUR = ST; pennyS.visible = true; const t2 = s[1];
    const y = 150 - lt * 14 - (lt > t2 ? 0 : 0); const p = pennyFall(y); pennyS.position.copy(p);
    if (lt < t2) pennyS.rotation.set(0.25, T * 0.3, 0.1); else spin(pennyS, T, clamp((lt - t2) / 0.4));
    const wob = lt > t2 ? 0.25 * Math.sin((lt - t2) * 30) * Math.exp(-(lt - t2) * 3) : 0;
    const k = ease(lt / dur);
    if (lt < t2) camAt([p.x + lerp(1.1, 1.5, k), p.y - lerp(1.6, 1.2, k), p.z + 2.7], [p.x, p.y - 0.2, p.z]);
    else camAt([p.x + 1.3 + wob, p.y + 0.5, p.z + 2.4], [p.x, p.y, p.z]);
    return { penny: proj(p), head: proj(p), foot: proj(p), root: proj(p) };
  },
  flutter(lt, T, s, dur) {   // falling-leaf flutter (side to side, tilting); a pigeon overtakes it
    reset(); CUR = ST; pennyS.visible = true; const t2 = s[1];
    const y = 70 - lt * 5; const p = pennyFall(y); const sw = Math.sin(lt * 4.2);
    p.x += sw * 0.9; p.y += Math.abs(Math.cos(lt * 4.2)) * 0.35; pennyS.position.copy(p);
    pennyS.rotation.set(Math.PI / 2 - 0.2 + 0.15 * Math.cos(lt * 4.2), lt * 0.8, sw * 0.9);
    if (lt < t2) camAt([p.x * 0.4 + 0.5, p.y + 0.35, p.z + 2.0], [p.x * 0.6, p.y, p.z]);
    else { const q = lt - t2; bird.visible = true; bird.position.set(p.x + 0.6, p.y + 1.1 - q * 1.2, p.z - 0.4); bird.scale.setScalar(0.75); bird.rotation.set(0, 0.3, -0.55);
      wings.forEach((w, i) => (w.rotation.x = (i ? 1 : -1) * 0.7 * Math.sin(T * 26)));
      camAt([p.x * 0.4 + 2.2, p.y + 0.6, p.z + 4.4], [p.x * 0.6 + 0.3, p.y + 0.2, p.z]); }
    return { penny: proj(p), bird: proj(bird.position), head: proj(p), foot: proj(p), root: proj(p) };
  },
  hit(lt, T, s, dur) {   // the street: scrolling his phone ... tink. Then a close-up: it really was just a flick
    reset(); CUR = ST; const tHit = s[0] + 1.19, t2 = s[1];
    hero.root.rotation.set(0, 0.3, 0);
    if (lt < tHit) { pose(hero, "phone", T); phone.visible = true; face(hero, "happy", T); look(hero, 0, -1); }
    else { pose(hero, "stand", T); face(hero, lt < t2 ? "shock" : "neutral", T); look(hero, lt < t2 ? 0 : 0.35, lt < t2 ? 1 : 0.6);
      hero.head.rotation.x = -0.2 * Math.exp(-(lt - tHit) * 4) * Math.cos((lt - tHit) * 20) - (lt < t2 ? 0 : 0.1); }
    const h = hp(); pennyS.visible = true;
    if (lt < tHit) { const q = tHit - lt; pennyS.position.copy(h).add(new THREE.Vector3(Math.sin(q * 5) * 0.4, q * 11, 0)); pennyS.rotation.set(Math.PI / 2 - 0.2, 0, Math.sin(q * 5) * 0.8); }
    else { const q = Math.min(lt - tHit, 0.8); pennyS.position.set(h.x - q * 1.4, h.y + q * 3 - 0.5 * 9.8 * q * q, h.z + q * 1.1); spin(pennyS, T, 1);
      if (pennyS.position.y < 0.26) pennyS.position.y = 0.26; }
    const k = ease(lt / dur);
    if (lt < t2) camAt([lerp(2.6, 2.2, k), 2.2, lerp(6.4, 6.0, k)], [0.1, 1.7, 1.2]);
    else camAt([1.0, 2.05, 4.4], [0.05, 2.25, 1.3]);
    return Object.assign(anchors(hero), { penny: proj(pennyS.position) });
  },
  end(lt, T, s, dur) {   // twist: buddy holds a PEN over the edge ... drops it; the hero looks up, runs; the pen clatters behind him
    reset(); const tRel = 1.15, t2 = s[1], tRun = s[1] + 1.75;
    if (lt < t2) {
      budEdge(T, lt < tRel ? "smug" : "shock", "point", 0); look(bud, 0, -0.6); bud.head.rotation.x = 0.3;
      penR.visible = true; const hd = handPos(bud);
      if (lt < tRel) { penR.position.copy(hd); penR.rotation.set(0, 0, 0); }
      else { const q = lt - tRel; penR.position.set(hd.x, hd.y - 0.5 * 9.8 * q * q, hd.z + q * 0.2); penR.rotation.set(0, 0, 0); }
      const k = ease(lt / t2);
      camAt([lerp(2.0, 1.6, k), lerp(1.1, 0.9, k), lerp(6.8, 6.0, k)], [0.3, 1.45, 2.4]);
      return anchors(bud);
    }
    CUR = ST; const X0 = -5; let x = X0;
    if (lt < tRun) { pose(hero, "stand", T); face(hero, "scared", T); look(hero, 0.2, 1); hero.head.rotation.x = -0.35; hero.root.position.x = X0; hero.root.rotation.set(0, 0.3, 0);
      const k = ease((lt - t2) / (tRun - t2)); camAt([X0 + 1.4, 1.0, lerp(5.2, 5.6, k)], [X0 + 0.1, 2.6, 0.8]);
      return anchors(hero); }
    const q = lt - tRun, tHide = 0.75; x = X0 - Math.min(q, tHide) * 4.5;
    if (q < tHide) { pose(hero, "sprint", T, { k: clamp(q / 0.25) }); hero.root.position.set(x, 0.22, lerp(1.5, 1.4, q / tHide)); hero.root.rotation.set(0, -Math.PI / 2 + 0.55, 0); face(hero, "scared", T); look(hero, 0.6, 0); }
    else { pose(hero, "crouch", T); hero.root.position.set(x, 0.22 - 0.25, 1.5); hero.torso.rotation.x = 0.35; hero.head.rotation.x = -0.25;
      hero.root.rotation.set(0, 0.45, 0); face(hero, q < 2.0 ? "scared" : "shock", T); look(hero, 0.9, 0); }
    // the pen: comes down right where he was standing, clatters into pieces
    const tLand = 1.2, pz = 1.5, px = X0 + 0.1;
    if (q < tLand) { penS.visible = true; penS.position.set(px, 0.3 + (tLand - q) * 24, pz); penS.rotation.set(0, 0, 0); }
    else { const r = q - tLand; penBits.forEach((b, i) => { b.visible = true; const a = i * 2.1 + 0.4, v = Math.min(r, 0.6);
      b.position.set(px + Math.cos(a) * v * 2.2, Math.max(0.27, 0.3 + v * 2.6 - 4.9 * v * v), pz + Math.sin(a) * v * 1.6); b.rotation.set(r * 9 + i, i, r * 7); }); }
    const k = ease(q / 0.9);
    camAt([lerp(x + 3.5, -6.8, k), lerp(1.6, 2.7, k), lerp(8.0, 11.0, k)], [lerp(x - 0.5, -6.8, k), lerp(1.4, 1.0, k), 1.5]);
    return Object.assign(anchors(hero), { pen: proj(new THREE.Vector3(px, 0.3, pz)) });
  },
};

window.EP = { scenes: SCENES, sceneFor: () => CUR, interior: () => false, beforeRender: sunAt };
window.ready = true;
