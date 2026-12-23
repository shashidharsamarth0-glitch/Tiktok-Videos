// Episode: What if your Christmas tree caught fire?  (needs core.js loaded first)  2026-12-23. Survival mode: house fire.
// Two sets: S = night living room (tree, couch, window) whose right wall (x = 5.5) has a door into a dim hall; S2 = snowy front yard with the
// house, a "MEETING SPOT" mailbox and a fire truck. Fire = flame cones on the tree (world({f})), smoke = dark puffs whose lower edge is o.sm.
const DARK = 0x14121c, S = new THREE.Scene(); S.background = new THREE.Color(DARK);
const hemi = new THREE.HemisphereLight(0xffe2c0, 0x6a4a50, 1.0); S.add(hemi);
const key = new THREE.DirectionalLight(0xffe0b8, 1.7); key.position.set(4, 9, 9); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
Object.assign(key.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 }); key.shadow.bias = -.0008; key.shadow.normalBias = .03; S.add(key); S.add(key.target);
const B = (par, p, s, m, r) => mk(new THREE.BoxGeometry(...s), m, par, p, r || [0, 0, 0]);
const wallM = mat(0x7f9a8c), woodF = mat(0x9a6540), trimM = mat(0xf2e9d8), hallM = mat(0x5f6f96);
B(S, [0, -.1, 4.5], [11, .2, 17], woodF); for (let i = 0; i < 14; i++) B(S, [0, .004, -3.4 + i * 1.1], [11, .01, .04], mat(0x7c4e30));
B(S, [0, 3.5, -3.6], [11, 7, .2], wallM); B(S, [-5.6, 3.5, .5], [.2, 7, 9], wallM); B(S, [0, .16, -3.46], [11, .32, .08], trimM);
B(S, [0, 7.05, .5], [11, .1, 9], mat(0xcfc4b4));
// right wall with the door opening (z −.9 … .9, h 3.1)
B(S, [5.6, 3.5, -2.3], [.2, 7, 2.8], wallM); B(S, [5.6, 3.5, 2.95], [.2, 7, 4.1], wallM); B(S, [5.6, 5.05, 0], [.2, 3.9, 1.8], wallM);
for (const z of [-1, 1]) B(S, [5.6, 1.6, z], [.32, 3.25, .2], trimM); B(S, [5.6, 3.2, 0], [.32, .2, 2.2], trimM);
// hall behind it
B(S, [9.5, -.1, 0], [7.8, .2, 4.6], mat(0x6e5a6a)); B(S, [9.5, 3, -2.3], [7.8, 6, .15], hallM); B(S, [9.5, 3, 2.3], [7.8, 6, .15], hallM);
B(S, [5.72, 3, -1.75], [.04, 6, 1.3], hallM); B(S, [5.72, 3, 1.75], [.04, 6, 1.3], hallM); B(S, [5.72, 4.7, 0], [.04, 2.7, 2.2], hallM);
for (const z of [-2.2]) B(S, [7.6, 2.4, z], [.9, .7, .06], mat(0xd9b45a));
const hallL = new THREE.PointLight(0x9ab8ff, 22, 14); hallL.position.set(9, 4.2, .8); S.add(hallL);
const doorP = mat(0xa3643c), doorM = mat(0xb9764a), doorG = grp(S, [5.6, 0, -.9]);
B(doorG, [0, 1.55, .9], [.12, 3.08, 1.78], doorM); for (const y of [.85, 2.25]) for (const s of [-1, 1]) B(doorG, [s * .065, y, .9], [.02, 1.0, 1.15], doorP);
for (const s of [-1, 1]) mk(new THREE.SphereGeometry(.09, 10, 8), mat(0xf0c04a, { metalness: .3, roughness: .3 }), doorG, [s * .15, 1.45, 1.6]);
// window with a snowy night, couch, rug
B(S, [2.0, 3.0, -3.48], [2.0, 2.3, .06], mat(0x1d2c5c, { emissive: 0x16244e, emissiveIntensity: 1 })); for (const [x, y, w, h] of [[2, 4.2, 2.3, .16], [2, 1.8, 2.3, .16], [.9, 3, .14, 2.5], [3.1, 3, .14, 2.5], [2, 3, .08, 2.3]]) B(S, [x, y, -3.42], [w, h, .12], trimM);
for (let i = 0; i < 16; i++) mk(new THREE.IcosahedronGeometry(.035, 0), new THREE.MeshBasicMaterial({ color: 0xffffff }), S, [1.1 + rnd() * 1.8, 2 + rnd() * 2, -3.42], [0, 0, 0], [1, 1, 1], false);
{ const c = mat(0xb8433e), c2 = mat(0xcf5a50); B(S, [2.4, .45, -2.5], [2.9, .7, 1.2], c); B(S, [2.4, 1.15, -3.0], [2.9, 1.1, .4], c); for (const s of [-1, 1]) { B(S, [2.4 + s * 1.5, .7, -2.5], [.35, 1.1, 1.3], c); B(S, [2.4 + s * .68, .88, -2.4], [1.25, .2, 1.0], c2); } B(S, [1.6, 1.25, -2.65], [.6, .6, .2], mat(0xf0e2c0), [-.25, 0, .3]); }
mk(new THREE.CylinderGeometry(2.7, 2.7, .03, 28), mat(0x7a2a30), S, [.2, .02, .4], [0, 0, 0], [1, 1, .8]); mk(new THREE.CylinderGeometry(2.3, 2.3, .035, 28), mat(0xa8584a), S, [.2, .022, .4], [0, 0, 0], [1, 1, .8]);
// the tree
const TX = -1.35, TZ = -1.9, tree = grp(S, [TX, 0, TZ]), needle = mat(0x2f7a42), needle2 = mat(0x3a8c4c), G0 = [new THREE.Color(0x2f7a42), new THREE.Color(0x3a8c4c)], CHAR = new THREE.Color(0x2a1a12);
mk(new THREE.CylinderGeometry(.16, .2, .8, 7), mat(0x6e4a30), tree, [0, .4, 0]); mk(new THREE.CylinderGeometry(.42, .34, .3, 10), mat(0xc23a34), tree, [0, .15, 0]);
const TR = [[1.6, 1.5, 1.3], [1.32, 1.4, 2.15], [1.02, 1.3, 2.95], [.7, 1.2, 3.7]]; TR.forEach(([r, h, y], i) => mk(new THREE.ConeGeometry(r, h, 9), i % 2 ? needle2 : needle, tree, [0, y, 0], [0, i, 0]));
const star = grp(tree, [0, 4.5, 0]); for (let i = 0; i < 5; i++) mk(new THREE.ConeGeometry(.09, .34, 4), mat(0xffd84a, { emissive: 0xffb020, emissiveIntensity: .8 }), star, [Math.sin(i * 1.2566) * .14, Math.cos(i * 1.2566) * .14, 0], [0, 0, -i * 1.2566]);
const orn = [], bulbC = [0xff4a4a, 0xffd84a, 0x4ab8ff, 0xff8ad8, 0xffffff];
for (let i = 0; i < 46; i++) { const t = TR[i % 4], u = .12 + .5 * rnd(), a = i * 2.4, r = t[0] * (1 - u) + .03; const big = i % 3 === 0, c = bulbC[i % 5];
  orn.push(mk(new THREE.SphereGeometry(big ? .11 : .055, 8, 6), mat(c, { emissive: c, emissiveIntensity: big ? .25 : .9, flatShading: false }), tree, [Math.cos(a) * r, t[2] - t[1] / 2 + t[1] * u, Math.sin(a) * r], [0, 0, 0], [1, 1, 1], false)); }
function gift(par, p, s, c, rc, ry = 0) { const g = grp(par, p); g.rotation.y = ry; const [w, h, d] = s; B(g, [0, h / 2, 0], s, mat(c)); B(g, [0, h / 2, 0], [w * .18, h + .02, d + .02], mat(rc)); B(g, [0, h / 2, 0], [w + .02, h + .02, d * .18], mat(rc));
  for (const q of [-1, 1]) mk(new THREE.TorusGeometry(.1, .035, 5, 10), mat(rc), g, [q * .09, h + .08, 0], [0, 0, q * .6]); return g; }
gift(S, [-.1, 0, -1.1], [.7, .5, .6], 0x4a8ad8, 0xffffff, .3); gift(S, [-2.6, 0, -.8], [.6, .7, .6], 0xf0c04a, 0xc23a34, -.3); gift(S, [-1.9, 0, -.35], [.8, .35, .5], 0xc23a34, 0xf6f0e0, .15); gift(S, [.5, 0, -1.9], [.5, .8, .5], 0x8a5ac8, 0xf0c04a, .5);
const bigGift = gift(S, [-1.0, 0, .3], [.85, .65, .7], 0x3aa06a, 0xffd84a, .25);
// flames
const FC = [0xffd050, 0xff9c1c, 0xff6a10, 0xe83c10].map(c => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .93, toneMapped: false })), flames = [];
for (let i = 0; i < 110; i++) { const u = Math.pow(i / 110, 1.25), y = .8 + u * 3.7, r = 1.45 * (1 - u) + .12, a = i * 2.4; const g = new THREE.ConeGeometry(.29, 1.0, 5); g.translate(0, .42, 0);
  flames.push({ m: mk(g, FC[(i * 7) % 4], tree, [Math.cos(a) * r, y, Math.sin(a) * r], [0, rnd() * 3, 0], [1, 1, 1], false), y, r, a, ph: rnd() * 9, s: .75 + rnd() * .9, th: .1 + u * .75 }); }
const floorF = []; for (let i = 0; i < 16; i++) { const g = new THREE.ConeGeometry(.2, .9, 5); g.translate(0, .4, 0); const c = i > 8; floorF.push({ m: mk(g, FC[i % 4], S, c ? [1.2 + (i - 9) * .4, 1.65, -2.95] : [TX - 1.9 + i * .5, 0, TZ + .9 + .5 * Math.sin(i)], [0, 0, 0], [1, 1, 1], false), ph: rnd() * 9, s: .7 + rnd() * .6 }); }
const embM = new THREE.MeshBasicMaterial({ color: 0xffb040, toneMapped: false }), embers = []; for (let i = 0; i < 26; i++) embers.push({ m: mk(new THREE.IcosahedronGeometry(.035, 0), embM, S, [0, 0, 0], [0, 0, 0], [1, 1, 1], false), ph: rnd(), x: rnd() - .5, z: rnd() - .5 });
const fireL = new THREE.PointLight(0xff8a30, 0, 22, 1.6); fireL.position.set(TX + .4, 2.4, TZ + 2.2); S.add(fireL);
const smM = new THREE.MeshStandardMaterial({ color: 0x3a3438, transparent: true, opacity: .86, flatShading: true, roughness: 1, depthWrite: true }), smoke = [];
for (let i = 0; i < 170; i++) smoke.push({ m: mk(new THREE.IcosahedronGeometry(.62, 1), smM, S, [0, 0, 0], [rnd() * 3, rnd() * 3, 0], [1, 1, 1], false), x: -5 + rnd() * 9.4, z: -3.2 + rnd() * 5.6, h: Math.pow(rnd(), 1.4) * 4, ph: rnd() * 6, s: .9 + rnd() * .6 });
const steam = []; const stM = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: .6, depthWrite: false }), cocoM = mat(0x6b3a22, { roughness: .3 }), coco = [];
for (let i = 0; i < 14; i++) { coco.push(mk(new THREE.SphereGeometry(.03 + rnd() * .045, 8, 6), cocoM, S, [0, 0, 0], [0, 0, 0], [1, 1, 1], false)); }
for (let i = 0; i < 5; i++) steam.push(mk(new THREE.IcosahedronGeometry(.16, 1), stM, S, [0, 0, 0], [0, 0, 0], [1, 1, 1], false));

// ---------------------------------------------------------------- outside
const S2 = new THREE.Scene(); S2.fog = new THREE.Fog(0x2a3560, 16, 60);
const hemi2 = new THREE.HemisphereLight(0xa8bcff, 0x8a90c0, 1.5); S2.add(hemi2);
const moon = new THREE.DirectionalLight(0xdfe6ff, 1.9); moon.position.set(5, 10, 10); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048); Object.assign(moon.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 45 }); moon.shadow.bias = -.0008; moon.shadow.normalBias = .03; S2.add(moon);
const snowM = mat(0xeaf0ff, { roughness: 1 }); mk(new THREE.PlaneGeometry(200, 200), mat(0x9fb0dc, { roughness: 1 }), S2, [0, -.02, 0], [-Math.PI / 2, 0, 0]); mk(new THREE.PlaneGeometry(1.7, 9), mat(0x9aa2b8), S2, [-1.2, .0, -2.6], [-Math.PI / 2, 0, 0]);
const HX = -1.4, HZ = -8.4, wM = mat(0xc9776a), glow = new THREE.MeshBasicMaterial({ color: 0xff9a30, toneMapped: false });
B(S2, [HX, 2.2, HZ], [7.6, 4.4, 4], wM); { const g = new THREE.CylinderGeometry(3.1, 3.1, 8.4, 3); const r = mk(g, mat(0x4b3640), S2, [HX, 5.5, HZ], [Math.PI / 2, 0, Math.PI / 2], [1, 1, 1]); r.rotation.set(0, 0, Math.PI / 2); r.scale.set(.75, 1, 1); r.rotation.x = 0; }
B(S2, [HX, 4.45, HZ + 2.15], [8.4, .18, .5], snowM); for (const x of [-2.4, 2.4]) { B(S2, [HX + x, 2.4, HZ + 2.02], [1.5, 1.5, .08], glow); B(S2, [HX + x, 2.4, HZ + 2.07], [.09, 1.5, .08], trimM); B(S2, [HX + x, 2.4, HZ + 2.07], [1.5, .09, .08], trimM); B(S2, [HX + x, 1.58, HZ + 2.15], [1.8, .14, .3], snowM); }
const fDoor = grp(S2, [HX - .65, 0, HZ + 2.06]); B(fDoor, [.65, 1.45, 0], [1.3, 2.9, .08], mat(0x3f7d5c)); mk(new THREE.TorusGeometry(.32, .1, 6, 14), mat(0x2f8a4a), fDoor, [.65, 2.0, .1]); B(S2, [HX, 1.45, HZ + 2.01], [1.3, 2.9, .02], mat(0x2a2430)); for (const s of [-1, 1]) B(S2, [HX + s * .75, 1.5, HZ + 2.06], [.18, 3.1, .14], trimM); B(S2, [HX, 3.05, HZ + 2.06], [1.7, .18, .14], trimM);
const smM2 = new THREE.MeshStandardMaterial({ color: 0x55505e, transparent: true, opacity: .7, flatShading: true, depthWrite: false }), smoke2 = []; for (let i = 0; i < 20; i++) smoke2.push({ m: mk(new THREE.IcosahedronGeometry(.8, 1), smM2, S2, [0, 0, 0], [rnd() * 3, 0, 0], [1, 1, 1], false), ph: rnd(), x: rnd() - .5 });
for (const [x, z, s] of [[-7, -10, 1.5], [5.5, -13, 1.8], [-4.8, -3.8, .8], [8, -9, 1.4], [-10, -6, 1.6]]) { const t = grp(S2, [x, 0, z]); t.scale.setScalar(s); for (let i = 0; i < 3; i++) { mk(new THREE.ConeGeometry(1.3 - i * .32, 1.5, 7), mat(0x2f5f4a), t, [0, 1 + i * .9, 0]); mk(new THREE.ConeGeometry(.8 - i * .2, .8, 7), snowM, t, [0, 1.42 + i * .9, 0]); } }
function signTex(a, b) { const c = document.createElement("canvas"); c.width = 512; c.height = 256; const x = c.getContext("2d"); x.fillStyle = "#1f7a4a"; x.fillRect(0, 0, 512, 256); x.strokeStyle = "#fff"; x.lineWidth = 12; x.strokeRect(14, 14, 484, 228); x.fillStyle = "#fff"; x.textAlign = "center"; x.font = "bold 78px sans-serif"; x.fillText(a, 256, 112); x.fillText(b, 256, 200); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const mbox = grp(S2, [1.3, 0, -.9]); B(mbox, [0, .75, 0], [.14, 1.5, .14], mat(0x7a5638)); B(mbox, [0, 1.62, 0], [.5, .42, .75], mat(0x3b6fd8)); B(mbox, [0, 1.86, 0], [.54, .1, .8], snowM); B(mbox, [.29, 1.75, .1], [.04, .35, .1], mat(0xe23b3b));
B(mbox, [0, 2.35, 0], [.1, .8, .1], mat(0x7a5638)); mk(new THREE.PlaneGeometry(1.5, .75), new THREE.MeshStandardMaterial({ map: signTex("MEETING", "SPOT"), roughness: .8 }), mbox, [0, 2.85, .08]); B(mbox, [0, 2.85, .03], [1.56, .81, .06], trimM);
const truck = grp(S2, [4.3, 0, -5]); truck.rotation.y = -.35; { const r = mat(0xd42a2a), w = mat(0xf4f0ea), k = mat(0x1d1d24), gl = mat(0x9ac8e8, { roughness: .2 }); B(truck, [.8, 1.55, 0], [4.2, 2.0, 2.0], r); B(truck, [-2.1, 1.4, 0], [1.6, 1.7, 2.0], r); B(truck, [-2.15, 1.85, 0], [1.72, .7, 1.7], gl); B(truck, [-.6, 1.1, 0], [6.1, .2, 2.06], w);
  for (const x of [-2, 1.9]) for (const z of [-.95, .95]) mk(new THREE.CylinderGeometry(.5, .5, .3, 14), k, truck, [x, .5, z], [Math.PI / 2, 0, 0]); for (let i = 0; i < 8; i++) B(truck, [-.6 + i * .45, 2.72, 0], [.06, .06, .8], w); for (const s of [-1, 1]) B(truck, [.9, 2.72, s * .42], [4, .08, .08], w); }
const L1 = new THREE.MeshBasicMaterial({ color: 0xff2020, toneMapped: false }), L2 = new THREE.MeshBasicMaterial({ color: 0x3060ff, toneMapped: false }); B(truck, [-2.1, 2.36, -.4], [.4, .24, .6], L1); B(truck, [-2.1, 2.36, .4], [.4, .24, .6], L2);
const tl = new THREE.PointLight(0xff3030, 0, 16, 1.4); tl.position.set(3.0, 3.0, -3.0); S2.add(tl); const wl = new THREE.PointLight(0xff9a40, 30, 14, 1.5); wl.position.set(HX, 2.5, HZ + 4); S2.add(wl);
const flakes = []; const flM = new THREE.MeshBasicMaterial({ color: 0xffffff }); for (let i = 0; i < 130; i++) flakes.push({ m: mk(new THREE.IcosahedronGeometry(.03, 0), flM, S2, [0, 0, 0], [0, 0, 0], [1, 1, 1], false), x: -5 + rnd() * 10, z: -7 + rnd() * 11, ph: rnd(), v: .1 + rnd() * .08 });

// ---------------------------------------------------------------- cast
const hero = makeChar(Object.assign({}, HERO_LOOK, { shirt: 0x2f8a4a, longSleeves: true, santaHat: true })); hero.root.rotation.order = "YXZ";
for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + .39; mk(new THREE.BoxGeometry(.13, .13, .03), mat(i % 2 ? 0xe23b3b : 0xf6f6f2), hero.torso, [Math.sin(a) * .355, .42, Math.cos(a) * .355], [0, a, Math.PI / 4]); } mk(new THREE.CylinderGeometry(.352, .357, .06, 8), mat(0xf6f6f2), hero.torso, [0, .24, 0]);
const socks = [hero.legs[0], hero.legs[1]].map(l => { const g = grp(l); for (let i = 0; i < 4; i++) mk(new THREE.CylinderGeometry(.115, .115, .11, 8), mat(i % 2 ? 0xffffff : 0xe23b3b), g, [0, -.64 + i * .11, 0]); mk(new THREE.BoxGeometry(.21, .12, .36), mat(0xe23b3b), g, [0, -.73, .07]); g.visible = false; return g; });
const phone = grp(hero.arms[1], [0, -.74, .06]); B(phone, [0, -.1, 0], [.2, .38, .04], mat(0x15151a)); B(phone, [0, -.1, .025], [.17, .33, .01], mat(0x9adcff, { emissive: 0x6ac0ff, emissiveIntensity: .9 })); phone.visible = false;
const bud = makeChar(BUDDY_LOOK); bud.root.rotation.order = "YXZ"; bud.mug.visible = true;
for (const s of [-1, 1]) { const am = mat(0x8a5a38), a = grp(bud.head, [s * .3, .98, -.02]); a.rotation.z = -s * .4; mk(new THREE.CylinderGeometry(.035, .045, .55, 6), am, a, [0, .27, 0]); mk(new THREE.CylinderGeometry(.03, .035, .28, 6), am, a, [s * .1, .33, 0], [0, 0, -s * .9]); }
const ff = makeChar({ skin: 0x9a6a4a, shirt: 0x3c3a34, hair: 0x2b1d18, pants: 0x3c3a34, longSleeves: true }); S2.add(ff.root); ff.root.rotation.order = "YXZ";
{ const y = mat(0xe8f04a, { emissive: 0x7a8010, emissiveIntensity: .4 }), h = mat(0xd42a2a, { roughness: .4 }); mk(new THREE.CylinderGeometry(.365, .372, .1, 8), y, ff.torso, [0, .2, 0]); mk(new THREE.CylinderGeometry(.345, .35, .08, 8), y, ff.torso, [0, .52, 0]); for (const a of ff.arms) mk(new THREE.CylinderGeometry(.105, .1, .08, 7), y, a, [0, -.5, 0]);
  mk(new THREE.SphereGeometry(.56, 12, 8, 0, 6.3, 0, 1.57), h, ff.head, [0, .6, -.02], [0, 0, 0], [1, .85, 1]); mk(new THREE.CylinderGeometry(.72, .76, .06, 16), h, ff.head, [0, .62, -.06], [0, 0, 0], [.92, 1, 1.05]); B(ff.head, [0, .85, .5], [.26, .3, .06], mat(0xf0c04a), [-.25, 0, 0]); }
// the surviving present: scorched box, lid flies off, socks pop up
const pres = grp(S2), lid = grp(pres, [0, .5, 0]); { const c = mat(0xc23a34), k = mat(0x2a2426), rb = mat(0xf6f0e0); B(pres, [0, .25, 0], [.72, .5, .6], c); B(pres, [0, .25, 0], [.13, .505, .61], rb); B(pres, [-.3, .12, .02], [.2, .26, .61], k); B(pres, [.29, .4, .02], [.17, .2, .61], k); B(lid, [0, .05, 0], [.78, .12, .66], c); B(lid, [0, .05, 0], [.14, .13, .67], rb); B(lid, [.28, .06, .2], [.24, .125, .28], k); for (const q of [-1, 1]) mk(new THREE.TorusGeometry(.11, .035, 5, 10), rb, lid, [q * .1, .18, 0], [0, 0, q * .6]); }
const sockP = grp(pres, [0, .3, 0]); for (const s of [-1, 1]) { const g = grp(sockP, [s * .17, 0, 0]); for (let i = 0; i < 6; i++) mk(new THREE.CylinderGeometry(.11, .11, .1, 10), mat(i % 2 ? 0xffffff : 0xe23b3b), g, [0, i * .1, 0]); mk(new THREE.SphereGeometry(.12, 10, 8), mat(0xe23b3b), g, [0, -.03, .1], [0, 0, 0], [1, .8, 1.7]); }
const sweat = []; const swM = new THREE.MeshStandardMaterial({ color: 0x9fdcff, emissive: 0x4aa8e0, emissiveIntensity: .4 });

// ---------------------------------------------------------------- shared state
let shk = 0, CUR = S; const cm = (p, l, T) => camAt([p[0], p[1] + shk * Math.sin(T * 60), p[2]], [l[0], l[1] + shk * Math.sin(T * 60), l[2]]);
const P = (C, x, z, ry) => { C.root.position.x = x; C.root.position.z = z; C.root.rotation.set(0, ry, 0); };
const talk = (C, T) => { const o = Math.sin(T * 22) > 0; for (const k in C.mouth) C.mouth[k].visible = false; C.mouth[o ? "o" : "flat"].visible = true; C.mouth.o.scale.set(.8, .7, .45); };
function room(T, o = {}) { CUR = S; if (hero.root.parent !== S) { S.add(hero.root); S.add(bud.root); } phone.visible = false; socks.forEach(s => s.visible = false); bud.root.visible = o.bud !== false; bud.mug.visible = true;
  const f = o.f || 0, sm = o.sm === undefined ? 9 : o.sm, fl = 1 + .18 * Math.sin(T * 23) + .12 * Math.sin(T * 37 + 1);
  hemi.intensity = lerp(1.15, .8, f); key.intensity = lerp(1.9, 1.15, f); fireL.intensity = 46 * f * fl; hallL.intensity = 24;
  needle.color.copy(G0[0]).lerp(CHAR, clamp(f - .35) * 1.1); needle2.color.copy(G0[1]).lerp(CHAR, clamp(f - .35) * 1.1);
  flames.forEach(q => { const k = clamp((f - q.th * .8) / .22) * q.s, w = Math.sin(T * 17 + q.ph), v = Math.sin(T * 29 + q.ph * 2); q.m.visible = k > .02; q.m.scale.set(k * (1 + .2 * v), k * (1.05 + .4 * w), k * (1 + .2 * v)); q.m.rotation.z = .25 * w + .12 * -Math.cos(q.a); });
  floorF.forEach(q => { const k = clamp(((o.ff === undefined ? f * 1.0 : o.ff) - .75) / .25) * q.s, w = Math.sin(T * 19 + q.ph); q.m.visible = k > .02; q.m.scale.set(k, k * (1 + .4 * w), k); q.m.rotation.z = .2 * w; });
  embers.forEach(e => { const p = (T * .55 + e.ph) % 1; e.m.visible = f > .4; e.m.position.set(TX + e.x * 2.6 + .4 * Math.sin(T * 3 + e.ph * 9), 1.5 + p * 4.5, TZ + .6 + e.z * 2.5); e.m.scale.setScalar(1.2 - p); });
  smoke.forEach(q => { q.m.visible = sm < 8; q.m.position.set(q.x + .3 * Math.sin(T * .8 + q.ph), sm + .55 + q.h + .1 * Math.sin(T * 1.3 + q.ph), q.z); q.m.scale.setScalar(q.s); q.m.rotation.y = T * .3 + q.ph; });
  doorG.rotation.y = o.door || 0; { const ht = o.hot || 0; for (const m of [doorM, doorP]) { m.emissive.setHex(ht < 0 ? 0x1a4a90 : 0xff1804); m.emissiveIntensity = Math.abs(ht) * (m === doorP ? .75 : 1); } }
  coco.forEach((c, i) => { const q = o.coco; c.visible = q !== undefined && q > 0 && q < 1; if (c.visible) { const p = clamp(q * 1.15 - (i % 7) * .035); c.position.set(lerp(o.c0[0], TX + .5, p) + (i % 4 - 1.5) * .16, lerp(o.c0[1], 1.5, p) + 1.0 * Math.sin(p * Math.PI) + (i % 3) * .14, lerp(o.c0[2], TZ + 1.2, p)); } });
  steam.forEach((s, i) => { const q = o.steam; s.visible = q > 0 && q < 1; if (s.visible) { s.position.set(TX + .45 + (i - 2) * .13, 1.6 + q * (1.2 + i * .1), TZ + 1.5); s.scale.setScalar((.5 + q) * (1 - q * .7)); } });
}
function yard(T, o = {}) { CUR = S2; if (hero.root.parent !== S2) { S2.add(hero.root); S2.add(bud.root); } bud.root.visible = o.bud !== false; ff.root.visible = !!o.ff; pres.visible = !!o.pres; phone.visible = !!o.phone; socks.forEach(s => s.visible = !!o.socks); truck.visible = o.truck !== false; mbox.position.set(o.socks || o.ff ? 1.9 : 1.3, 0, o.socks || o.ff ? -3 : -.9);
  const b = Math.sin(T * 9) > 0; L1.color.setHex(b ? 0xff3030 : 0x501010); L2.color.setHex(b ? 0x102060 : 0x4a80ff); tl.color.setHex(b ? 0xff3030 : 0x4070ff); tl.intensity = truck.visible ? 26 : 0; glow.color.setHex(0xff9a30).multiplyScalar(.85 + .15 * Math.sin(T * 21)); wl.intensity = 30 + 8 * Math.sin(T * 19);
  fDoor.rotation.y = o.door || 0; smoke2.forEach(q => { const p = (T * .16 + q.ph) % 1; q.m.position.set(HX + 1.6 + q.x * 2 + p * 1.6, 5.6 + p * 7, HZ + .5); q.m.scale.setScalar(.6 + p * 1.7); });
  flakes.forEach(q => { const p = (T * q.v + q.ph) % 1; q.m.position.set(q.x + .3 * Math.sin(T + q.ph * 20), 7 * (1 - p), q.z); }); }
function crawl(C, x, z, ry, T, o = {}) { poseCrawl(C, T, o); P(C, x, z, ry); }
const hc = (C, T, d, u = 0) => { const h = wp(C.head); return h; };

const SCENES = {
  hook(lt, T, s, dur) {
    shk = .008; const c1 = s[1], c2 = 2.75, c3 = 4.55;
    room(T, { f: 1, sm: 2.35 });
    const z0 = lerp(.7, 2.1, lt / dur); crawl(hero, .35, z0, .12, T); crawl(bud, -.75, z0 - 1.5, .1, T + .4); face(bud, "scared", T);
    if (lt < c1) { face(hero, "neutral", T); look(hero, 0, .3); const k = lt / c1; cm([.3, 1.9, z0 + lerp(7.9, 7.3, k)], [-.42, .98, z0 - .6], T); return anchors(hero); }     // flash-forward: deadpan crawl, tree ablaze
    if (lt < c2) { const k = (lt - c1) / (c2 - c1); face(hero, "smug", T); look(hero, .3, .2); const h = wp(hero.head); cm([h.x + 1.0, h.y + .35, h.z + lerp(4.5, 4.0, k)], [h.x - .3, h.y + .3, h.z], T); return anchors(hero); }  // close-up
    if (lt < c3) { const k = (lt - c2) / (c3 - c2); crawl(hero, lerp(.0, .9, k), 1.2, .95, T); crawl(bud, lerp(-1.6, -.7, k), .75, .95, T + .4); face(bud, "scared", T); face(hero, "neutral", T); look(hero, .2, .2);
      cm([lerp(1.0, 1.4, k), 1.3, 9.2], [lerp(-.3, .2, k), .95, .6], T); return anchors(hero); }   // side tracking, belly to the floor
    const k = ease((lt - c3) / (dur - c3)); crawl(hero, .7, .9, .3, T); face(hero, "shock", T); look(hero, -.8, .8); bud.root.visible = false; hero.head.rotation.y = -.5;
    cm([lerp(.7, .5, k), 1.1, lerp(8.6, 7.6, k)], [-.35, 1.35, 0], T); return anchors(hero);   // low angle: the tree towers over him
  },
  tree(lt, T, s, dur) {
    shk = 0; const c1 = 1.25, c2 = 2.72, c3 = s[1], g = clamp(lt / 2.5), f = .06 + .8 * g * g;
    P(hero, 0, 0, 0); 
    if (lt < c1) { room(T, { f }); pose(hero, "stand", T, {}); P(hero, .45, -.2, -.25); face(hero, "happy", T); look(hero, -.6, .3); pose(bud, "mug", T, {}); P(bud, 1.55, -.3, -.4); face(bud, "happy", T); look(bud, -.7, .3); if (lt > .7) { face(hero, "neutral", T); }
      const k = ease(lt / c1); cm([lerp(.4, .2, k), 2.7, lerp(9.0, 8.2, k)], [-.25, 1.45, -1], T); return anchors(hero); }
    if (lt < c2) { const k = (lt - c1) / (c2 - c1); room(T, { f }); pose(hero, "stand", T, {}); P(hero, .45, -.2, -.35); face(hero, "shock", T); look(hero, -1, .5); pose(bud, "mug", T, {}); P(bud, 1.4, -.5, -.45); face(bud, "shock", T); look(bud, -1, .5);
      const h = wp(hero.head); cm([h.x + lerp(.0, -.2, k), h.y + .35, h.z + lerp(4.3, 3.8, k)], [h.x + .35, h.y + .1, h.z], T); return anchors(hero); }
    if (lt < c3) { const k = (lt - c2) / (c3 - c2); room(T, { f: .95 + .05 * k, sm: lerp(4.2, 3.6, k), bud: false }); pose(hero, "stand", T, {}); P(hero, .7, .4, 2.6); hero.root.visible = true; face(hero, "shock", T); shk = .012;
      cm([lerp(1.4, 1.0, k), .9, lerp(6.0, 5.2, k)], [-.75, lerp(1.9, 2.0, k), -1.4], T); return anchors(hero); }
    const u = lt - c3, q = clamp((u - .25) / .55);     // the cocoa: a tiny, useless psst
    room(T, { f: 1, sm: 3.3, coco: u > .33 && u < .8 ? q : 0, c0: [.95, 1.35, .9], steam: clamp((u - .8) / .9) }); bud.mug.visible = true;
    if (u < .85) pose(bud, "throw", T, { k: clamp((u - .1) / .35) * .5 }); else { pose(bud, "stand", T, {}); bud.arms[1].rotation.set(-.6, 0, .35); } P(bud, 1.35, .1, -.75); face(bud, u < .85 ? "angry" : "sad", T); look(bud, u < 1 ? -.8 : 0, 0);
    pose(hero, "stand", T, {}); P(hero, .1, .5, u < .85 ? -.4 : .15); face(hero, "neutral", T); look(hero, u < .85 ? -.8 : .2, 0);
    const k = ease(u / (dur - c3)); cm([lerp(.7, .5, k), 2.35, lerp(7.6, 6.7, k)], [.05, 1.4, -.4], T); return anchors(hero);
  },
  smoke(lt, T, s, dur) {
    shk = 0; const c1 = 1.05, c2 = s[1], c3 = 3.93, sm = lerp(3.0, 2.15, clamp(lt / .8));
    if (lt < c1) { room(T, { f: 1, sm }); const d = lt > .42; const k = ease((lt - .42) / .3);   // the smoke layer comes down, they drop
      if (d) { crawl(hero, .15, .6, .25, T, { k: 0, up: lerp(1, 0, k), y: lerp(.38, 0, k) }); crawl(bud, 1.45, .3, -.25, T, { k: 0, up: lerp(1, 0, k), y: lerp(.38, 0, k) }); }
      else { pose(hero, "stand", T, {}); P(hero, .15, .6, .1); pose(bud, "mug", T, {}); P(bud, 1.45, .3, -.2); }
      face(hero, "shock", T); look(hero, 0, d ? .4 : 1); face(bud, "scared", T); look(bud, 0, d ? .4 : 1);
      cm([.6, 2.0, lerp(8.2, 7.7, lt / c1)], [.45, 1.05, 0], T); return anchors(hero); }
    if (lt < c2) { const k = (lt - c1) / (c2 - c1), x = lerp(-.7, .9, k); room(T, { f: 1, sm: 2.1 });     // crawl under the layer; the camera is down there too
      crawl(hero, x, .9, .85, T); crawl(bud, x - 1.45, .35, .85, T + .4); face(hero, "neutral", T); look(hero, .1, .3); face(bud, "scared", T);
      cm([x + lerp(1.0, .4, k), lerp(1.2, 1.35, k), 8.6 - k * .7], [x - .45, 1.0, .4], T); return anchors(hero); }
    if (lt < c3) { const k = (lt - c2) / (c3 - c2); room(T, { f: 1, sm: 2.0, bud: false }); crawl(hero, .2, .9 + k * .6, .1, T); face(hero, "neutral", T); look(hero, -.2, .1);
      const h = wp(hero.head); cm([h.x + .5, h.y + .15, h.z + lerp(4.3, 3.8, k)], [h.x, h.y + .02, h.z], T); return anchors(hero); }
    const u = lt - c3, no = u > .75, k = ease(u / (dur - c3)); room(T, { f: 1, sm: 2.05 });      // reaches for the big present... no
    crawl(hero, .25, .95, no ? .75 : -.75, T, { k: no ? 1 : 0 }); hero.root.position.x += no ? (u - .75) * .9 : 0; if (!no) hero.arms[0].rotation.set(-2.45 - .1 * Math.sin(T * 12), 0, .1); face(hero, no ? "sad" : "happy", T); look(hero, no ? -.8 : -.5, no ? 0 : -.3);
    crawl(bud, 1.75, .3, -.2, T, { k: 0 }); face(bud, "angry", T); look(bud, -.9, 0); bud.head.rotation.y = -.3 + .3 * Math.sin(T * 14);
    cm([lerp(.5, .7, k), 1.7, lerp(8.8, 8.2, k)], [.4, .95, .3], T); return anchors(hero);
  },
  door(lt, T, s, dur) {
    shk = 0; const h1 = 1.0, c1 = s[1], c2 = 3.72, c3 = 4.3, c4 = 4.86, hot = lt >= c1 && lt < c2;
    if (lt < c2) { room(T, { f: 1, sm: 2.35, bud: false, hot: hot ? 2.8 + 1.0 * Math.sin(T * 14) : 0 });
      const k0 = lt < h1 ? ease(lt / .5) : 1; crawl(hero, lerp(3.9, 4.72, k0), .1, Math.PI / 2 - .3, T, { k: lt < .5 ? 1 : 0, up: clamp((lt - .3) / .4) });
      if (lt > .7) { const tch = clamp((lt - .7) / .3), jerk = hot ? Math.sin(clamp((lt - c1) / .25) * 1.57) : 0; hero.arms[0].rotation.set(-1.95 * tch + 1.1 * jerk, 0, .3 * tch - .9 * jerk); hero.head.rotation.y = -.4; }
      face(hero, hot ? (lt < c1 + .55 ? "shock" : "scared") : "neutral", T); look(hero, hot && lt > c1 + .6 ? -.8 : .5, 0);
      if (hot && lt > c1 + .6) { hero.head.rotation.y = -.75; }
      if (lt < h1) { cm([3.5, 1.5, 4.9], [4.55, 1.05, 0], T); return anchors(hero); }
      if (!hot) { const h = wp(hero.head), k = (lt - h1) / (c1 - h1); cm([h.x - lerp(1.0, .8, k), h.y + .25, h.z + lerp(4.3, 3.9, k)], [h.x + .35, h.y - .15, h.z], T); return anchors(hero); }
      const k = (lt - c1) / (c2 - c1); shk = lt < c1 + .3 ? .02 : 0; cm([lerp(3.7, 3.5, k), 1.6, lerp(4.4, 4.9, k)], [4.65, 1.25, 0], T); return anchors(hero); }
    if (lt < c3) { room(T, { f: 1, sm: 2.35, bud: false, hot: -.01 }); crawl(hero, 4.72, .1, Math.PI / 2 - .3, T, { k: 0, up: 1 }); hero.arms[0].rotation.set(-1.95, 0, .3); hero.head.rotation.y = -.55; face(hero, "happy", T); look(hero, .2, 0);   // cool: thumbs of approval
      const h = wp(hero.head); cm([h.x - .9, h.y + .2, h.z + 4.4], [h.x + .3, h.y - .15, h.z], T); return anchors(hero); }
    // from the hall: door swings, he strolls out, the fire glows behind him... and it shuts
    const op = lt < c4 ? ease((lt - c3) / .3) * 1.75 : 1.75 * (1 - sstep(c4 + .25, c4 + .62, lt)); room(T, { f: 1, sm: 2.5, door: op, bud: false }); hallL.intensity = 40;
    const x = lerp(5.9, 7.75, ease((lt - c3) / 1.0)); const shut = lt > c4 + .6; pose(hero, lt < c3 + 1.0 ? "walk" : "stand", T, {}); P(hero, x, .55, Math.PI / 2 - .1); if (lt > c4) { hero.arms[1].rotation.set(shut ? 0 : 1.1, 0, .25); } face(hero, lt < c4 ? "neutral" : "smug", T); look(hero, .1, 0);
    const k = ease((lt - c3) / (dur - c3)); shk = lt > c4 + .6 && lt < c4 + .8 ? .03 : 0; cm([lerp(12.9, 12.3, k), 1.9, .9], [6.6, 1.25, .1], T); return anchors(hero);
  },
  out(lt, T, s, dur) {
    shk = 0; const c1 = .68, c2 = 1.45;
    if (lt < c1) { const k = lt / c1; yard(T, { door: -1.9, truck: false }); pose(hero, "sprint", T, { k: .8 }); P(hero, HX + .1 * k, lerp(-5.6, -3.4, k), .1); face(hero, "shock", T); look(hero, 0, 0); pose(bud, "sprint", T + .2, { k: .7 }); P(bud, HX - .1, lerp(-7.4, -5.2, k), 0); face(bud, "scared", T);
      cm([HX + 1.2, 1.9, lerp(2.4, 2.8, k)], [HX + .1, 1.35, -5], T); return anchors(hero); }
    if (lt < c2) { const k = ease((lt - c1) / (c2 - c1)); yard(T, { truck: false }); pose(hero, "stand", T, {}); P(hero, -.1, .2, .1); hero.arms[1].rotation.set(-1.5, 0, .1); hero.arms[0].rotation.set(0, 0, -.3); face(hero, "angry", T); look(hero, 0, 0); pose(bud, "mug", T, {}); P(bud, -1.35, -.5, .25); face(bud, "neutral", T);
      cm([.3, 2.3, lerp(7.8, 7.1, k)], [.15, 1.35, 0], T); return anchors(hero); }
    const k = ease((lt - c2) / (dur - c2)); yard(T, { truck: false, phone: true }); pose(hero, "stand", T, {}); P(hero, -.1, .2, .1); hero.arms[1].rotation.set(-.3, 0, 2.95); phone.rotation.set(0, 0, 0); hero.head.rotation.z = -.12; face(hero, "neutral", T); talk(hero, T); look(hero, .1, 0);
    pose(bud, "mug", T, {}); P(bud, -1.15, -.6, .3); face(bud, "sad", T); look(bud, .3, .2);
    const h = wp(hero.head); cm([h.x + .7, h.y + .3, h.z + lerp(4.9, 4.3, k)], [h.x - .1, h.y - .35, h.z], T); return anchors(hero);
  },
  end(lt, T, s, dur) {
    shk = 0; const c1 = 1.05, c2 = 2.0, c0 = s[1];
    const putP = (x, y, z, ry, open) => { pres.position.set(x, y, z); pres.rotation.set(0, ry, 0); const o = clamp(open); lid.position.set(o * .55, .5 + 1.5 * Math.sin(o * 2.2), -o * .5); lid.rotation.set(-o * 2, 0, -o * 2.4); sockP.position.y = lerp(-.15, .42, ease(o)); sockP.visible = o > .02; };
    if (lt < c1) { const k = lt / c1, x = lerp(2.6, .95, ease(k)); yard(T, { ff: true, pres: true }); pose(ff, k < .85 ? "walk" : "stand", T, {}); P(ff, x, .1, -.75); ff.arms[0].rotation.set(-1.25, 0, .25); ff.arms[1].rotation.set(-1.25, 0, -.25); face(ff, "neutral", T); look(ff, -.4, 0); putP(x - .45, .95, .62, -.75, 0);
      pose(hero, "hold", T, {}); P(hero, -.75, .1, .5); face(hero, "happy", T); look(hero, .8, 0); pose(bud, "mug", T, {}); P(bud, -1.75, -.7, .45); face(bud, "happy", T); look(bud, .8, 0);
      cm([.3, 2.4, lerp(8.4, 7.7, k)], [.05, 1.35, 0], T); return anchors(hero); }
    if (lt < c0) { const op = clamp((lt - c2 + .05) / .3), k = (lt - c1) / (c0 - c1); yard(T, { ff: false, pres: true }); pose(hero, "hold", T, {}); hero.arms[0].rotation.set(-1.1, 0, .2); hero.arms[1].rotation.set(-1.1, 0, -.2); P(hero, 0, 0, 0); pose(bud, "mug", T, {}); P(bud, -1.35, -.9, .3); face(bud, lt < c2 ? "happy" : "shock", T); look(bud, .7, -.3);
      hero.head.rotation.x = .12; face(hero, lt < c2 ? "happy" : "neutral", T); look(hero, 0, lt < c2 + .35 ? -.9 : .1); putP(0, .72, .78, 0, op);
      cm([.55, 2.2, lerp(5.6, 4.9, k)], [-.05, 1.4, .1], T); return anchors(hero); }
    const v = lt - c0, wv = () => { pose(hero, "wave", T, {}); hero.arms[1].rotation.z = 2.92 + .16 * Math.sin(T * 9); }; yard(T, { ff: true, socks: true });        // CTA: he's wearing them. With flip-flops. Best gift ever
    pose(ff, "stand", T, {}); P(ff, 1.6, -.7, -.3); face(ff, "happy", T); look(ff, -.6, -.2); pose(bud, "mug", T, {}); P(bud, -1.35, -.4, .3); face(bud, "smug", T); look(bud, .6, -.5); pose(hero, "stand", T, {}); P(hero, .1, .3, .05); mbox.visible = true;
    if (v < 1.9) { const k = v / 1.9; hero.legs[1].rotation.set(-.75 + .12 * Math.sin(T * 6), 0, .1); face(hero, "smug", T); look(hero, 0, -.8); cm([.4, 2.7, lerp(10.2, 9.6, k)], [.05, 2.55, 0], T); return anchors(hero); }
    if (v < 3.4) { const k = (v - 1.9) / 1.5; hero.legs[0].rotation.z = -.08; hero.legs[1].rotation.set(0, .3 * Math.sin(T * 9), .08); face(hero, "smug", T); cm([lerp(.8, .5, k), 1.15, lerp(3.5, 3.2, k)], [.08, .38, .3], T); return anchors(hero); }   // the socks, up close
    if (v < 5.0) { const k = (v - 3.4) / 1.6; wv(); face(hero, "happy", T); const h = wp(hero.head); cm([h.x + .5, h.y + .5, h.z + lerp(5.8, 5.4, k)], [h.x - .15, h.y + .55, h.z], T); return anchors(hero); }
    const k = ease((v - 5) / 2.7); wv(); face(hero, "smug", T); cm([lerp(.5, .3, k), 2.9, lerp(10.4, 11.4, k)], [.05, lerp(2.95, 3.1, k), 0], T); return anchors(hero);
  },
};
window.EP = { scenes: SCENES, sceneFor: id => CUR, interior: id => CUR === S };
window.ready = true;
