// Episode: What if a T. rex chased you?  (needs core.js loaded first)  2026-12-17.
// One Cretaceous valley (dirt trail, ferns, cycads, conifers, volcanoes) that SCROLLS along z under the runners ("treadmill"),
// so the cast stays near the origin. Tall trees only on the left / far right: the side camera lives at x ≈ +10..16.
const S = new THREE.Scene(); S.fog = new THREE.Fog(0xf3e6c4, 45, 150);
S.add(new THREE.HemisphereLight(0xfff3d8, 0x5a7a48, 1.15));
const sun = new THREE.DirectionalLight(0xfff0d0, 2.7); sun.position.set(14, 18, 12); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 60 }); sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.03; S.add(sun); S.add(sun.target);
mk(new THREE.PlaneGeometry(400, 400), mat(0x7fae4e, { roughness: 1 }), S, [0, -0.03, 0], [-Math.PI / 2, 0, 0]);
mk(new THREE.PlaneGeometry(7.5, 400), mat(0xd3a56b, { roughness: 1 }), S, [0, 0, 0], [-Math.PI / 2, 0, 0]);
const LEN = 120, items = [];   // scrolling props: wrap z in [-80, 40]
const put = (g, x, z, s = 1) => { g.position.x = x; g.scale.setScalar(s); g.rotation.y = rnd() * 6.28; items.push({ g, z }); };
const greens = [0x4f8f3a, 0x6aa544, 0x3d7a3a, 0x86b84c].map(c => mat(c, { side: THREE.DoubleSide })), trunk = mat(0x7a5236), rockM = mat(0xa39a8c), clod = mat(0xb98a54);
function fern() { const g = grp(S), m = greens[(rnd() * 4) | 0]; for (let i = 0; i < 8; i++) { const b = grp(g); b.rotation.y = i / 8 * 6.28; mk(new THREE.ConeGeometry(.17, 1.2, 3), m, b, [0, .42, .42], [1.0, 0, 0], [1, 1, .25]); } return g; }
function cycad() { const g = grp(S), m = greens[(rnd() * 4) | 0], h = 1.6 + rnd() * 2.2; mk(new THREE.CylinderGeometry(.22, .34, h, 7), trunk, g, [0, h / 2, 0]); for (let i = 0; i < 9; i++) { const b = grp(g, [0, h, 0]); b.rotation.y = i / 9 * 6.28; mk(new THREE.ConeGeometry(.26, 2.3, 3), m, b, [0, .15, 1.0], [1.75, 0, 0], [1, 1, .2]); } return g; }
function conifer() { const g = grp(S), m = greens[(rnd() * 3) | 0], h = 6 + rnd() * 5; mk(new THREE.CylinderGeometry(.22, .42, h, 7), trunk, g, [0, h / 2, 0]); for (let i = 0; i < 4; i++) mk(new THREE.ConeGeometry(2.3 - i * .45, 2.4, 7), m, g, [0, h * .5 + i * 1.45, 0], [0, i, 0]); return g; }
function rock() { const g = grp(S); mk(new THREE.IcosahedronGeometry(.6, 0), rockM, g, [0, .25, 0], [rnd() * 3, rnd() * 3, 0], [1.3, .8, 1]); return g; }
for (let i = 0; i < 90; i++) { const L = i % 2, x = L ? -(4.3 + rnd() * 7) : 4.3 + rnd() * 3; put(fern(), x, rnd() * LEN, .55 + rnd() * .5); }
for (let i = 0; i < 22; i++) put(cycad(), -(7 + rnd() * 12), rnd() * LEN, .9 + rnd() * .5);
for (let i = 0; i < 14; i++) put(cycad(), 20 + rnd() * 12, rnd() * LEN, 1.1);
for (let i = 0; i < 46; i++) put(conifer(), i % 3 ? -(13 + rnd() * 26) : 22 + rnd() * 22, rnd() * LEN, .9 + rnd() * .6);
for (let i = 0; i < 18; i++) put(rock(), (i % 2 ? -1 : 1) * (4.2 + rnd() * 2.5), rnd() * LEN, .4 + rnd() * .8);
for (let i = 0; i < 70; i++) { const g = grp(S); mk(new THREE.IcosahedronGeometry(.1 + rnd() * .08, 0), clod, g, [0, .03, 0], [0, 0, 0], [1.3, .5, 1]); put(g, (rnd() - .5) * 6.8, rnd() * LEN, 1); }
// far landmarks (do not scroll)
const farM = c => new THREE.MeshStandardMaterial({ color: c, flatShading: true, fog: false, roughness: 1 }), vA = farM(0x9a8fae), vB = farM(0xb7aec0), lava = new THREE.MeshBasicMaterial({ color: 0xff7a3a, fog: false });
function volcano(x, z, r, h, m) { const g = grp(S, [x, -2, z]); mk(new THREE.CylinderGeometry(r * .18, r, h, 11, 3), m, g, [0, h / 2, 0], [0, 0, 0], [1, 1, 1], false); mk(new THREE.CylinderGeometry(r * .17, r * .17, .3, 11), lava, g, [0, h, 0], [0, 0, 0], [1, 1, 1], false); return g; }
volcano(-26, -150, 42, 44, vA); volcano(38, -170, 48, 34, vB); volcano(-150, 10, 46, 38, vA); volcano(-165, -70, 52, 30, vB); volcano(-160, 75, 50, 26, vB);
const smoke = []; for (const [x, y, z] of [[-26, 43, -150], [-150, 37, 10]]) for (let i = 0; i < 7; i++) smoke.push({ m: mk(new THREE.IcosahedronGeometry(3.4, 1), new THREE.MeshStandardMaterial({ color: 0xe9dfe4, flatShading: true, fog: false, transparent: true, opacity: .85 }), S, [x, y, z], [i, i, 0], [1, 1, 1], false), x, y, z, i });
const pts = []; for (let i = 0; i < 4; i++) { const g = grp(S), m = mat(0x8a5a78, { side: THREE.DoubleSide }); mk(new THREE.ConeGeometry(.28, 1.8, 5), m, g, [0, 0, 0], [Math.PI / 2, 0, 0]); mk(new THREE.ConeGeometry(.16, 1, 4), m, g, [0, .2, 1.1], [1.9, 0, 0]); g.w = [-1, 1].map(s => { const w = grp(g); mk(new THREE.ConeGeometry(.75, 3, 3), m, w, [s * 1.5, 0, 0], [0, 0, -s * Math.PI / 2], [1, 1, .1]); return w; }); pts.push(g); }
// dust kicked up by the feet + sniff puffs + sweat
const dust = []; const dm = new THREE.MeshStandardMaterial({ color: 0xe2c08c, transparent: true, opacity: .6, flatShading: true, depthWrite: false });
for (let i = 0; i < 26; i++) dust.push({ m: mk(new THREE.IcosahedronGeometry(.26, 0), dm, S, [0, 0, 0], [rnd() * 3, 0, 0], [1, 1, 1], false), ph: rnd(), x: rnd() - .5, r: i < 16 });
const sweat = []; const sm = new THREE.MeshStandardMaterial({ color: 0x9fdcff, emissive: 0x4aa8e0, emissiveIntensity: .4, roughness: .2 }); for (let i = 0; i < 8; i++) sweat.push({ m: mk(new THREE.SphereGeometry(.045, 8, 6), sm, S, [0, 0, 0], [0, 0, 0], [1, 1.5, 1], false), ph: i / 8, s: i % 2 ? 1 : -1 });
makePuffs(S);

const hero = makeChar(HERO_LOOK); S.add(hero.root); hero.legs[0].children[2].visible = false;   // he has already lost one flip-flop
const rex = makeRex(S);
const bud = makeChar(BUDDY_LOOK); S.add(bud.root); bud.mug.visible = true;
const flop = grp(rex.claw[0]); mk(new THREE.BoxGeometry(.24, .05, .46), mat(0x3e8ee8, { emissive: 0x1a4a90, emissiveIntensity: .35 }), flop); for (const s of [-1, 1]) mk(new THREE.BoxGeometry(.03, .06, .22), mat(0xf6f6f2), flop, [s * .05, .05, .08], [0, s * .5, 0]);
flop.rotation.set(1.2, 0, 0); flop.position.set(0, -.08, 0);

let shk = 0;
function world(T, D, o = {}) { // D = distance scrolled; runners move toward +z so props slide toward -z
  items.forEach(i => { i.g.position.z = ((i.z - D) % LEN + LEN) % LEN - 80; });
  smoke.forEach(s => { const p = (T * .09 + s.i / 7) % 1; s.m.position.set(s.x + p * 16, s.y + p * 20, s.z); s.m.scale.setScalar(.6 + p * 2.2); s.m.material.opacity = .85 * (1 - p); });
  pts.forEach((g, i) => { const a = T * .12 + i * 1.7; g.position.set(-32 + 22 * Math.cos(a) + i * 6, 21 + i * 3 + Math.sin(T + i), -48 + 26 * Math.sin(a) + i * 9); g.rotation.y = -a; g.w.forEach((w, k) => w.rotation.z = (k ? 1 : -1) * .5 * Math.sin(T * 5 + i)); });
  const dk = o.dust === undefined ? 1 : o.dust; dust.forEach(d => { const p = (T * 1.9 + d.ph) % 1, src = d.r ? rex.root.position : hero.root.position; d.m.visible = dk > 0; d.m.position.set(src.x + d.x * (d.r ? 2.2 : .7), .12 + p * (d.r ? .9 : .4), src.z - .3 - p * 3.4); d.m.scale.setScalar((d.r ? 1.3 : .55) * (.3 + p) * (1 - p) * 3 * dk + .001); });
  const sk = o.sweat || 0, hp = wp(hero.head); sweat.forEach(s => { const p = (T * 2 + s.ph) % 1; s.m.visible = sk > 0; s.m.position.set(hp.x + s.s * (.45 + p * .5), hp.y + .75 + p * .6 - p * p * 1.1, hp.z - .1 - p * .6); });
  if (!o.bud) { hero.legs[0].children[2].visible = false; flop.visible = true; } bud.root.visible = !!o.bud; breath(hero, 0, 0); hero.root.rotation.set(0, 0, 0); 
}
const cadence = 3.4;   // rex step phase speed (slow, unhurried)
function run(T, o = {}) { // hero sprinting at z=hz, rex strolling behind at rz
  hero.root.position.set(o.hx || 0, 0, o.hz === undefined ? 4 : o.hz); pose(hero, "sprint", T, {}); hero.root.rotation.y = o.ry || 0;
  rex.root.position.set(o.rx || 0, 0, o.rz === undefined ? -3.2 : o.rz); rex.root.rotation.y = o.rr || 0; rex.root.scale.setScalar(1);
  const ph = T * cadence; rexPose(rex, T, Object.assign({ ph, amp: 1.35, pitch: .06, jaw: .1 }, o.rex || {})); rexXray(rex, 0); rexFace(rex, o.mood || "calm", 0, 0);
  shk = Math.pow(Math.abs(Math.sin(ph)), 14) * .05;   // footfall thump
}
const cm = (p, l, T) => camAt([p[0], p[1] + shk * Math.sin(T * 60), p[2]], [l[0], l[1] + shk * Math.sin(T * 60), l[2]]);

const SCENES = {
  hook(lt, T, s, dur) {
    const D = T * 9, c = s[1] + 2.6;
    if (lt < c) { const k = ease(lt / c), op = lt < s[1] ? .5 + .1 * Math.sin(T * 18) : .28 + .12 * Math.sin(T * 5);
      run(T, { hz: 4.3, hx: .75, rz: lerp(-2.4, -1.7, k), rx: -.5, mood: "hungry", rex: { pitch: .4, neck: .12, jaw: op, drop: .35 } }); rexFace(rex, "hungry", .2, -.7);
      face(hero, lt < s[1] ? "neutral" : lt < s[1] + 1.5 ? "scared" : "neutral", T); look(hero, 0, 0); if (lt < s[1]) { hero.arms[1].rotation.set(0, 0, 2.5 + .35 * Math.sin(T * 10)); }
      world(T, D, { sweat: lt > s[1] ? 1 : 0 }); cm([lerp(1.5, 1.1, k), lerp(2.9, 2.8, k), lerp(16.0, 14.8, k)], [.1, lerp(2.3, 2.3, k), 2], T); return anchors(hero); }
    const k = ease((lt - c) / (dur - c));   // side: he sprints, it strolls
    run(T, { hz: 5.2, rz: -1.2, ry: .95, mood: "calm", rex: { pitch: 0, jaw: .05, turn: .25 } }); rexFace(rex, "calm", .6, .1); face(hero, "scared", T); look(hero, -.3, 0); world(T, D, { sweat: 1 });
    cm([lerp(18.5, 17.2, k), 3.5, lerp(11.5, 10, k)], [0, 2.1, lerp(2.5, 2.7, k)], T); return anchors(hero);
  },
  bones(lt, T, s, dur) {
    const D = T * 9, t2 = s[1];
    if (lt < t2 - .1) { const k = ease(lt / t2);     // low tracking shot on the stomping feet, tilting up
      run(T, { hz: 6.5, rz: -1, mood: "calm", rex: { pitch: 0, jaw: .05, turn: .3 } }); rexFace(rex, "calm", .7, 0); face(hero, "scared", T); world(T, D, { sweat: 1 });
      cm([lerp(9.2, 11.8, k), lerp(1.5, 2.7, k), lerp(9.6, 12.8, k)], [0, lerp(2.2, 2.7, k), lerp(.2, 1.2, k)], T); return anchors(hero); }
    const u = lt - t2, x = sstep(0, .5, u + .1), sn = ease((u - 1.95) / .25);
    run(T, { hz: 9, rz: 0, rex: { pitch: 0, amp: 1.35, jaw: sn > 0 ? .4 : .05, turn: sn > 0 ? .5 : 0 } }); rexXray(rex, x, sn); rexFace(rex, sn > 0 ? "curious" : "calm", .7, sn > 0 ? -.9 : 0); face(hero, "scared", T); world(T, D, {});
    const k = ease(u / (dur - t2)); cm([lerp(10.2, 8.8, k), lerp(2.4, 2.2, k), lerp(2.8, 2.2, k)], [0, 1.75, .1], T); return anchors(hero);
  },
  speed(lt, T, s, dur) {
    const D = T * 9, t2 = s[1], c = 1.75;
    if (lt < c) { const k = lt / c; run(T, { hz: 5.6, rz: lerp(-1.6, -.6, k), mood: "calm", rex: { pitch: .02, turn: .2, jaw: .06 } }); rexFace(rex, "calm", .4, .2); face(hero, "shock", T); look(hero, -.6, 0); hero.root.rotation.y = .95; world(T, D, { sweat: 1 });
      cm([lerp(15.5, 16.8, k), 3.2, lerp(13.5, 12, k)], [0, 2.2, lerp(3.0, 2.9, k)], T); return anchors(hero); }
    if (lt < t2) { const k = ease((lt - c) / (t2 - c));       // high front crane: rex gaining
      run(T, { hz: 5.0, hx: .5, rz: lerp(-4.4, -2.2, k), rx: -.4, mood: "hungry", rex: { pitch: .2, neck: .1, jaw: .2 + .1 * Math.sin(T * 6) } }); rexFace(rex, "hungry", .2, -.6); face(hero, "scared", T); look(hero, .4, .2); world(T, D, { sweat: 1 });
      cm([lerp(-3.6, -2.2, k), lerp(4.6, 3.4, k), lerp(15.5, 13.8, k)], [0, 2.1, 2], T); return anchors(hero); }
    const k = ease((lt - t2) / (dur - t2));      // close-up: hero puffing, the snout slides in over his shoulder
    run(T, { hz: 4.2, hx: .45, rz: lerp(-4.6, -3.1, k), rx: -.95, mood: "calm", rex: { pitch: .42, neck: .05, jaw: .08, drop: .45 } }); rexFace(rex, "calm", .5, -.6); const A = lt - t2; face(hero, A < .6 ? "neutral" : "sad", T); look(hero, A < 1.1 ? 0 : -1, A < 1.1 ? 0 : .5); world(T, D, { sweat: 1 });
    cm([lerp(1.1, .9, k), 2.6, lerp(10.6, 10.0, k)], [0, 2.0, 3], T); return anchors(hero);
  },
  freeze(lt, T, s, dur) {
    const t0 = T - lt, D = t0 * 9 + Math.min(lt, .25) * 6, t2 = s[1];
    const frz = () => { hero.root.position.set(.75, 0, 4.4); pose(hero, "sprint", .0925, {}); hero.torso.rotation.x = .12; hero.head.rotation.x = -.1; hero.root.rotation.y = -.15; };
    shk = 0; rex.root.rotation.y = 0; rexXray(rex, 0);
    if (lt < t2) { const c = 1.45; frz(); const sh = lt > t2 - .75;
      if (lt < c) { const k = ease(lt / .7); rex.root.position.set(-.9, 0, lerp(-3.4, -2.2, k)); rexPose(rex, T, { amp: 0, pitch: .12, neck: .05, jaw: 0, turn: .2 }); rexFace(rex, "curious", .4, -.4); face(hero, "neutral", T); look(hero, 0, 0); world(T, D, { dust: clamp(1 - lt * 2) });
        cm([2.2, 2.9, lerp(15.6, 14.4, k)], [0, 2.3, 2], T); return anchors(hero); }
      const k = ease((lt - c) / (t2 - c));       // it lowers its head right next to him
      rex.root.position.set(-1.25, 0, -1.6); rexPose(rex, T, { amp: 0, pitch: lerp(.2, .46, k), neck: lerp(0, .1, k), jaw: 0, turn: lerp(0, .45, k), drop: .5 * k }); rexFace(rex, "curious", 1, -.1); face(hero, sh ? "scared" : "neutral", T); look(hero, sh ? -1 : 0, sh ? .2 : 0); world(T, D, { dust: 0, sweat: sh ? 1 : 0 });
      cm([lerp(.9, .5, k), 2.7, lerp(11.8, 11.2, k)], [-.15, 2.1, 3.4], T); return anchors(hero); }
    const u = lt - t2, c = 2.05;
    if (u < c) { const k = ease(u / c);        // extreme close-up of the rex's eyes, then it finds him
      frz(); hero.root.position.set(1.0, 0, 5.6); rex.root.position.set(-.3, 0, -.8); rexPose(rex, T, { amp: 0, pitch: .18, neck: .12, jaw: u < .6 ? .45 * Math.sin(clamp(u / .6) * Math.PI) : .04, turn: .08 }); rexFace(rex, "hungry", .5 * Math.sin(T * 3), -.3); face(hero, "scared", T); world(T, D, { dust: 0 });
      const h = wp(rex.head); cm([h.x + .5, h.y + .75, h.z + lerp(7.2, 5.6, k)], [h.x + .05, h.y - .25, h.z], T); return anchors(hero); }
    const k = ease((u - c) / (dur - t2 - c)), sn = Math.sin(T * 14);     // sniff sniff
    frz(); rex.root.position.set(-1.25, 0, -1.4 + .05 * sn); rexPose(rex, T, { amp: 0, pitch: .47, neck: .08 + .03 * sn, jaw: 0, turn: .42, drop: .5 }); rexFace(rex, "curious", 1, -.2); face(hero, "scared", T); look(hero, -1, .3); pose(hero, "hugstill", T, { shiver: 1 }); hero.root.rotation.y = -.15; world(T, D, { dust: 0, sweat: 1 });
    cm([lerp(2.6, 2.2, k), 2.7, lerp(11.4, 10.8, k)], [-.1, 2.05, 3.2], T); return anchors(hero);
  },
  end(lt, T, s, dur) {
    const t0 = T - lt, D = 300, t2 = s[1], t3 = s[2]; shk = 0; rexXray(rex, 0);
    rex.root.position.set(-1.5, 0, -1.2); rex.root.rotation.y = .45; hero.root.position.set(1.35, 0, 3.2); flop.scale.setScalar(1);
    const reach = lt < 1.0 ? 0 : ease((lt - 1.0) / .8);
    if (lt < 1.0) { const k = ease(lt);      // looming over him
      rexPose(rex, T, { amp: 0, pitch: lerp(.05, .25, k), neck: .2, jaw: lerp(.1, .5, k), turn: .1 }); rexFace(rex, "hungry", .6, -.8); pose(hero, "hugstill", T, { shiver: 1 }); face(hero, "scared", T); look(hero, -.6, 1);
      world(T, D, { dust: 0, sweat: 1 }); hero.root.rotation.y = -.5; cm([lerp(7.2, 6.4, k), 2.6, lerp(13.5, 12.6, k)], [.1, 2.3, 1.4], T); return anchors(hero); }
    const happy = lt > t2 - .05, c = t2 + .75, give = lt > t3 - .1;
    if (lt < c) { const k = ease((lt - 1.0) / (c - 1.0));      // the tiny claw opens... with his flip-flop in it
      rexPose(rex, T, { amp: 0, pitch: -.12, neck: .3, tail: T * 3 }); rexFace(rex, happy ? "happy" : "calm", .5, -.6);
      rex.arms[1].rotation.set(-.35 - .75 * reach, 0, .12); rex.arms[1].fore.rotation.x = -1.2 + .55 * reach; flop.scale.setScalar(1 + .7 * reach);
      hero.root.position.set(1.75, 0, 1.9); pose(hero, "stand", T, { shiver: happy ? 0 : 1 }); face(hero, happy ? "shock" : "scared", T); look(hero, -1, .6); hero.root.rotation.y = -.55; world(T, D, { dust: 0 }); hero.root.rotation.y = -.75;
      const f = wp(flop); cm([f.x + lerp(1.3, 1.0, k), f.y + .5, f.z + lerp(8.2, 6.9, k)], [f.x + .75, f.y - .75, f.z], T); return anchors(hero); }
    // reveal: the buddy was riding it the whole time; flip-flop back on his foot
    hero.legs[0].children[2].visible = true; flop.visible = false;
    const nod = give ? .06 * Math.sin(T * 7) : 0; rex.root.position.set(-2.5, 0, -1.2); rex.root.rotation.y = .85;
    rexPose(rex, T, { amp: 0, pitch: .2, neck: .15 + nod, jaw: .2 + .06 * Math.sin(T * 6), turn: -.25, tilt: .12 * Math.sin(T * 2), drop: .8, tail: T * 7 }); rexFace(rex, "happy", .5, -.2);
    const bd = (w) => { bud.root.position.set(-2.35, 0, -1.0); pose(bud, "sit", T, {}); bud.root.rotation.set(0, .6, 0); bud.root.position.y = 2.75 + .05 * Math.sin(T * 2); bud.legs[0].rotation.set(-.5, 0, -1.05); bud.legs[1].rotation.set(-.5, 0, 1.05);
      bud.arms[1].rotation.set(-1.25, 0, .25); bud.arms[0].rotation.set(0, 0, w ? -2.5 - .35 * Math.sin(T * 9) : -.2); face(bud, "smug", T); look(bud, .2, 0); };
    hero.root.position.set(2.1, 0, 2.2); const u1 = lt - t3;
    if (u1 < 1.9) { const k = ease((lt - c) / 1.5); pose(hero, "shrug", T, {}); face(hero, "shock", T); look(hero, -1, .7); world(T, D, { dust: 0, bud: true }); hero.root.rotation.y = -.2; bd(true);
      cm([lerp(2.4, 2.0, k), lerp(4.2, 5.2, k), lerp(17, 22.5, k)], [-.2, lerp(2.5, 3.0, k), 0], T); return anchors(hero); }
    if (u1 < 3.6) { const k = (u1 - 1.9) / 1.7; pose(hero, "stand", T, {}); face(hero, "neutral", T); world(T, D, { dust: 0, bud: true }); bd(k < .5); const h = wp(bud.head);   // buddy close-up, cocoa up
      cm([h.x + 2.2, h.y + .5, h.z + lerp(8.4, 7.6, k)], [h.x + .1, h.y + .1, h.z], T); return anchors(bud); }
    if (u1 < 5.2) { const k = (u1 - 3.6) / 1.6; pose(hero, "wave", T, {}); face(hero, "smug", T); look(hero, -.1, 0); world(T, D, { dust: 0, bud: true }); hero.root.rotation.y = .15; bd(false); for (const q of [rex.root, bud.root]) { q.position.x -= 2.6; q.position.z -= 4.5; } const h = wp(hero.head);
      cm([h.x + 1.6, h.y + .6, h.z + lerp(9.0, 8.2, k)], [h.x - .3, h.y + .15, h.z], T); return anchors(hero); }
    const k = ease((u1 - 5.2) / 2.2); pose(hero, "wave", T, {}); face(hero, "happy", T); look(hero, 0, 0); world(T, D, { dust: 0, bud: true }); hero.root.rotation.y = .1; bd(true);
    cm([lerp(3.6, 4.6, k), lerp(4.6, 5.4, k), lerp(19, 23, k)], [-.2, lerp(2.9, 3.1, k), 0], T); return anchors(hero);
  },
};
// park the flip-flop in the right claw (camera side)
rex.claw[1].add(flop);
window.EP = { scenes: SCENES, sceneFor: id => S, interior: id => false };
window.ready = true;
