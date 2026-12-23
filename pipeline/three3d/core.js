// REUSABLE 3D CORE for every episode (load before ep_<slug>.js). Low-poly, original cast.
// Provides: renderer R, camera cam, helpers (mat, mk, grp, rnd, lerp, clamp, ease, sstep, camAt, proj, wp, anchors),
// the cast (makeChar + HERO_LOOK / BUDDY_LOOK presets, face, look, pose, frost), breath puffs (makePuffs + breath)
// and the renderAt dispatcher. An episode file must define:  window.EP = { scenes: {id: (lt,T,sents,dur)=>anchors},
//   sceneFor: id => THREE.Scene, interior: id => bool (true = opaque, no sky behind), beforeRender: (id)=>{} (optional) }
// 3D low-poly world + rigged characters for "What if you stepped outside at -40° in shorts?"
// Runs in headless Chromium (software WebGL). Python calls window.renderAt(sceneId, lt, T, sents, dur)
// and gets back screen-space anchors for 2D overlays. Original designs (no copied characters).
const W = 1080, H = 1920;
const R = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
R.setSize(W, H); R.setPixelRatio(1);
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
R.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(R.domElement);
const cam = new THREE.PerspectiveCamera(50, W / H, 0.1, 400);

// deterministic random
let _s = 12345; const rnd = () => ((_s = (_s * 16807) % 2147483647) / 2147483647);
const lerp = (a, b, k) => a + (b - a) * k, clamp = (x, a = 0, b = 1) => Math.min(Math.max(x, a), b);
const ease = x => { x = clamp(x); return 1 - Math.pow(1 - x, 3); };
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const mat = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, flatShading: true, roughness: 0.85, metalness: 0 }, o));
function mk(geo, m, parent, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1], shadow = true) {
  const o = new THREE.Mesh(geo, m); o.position.set(...p); o.rotation.set(...r); o.scale.set(...s);
  o.castShadow = shadow; o.receiveShadow = true; parent.add(o); return o;
}
const grp = (parent, p = [0, 0, 0]) => { const g = new THREE.Group(); g.position.set(...p); parent.add(g); return g; };


// ------------------------------------------------------------------ characters
function makeChar(o) {
  const C = { root: new THREE.Group(), m: {} };
  const skinM = mat(o.skin), shirtM = mat(o.shirt), hairM = mat(o.hair), legM = o.bareLegs ? skinM : mat(o.pants);
  C.m.skin = skinM; C.m.hair = hairM; C.skin0 = new THREE.Color(o.skin); C.hair0 = new THREE.Color(o.hair);
  const hipsY = 0.8; C.hipsY = hipsY;
  C.legs = []; C.toes = [];
  const toeM = mat(o.skin, { emissive: 0xff2020, emissiveIntensity: 0 }); C.m.toe = toeM;
  for (const s of [-1, 1]) {
    const p = grp(C.root, [s * 0.17, hipsY, 0]); C.legs.push(p);
    mk(new THREE.CylinderGeometry(0.095, 0.085, 0.78, 7), legM, p, [0, -0.39, 0]);
    if (o.shorts) mk(new THREE.CylinderGeometry(0.15, 0.14, 0.3, 7), mat(o.shorts), p, [0, -0.12, 0]);
    if (o.flipflops) {
      mk(new THREE.BoxGeometry(0.2, 0.04, 0.36), mat(0x3e8ee8), p, [0, -0.8, 0.07]);
      mk(new THREE.BoxGeometry(0.17, 0.06, 0.2), skinM, p, [0, -0.75, 0.05]);
      C.toes.push(mk(new THREE.SphereGeometry(0.07, 8, 6), toeM, p, [0, -0.75, 0.18], [0, 0, 0], [1.2, 0.6, 1]));
    } else mk(new THREE.BoxGeometry(0.2, 0.12, 0.34), mat(0x2a2a33), p, [0, -0.78, 0.06]);
  }
  if (o.shorts) mk(new THREE.CylinderGeometry(0.36, 0.33, 0.28, 8), mat(o.shorts), C.root, [0, hipsY - 0.02, 0]);
  const torso = grp(C.root, [0, hipsY, 0]); C.torso = torso;
  mk(new THREE.CylinderGeometry(0.33, 0.37, 0.74, 8), shirtM, torso, [0, 0.37, 0]);
  if (o.scarf) { mk(new THREE.TorusGeometry(0.27, 0.09, 6, 10), mat(o.scarf), torso, [0, 0.74, 0], [Math.PI / 2, 0, 0]);
    mk(new THREE.BoxGeometry(0.14, 0.4, 0.06), mat(o.scarf), torso, [0.12, 0.5, 0.33], [0, 0, 0.15]); }
  C.arms = [];
  for (const s of [-1, 1]) {
    const p = grp(torso, [s * 0.42, 0.66, 0]); C.arms.push(p);
    mk(new THREE.CylinderGeometry(0.11, 0.1, 0.3, 7), shirtM, p, [0, -0.13, 0]);
    mk(new THREE.CylinderGeometry(0.075, 0.07, o.longSleeves ? 0.01 : 0.36, 7), skinM, p, [0, -0.45, 0]);
    if (o.longSleeves) mk(new THREE.CylinderGeometry(0.1, 0.09, 0.36, 7), shirtM, p, [0, -0.45, 0]);
    mk(new THREE.IcosahedronGeometry(0.1, 1), skinM, p, [0, -0.68, 0]);
  }
  const head = grp(torso, [0, 0.76, 0]); C.head = head;
  mk(new THREE.IcosahedronGeometry(0.5, 1), skinM, head, [0, 0.42, 0], [0, 0, 0], [1, 0.95, 0.92]);
  const nose = mk(new THREE.IcosahedronGeometry(0.075, 0), skinM.clone(), head, [0, 0.36, 0.48]); C.nose = nose; C.nose0 = new THREE.Color(o.skin);
  C.icicles = [];
  for (let i = 0; i < 4; i++) { const ic = mk(new THREE.ConeGeometry(0.018, 0.11, 4), mat(0xd8f2ff, { emissive: 0x88c8ff, emissiveIntensity: 0.4 }), head, [-0.045 + i * 0.03, 0.27, 0.49], [Math.PI, 0, 0]); ic.visible = false; C.icicles.push(ic); }
  // eyes / pupils / brows
  C.pupils = []; C.brows = [];
  const eyeW = mat(0xffffff, { roughness: 0.3, flatShading: false }), eyeK = mat(0x111118, { roughness: 0.2, flatShading: false });
  for (const s of [-1, 1]) {
    mk(new THREE.SphereGeometry(0.135, 16, 12), eyeW, head, [s * 0.17, 0.5, 0.37], [0, 0, 0], [1, 1.12, 0.7], false);
    C.pupils.push(mk(new THREE.SphereGeometry(0.06, 12, 10), eyeK, head, [s * 0.17, 0.5, 0.465], [0, 0, 0], [1, 1, 0.6], false));
    C.brows.push(mk(new THREE.BoxGeometry(0.17, 0.035, 0.04), hairM, head, [s * 0.17, 0.7, 0.42]));
  }
  if (o.glasses) {
    const gm = mat(0x1d1d24, { flatShading: false });
    C.m.lens = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.08, roughness: 0.1 });
    for (const s of [-1, 1]) { mk(new THREE.TorusGeometry(0.155, 0.02, 6, 18), gm, head, [s * 0.17, 0.5, 0.48], [0, 0, 0], [1, 1, 1], false);
      mk(new THREE.CircleGeometry(0.15, 18), C.m.lens, head, [s * 0.17, 0.5, 0.485], [0, 0, 0], [1, 1, 1], false); }
    mk(new THREE.BoxGeometry(0.06, 0.02, 0.02), gm, head, [0, 0.52, 0.49]);
  }
  // mouth shapes
  const mk0 = mat(0x2a0f12, { flatShading: false }); C.mouth = {};
  C.mouth.o = mk(new THREE.SphereGeometry(0.1, 14, 10), mk0, head, [0, 0.2, 0.43], [0, 0, 0], [1, 1.15, 0.45], false);
  C.mouth.smile = mk(new THREE.TorusGeometry(0.11, 0.026, 6, 14, Math.PI), mk0, head, [0, 0.25, 0.45], [0, 0, Math.PI], [1, 1, 1], false);
  C.mouth.sad = mk(new THREE.TorusGeometry(0.1, 0.024, 6, 14, Math.PI), mk0, head, [0, 0.16, 0.45], [0, 0, 0], [1, 1, 1], false);
  C.mouth.flat = mk(new THREE.BoxGeometry(0.18, 0.028, 0.03), mk0, head, [0, 0.21, 0.45], [0, 0, 0], [1, 1, 1], false);
  // cheeks
  for (const s of [-1, 1]) mk(new THREE.CircleGeometry(0.07, 12), new THREE.MeshBasicMaterial({ color: 0xff8a8a, transparent: true, opacity: 0.45 }), head, [s * 0.3, 0.32, 0.405], [0, s * 0.5, 0], [1, 0.7, 1], false);
  // hair / hat
  if (o.tuft) {
    mk(new THREE.IcosahedronGeometry(0.5, 1), hairM, head, [0, 0.62, -0.06], [0.2, 0, 0], [1.03, 0.55, 0.98]);
    for (let i = 0; i < 3; i++) mk(new THREE.IcosahedronGeometry(0.16, 0), hairM, head, [-0.14 + i * 0.14, 0.86, 0.22], [rnd(), rnd(), rnd()], [1, 0.8, 1]);
  }
  if (o.beanie) {
    mk(new THREE.SphereGeometry(0.52, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(o.beanie), head, [0, 0.58, -0.02], [0, 0, 0], [1, 0.9, 1]);
    mk(new THREE.CylinderGeometry(0.53, 0.53, 0.14, 14), mat(o.beanieBand), head, [0, 0.6, -0.02]);
    mk(new THREE.IcosahedronGeometry(0.13, 1), mat(o.beanieBand), head, [0, 1.07, -0.02]);
  }
  if (o.santaHat) { // floppy red cone hat with a white fur band + pompom (sits over the hair)
    const red = mat(0xd42a2a), fur = mat(0xfaf6ee, { roughness: 1 }); C.hat = grp(head, [0, 0.78, -0.02]);
    mk(new THREE.ConeGeometry(0.5, 0.95, 10), red, C.hat, [0.12, 0.42, -0.05], [-0.25, 0, -0.45]);
    mk(new THREE.TorusGeometry(0.47, 0.1, 6, 16), fur, C.hat, [0, 0.02, 0], [Math.PI / 2, 0, 0]);
    mk(new THREE.IcosahedronGeometry(0.14, 1), fur, C.hat, [0.47, 0.75, -0.2]);
  }
  if (o.mug) { C.mug = grp(C.arms[1], [0, -0.72, 0.12]);
    mk(new THREE.CylinderGeometry(0.11, 0.1, 0.22, 12), mat(0xf0ece4, { flatShading: false }), C.mug, [0, 0.05, 0]);
    mk(new THREE.CylinderGeometry(0.095, 0.095, 0.01, 12), mat(0x6b3a22), C.mug, [0, 0.15, 0]); C.mug.visible = false; }
  return C;
}
// Cartoon cat with the SAME rig as makeChar (root/torso/head/arms/legs/pupils/brows/mouth), so pose(), face(),
// look() and anchors() all work on it. Upright chibi cat: big head, ears, muzzle, whiskers, striped tail (C.tail
// segments: wag with catTail), optional round glasses + shorts (the hero turned into a cat), C.spikes = frazzled fur.
function makeCat(o) {
  const C = { root: new THREE.Group(), m: {}, cat: true };
  const fur = mat(o.fur), belly = mat(o.belly), stripe = mat(o.stripe), pink = mat(0xf29aa6);
  C.m.skin = fur; C.m.hair = stripe; C.skin0 = new THREE.Color(o.fur); C.hair0 = new THREE.Color(o.stripe);
  const hipsY = 0.42; C.hipsY = hipsY; C.legs = []; C.toes = [];
  for (const s of [-1, 1]) {
    const p = grp(C.root, [s * 0.21, hipsY, 0.02]); C.legs.push(p);
    mk(new THREE.SphereGeometry(0.2, 10, 8), fur, p, [0, -0.12, 0], [0, 0, 0], [1, 1.2, 1.25]);
    C.toes.push(mk(new THREE.SphereGeometry(0.13, 10, 8), belly, p, [0, -0.35, 0.1], [0, 0, 0], [1, 0.55, 1.5]));
  }
  if (o.shorts) mk(new THREE.CylinderGeometry(0.37, 0.4, 0.26, 10), mat(o.shorts), C.root, [0, hipsY + 0.03, 0]);
  const torso = grp(C.root, [0, hipsY, 0]); C.torso = torso;
  mk(new THREE.SphereGeometry(0.4, 12, 10), fur, torso, [0, 0.3, 0], [0, 0, 0], [0.95, 1.05, 0.85]);
  mk(new THREE.SphereGeometry(0.3, 12, 10), belly, torso, [0, 0.3, 0.17], [0, 0, 0], [0.85, 1.0, 0.55]);
  for (let i = 0; i < 3; i++) mk(new THREE.BoxGeometry(0.5, 0.05, 0.3), stripe, torso, [0, 0.18 + i * 0.16, -0.2], [0.3, 0, 0], [1, 1, 1], false);
  C.arms = [];
  for (const s of [-1, 1]) {
    const p = grp(torso, [s * 0.3, 0.52, 0.05]); C.arms.push(p);
    mk(new THREE.CylinderGeometry(0.08, 0.075, 0.4, 7), fur, p, [0, -0.19, 0]);
    mk(new THREE.IcosahedronGeometry(0.1, 1), belly, p, [0, -0.41, 0]);
  }
  // tail: chain of segments rising behind
  C.tail = []; let prev = grp(torso, [0, 0.08, -0.3]); prev.rotation.x = -1.0;
  for (let i = 0; i < 7; i++) { const g = grp(prev, [0, i ? 0.13 : 0, 0]); C.tail.push(g);
    mk(new THREE.SphereGeometry(0.085 - i * 0.004, 8, 6), i % 2 && i > 3 ? stripe : fur, g, [0, 0.07, 0], [0, 0, 0], [1, 1.3, 1]); prev = g; }
  const head = grp(torso, [0, 0.62, 0]); C.head = head;
  mk(new THREE.IcosahedronGeometry(0.5, 1), fur, head, [0, 0.42, 0], [0, 0, 0], [1.1, 0.92, 0.92]);
  mk(new THREE.SphereGeometry(0.2, 12, 10), belly, head, [0, 0.25, 0.36], [0, 0, 0], [1.35, 0.85, 0.75]);
  const nose = mk(new THREE.SphereGeometry(0.055, 10, 8), pink.clone(), head, [0, 0.33, 0.5], [0, 0, 0], [1.2, 0.8, 0.8]); C.nose = nose; C.nose0 = new THREE.Color(0xf29aa6);
  C.icicles = [];
  for (const s of [-1, 1]) {
    mk(new THREE.ConeGeometry(0.17, 0.34, 4), fur, head, [s * 0.32, 0.86, -0.02], [0, Math.PI / 4, -s * 0.38]);
    mk(new THREE.ConeGeometry(0.1, 0.22, 4), pink, head, [s * 0.31, 0.84, 0.05], [0, Math.PI / 4, -s * 0.38], [1, 1, 1], false);
    for (let k = 0; k < 3; k++) mk(new THREE.BoxGeometry(0.34, 0.012, 0.012), mat(0x3a2a22), head, [s * 0.4, 0.24 + (k - 1) * 0.05, 0.42], [0, 0, s * (k - 1) * 0.16], [1, 1, 1], false);
  }
  for (let i = -1; i <= 1; i++) mk(new THREE.BoxGeometry(0.05, 0.17, 0.06), stripe, head, [i * 0.11, 0.8, 0.3], [-0.5, 0, i * -0.2], [1, 1, 1], false);
  C.pupils = []; C.brows = [];
  const eyeW = mat(0xffffff, { roughness: 0.3, flatShading: false }), eyeK = mat(0x111118, { roughness: 0.2, flatShading: false });
  for (const s of [-1, 1]) {
    mk(new THREE.SphereGeometry(0.14, 16, 12), eyeW, head, [s * 0.17, 0.5, 0.37], [0, 0, 0], [1, 1.15, 0.7], false);
    C.pupils.push(mk(new THREE.SphereGeometry(0.065, 12, 10), eyeK, head, [s * 0.17, 0.5, 0.465], [0, 0, 0], [1, 1, 0.6], false));
    C.brows.push(mk(new THREE.BoxGeometry(0.17, 0.035, 0.04), stripe, head, [s * 0.17, 0.7, 0.42]));
  }
  if (o.glasses) {
    const gm = mat(0x1d1d24, { flatShading: false });
    C.m.lens = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.08, roughness: 0.1 });
    for (const s of [-1, 1]) { mk(new THREE.TorusGeometry(0.16, 0.02, 6, 18), gm, head, [s * 0.17, 0.5, 0.48], [0, 0, 0], [1, 1, 1], false);
      mk(new THREE.CircleGeometry(0.155, 18), C.m.lens, head, [s * 0.17, 0.5, 0.485], [0, 0, 0], [1, 1, 1], false); }
    mk(new THREE.BoxGeometry(0.06, 0.02, 0.02), gm, head, [0, 0.52, 0.49]);
  }
  const mk0 = mat(0x2a0f12, { flatShading: false }); C.mouth = {};
  C.mouth.o = mk(new THREE.SphereGeometry(0.08, 14, 10), mk0, head, [0, 0.18, 0.5], [0, 0, 0], [1, 1.15, 0.45], false);
  C.mouth.smile = mk(new THREE.TorusGeometry(0.09, 0.022, 6, 14, Math.PI), mk0, head, [0, 0.23, 0.51], [0, 0, Math.PI], [1, 1, 1], false);
  C.mouth.sad = mk(new THREE.TorusGeometry(0.08, 0.022, 6, 14, Math.PI), mk0, head, [0, 0.15, 0.51], [0, 0, 0], [1, 1, 1], false);
  C.mouth.flat = mk(new THREE.BoxGeometry(0.15, 0.025, 0.03), mk0, head, [0, 0.19, 0.51], [0, 0, 0], [1, 1, 1], false);
  for (const s of [-1, 1]) mk(new THREE.CircleGeometry(0.07, 12), new THREE.MeshBasicMaterial({ color: 0xff8a8a, transparent: true, opacity: 0.45 }), head, [s * 0.33, 0.33, 0.41], [0, s * 0.5, 0], [1, 0.7, 1], false);
  // frazzled fur (after a near miss): spikes all over the head + body, hidden by default
  C.spikes = grp(C.root); C.spikes.visible = false;
  for (let i = 0; i < 22; i++) { const a = i * 2.4, b = (i % 7) / 7 * Math.PI * 0.9 + 0.1, onHead = i < 13;
    const c = onHead ? new THREE.Vector3(0, hipsY + 0.62 + 0.42, 0) : new THREE.Vector3(0, hipsY + 0.3, 0), r = onHead ? 0.48 : 0.36;
    const d = new THREE.Vector3(Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a) * 0.8);
    if (d.z > 0.5 && onHead && d.y < 0.6) continue;
    const sp = mk(new THREE.ConeGeometry(0.06, 0.24, 4), fur, C.spikes, c.clone().addScaledVector(d, r + 0.08).toArray());
    sp.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); }
  return C;
}
function catTail(C, t, amp = 0.25, sp = 3) { C.tail.forEach((g, i) => { g.rotation.x = -0.18 + amp * 0.3 * Math.sin(t * sp + i * 0.6); g.rotation.z = amp * Math.sin(t * sp - i * 0.5); }); }
// make any character a translucent "ghost" (lost a life, haunting...) — call once on a fresh makeChar/makeCat
function ghostify(C, color = 0xdff2ff) {
  const gm = new THREE.MeshStandardMaterial({ color, emissive: 0x8fc8ff, emissiveIntensity: 0.45, transparent: true, opacity: 0.55, depthWrite: false, roughness: 0.6 });
  C.root.traverse(o => { if (o.isMesh && !C.pupils.includes(o)) { o.material = gm; o.castShadow = false; } }); C.m.ghost = gm;
  C.halo = mk(new THREE.TorusGeometry(0.3, 0.04, 8, 24), mat(0xffd84a, { emissive: 0xffc020, emissiveIntensity: 0.9 }), C.head, [0, 1.02, -0.05], [Math.PI / 2, 0, 0], [1, 1, 1], false);
  return C;
}
const CAT_HERO_LOOK = { fur: 0xe8893a, belly: 0xfbf3e6, stripe: 0xb4561c, shorts: 0xe23b3b, glasses: true };   // the hero as a ginger cat

function face(C, f, T) {
  for (const k in C.mouth) C.mouth[k].visible = false;
  const m = { happy: "smile", smug: "smile", shock: "o", scared: "o", sad: "sad", neutral: "flat", angry: "sad" }[f] || "flat";
  C.mouth[m].visible = true;
  C.mouth.o.scale.set(f === "scared" ? 0.7 : 1, f === "scared" ? 0.8 : 1.15 + 0.08 * Math.sin(T * 9), 0.45);
  C.mouth.smile.scale.set(f === "smug" ? 0.75 : 1, f === "smug" ? 0.6 : 1, 1); C.mouth.smile.position.x = f === "smug" ? 0.05 : 0;
  const br = { happy: [0.72, 0], smug: [0.7, -0.25], shock: [0.79, 0], scared: [0.74, 0.35], sad: [0.69, 0.3], neutral: [0.7, 0] }[f] || [0.7, 0];
  C.brows.forEach((b, i) => { const s = i ? 1 : -1; b.position.y = br[0]; b.rotation.z = f === "smug" ? (i ? -0.25 : 0.05) : -s * br[1];
    if (f === "angry") { b.position.y = 0.66; b.rotation.z = s * 0.38; } });
  const big = f === "shock" ? 1.2 : f === "scared" ? 0.85 : 1;
  C.pupils.forEach(p => p.scale.set(big, big, 0.6));
}
function look(C, x, y) { C.pupils.forEach((p, i) => { p.position.x = (i ? 1 : -1) * 0.17 + x * 0.05; p.position.y = 0.5 + y * 0.05; }); }
function pose(C, name, t, opt = {}) {
  const A = C.arms, L = C.legs; let bob = 0;
  A.forEach(a => a.rotation.set(0, 0, 0)); L.forEach(l => l.rotation.set(0, 0, 0)); C.torso.rotation.set(0, 0, 0); C.head.rotation.set(0, 0, 0);
  const out = (i, z) => (A[i].rotation.z = (i ? 1 : -1) * z);
  if (name === "stand") { out(0, 0.12); out(1, 0.12); C.head.rotation.z = 0.04 * Math.sin(t * 1.3); }
  if (name === "walk" || name === "trudge") {
    const sp = name === "walk" ? 7 : 4.5, a = name === "walk" ? 0.55 : 0.35, s = Math.sin(t * sp);
    L[0].rotation.x = s * a; L[1].rotation.x = -s * a; A[0].rotation.x = -s * a * 0.8; A[1].rotation.x = s * a * 0.8;
    out(0, 0.1); out(1, 0.1); bob = Math.abs(Math.cos(t * sp)) * 0.05;
    if (name === "trudge") { C.torso.rotation.x = 0.3; C.head.rotation.x = -0.25; }
  }
  if (name === "hug") { // arms wrapped around body, shivering
    A[0].rotation.set(-1.25, 0, 0.75); A[1].rotation.set(-1.25, 0, -0.75); C.torso.rotation.x = 0.08;
    const s = Math.sin(t * 7); L[0].rotation.x = s * 0.35; L[1].rotation.x = -s * 0.35; bob = Math.abs(Math.cos(t * 7)) * 0.04;
  }
  if (name === "hugstill") { A[0].rotation.set(-1.25, 0, 0.75); A[1].rotation.set(-1.25, 0, -0.75); C.torso.rotation.x = 0.08; }
  if (name === "wave") { out(0, 0.12); A[1].rotation.z = 2.5 + 0.35 * Math.sin(t * 9); }
  if (name === "point") { out(0, 0.15); A[1].rotation.x = -1.45; A[1].rotation.z = 0.1; }
  if (name === "shrug") { A[0].rotation.set(-0.5, 0, -0.95); A[1].rotation.set(-0.5, 0, 0.95); C.head.rotation.z = 0.18; }
  if (name === "throw") { const k = opt.k || 0; A[1].rotation.x = lerp(0.6, -2.3, ease(k)); out(0, 0.15); }
  if (name === "mug") { out(0, 0.12); A[1].rotation.x = -1.25; A[1].rotation.z = 0.25; }
  if (name === "sit") { L[0].rotation.x = -1.5; L[1].rotation.x = -1.5; L[0].rotation.z = 0.15; L[1].rotation.z = -0.15; bob = -0.72;
    A[0].rotation.set(-1.0, 0, 0.6); A[1].rotation.set(-1.0, 0, -0.6); }
  if (name === "lift") { // both arms straight overhead (holding something up)
    A[0].rotation.z = -2.75; A[1].rotation.z = 2.75; const s = Math.sin(t * 5) * 0.04; A[0].rotation.z += s; A[1].rotation.z -= s;
    L[0].rotation.z = -0.12; L[1].rotation.z = 0.12; C.head.rotation.x = -0.15; }
  if (name === "float") { // starfish: arms + legs spread, gentle wobble (falling, floating, being sucked up)
    const s = Math.sin(t * 3); A[0].rotation.z = -1.35 - 0.15 * s; A[1].rotation.z = 1.35 + 0.15 * s;
    L[0].rotation.z = -0.4 + 0.08 * s; L[1].rotation.z = 0.4 - 0.08 * s; L[0].rotation.x = 0.2 * s; L[1].rotation.x = -0.2 * s; }
  if (name === "yell") { // arms up in a V, waving, head tilted back (shouting for help)
    A[0].rotation.z = -2.3 - 0.3 * Math.sin(t * 11); A[1].rotation.z = 2.3 + 0.3 * Math.sin(t * 11 + 1); C.head.rotation.x = -0.35;
    bob = Math.abs(Math.sin(t * 6)) * 0.12; }
  if (name === "sprint") { // full-speed run: big leg/arm swing, torso leaning into it (opt.k = 0..1 intensity)
    const k = opt.k === undefined ? 1 : opt.k, s = Math.sin(t * 17);
    L[0].rotation.x = s * 1.1 * k; L[1].rotation.x = -s * 1.1 * k; A[0].rotation.x = -s * 1.3 * k; A[1].rotation.x = s * 1.3 * k;
    out(0, 0.2); out(1, 0.2); C.torso.rotation.x = 0.35 * k; C.head.rotation.x = -0.3 * k; bob = Math.abs(Math.cos(t * 17)) * 0.12 * k;
  }
  if (name === "crouch") { // ready-set-go crouch
    L[0].rotation.x = -0.9; L[1].rotation.x = 0.5; C.torso.rotation.x = 0.7; C.head.rotation.x = -0.6; A[0].rotation.x = 0.6; A[1].rotation.x = -0.9; bob = -0.25; }
  if (name === "swim") { // freestyle windmill arms + flutter kick (swimming in water, sand, avalanche snow...)
    const s = t * 8; A[0].rotation.set(-s, 0, -0.25); A[1].rotation.set(-s - Math.PI, 0, 0.25);
    L[0].rotation.x = 0.45 * Math.sin(t * 14); L[1].rotation.x = -0.45 * Math.sin(t * 14); C.head.rotation.x = -0.2; }
  if (name === "pointup") { // one arm straight up at the sky (pointing at someone high above), other arm on the hip
    out(0, 0.5); A[0].rotation.x = 0.3; A[1].rotation.set(-0.25, 0, 2.85 + 0.06 * Math.sin(t * 6)); C.head.rotation.x = -0.3; }
  if (name === "phone") { // looking down at a phone held in front of the chest (attach the phone to C.arms[1])
    out(0, 0.12); A[1].rotation.set(-1.05, 0, 0.35); C.head.rotation.x = 0.35; }
  if (name === "lick") { // grooming: one paw raised to the mouth, head tilted into it (cats; works for people too)
    out(0, 0.12); A[1].rotation.set(-2.05, 0, 0.55 + 0.08 * Math.sin(t * 10)); C.head.rotation.set(0.12, -0.15, -0.18 + 0.05 * Math.sin(t * 10)); }
  if (name === "hold") { // both arms forward, holding something big in front of the chest (a ball, a box)
    A[0].rotation.set(-1.4, 0, 0.3); A[1].rotation.set(-1.4, 0, -0.3); C.head.rotation.x = 0.15; }
  if (name === "catch") { // both arms straight up, palms flat, holding something heavy overhead (pair with stretchArms for short cat arms)
    const s = Math.sin(t * 23) * 0.03 * (opt.k === undefined ? 1 : opt.k); A[0].rotation.z = -2.72 + s; A[1].rotation.z = 2.72 + s; L[0].rotation.z = -0.2; L[1].rotation.z = 0.2; }
  if (name === "play") { // playing a keyboard in front of the chest: forearms forward, paws alternating, head bobbing to the beat
    const s = t * 13; A[0].rotation.set(-1.35 + 0.2 * Math.max(0, Math.sin(s)), 0, -0.12 + 0.18 * Math.sin(t * 2.3)); A[1].rotation.set(-1.35 + 0.2 * Math.max(0, Math.sin(s + 2.2)), 0, 0.12 + 0.18 * Math.sin(t * 2.9));
    C.head.rotation.z = 0.1 * Math.sin(t * 6.5); C.head.rotation.x = 0.06 * Math.sin(t * 13); C.torso.rotation.z = 0.05 * Math.sin(t * 6.5); }
  if (name === "shove") { // leaning in, both arms straight forward, pushing something heavy
    A[0].rotation.set(-1.5, 0, 0.1); A[1].rotation.set(-1.5, 0, -0.1); C.torso.rotation.x = 0.38; C.head.rotation.x = -0.25; const s = Math.sin(t * 6); L[0].rotation.x = 0.35 * s; L[1].rotation.x = -0.35 * s; }
  if (name === "land") { // knees bent, arms forward/out for balance (landing a jump or a fall)
    L[0].rotation.x = -0.45; L[1].rotation.x = -0.45; C.torso.rotation.x = 0.3; C.head.rotation.x = -0.25;
    A[0].rotation.set(-0.7, 0, -0.6); A[1].rotation.set(-0.7, 0, 0.6); bob = -0.12; }
  if (name === "film") { // holding a phone up at eye level, filming (attach the phone to C.arms[1]); opt.k = 0..1 arm raise
    const k = opt.k === undefined ? 1 : opt.k; out(0, 0.12); A[1].rotation.set(-1.75 * k, 0, -0.08 * k + 0.02 * Math.sin(t * 9)); C.head.rotation.x = -0.08; }
  if (name === "duck") { // sitting on the floor, back to a wall, arms wrapped over the head (taking cover)
    L[0].rotation.set(-1.15, 0, 0.2); L[1].rotation.set(-1.15, 0, -0.2); bob = -0.72; C.torso.rotation.x = 0.45; C.head.rotation.x = 0.35;
    const s = Math.sin(t * 40) * 0.03 * (opt.shiver || 0); A[0].rotation.set(-2.7 + s, 0, 0.75); A[1].rotation.set(-2.7 - s, 0, -0.75); }
  C.root.position.y = (opt.y || 0) + bob;
  if (opt.shiver) { C.torso.rotation.z = Math.sin(t * 61) * 0.035 * opt.shiver; C.head.rotation.y = Math.sin(t * 47) * 0.04 * opt.shiver; }
}
// cartoon rubber arms: k = length factor (1 = normal); hands keep their size. Call after pose().
function stretchArms(C, k) { C.arms.forEach(a => { a.scale.set(1, k, 1); a.children.forEach(h => { if (h.geometry.type === "IcosahedronGeometry") h.scale.y = 1 / k; }); }); }
function frost(C, k) { // skin goes blue-ish, hair/brows frost white, nose red
  C.m.skin.color.copy(C.skin0).lerp(new THREE.Color(0x9cc4ff), k * 0.55);
  C.m.hair.color.copy(C.hair0).lerp(new THREE.Color(0xf4f8ff), k * 0.6);
  C.nose.material.color.copy(C.nose0).lerp(new THREE.Color(0xff5a5a), Math.min(1, k * 1.4));
}


// The channel's recurring cast (keep them in every episode; outfits may change per topic via Object.assign)
const HERO_LOOK = { skin: 0xf0c3a0, shirt: 0xf6f6f2, hair: 0xd8692a, shorts: 0xe23b3b, bareLegs: true, flipflops: true, glasses: true, tuft: true };
const BUDDY_LOOK = { skin: 0xc98d68, shirt: 0xf2c230, hair: 0x2b1d18, pants: 0x3b4a6b, longSleeves: true, beanie: 0xf2c230, beanieBand: 0x3b6fd8, scarf: 0x3b6fd8, mug: true };

// breath / vapour puffs (cold, steam, smoke) — call makePuffs(scene) once, then breath(char, T) each frame
let puffM = [], puffs = [];
function makePuffs(scene) {
  for (let i = 0; i < 4; i++) { const m = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0, roughness: 1, depthWrite: false }); puffM.push(m);
    const g = new THREE.Group(); for (let j = 0; j < 3; j++) { const s = new THREE.Mesh(new THREE.IcosahedronGeometry(0.12, 1), m); s.position.set(j * 0.09 - 0.09, (j % 2) * 0.05, 0); g.add(s); } scene.add(g); puffs.push(g); }
}
function breath(C, t, strength = 1, period = 1.8) {
  const mp = new THREE.Vector3(); C.mouth.o.getWorldPosition(mp);
  const fw = new THREE.Vector3(0, 0, 1).applyQuaternion(C.head.getWorldQuaternion(new THREE.Quaternion()));
  puffs.forEach((g, i) => { const p = ((t / period) + i / puffs.length) % 1;
    const on = p < 0.75 && strength > 0; puffM[i].opacity = on ? 0.55 * strength * (1 - p / 0.75) : 0;
    const side = new THREE.Vector3(1, 0.25, 0).add(fw.clone().multiplyScalar(0.5)).normalize();
    g.position.copy(mp).addScaledVector(fw, 0.12).addScaledVector(side, 0.12 + p * 0.8); g.position.y += p * 0.3; g.scale.setScalar(0.35 + p * 1.6); g.lookAt(cam.position); });
}

// ------------------------------------------------------------------ helpers
function camAt(p, l) { cam.position.set(...p); cam.lookAt(...l); }
function proj(v) { cam.updateMatrixWorld(); const q = v.clone().project(cam); return [(q.x + 1) / 2 * W, (1 - q.y) / 2 * H]; }
function wp(o) { return o.getWorldPosition(new THREE.Vector3()); }
function anchors(C) { const f = wp(C.toes[0] || C.legs[0]), h = wp(C.head); h.y += 0.45; return { head: proj(h), foot: proj(f), root: proj(wp(C.root)) }; }

window.renderAt = (id, lt, T, sents, dur) => {
  const a = EP.scenes[id](lt, T, sents, dur);
  if (EP.beforeRender) EP.beforeRender(id);
  R.render(EP.sceneFor(id), cam);
  a.interior = !!EP.interior(id); return a;
};

// upright piano (origin = floor centre of the footprint, keyboard side faces +z, w 2.2 x h 1.75 x d 0.95). g.keys = white keys (press with rotation.x)
function makePiano(parent, o = {}) {
  const g = grp(parent), w = o.w || 2.2, wood = mat(o.wood || 0x8a3f22, { roughness: 0.45, flatShading: false, emissive: 0x2a0f06, emissiveIntensity: 0.5 }), dark = mat(0x5a2612, { roughness: 0.5 }), gold = mat(0xf0c04a, { roughness: 0.3, metalness: 0.3, emissive: 0x604000, emissiveIntensity: 0.4 });
  const B = (x, y, z, sx, sy, sz, m, r) => mk(new THREE.BoxGeometry(sx, sy, sz), m, g, [x, y, z], r || [0, 0, 0]);
  B(0, 0.87, -0.2, w, 1.7, 0.5, wood); B(0, 1.74, -0.17, w + 0.1, 0.08, 0.62, dark); B(0, 0.04, -0.15, w + 0.06, 0.1, 0.64, dark);
  B(0, 0.7, 0.24, w, 0.14, 0.5, wood); for (const s of [-1, 1]) { B(s * (w / 2 - 0.06), 0.83, 0.24, 0.12, 0.16, 0.5, wood); B(s * (w / 2 - 0.1), 0.32, 0.4, 0.14, 0.64, 0.14, dark); }
  B(0, 1.38, 0.055, w * 0.8, 0.42, 0.02, dark); B(0, 0.34, 0.055, w * 0.8, 0.4, 0.02, dark);
  B(0, 1.12, 0.12, w * 0.55, 0.04, 0.12, gold); for (const s of [-1, 0, 1]) B(s * 0.12, 0.1, 0.12, 0.07, 0.03, 0.16, gold);
  B(-0.2, 1.33, 0.1, 0.36, 0.42, 0.012, mat(0xfaf4e6), [-0.12, 0, 0]); B(0.2, 1.33, 0.1, 0.36, 0.42, 0.012, mat(0xfaf4e6), [-0.12, 0, 0]);
  const n = 21, kw = (w - 0.28) / n; g.keys = [];
  for (let i = 0; i < n; i++) { const k = grp(g, [-(w - 0.28) / 2 + kw * (i + 0.5), 0.8, 0.06]); mk(new THREE.BoxGeometry(kw * 0.9, 0.05, 0.38), mat(0xfffdf4, { emissive: 0x555148, emissiveIntensity: 0.5 }), k, [0, 0, 0.21]); g.keys.push(k);
    if (![2, 6].includes(i % 7) && i < n - 1) mk(new THREE.BoxGeometry(kw * 0.55, 0.05, 0.22), mat(0x15151a), g, [-(w - 0.28) / 2 + kw * (i + 1), 0.85, 0.17]); }
  return g;
}
function playKeys(P, t) { P.keys.forEach((k, i) => { k.rotation.x = Math.sin(t * 13 + i * 2.4) > 0.82 ? 0.1 : 0; }); }

// cartoon humpback (origin = body centre, head +z, ~8.6 long, belly at y ≈ -1.6). Use whaleFace(W, mood) + whaleSwim(W, t). W.blow = blowhole marker
function makeWhale(parent, o = {}) {
  const g = grp(parent), Wh = { root: g, eyes: [], pupils: [], fins: [] }; g.rotation.order = "YXZ";
  const US = [0, .06, .14, .24, .36, .48, .6, .7, .78, .85, .91, .96, .99, 1], RS = [.2, .24, .42, .72, 1.12, 1.48, 1.7, 1.76, 1.7, 1.54, 1.26, .88, .45, 0.01];
  const rad = u => { let i = 0; while (i < US.length - 2 && u > US[i + 1]) i++; return lerp(RS[i], RS[i + 1], (u - US[i]) / (US[i + 1] - US[i])); };
  const P = (u, a, k = 1) => new THREE.Vector3(Math.cos(a) * rad(u) * k, Math.sin(a) * rad(u) * 0.92 * k, lerp(-4.4, 4.0, u)); Wh.P = P;
  const N = 20, pos = [], col = [], cT = new THREE.Color(o.top || 0x3f6699), cT2 = new THREE.Color(o.top2 || 0x436b9f), cB = new THREE.Color(o.belly || 0xf1ece2);
  for (let i = 0; i < US.length - 1; i++) for (let j = 0; j < N; j++) { const a0 = j / N * 2 * Math.PI, a1 = (j + 1) / N * 2 * Math.PI;
    const q = [P(US[i], a0), P(US[i], a1), P(US[i + 1], a1), P(US[i + 1], a0)], c = Math.sin((a0 + a1) / 2) < -0.3 && i > 2 ? cB : (i + j) % 2 ? cT : cT2;
    for (const k of [0, 1, 2, 0, 2, 3]) { pos.push(q[k].x, q[k].y, q[k].z); col.push(c.r, c.g, c.b); } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
  const skin = mat(0xffffff, { vertexColors: true, roughness: 0.6, side: THREE.DoubleSide }), top = mat(o.top || 0x3f6699, { roughness: 0.6 }), white = mat(o.belly || 0xf1ece2), dark = mat(0x14202f, { flatShading: false });
  mk(geo, skin, g);
  const tube = (pts, r, m, par = g) => mk(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 18, r, 5), m, par, [0, 0, 0], [0, 0, 0], [1, 1, 1], false);
  for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.26; tube([.42, .55, .7, .82, .93].map(u => P(u, a, 1.004)), 0.022, mat(0xa9a9b4)); }
  const line = f => { const c = []; for (let k = -8; k <= 8; k++) { const q = Math.abs(k) / 8; c.push(P(lerp(0.985, 0.82, q), k < 0 ? Math.PI - f(q) : f(q), 1.012)); } return c; };
  Wh.smile = tube(line(q => -0.28 + 0.3 * q), 0.05, dark); Wh.frown = tube(line(q => -0.05 - 0.35 * q), 0.05, dark); Wh.frown.visible = false;
  const eyeW = mat(0xffffff, { roughness: 0.3, flatShading: false });
  for (const s of [-1, 1]) { const e = grp(g, P(0.885, s > 0 ? 0.42 : Math.PI - 0.42, 0.97).toArray()); e.rotation.y = s * 0.75; Wh.eyes.push(e);
    mk(new THREE.SphereGeometry(0.36, 18, 14), eyeW, e, [0, 0, 0], [0, 0, 0], [1, 1.1, 0.6], false); Wh.pupils.push(mk(new THREE.SphereGeometry(0.18, 14, 10), dark, e, [0, 0, 0.17], [0, 0, 0], [1, 1, 0.5], false));
    mk(new THREE.SphereGeometry(0.055, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }), Wh.pupils[Wh.pupils.length - 1], [-0.07, 0.08, 0.16], [0, 0, 0], [1, 1, 1], false);
    const f = grp(g, [s * 1.45, -0.55, 1.2]); Wh.fins.push(f); const fin = mk(new THREE.SphereGeometry(1, 8, 6), white, f, [s * 1.25, 0, -0.25], [0, s * 0.3, 0], [1.45, 0.11, 0.42]); fin.castShadow = true;
    mk(new THREE.SphereGeometry(1, 8, 6), top, f, [s * 1.2, 0.05, -0.25], [0, s * 0.3, 0], [1.38, 0.1, 0.38]); }
  Wh.tail = grp(g, [0, 0, -4.3]); for (const s of [-1, 1]) mk(new THREE.SphereGeometry(1, 8, 6), top, Wh.tail, [s * 0.75, 0, -0.35], [0, s * 0.5, 0], [1.0, 0.11, 0.42]);
  mk(new THREE.ConeGeometry(0.34, 0.7, 4), top, g, [0, 1.4, -1.5], [-0.6, 0, 0], [0.5, 1, 1.3]);
  for (let i = 0; i < 9; i++) mk(new THREE.IcosahedronGeometry(0.085, 0), top, g, P(0.84 + (i % 3) * 0.045, Math.PI / 2 + (Math.floor(i / 3) - 1) * 0.5, 1.02).toArray());
  Wh.blow = mk(new THREE.SphereGeometry(0.16, 8, 6), dark, g, P(0.76, Math.PI / 2, 0.99).toArray(), [0, 0, 0], [0.8, 0.35, 1.2], false);
  return Wh;
}
function whaleFace(Wh, mood, lx = 0, ly = 0) { // happy | panic | squint (about to sneeze)
  Wh.smile.visible = mood === "happy"; Wh.frown.visible = !Wh.smile.visible;
  Wh.eyes.forEach(e => e.scale.set(mood === "panic" ? 1.2 : 1, mood === "squint" ? 0.22 : mood === "panic" ? 1.25 : 1, 1));
  Wh.pupils.forEach(p => { p.scale.set(mood === "panic" ? 0.6 : 1, mood === "panic" ? 0.6 : 1, 0.5); p.position.x = lx * 0.12; p.position.y = ly * 0.14; });
}
function whaleSwim(Wh, t, amp = 0.35, sp = 3) { Wh.fins.forEach((f, i) => { f.rotation.z = (i ? 1 : -1) * (-0.25 + amp * Math.sin(t * sp)); }); Wh.tail.rotation.x = amp * Math.sin(t * sp - 0.8); }
// striped parachute: origin = where the lines meet (load), canopy rim at y = h, radius r. open with g.canopy.scale / g.scale
function makeParachute(parent, r = 6, h = 8, cols = [0xe23b3b, 0xfff4e2]) {
  const g = grp(parent), n = 16; g.canopy = grp(g, [0, h, 0]); const ms = cols.map(c => mat(c, { side: THREE.DoubleSide, emissive: c, emissiveIntensity: 0.12 }));
  for (let i = 0; i < n; i++) mk(new THREE.SphereGeometry(r, 2, 7, i / n * 2 * Math.PI, 2 * Math.PI / n, 0, Math.PI / 2), ms[i % 2], g.canopy, [0, 0, 0], [0, 0, 0], [1, 0.62, 1]);
  const lm = new THREE.LineBasicMaterial({ color: 0xfff8ec }), pts = []; for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI; pts.push(new THREE.Vector3(0, 0, 0), new THREE.Vector3(Math.cos(a) * r, h, Math.sin(a) * r)); }
  g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), lm)); return g;
}

// cartoon T. rex (origin = ground under the hips, faces +z, ~11 long, head top ≈ 6). Call rexPose(X, t, {ph, amp, pitch, neck, jaw, turn, armL, armR}) each frame,
// then rexFace(X, mood, lx, ly). X.claw[i] = empty groups in the tiny hands (attach props). X.bones = leg bones (rexXray(X, k) fades the skin off the legs).
function makeRex(parent, o = {}) {
  const X = { root: grp(parent), legs: [], arms: [], claw: [], eyes: [], pupils: [], brows: [], bones: [] };
  const cA = new THREE.Color(o.skin || 0xc9573a), cB = new THREE.Color(o.skin2 || 0xb94c33), cS = new THREE.Color(o.stripe || 0x7d2f28), cC = new THREE.Color(o.belly || 0xf6dfb4);
  const skin = mat(o.skin || 0xc9573a), belly = mat(o.belly || 0xf6dfb4), dark = mat(0x2a1a1c), tooth = mat(0xfffbee, { emissive: 0x555040, emissiveIntensity: 0.4 }), mouthM = mat(0x7a1f2a), tongueM = mat(0xe8717c);
  const vm = mat(0xffffff, { vertexColors: true });
  const loft = (rings, N, colour) => { // rings: [z, y, rx, ry]; returns mesh geometry + base positions
    const P = (r, j) => { const a = j / N * 2 * Math.PI; return new THREE.Vector3(Math.cos(a) * r[2], r[1] + Math.sin(a) * r[3], r[0]); }, pos = [], col = [];
    for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < N; j++) { const q = [P(rings[i], j), P(rings[i], j + 1), P(rings[i + 1], j + 1), P(rings[i + 1], j)], c = colour(i, j, Math.sin((j + 0.5) / N * 2 * Math.PI));
      for (const k of [0, 1, 2, 0, 2, 3]) { pos.push(q[k].x, q[k].y, q[k].z); col.push(c.r, c.g, c.b); } }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g; };
  X.hip = grp(X.root, [0, 3.0, 0]); X.body = grp(X.hip); 
  const rings = [[-6.2, 0.75, .02, .02], [-5.4, 0.68, .13, .15], [-4.6, 0.55, .23, .27], [-3.8, 0.42, .34, .4], [-3.0, 0.3, .47, .55], [-2.2, 0.2, .63, .74], [-1.4, 0.12, .82, .95], [-.6, 0.06, 1.0, 1.15], [.2, 0.02, 1.1, 1.25], [1.0, 0.05, 1.08, 1.2], [1.7, 0.25, .93, 1.02], [2.25, 0.6, .74, .86], [2.65, 1.05, .6, .76], [2.95, 1.5, .55, .7], [3.2, 1.85, .4, .5], [3.3, 1.9, .01, .01]];
  X.geo = loft(rings, 14, (i, j, s) => s < -0.45 && i > 2 ? cC : s > 0.2 && i % 2 ? cS : (i + j) % 2 ? cA : cB); X.base = X.geo.attributes.position.array.slice();
  const bm = mk(X.geo, vm, X.body); bm.frustumCulled = false;
  // head: skull loft + jaw (pivot at the back), teeth, eyes on top facing forward
  X.head = grp(X.body, [0, 1.85, 3.0]);
  const hr = [[-.55, .12, .3, .3], [-.35, .2, .66, .58], [.1, .26, .76, .64], [.6, .18, .68, .52], [1.2, .1, .56, .42], [1.75, .04, .46, .36], [2.05, 0, .3, .24], [2.12, 0, .01, .01]];
  mk(loft(hr, 12, (i, j, s) => s > 0.75 && i < 5 && i % 2 ? cS : (i + j) % 2 ? cA : cB), vm, X.head);
  mk(new THREE.BoxGeometry(0.8, 0.04, 1.7), mouthM, X.head, [0, -.24, .95], [0, 0, 0], [1, 1, 1], false);
  X.jaw = grp(X.head, [0, -.28, -.1]);
  const jr = [[-.3, -.05, .4, .2], [.1, -.08, .62, .26], [.7, -.08, .55, .23], [1.3, -.07, .45, .2], [1.85, -.04, .32, .16], [1.98, -.02, .01, .01]];
  mk(loft(jr, 10, (i, j, s) => s < 0 ? cC : cA), vm, X.jaw);
  mk(new THREE.BoxGeometry(0.72, 0.05, 1.5), mouthM, X.jaw, [0, .12, .9], [0, 0, 0], [1, 1, 1], false); mk(new THREE.SphereGeometry(0.3, 8, 6), tongueM, X.jaw, [0, .15, 1.0], [0, 0, 0], [.8, .25, 2.0], false);
  const tc = new THREE.ConeGeometry(0.065, 0.24, 5);
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const z = .35 + i * .29, w = lerp(.6, .34, i / 5);
    mk(tc, tooth, X.head, [s * w, -.3, z], [Math.PI, 0, s * 0.1], [1, 1 + .3 * (i % 2), 1], false); mk(tc, tooth, X.jaw, [s * w * .9, .18, z + .14], [0, 0, 0], [.85, .8, .85], false); }
  for (const x of [-.12, .12]) mk(tc, tooth, X.head, [x, -.26, 2.0], [Math.PI, 0, 0], [1, 1, 1], false);
  const eyeW = mat(0xfffdf0, { roughness: .3, flatShading: false }), eyeK = mat(0x111118, { roughness: .2, flatShading: false });
  for (const s of [-1, 1]) {
    mk(new THREE.IcosahedronGeometry(.42, 1), skin, X.head, [s * .42, .68, .25], [0, 0, 0], [1, 1, .9]);
    const e = grp(X.head, [s * .44, .74, .47]); e.rotation.y = s * .3; X.eyes.push(e); mk(new THREE.SphereGeometry(.3, 18, 14), eyeW, e, [0, 0, 0], [0, 0, 0], [1, 1.1, .7], false);
    const p = mk(new THREE.SphereGeometry(.135, 14, 10), eyeK, e, [0, 0, .17], [0, 0, 0], [1, 1, .5], false); X.pupils.push(p); mk(new THREE.SphereGeometry(.045, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }), p, [-.05, .06, .12], [0, 0, 0], [1, 1, 1], false);
    X.brows.push(mk(new THREE.BoxGeometry(.5, .1, .14), mat(o.stripe || 0x7d2f28), e, [0, .34, .12]));
    mk(new THREE.SphereGeometry(.07, 8, 6), dark, X.head, [s * .2, .2, 1.93], [0, 0, 0], [1, .8, 1], false);
    const a = grp(X.body, [s * .72, -.35, 1.95]); X.arms.push(a); mk(new THREE.CylinderGeometry(.16, .12, .55, 7), skin, a, [0, -.22, 0]);
    const f = grp(a, [0, -.46, 0]); a.fore = f; f.rotation.x = -1.2; mk(new THREE.CylinderGeometry(.11, .09, .5, 7), skin, f, [0, -.22, 0]);
    for (const k of [-1, 1]) { mk(new THREE.CylinderGeometry(.045, .04, .2, 5), skin, f, [k * .07, -.52, 0], [0, 0, k * .25]); mk(new THREE.ConeGeometry(.04, .14, 5), tooth, f, [k * .1, -.66, 0], [Math.PI, 0, k * .2], [1, 1, 1], false); }
    X.claw.push(grp(f, [0, -.62, .06]));
  }
  // legs: thigh / shin / metatarsus / foot drawn between IK joints (in root space)
  X.legM = mat(o.skin || 0xc9573a, { transparent: true }); const bmat = new THREE.MeshStandardMaterial({ color: 0xfffaf0, emissive: 0xfff0d0, emissiveIntensity: .55, roughness: .6, flatShading: true });
  for (const s of [-1, 1]) { const L = { s };
    const seg = (r0, r1) => mk(new THREE.CylinderGeometry(r0, r1, 1, 9), X.legM, X.root);
    L.th = mk(new THREE.SphereGeometry(1, 10, 8), X.legM, X.root); L.thc = seg(.5, .3); L.sh = seg(.32, .17); L.mt = seg(.18, .2); L.foot = grp(X.root);
    for (const k of [-1, 0, 1]) { mk(new THREE.BoxGeometry(.2, .18, .75), X.legM, L.foot, [k * .24, .1, .32], [0, k * .35, 0]); mk(new THREE.ConeGeometry(.09, .25, 5), tooth, L.foot, [k * .38, .09, .78 - Math.abs(k) * .06], [Math.PI / 2, 0, 0], [1, 1, 1], false); }
    L.bn = [0, 1, 2].map(() => { const b = grp(X.root); b.up = grp(b, [0, .25, 0]); b.dn = grp(b, [0, -.25, 0]);
      for (const [h, d] of [[b.up, 1], [b.dn, -1]]) { mk(new THREE.CylinderGeometry(.075, .075, .48, 7), bmat, h, [0, 0, 0], [0, 0, 0], [1, 1, 1], false); for (const k of [-1, 1]) mk(new THREE.SphereGeometry(.12, 8, 6), bmat, h, [k * .07, d * .22, 0], [0, 0, 0], [1, .4, 1], false); } b.visible = false; X.bones.push(b); return b; });
    X.legs.push(L); }
  return X;
}
function linkSeg(m, a, b, sx = 1) { const d = b.clone().sub(a), L = d.length(); m.position.copy(a).addScaledVector(d, .5); m.scale.set(sx, L, sx); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.multiplyScalar(-1 / L)); }
function rexPose(X, t, q = {}) { // ph = walk phase (rad), amp = stride half-length (0 = standing)
  const ph = q.ph || 0, A = q.amp === undefined ? 1.5 : q.amp, bob = A > 0.05 ? 0.12 * Math.cos(2 * ph) * Math.min(1, A) : 0.05 * Math.sin(t * 2), drop = q.drop || 0;
  X.hip.position.y = 3.0 + bob - drop; X.body.rotation.set(q.pitch || 0, 0.05 * Math.sin(ph) * Math.min(1, A), 0.04 * Math.sin(ph) * Math.min(1, A));
  X.head.rotation.set((q.neck || 0) - (q.pitch || 0) * .6 + .05 * Math.sin(2 * ph), q.turn || 0, q.tilt || 0); X.jaw.rotation.x = q.jaw || 0;
  X.arms.forEach((a, i) => { const r = (i ? q.armR : q.armL) || 0; a.rotation.set(-.35 - .9 * r + .12 * Math.sin(2 * ph + i), 0, (i ? 1 : -1) * .12); a.fore.rotation.x = -1.2 + .7 * r; });
  const p = X.geo.attributes.position, b = X.base; // tail swish
  for (let i = 0; i < p.count; i++) { const z = b[i * 3 + 2], k = z < -.8 ? Math.pow((-.8 - z) / 5.4, 1.5) : 0; p.array[i * 3] = b[i * 3] + k * 1.3 * Math.sin((q.tail || t * 3) + z * .5); p.array[i * 3 + 1] = b[i * 3 + 1] + k * .25 * Math.sin(t * 2 + z); } p.needsUpdate = true;
  X.legs.forEach((L, i) => { const u = ((ph / (2 * Math.PI) + i * .5) % 1 + 1) % 1; let z, y, r; // stance 0..0.6, swing 0.6..1
    if (A < .05) { z = i ? .35 : -.25; y = 0; r = 0; } else if (u < .6) { z = lerp(A, -A, u / .6); y = 0; r = Math.max(0, u / .6 - .75) * 2.6; } else { const k = (u - .6) / .4; z = lerp(-A, A, sstep(0, 1, k)); y = .75 * Math.sin(k * Math.PI); r = .65 * (1 - k) - .25 * Math.sin(k * Math.PI); }
    const x = L.s * .72, hip = new THREE.Vector3(x, X.hip.position.y - .1, .1), toe = new THREE.Vector3(x, y + .1, z + .2), ank = toe.clone().add(new THREE.Vector3(0, Math.cos(.45 + r) * 1.0, -Math.sin(.45 + r) * 1.0));
    const d = ank.clone().sub(hip), D = Math.min(d.length(), 2.83), l1 = 1.4, l2 = 1.45, ca = (l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), n = d.clone().normalize(), f = new THREE.Vector3(0, -n.z, n.y).multiplyScalar(-1); if (f.z < 0) f.multiplyScalar(-1);
    const kn = hip.clone().addScaledVector(n, l1 * ca).addScaledVector(f, l1 * Math.sqrt(Math.max(0, 1 - ca * ca)));
    linkSeg(L.thc, hip, kn); L.th.position.copy(hip).lerp(kn, .35); L.th.scale.set(.5, .95, .68); L.th.quaternion.copy(L.thc.quaternion); linkSeg(L.sh, kn, ank); linkSeg(L.mt, ank, toe); L.foot.position.set(x, y, z + .2); L.foot.rotation.x = r * .6;
    [[hip, kn], [kn, ank], [ank, toe]].forEach(([a, c], k) => linkSeg(L.bn[k], a, c)); });
}
function rexXray(X, k, snap = 0) { X.legM.opacity = lerp(1, .16, k); X.legM.depthWrite = k < .5; X.bones.forEach((b, i) => { b.visible = k > .02; b.up.position.x = snap * .05; b.dn.position.x = -snap * .05; b.up.rotation.z = snap * .35 * (i % 2 ? 1 : -1); b.dn.rotation.z = -snap * .35 * (i % 2 ? 1 : -1); }); }
function rexFace(X, mood, lx = 0, ly = 0) { // hungry | calm | happy | curious
  const br = { hungry: [.27, .38], calm: [.33, 0], happy: [.42, -.2], curious: [.4, -.1] }[mood] || [.33, 0];
  X.brows.forEach((b, i) => { b.position.y = br[0]; b.rotation.z = (i ? 1 : -1) * br[1]; }); X.eyes.forEach(e => e.scale.y = mood === "calm" ? .85 : 1);
  X.pupils.forEach((p, i) => { p.position.x = lx * .12 - (i ? 1 : -1) * .05; p.position.y = ly * .13; const s = mood === "curious" || mood === "happy" ? 1.3 : 1; p.scale.set(s, s, .5); });
}

// ------------------------------------------------------------------ megalodon / big cartoon shark (added 2026-12-21)
// origin = body centre, snout points +z (z -4.4 tail .. +4.0 snout), length 8.4 (scale the root: x2.6 ≈ 60 ft next to the cast).
// Sh.jaw = lower jaw group (sharkJaw(Sh, k) opens it 0..1), Sh.tail = tail group (sharkSwim), sharkFace(Sh, mood, lx, ly):
// mood = bored (half lids) | hungry (wide, lowered brow) | happy | shock. Sh.tip = snout tip, Sh.mouthPt = mouth centre (for anchors).
function makeShark(parent, o = {}) {
  const g = grp(parent), Sh = { root: g, eyes: [], pupils: [], lids: [], fins: [] }; g.rotation.order = "YXZ";
  const US = [0, .07, .18, .32, .46, .6, .72, .82, .9, .95, .985, 1], RS = [.1, .16, .36, .7, 1.0, 1.16, 1.14, 1.0, .8, .55, .26, .02];
  const rad = u => { let i = 0; while (i < US.length - 2 && u > US[i + 1]) i++; return lerp(RS[i], RS[i + 1], (u - US[i]) / (US[i + 1] - US[i])); };
  const P = (u, a, k = 1) => new THREE.Vector3(Math.cos(a) * rad(u) * 0.86 * k, Math.sin(a) * rad(u) * k - (u > .8 ? (u - .8) * 0.5 : 0), lerp(-4.4, 4.0, u)); Sh.P = P;
  const N = 22, pos = [], col = [], cT = new THREE.Color(o.top || 0x667f92), cT2 = new THREE.Color(o.top2 || 0x6c8698), cB = new THREE.Color(o.belly || 0xf0ece4);
  for (let i = 0; i < US.length - 1; i++) for (let j = 0; j < N; j++) { const a0 = j / N * 2 * Math.PI, a1 = (j + 1) / N * 2 * Math.PI;
    const q = [P(US[i], a0), P(US[i], a1), P(US[i + 1], a1), P(US[i + 1], a0)], c = Math.sin((a0 + a1) / 2) < -0.2 ? cB : (i + j) % 2 ? cT : cT2;
    for (const k of [0, 1, 2, 0, 2, 3]) { pos.push(q[k].x, q[k].y, q[k].z); col.push(c.r, c.g, c.b); } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
  const skin = mat(0xffffff, { vertexColors: true, roughness: 0.55, side: THREE.DoubleSide }), top = mat(o.top || 0x667f92, { roughness: 0.55 }), white = mat(o.belly || 0xf0ece4), dark = mat(0x101820, { flatShading: false });
  Sh.body = mk(geo, skin, g);
  const fin = (pts, depth, m, par, p, r) => { const s = new THREE.Shape(); s.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) s.lineTo(...pts[i]);
    const ge = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false }); ge.translate(0, 0, -depth / 2); return mk(ge, m, par, p, r); };
  // dorsal fin (shape x -> world z), tail lobes, pectorals, small second dorsal
  fin([[1.2, 0], [-1.0, 0], [-1.05, 0.3], [-0.85, 1.9], [0.2, 0.8]], 0.16, top, g, [0, 0.95, 0.3], [0, -Math.PI / 2, 0]);
  fin([[0.3, 0], [-0.4, 0], [-0.45, 0.45]], 0.08, top, g, [0, 0.38, -2.9], [0, -Math.PI / 2, 0]);
  Sh.tail = grp(g, [0, 0, -4.2]);
  fin([[0.5, 0.3], [-1.9, 2.5], [-1.45, 1.2], [-1.05, 0.05], [-1.6, -1.6], [0.5, -0.3]], 0.12, top, Sh.tail, [0, 0, 0], [0, -Math.PI / 2, 0]);
  for (const s of [-1, 1]) { const f = grp(g, [s * 0.75, -0.6, 1.2]); Sh.fins.push(f);
    mk(new THREE.SphereGeometry(1, 8, 6), top, f, [s * 0.85, -0.25, -0.55], [0.0, s * 0.55, -s * 0.35], [1.25, 0.08, 0.42]); }
  // gills
  for (const s of [-1, 1]) for (let k = 0; k < 5; k++) { const p = P(0.7 + k * 0.022, s > 0 ? -0.05 : Math.PI + 0.05, 1.01); mk(new THREE.BoxGeometry(0.025, 0.4 - k * 0.03, 0.04), mat(0x3d4a56), g, p.toArray(), [0, 0, 0], [1, 1, 1], false); }
  // mouth: U-shaped gape on the underside of the head, upper teeth fixed, lower jaw hinged at the back corners
  const U = s => { const u = lerp(0.935, 0.79, s * s), a = -Math.PI / 2 + s * 1.05; return P(u, a, 1.0); };
  const toothM = mat(0xfffdf4, { roughness: 0.35, emissive: 0x3a3a30 }); Sh.teeth = [];
  for (let i = 0; i <= 14; i++) { const s = -1 + i / 7, p = U(s); p.y -= 0.02; const t = mk(new THREE.ConeGeometry(0.06, 0.15, 4), toothM, g, p.toArray(), [Math.PI, 0, s * 0.6], [1, 1, 0.6], false); Sh.teeth.push(t); }
  const hinge = U(1); hinge.x = 0; Sh.jaw = grp(g, [0, hinge.y - 0.04, hinge.z]);
  const jm = mat(o.belly || 0xf0ece4, { side: THREE.DoubleSide }), gum = mat(0x7a1e2a, { side: THREE.DoubleSide, flatShading: false });
  { const pts = []; for (let i = 0; i <= 20; i++) { const s = -1 + i / 10, p = U(s); pts.push(new THREE.Vector2(p.x * 0.97, p.z - hinge.z)); }
    const sh = new THREE.Shape(); sh.moveTo(pts[0].x, pts[0].y); pts.slice(1).forEach(v => sh.lineTo(v.x, v.y)); sh.lineTo(pts[0].x, pts[0].y);
    const ge = new THREE.ExtrudeGeometry(sh, { depth: 0.26, bevelEnabled: false }); ge.rotateX(Math.PI / 2); mk(ge, jm, Sh.jaw, [0, 0, 0]);
    const tg = new THREE.ShapeGeometry(sh); tg.rotateX(Math.PI / 2); mk(tg, gum, Sh.jaw, [0, 0.012, 0], [0, 0, 0], [0.9, 1, 0.92], false);
    for (let i = 1; i < 14; i++) { const s = -1 + i / 7, p = U(s); mk(new THREE.ConeGeometry(0.055, 0.13, 4), toothM, Sh.jaw, [p.x * 0.9, 0.07, (p.z - hinge.z) * 0.95], [0, 0, -s * 0.5], [1, 1, 0.6], false); } }
  Sh.throat = mk(new THREE.SphereGeometry(1, 16, 10), gum, g, [0, U(0).y + 0.25, lerp(hinge.z, U(0).z, 0.5)], [0, 0, 0], [0.62, 0.26, 0.62], false);
  // eyes + lids (lid = top hemisphere; rotation.x: -1.5 open .. 0 half .. 0.5 nearly shut)
  const eyeW = mat(0xffffff, { roughness: 0.3, flatShading: false }), lidM = mat(o.top || 0x667f92, { flatShading: false });
  for (const s of [-1, 1]) { const e = grp(g, P(0.875, s > 0 ? 0.32 : Math.PI - 0.32, 0.93).toArray()); e.rotation.y = s * 0.9; Sh.eyes.push(e);
    mk(new THREE.SphereGeometry(0.26, 18, 14), eyeW, e, [0, 0, 0], [0, 0, 0], [1, 1, 0.7], false);
    const pu = mk(new THREE.SphereGeometry(0.13, 14, 10), dark, e, [0, 0, 0.13], [0, 0, 0], [1, 1, 0.5], false); Sh.pupils.push(pu);
    mk(new THREE.SphereGeometry(0.04, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }), pu, [-0.05, 0.06, 0.12], [0, 0, 0], [1, 1, 1], false);
    const l = grp(e); mk(new THREE.SphereGeometry(0.28, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), lidM, l, [0, 0, 0], [0, 0, 0], [1, 1, 0.75], false); Sh.lids.push(l);
    Sh.brow = Sh.brow || []; Sh.brow.push(mk(new THREE.BoxGeometry(0.42, 0.07, 0.1), dark, e, [0, 0.25, 0.12], [0, 0, 0], [1, 1, 1], false)); }
  Sh.tip = grp(g, [0, 0.1, 4.0]); Sh.mouthPt = grp(g, [0, U(0).y, lerp(hinge.z, U(0).z, 0.6)]);
  return Sh;
}
function sharkJaw(Sh, k) { Sh.jaw.rotation.x = 0.85 * clamp(k); Sh.throat.scale.set(0.5, 0.22 + 0.3 * clamp(k), 0.5); Sh.throat.position.y = Sh.P(0.86, -Math.PI / 2).y + 0.25 - 0.3 * clamp(k); }
function sharkSwim(Sh, t, amp = 0.3, sp = 2.5) { Sh.tail.rotation.y = amp * Math.sin(t * sp); Sh.fins.forEach((f, i) => { f.rotation.z = (i ? 1 : -1) * 0.12 * Math.sin(t * sp * 0.5); }); }
function sharkFace(Sh, mood, lx = 0, ly = 0) {
  const lid = { bored: 0.12, hungry: -1.1, happy: -1.6, shock: -1.8 }[mood], br = { bored: [0.3, 0], hungry: [0.3, 0.45], happy: [0.42, -0.15], shock: [0.48, 0] }[mood] || [0.3, 0];
  Sh.lids.forEach(l => l.rotation.x = lid === undefined ? -1.6 : lid);
  Sh.brow.forEach((b, i) => { b.position.y = br[0]; b.rotation.z = (i ? 1 : -1) * br[1]; b.visible = mood === "hungry"; });
  Sh.pupils.forEach((p, i) => { p.position.x = lx * 0.09 * (i ? 1 : -1); p.position.y = ly * 0.09; p.scale.setScalar(mood === "shock" ? 0.7 : 1); p.scale.z = 0.5; });
}

// ------------------------------------------------------------------ grizzly bear (added 2026-12-22)
// origin = ground under the body centre, faces +z, ~3.6 long x ~2.4 tall at scale 1 (use root scale ~0.85 next to the cast).
// Rig: root -> rear (pivot at the back hips, rotation.x < 0 rears up) -> body (torso, hump, head, 4 legs B.legs = [FL, FR, BL, BR]).
// bearPose(B, t, {gait: stand|walk|gallop|skid, ph, rear, headX, headY, tilt, jaw, pitch}); bearFace(B, mood, lx, ly):
// mood = angry | calm | curious | bored (half lids) | happy (closed smile lids). B.mouthPt = group between the jaws (carry props), B.nose.
function makeBear(parent, o = {}) {
  const B = { root: grp(parent), legs: [], eyes: [], pupils: [], lids: [], brows: [] }; B.root.rotation.order = "YXZ";
  const fur = mat(o.fur || 0x7a4a28), fur2 = mat(o.fur2 || 0x8c5a32), tip = mat(o.hump || 0xb08456), muz = mat(o.muzzle || 0xd2a676), dark = mat(0x1a1214, { flatShading: false }),
    claw = mat(0xf3ead6, { emissive: 0x3a3428 }), mouthM = mat(0x6e1e26), eyeW = mat(0xffffff, { roughness: 0.3, flatShading: false });
  B.rear = grp(B.root, [0, 1.15, -0.95]); B.body = grp(B.rear, [0, 0.1, 0.95]);
  const b = B.body;
  mk(new THREE.IcosahedronGeometry(1, 2), fur, b, [0, 0, 0.1], [0, 0, 0], [0.95, 0.82, 1.45]);
  mk(new THREE.IcosahedronGeometry(1, 1), fur2, b, [0, 0.02, -0.85], [0, 0, 0], [0.88, 0.8, 0.78]);
  mk(new THREE.IcosahedronGeometry(1, 1), tip, b, [0, 0.55, 0.72], [0.3, 0, 0], [0.72, 0.48, 0.7]);      // grizzly shoulder hump
  for (let i = 0; i < 16; i++) mk(new THREE.IcosahedronGeometry(0.16 + rnd() * 0.08, 0), i % 3 ? fur2 : tip, b, [(rnd() - .5) * 1.4, 0.45 + rnd() * 0.3, -1 + rnd() * 2.1]);   // shaggy tufts
  mk(new THREE.IcosahedronGeometry(0.17, 0), fur2, b, [0, 0.22, -1.6]);   // stubby tail
  // head
  B.head = grp(b, [0, 0.42, 1.45]); const h = B.head;
  mk(new THREE.IcosahedronGeometry(0.56, 1), fur2, h, [0, 0.1, 0.15], [0, 0, 0], [1.05, 0.92, 1]);
  mk(new THREE.IcosahedronGeometry(0.5, 1), tip, h, [0, 0.12, -0.12], [0, 0, 0], [1.25, 1.05, 0.8]);   // ruff
  mk(new THREE.IcosahedronGeometry(0.3, 1), muz, h, [0, -0.06, 0.66], [0, 0, 0], [0.95, 0.72, 1.15]);
  B.nose = mk(new THREE.IcosahedronGeometry(0.11, 1), dark, h, [0, 0.07, 0.98], [0, 0, 0], [1.3, 0.85, 0.9]);
  for (const s of [-1, 1]) { mk(new THREE.IcosahedronGeometry(0.17, 1), fur2, h, [s * 0.4, 0.58, 0.02], [0, 0, 0], [1, 1, 0.6]); mk(new THREE.CircleGeometry(0.1, 10), muz, h, [s * 0.4, 0.58, 0.12], [0, 0, 0], [1, 1, 1], false);
    const e = grp(h, [s * 0.22, 0.3, 0.6]); e.rotation.y = s * 0.25; B.eyes.push(e);
    mk(new THREE.SphereGeometry(0.13, 16, 12), eyeW, e, [0, 0, 0], [0, 0, 0], [1, 1.1, 0.6], false);
    const p = mk(new THREE.SphereGeometry(0.07, 12, 10), dark, e, [0, 0, 0.07], [0, 0, 0], [1, 1, 0.5], false); B.pupils.push(p);
    mk(new THREE.SphereGeometry(0.022, 6, 5), new THREE.MeshBasicMaterial({ color: 0xffffff }), p, [-0.025, 0.03, 0.06], [0, 0, 0], [1, 1, 1], false);
    const l = grp(e); mk(new THREE.SphereGeometry(0.14, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), fur2, l, [0, 0, 0], [0, 0, 0], [1, 1, 0.7], false); B.lids.push(l);
    B.brows.push(mk(new THREE.BoxGeometry(0.22, 0.05, 0.06), dark, e, [0, 0.15, 0.06])); }
  B.jaw = grp(h, [0, -0.2, 0.3]);
  mk(new THREE.IcosahedronGeometry(0.24, 1), muz, B.jaw, [0, -0.02, 0.32], [0, 0, 0], [0.9, 0.42, 1.15]);
  mk(new THREE.BoxGeometry(0.3, 0.03, 0.45), mouthM, B.jaw, [0, 0.07, 0.32], [0, 0, 0], [1, 1, 1], false);
  for (const s of [-1, 1]) { mk(new THREE.ConeGeometry(0.035, 0.1, 4), claw, B.jaw, [s * 0.12, 0.12, 0.52], [0, 0, 0], [1, 1, 1], false); mk(new THREE.ConeGeometry(0.035, 0.1, 4), claw, h, [s * 0.12, -0.15, 0.86], [Math.PI, 0, 0], [1, 1, 1], false); }
  B.mouthPt = grp(B.jaw, [0, 0.1, 0.62]);
  // legs (pivot at shoulder / hip, ~1.15 to the ground): thick fur column + paw with 4 claws
  for (const [x, z] of [[-0.55, 0.95], [0.55, 0.95], [-0.55, -0.9], [0.55, -0.9]]) {
    const L = grp(b, [x, -0.12, z]); B.legs.push(L);
    mk(new THREE.CylinderGeometry(0.3, 0.24, 0.95, 8), z > 0 ? fur : fur2, L, [0, -0.45, 0]);
    mk(new THREE.IcosahedronGeometry(0.27, 1), fur2, L, [0, -1.0, 0.08], [0, 0, 0], [1, 0.55, 1.25]);
    for (let k = 0; k < 4; k++) mk(new THREE.ConeGeometry(0.035, 0.16, 4), claw, L, [-0.12 + k * 0.08, -1.08, 0.4], [Math.PI / 2 - 0.3, 0, 0], [1, 1, 1], false);
  }
  return B;
}
function bearPose(B, t, q = {}) {
  const g = q.gait || "stand", ph = q.ph || 0, L = B.legs; let y = 0.1, pitch = q.pitch || 0, roll = 0;
  L.forEach(l => l.rotation.set(0, 0, 0));
  if (g === "gallop") { const off = [0, 0.55, Math.PI, Math.PI + 0.55]; L.forEach((l, i) => l.rotation.x = 0.85 * Math.sin(ph + off[i]));
    pitch += 0.11 * Math.sin(ph + 1.6); y += 0.15 * Math.abs(Math.sin(ph)); }
  if (g === "walk") { const off = [0, Math.PI, 1.5 * Math.PI, 0.5 * Math.PI]; L.forEach((l, i) => l.rotation.x = 0.38 * Math.sin(ph + off[i]));
    y += 0.035 * Math.sin(2 * ph); roll = 0.035 * Math.sin(ph); }
  if (g === "skid") { L[0].rotation.x = L[1].rotation.x = -0.62; L[2].rotation.x = L[3].rotation.x = -0.32; pitch -= 0.14; y -= 0.08; }
  if (g === "stand") { y += 0.015 * Math.sin(t * 2); }
  const r = q.rear || 0; B.rear.rotation.x = -r; L[2].rotation.x += r; L[3].rotation.x += r;
  B.body.position.y = y; B.body.rotation.set(pitch, 0, roll);
  B.head.rotation.set((q.headX || 0) - pitch * 0.6, q.headY || 0, q.tilt || 0); B.jaw.rotation.x = q.jaw || 0;
}
function bearFace(B, mood, lx = 0, ly = 0) {
  const lid = { bored: 0.15, happy: 0.55, calm: -0.9, curious: -1.6, angry: -1.1 }[mood], br = { angry: [0.11, 0.45], calm: [0.15, 0], curious: [0.19, -0.15], bored: [0.13, 0], happy: [0.17, -0.2] }[mood] || [0.15, 0];
  B.lids.forEach(l => l.rotation.x = lid === undefined ? -1.6 : lid);
  B.brows.forEach((b, i) => { b.position.y = br[0]; b.rotation.z = (i ? 1 : -1) * br[1]; });
  B.pupils.forEach((p, i) => { p.position.x = lx * 0.045; p.position.y = ly * 0.045; const s = mood === "curious" ? 1.25 : mood === "angry" ? 0.85 : 1; p.scale.set(s, s, 0.5); });
}
// lying face-down flat (play dead): legs apart, hands clasped behind the neck. Sets C.root.rotation.x — reset it in your scene.
// head points along the character's facing direction; opt.peek (0..1) lifts the head a little.
function poseProne(C, t, opt = {}) {
  pose(C, "stand", t, {}); C.root.rotation.x = Math.PI / 2; C.root.position.y = 0.37 + (opt.y || 0);
  C.legs[0].rotation.z = -0.28; C.legs[1].rotation.z = 0.28;
  C.arms[0].rotation.set(0, -0.2, -2.55); C.arms[1].rotation.set(0, 0.2, 2.55);
  C.head.rotation.set(-0.15 - 0.35 * (opt.peek || 0), 0, 0);
}
// hands-and-knees crawl toward the character's own +z (opt.k = 0..1 stride, opt.up = 0..1 torso raised to a kneel). Face stays readable from the front.
function poseCrawl(C, t, opt = {}) {
  const k = opt.k === undefined ? 1 : opt.k, up = opt.up || 0, s = Math.sin(t * 8), tx = lerp(1.22, .2, up);
  pose(C, "stand", t, {}); C.root.position.y = -0.38 + (opt.y || 0) + Math.abs(s) * .02 * k;
  C.torso.rotation.x = tx; C.torso.rotation.z = s * .07 * k; C.head.rotation.set(-tx + .08, 0, s * .06 * k);
  C.legs[0].rotation.set(1.22 + .16 * s * k, 0, -.1); C.legs[1].rotation.set(1.22 - .16 * s * k, 0, .1);
  C.arms[0].rotation.set(-tx - .35 - .5 * s * k, 0, -.12); C.arms[1].rotation.set(-tx - .35 + .5 * s * k, 0, .12);
}
