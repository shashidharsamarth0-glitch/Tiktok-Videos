// Episode: What if you fell through a frozen lake?  (needs core.js loaded first)  Viewer request @ava.
// One set: a frozen lake (ice sheet with a real hole, dark water inside), snowy shore with pines on the -x side where the
// buddy waits with cocoa and — the twist — a coiled rope. Sky is drawn in 2D behind (ep3d_lake.py).
const S = new THREE.Scene();
S.fog = new THREE.Fog(0xe6f0fb, 30, 130);
S.add(new THREE.HemisphereLight(0xd8e8ff, 0x7d8db0, 1.3));
const sun = new THREE.DirectionalLight(0xfff1dc, 2.2); sun.position.set(8, 14, 10); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 60 });
sun.shadow.bias = -0.0008; S.add(sun); S.add(sun.target);
const HOLE_R = 0.95;
let patch, cracks = [], splash = [];
{
  // ice sheet with a hole at the origin
  const sh = new THREE.Shape(); sh.moveTo(-60, -60); sh.lineTo(60, -60); sh.lineTo(60, 60); sh.lineTo(-60, 60); sh.lineTo(-60, -60);
  const hp = new THREE.Path(); for (let i = 0; i <= 28; i++) { const a = i / 28 * Math.PI * 2, r = HOLE_R * (1 + 0.12 * Math.sin(a * 5) + 0.06 * Math.sin(a * 11)); i ? hp.lineTo(r * Math.cos(a), r * Math.sin(a)) : hp.moveTo(r, 0); }
  sh.holes.push(hp);
  const iceM = new THREE.MeshStandardMaterial({ color: 0xcfe6f5, roughness: 0.25, metalness: 0.05 });
  const ice = new THREE.Mesh(new THREE.ShapeGeometry(sh), iceM); ice.rotation.x = -Math.PI / 2; ice.receiveShadow = true; S.add(ice);
  // ice edge thickness (two inches, exaggerated a bit) + dark water
  const edge = new THREE.Mesh(new THREE.CylinderGeometry(HOLE_R * 1.05, HOLE_R * 1.05, 0.12, 28, 1, true), new THREE.MeshStandardMaterial({ color: 0x9cc8e4, side: THREE.DoubleSide, roughness: 0.2 }));
  edge.position.y = -0.06; S.add(edge);
  mk(new THREE.CircleGeometry(HOLE_R * 1.2, 28), new THREE.MeshStandardMaterial({ color: 0x0d2f4a, roughness: 0.1, metalness: 0.2 }), S, [0, -0.1, 0], [-Math.PI / 2, 0, 0], [1, 1, 1], false);
  // un-broken patch that covers the hole until he falls in
  patch = mk(new THREE.CircleGeometry(HOLE_R * 1.3, 28), iceM, S, [0, 0.004, 0], [-Math.PI / 2, 0, 0], [1, 1, 1], false);
  // cracks spreading from the hole
  const cm = new THREE.MeshBasicMaterial({ color: 0x5f8aa8 });
  for (let i = 0; i < 9; i++) { const a = i * 0.7 + rnd() * 0.4, L = 0.8 + rnd() * 1.4;
    const c = mk(new THREE.PlaneGeometry(0.03, L), cm, S, [Math.cos(a) * L / 2, 0.008, Math.sin(a) * L / 2], [-Math.PI / 2, 0, -a + Math.PI / 2], [1, 1, 1], false);
    c.userData = { a, L }; cracks.push(c); }
  // snow patches on the ice
  for (let i = 0; i < 26; i++) mk(new THREE.CircleGeometry(0.6 + rnd() * 1.6, 9), mat(0xf4f7ff), S, [(rnd() - 0.5) * 40, 0.006, -4 - rnd() * 30], [-Math.PI / 2, 0, rnd() * 3], [1, 0.5 + rnd() * 0.5, 1], false);
  // shore on -x: snowy bank, pines, a little dock
  const snow = mat(0xf2f5ff, { roughness: 0.95 });
  mk(new THREE.BoxGeometry(30, 0.6, 80), snow, S, [-22.5, 0.1, -10], [0, 0, 0.02]);
  for (let i = 0; i < 22; i++) mk(new THREE.IcosahedronGeometry(0.8 + rnd() * 0.8, 0), snow, S, [-7.6 - rnd() * 1.4, 0.1, -20 + i * 2], [rnd(), rnd(), rnd()], [1.4, 0.5, 1.2], false);
  const pineM = mat(0x2f6a5a), trunkM = mat(0x4a3830);
  const pine = (x, z, s) => { const p = grp(S, [x, 0.3, z]); mk(new THREE.CylinderGeometry(0.14 * s, 0.18 * s, 0.6 * s, 6), trunkM, p, [0, 0.3 * s, 0]);
    for (let k = 0; k < 3; k++) { const w = (1.2 - k * 0.3) * s, y = (0.6 + k * 0.85) * s;
      mk(new THREE.ConeGeometry(w, 1.4 * s, 7), pineM, p, [0, y + 0.7 * s, 0]); mk(new THREE.ConeGeometry(w * 0.55, 0.6 * s, 7), snow, p, [0, y + 1.12 * s, 0]); } };
  for (let i = 0; i < 16; i++) pine(-10 - rnd() * 8, -24 + i * 3 + rnd(), 1.0 + rnd() * 0.8);
  // far shore: hills + pines
  for (let i = 0; i < 40; i++) pine(-30 + i * 2.2 + rnd(), -36 - rnd() * 6, 1.4 + rnd() * 1.2);
  for (let i = 0; i < 6; i++) mk(new THREE.ConeGeometry(14 + rnd() * 8, 8 + rnd() * 6, 6), mat(0xdfe7f7), S, [-40 + i * 18, 2, -55 - rnd() * 10], [0, rnd() * 3, 0], [1, 1, 1], false);
  // "THIN ICE" sign on the shore (painted wood)
  const sg = grp(S, [-8.8, 0.3, -1.4]); mk(new THREE.BoxGeometry(0.08, 1.4, 0.08), mat(0x6b4a32), sg, [0, 0.7, 0]);
  mk(new THREE.BoxGeometry(0.9, 0.45, 0.05), mat(0xf2c230), sg, [0, 1.3, 0.05], [0, 0.4, 0]);
  // splash droplets
  const wm = new THREE.MeshStandardMaterial({ color: 0xe8f6ff, transparent: true, opacity: 0.9, roughness: 0.1 });
  for (let i = 0; i < 26; i++) { const a = rnd() * 6.28; splash.push({ m: mk(new THREE.IcosahedronGeometry(0.06 + rnd() * 0.06, 0), wm, S, [0, 0, 0], [0, 0, 0], [1, 1, 1], false), vx: Math.cos(a) * (1 + rnd() * 1.5), vz: Math.sin(a) * (1 + rnd() * 1.5), vy: 3 + rnd() * 3 }); }
}
const hero = makeChar(HERO_LOOK), bud = makeChar(Object.assign({}, BUDDY_LOOK));
S.add(hero.root); S.add(bud.root); makePuffs(S);
// the twist prop: a coiled rope in the buddy's free hand
const rope = grp(bud.arms[0], [0, -0.72, 0.1]);
for (let i = 0; i < 3; i++) mk(new THREE.TorusGeometry(0.3 - i * 0.02, 0.045, 6, 18), mat(0xc9a066), rope, [i * 0.03, 0, 0], [0, Math.PI / 2, 0]);
rope.visible = false;

function reset() {
  patch.visible = false; cracks.forEach(c => (c.visible = false)); splash.forEach(s => (s.m.visible = false));
  hero.root.rotation.set(0, 0, 0); frost(hero, 0); hero.icicles.forEach(i => (i.visible = false)); puffM.forEach(m => (m.opacity = 0));
  rope.visible = false; bud.mug.visible = true;
}
function budShore(T, f = "neutral", p = "mug") { bud.root.position.set(-7.4, 0.4, 0.6); bud.root.rotation.set(0, 1.1, 0); pose(bud, p, T, { y: 0.4 }); bud.mug.visible = p === "mug"; face(bud, f, T); look(bud, 0.6, 0); }
function crackK(k) { cracks.forEach((c, i) => { const kk = clamp(k * 1.4 - i * 0.05); c.visible = kk > 0; const L = c.userData.L * kk, a = c.userData.a;
  c.scale.set(1, Math.max(kk, 0.001), 1); c.position.set(Math.cos(a) * (HOLE_R * 0.3 + L / 2), 0.008, Math.sin(a) * (HOLE_R * 0.3 + L / 2)); }); }
// hero in the water: chest at the ice, arms resting on the edge in direction `ry`
function inWater(T, ry, f, kick, lift = 0) {
  const fx = Math.sin(ry), fz = Math.cos(ry), r = HOLE_R * 0.45;
  hero.root.position.set(-fx * r, 0, -fz * r); hero.root.rotation.set(0, ry, 0);
  pose(hero, "stand", T, { y: -1.38 + lift + 0.03 * Math.sin(T * 3) });
  hero.arms[0].rotation.set(-1.35, 0, 0.25); hero.arms[1].rotation.set(-1.35, 0, -0.25);
  hero.torso.rotation.x = 0.15 + 0.35 * lift; hero.head.rotation.x = -0.15 - 0.3 * lift;
  hero.legs[0].rotation.x = kick * Math.sin(T * 9); hero.legs[1].rotation.x = -kick * Math.sin(T * 9);
  face(hero, f, T); frost(hero, 0.25); return wp(hero.head);
}

const SCENES = {
  hook(lt, T, s, dur) {   // cold open: already in the hole, deadpan
    reset(); budShore(T, "smug");
    const h = inWater(T, 0.25, lt < s[1] ? "neutral" : "smug", 0.4); look(hero, 0, 0);
    breath(hero, T, 0.6, 1.8);
    const k = ease(lt / dur);
    if (lt < s[1] + 0.1) camAt([lerp(1.4, 1.1, k), 1.5, lerp(4.6, 4.0, k)], [0.1, 0.55, 0]);
    else camAt([lerp(-1.2, -1.5, k), 2.4, lerp(6.6, 6.0, k)], [-0.6, 0.7, 0]);
    return anchors(hero);
  },
  ice(lt, T, s, dur) {   // walks out onto the ice from the shore, then the crack
    reset(); budShore(T, lt < 2 ? "neutral" : "shock"); patch.visible = true;
    const tStop = 2.9, x = lerp(-5.2, 0, ease(lt / tStop) * 0.6 + clamp(lt / tStop) * 0.4);
    hero.root.position.set(x, 0, 0.1); hero.root.rotation.set(0, lt < tStop ? Math.PI / 2 - 0.35 : 0.2, 0);
    pose(hero, lt < tStop ? "walk" : "stand", T); face(hero, lt < tStop ? "happy" : "shock", T); look(hero, lt < tStop ? 0.5 : 0, lt < tStop ? 0 : -0.8);
    if (lt > tStop) hero.head.rotation.x = 0.35;
    crackK(clamp((lt - 3.1) / 0.8)); breath(hero, T, 0.6, 1.8);
    if (lt < 2.2) camAt([x + 2.4, 2.2, 5.6], [x + 0.5, 1.0, 0]);
    else { const k = ease((lt - 2.2) / 1.0); camAt([lerp(2.4, 1.2, k), lerp(2.2, 3.6, k), lerp(5.6, 3.6, k)], [0, lerp(1.0, 0.4, k), 0]); }
    return anchors(hero);
  },
  shock(lt, T, s, dur) {   // plunge + cold-shock gasp, then calmer breathing
    reset(); budShore(T, "shock");
    const drop = ease(lt / 0.3);
    const tCalm = 2.6;
    inWater(T, 0.3, lt < tCalm ? "shock" : "neutral", lt < tCalm ? 0.9 : 0.3, 1.38 * (1 - drop));
    if (lt < 0.3) { hero.arms[0].rotation.set(0, 0, -2.6); hero.arms[1].rotation.set(0, 0, 2.6); }
    look(hero, 0, 0.3);
    crackK(1); cracks.forEach(c => (c.visible = lt < 0.15));
    splash.forEach(p => { const tt = lt; p.m.visible = tt < 1.0; p.m.position.set(p.vx * tt, Math.max(-0.2, p.vy * tt - 4.9 * tt * tt), p.vz * tt); });
    breath(hero, T, 0.9, lt < tCalm ? 0.6 : 2.0);
    const k = ease(lt / dur);
    if (lt < 1.6) camAt([1.6, 1.6 + 0.08 * Math.sin(T * 30) * clamp(1 - lt), 4.4], [0, 0.4, 0]);
    else camAt([lerp(0.9, 0.6, k), 1.25, lerp(2.9, 2.5, k)], [0.1, 0.62, 0]);
    return anchors(hero);
  },
  turn(lt, T, s, dur) {   // turns toward the shore (the way he came), arms on the ice, kicks
    reset(); budShore(T, "neutral");
    const ry = lerp(0.3, -Math.PI / 2, ease(lt / 1.2));
    const lift = 0.45 * ease((lt - 2.6) / 2.5);
    inWater(T, ry, lt < 2.6 ? "neutral" : "scared", lt < 2.6 ? 0.3 : 1.0, lift); look(hero, 0.3, 0);
    breath(hero, T, 0.6, 1.6);
    const k = ease(lt / dur);
    if (lt < 2.6) camAt([lerp(-1.6, -2.0, k), 1.8, lerp(4.2, 3.8, k)], [-0.6, 0.6, 0]);
    else camAt([lerp(-2.6, -2.9, k), 1.2, lerp(2.4, 2.1, k)], [-0.5, 0.6, 0]);
    return anchors(hero);
  },
  roll(lt, T, s, dur) {   // lies flat and rolls away from the hole
    reset(); budShore(T, "happy");
    const z = 1.9 * ease((lt - 0.8) / 2.4);
    hero.root.position.set(-1.05, 0.28, z); hero.root.rotation.set(-z / 0.28, 0, Math.PI / 2);
    pose(hero, "stand", T, { y: 0.28 }); hero.arms[0].rotation.set(0, 0, 0.05); hero.arms[1].rotation.set(0, 0, -0.05);
    face(hero, lt < 0.8 ? "neutral" : "smug", T); look(hero, 0, 0); frost(hero, 0.3);
    const k = ease(lt / dur);
    camAt([lerp(-1.6, -1.8, k), lerp(3.4, 3.6, k), lerp(7.4, 7.8, k) + z * 0.6], [-2.1, 0.3, z * 0.8]);
    return anchors(hero);
  },
  end(lt, T, s, dur) {   // twist: the buddy had a rope the whole time
    reset(); bud.root.position.set(-7.4, 0.4, 0.6); bud.root.rotation.set(0, 1.1, 0);
    pose(bud, "mug", T, { y: 0.4 }); bud.mug.visible = true; rope.visible = true; bud.arms[0].rotation.set(0, 0, -lerp(0.2, 2.3, ease((lt - 0.2) / 0.4)) - 0.1 * Math.sin(T * 6));
    face(bud, "smug", T); look(bud, 0.6, 0);
    hero.root.position.set(-6.1, 0, 1.9); hero.root.rotation.set(0, 0.35, 0);
    pose(hero, "sit", T, { y: 0.4 }); face(hero, lt < 1.2 ? "shock" : "neutral", T); look(hero, 0, 0); frost(hero, 0.45);
    breath(hero, T, 0.6, 1.8);
    const k = ease(lt / dur);
    if (lt < s[1]) camAt([lerp(-5.4, -5.6, k), 2.3, lerp(7.2, 6.6, k)], [-6.8, 1.1, 1.2]);
    else camAt([lerp(-5.5, -5.7, k), 2.5, lerp(7.8, 7.4, k)], [-6.8, 1.35, 1.2]);
    return Object.assign(anchors(hero), { bud: anchors(bud).head, rope: proj(wp(rope)) });
  },
};

window.EP = { scenes: SCENES, sceneFor: id => S, interior: id => false };
window.ready = true;
