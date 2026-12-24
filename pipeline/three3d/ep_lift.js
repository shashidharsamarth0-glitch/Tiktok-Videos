// Episode: What if you got stuck in an elevator?  (needs core.js loaded first)  2026-12-24, Christmas Eve. Survival mode: stuck elevator.
// ONE world: a cutaway elevator SHAFT (group shaft, scrolls in y = the car "moving") with landing doors every FH units, and the CAR (fixed at y = 0, open
// towards the camera): x ±2.2, z −1.7…1.5, h 3.7, doors on the back wall, panel on the right wall, roof hatch, 5 cables. lift({...}) sets all shared state.
const S = new THREE.Scene(); S.background = new THREE.Color(0x10131f); S.fog = new THREE.Fog(0x10131f, 14, 34);
const hemi = new THREE.HemisphereLight(0xdfe6ff, 0x4a4458, 1.15); S.add(hemi);
const key = new THREE.DirectionalLight(0xfff0d8, 1.9); key.position.set(3, 6.5, 11); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
Object.assign(key.shadow.camera, { left: -8, right: 8, top: 10, bottom: -9, near: 1, far: 36 }); key.shadow.bias = -.0008; key.shadow.normalBias = .03; S.add(key); S.add(key.target);
const cabL = new THREE.PointLight(0xffd8a0, 14, 9, 1.8); cabL.position.set(0, 3.1, .5); S.add(cabL);
const B = (par, p, s, m, r) => mk(new THREE.BoxGeometry(...s), m, par, p, r || [0, 0, 0]);
const tex = (w, h, f) => { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), c); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

// ---------------------------------------------------------------- shaft
const FH = 5.2, shaft = grp(S), conc = mat(0x515a78), conc2 = mat(0x465070), steel = mat(0x9aa6bd, { roughness: .45 }), landM = mat(0xb9c4d6, { roughness: .4 }), WZ = -2.15;
const land = {};
for (let n = 2; n <= 12; n++) { const y = (n - 7) * FH, g = grp(shaft, [0, y, 0]);
  B(g, [-2.35, FH / 2, WZ], [2.7, FH, .3], n % 2 ? conc : conc2); B(g, [2.35, FH / 2, WZ], [2.7, FH, .3], n % 2 ? conc : conc2); B(g, [0, 2.8 + (FH - 2.8) / 2, WZ], [2, FH - 2.8, .3], n % 2 ? conc : conc2);
  for (const s of [-1, 1]) { B(g, [s * 3.75, FH / 2, -.4], [.3, FH, 3.6], conc2); B(g, [s * 1.06, 1.42, WZ + .17], [.12, 2.84, .08], mat(0xe0b052)); }
  B(g, [0, 2.88, WZ + .17], [2.24, .14, .08], mat(0xe0b052)); B(g, [0, -.07, WZ + .25], [7.2, .14, .3], mat(0xe8b23a));
  const dl = B(g, [-.5, 1.4, WZ], [1, 2.8, .12], landM), dr = B(g, [.5, 1.4, WZ], [1, 2.8, .12], landM); land[n] = [dl, dr]; if (n !== 7) B(g, [0, 1.4, WZ - .2], [2.1, 2.9, .05], conc2);
  const nt = tex(256, 256, x => { x.fillStyle = "#f2c94c"; x.font = "bold 210px serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(String(n), 128, 138); });
  for (const s of [-1, 1]) mk(new THREE.PlaneGeometry(1.3, 1.3), new THREE.MeshBasicMaterial({ map: nt, transparent: true }), g, [s * 2.55, 1.5, WZ + .17], [0, 0, 0], [1, 1, 1], false);
  const lamp = mk(new THREE.SphereGeometry(.12, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffc870 }), g, [-1.7, 3.6, WZ + .2], [0, 0, 0], [1, 1, 1], false); }
for (const s of [-1, 1]) { B(S, [s * 2.62, 4, -.3], [.12, 60, .3], steel); B(S, [s * 2.74, 4, -.3], [.1, 60, .55], steel); }

// lobby behind landing 7 (seen when the doors open)
const hall = grp(shaft, [0, 0, 0]); { const wp0 = mat(0xc9685a), fl = mat(0x8a5a3c);
  B(hall, [0, -.1, -5], [9, .2, 5.4], fl); B(hall, [0, 2.6, -7.4], [9, 5.4, .2], wp0); for (let i = -4; i <= 4; i++) B(hall, [i * .95, 2.6, -7.28], [.12, 5.4, .02], mat(0xd98274));
  const t = grp(hall, [1.15, 0, -6]); [[1.0, 1.1, .95], [.8, 1, 1.55], [.55, .9, 2.1]].forEach(([r, h, y]) => mk(new THREE.ConeGeometry(r, h, 8), mat(0x2f8a4a), t, [0, y, 0]));
  for (let i = 0; i < 22; i++) { const u = i / 22, c = [0xffd84a, 0xff5a4a, 0x6ac8ff][i % 3]; mk(new THREE.SphereGeometry(.06, 6, 5), new THREE.MeshBasicMaterial({ color: c }), t, [Math.cos(i * 2.4) * (1 - u) * .95, .55 + u * 1.8, Math.sin(i * 2.4) * (1 - u) * .95], [0, 0, 0], [1, 1, 1], false); }
  mk(new THREE.SphereGeometry(.13, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffe070 }), t, [0, 2.65, 0], [0, 0, 0], [1, 1, 1], false); }
const hallL = new THREE.PointLight(0xffd0a0, 0, 12, 1.4); hallL.position.set(0, 3.2, -4.4); S.add(hallL);

// ---------------------------------------------------------------- car
const car = grp(S), wood = mat(0xc28a52), wood2 = mat(0xa8713e), brass = mat(0xf0c04a, { roughness: .3, emissive: 0x5a3c00, emissiveIntensity: .4 }), shell = mat(0x6f7c98, { roughness: .5 }), dark = mat(0x22263a), CH = 3.7;
B(car, [0, -.12, -.1], [4.7, .24, 3.4], shell); B(car, [0, .012, -.1], [4.3, .03, 3.15], mat(0xa8323a)); B(car, [0, .03, -.1], [3.7, .02, 2.6], mat(0xc4454a));
for (const s of [-1, 1]) { B(car, [s * 1.6, CH / 2, -1.7], [1.24, CH, .12], wood); B(car, [s * 2.24, CH / 2, -.1], [.12, CH, 3.3], wood); B(car, [s * 2.31, CH / 2, -.1], [.06, CH + .1, 3.4], shell);
  B(car, [s * 1.6, .55, -1.62], [1.1, .9, .05], wood2); B(car, [s * 1.6, 1.22, -1.5], [1.2, .08, .08], brass); B(car, [s * 2.1, 1.22, -.9], [.08, .08, 1.2], brass); B(car, [s * 2.27, CH / 2, 1.56], [.2, CH + .3, .1], brass); B(car, [s * 1.02, 1.42, -1.62], [.1, 2.84, .06], brass); }
B(car, [0, 3.27, -1.7], [2, .86, .12], wood); B(car, [0, 2.86, -1.62], [2.1, .08, .06], brass);
const cdL = B(car, [-.5, 1.42, -1.72], [1, 2.84, .08], mat(0xd3dbe8, { roughness: .35 })), cdR = B(car, [.5, 1.42, -1.72], [1, 2.84, .08], mat(0xd3dbe8, { roughness: .35 })); B(cdL, [.47, 0, .05], [.03, 2.8, .02], dark); B(cdR, [-.47, 0, .05], [.03, 2.8, .02], dark);
// ceiling with a real hatch opening (x .1…1.3, z −.85….35), no shadow so the key light gets in
const CS = []; const cb = (p, s, m) => { const o = B(car, p, s, m || shell); o.castShadow = false; CS.push(o); };
cb([-1.12, CH + .08, -.1], [2.44, .16, 3.3]); cb([1.8, CH + .08, -.1], [1.0, .16, 3.3]); cb([.7, CH + .08, .95], [1.2, .16, 1.2]); cb([.7, CH + .08, -1.3], [1.2, .16, .9]);
const glow = B(car, [-1.1, CH - .02, .1], [1.5, .05, 1.3], new THREE.MeshBasicMaterial({ color: 0xfff0d0 })); glow.castShadow = false;
const hatch = grp(car, [1.3, CH + .18, -.25]); { const o = B(hatch, [-.6, 0, 0], [1.24, .08, 1.24], mat(0xf0a030)); o.castShadow = false; B(hatch, [-.95, .07, 0], [.12, .08, .4], dark).castShadow = false; }
// crosshead + cables + brakes that grab the rails
B(car, [0, CH + .75, -.5], [4.9, .22, .34], mat(0xe05a3a)); for (const s of [-1, 1]) B(car, [s * 2.4, CH / 2 + .3, -.5], [.12, CH + 1.1, .3], mat(0xe05a3a));
const cabs = []; for (let i = 0; i < 5; i++) { const m = mat(0xb8c2d2, { emissive: 0x7dffb0, emissiveIntensity: 0, transparent: true }); mk(new THREE.CylinderGeometry(.055, .055, 40, 8), m, car, [(i - 2) * .3, CH + 20.8, -.5]).castShadow = false; mk(new THREE.CylinderGeometry(.09, .09, .26, 8), brass, car, [(i - 2) * .3, CH + .95, -.5]); cabs.push(m); }
const brakes = []; for (const s of [-1, 1]) for (const y of [-.25, CH + .72]) { const m = mat(0xff4a3a, { emissive: 0xff2010, emissiveIntensity: .5 }); const g = grp(car, [s * 2.62, y, -.3]); B(g, [0, 0, .24], [.3, .34, .16], m); B(g, [0, 0, -.24], [.3, .34, .16], m); brakes.push(g); }
// vents (back wall, top corners) + drifting air
for (const s of [-1, 1]) { B(car, [s * 1.6, 3.2, -1.62], [.86, .52, .05], mat(0xe8edf4)); for (let i = 0; i < 4; i++) B(car, [s * 1.6, 3.03 + i * .115, -1.58], [.74, .045, .04], dark); }
const airP = []; for (let i = 0; i < 26; i++) { const g = grp(car), m = new THREE.MeshBasicMaterial({ color: 0xbfeaff, transparent: true, opacity: 0, depthWrite: false }); const c = new THREE.CatmullRomCurve3([0, 1, 2, 3, 4].map(k => new THREE.Vector3(Math.sin(k * 1.4) * .07, Math.cos(k * 1.4) * .05, k * .16))); mk(new THREE.TubeGeometry(c, 14, .022, 5), m, g, [0, 0, 0], [0, 0, 0], [1, 1, 1], false); airP.push({ g, m, s: i % 2 ? 1 : -1, ph: rnd(), dx: (rnd() - .5) * .7, dy: rnd(), sp: .7 + rnd() * .5 }); }
// floor display above the doors
const dC = document.createElement("canvas"); dC.width = 256; dC.height = 96; const dT = new THREE.CanvasTexture(dC); dT.colorSpace = THREE.SRGBColorSpace; let dLast = null;
function disp(s) { if (s === dLast) return; dLast = s; const x = dC.getContext("2d"); x.fillStyle = "#1a0a0a"; x.fillRect(0, 0, 256, 96); x.fillStyle = "#ff5a3a"; x.font = "bold 74px monospace"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(s, 128, 52); dT.needsUpdate = true; }
mk(new THREE.PlaneGeometry(1.1, .42), new THREE.MeshBasicMaterial({ map: dT }), car, [0, 3.24, -1.62], [0, 0, 0], [1, 1, 1], false);
// button panel on the right wall (faces −x)
const pan = grp(car, [2.15, 1.75, .25]); B(pan, [0, 0, 0], [.06, 1.5, .8], mat(0xe3e8f0, { roughness: .35 })); const alM = new THREE.MeshStandardMaterial({ color: 0xff3a2a, emissive: 0xff2010, emissiveIntensity: .4 });
for (let i = 0; i < 8; i++) mk(new THREE.CylinderGeometry(.075, .075, .05, 14), mat(0xfff6da, { emissive: 0xffc860, emissiveIntensity: i === 6 ? .9 : .15 }), pan, [-.04, .1 - Math.floor(i / 2) * .2, i % 2 ? .15 : -.15], [0, 0, Math.PI / 2]);
const alB = mk(new THREE.CylinderGeometry(.13, .13, .08, 18), alM, pan, [-.05, .32, 0], [0, 0, Math.PI / 2]); mk(new THREE.TorusGeometry(.17, .025, 6, 20), mat(0xf2c230), pan, [-.04, .32, 0], [0, Math.PI / 2, 0]);
for (let i = 0; i < 9; i++) mk(new THREE.CylinderGeometry(.024, .024, .03, 6), dark, pan, [-.035, .54 + Math.floor(i / 3) * .07, (i % 3 - 1) * .08], [0, 0, Math.PI / 2]);
const bellT = tex(128, 128, x => { x.font = "bold 92px sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "#fff"; x.beginPath(); x.arc(64, 56, 30, Math.PI, 0); x.lineTo(102, 90); x.lineTo(26, 90); x.fill(); x.beginPath(); x.arc(64, 98, 10, 0, 7); x.fill(); });
mk(new THREE.PlaneGeometry(.2, .2), new THREE.MeshBasicMaterial({ map: bellT, transparent: true }), alB, [0, .045, 0], [-Math.PI / 2, 0, -Math.PI / 2], [1, 1, 1], false);
// fairy lights: garland along the back wall top + down the front posts
const bulbs = [], BC = [0xff5a4a, 0xffd84a, 0x5ad07a, 0x5ab8ff]; { const cat = (x0, y0, z0, x1, y1, z1, n, sag) => { const pts = []; for (let i = 0; i <= n; i++) { const u = i / n; pts.push(new THREE.Vector3(lerp(x0, x1, u), lerp(y0, y1, u) - sag * 4 * u * (1 - u), lerp(z0, z1, u))); }
    mk(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, .014, 4), mat(0x1f5a34), car, [0, 0, 0], [0, 0, 0], [1, 1, 1], false); pts.forEach(p => { const m = new THREE.MeshBasicMaterial({ color: BC[bulbs.length % 4] }); mk(new THREE.SphereGeometry(.062, 8, 6), m, car, [p.x, p.y - .06, p.z], [0, 0, 0], [1, 1.3, 1], false); bulbs.push({ m, c: new THREE.Color(BC[bulbs.length % 4]) }); }); };
  cat(-2.15, 3.62, 1.52, 0, 3.62, 1.52, 9, .34); cat(0, 3.62, 1.52, 2.15, 3.62, 1.52, 9, .34); }

// ---------------------------------------------------------------- cast + props
const hero = makeChar(Object.assign({}, HERO_LOOK, { santaHat: true })), bud = makeChar(BUDDY_LOOK); S.add(hero.root); S.add(bud.root); bud.mug.visible = true;
const tech = makeChar({ skin: 0x9a6444, shirt: 0xff7a2a, hair: 0x1c1412, pants: 0x2f3a58, longSleeves: true, beanie: 0xffd23a, beanieBand: 0xffd23a }); S.add(tech.root);
for (const s of [-1, 1]) B(tech.torso, [s * .17, .4, .33], [.08, .66, .06], mat(0xf4f7c0, { emissive: 0xc8d060, emissiveIntensity: .5 })); B(tech.torso, [0, .2, .345], [.66, .09, .06], mat(0xf4f7c0, { emissive: 0xc8d060, emissiveIntensity: .5 }));
makePuffs(S);
function drum(par, p, r) { const g = grp(par, p); g.rotation.set(...r); mk(new THREE.SphereGeometry(.15, 10, 8), roast, g, [0, 0, 0], [0, 0, 0], [1, 1.35, 1]); mk(new THREE.CylinderGeometry(.04, .05, .3, 7), mat(0xf7ecd4), g, [0, .3, 0]); mk(new THREE.SphereGeometry(.065, 8, 6), mat(0xf7ecd4), g, [0, .46, 0], [0, 0, 0], [1.3, .8, 1]); return g; }
const roast = mat(0xc4702c, { roughness: .45, emissive: 0x3a1600, emissiveIntensity: .5 }), tk = grp(S), box = grp(S);
mk(new THREE.CylinderGeometry(.62, .5, .06, 18), mat(0xf4f1ea), tk, [0, .03, 0]); for (let i = 0; i < 9; i++) mk(new THREE.IcosahedronGeometry(.13, 0), mat(i % 3 ? 0x4aa85a : 0xe04a3a), tk, [Math.cos(i * .7) * .47, .1, Math.sin(i * .7) * .47], [i, i, 0]);
mk(new THREE.IcosahedronGeometry(.4, 2), roast, tk, [0, .36, 0], [0, 0, 0], [1.05, .8, .95]); for (const s of [-1, 1]) mk(new THREE.SphereGeometry(.13, 8, 6), roast, tk, [s * .38, .4, -.05], [0, 0, s * .5], [.7, 1.5, 1]);
const d1 = drum(tk, [-.24, .42, .3], [.75, 0, .35]), d2 = drum(tk, [.24, .42, .3], [.75, 0, -.35]);
B(box, [0, .24, 0], [1.25, .48, .8], mat(0x2f9a5c)); B(box, [0, .24, 0], [.16, .485, .81], mat(0xffd84a)); B(box, [0, .24, 0], [1.26, .485, .14], mat(0xffd84a));
const hD = drum(hero.arms[1], [0, -.78, .06], [1.5, 0, 0]), tD = drum(tech.arms[1], [0, -.78, .06], [1.5, 0, 0]);
const torch = grp(tech.arms[0], [0, -.74, .08]); mk(new THREE.CylinderGeometry(.07, .05, .3, 8), mat(0xffd23a), torch, [0, 0, .08], [Math.PI / 2, 0, 0]); mk(new THREE.CircleGeometry(.065, 12), new THREE.MeshBasicMaterial({ color: 0xffffff }), torch, [0, 0, .24], [0, 0, 0], [1, 1, 1], false);

let shk = 0;
const cm = (p, l, T) => { const a = shk * Math.sin(T * 71), b = shk * Math.sin(T * 53 + 1); camAt([p[0] + a, p[1] + b, p[2]], [l[0] + a, l[1] + b, l[2]]); };
const P = (C, x, z, ry, y) => { C.root.position.x = x; C.root.position.z = z; C.root.rotation.y = ry; if (y !== undefined) C.root.position.y += y; };
const talk = (C, T) => { const o = Math.sin(T * 17) > -.1; C.mouth.o.visible = o; C.mouth.flat.visible = !o; for (const k of ["smile", "sad"]) C.mouth[k].visible = false; };
const STUCK = 2.3;   // landing 7's floor this far above the car floor = stuck between 6 and 7
function lift(T, o = {}) {
  const sy = o.sy === undefined ? STUCK : o.sy; shaft.position.y = sy; const op = o.open || 0; cdL.position.x = -.5 - .93 * op; cdR.position.x = .5 + .93 * op; land[7][0].position.x = -.5 - .97 * op; land[7][1].position.x = .5 + .97 * op;
  hall.visible = op > 0; hallL.intensity = op * 45; disp(o.disp || "6 ½"); car.rotation.z = o.sway || 0;
  hatch.rotation.z = -(o.hatch || 0); const dim = o.dim || 0; cabL.intensity = 14 * (1 - dim * .75); hemi.intensity = lerp(1.15, .75, dim); key.intensity = lerp(1.9, 1.15, dim); cabL.color.set(dim > .5 ? 0xff9a7a : 0xffd8a0); glow.material.color.set(dim > .5 ? 0x7a5040 : 0xfff0d0);
  const br = o.brake || 0; brakes.forEach(g => { g.children[0].position.z = lerp(.36, .22, br); g.children[1].position.z = lerp(-.36, -.22, br); g.children[0].material.emissiveIntensity = .3 + br * .9; });
  const n = o.lit || 0; cabs.forEach((m, i) => { const on = o.one ? i === 2 : i < n; m.emissiveIntensity = on ? 1.1 : 0; m.color.set(on ? 0x9affc0 : 0xb8c2d2); m.opacity = o.one && i !== 2 ? .13 : 1; });
  const fl = o.fairy === undefined ? 1 : o.fairy; bulbs.forEach((b, i) => { const k = fl * (.55 + .45 * (Math.sin(T * 5 + i * 1.57) > 0 ? 1 : .2)); b.m.color.copy(b.c).multiplyScalar(.18 + .95 * k); });
  airP.forEach(a => { const u = (T * a.sp * .55 + a.ph) % 1; a.g.position.set(a.s * 1.6 + a.dx * (1 + u) - a.s * u * .9, 3.2 - u * (.6 + a.dy * 1.3) + (a.dy - .5) * .3, -1.5 + u * 2.6); a.g.rotation.set(.35, -a.s * .35, T * 2 + a.ph * 6); a.m.opacity = (o.air || 0) * Math.sin(u * Math.PI) * .9; });
  alM.emissiveIntensity = o.alarm ? 1.2 + .9 * Math.sin(T * 16) : .4; alB.position.x = o.alarm ? -.02 : -.05;
  box.visible = tk.visible = false; hD.visible = !!o.hd; tD.visible = !!o.td; d2.visible = !o.hd; d1.visible = !o.td; tech.root.visible = !!o.tech; torch.visible = !!o.torch; hero.root.visible = bud.root.visible = true; hero.root.rotation.set(0, 0, 0); bud.root.rotation.set(0, 0, 0); frost(bud, 0); puffs.forEach(g => g.visible = false);
}
const table = (y = 0) => { box.visible = tk.visible = true; box.position.set(0, 0, .75); tk.position.set(0, .48 + y, .75); tk.rotation.set(0, 0, 0); tk.scale.setScalar(1); };
// both seated either side of the present-table
function dinner(T, hf = "smug", bf = "happy") { table(); pose(hero, "sit", T, {}); P(hero, -1.2, .1, .3); face(hero, hf, T); look(hero, 0, 0); pose(bud, "sit", T, {}); P(bud, 1.2, .1, -.3); bud.arms[1].rotation.set(-1.35, 0, -.1); face(bud, bf, T); look(bud, 0, 0); }
const carry = T => { pose(hero, "hold", T, {}); hero.arms[0].rotation.set(-1.05, 0, .1); hero.arms[1].rotation.set(-1.05, 0, -.1); tk.visible = true; tk.scale.setScalar(.8); };
const tkAt = (x, y, z) => tk.position.set(x, y, z);

const SCENES = {
  hook(lt, T, s, dur) {
    shk = 0; const c1 = 1.0, c2 = 2.95; lift(T, { hd: true, sway: lt > c2 ? .012 * Math.sin(lt * 5) : 0 }); dinner(T);
    hero.arms[1].rotation.set(-.4, 0, 2.35 + .3 * Math.sin(T * 10));
    if (lt < c1) { const k = ease(lt / c1); cm([.25, 1.9, lerp(8.3, 7.5, k)], [0, .95, 0], T); return anchors(hero); }
    if (lt < c2) { const k = (lt - c1) / (c2 - c1); bud.arms[1].rotation.set(-1.9, 0, -.35); hero.arms[1].rotation.set(-1.95, 0, -.45 + .06 * Math.sin(T * 12)); face(hero, Math.sin(T * 14) > 0 ? "smug" : "neutral", T); look(hero, .7, 0); cm([lerp(-1.2, -.6, k), 1.75, lerp(6.5, 6.0, k)], [lerp(-.55, -.4, k), .85, .2], T); return anchors(hero); }
    const k = ease((lt - c2) / 1.1); shk = lt < c2 + .25 ? .04 : 0; face(hero, "neutral", T); cm([lerp(.6, 1.1, k), lerp(2.4, 3.2, k), lerp(8.5, 14.5, k)], [0, lerp(1.2, 1.35, k), -.3], T); return anchors(hero);
  },
  fall(lt, T, s, dur) {
    const j = .38, c1 = 1.35, c2 = s[1], c3 = 4.9, c4 = 6.15; shk = 0;
    if (lt < c1) { const stop = lt > j, q = lt - j; lift(T, { sy: stop ? STUCK + .22 * Math.exp(-q * 5) * Math.cos(q * 22) : STUCK + (j - lt) * 7, dim: stop ? 1 : 0, disp: stop ? "6 ½" : "6", fairy: stop ? .1 : 1 });
      const hop = stop ? .55 * Math.max(0, Math.sin(clamp(q / .42) * Math.PI)) : 0; carry(T); hero.root.position.y += hop; P(hero, -.75, .2, .15); pose(bud, stop && q < .5 ? "yell" : "mug", T, { y: hop * .8 }); P(bud, 1.05, -.1, -.2);
      tkAt(-.6, .98 + hop * 1.15, .92); tk.rotation.z = hop * .7; face(hero, stop ? "shock" : "happy", T); face(bud, stop ? "shock" : "happy", T); look(hero, stop ? .2 : .4, stop ? .9 : 0); look(bud, 0, stop ? .9 : 0); shk = stop ? .09 * Math.exp(-q * 5) : 0;
      cm([.5, 2.3, lerp(8.8, 8.3, lt / c1)], [.05, 1.15, 0], T); return anchors(hero); }
    if (lt < c2) { const k = (lt - c1) / (c2 - c1); lift(T, { dim: 1, fairy: .1 }); carry(T); P(hero, -.5, .2, .1); tkAt(-.42, .98, .95); hero.torso.rotation.z = .03 * Math.sin(T * 45); hero.head.rotation.x = .1; face(hero, "scared", T); look(hero, 0, k < .5 ? -1 : 0);
      pose(bud, "hugstill", T, {}); P(bud, .75, -.35, -.3); bud.torso.rotation.z = .04 * Math.sin(T * 50); face(bud, "scared", T); look(bud, 0, -.9);
      cm([.1, 2.35, lerp(5.6, 4.7, k)], [lerp(.05, -.1, k), 1.55, .1], T); return anchors(hero); }
    if (lt < c3) { const k = (lt - c2) / (c3 - c2), q = lt - c2; lift(T, { lit: Math.floor(clamp((q - .55) / 1.1) * 5.01), brake: ease((q - .2) / .3), dim: .4, fairy: .6 }); carry(T); P(hero, -.75, .2, .15); tkAt(-.6, .98, .92); pose(bud, "mug", T, {}); P(bud, 1.05, -.1, -.2); face(hero, "neutral", T); face(bud, "neutral", T);
      cm([lerp(3.2, 1.6, k), lerp(8.4, 7.4, k), lerp(9.5, 8.2, k)], [0, lerp(4.6, 5.0, k), -.5], T); return anchors(hero); }   // over the roof: the cables light up one by one
    if (lt < c4) { const k = ease((lt - c3) / (c4 - c3)); lift(T, { one: true, brake: 1, sway: .02 * Math.sin(lt * 4), dim: .2 }); carry(T); P(hero, -.75, .2, .15); tkAt(-.6, .98, .92); pose(bud, "pointup", T, {}); P(bud, 1.05, -.1, -.2); face(hero, "shock", T); look(hero, .3, 1); face(bud, "happy", T);
      cm([-.8, 3.4, lerp(13.0, 14.6, k)], [0, 2.3, -.3], T); return anchors(hero); }
    const k = (lt - c4) / (dur - c4); lift(T, { one: true, brake: 1 }); carry(T); P(hero, -.5, .2, .1); tkAt(-.42, .98, .95); face(hero, "smug", T); look(hero, .1, .8 - k); pose(bud, "stand", T, {}); P(bud, .85, -.35, -.25); face(bud, "happy", T); look(bud, -.7, -.5);
    cm([.4, 2.2, lerp(6.4, 5.9, k)], [.12, 1.35, .1], T); return anchors(hero);
  },
  air(lt, T, s, dur) {
    shk = 0; const c1 = 1.12, c2 = 2.3;
    if (lt < c1) { const k = lt / c1; lift(T, {}); pose(bud, "stand", T, {}); bud.mug.visible = true; bud.arms[0].rotation.set(-2.3, 0, 1.0); P(bud, .45, .4, -.05); frost(bud, clamp(k * 1.6)); face(bud, "scared", T); bud.mouth.o.visible = false; bud.mouth.flat.visible = true; bud.head.scale.set(1 + .09 * k, 1, 1 + .06 * k); bud.head.rotation.z = .05 * Math.sin(T * 40); look(bud, 0, .3);
      pose(hero, "shrug", T, {}); P(hero, -1.2, -.3, .4); face(hero, "neutral", T); look(hero, .9, 0); cm([.3, 2.2, lerp(6.0, 5.3, k)], [.05, 1.45, .1], T); return anchors(bud); }
    bud.head.scale.set(1, 1, 1);
    if (lt < c2) { const k = (lt - c1) / (c2 - c1); lift(T, { air: 1 }); pose(hero, "pointup", T, {}); P(hero, .55, -.5, .35); hero.arms[1].rotation.set(-.3, 0, 2.5); face(hero, "happy", T); look(hero, .8, .9); pose(bud, "stand", T, {}); P(bud, -.8, -.2, .5); face(bud, "shock", T); look(bud, .8, .9);
      cm([lerp(-.1, .2, k), 2.3, lerp(6.6, 5.9, k)], [.35, 1.85, -.8], T); return anchors(hero); }
    const k = (lt - c2) / (dur - c2); lift(T, { air: .8 }); puffs.forEach(g => g.visible = true); pose(hero, "stand", T, {}); P(hero, -.65, .3, .15); face(hero, "happy", T); look(hero, .6, 0); hero.torso.rotation.x = -.06; pose(bud, "stand", T, {}); P(bud, .7, .3, -.1); face(bud, "shock", T); look(bud, 0, 0); bud.head.rotation.x = -.12; const s0 = 1 + .04 * Math.sin(k * 6); bud.torso.scale.set(s0, 1, s0);
    cm([.1, 2.2, lerp(6.2, 5.8, k)], [.05, 1.4, .1], T); breath(bud, T, 1, 1.1); return anchors(bud);
  },
  escape(lt, T, s, dur) {
    shk = 0; const c1 = 1.28, c2 = s[1], c3 = 3.95; bud.torso.scale.set(1, 1, 1); bud.head.scale.set(1, 1, 1);
    if (lt < c1) { const k = lt / c1, pull = Math.sin(T * 20) * .05; lift(T, {}); cdR.position.x += .03 + .03 * Math.abs(Math.sin(T * 20)); pose(bud, "shove", T, {}); P(bud, -.62, -1.0, Math.PI / 2 - .45); bud.torso.rotation.x = -.15 + pull; bud.legs[0].rotation.x = -.5; bud.legs[1].rotation.x = .3; bud.head.rotation.set(0, -.55, 0); face(bud, "angry", T); look(bud, .5, 0); bud.m.skin.color.lerp(new THREE.Color(0xe0503a), .45 * k);
      pose(hero, "stand", T, {}); P(hero, 1.15, .1, -.25); hero.arms[0].rotation.set(-1.5, 0, -.2 + .4 * Math.sin(T * 13)); hero.head.rotation.y = .3 * Math.sin(T * 13); face(hero, "angry", T); look(hero, -.6, 0);
      cm([.4, 2.2, lerp(7.8, 7.0, k)], [.12, 1.3, -.4], T); return anchors(hero); }
    if (lt < c3) { const wide = lt >= c2, q = lt - c2, sy = wide ? STUCK - 1.25 * ease(q / .55) : STUCK; lift(T, { hatch: 1.9, sy, disp: wide ? "??" : "6 ½", dim: wide ? .5 : 0 });
      pose(bud, "stand", T, { y: 2.3 }); P(bud, .7, -.25, -.15); bud.arms[0].rotation.set(-.3, 0, -1.35); bud.arms[1].rotation.set(-.3, 0, 1.35); bud.legs[0].rotation.x = .5 * Math.sin(T * 13); bud.legs[1].rotation.x = -.5 * Math.sin(T * 13); face(bud, wide ? "scared" : "smug", T); look(bud, 0, wide ? .9 : 0);
      pose(hero, "catch", T, {}); P(hero, -.3, .15, .2); hero.arms[0].rotation.z = -.4; hero.arms[1].rotation.z = 2.35 + .08 * Math.sin(T * 15); face(hero, wide ? "shock" : "angry", T); look(hero, .3, 1);
      if (!wide) { const k = (lt - c1) / (c2 - c1); cm([-.3, 3.5, lerp(10.0, 9.2, k)], [.1, 2.1, 0], T); return anchors(hero); }
      shk = .1 * Math.exp(-q * 3); cm([1.5, 4.0, lerp(12.8, 12.0, ease(q))], [0, 2.3, -.3], T); return anchors(hero); }
    const k = (lt - c3) / (dur - c3), q = lt - c3; lift(T, { hatch: 1.9, sy: STUCK - 1.25 }); shk = .07 * Math.exp(-q * 6); pose(bud, "sit", T, {}); P(bud, .85, .25, -.2); bud.root.position.y += 1.2 * Math.max(0, 1 - q / .14); bud.arms[0].rotation.set(-.2, 0, -.6); bud.arms[1].rotation.set(-.2, 0, .6); bud.head.rotation.z = .16 * Math.sin(T * 7); face(bud, "sad", T); look(bud, -.6, .6);
    pose(hero, "stand", T, {}); P(hero, -.8, 0, .5); hero.arms[0].rotation.set(0, 0, -.9); hero.arms[1].rotation.set(-1.3, 0, .25 + .1 * Math.sin(T * 10)); face(hero, "angry", T); look(hero, .7, -.6);
    cm([.2, 2.3, lerp(7.7, 7.1, k)], [.05, 1.15, 0], T); return anchors(hero);
  },
  help(lt, T, s, dur) {
    shk = 0; const c1 = 1.0, c2 = s[1] - .05, c3 = 3.95;
    if (lt < c2) { const pr = lt > .42; lift(T, { alarm: pr }); pose(bud, "mug", T, {}); P(bud, -.75, -.5, .6); face(bud, "neutral", T); look(bud, .8, 0);
      pose(hero, "stand", T, {}); P(hero, 1.05, .15, Math.PI / 2 - .75); hero.head.rotation.y = -.3; hero.arms[1].rotation.set(0, 0, .12); const r = ease((lt - .1) / .3); hero.arms[0].rotation.set(-1.95 * r, 0, .3 * r); face(hero, "neutral", T); look(hero, .8, .1);
      if (lt < c1) { const k = lt / c1; cm([lerp(.0, .3, k), 2.35, lerp(4.6, 4.1, k)], [1.5, 1.75, .3], T); return anchors(hero); }
      const k = (lt - c1) / (c2 - c1); hero.arms[0].rotation.set(-.3, 0, -.15); hero.arms[1].rotation.set(-.8 + .2 * Math.sin(T * 9), 0, .4); hero.head.rotation.x = -.05; talk(hero, T); cm([lerp(-.9, -.6, k), 2.2, lerp(6.0, 5.4, k)], [.75, 1.45, .1], T); return anchors(hero); }
    const q = lt - c2; lift(T, { fairy: 1, alarm: true });
    if (lt < c3) { dinner(T, "neutral", "neutral"); const f = ease(q / .4); hero.root.position.y += .72 * (1 - f); bud.root.position.y += .72 * (1 - f); tk.position.y += .7 * (1 - ease((q - .15) / .3)); look(hero, .6, -.4); look(bud, -.6, -.4); cm([.3, 2.0, lerp(8.0, 7.4, q / 1.1)], [0, 1.0, 0], T); return anchors(hero); }
    dinner(T, "neutral", "neutral"); const k = (lt - c3) / (dur - c3); hero.head.rotation.z = .1; bud.head.rotation.z = -.12; hero.arms[0].rotation.set(-1.9, 0, .55); look(hero, .3 * Math.sin(lt * 4), .7); look(bud, -.5, -.7); cm([-.3, 1.9, lerp(6.3, 5.9, k)], [0, .95, .1], T); return anchors(hero);
  },
  end(lt, T, s, dur) {
    const c1 = .85, c2 = 1.5, c0 = s[1]; shk = 0; const open = ease((lt - .05) / .5);
    if (lt < c2) { lift(T, { sy: 0, open, tech: true, torch: true, disp: "7" }); dinner(T, "shock", "shock"); hero.root.rotation.y = 1.5; bud.root.rotation.y = -1.5; hero.head.rotation.y = .5; bud.head.rotation.y = -.5; look(hero, .8, .5); look(bud, -.8, .5);
      pose(tech, "stand", T, {}); P(tech, 0, lerp(-3.2, -2.3, ease(lt / .9)), 0); tech.arms[0].rotation.set(-1.4, 0, .05); tech.arms[1].rotation.set(0, 0, .3);
      if (lt < c1) { face(tech, "neutral", T); look(tech, 0, 0); const k = lt / c1; cm([.2, 2.2, lerp(8.8, 8.0, k)], [0, 1.15, -.4], T); return anchors(tech); }
      const k = (lt - c1) / (c2 - c1); face(tech, "shock", T); look(tech, 0, -1); tech.head.rotation.x = .1; const h = wp(tech.head); cm([.1, h.y + .3, h.z + lerp(5.4, 4.6, k)], [0, h.y - .25, h.z], T); return anchors(tech); }
    lift(T, { sy: 0, open: 1, tech: true, hd: true, td: true, disp: "7" }); dinner(T, "happy", "happy"); pose(tech, "sit", T, {}); P(tech, 0, -.55, 0, .12); tech.arms[0].rotation.set(-.6, 0, -.3); tech.arms[1].rotation.set(-1.7, 0, -.12 + .06 * Math.sin(T * 12)); face(tech, Math.sin(T * 15) > 0 ? "happy" : "neutral", T); look(tech, 0, 0);
    if (lt < c0) { const k = (lt - c2) / (c0 - c2); hero.root.rotation.y = .7; look(hero, .8, 0); look(bud, -.8, 0); cm([.2, 2.15, lerp(7.0, 6.4, k)], [0, .95, 0], T); return anchors(tech); }
    const v = lt - c0; hero.arms[0].rotation.set(-.3, 0, -2.6 - .25 * Math.sin(T * 9)); hero.arms[1].rotation.set(-1.0, 0, -.1);
    if (v < 1.7) { const k = v / 1.7; bud.arms[0].rotation.set(-.3, 0, -2.5 - .25 * Math.sin(T * 10)); cm([.4, 2.7, lerp(9.8, 9.2, k)], [0, 1.75, 0], T); return anchors(hero); }
    if (v < 3.3) { const k = (v - 1.7) / 1.6; hero.arms[1].rotation.set(-1.6, 0, -.3 + .1 * Math.sin(T * 12)); face(hero, "smug", T); look(hero, .4, 0); look(tech, -.6, 0); cm([lerp(-1.5, -1.1, k), 2.3, lerp(6.6, 6.2, k)], [-.5, 1.5, 0], T); return anchors(hero); }
    const k = ease((v - 3.3) / 3.2); bud.arms[0].rotation.set(-.3, 0, -2.5 - .25 * Math.sin(T * 10)); tech.arms[0].rotation.set(-.3, 0, -2.4 - .25 * Math.sin(T * 8)); cm([lerp(.3, -.9, k), 3.4, lerp(10.2, 15, k)], [0, lerp(1.9, 1.9, k), -.3], T); return anchors(hero);
  },
};
window.EP = { scenes: SCENES, sceneFor: id => S, interior: id => true };
window.ready = true;
