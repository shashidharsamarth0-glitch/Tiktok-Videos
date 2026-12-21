// Episode: What if you met a megalodon?  (needs core.js loaded first)  Viewer request @twinkletoes_pep9.
// One set: open tropical sea (animated low-poly water plane at y = 0, island on the horizon). Cameras below y = 0 switch to the
// UNDERWATER look (blue background + fog, light shafts, sand floor). Cast treads water (root y ≈ -1.3). Megalodon = makeShark x SS.
let UNDER = false, TT = 0; const SS = 2.6;
const OC = new THREE.Scene();
const SKYFOG = new THREE.Color(0xbfe4ec), DEEP = new THREE.Color(0x1a6f98);
OC.fog = new THREE.Fog(SKYFOG, 40, 170);
OC.add(new THREE.HemisphereLight(0xeaf8ff, 0x2a6f8a, 1.55));
const sun = new THREE.DirectionalLight(0xfff2d8, 2.5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 160 }); sun.shadow.bias = -0.0008; OC.add(sun); OC.add(sun.target);
const key = new THREE.PointLight(0xfff0dc, 10, 16, 1.6); OC.add(key);
// water
const WG = new THREE.PlaneGeometry(300, 300, 96, 96); WG.rotateX(-Math.PI / 2);
const W0 = WG.attributes.position.array.slice();
const water = mk(WG, new THREE.MeshStandardMaterial({ color: 0x1fa3c2, transparent: true, opacity: 0.8, roughness: 0.22, metalness: 0.05, flatShading: true, side: THREE.DoubleSide }), OC, [0, 0, 0], [0, 0, 0], [1, 1, 1], false);
water.receiveShadow = false;
function waves(T) { const a = WG.attributes.position.array;
  for (let i = 0; i < a.length; i += 3) { const x = W0[i], z = W0[i + 2]; a[i + 1] = 0.13 * Math.sin(x * 0.33 + T * 1.7) + 0.09 * Math.sin(z * 0.47 - T * 1.3) + 0.05 * Math.sin((x + z) * 0.9 + T * 2.3); }
  WG.attributes.position.needsUpdate = true; WG.computeVertexNormals(); }
// sea floor + rocks + light shafts (only seen underwater)
const floor = mk(new THREE.PlaneGeometry(400, 400), mat(0xd9c48e), OC, [0, -24, 0], [-Math.PI / 2, 0, 0], [1, 1, 1], false);
for (let i = 0; i < 26; i++) mk(new THREE.IcosahedronGeometry(1 + rnd() * 2.5, 0), mat(rnd() < 0.5 ? 0x7d8f84 : 0xb06a5a), OC, [(rnd() - 0.5) * 120, -24, -10 - rnd() * 60], [rnd(), rnd(), rnd()], [1, 0.7, 1], false);
const rays = []; for (let i = 0; i < 9; i++) { const r = mk(new THREE.CylinderGeometry(0.6, 3.2, 40, 6, 1, true), new THREE.MeshBasicMaterial({ color: 0xcff6ff, transparent: true, opacity: 0.07, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), OC, [-30 + i * 8, -18, -14 - (i % 3) * 6], [0, 0, 0.25], [1, 1, 1], false); rays.push(r); }
// island on the horizon
{ const isl = grp(OC, [-70, 0, -130]); mk(new THREE.SphereGeometry(18, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xe8d49a), isl, [0, -2, 0], [0, 0, 0], [1, 0.25, 0.6]);
  mk(new THREE.IcosahedronGeometry(7, 0), mat(0x4f9a52), isl, [-3, 3, 0], [0, 0, 0], [1.3, 0.7, 0.8]);
  for (const [x, h, r] of [[4, 9, 0.2], [8, 7, -0.25]]) { mk(new THREE.CylinderGeometry(0.4, 0.6, h, 6), mat(0x8a6a44), isl, [x, h / 2, 0], [0, 0, r]);
    for (let k = 0; k < 5; k++) mk(new THREE.ConeGeometry(0.8, 5, 4), mat(0x3f8a44), isl, [x + Math.sin(r) * -h / 2 + Math.cos(k * 1.26) * 2, h + 0.3, Math.sin(k * 1.26) * 2], [Math.PI / 2 - 0.4, k * 1.26, 0], [1, 1, 0.25]); } }
// cast
const hero = makeChar(HERO_LOOK); OC.add(hero.root);
const bud = makeChar(BUDDY_LOOK); OC.add(bud.root);
const SH = makeShark(OC); SH.root.scale.setScalar(SS);
const PREY = makeWhale(OC); PREY.root.scale.setScalar(1.5);
const FLT = makeWhale(OC, { top: 0xff86c0, top2: 0xff9ccc, belly: 0xfff0f6 }); FLT.root.scale.setScalar(0.3);
mk(new THREE.CylinderGeometry(0.12, 0.12, 0.3, 8), mat(0xffffff), FLT.root, [0, 1.75, 0.6]);   // the valve
const FP = new THREE.Vector3(7.5, 0.15, -9);   // where the pink float bobs
// floating crate (chomp demo) + flying splinters + pink scraps
const crate = grp(OC); { const m = mat(0xb07a42); mk(new THREE.BoxGeometry(1.3, 1.1, 1.3), m, crate); for (const y of [-0.3, 0.3]) mk(new THREE.BoxGeometry(1.36, 0.14, 1.36), mat(0x7d5428), crate, [0, y, 0]); }
const bits = [], pinks = [];
for (let i = 0; i < 10; i++) bits.push(mk(new THREE.BoxGeometry(0.5, 0.12, 0.16), mat(0xb07a42), OC));
for (let i = 0; i < 12; i++) pinks.push(mk(new THREE.BoxGeometry(0.34, 0.05, 0.26), mat(0xff86c0), OC));
const BR = []; for (let i = 0; i < 12; i++) BR.push([rnd() - 0.5, rnd(), rnd() - 0.5, rnd()]);
function burst(list, c, q) { list.forEach((o, i) => { const [a, b, e, f] = BR[i]; o.visible = q > 0 && q < 2.2; if (!o.visible) return; const v = 6 + 4 * f;
  o.position.set(c.x + a * v * q, c.y + (5 + 5 * b) * q - 9.8 * q * q, c.z + e * v * q); o.rotation.set(q * 9 * a, q * 7 * b, q * 5 * e); }); }
const scrap = mk(new THREE.BoxGeometry(0.3, 0.05, 0.5), mat(0xff86c0), SH.jaw, [0, 0.08, 1.4], [0.2, 0, 0.3], [1, 1, 1], false);

// ------------------------------------------------------------------ helpers
function reset(T) {
  TT = T; UNDER = false;
  for (const o of [bud.root, PREY.root, FLT.root, crate, scrap]) o.visible = false; bits.forEach(b => b.visible = false); pinks.forEach(b => b.visible = false);
  hero.root.visible = true; hero.root.rotation.set(0, 0, 0); SH.root.visible = true; SH.root.rotation.set(0, 0, 0); sharkJaw(SH, 0); sharkFace(SH, "bored");
  bud.mug.visible = false;
}
function tread(C, T, f, x, z, ry = 0, ph = 0) {   // treading water: chest at the waterline, sculling arms, slow kick
  pose(C, "stand", T); const s = Math.sin(T * 3.2 + ph);
  C.arms[0].rotation.set(-0.35 + 0.25 * s, 0, -1.05 - 0.12 * s); C.arms[1].rotation.set(-0.35 - 0.25 * s, 0, 1.05 + 0.12 * s);
  C.legs[0].rotation.x = 0.4 * Math.sin(T * 4 + ph); C.legs[1].rotation.x = -0.4 * Math.sin(T * 4 + ph);
  C.root.position.set(x, -1.32 + 0.07 * Math.sin(T * 2.1 + ph), z); C.root.rotation.y = ry; face(C, f, T);
}
function onFloat(T, f) {   // buddy sits on the pink inflatable whale, cocoa in hand
  FLT.root.visible = true; FLT.root.position.copy(FP); FLT.root.position.y += 0.08 * Math.sin(T * 2.1); FLT.root.rotation.set(0.04 * Math.sin(T * 1.7), -0.9, 0.05 * Math.sin(T * 2.3)); whaleSwim(FLT, T, 0.05, 2); whaleFace(FLT, "happy", 0, 0);
  bud.root.visible = true; pose(bud, "sit", T, { y: FP.y + 0.62 + 0.08 * Math.sin(T * 2.1) }); bud.root.position.x = FP.x - 0.3; bud.root.position.z = FP.z + 0.25; bud.root.rotation.y = -0.4;
  bud.mug.visible = true; bud.arms[1].rotation.set(-1.25, 0, 0.25); face(bud, f, T);
}
function shark(x, y, z, ry, rx = 0, rz = 0) { SH.root.position.set(x, y, z); SH.root.rotation.set(rx, ry, rz); }
function sharkTip() { return wp(SH.tip); }
function surf(T, yaw = 0, open = 0.45) {   // the shark surfaces in front of the hero, snout toward camera-left, half its head out of the water
  shark(-3.2, 0.1 + 0.08 * Math.sin(T * 1.6), -13.2, 0.18 + yaw, -0.3); sharkJaw(SH, open); }
function heroA() { const a = anchors(hero); return a; }
function beforeR() {
  waves(TT); const c = cam.position; UNDER = c.y < 0;
  OC.background = UNDER ? DEEP : null; OC.fog.color.copy(UNDER ? DEEP : SKYFOG); OC.fog.near = UNDER ? 4 : 40; OC.fog.far = UNDER ? 70 : 170;
  rays.forEach((r, i) => { r.visible = UNDER; r.material.opacity = 0.06 + 0.03 * Math.sin(TT * 1.3 + i); }); floor.visible = UNDER;
  sun.target.position.set(c.x * 0.6, 0, c.z - 8); sun.position.set(sun.target.position.x + 16, 30, sun.target.position.z + 22); key.position.set(c.x * 0.6 + 0.8, Math.max(c.y, 0.5) + 1.2, c.z * 0.75);
}

// ------------------------------------------------------------------ choreography
const SCENES = {
  hook(lt, T, s, dur) {   // FLASH-FORWARD: hero waves at us, a 60-ft shark slides by behind him, eyes on the pink float
    reset(T); const t1 = s[1], t2 = s[1] + 2.6;
    sharkSwim(SH, T, 0.25, 2.2); sharkJaw(SH, 0.25 + 0.05 * Math.sin(T * 2)); onFloat(T, "happy");
    if (lt < t1) { tread(hero, T, "neutral", 0, 0); pose(hero, "wave", T, { y: hero.root.position.y }); hero.arms[0].rotation.set(-0.3, 0, -1.0); hero.root.position.set(1.15, -1.3, 1.6); hero.root.rotation.y = -0.2; face(hero, "neutral", T);
      surf(T, 0.55, 0.35); sharkFace(SH, "bored", 1, 0.3);
      camAt([0.9, 2.3, lerp(8.2, 7.6, lt)], [-0.3, 0.35, -4]); }
    else if (lt < t2) { const q = lt - t1; tread(hero, T, q < 1.4 ? "neutral" : "smug", 0, 0); look(hero, q < 1.4 ? 0 : -0.8, 0.1);
      shark(6.8 - q * 1.6, -0.9, -4.6, -Math.PI / 2, -0.05); sharkFace(SH, "bored", 1, 0);
      camAt([0.55, 0.95, lerp(3.4, 3.0, q / 2.6)], [0.1, 0.75, 0]); }
    else { const q = lt - t2; tread(hero, T, "sad", -1.5, 2.5); shark(-2.0 - q * 1.0, -0.9, -4.6, -Math.PI / 2, -0.05); sharkFace(SH, "happy", -1, 0.2);
      camAt([-6.5 - q * 0.6, 3.2, 6.5], [3.5, 0.6, -8.5]); }
    return heroA();
  },
  extinct(lt, T, s, dur) {   // sunbathing on his back -> something huge rises from the deep -> fin behind him
    reset(T); const t1 = 2.4, t2 = s[1];
    if (lt < t1) { pose(hero, "float", T * 0.4); face(hero, "smug", T); hero.root.rotation.set(-Math.PI / 2, 0, 0); hero.root.position.set(0, 0.12 + 0.05 * Math.sin(T * 2), 1.3);
      shark(-30, -20, -30, 0); camAt([lerp(1.2, 0.8, lt / t1), lerp(6.8, 6.2, lt / t1), 3.4], [0, 0, 0.2]); }
    else if (lt < t2) { const q = (lt - t1) / (t2 - t1); pose(hero, "float", T * 0.4); face(hero, "smug", T); hero.root.rotation.set(-Math.PI / 2, 0, 0); hero.root.position.set(0, 0.12, 1.3);
      shark(-1.5, lerp(-24, -13.5, ease(q)), -6, 0.5, -0.85); sharkSwim(SH, T, 0.3, 2.5); sharkFace(SH, "hungry", 0, 1); sharkJaw(SH, 0.15);
      camAt([4.5, -13, 12], [0, -4, -3]); }
    else { const q = lt - t2; tread(hero, T, q < 0.6 ? "neutral" : "shock", 0, 0); look(hero, 0, 0);
      shark(0.2, lerp(-6.5, -3.7, ease(q / 1.2)), -8.5, Math.PI / 2, 0); sharkSwim(SH, T, 0.2, 2);
      camAt([0.4, 1.0, lerp(7.4, 6.6, ease(q / 2))], [0, 2.1, -3]); }
    return heroA();
  },
  size(lt, T, s, dur) {   // underwater pan along the whole shark -> aerial "bowling lane" -> tooth vs hand
    reset(T); const t1 = 2.22, t2 = s[1]; sharkSwim(SH, T, 0.25, 2.2);
    if (lt < t1) { tread(hero, T, "neutral", 0, 0); shark(-lt * 0.8, -6.5, -3, Math.PI / 2, 0); sharkFace(SH, "bored", 0, 0);
      const k = ease(lt / t1); camAt([lerp(-11, 8.5, k), -5.2, 15], [lerp(-11, 8.5, k), -5, -3]); }
    else if (lt < t2) { tread(hero, T, "scared", 0, 0); shark(-2, -3.2, 0, Math.PI / 2 + 0.25, 0); sharkFace(SH, "bored", 0, 0);
      camAt([0.2, lerp(40, 37, (lt - t1) / 1.4), 1.5], [0, 0, 0]); }
    else { const q = lt - t2; tread(hero, T, "scared", 2.5, -2.4, -0.3); hero.arms[0].rotation.set(-2.3, 0, 0.2); hero.arms[1].rotation.set(-0.3, 0, 1.0); look(hero, -0.9, 0.4);
      surf(T, 0, 0.6); sharkFace(SH, "bored", 0.6, -0.4);
      camAt([lerp(5.2, 4.8, q / 2.5), 1.9, lerp(5.2, 4.6, q / 2.5)], [-0.2, 0.35, -3.8]); }
    return heroA();
  },
  bite(lt, T, s, dur) {   // CHOMP: the crate never stood a chance
    reset(T); const tc = 1.85; tread(hero, T, lt < tc ? "scared" : "shock", -3.6, -3.5, 0.5);
    const up = ease(lt / 1.2), q = lt - tc; sharkFace(SH, "hungry", 0, 0); sharkSwim(SH, T, 0.15, 3);
    if (lt < tc) { crate.visible = true; crate.position.set(0, 0.15 + 0.06 * Math.sin(T * 2), 0); crate.rotation.set(0.05 * Math.sin(T * 1.5), 0.4, 0);
      shark(lerp(17, 11.2, up), 0.8, -0.4, -Math.PI / 2, -0.3); sharkJaw(SH, up); }
    else { burst(bits, new THREE.Vector3(0.3, 0.8, 0.2), q); shark(10.6 + 1.5 * sstep(0.5, 1.5, q), 0.8 - 5.5 * sstep(0.5, 1.5, q), -0.4, -Math.PI / 2 + 0.05 * Math.sin(q * 14) * Math.exp(-q * 3), -0.3); sharkJaw(SH, 0); }
    if (lt < tc + 0.08) camAt([-3.0, 2.0, lerp(9.5, 8.8, lt / tc)], [1.6, 1.5, 0]); else camAt([-3.6, 2.2, 12], [1.2, 1.6, 0]);
    return Object.assign(heroA(), { bite: proj(new THREE.Vector3(0.3, 2.0, 0)) });
  },
  snack(lt, T, s, dur) {   // its real menu: whales -> eye to eye -> unimpressed
    reset(T); const t1 = 1.71, t2 = s[1]; sharkSwim(SH, T, 0.3, 3);
    if (lt < t1) { tread(hero, T, "neutral", 0, 0); PREY.root.visible = true; const x = -3 + lt * 5; PREY.root.position.set(x, -8, -9); PREY.root.rotation.set(0, Math.PI / 2, 0.1 * Math.sin(T * 3)); whaleSwim(PREY, T, 0.5, 8); whaleFace(PREY, "panic", 0.6, 0);
      shark(x - 16.5, -8.6, -10, Math.PI / 2, 0); sharkJaw(SH, 0.55); sharkFace(SH, "hungry", 0, 0);
      camAt([x - 6, -6.5, 21], [x - 6, -8, -8]); }
    else { const q = lt - t1, bored = lt > t2; tread(hero, T, bored ? "angry" : "happy", 2.5, -2.3, -0.3); look(hero, -0.8, 0.5);
      surf(T, bored ? 0.45 * ease((lt - t2) / 0.6) : 0, 0.2); sharkFace(SH, bored ? "bored" : "hungry", bored ? 1 : 0.6, bored ? 0.6 : -0.5);
      if (!bored) camAt([lerp(5.6, 5.1, q / 1.6), 2.2, lerp(5.6, 4.9, q / 1.6)], [-0.4, 0.45, -3.8]);
      else camAt([lerp(4.4, 4.1, (lt - t2) / 1.8), 1.5, 3.9], [0.9, 0.1, -3.6]); }
    return heroA();
  },
  end(lt, T, s, dur) {   // it swims right past... CHOMP, the pink float. Then CTA wide shots.
    reset(T); const t1 = s[1], tc = s[1] + 0.85, t2 = s[2], t3 = t2 + 2.5, t4 = t2 + 4.9; sharkSwim(SH, T, 0.25, 2.2);
    if (lt < t1) { tread(hero, T, lt < 0.7 ? "scared" : "happy", 0, 0, 0.2); look(hero, 0.6, 0); onFloat(T, "happy");
      shark(-14 + lt * 4.5, -1.3, -4.5, Math.PI / 2, -0.05); sharkFace(SH, "happy", 0.3, 0);
      camAt([-2.5, 2.0, lerp(10.5, 9.8, lt / t1)], [1.5, 0.8, -4]); return heroA(); }
    if (lt < t2) { const q = lt - tc;
      if (q < 0) { onFloat(T, "happy"); shark(FP.x + 0.5, lerp(-13, -8.7, ease((lt - t1) / (tc - t1))), FP.z + 0.6, -0.4, -1.2); sharkJaw(SH, 1); sharkFace(SH, "hungry", 0, 1); }
      else { burst(pinks, new THREE.Vector3(FP.x, FP.y + 0.8, FP.z), q * 1.3); tread(bud, T, q < 0.5 ? "shock" : "neutral", FP.x - 0.3, FP.z + 0.25, -0.4); bud.root.visible = true; bud.mug.visible = true; bud.arms[1].rotation.set(-2.2, 0, 0.2);
        shark(FP.x + 0.5, -8.7 - 5 * sstep(0.6, 1.6, q), FP.z + 0.6, -0.4, -1.2); sharkJaw(SH, 0); scrap.visible = true; sharkFace(SH, "happy", 0, 0); }
      tread(hero, T, lt < tc ? "happy" : "shock", 0, 0, 0.6); look(hero, 0.8, 0);
      if (lt < tc + 0.9) camAt([FP.x - 4.5, 2.4, FP.z + 9.5], [FP.x, 1.5, FP.z]); else camAt([FP.x - 1.6, 1.15, FP.z + 3.6], [FP.x - 0.4, 0.75, FP.z + 0.2]);
      return Object.assign(anchors(bud), { pop: proj(new THREE.Vector3(FP.x, FP.y + 1.4, FP.z)) }); }
    // CTA: both treading water, the fin cruising behind them with a pink scrap
    const q = lt - t2; tread(hero, T, "neutral", -0.9, 0, 0.35, 0); tread(bud, T, "neutral", 0.9, 0, -0.35, 1.3); bud.root.visible = true; bud.mug.visible = true; bud.arms[1].rotation.set(-2.2, 0, 0.2);
    look(hero, 0.7, 0); look(bud, -0.7, 0); if (lt > t3) { face(hero, "smug", T); look(hero, 0, 0); } if (lt > t4) { face(bud, "smug", T); look(bud, 0, 0); }
    shark(16 - q * 3.0, -4.3, -14, -Math.PI / 2, 0); scrap.visible = true; sharkFace(SH, "happy", 0, 0);
    if (lt < t3) camAt([0, 1.3, lerp(7.2, 6.6, q / 2.5)], [0, 0.95, 0]);
    else if (lt < t4) camAt([2.4, 1.0, 6.0], [0, 1.0, -1]);
    else camAt([0, 1.5, lerp(7.0, 8.6, (lt - t4) / 4)], [0, 1.15, -2]);
    return heroA();
  },
};
window.EP = { scenes: SCENES, sceneFor: () => OC, interior: () => UNDER, beforeRender: beforeR };
window.ready = true;
