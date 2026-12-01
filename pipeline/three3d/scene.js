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

// ------------------------------------------------------------------ scenes / lights
const ext = new THREE.Scene(), inn = new THREE.Scene();
ext.fog = new THREE.Fog(0x7d7fb5, 30, 150);
ext.add(new THREE.HemisphereLight(0xa9b8ff, 0x5a5f8f, 1.35));
const moon = new THREE.DirectionalLight(0xdfe6ff, 2.0); moon.position.set(-14, 22, 16); moon.castShadow = true;
moon.shadow.mapSize.set(2048, 2048); Object.assign(moon.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 80 });
moon.shadow.bias = -0.0008; ext.add(moon); ext.add(moon.target);

// ------------------------------------------------------------------ ground, path, mountains, pines
{
  const g = new THREE.PlaneGeometry(260, 120, 90, 40); const pa = g.attributes.position;
  for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), y = pa.getY(i);
    const far = clamp((y - 6) / 40); pa.setZ(i, (Math.sin(x * 0.35) * 0.08 + Math.sin(y * 0.5 + x * 0.2) * 0.06) * (1 + far * 6) + (rnd() - 0.5) * 0.05); }
  g.computeVertexNormals();
  mk(g, mat(0xdfe6ff, { roughness: 0.95 }), ext, [40, 0, -40], [-Math.PI / 2, 0, 0], [1, 1, 1], false);
  mk(new THREE.PlaneGeometry(40, 2.2), mat(0x8f96c4, { roughness: 1 }), ext, [17, 0.02, 3.9], [-Math.PI / 2, 0, 0], [1, 1, 1], false);
  for (let i = 0; i < 70; i++) { const x = -40 + rnd() * 140, z = -60 - rnd() * 60, h = 14 + rnd() * 22;
    mk(new THREE.ConeGeometry(h * 0.8, h, 5 + Math.floor(rnd() * 3)), mat(0x8a90c8), ext, [x, h / 2 - 1, z], [0, rnd() * 3, 0], [1, 1, 1], false);
    mk(new THREE.ConeGeometry(h * 0.8 * 0.34, h * 0.34, 6), mat(0xf2f5ff), ext, [x, h - 1 - h * 0.17 + 0.05, z], [0, rnd() * 3, 0], [1, 1, 1], false); }
  const pineM = mat(0x24545a), trunkM = mat(0x4a3830), snowM = mat(0xf4f7ff);
  const pine = (x, z, s) => { const g = grp(ext, [x, 0, z]); g.rotation.y = rnd() * 6;
    mk(new THREE.CylinderGeometry(0.14 * s, 0.18 * s, 0.6 * s, 6), trunkM, g, [0, 0.3 * s, 0]);
    for (let k = 0; k < 3; k++) { const w = (1.2 - k * 0.3) * s, y = (0.6 + k * 0.85) * s;
      mk(new THREE.ConeGeometry(w, 1.4 * s, 7), pineM, g, [0, y + 0.7 * s, 0]);
      mk(new THREE.ConeGeometry(w * 0.55, 0.6 * s, 7), snowM, g, [0, y + 1.12 * s, 0]); } };
  for (let i = 0; i < 46; i++) pine(-24 + i * 2.6 + rnd() * 1.5, -5 - rnd() * 16, 0.9 + rnd() * 0.8);
  for (let i = 0; i < 9; i++) pine(6 + i * 6.5 + rnd() * 2, -2.2 - rnd() * 1.5, 0.7 + rnd() * 0.4);
  // snow mounds along the drive
  for (let i = 0; i < 30; i++) mk(new THREE.IcosahedronGeometry(0.5 + rnd() * 0.6, 0), mat(0xe8eeff), ext, [-6 + i * 1.6, -0.15, 5.6 + rnd() * 1.2], [rnd(), rnd(), rnd()], [1.6, 0.5, 1], false);
}

// ------------------------------------------------------------------ house (door + window + buddy)
const house = grp(ext, [-3.2, 0, -0.4]);
let door, doorLight, windowGlow;
{
  const wall = mat(0x8a4b3c), trim = mat(0x2b2028), roofM = mat(0x4b3640), snowM = mat(0xf4f7ff);
  // main body + a front wall with a real window opening (buddy stands inside, on the floor)
  mk(new THREE.BoxGeometry(6.4, 3.4, 3.8), wall, house, [0, 1.7, -0.6]);
  mk(new THREE.BoxGeometry(0.9, 3.4, 1.2), wall, house, [-2.75, 1.7, 1.9]);
  mk(new THREE.BoxGeometry(3.7, 3.4, 1.2), wall, house, [1.35, 1.7, 1.9]);
  mk(new THREE.BoxGeometry(1.8, 1.2, 1.2), wall, house, [-1.4, 0.6, 1.9]);
  mk(new THREE.BoxGeometry(1.8, 0.8, 1.2), wall, house, [-1.4, 3.0, 1.9]);
  const roof = mk(new THREE.CylinderGeometry(3.0, 3.0, 5.6, 3), roofM, house, [0, 4.25, 0], [Math.PI / 2, 0, Math.PI / 2], [1, 1.25, 1]);
  mk(new THREE.CylinderGeometry(3.05, 3.05, 5.7, 3), snowM, house, [0, 4.45, 0], [Math.PI / 2, 0, Math.PI / 2], [0.8, 1.27, 0.5]);
  mk(new THREE.BoxGeometry(0.7, 1.6, 0.7), mat(0x5a4040), house, [1.8, 4.9, -0.8]);           // chimney
  // door opening (glow) + hinged door
  mk(new THREE.PlaneGeometry(1.15, 2.2), new THREE.MeshBasicMaterial({ color: 0xffb35a }), house, [1.9, 1.1, 2.51], [0, 0, 0], [1, 1, 1], false);
  const hinge = grp(house, [1.32, 0, 2.52]); door = hinge;
  mk(new THREE.BoxGeometry(1.15, 2.2, 0.08), mat(0x5c3328), hinge, [0.575, 1.1, 0]);
  mk(new THREE.SphereGeometry(0.06, 8, 6), mat(0xd8b04a, { metalness: 0.6, roughness: 0.4 }), hinge, [1.0, 1.1, 0.06]);
  doorLight = new THREE.PointLight(0xffa850, 18, 9, 2); doorLight.position.set(1.9, 1.3, 3.2); house.add(doorLight);
  // window
  windowGlow = mk(new THREE.PlaneGeometry(1.8, 1.4), new THREE.MeshBasicMaterial({ color: 0xffc070 }), house, [-1.4, 1.9, 1.31], [0, 0, 0], [1, 1, 1], false);
  for (const [w, h, x, y] of [[2.0, 0.12, -1.4, 2.66], [2.0, 0.12, -1.4, 1.14], [0.12, 1.6, -2.36, 1.9], [0.12, 1.6, -0.44, 1.9]])
    mk(new THREE.BoxGeometry(w, h, 0.12), trim, house, [x, y, 2.6]);
  mk(new THREE.BoxGeometry(2.2, 0.12, 0.4), snowM, house, [-1.4, 2.75, 2.65]);
  const wl = new THREE.PointLight(0xffb060, 10, 7, 2); wl.position.set(-1.4, 2.0, 2.2); house.add(wl);
  // porch step + porch lamp
  mk(new THREE.BoxGeometry(2.0, 0.22, 1.2), mat(0x6e5a58), house, [1.9, 0.11, 3.1]);
  // wall thermometer
  mk(new THREE.BoxGeometry(0.16, 0.9, 0.06), mat(0xf0f0f6), house, [2.85, 1.9, 2.55], [0, 0, 0], [1, 1, 1], false);
  mk(new THREE.SphereGeometry(0.13, 10, 8), new THREE.MeshBasicMaterial({ color: 0xe23a3a }), house, [2.85, 1.42, 2.6], [0, 0, 0], [1, 1, 1], false);
}

// ------------------------------------------------------------------ mailbox
const mailbox = grp(ext, [36.4, 0, 3.6]); let lid, flag;
{
  mk(new THREE.BoxGeometry(0.16, 1.15, 0.16), mat(0x5a3d2e), mailbox, [0, 0.575, 0]);
  const body = mat(0x59657a, { metalness: 0.3, roughness: 0.5 });
  mk(new THREE.BoxGeometry(0.46, 0.32, 0.95), body, mailbox, [0, 1.31, 0], [0, Math.PI / 2, 0]);
  mk(new THREE.CylinderGeometry(0.23, 0.23, 0.95, 12, 1, false, 0, Math.PI), body, mailbox, [0, 1.47, 0], [0, 0, Math.PI / 2], [1, 1, 1]);
  mk(new THREE.CylinderGeometry(0.25, 0.25, 0.9, 10, 1, false, 0, Math.PI), mat(0xf4f7ff), mailbox, [0, 1.52, 0], [0, 0, Math.PI / 2], [1, 0.6, 1.05]);
  mk(new THREE.BoxGeometry(0.88, 0.5, 0.02), new THREE.MeshBasicMaterial({ color: 0x0a0a12 }), mailbox, [-0.476, 1.38, 0], [0, Math.PI / 2, 0], [0.5, 1, 1], false);
  lid = grp(mailbox, [-0.48, 1.15, 0]);
  mk(new THREE.BoxGeometry(0.04, 0.5, 0.48), body, lid, [0, 0.25, 0]);
  flag = mk(new THREE.BoxGeometry(0.04, 0.42, 0.14), mat(0xe23a3a), mailbox, [0.1, 1.42, 0.27]);
}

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
  if (o.mug) { C.mug = grp(C.arms[1], [0, -0.72, 0.12]);
    mk(new THREE.CylinderGeometry(0.11, 0.1, 0.22, 12), mat(0xf0ece4, { flatShading: false }), C.mug, [0, 0.05, 0]);
    mk(new THREE.CylinderGeometry(0.095, 0.095, 0.01, 12), mat(0x6b3a22), C.mug, [0, 0.15, 0]); C.mug.visible = false; }
  return C;
}
function face(C, f, T) {
  for (const k in C.mouth) C.mouth[k].visible = false;
  const m = { happy: "smile", smug: "smile", shock: "o", scared: "o", sad: "sad", neutral: "flat" }[f] || "flat";
  C.mouth[m].visible = true;
  C.mouth.o.scale.set(f === "scared" ? 0.7 : 1, f === "scared" ? 0.8 : 1.15 + 0.08 * Math.sin(T * 9), 0.45);
  C.mouth.smile.scale.set(f === "smug" ? 0.75 : 1, f === "smug" ? 0.6 : 1, 1); C.mouth.smile.position.x = f === "smug" ? 0.05 : 0;
  const br = { happy: [0.72, 0], smug: [0.7, -0.25], shock: [0.79, 0], scared: [0.74, 0.35], sad: [0.69, 0.3], neutral: [0.7, 0] }[f] || [0.7, 0];
  C.brows.forEach((b, i) => { const s = i ? 1 : -1; b.position.y = br[0]; b.rotation.z = f === "smug" ? (i ? -0.25 : 0.05) : -s * br[1]; });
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
  C.root.position.y = (opt.y || 0) + bob;
  if (opt.shiver) { C.torso.rotation.z = Math.sin(t * 61) * 0.035 * opt.shiver; C.head.rotation.y = Math.sin(t * 47) * 0.04 * opt.shiver; }
}
function frost(C, k) { // skin goes blue-ish, hair/brows frost white, nose red
  C.m.skin.color.copy(C.skin0).lerp(new THREE.Color(0x9cc4ff), k * 0.55);
  C.m.hair.color.copy(C.hair0).lerp(new THREE.Color(0xf4f8ff), k * 0.6);
  C.nose.material.color.copy(C.nose0).lerp(new THREE.Color(0xff5a5a), Math.min(1, k * 1.4));
}

const hero = makeChar({ skin: 0xf0c3a0, shirt: 0xf6f6f2, hair: 0xd8692a, shorts: 0xe23b3b, bareLegs: true, flipflops: true, glasses: true, tuft: true });
const buddy = makeChar({ skin: 0xc98d68, shirt: 0xf2c230, hair: 0x2b1d18, pants: 0x3b4a6b, longSleeves: true, beanie: 0xf2c230, beanieBand: 0x3b6fd8, scarf: 0x3b6fd8, mug: true });
ext.add(hero.root); ext.add(buddy.root);

// breath puffs + hot water particles
const puffM = [], puffs = [];
for (let i = 0; i < 4; i++) { const m = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0, roughness: 1, depthWrite: false }); puffM.push(m);
  const g = new THREE.Group(); for (let j = 0; j < 3; j++) { const s = new THREE.Mesh(new THREE.IcosahedronGeometry(0.12, 1), m); s.position.set(j * 0.09 - 0.09, (j % 2) * 0.05, 0); g.add(s); } ext.add(g); puffs.push(g); }
const drops = []; const dropM = mat(0x6fb8ff, { emissive: 0x2a6ab0, emissiveIntensity: 0.5 });
const flakeM = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, roughness: 1, depthWrite: false, emissive: 0x8899cc, emissiveIntensity: 0.3 });
for (let i = 0; i < 70; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.05, 0), dropM); ext.add(m);
  drops.push({ m, vx: 1.2 + rnd() * 2.6, vy: 3.2 + rnd() * 2.6, vz: (rnd() - 0.5) * 1.6, jx: rnd() - 0.5, jy: rnd() - 0.5, jz: rnd() - 0.5, r: 0.4 + rnd() }); }

function breath(C, t, strength = 1, period = 1.8) {
  const mp = new THREE.Vector3(); C.mouth.o.getWorldPosition(mp);
  const fw = new THREE.Vector3(0, 0, 1).applyQuaternion(C.head.getWorldQuaternion(new THREE.Quaternion()));
  puffs.forEach((g, i) => { const p = ((t / period) + i / puffs.length) % 1;
    const on = p < 0.75 && strength > 0; puffM[i].opacity = on ? 0.55 * strength * (1 - p / 0.75) : 0;
    const side = new THREE.Vector3(1, 0.25, 0).add(fw.clone().multiplyScalar(0.5)).normalize();
    g.position.copy(mp).addScaledVector(fw, 0.12).addScaledVector(side, 0.12 + p * 0.8); g.position.y += p * 0.3; g.scale.setScalar(0.35 + p * 1.6); g.lookAt(cam.position); });
}
function water(t0) { // t0 = seconds since the throw
  const o = new THREE.Vector3(-4.2, 2.3, 2.7);
  drops.forEach(d => { if (t0 < 0) { d.m.visible = false; return; } d.m.visible = true;
    const tt = Math.min(t0, 0.55) + Math.max(0, t0 - 0.55) * 0.12, frozen = t0 > 0.4;
    d.m.material = frozen ? flakeM : dropM;
    d.m.position.set(o.x + d.vx * tt + d.jx * (frozen ? 1.2 : 0) * clamp(t0 - 0.4), o.y + d.vy * tt - 4.9 * tt * tt * 0.5 + d.jy * clamp(t0 - 0.4) + 0.15 * Math.max(0, t0 - 0.6),
      o.z + d.vz * tt + d.jz * clamp(t0 - 0.4));
    d.m.scale.setScalar(frozen ? 1.2 + 2.2 * d.r * clamp((t0 - 0.4) / 0.4) : 1);
    flakeM.opacity = 0.9 * (1 - clamp((t0 - 3) / 2)); });
}
function hideFX() { puffM.forEach(m => m.opacity = 0); drops.forEach(d => d.m.visible = false); }

// ------------------------------------------------------------------ interior (end scene)
let fireLight, heroIn, buddyIn, fireM;
{
  inn.background = null;
  inn.add(new THREE.HemisphereLight(0xffd2a8, 0x5a3a2a, 0.9));
  const wallM = mat(0x8c4a30), floorM = mat(0x6b4029);
  mk(new THREE.PlaneGeometry(20, 8), wallM, inn, [0, 4, -2]);
  mk(new THREE.PlaneGeometry(20, 12), floorM, inn, [0, 0, 2], [-Math.PI / 2, 0, 0]);
  for (let i = 0; i < 10; i++) mk(new THREE.BoxGeometry(20, 0.01, 0.04), mat(0x4e2e1d), inn, [0, 0.005, -1.5 + i * 0.9], [0, 0, 0], [1, 1, 1], false);
  // window with night outside
  mk(new THREE.PlaneGeometry(2.4, 2.0), new THREE.MeshBasicMaterial({ color: 0x27346e }), inn, [-2.4, 2.7, -1.98]);
  for (let i = 0; i < 14; i++) mk(new THREE.CircleGeometry(0.03, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }), inn, [-3.5 + rnd() * 2.2, 1.8 + rnd() * 1.8, -1.97]);
  for (const [w, h, x, y] of [[2.6, 0.14, -2.4, 3.72], [2.6, 0.14, -2.4, 1.68], [0.14, 2.1, -3.62, 2.7], [0.14, 2.1, -1.18, 2.7], [0.08, 2.0, -2.4, 2.7]])
    mk(new THREE.BoxGeometry(w, h, 0.1), mat(0x3c2418), inn, [x, y, -1.93]);
  // fireplace
  const st = mat(0x6d6670); mk(new THREE.BoxGeometry(2.4, 2.2, 0.8), st, inn, [3.0, 1.1, -1.6]);
  mk(new THREE.BoxGeometry(2.8, 0.2, 1.0), mat(0x4a3a36), inn, [3.0, 2.25, -1.5]);
  mk(new THREE.BoxGeometry(1.4, 1.1, 0.1), new THREE.MeshBasicMaterial({ color: 0x1a0c08 }), inn, [3.0, 0.75, -1.18]);
  fireM = new THREE.MeshBasicMaterial({ color: 0xff8a2a });
  for (let i = 0; i < 4; i++) mk(new THREE.ConeGeometry(0.16, 0.55, 5), fireM, inn, [2.65 + i * 0.24, 0.55, -1.12]);
  fireLight = new THREE.PointLight(0xff8a3a, 40, 12, 1.6); fireLight.position.set(3.0, 1.0, 0); inn.add(fireLight);
  const key = new THREE.DirectionalLight(0xffd9b0, 1.2); key.position.set(4, 8, 6); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); inn.add(key);
  // rug
  mk(new THREE.CylinderGeometry(1.8, 1.8, 0.02, 20), mat(0x9a2f35), inn, [-0.4, 0.01, 1.2], [0, 0, 0], [1.3, 1, 0.8], false);
  heroIn = makeChar({ skin: 0xf0c3a0, shirt: 0xf6f6f2, hair: 0xd8692a, shorts: 0xe23b3b, bareLegs: true, flipflops: true, glasses: true, tuft: true });
  buddyIn = makeChar({ skin: 0xc98d68, shirt: 0xf2c230, hair: 0x2b1d18, pants: 0x3b4a6b, longSleeves: true, beanie: 0xf2c230, beanieBand: 0x3b6fd8, scarf: 0x3b6fd8, mug: true });
  inn.add(heroIn.root); inn.add(buddyIn.root);
  heroIn.blanket = mk(new THREE.ConeGeometry(0.9, 1.5, 9, 1, true), mat(0x3d6fc4, { side: THREE.DoubleSide }), heroIn.root, [0, 0.55, 0.05]);
  // steam
  heroIn.steam = [];
}

// ------------------------------------------------------------------ helpers
function camAt(p, l) { cam.position.set(...p); cam.lookAt(...l); }
function proj(v) { const q = v.clone().project(cam); return [(q.x + 1) / 2 * W, (1 - q.y) / 2 * H]; }
function wp(o) { return o.getWorldPosition(new THREE.Vector3()); }
function anchors(C) { const f = wp(C.toes[0] || C.legs[0]), h = wp(C.head); h.y += 0.45; return { head: proj(h), foot: proj(f), root: proj(wp(C.root)) }; }
function setHero(x, z, ry) { hero.root.position.set(x, 0, z); hero.root.rotation.set(0, ry, 0); }
function setBuddyWindow(f, T, p = "stand", k = 0) { buddy.root.position.set(-4.6, 0, 1.5); buddy.root.rotation.set(0, 0.25, 0); pose(buddy, p, T, { y: 0, k }); face(buddy, f, T); look(buddy, 0.6, -0.2); buddy.mug.visible = false; }
function heroFrost(k) { frost(hero, k); hero.icicles.forEach(i => (i.visible = k > 0.12)); hero.m.toe.emissiveIntensity = 0; }

// ------------------------------------------------------------------ choreography
const SCENES = {
  hook(lt, T, s, dur) {
    door.rotation.y = -1.9; lid.rotation.z = 0; hideFX();
    setHero(-0.6, 3.7, 0.15); const t2 = s[1];
    pose(hero, lt < t2 ? "stand" : "point", T); face(hero, lt < t2 ? "happy" : "smug", T); look(hero, lt < t2 ? 0 : 0.7, 0); heroFrost(0);
    if (lt >= t2) hero.root.rotation.y = 0.9;
    setBuddyWindow(lt > 1.5 ? "shock" : "happy", T);
    breath(hero, T, 0.7);
    const k = ease(lt / dur); camAt([lerp(-1.6, -1.9, k), lerp(3.3, 3.0, k), lerp(14.5, 13.0, k)], [-2.5, 1.15, 2.0]);
    return anchors(hero);
  },
  door(lt, T, s, dur) {
    door.rotation.y = -1.9; lid.rotation.z = 0; hideFX(); const t2 = s[1];
    const k = clamp((lt - t2) / 3.4), x = lerp(-0.6, 2.6, ease(k)), walking = lt > t2 && k < 1;
    setHero(x, lerp(3.7, 3.9, k), walking ? Math.PI / 2 : (lt > t2 ? 0.6 : 0.1));
    pose(hero, walking ? "walk" : (lt < t2 ? "shrug" : "stand"), T, { shiver: 0.3 }); face(hero, lt < t2 ? "neutral" : "happy", T); look(hero, 0, 0); heroFrost(0.05);
    setBuddyWindow("smug", T); breath(hero, T);
    const cx = lerp(-2.3, 1.6, ease(k)); camAt([cx + 0.8, 3.0, 13.5], [cx, 1.2, 2.5]);
    return anchors(hero);
  },
  breath(lt, T, s, dur) {
    door.rotation.y = -1.9; lid.rotation.z = 0; const t2 = s[1];
    setHero(2.6, 3.9, 0.25); const shocked = lt < t2;
    pose(hero, "stand", T, { shiver: 0.4 }); face(hero, shocked ? "shock" : "neutral", T); look(hero, shocked ? 0 : -0.8, shocked ? 0 : 0.1); heroFrost(0.18);
    hero.icicles.forEach(i => (i.visible = lt > 1.0));
    const tw = lt - (t2 + 1.4);
    setBuddyWindow(tw > 0.8 ? "smug" : "happy", T, tw > -0.6 && tw < 0.5 ? "throw" : "stand", clamp((tw + 0.6) / 0.7));
    breath(hero, T, 1.0, 1.9); water(tw);
    const k = ease((lt - t2 + 0.3) / 1.4);
    camAt([lerp(3.05, -0.2, k), lerp(2.1, 3.2, k), lerp(7.7, 18.5, k)], [lerp(2.6, -0.9, k), lerp(1.85, 1.3, k), lerp(3.9, 2.8, k)]);
    return anchors(hero);
  },
  walk(lt, T, s, dur) {
    door.rotation.y = -1.9; lid.rotation.z = 0; water(-1); const t2 = s[1], t3 = s[2];
    const x = 3.4 + lt * 1.25; setHero(x, 3.9, Math.PI / 2 - 0.35);
    pose(hero, lt < t2 ? "walk" : "hug", T * (lt < t2 ? 1 : 0.9), { shiver: lt < t2 ? 0.2 : 1 }); face(hero, lt < t2 ? "neutral" : (lt < t3 ? "scared" : "sad"), T); look(hero, 0, 0);
    heroFrost(lerp(0.2, 0.7, clamp(lt / dur)));
    setBuddyWindow("smug", T); breath(hero, T);
    camAt([x + 4.0, 2.6, 10.0], [x + 0.5, 1.1, 3.9]);
    return anchors(hero);
  },
  frost(lt, T, s, dur) {
    water(-1); const t2 = s[1];
    const x = 18.3 + lt * 1.0; lid.rotation.z = 0; setHero(x, 3.9, Math.PI / 2 - 0.45);
    pose(hero, "trudge", T, { shiver: 0.8 }); face(hero, "scared", T); look(hero, 0.3, 0);
    heroFrost(0.8); hero.m.toe.emissiveIntensity = clamp((lt - t2) / 0.4) * (1.6 + 0.6 * Math.sin(T * 8));
    breath(hero, T, 0.9, 1.4);
    camAt([x + 5.0, 1.8, 9.5], [x + 0.5, 1.1, 3.9]);
    return anchors(hero);
  },
  mailbox(lt, T, s, dur) {
    water(-1); const t2 = s[1];
    const x = lerp(34.6, 35.3, ease(lt / 1.0)); setHero(x, 3.75, Math.PI / 2 - 0.25);
    lid.rotation.z = ease((lt - 1.3) / 0.5) * 1.6;
    pose(hero, lt < 1.0 ? "trudge" : (lt < 2.6 ? "point" : "hugstill"), T, { shiver: 0.7 }); face(hero, lt < 2.2 ? "happy" : (lt < t2 ? "shock" : "sad"), T);
    if (lt > 2.2 && lt < t2) { hero.root.rotation.y = 0.9; look(hero, 0, 0); } else look(hero, 0.6, 0);
    heroFrost(0.85); hero.m.toe.emissiveIntensity = 1.2;
    breath(hero, T, 0.9, 1.6);
    const k = ease(lt / 2.5); camAt([lerp(39.0, 38.3, k), 2.4, lerp(11.5, 10.5, k)], [35.6, 1.2, 3.7]);
    return Object.assign(anchors(hero), { mailbox: proj(wp(mailbox).add(new THREE.Vector3(0, 1.4, 0))) });
  },
  end(lt, T, s, dur) {
    heroIn.root.position.set(-0.6, 0, 1.0); heroIn.root.rotation.set(0, 0.25, 0);
    pose(heroIn, "sit", T, { shiver: clamp(1 - lt / 6) * 0.6 }); face(heroIn, "sad", T); look(heroIn, 0.8, 0.1);
    frost(heroIn, lerp(0.8, 0.15, clamp(lt / 7)));
    heroIn.m.lens.opacity = lerp(0.95, 0.35, clamp((lt - 3) / 5)); heroIn.m.lens.color.set(0xffffff); // glasses fog up indoors
    buddyIn.root.position.set(1.0, 0, 1.4); buddyIn.root.rotation.set(0, -0.45, 0);
    pose(buddyIn, "mug", T); face(buddyIn, "smug", T); look(buddyIn, -0.7, -0.2); buddyIn.mug.visible = true;
    fireLight.intensity = 40 + 8 * Math.sin(T * 9) + 5 * Math.sin(T * 23);
    const k = ease(lt / dur); camAt([lerp(0.4, 0.2, k), 2.6, lerp(9.0, 8.2, k)], [0.2, 0.95, 0.6]);
    return Object.assign(anchors(heroIn), { mug: proj(wp(buddyIn.mug).add(new THREE.Vector3(0, 0.2, 0))) });
  },
};

window.renderAt = (id, lt, T, sents, dur) => {
  const a = SCENES[id](lt, T, sents, dur);
  const scene = id === "end" ? inn : ext;
  moon.target.position.set(cam.position.x, 0, 0); moon.position.set(cam.position.x - 14, 22, 16);
  R.render(scene, cam);
  a.interior = id === "end"; return a;
};
window.ready = true;
