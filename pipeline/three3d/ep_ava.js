// Episode: What if you got caught in an avalanche?  (needs core.js loaded first)  Viewer request @ava ("av-alanche").
// Two sets: MNT = a long 34° snow slope with pines (walk out, crack, the slide), DEB = a cutaway "diorama" of the
// avalanche debris: a block of packed snow cut open at z=0 so we see the buried hero inside, the surface on top where
// the buddy searches with a beacon. Sky is drawn in 2D behind (ep3d_ava.py).
let CUR = null;
const SL = 0.6, SA = Math.sin(SL), CA = Math.cos(SL);
// point on the slope: x across, d = distance uphill along the slope, up = along the slope normal
const sp = (x, d, up = 0) => new THREE.Vector3(x, d * SA + up * CA, -d * CA + up * SA);
function lights(S, fogNear = 40, fogFar = 170) {
  S.fog = new THREE.Fog(0xdde9f8, fogNear, fogFar);
  S.add(new THREE.HemisphereLight(0xdfeaff, 0x7f8fb4, 1.25));
  const sun = new THREE.DirectionalLight(0xfff0da, 2.3); sun.position.set(9, 16, 12); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 80 });
  sun.shadow.bias = -0.0008; S.add(sun); S.add(sun.target); return sun;
}
const snowM = mat(0xf3f6ff, { roughness: 0.95 }), pineM = mat(0x2f6a5a), trunkM = mat(0x4a3830), rockM = mat(0x6d7280);
function pine(S, p, s) { const g = grp(S, [p.x, p.y - 0.15, p.z]); mk(new THREE.CylinderGeometry(0.14 * s, 0.18 * s, 0.7 * s, 6), trunkM, g, [0, 0.35 * s, 0]);
  for (let k = 0; k < 3; k++) { const w = (1.2 - k * 0.3) * s, y = (0.6 + k * 0.85) * s;
    mk(new THREE.ConeGeometry(w, 1.4 * s, 7), pineM, g, [0, y + 0.7 * s, 0]); mk(new THREE.ConeGeometry(w * 0.55, 0.6 * s, 7), snowM, g, [0, y + 1.12 * s, 0]); }
  return g; }
function mountains(S, z0, y0) {
  for (let i = 0; i < 7; i++) { const h = 50 + rnd() * 40, x = -150 + i * 50 + rnd() * 20;
    mk(new THREE.ConeGeometry(28 + rnd() * 14, h, 6), mat(0x9fb0cc), S, [x, y0 + h / 2 - 6, z0 - rnd() * 30], [0, rnd() * 3, 0], [1, 1, 1], false);
    mk(new THREE.ConeGeometry(11, h * 0.36, 6), mat(0xf6f9ff), S, [x, y0 + h - 6 - h * 0.18 + 0.5, z0 - rnd() * 0.1], [0, rnd() * 3, 0], [1, 1, 1], false); }
}
const HERO_SKI = Object.assign({}, HERO_LOOK, { shirt: 0xe23b3b, longSleeves: true, bareLegs: false, pants: 0x2d3a5a, flipflops: false, shorts: undefined });

// ------------------------------------------------------------------ MNT: the slope
const MNT = new THREE.Scene(); lights(MNT);
let crack, wave = [], powder = [], grabTree;
const D0 = 40;          // where he walks out
const DS = 78;          // where the slide scene starts (same slope, higher up)
{
  const g = new THREE.PlaneGeometry(90, 150, 45, 75), pa = g.attributes.position;
  for (let i = 0; i < pa.count; i++) pa.setZ(i, (rnd() - 0.5) * 0.35);
  g.computeVertexNormals();
  const sl = mk(g, snowM, MNT, [0, 0, 0], [SL - Math.PI / 2, 0, 0], [1, 1, 1], false); sl.position.copy(sp(0, 55)); sl.receiveShadow = true;
  mk(new THREE.PlaneGeometry(300, 300), snowM, MNT, [0, 0, 100], [-Math.PI / 2, 0, 0], [1, 1, 1], false);
  for (let i = 0; i < 150; i++) { const side = rnd() < 0.5 ? -1 : 1; pine(MNT, sp(side > 0 ? 10 + rnd() * 18 : -(4.5 + rnd() * 22), rnd() * 125), 0.9 + rnd() * 0.8); }
  for (let i = 0; i < 40; i++) { const side = rnd() < 0.5 ? -1 : 1; pine(MNT, sp(-(3.2 + rnd() * 2.0), 20 + i * 1.6 + rnd()), 0.8 + rnd() * 0.4); }  // close trees = speed
  for (let i = 0; i < 40; i++) { const p = sp((rnd() - 0.5) * 40, rnd() * 120, 0); mk(new THREE.IcosahedronGeometry(0.3 + rnd() * 0.5, 0), rockM, MNT, [p.x, p.y, p.z], [rnd(), rnd(), rnd()], [1, 0.6, 1]); }
  mountains(MNT, -150, 60);
  crack = mk(new THREE.BoxGeometry(1, 0.08, 0.16), mat(0x3d5d80), MNT, [0, 0, 0], [SL, 0, 0], [1, 1, 1], false);
  // the moving avalanche: churning chunks + powder cloud (placed relative to the hero each frame)
  const chM = [mat(0xf6f8ff), mat(0xdfe9f7), mat(0xeef3fb)];
  for (let i = 0; i < 170; i++) { let ox = (rnd() - 0.5) * 12, od = -3 + rnd() * 8, up = rnd() * 2.6;
    if (ox > 0.2 && od < 1.6) ox = -ox;   // keep the camera side (+x) in front of the hero clear
    wave.push({ m: mk(new THREE.IcosahedronGeometry(0.12 + rnd() * 0.4, 0), chM[i % 3], MNT, [0, 0, 0], [0, 0, 0], [1, 1, 1], false), ox, od, up, ph: rnd() * 6.28 }); }
  const pwM = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, roughness: 1, depthWrite: false });
  for (let i = 0; i < 16; i++) powder.push({ m: mk(new THREE.IcosahedronGeometry(1.4 + rnd() * 1.8, 1), pwM, MNT, [0, 0, 0], [0, 0, 0], [1, 1, 1], false), ox: (rnd() - 0.5) * 14, od: 3 + rnd() * 7, up: 1 + rnd() * 3.5, ph: rnd() * 6 });
}
const heroM = makeChar(HERO_SKI); MNT.add(heroM.root);
// distance travelled during the slide (visual units), and the tree he tries to grab
const slideDist = t => (t < 2.2 ? 2.0 * t * t : 9.68 + 8.8 * (t - 2.2)) - (t > 4.4 ? 2.6 * (t - 4.4) * (t - 4.4) : 0);
const T_GRAB = 3.7;
grabTree = pine(MNT, sp(-1.5, DS - slideDist(T_GRAB) + 0.2), 0.9);
function placeCentered(C, c, rx, ry, rz) {   // rotate a character around its hips instead of its feet
  C.root.rotation.set(rx, ry, rz);
  const off = new THREE.Vector3(0, 1.0, 0).applyEuler(C.root.rotation); C.root.position.copy(c).sub(off);
}
function waveAt(d, T, k = 1) {
  wave.forEach((w, i) => { const p = sp(w.ox + 0.4 * Math.sin(T * 2 + w.ph), d + w.od + 0.6 * Math.sin(T * 3 + i), (w.up + 0.4 * Math.sin(T * 4 + i * 1.7)) * k);
    w.m.visible = k > 0.01; w.m.position.copy(p); w.m.rotation.set(T * 3 + w.ph, T * 2 + i, 0); });
  powder.forEach((w, i) => { w.m.visible = k > 0.01; w.m.position.copy(sp(w.ox, d + w.od, w.up * k + 0.3 * Math.sin(T * 1.5 + w.ph))); w.m.scale.setScalar(0.4 + 0.6 * k); });
}

// ------------------------------------------------------------------ DEB: cutaway of the debris
const DEB = new THREE.Scene(); lights(DEB, 30, 150);
const TOP = 2.4;
const cutM = mat(0x86a7cc, { roughness: 0.9 }), topM = mat(0xf3f6ff, { roughness: 0.95 });
const CUT0 = new THREE.Color(0x86a7cc), CONC = new THREE.Color(0x8d8f94);
let pocket, flakes = [], beacon, shovel, shovelHand, hole, chunks = [];
{
  const blk = new THREE.Mesh(new THREE.BoxGeometry(40, TOP, 60), [cutM, cutM, topM, cutM, cutM, cutM]);
  blk.position.set(0, TOP / 2, -30); blk.receiveShadow = true; DEB.add(blk);
  mk(new THREE.PlaneGeometry(200, 120), mat(0xe9eff9), DEB, [0, 0, 60], [-Math.PI / 2, 0, 0], [1, 1, 1], false);
  // lumpy debris on the surface
  for (let i = 0; i < 160; i++) mk(new THREE.IcosahedronGeometry(0.2 + rnd() * 0.6, 0), i % 3 ? topM : mat(0xe2eaf6), DEB,
    [(rnd() - 0.5) * 36, TOP - 0.05, -0.8 - rnd() * 40], [rnd(), rnd(), rnd()], [1, 0.55, 1], true);
  // packed chunks showing in the cut face
  const cm = [mat(0xa6c1df), mat(0x6f92ba), mat(0xb9cfe6)];
  for (let i = 0; i < 120; i++) { const x = (rnd() - 0.5) * 22, y = 0.15 + rnd() * (TOP - 0.3);
    if (Math.abs(x + 0.4) < 2.4 && y > 0.3) continue;
    chunks.push(mk(new THREE.IcosahedronGeometry(0.06 + rnd() * 0.16, 0), cm[i % 3], DEB, [x, y, 0.0], [rnd(), rnd(), rnd()], [1, 1, 0.5], false)); }
  pocket = mk(new THREE.CircleGeometry(1, 24), mat(0x2b4366, { roughness: 1 }), DEB, [0, 0, 0.01], [0, 0, 0], [1, 1, 1], false);
  // the slope behind + pines + mountains
  const g = new THREE.PlaneGeometry(120, 120, 30, 30), pa = g.attributes.position;
  for (let i = 0; i < pa.count; i++) pa.setZ(i, (rnd() - 0.5) * 0.5);
  g.computeVertexNormals(); mk(g, snowM, DEB, [0, TOP + 60 * SA - 1, -60 - 60 * CA], [SL - Math.PI / 2, 0, 0], [1, 1, 1], false);
  for (let i = 0; i < 60; i++) { const x = (rnd() - 0.5) * 70, z = -14 - rnd() * 40; if (Math.abs(x) < 9 && z > -22) continue; pine(DEB, new THREE.Vector3(x, TOP, z), 1.0 + rnd() * 0.9); }
  mountains(DEB, -170, 40);
  // drifting snow still moving in front of the cut
  const fm = mat(0xffffff);
  for (let i = 0; i < 60; i++) flakes.push({ m: mk(new THREE.IcosahedronGeometry(0.04 + rnd() * 0.08, 0), fm, DEB, [0, 0, 0], [0, 0, 0], [1, 1, 1], false), x: (rnd() - 0.5) * 8, y: rnd() * 3.2, z: 0.3 + rnd() * 1.6, v: 0.6 + rnd() });
  // dark ring of the dug-out hole (end)
  hole = mk(new THREE.CircleGeometry(0.85, 20), mat(0x5b7aa3), DEB, [0, TOP + 0.02, -0.4], [-Math.PI / 2, 0, 0], [1, 1, 1], false);
}
const hero = makeChar(HERO_SKI), bud = makeChar(Object.assign({}, BUDDY_LOOK));
DEB.add(hero.root); DEB.add(bud.root); makePuffs(DEB);
// the buddy's avalanche beacon (in the mug hand) + shovel
beacon = grp(bud.arms[1], [0, -0.72, 0.14]);
mk(new THREE.BoxGeometry(0.2, 0.3, 0.08), mat(0xff8a1e), beacon, [0, 0.02, 0]); mk(new THREE.BoxGeometry(0.14, 0.1, 0.02), mat(0x1d2a33, { emissive: 0x39ff88, emissiveIntensity: 0.6 }), beacon, [0, 0.07, 0.05]);
mk(new THREE.CylinderGeometry(0.012, 0.012, 0.2, 5), mat(0x222222), beacon, [0.07, 0.25, 0]);
const makeShovel = parent => { const s = grp(parent); mk(new THREE.CylinderGeometry(0.035, 0.035, 1.1, 6), mat(0x2a2a33), s, [0, 0.55, 0]);
  mk(new THREE.BoxGeometry(0.34, 0.4, 0.04), mat(0xe23b3b), s, [0, -0.15, 0]); mk(new THREE.BoxGeometry(0.22, 0.05, 0.05), mat(0x2a2a33), s, [0, 1.12, 0]); return s; };
shovel = makeShovel(DEB);

// hero buried in the cut: lying tilted on his left side, face to camera
const HB = { x: 0.9, y: 0.12, tilt: 0.95 };
function buried(T, armUp, wave, f, clear = 0) {
  hero.root.position.set(HB.x, HB.y, 0.02); hero.root.rotation.set(0, 0, HB.tilt);
  pose(hero, "stand", T, { y: HB.y });
  hero.legs[0].rotation.x = -0.35; hero.legs[1].rotation.x = 0.2; hero.legs[0].rotation.z = -0.15;
  const A1 = hero.arms[1], A0 = hero.arms[0];
  A1.rotation.set(0, 0, lerp(0.35, Math.PI - HB.tilt, armUp) + wave * 0.32 * Math.sin(T * 10));
  A1.scale.set(1, lerp(1, 1.7, armUp), 1);    // cartoon stretch to reach the surface
  A0.rotation.set(-0.3 - 1.0 * clear, 0, 0.2 + clear * (0.9 + 0.45 * Math.sin(T * 9)));
  hero.head.rotation.z = -0.35;
  face(hero, f, T);
  const h = wp(hero.head); h.y += 0.42 * Math.cos(HB.tilt); h.x -= 0.42 * Math.sin(HB.tilt);
  return h;
}
function resetDeb(conc = 0) {
  cutM.color.copy(CUT0).lerp(CONC, conc); chunks.forEach(c => (c.visible = conc < 0.5));
  hole.visible = false; flakes.forEach(f => (f.m.visible = false)); puffM.forEach(m => (m.opacity = 0));
  beacon.visible = false; bud.mug.visible = false; hero.arms[1].scale.set(1, 1, 1); bud.root.visible = true;
  shovel.position.set(-2.6, TOP - 0.2, -1.4); shovel.rotation.set(0.15, 0.4, -0.2);
}
function setPocket(h, r) { pocket.position.set(h.x, h.y, 0.012); pocket.scale.set(r, r * 0.9, 1); pocket.visible = r > 0.01; }
function budAt(x, z, ry, p, f, T) { bud.root.position.set(x, TOP, z); bud.root.rotation.set(0, ry, 0); pose(bud, p, T, { y: TOP - 0.03 }); face(bud, f, T); }
const surfHand = () => { const h = wp(hero.arms[1].children[hero.arms[1].children.length - 1]); return h; };

const SCENES = {
  hook(lt, T, s, dur) {   // cold open: buried in the cutaway, deadpan wave at the camera; then the hand on the surface
    CUR = DEB; resetDeb(); const t2 = 3.3;
    if (lt < t2) {
      const h = buried(T, 0, 0, lt < s[1] + 2.0 ? "neutral" : "smug");
      hero.arms[1].rotation.set(-1.25, 0, 1.0 + 0.35 * Math.sin(T * 10));   // waving at YOU
      setPocket(h, 0.85); look(hero, 0.0, -0.1);
      budAt(-1.6, -1.3, 0.5, "stand", "neutral", T); bud.root.visible = false;
      const k = ease(lt / t2);
      camAt([h.x + lerp(0.7, 0.5, k), h.y + 0.75, lerp(4.8, 4.3, k)], [h.x + 0.35, h.y + 0.45, 0]);
      return anchors(hero);
    }
    const h = buried(T, 1, 1, "smug"); setPocket(h, 0.85); look(hero, 0.3, 0.6);
    const hp = surfHand();
    budAt(hp.x - 1.4, -0.9, 0.9, "mug", "shock", T); beacon.visible = true; look(bud, 0.8, -0.6);
    const k = ease((lt - t2) / (dur - t2));
    camAt([lerp(1.2, 1.5, k), 3.9, lerp(8.6, 8.0, k)], [-0.3, 2.6, -0.3]);
    return anchors(hero);
  },
  slope(lt, T, s, dur) {   // walks out across the slope; the slab cracks right above him
    CUR = MNT; waveAt(0, T, 0);
    const tS = 2.6, x = lerp(-2.2, 0.4, ease(lt / tS) * 0.5 + clamp(lt / tS) * 0.5);
    const slip = lt > 4.4 ? 0.9 * (lt - 4.4) * (lt - 4.4) : 0;
    const base = sp(x, D0 - slip); heroM.root.position.set(base.x, base.y - 0.1, base.z); heroM.root.rotation.set(0, lt < tS ? Math.PI / 2 - 0.45 : 0.15, 0);
    pose(heroM, lt < tS ? "walk" : "stand", T, { y: base.y - 0.1 }); face(heroM, lt < tS ? "happy" : lt < 4.4 ? "shock" : "scared", T);
    look(heroM, lt < tS ? 0.4 : 0, lt < tS ? 0 : 0.8); if (lt > tS) heroM.head.rotation.x = -0.35;
    const ck = clamp((lt - 2.6) / 0.6), cp = sp(0.4, D0 + 2.2 - slip * 0.2, 0.03);
    crack.visible = ck > 0; crack.position.copy(cp); crack.scale.set(Math.max(0.01, 24 * ck), 1, 1 + 3 * clamp((lt - 4.4) / 1.2));
    const shake = lt > 4.3 ? 0.06 * Math.sin(T * 40) : 0;
    if (lt < tS) { const c = sp(x + 3.0, D0 - 5.2, 1.9); camAt([c.x, c.y, c.z], [x + 0.6, base.y + 1.2, base.z]); }
    else { const k = ease((lt - tS) / (dur - tS)); const c = sp(lerp(2.2, 1.9, k), D0 - lerp(4.2, 3.6, k), lerp(2.3, 2.0, k)); camAt([c.x, c.y + shake, c.z], [0.4, base.y + 1.45, base.z - 0.6]); }
    return anchors(heroM);
  },
  slide(lt, T, s, dur) {   // tumbling at speed, the tree he can't quite grab, then swimming
    CUR = MNT; crack.visible = false;
    const d = DS - slideDist(lt), tumble = lt > 0.5 && lt < 3.3;
    const gx = lt > 3.0 && lt < 4.4 ? -0.6 * Math.sin(clamp((lt - 3.0) / 1.4) * Math.PI) : 0;
    const c = sp(gx, d, 1.0 + 0.15 * Math.sin(T * 5));
    if (lt < 4.6) {
      pose(heroM, "float", T); face(heroM, lt < 3.0 ? "scared" : "shock", T); look(heroM, 0, 0);
      placeCentered(heroM, c, tumble ? -(lt - 0.5) * 6.5 : 0, lt > 3.0 ? 0.35 : 0, 0.3 * Math.sin(T * 3));
      if (lt > 3.0) { heroM.arms[0].rotation.set(0, 0, -1.6 - 0.2 * Math.sin(T * 12)); heroM.arms[1].rotation.set(0, 0, 0.6); look(heroM, -1, 0); }
    } else {
      pose(heroM, "swim", T); face(heroM, "scared", T); look(heroM, 0, 0.2);
      placeCentered(heroM, c, 0.35, 0.2, 0.1 * Math.sin(T * 4));
    }
    waveAt(d, T, 1);
    let cp, lk;
    if (lt < 2.2) { cp = sp(2.4, d - 9, 4.2); lk = sp(0, d + 0.5, 1.0); }
    else if (lt < 4.6) { cp = sp(3.0, d - 4.0, 1.7); lk = sp(-0.6, d, 1.1); }
    else { cp = sp(1.4, d - 3.8, 2.6); lk = sp(0, d, 1.2); }
    const sh = 0.05 * Math.sin(T * 37);
    camAt([cp.x, cp.y + sh, cp.z], [lk.x, lk.y, lk.z]);
    return anchors(heroM);
  },
  slow(lt, T, s, dur) {    // as it slows: hand up through the surface, clear an air pocket
    CUR = DEB; resetDeb(); bud.root.visible = false;
    const up = ease((lt - 1.1) / 0.6), clr = clamp((lt - 2.5) / 0.4);
    const h = buried(T, up, 0, lt < 1.1 ? "scared" : lt < 2.5 ? "neutral" : "smug", clr);
    setPocket(h, lerp(0.35, 0.85, ease((lt - 2.5) / 1.2))); look(hero, lt < 2.5 ? 0.3 : 0, lt < 2.5 ? 0.7 : 0);
    const v = Math.exp(-lt * 0.8);
    const travel = 7.5 * (1 - v) / 0.8;   // snow still streaming past, slowing down
    flakes.forEach(f => { f.m.visible = true; f.m.position.set(((f.x + travel * f.v + 40) % 8) - 4 + h.x, 0.2 + f.y * (0.4 + 0.6 * v), f.z); });
    breath(hero, T, 0.4, 1.4);
    if (lt < 1.1) camAt([h.x + 0.8, 1.8, 4.6], [h.x + 0.3, 1.45, 0]);
    else if (lt < 2.5) { const k = ease((lt - 1.1) / 1.4); camAt([lerp(0.9, 0.6, k), lerp(2.2, 2.9, k), 4.4], [-0.1, lerp(1.6, 2.2, k), 0]); }
    else { const k = ease((lt - 2.5) / (dur - 2.5)); camAt([h.x + 0.3, h.y + 0.5, lerp(3.6, 3.2, k)], [h.x - 0.05, h.y + 0.3, 0]); }
    return anchors(hero);
  },
  stop(lt, T, s, dur) {    // it stops and sets like concrete; the buddy arrives with a beacon
    CUR = DEB; const conc = ease((lt - 1.1) / 0.6); resetDeb(conc);
    const h = buried(T, 1, lt > 3.0 ? 0.6 : 0, lt < 1.1 ? "shock" : lt < 3.0 ? "sad" : "neutral");
    setPocket(h, 0.85); look(hero, 0, 0.5);
    if (lt > 1.4 && lt < 3.0) { hero.torso.rotation.z = 0.04 * Math.sin(T * 50); }
    const sh = lt < 0.5 ? 0.12 * Math.sin(T * 60) * (1 - lt / 0.5) : 0;
    breath(hero, T, 0.4, 1.4);
    if (lt < 3.0) { bud.root.visible = false; const k = ease(lt / 3.0); camAt([h.x + lerp(0.6, 0.3, k), h.y + 0.5 + sh, lerp(3.2, 2.8, k)], [h.x + 0.05, h.y + 0.2, 0]); }
    else {
      const k = ease((lt - 3.0) / (dur - 3.0)), hp = surfHand();
      budAt(lerp(-6.5, hp.x - 1.4, ease((lt - 3.0) / 2.2)), -0.9, lt < 5.0 ? Math.PI / 2 - 0.4 : 0.9, lt < 5.0 ? "walk" : "mug", lt < 5.0 ? "neutral" : "shock", T);
      beacon.visible = true; look(bud, 0.6, -0.5);
      camAt([lerp(0.4, 1.0, k), lerp(3.0, 3.5, k), lerp(6.2, 7.6, k)], [-0.6, 2.0, -0.4]);
    }
    return anchors(hero);
  },
  end(lt, T, s, dur) {     // found in four minutes... still waving
    CUR = DEB; resetDeb(1); const t2 = 3.0;   // "still waving"
    if (lt < t2) {
      buried(T, 1, 1, "neutral"); const hp = surfHand(); setPocket(wp(hero.head), 0.85);
      budAt(hp.x - 1.3, -0.9, 0.9, "point", "smug", T); bud.arms[1].rotation.set(-0.9, 0, 0.1); beacon.visible = true; look(bud, 0.7, -0.7);
      const k = ease(lt / t2);
      camAt([lerp(0.0, 0.3, k), 3.8, lerp(8.8, 8.2, k)], [-0.6, 2.15, -0.4]);
      return Object.assign(anchors(hero), { bud: anchors(bud).head });
    }
    // dug out: standing in the hole, chest above the surface, still waving
    pocket.visible = false; hole.visible = true; hole.position.set(0.1, TOP + 0.02, -0.5);
    hero.root.position.set(0.1, TOP - 0.85, -0.5); hero.root.rotation.set(0, 0.25, 0);
    pose(hero, "wave", T, { y: TOP - 0.85 }); face(hero, "smug", T); look(hero, 0, 0);
    budAt(-2.0, -0.9, 0.7, "stand", "neutral", T); look(bud, 0.8, -0.2);
    shovel.position.set(-0.9, TOP - 0.1, -1.6); shovel.rotation.set(0.1, 0.3, -0.15);
    const k = ease((lt - t2) / (dur - t2));
    camAt([lerp(0.4, 0.2, k), 4.3, lerp(7.2, 7.8, k)], [-0.6, 3.87, -0.6]);
    return Object.assign(anchors(hero), { bud: anchors(bud).head });
  },
};

window.EP = { scenes: SCENES, sceneFor: id => CUR, interior: id => false };
window.ready = true;
