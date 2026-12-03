// Episode: What if you had a cheetah's speed for 10 seconds?  (needs core.js loaded first)
// One long suburban street along +x. Hero runs on the near lane (z = 2.4); bus stop at X_STOP on the near sidewalk.
const S = new THREE.Scene();
S.fog = new THREE.Fog(0xf2e2c8, 45, 140);
S.add(new THREE.HemisphereLight(0xfff4e0, 0x6a7a55, 1.25));
const sun = new THREE.DirectionalLight(0xfff0d8, 2.3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 120 }); sun.shadow.bias = -0.0008;
S.add(sun); S.add(sun.target);
const X_STOP = 60;

// ------------------------------------------------------------------ street, sidewalks, houses, trees, lamps
{
  mk(new THREE.PlaneGeometry(900, 300), mat(0x7fae5a), S, [300, -0.02, -60], [-Math.PI / 2, 0, 0], [1, 1, 1], false);
  mk(new THREE.PlaneGeometry(900, 8), mat(0x55585f, { roughness: 0.95 }), S, [300, 0, 0], [-Math.PI / 2, 0, 0], [1, 1, 1], false);
  for (let x = -60; x < 700; x += 6) mk(new THREE.PlaneGeometry(3, 0.25), mat(0xf2e9c8), S, [x, 0.01, 0], [-Math.PI / 2, 0, 0], [1, 1, 1], false);
  for (const z of [5.2, -5.2]) { mk(new THREE.BoxGeometry(900, 0.25, 2.4), mat(0xcfc8bb), S, [300, 0.12, z], [0, 0, 0], [1, 1, 1], false);
    for (let x = -60; x < 700; x += 3) mk(new THREE.BoxGeometry(0.05, 0.26, 2.4), mat(0xa9a296), S, [x, 0.13, z], [0, 0, 0], [1, 1, 1], false); }
  const wallC = [0xf2d6a2, 0xbfd8e6, 0xf0b8a8, 0xd6e6b8, 0xf6efe2, 0xc9b8e0], roofC = [0xb5553c, 0x5b6c8a, 0x7a4a3a, 0x3f6a5a];
  let h = 0;
  for (let x = -210; x < 640; x += 14, h++) {
    const g = grp(S, [x, 0, -15 - (h % 2) * 2]); const w = 8 + (h % 3), hh = 4.5 + (h % 2) * 2;
    mk(new THREE.BoxGeometry(w, hh, 7), mat(wallC[h % 6]), g, [0, hh / 2, 0]);
    const roof = new THREE.ConeGeometry(w * 0.78, 3.2, 4); roof.rotateY(Math.PI / 4);
    mk(roof, mat(roofC[h % 4]), g, [0, hh + 1.6, 0], [0, 0, 0], [1, 1, 0.75]);
    mk(new THREE.BoxGeometry(1.4, 2.6, 0.2), mat(0x7a4a2c), g, [-w * 0.2, 1.3, 3.55]);
    for (const wx of [w * 0.22]) mk(new THREE.BoxGeometry(1.8, 1.5, 0.15), new THREE.MeshStandardMaterial({ color: 0xa9d8ff, emissive: 0x335577, emissiveIntensity: 0.3 }), g, [wx, hh * 0.6, 3.55]);
    // tree + lamp between houses
    const t = grp(S, [x + 7, 0, -8.5]);
    mk(new THREE.CylinderGeometry(0.25, 0.35, 2.4, 6), mat(0x6a4a2c), t, [0, 1.2, 0]);
    mk(new THREE.IcosahedronGeometry(1.7, 0), mat([0x4f8f3c, 0x6aa84a, 0x3f7a34][h % 3]), t, [0, 3.4, 0]);
    if (h % 2 === 0) { const l = grp(S, [x + 3, 0, 7.2]); mk(new THREE.CylinderGeometry(0.08, 0.1, 5, 6), mat(0x3a3f4a), l, [0, 2.5, 0]);
      mk(new THREE.BoxGeometry(0.9, 0.18, 0.35), mat(0x3a3f4a), l, [-0.35, 5, 0]); }
  }
  // far-side hedges for parallax
  for (let x = -210; x < 640; x += 4) mk(new THREE.IcosahedronGeometry(1.1, 0), mat(0x4f8f3c), S, [x, 0.6, -8], [rnd(), rnd(), rnd()], [1.2, 0.7, 1]);
  // bus stop on the near sidewalk: pole + sign + bench + little shelter
  const st = grp(S, [X_STOP, 0.25, 6.3]);
  mk(new THREE.CylinderGeometry(0.07, 0.07, 3.2, 6), mat(0x9aa0aa, { metalness: 0.5 }), st, [-2.6, 1.6, 0]);
  mk(new THREE.BoxGeometry(0.9, 0.9, 0.08), mat(0xe23b3b), st, [-2.6, 3.0, 0]);
  mk(new THREE.BoxGeometry(0.6, 0.18, 0.09), mat(0xffffff), st, [-2.6, 3.0, 0.01]);
  mk(new THREE.BoxGeometry(4.2, 0.12, 1.8), mat(0x3b6fd8), st, [0, 2.7, -0.3]);
  for (const x of [-2, 2]) mk(new THREE.BoxGeometry(0.1, 2.7, 0.1), mat(0x9aa0aa), st, [x, 1.35, -1.1]);
  mk(new THREE.BoxGeometry(4.0, 2.2, 0.06), new THREE.MeshStandardMaterial({ color: 0xcfe8ff, transparent: true, opacity: 0.35 }), st, [0, 1.4, -1.1], [0, 0, 0], [1, 1, 1], false);
  mk(new THREE.BoxGeometry(2.6, 0.12, 0.6), mat(0x8a5a34), st, [0, 0.55, -0.7]);
}

// ------------------------------------------------------------------ bus (faces +x, door on the camera side +z)
const bus = grp(S); let wheels = [];
{
  const body = mat(0x2f7fd8, { roughness: 0.5 }), white = mat(0xf4f4f0, { roughness: 0.5 }), glass = new THREE.MeshStandardMaterial({ color: 0x24303c, roughness: 0.2, metalness: 0.3 });
  const L = 11, Hh = 3.2, Wd = 2.6;
  mk(new THREE.BoxGeometry(L, 0.9, Wd), body, bus, [0, 0.9, 0]);                       // skirt
  mk(new THREE.BoxGeometry(L, 0.3, Wd), white, bus, [0, Hh + 0.55, 0]);                 // roof
  mk(new THREE.BoxGeometry(8.4, Hh - 1.4, Wd - 0.2), glass, bus, [-1.3, 2.2, 0], [0, 0, 0], [1, 1, 1], false); // glass core
  mk(new THREE.BoxGeometry(L - 2.4, 0.5, Wd), body, bus, [-1.2, 3.25, 0]);              // band above windows (door gap at the front)
  for (let i = 0; i < 5; i++) mk(new THREE.BoxGeometry(0.22, 1.8, Wd + 0.02), white, bus, [-4.9 + i * 1.75, 2.2, 0]);   // window pillars
  mk(new THREE.BoxGeometry(0.4, 2.9, Wd), white, bus, [L / 2 - 0.2, 2.0, 0]);           // front
  mk(new THREE.BoxGeometry(0.06, 1.5, Wd - 0.3), glass, bus, [L / 2 + 0.01, 2.4, 0]);   // windscreen
  mk(new THREE.BoxGeometry(0.3, 2.9, 0.2), white, bus, [L / 2 - 2.65, 2.0, Wd / 2 - 0.1]); // door frame
  mk(new THREE.BoxGeometry(2.1, 0.12, Wd - 0.4), mat(0x2a2a30), bus, [L / 2 - 1.5, 0.5, 0]); // door step floor
  // dark interior box behind the open door so the buddy stands INSIDE a recess
  mk(new THREE.BoxGeometry(2.2, 2.6, 1.6), mat(0x1c2330, { side: THREE.BackSide }), bus, [L / 2 - 1.5, 1.9, -0.15], [0, 0, 0], [1, 1, 1], false);
  for (const x of [-3.6, 3.4]) for (const z of [-1.3, 1.3]) wheels.push(mk(new THREE.CylinderGeometry(0.6, 0.6, 0.4, 14), mat(0x15161a), bus, [x, 0.6, z], [Math.PI / 2, 0, 0]));
  mk(new THREE.BoxGeometry(2.2, 0.5, 0.05), mat(0xffd84a), bus, [-1.0, 3.25, Wd / 2 + 0.01], [0, 0, 0], [1, 1, 1], false);  // route sign
}
const hero = makeChar(HERO_LOOK); S.add(hero.root);
const bud = makeChar(BUDDY_LOOK); S.add(bud.root);
// the hero's flip-flop soles (to hide them) + two loose flip-flops that fly off
const soles = []; hero.legs.forEach(l => l.children.forEach(c => { if (c.geometry.parameters && c.geometry.parameters.depth === 0.36) soles.push(c); }));
const loose = [0, 1].map(() => mk(new THREE.BoxGeometry(0.2, 0.04, 0.36), mat(0x3e8ee8), S, [0, 0, 0]));
// dust puffs behind the runner
const dustM = new THREE.MeshStandardMaterial({ color: 0xd8cbb4, transparent: true, opacity: 0.5, roughness: 1, depthWrite: false });
const dust = []; for (let i = 0; i < 10; i++) dust.push({ m: mk(new THREE.IcosahedronGeometry(0.35, 1), dustM, S, [0, 0, 0], [0, 0, 0], [1, 1, 1], false), p: i / 10 });

// ------------------------------------------------------------------ helpers
function reset() {
  soles.forEach(s => (s.visible = true)); loose.forEach(l => (l.visible = false)); dust.forEach(d => (d.m.visible = false));
  hero.root.rotation.set(0, 0, 0); bud.root.rotation.set(0, 0, 0); bud.mug.visible = false; bus.visible = true; frost(hero, 0); hero.icicles.forEach(i => (i.visible = false));
}
function busAt(x, T, speed) { bus.position.set(x, 0, -2); wheels.forEach(w => (w.rotation.y = 0, w.rotation.z = 0)); wheels.forEach(w => w.rotateY(-x / 0.6)); }
function budInBus(T, f, p) { pose(bud, p, T); bud.root.position.set(bus.position.x + 4.0, 0.55, bus.position.z + 0.25); bud.root.rotation.set(0, 0.5, 0); face(bud, f, T); look(bud, 0.5, 0); }
function runner(x, T, k, f) {
  pose(hero, "sprint", T, { k }); hero.root.position.x = x; hero.root.position.z = 2.4; hero.root.rotation.set(0, Math.PI / 2 - 0.35, 0);
  face(hero, f, T); look(hero, -0.5, 0);
  dust.forEach(d => { const q = (T * 3 + d.p) % 1; d.m.visible = k > 0.5; d.m.position.set(x - 0.6 - q * 3.5, 0.2 + q * 0.5, 2.4 + (d.p - 0.5) * 0.6); d.m.scale.setScalar(0.4 + q * 1.4); });
  dustM.opacity = 0.45;
}
function sunAt() { const cx = cam.position.x; sun.target.position.set(cx - 3, 0, -2); sun.position.set(cx + 12, 34, 20); }

// ------------------------------------------------------------------ choreography (60 mph ≈ 27 m/s; 1 unit ≈ 1 m)
const SCENES = {
  hook(lt, T, s, dur) {   // flash-forward: neck and neck with the bus, flip-flops still on, deadpan look at camera
    reset(); const x = 20 + lt * 13;
    busAt(x - 4.5 - lt * 1.2, T); runner(x, T, 1, lt < s[1] ? "smug" : "neutral"); look(hero, 0.2, 0.1); hero.head.rotation.y = 0.5;
    budInBus(T, "shock", "stand"); bud.root.visible = true;
    camAt([x + 6.5, 2.3, 7.5], [x - 0.6, 1.4, 0.8]);
    return anchors(hero);
  },
  power(lt, T, s, dur) {   // standing at home, bus pulling away, power-up, crouch, launch
    reset(); const tGo = 2.6;
    busAt(14 + lt * 3.5, T); bud.root.visible = true; budInBus(T, "happy", "wave");
    let x = 0;
    if (lt < 1.6) { pose(hero, "stand", T); face(hero, lt < 0.6 ? "sad" : "shock", T); look(hero, 0.6, 0); hero.root.position.set(0, 0.25, 4.6); hero.root.rotation.set(0, 0.7, 0); }
    else if (lt < tGo) { pose(hero, "crouch", T); face(hero, "smug", T); hero.root.position.set(0, 0.25, 4.6); hero.root.position.y += -0.25; hero.root.rotation.set(0, Math.PI / 2 - 0.4, 0); look(hero, -0.5, 0); }
    else { const k = clamp((lt - tGo) / 0.6); x = (lt - tGo) * (lt - tGo) * 6 + 0; runner(x, T, k, "happy"); hero.root.position.z = lerp(4.6, 2.4, k); }
    const c = ease((lt - tGo + 0.2) / 1.5);
    camAt([lerp(1.9, x + 6.5, c), lerp(2.2, 2.6, c), lerp(9.0, 9.5, c)], [lerp(0.3, x + 1.0, c), 1.2, lerp(3.0, 1.5, c)]);
    return anchors(hero);
  },
  wind(lt, T, s, dur) {   // close tracking shot: wind in the face, flip-flops fly off
    reset(); const x = 90 + lt * 27, tOff = s[1] + 0.1;
    busAt(x - 30, T); bud.root.visible = false;
    runner(x, T, 1, lt < tOff ? "scared" : "shock"); hero.head.rotation.y = 0.25;
    if (lt > tOff) { soles.forEach(s => (s.visible = false)); loose.forEach((l, i) => { const q = lt - tOff; l.visible = true;
      l.position.set(x - 0.3 - q * 9 - i * 0.6, 0.2 + q * 6 - q * q * 9.8 * 0.9, 2.4 + (i ? 0.4 : -0.3)); l.rotation.set(q * 14, q * 9 + i, q * 11); }); }
    const k = ease(lt / dur);
    camAt([x + lerp(2.8, 3.4, k), 2.1, lerp(4.6, 6.4, k)], [x - 0.2, 1.65, 2.2]);
    return Object.assign(anchors(hero), { flip: proj(new THREE.Vector3(x - 1.5, 0.6, 2.4)) });
  },
  turn(lt, T, s, dur) {   // fixed camera at the stop: buddy waiting, the hero blows past it
    reset(); const tPass = s[1] + 2.6;
    const x = X_STOP + (lt - tPass) * 27;
    soles.forEach(s => (s.visible = false)); runner(x, T, 1, lt < tPass ? "happy" : "shock"); hero.root.position.z = 2.6;
    busAt(X_STOP - 70 + lt * 9, T);
    bud.root.visible = true; pose(bud, "mug", T); bud.mug.visible = true; bud.root.position.set(X_STOP + 1.0, 0.25, 6.4); bud.root.rotation.set(0, lt > tPass - 0.3 ? 0.9 : -0.2, 0);
    face(bud, lt > tPass ? "shock" : "neutral", T); look(bud, lt > tPass ? 0.8 : -0.4, 0);
    const k = ease(lt / dur);
    camAt([lerp(X_STOP - 8, X_STOP - 3.5, k), lerp(3.2, 2.6, k), 13.5], [lerp(X_STOP - 12, X_STOP + 1, k), 1.2, 3]);
    if (lt < s[1]) camAt([x + 7, 3.0, 11], [x, 1.1, 2]);   // first half: tracking wide, eating up the field
    return Object.assign(anchors(hero), { stop: proj(new THREE.Vector3(X_STOP - 2.6, 3.6, 6.3)), buddy: anchors(bud).head });
  },
  twist(lt, T, s, dur) {   // 300 m down the road, barefoot and wheezing; the bus rolls past with the buddy waving
    reset(); const hx = X_STOP + 270, t2 = s[1];
    soles.forEach(s => (s.visible = false));
    hero.root.position.set(hx, 0.25, 5.2); hero.root.rotation.set(0, 0.5, 0);
    pose(hero, lt < t2 ? "hug" : "shrug", T * 0.5); hero.torso.rotation.x = lt < t2 ? 0.35 + 0.05 * Math.sin(T * 6) : 0;
    face(hero, lt < t2 ? "sad" : "neutral", T); look(hero, lt < t2 ? 0 : -0.7, 0);
    const bx = lerp(hx - 34, hx - 7.5, ease((lt - t2 + 0.8) / 2.2)); busAt(bx, T);
    bud.root.visible = true; budInBus(T, "happy", "wave");
    const k = ease(lt / dur);
    camAt([hx + lerp(2.8, 1.4, k), lerp(2.3, 2.6, k), lerp(9.5, 12, k)], [hx - lerp(0.4, 2.4, k), 1.25, 3.5]);
    return anchors(hero);
  },
  end(lt, T, s, dur) {   // sitting on the curb; a flip-flop finally lands on his head
    reset(); const hx = X_STOP + 270;
    soles.forEach(s => (s.visible = false)); busAt(hx + 80, T); bud.root.visible = false;
    pose(hero, "sit", T); hero.root.position.set(hx, 0.25 - 0.72, 4.4); hero.root.rotation.set(0, 0.2, 0);
    face(hero, lt < 1.0 ? "sad" : "neutral", T); look(hero, 0.3, 0.4);
    const q = clamp((lt - 0.4) / 0.5); loose[0].visible = true;
    const hp = wp(hero.head); loose[0].position.set(hx - 0.02, lerp(6, 2.05, q * q), 4.4); loose[0].rotation.set(q < 1 ? q * 9 : 0, 0.4, 0);
    const k = ease(lt / dur); camAt([hx + lerp(2.0, 1.6, k), lerp(2.3, 2.2, k), lerp(9.0, 8.4, k)], [hx, 1.75, 4.4]);
    return anchors(hero);
  },
};

window.EP = { scenes: SCENES, sceneFor: () => S, interior: () => false, beforeRender: sunAt };
window.ready = true;
