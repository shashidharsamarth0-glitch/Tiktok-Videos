// Episode: What if a grizzly charged you?  (needs core.js loaded first)  2026-12-22. First SURVIVAL-MODE episode.
// One mountain-meadow set: dirt trail along x, pines, rocks, wildflowers, snowy peaks far away, a big leafy tree with a low limb (the buddy
// sits on it with his sandwich). The hero stands on the trail at the origin facing -x; the bear charges along the trail from -x.
const S = new THREE.Scene(); S.fog = new THREE.Fog(0xd8ecf4, 40, 150);
S.add(new THREE.HemisphereLight(0xeaf6ff, 0x5d7a40, 1.2));
const sun = new THREE.DirectionalLight(0xfff4dc, 2.6); sun.position.set(10, 18, 14); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 60 }); sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.03; S.add(sun); S.add(sun.target);
mk(new THREE.PlaneGeometry(400, 400), mat(0x86ad4f, { roughness: 1 }), S, [0, -0.03, 0], [-Math.PI / 2, 0, 0]);
mk(new THREE.PlaneGeometry(400, 2.8), mat(0xc79a62, { roughness: 1 }), S, [0, 0, 0], [-Math.PI / 2, 0, 0]);
const greens = [0x2f6b3a, 0x3d7a3a, 0x4a8a40, 0x2a5e36].map(c => mat(c)), trunk = mat(0x6e4a30), rockM = mat(0x9c978e), rock2 = mat(0x84807a);
function pine(x, z, s) { const g = grp(S, [x, 0, z]), m = greens[(rnd() * 4) | 0], h = 1.6; g.scale.setScalar(s); mk(new THREE.CylinderGeometry(.18, .3, h, 6), trunk, g, [0, h / 2, 0]);
  for (let i = 0; i < 4; i++) mk(new THREE.ConeGeometry(1.7 - i * .33, 2.1, 7), m, g, [0, h + .6 + i * 1.15, 0], [0, i, 0]); return g; }
function rock(x, z, s) { mk(new THREE.IcosahedronGeometry(.6, 0), rnd() > .5 ? rockM : rock2, S, [x, .18 * s, z], [rnd() * 3, rnd() * 3, 0], [1.3 * s, .75 * s, s]); }
const flowerM = [0xffffff, 0xffd84a, 0xd46ad8, 0xff8a5a].map(c => mat(c, { emissive: c, emissiveIntensity: .15 }));
for (let i = 0; i < 160; i++) { const x = (rnd() - .5) * 60, z = (rnd() - .5) * 40; if (Math.abs(z) < 1.7) continue; mk(new THREE.IcosahedronGeometry(.07, 0), flowerM[i % 4], S, [x, .12, z], [0, 0, 0], [1, 1, 1], false); }
for (let i = 0; i < 120; i++) { const x = (rnd() - .5) * 60, z = (rnd() - .5) * 40; if (Math.abs(z) < 1.6) continue; mk(new THREE.ConeGeometry(.08, .35, 3), greens[i % 4], S, [x, .15, z], [0, rnd() * 3, (rnd() - .5) * .4], [1, 1, 1], false); }
// pine forest: a dense wall behind (−z), sparse in front, open trail toward −x for the charge
for (let i = 0; i < 70; i++) { const x = -40 + rnd() * 75, z = -(7 + rnd() * 30); pine(x, z, .9 + rnd() * .9); }
for (let i = 0; i < 16; i++) { const x = -40 + rnd() * 70, z = 9 + rnd() * 14; if (Math.abs(x + 1) < 6) continue; pine(x, z, .8 + rnd() * .7); }
for (const [x, z, s] of [[-6, -3.2, 1.3], [-12, 3.5, 1], [4.8, 2.6, .8], [-3, 4, .6], [7.5, -2.5, 1.1], [-16, -2.8, 1.5], [1.2, 3.1, .5]]) rock(x, z, s);
// far mountains with snow caps (no fog)
const farM = c => new THREE.MeshStandardMaterial({ color: c, flatShading: true, fog: false, roughness: 1 }), mA = farM(0x7d8fae), mB = farM(0x95a5c0), snow = farM(0xf4f8ff);
for (const [x, z, r, h, m] of [[-60, -120, 40, 46, mA], [10, -140, 50, 56, mB], [70, -115, 38, 40, mA], [-120, -60, 46, 44, mB], [-130, 40, 40, 36, mA], [120, -50, 44, 38, mB]]) {
  const g = grp(S, [x, -2, z]); mk(new THREE.ConeGeometry(r, h, 6, 1), m, g, [0, h / 2, 0], [0, rnd(), 0], [1, 1, 1], false); mk(new THREE.ConeGeometry(r * .3, h * .3, 6, 1), snow, g, [0, h * .85 + .2, 0], [0, rnd(), 0], [1, 1, 1], false); }
// the buddy's tree: leafy trunk at (3.4, -3.6) with a low limb reaching toward −x
const TREE = new THREE.Vector3(3.4, 0, -3.6), LIMB_Y = 3.05;
{ const g = grp(S, TREE.toArray()), bark = mat(0x7a5638); mk(new THREE.CylinderGeometry(.42, .62, 6.5, 8), bark, g, [0, 3.25, 0]);
  mk(new THREE.CylinderGeometry(.2, .3, 3.2, 7), bark, g, [-1.45, LIMB_Y - .18, .25], [0, 0, Math.PI / 2 - .12]);
  const lm = [0x5a9a3c, 0x4b8a36, 0x6aa844].map(c => mat(c));
  for (let i = 0; i < 11; i++) mk(new THREE.IcosahedronGeometry(1.3 + rnd() * .7, 0), lm[i % 3], g, [(rnd() - .5) * 3.6 + .3, 6.4 + rnd() * 2, (rnd() - .5) * 3 - .5]); }
// dust for the gallop + skid
const dust = []; const dm = new THREE.MeshStandardMaterial({ color: 0xd9b98a, transparent: true, opacity: .65, flatShading: true, depthWrite: false });
for (let i = 0; i < 28; i++) dust.push({ m: mk(new THREE.IcosahedronGeometry(.26, 0), dm, S, [0, 0, 0], [rnd() * 3, 0, 0], [1, 1, 1], false), ph: rnd(), x: rnd() - .5, z: rnd() - .5 });
const sweat = []; const sm = new THREE.MeshStandardMaterial({ color: 0x9fdcff, emissive: 0x4aa8e0, emissiveIntensity: .4, roughness: .2 }); for (let i = 0; i < 6; i++) sweat.push({ m: mk(new THREE.SphereGeometry(.045, 8, 6), sm, S, [0, 0, 0], [0, 0, 0], [1, 1.5, 1], false), ph: i / 6, s: i % 2 ? 1 : -1 });

// cast + props
const hero = makeChar(HERO_LOOK); S.add(hero.root); hero.root.rotation.order = "YXZ";
const pack = grp(hero.torso, [0, .38, -.4]); { const pm = mat(0x3f7d4e), pd = mat(0x2d5c39); mk(new THREE.BoxGeometry(.62, .72, .34), pm, pack); mk(new THREE.BoxGeometry(.64, .28, .38), pd, pack, [0, .3, 0]); mk(new THREE.BoxGeometry(.4, .25, .1), pd, pack, [0, -.15, -.2]);
  for (const s of [-1, 1]) mk(new THREE.BoxGeometry(.07, .62, .05), pd, hero.torso, [s * .2, .42, .33]); }
const spray = grp(hero.arms[1], [0, -.78, .05]); { mk(new THREE.CylinderGeometry(.085, .085, .42, 10), mat(0xff7a1a, { emissive: 0x6a2a00, emissiveIntensity: .3 }), spray, [0, -.12, 0]); mk(new THREE.CylinderGeometry(.06, .07, .1, 8), mat(0x1b1b1f), spray, [0, -.37, 0]); mk(new THREE.BoxGeometry(.05, .08, .05), mat(0xfff200), spray, [0, -.12, .09]); }
const bud = makeChar(BUDDY_LOOK); S.add(bud.root); bud.mug.visible = false;
function sandwich(parent) { const g = grp(parent); const bread = mat(0xe8b86a), crust = mat(0xb5793a);
  mk(new THREE.BoxGeometry(.42, .08, .32), bread, g, [0, -.09, 0]); mk(new THREE.BoxGeometry(.42, .08, .32), bread, g, [0, .09, 0]); mk(new THREE.BoxGeometry(.46, .04, .36), mat(0x5fc44a), g, [0, 0, 0]); mk(new THREE.BoxGeometry(.4, .04, .3), mat(0xe04a3a), g, [0, .035, 0]); mk(new THREE.BoxGeometry(.44, .03, .34), crust, g, [0, .14, 0]); return g; }
const sand = sandwich(bud.arms[1]); sand.position.set(0, -.8, .12); sand.rotation.set(1.2, 0, 0);
const bear = makeBear(S); bear.root.scale.setScalar(.88);
const sand2 = sandwich(bear.mouthPt); sand2.rotation.set(0, Math.PI / 2, 0); sand2.scale.setScalar(1.15); sand2.visible = false;

const ROT_HERO = -Math.PI / 2 + .55;   // facing −x, turned toward the camera side (+z)
function heroAt(T, o = {}) { hero.root.rotation.set(0, o.ry === undefined ? ROT_HERO : o.ry, 0); hero.root.position.set(o.x || 0, 0, o.z || 0); }
function budTree(T, o = {}) { // buddy sitting on the limb, legs dangling, sandwich in hand
  bud.root.position.set(TREE.x - 1.7, 0, TREE.z + .3); pose(bud, "sit", T, { y: LIMB_Y + .08 }); bud.root.rotation.set(0, o.ry === undefined ? .5 : o.ry, 0);
  bud.legs[0].rotation.set(-.35 + .2 * Math.sin(T * 3), 0, .05); bud.legs[1].rotation.set(-.35 - .2 * Math.sin(T * 3), 0, -.05);
  bud.arms[0].rotation.set(-.4, 0, .5); bud.arms[1].rotation.set(o.arm === undefined ? -1.15 : o.arm, 0, -.15); sand.visible = o.sand !== false;
  face(bud, o.face || "happy", T); look(bud, o.lx || 0, o.ly || 0); }
let shk = 0;
function lieDown(T, peek = 0) { heroAt(T, { ry: .3 }); poseProne(hero, T, { peek }); hero.root.position.set(-.9, 0, -1.5); hero.head.rotation.y = 1.35; }
function bearAt(x, z, ry, q, T, mood = "angry", lx = 0, ly = 0) { bear.root.position.set(x, 0, z); bear.root.rotation.set(0, ry, 0); bearPose(bear, T, q); bearFace(bear, mood, lx, ly); }
function world(T, o = {}) {
  const dk = o.dust || 0, src = bear.root.position;
  dust.forEach(d => { const p = (T * (o.skid ? 1.2 : 2.2) + d.ph) % 1; d.m.visible = dk > 0;
    if (o.skid) d.m.position.set(src.x + 1.2 + d.x * 2.4 - p * .6, .15 + p * 1.1, src.z + d.z * 2.4); else d.m.position.set(src.x - .6 - p * 3, .12 + p * .8, src.z + d.z * 1.6);
    d.m.scale.setScalar((o.skid ? 1.3 : 1.2) * (.3 + p) * (1 - p) * 3 * dk + .001); });
  const sk = o.sweat || 0, hp = wp(hero.head); sweat.forEach(s => { const p = (T * 2 + s.ph) % 1; s.m.visible = sk > 0; s.m.position.set(hp.x + .1 - p * .2, hp.y + .75 + p * .6 - p * p * 1.1, hp.z + s.s * (.45 + p * .5)); });
  bud.root.visible = o.bud !== false; sand2.visible = !!o.sand2; if (!o.sand2) sand.visible = sand.visible && true;
}
const cm = (p, l, T) => camAt([p[0], p[1] + shk * Math.sin(T * 60), p[2]], [l[0], l[1] + shk * Math.sin(T * 60), l[2]]);
const gallop = T => ({ gait: "gallop", ph: T * 13, headX: .12, jaw: .35 + .1 * Math.sin(T * 13) });
const talk = (C, T, on) => { if (!on) return; const o = Math.sin(T * 22) > 0; for (const k in C.mouth) C.mouth[k].visible = false; C.mouth[o ? "o" : "flat"].visible = true; C.mouth.o.scale.set(.8, .7, .45); };

const SCENES = {
  hook(lt, T, s, dur) {
    shk = .012;
    if (lt < s[1]) { // flash-forward: bear mid-charge, hero deadpan with the spray out
      const k = lt / s[1]; bearAt(lerp(-4.9, -4.5, k), -.3, Math.PI / 2 + .35, gallop(T), T, "angry", .3, 0);
      heroAt(T); pose(hero, "hold", T, {}); hero.arms[0].rotation.set(-.25, 0, -.15); face(hero, "neutral", T); look(hero, .4, 0); budTree(T, { face: "shock", lx: -1, arm: -.6 }); world(T, { dust: 1 });
      cm([lerp(1.3, 1.1, k), 1.9, lerp(8.4, 7.9, k)], [-2.0, 0.95, -.3], T); return anchors(hero); }
    const t2 = s[1] + 1.55, t3 = s[1] + 3.42;
    if (lt < t2) { const k = (lt - s[1]) / (t2 - s[1]);   // head-on, low: the grizzly charging the camera
      bearAt(lerp(-8, -6.6, k), 0, Math.PI / 2 - .05, gallop(T), T, "angry", -.2, 0); heroAt(T); pose(hero, "hold", T, {}); world(T, { dust: 1 });
      const h = wp(bear.head); cm([h.x + lerp(4.4, 3.9, k), .9, h.z + .9], [h.x, h.y - .1, h.z], T); return anchors(hero); }
    if (lt < t3) { const k = (lt - t2) / (t3 - t2);     // hero close-up: totally calm, glances at us
      bearAt(-6.4, .1, Math.PI / 2, gallop(T), T); heroAt(T); pose(hero, "hold", T, {}); hero.arms[0].rotation.set(-.2, 0, -.15); face(hero, k > .45 ? "smug" : "neutral", T); look(hero, k > .45 ? .7 : -.4, 0); world(T, { dust: 1, bud: false });
      const h = wp(hero.head); cm([h.x - 1.2, h.y + .55, h.z + lerp(3.4, 3.0, k)], [h.x - .25, h.y + .2, h.z], T); return anchors(hero); }
    const k = ease((lt - t3) / (dur - t3));    // "on purpose": high wide, him + bear + buddy in the tree
    bearAt(lerp(-6.2, -5.4, k), .2, Math.PI / 2 + .2, gallop(T), T); heroAt(T); pose(hero, "hold", T, {}); face(hero, "smug", T); look(hero, .3, 0); budTree(T, { face: "shock", lx: -1, arm: -.6 }); world(T, { dust: 1 });
    cm([lerp(1.2, .4, k), lerp(4.4, 4.0, k), lerp(14.5, 13.3, k)], [-2.6, 1.6, -.8], T); return anchors(hero);
  },
  run(lt, T, s, dur) {
    shk = 0;
    if (lt < s[1]) { const no = lt > 1.15, k = clamp(lt / 1.1);   // he turns to run... and stops
      bearAt(-14, 0, Math.PI / 2, gallop(T), T); heroAt(T, { ry: no ? ROT_HERO : lerp(ROT_HERO, Math.PI / 2 + .3, ease(k * 1.6)) }); hero.root.position.x = no ? 0 : .5 * ease(k);
      pose(hero, no ? "stand" : "sprint", T, { k: .55 }); face(hero, no ? "neutral" : "scared", T); look(hero, no ? .6 : -.4, 0); if (no) { hero.arms[1].rotation.set(-1.2, 0, .2); } budTree(T, { face: "neutral" }); world(T, { sweat: no ? 0 : 1 });
      cm([1.5, 2.6, lerp(8.4, 7.6, ease(lt / s[1]))], [-.2, 1.45, 0], T); return anchors(hero); }
    const t3 = s[1] + 2.17;
    if (lt < t3) { const k = (lt - s[1]) / (t3 - s[1]), x = lerp(-26, -16, k);    // side tracking: full gallop
      bearAt(x, 0, Math.PI / 2, gallop(T), T, "angry", .6, 0); heroAt(T); pose(hero, "stand", T, {}); world(T, { dust: 1 }); shk = .02;
      cm([x + 1.2, 1.5, 7.2], [x + .4, 1.2, 0], T); return anchors(hero); }
    const k = ease((lt - t3) / (dur - t3));     // what running looks like: he sprints, the bear gains (wide, from the front)
    const hx = 6 + (lt - t3) * 5, bx = lerp(hx - 7, hx - 2.8, k); bearAt(bx, .3, Math.PI / 2, gallop(T), T, "curious", .6, 0);
    heroAt(T, { ry: Math.PI / 2 - .6 }); hero.root.position.set(hx, 0, -.2); pose(hero, "sprint", T, {}); face(hero, "scared", T); look(hero, -.8, 0); world(T, { dust: 1, sweat: 1, bud: false }); shk = .015;
    cm([hx + 6.2, 2.4, 6.6], [hx - 1.8, 1.3, 0], T); return anchors(hero);
  },
  tree(lt, T, s, dur) {
    shk = 0; const k = ease(lt / dur), r = lerp(.5, 1.05, ease(lt / .9));   // the grizzly rears up at the trunk; buddy hugs the limb
    bearAt(TREE.x - 1.2, TREE.z + 2.55, Math.PI - .35, { gait: "stand", rear: r, headX: -.5, jaw: .25 + .15 * Math.sin(T * 9) }, T, "curious", 0, 1);
    bear.legs[0].rotation.x = bear.legs[1].rotation.x = -1.1 - .2 * Math.sin(T * 7);
    heroAt(T); pose(hero, "stand", T, {}); hero.root.visible = false;
    budTree(T, { face: "scared", ly: -1, lx: .5, arm: -.8 }); pose(bud, "hugstill", T, { y: LIMB_Y + .08 - .72 }); bud.legs[0].rotation.set(-1.5, 0, .15); bud.legs[1].rotation.set(-1.5, 0, -.15); pose(bud, "sit", T, { y: LIMB_Y + .08, shiver: 1 }); bud.arms[0].rotation.set(-1.25, 0, .75); bud.arms[1].rotation.set(-1.25, 0, -.75); bud.legs[0].rotation.x = bud.legs[1].rotation.x = -1.2;
    face(bud, "scared", T); look(bud, .3, -1); sand.position.set(0, -.8, .12);
    world(T, {}); hero.root.visible = false;
    cm([lerp(-2.0, -1.7, k), lerp(1.2, 1.4, k), lerp(8.0, 7.2, k)], [TREE.x - 1.4, lerp(2.9, 3.1, k), TREE.z + .3], T); return anchors(bud);
  },
  stand(lt, T, s, dur) {
    hero.root.visible = true; shk = 0; const a1 = 1.25, a2 = 2.45, b1 = s[1], b2 = 5.26;
    heroAt(T); budTree(T, { face: "shock", lx: -1, arm: -.6 });
    if (lt < a2) { // close: feet planted... palms down "easy, buddy"
      bearAt(-17, 0, Math.PI / 2, gallop(T), T); world(T, { bud: false });
      if (lt < a1) { pose(hero, "stand", T, {}); hero.arms[0].rotation.set(0, 0, -.25); hero.arms[1].rotation.set(0, 0, .25); face(hero, "angry", T); look(hero, 0, 0);
        const k = ease(lt / a1); cm([lerp(-2.6, -2.2, k), lerp(.7, .9, k), lerp(4.2, 3.6, k)], [-.2, 1.3, 0], T); return anchors(hero); }
      const k = (lt - a1) / (a2 - a1); pose(hero, "stand", T, {}); hero.arms[0].rotation.set(-1.1, 0, .2 + .15 * Math.sin(T * 5)); hero.arms[1].rotation.set(-1.1, 0, -.2 - .15 * Math.sin(T * 5)); face(hero, "neutral", T); talk(hero, T, true); look(hero, 0, 0);
      const h = wp(hero.head); cm([h.x - 2.4, h.y + .3, h.z + lerp(2.4, 2.1, k)], [h.x - .1, h.y + .05, h.z], T); return anchors(hero); }
    if (lt < b1) { const k = ease((lt - a2) / (b1 - a2));      // spray out, heroic low angle
      bearAt(-15, 0, Math.PI / 2, gallop(T), T); pose(hero, "hold", T, {}); hero.arms[0].rotation.set(-1.3, 0, -.25); face(hero, "angry", T); look(hero, .1, 0); world(T, { bud: false });
      cm([lerp(-1.4, -1.9, k), .55, lerp(4.8, 4.4, k)], [-.5, 1.6, 0], T); return anchors(hero); }
    if (lt < b2) { const k = (lt - b1) / (b2 - b1), x = lerp(-12, -5.6, k);    // over-the-shoulder: here it comes
      bearAt(x, 0, Math.PI / 2, gallop(T), T, "angry", 0, 0); pose(hero, "hold", T, {}); face(hero, "angry", T); world(T, { dust: 1 }); shk = .02;
      cm([2.4, 2.4, 1.8], [-6, 1.0, -.2], T); return anchors(hero); }
    const u = lt - b2, sk = ease(u / .55), x = lerp(-5.6, -3.35, sk);      // SKID: dust burst, it stops a few feet away
    bearAt(x, 0, Math.PI / 2, sk < .98 ? { gait: "skid", headX: -.15, jaw: .25 } : { gait: "stand", headX: -.05, jaw: .1 }, T, u < .9 ? "angry" : "curious", .4, 0);
    pose(hero, "hold", T, {}); face(hero, u < .5 ? "angry" : "neutral", T); look(hero, .1, 0); world(T, { dust: clamp(1.4 - u * .7), skid: true, sweat: u > .7 ? 1 : 0 }); shk = u < .5 ? .03 : 0;
    const k = ease(u / (dur - b2)); cm([lerp(.6, .9, k), lerp(2.3, 2.0, k), lerp(8.8, 7.6, k)], [-1.9, 1.25, 0], T); return anchors(hero);
  },
  dead(lt, T, s, dur) {
    shk = 0; hero.root.visible = true; budTree(T, { face: "scared", lx: -1, ly: -1, arm: -.6 }); const h1 = 1.35, h2 = s[0] + 2.93, h3 = 4.23, h4 = s[1];
    if (lt < h1) { const k = ease(lt / h1);     // contact: a boop on the chest
      bearAt(lerp(-3.2, -2.35, Math.sin(clamp(lt / .8) * Math.PI)), 0, Math.PI / 2, { gait: "stand", headX: .15, jaw: 0 }, T, "curious", .3, .3); heroAt(T); pose(hero, "hold", T, {}); hero.torso.rotation.x = -.15 * Math.sin(clamp(lt / .7) * Math.PI); face(hero, "shock", T); look(hero, 0, -.4); world(T, {});
      cm([lerp(-1.0, -1.3, k), 1.8, lerp(6.4, 5.8, k)], [-1.5, 1.35, 0], T); return anchors(hero); }
    lieDown(T); face(hero, "neutral", T); look(hero, 0, 0); world(T, { bud: false });
    if (lt < h2) { const k = ease((lt - h1) / (h2 - h1));        // he drops flat, pack on
      bearAt(-3.4, -.3, Math.PI / 2, { gait: "stand", headX: .3 }, T, "curious", .5, .8); world(T, {});
      cm([lerp(2.6, 2.2, k), lerp(3.4, 3.8, k), lerp(5.6, 5.0, k)], [-1.0, .3, -.4], T); return anchors(hero); }
    if (lt < h3) { const k = (lt - h2) / (h3 - h2);      // top-down: hands behind the neck
      bearAt(-3.4, -.3, Math.PI / 2, { gait: "stand", headX: .3 }, T, "curious", .5, .8); world(T, {}); const p = wp(hero.head);
      cm([p.x + 1.2, lerp(4.0, 3.5, k), p.z + 1.6], [p.x - .1, .2, p.z - .9], T); return anchors(hero); }
    if (lt < h4) { const k = (lt - h3) / (h4 - h3);      // snout on the backpack: sniff
      const p = wp(pack); bearAt(-2.55, -.4, Math.PI / 2 + .1, { gait: "stand", headX: .62 + .04 * Math.sin(T * 18), headY: -.1 }, T, "curious", 0, -1); world(T, {});
      cm([p.x + 2.2, 1.9, p.z + 4.2], [p.x - .8, .7, p.z], T); return anchors(hero); }
    const k = ease((lt - h4) / (dur - h4));    // "play dead": ground-level close-up of his face, eyes shut tight-ish
    bearAt(-2.55, -.4, Math.PI / 2 + .1, { gait: "stand", headX: .55 + .03 * Math.sin(T * 18), headY: -.1 }, T, "curious", 0, -1); world(T, {}); face(hero, "neutral", T); look(hero, 0, -1); hero.pupils.forEach(p => p.scale.set(1, .25, .6));
    const h = wp(hero.head); cm([h.x + lerp(3.4, 3.0, k), 1.6, h.z + lerp(2.2, 1.9, k)], [h.x - .2, .5, h.z - .3], T); return anchors(hero);
  },
  end(lt, T, s, dur) {
    shk = 0; lieDown(T); face(hero, "neutral", T); look(hero, 0, -1); hero.pupils.forEach(p => p.scale.set(1, .25, .6));
    const e1 = .96, e2 = 2.01, e3 = 3.0, c0 = s[1];
    if (lt < e1) { const k = ease(lt / e1);       // sniff the hair
      bearAt(-1.85, .9, Math.PI / 2 - .1, { gait: "stand", headX: .55 + .04 * Math.sin(T * 18), headY: .05 }, T, "curious", .2, -1); budTree(T, { face: "scared", lx: -1, ly: -1, arm: -.6 }); world(T, {});
      const h = wp(bear.head); cm([h.x + 1.6, h.y + .7, h.z + lerp(3.2, 2.9, k)], [h.x + .5, h.y - .45, h.z], T); return anchors(hero); }
    if (lt < e2) { const k = (lt - e1) / (e2 - e1);   // bored: lids drop, big yawn
      bearAt(-2.5, .4, Math.PI / 2 - .1, { gait: "stand", headX: -.25 * sstep(0, .4, k), jaw: .7 * Math.sin(clamp((k - .15) / .8) * Math.PI) }, T, k < .2 ? "calm" : "bored", 0, 0); budTree(T, {}); world(T, {});
      const h = wp(bear.head); cm([h.x + 2.6, h.y + .3, h.z + 1.4], [h.x, h.y, h.z], T); return anchors(hero); }
    if (lt < e3) { const k = (lt - e2) / (e3 - e2);   // ...and looks up at the sandwich. Buddy: oh no
      bearAt(TREE.x - 2.4, TREE.z + 2.0, Math.PI * .85, { gait: "stand", rear: .35, headX: -.55 }, T, "curious", 0, 1); budTree(T, { face: "shock", ly: -1, lx: .4, arm: -1.15 - .3 * k }); world(T, {});
      const h = wp(bud.head); cm([h.x + 2.4, h.y - .2, h.z + lerp(5.4, 4.8, k)], [h.x - .3, h.y - .9, h.z], T); return anchors(bud); }
    // CTA: the bear strolls off happy with the sandwich, buddy empty-handed, hero still flat (peeking)
    const u = lt - e3, wx = lerp(TREE.x - 2.4, TREE.x - 2.4 - 6, clamp(u / 6)), on = lt > c0 - .1;
    bearAt(wx, TREE.z + 2.3, -Math.PI / 2 + .35, { gait: "walk", ph: T * 6, headX: -.1, jaw: .12 }, T, "happy", 0, 0); sand2.visible = true;
    budTree(T, { face: "sad", lx: -.8, sand: false, arm: -.5 }); world(T, { sand2: true });
    const v = lt - c0;
    if (v < 1.9) { const k = ease((lt - e3) / (c0 + 1.9 - e3));   // wide, high
      cm([lerp(2.6, 3.2, k), lerp(6.6, 7.4, k), lerp(15.5, 17.5, k)], [-1.4, lerp(2.4, 2.9, k), -1.0], T); return anchors(hero); }
    if (v < 3.5) { const k = (v - 1.9) / 1.6; const h = wp(bud.head); cm([h.x - .3, h.y + 1.2, h.z + lerp(7.2, 6.6, k)], [h.x, h.y + 1.6, h.z], T); return anchors(bud); }   // buddy, empty hands
    if (v < 5.1) { const k = (v - 3.5) / 1.6; lieDown(T, .6); face(hero, "smug", T); look(hero, .5, 0); hero.arms[1].rotation.set(-.6, .2, 2.2 + .3 * Math.sin(T * 9));
      const h = wp(hero.head); cm([h.x + lerp(3.0, 2.7, k), h.y + 1.3, h.z + lerp(3.8, 3.4, k)], [h.x - .2, h.y + .45, h.z - .4], T); return anchors(hero); }   // hero peeks, tiny wave
    const k = ease((v - 5.1) / 2.2); lieDown(T, .6); face(hero, "smug", T); look(hero, .5, 0);
    cm([lerp(1.2, .4, k), lerp(7.6, 8.4, k), lerp(17, 19, k)], [-2.0, lerp(2.9, 3.4, k), -1.0], T); return anchors(hero);
  },
};
window.EP = { scenes: SCENES, sceneFor: id => S, interior: id => false };
window.ready = true;
