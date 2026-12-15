// Episode: What if a piano fell from a skyscraper... and a cat caught it?  (needs core.js loaded first)
// Viewer request @gillavanillaa, sequel #3. Same city as the penny / bowling-ball episodes but at NIGHT: glowing windows (emissive maps),
// street lamps and a concert spotlight. ST = street (cat on the sidewalk, z = 1.5, ground y = 0.22), RF = tower roof.
let CUR = null; const TOWER_H = 160, FACE_Z = -6, G = 0.22;

function facadeTex(base, glass, lit, cols, rows, seed) {   // NIGHT version: returns {map, em}: some windows glow
  const mkC = () => { const c = document.createElement("canvas"); c.width = c.height = 256; return c; };
  const c = mkC(), e = mkC(), g = c.getContext("2d"), h = e.getContext("2d");
  g.fillStyle = base; g.fillRect(0, 0, 256, 256); h.fillStyle = "#000"; h.fillRect(0, 0, 256, 256); let s = seed;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647); for (let i = 0; i < 5; i++) r();
  const cw = 256 / cols, rh = 256 / rows;
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const on = r() < 0.36, b = [i * cw + cw * 0.14, j * rh + rh * 0.2, cw * 0.72, rh * 0.62];
    g.fillStyle = on ? lit : glass; g.fillRect(...b); if (on) { h.fillStyle = lit; h.fillRect(...b); } }
  return [c, e].map(k => { const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; });
}
const TEX = [facadeTex("#6a6488", "#2c3560", "#ffd98a", 6, 6, 7), facadeTex("#4c5078", "#232a52", "#ffe7b0", 6, 7, 11),
             facadeTex("#7a5a70", "#2e3158", "#ffc870", 7, 6, 19), facadeTex("#3e4a72", "#283a68", "#bfe4ff", 5, 8, 23)];
function tower(parent, x, z, w, d, h, ti, y0 = 0) {
  const rep = [Math.max(1, Math.round(w / 6)), Math.max(1, Math.round(h / 8))];
  const [map, em] = TEX[ti % TEX.length].map(q => { const t = q.clone(); t.needsUpdate = true; t.repeat.set(...rep); return t; });
  const b = mk(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ map, emissiveMap: em, emissive: 0xffffff, emissiveIntensity: 0.75, roughness: 0.8 }), parent, [x, y0 + h / 2, z]);
  mk(new THREE.BoxGeometry(w + 0.6, 0.8, d + 0.6), mat(0x3a3d5c), parent, [x, y0 + h + 0.4, z]); return b;
}
function lights(S, fogC, near, far) {
  S.fog = new THREE.Fog(fogC, near, far); S.add(new THREE.HemisphereLight(0x9fb0ff, 0x4a3f60, 1.25));
  const sun = new THREE.DirectionalLight(0xdfe4ff, 1.5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 140 }); sun.shadow.bias = -0.0008; S.add(sun); S.add(sun.target);
  const key = new THREE.PointLight(0xffc98a, 17, 16, 1.6); S.add(key); sun.key = key; return sun;
}
// ------------------------------------------------------------------ STREET set
const ST = new THREE.Scene(); const sunS = lights(ST, 0x2a2f5c, 60, 300);
{
  mk(new THREE.PlaneGeometry(800, 800), mat(0x4a4d66), ST, [0, -0.02, 0], [-Math.PI / 2, 0, 0], [1, 1, 1], false);
  mk(new THREE.BoxGeometry(400, 0.22, 10), mat(0x8d8ba0), ST, [0, 0.11, -1], [0, 0, 0], [1, 1, 1], false);       // sidewalk z -6..4
  for (let x = -200; x < 200; x += 2.5) mk(new THREE.BoxGeometry(0.05, 0.23, 10), mat(0x75738a), ST, [x, 0.115, -1], [0, 0, 0], [1, 1, 1], false);
  mk(new THREE.BoxGeometry(400, 0.26, 0.3), mat(0xb0aec0), ST, [0, 0.13, 4.0], [0, 0, 0], [1, 1, 1], false);       // curb
  mk(new THREE.PlaneGeometry(400, 14), mat(0x2c2e42, { roughness: 0.95 }), ST, [0, 0.0, 11], [-Math.PI / 2, 0, 0], [1, 1, 1], false);
  for (let x = -200; x < 200; x += 7) mk(new THREE.PlaneGeometry(3.5, 0.25), mat(0xf2d24a), ST, [x, 0.01, 11], [-Math.PI / 2, 0, 0], [1, 1, 1], false);
  // the tower (face at z = FACE_Z) + entrance canopy
  tower(ST, 0, FACE_Z - 12, 26, 24, TOWER_H, 0);
  mk(new THREE.BoxGeometry(9, 0.3, 2.4), mat(0xb5553c), ST, [0, 4.4, FACE_Z + 1.2]);
  mk(new THREE.BoxGeometry(6, 3.8, 0.2), new THREE.MeshStandardMaterial({ color: 0x5d7aa4, roughness: 0.75, metalness: 0 }), ST, [0, 1.9, FACE_Z + 0.05]);
  // neighbours on our side and across the street
  const hs = [70, 120, 55, 95, 140, 60, 85, 110];
  for (let i = 0; i < 8; i++) { const x = (i % 2 ? 1 : -1) * (24 + Math.floor(i / 2) * 22); tower(ST, x, FACE_Z - 12 - (i % 3) * 3, 18, 22, hs[i], i + 1); }
  for (let i = 0; i < 9; i++) tower(ST, -88 + i * 22, 32 + (i % 2) * 4, 18, 18, 40 + ((i * 37) % 90), i + 2);
  // lamps, planter trees, parked cars
  for (let x = -60; x <= 60; x += 15) { const l = grp(ST, [x + 6, 0.22, 3.3]);
    mk(new THREE.CylinderGeometry(0.08, 0.1, 5, 6), mat(0x2f343d), l, [0, 2.5, 0]); mk(new THREE.BoxGeometry(0.4, 0.22, 0.9), mat(0xffe2a0, { emissive: 0xffc860, emissiveIntensity: 1.6 }), l, [0, 5, -0.35]); }
  for (const x of [-9, 9, -24, 24]) { const t = grp(ST, [x, 0.22, 2.4]); mk(new THREE.BoxGeometry(1.4, 0.7, 1.4), mat(0x8a8276), t, [0, 0.35, 0]);
    mk(new THREE.CylinderGeometry(0.12, 0.16, 1.6, 6), mat(0x6a4a2c), t, [0, 1.3, 0]); mk(new THREE.IcosahedronGeometry(1.2, 0), mat(0x5f9a45), t, [0, 2.6, 0]); }
  const carC = [0xe2a23a, 0x3b6fd8, 0xd8d8d8, 0xc0392b];
  for (let i = 0; i < 6; i++) { const c = grp(ST, [-40 + i * 15 + (i % 2) * 3, 0, 6.2]);
    mk(new THREE.BoxGeometry(4.2, 0.9, 1.9), mat(carC[i % 4], { roughness: 0.5 }), c, [0, 0.75, 0]);
    mk(new THREE.BoxGeometry(2.4, 0.75, 1.7), new THREE.MeshStandardMaterial({ color: 0x2a3644, roughness: 0.2 }), c, [-0.2, 1.55, 0]);
    for (const wx of [-1.3, 1.3]) for (const wz of [-0.85, 0.85]) mk(new THREE.CylinderGeometry(0.38, 0.38, 0.25, 12), mat(0x15161a), c, [wx, 0.38, wz], [Math.PI / 2, 0, 0]); }
}
// ------------------------------------------------------------------ ROOF set
const RF = new THREE.Scene(); const sunR = lights(RF, 0x2a2f5c, 60, 380);
{
  mk(new THREE.BoxGeometry(26, 1, 24), mat(0x77758c), RF, [0, -0.5, -9]);                    // deck (edge at z = 3)
  tower(RF, 0, -9, 26, 24, TOWER_H - 1, 0, -TOWER_H);                                        // the tower below the deck
  mk(new THREE.BoxGeometry(26, 1.05, 0.35), mat(0x9a96aa), RF, [0, 0.52, 2.85]);              // parapet
  mk(new THREE.BoxGeometry(3.4, 2.2, 2.4), mat(0xa8adb5), RF, [-6.5, 1.1, -4]); mk(new THREE.CylinderGeometry(0.9, 0.9, 0.3, 12), mat(0x60656e), RF, [-6.5, 2.3, -4]);
  mk(new THREE.CylinderGeometry(1.6, 1.6, 3, 10), mat(0x8a5a3a), RF, [7, 3.2, -8]); mk(new THREE.ConeGeometry(1.75, 1.1, 10), mat(0x6a4430), RF, [7, 5.2, -8]);
  for (const x of [5.8, 8.2]) mk(new THREE.CylinderGeometry(0.1, 0.1, 1.8, 6), mat(0x5a3a28), RF, [x, 0.9, -8]);
  mk(new THREE.CylinderGeometry(0.08, 0.12, 14, 6), mat(0xd8d8d8), RF, [-2, 7, -14]);
  // the city far below
  mk(new THREE.PlaneGeometry(1600, 1600), mat(0x3a3d5a), RF, [0, -TOWER_H, 0], [-Math.PI / 2, 0, 0], [1, 1, 1], false);
  for (let i = -10; i <= 10; i++) { mk(new THREE.PlaneGeometry(1600, 6), mat(0x2c2e42), RF, [0, -TOWER_H + 0.05, i * 40 + 20], [-Math.PI / 2, 0, 0], [1, 1, 1], false);
    mk(new THREE.PlaneGeometry(6, 1600), mat(0x2c2e42), RF, [i * 40 + 20, -TOWER_H + 0.05, 0], [-Math.PI / 2, 0, 0], [1, 1, 1], false); }
  let k = 0;
  for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) { if (Math.abs(i) <= 0 && Math.abs(j) <= 0) continue; k++;
    const h = 30 + ((k * 53) % 110) * (Math.abs(i) + Math.abs(j) < 3 ? 1 : 0.7);
    tower(RF, i * 40 + ((k * 7) % 9) - 4, j * 40 + ((k * 13) % 9) - 4, 16 + (k % 3) * 4, 16 + (k % 2) * 6, h, k, -TOWER_H); }
}

// ------------------------------------------------------------------ cast + props
const CS = 0.8;
const cat = makeCat(CAT_HERO_LOOK); ST.add(cat.root); cat.root.scale.setScalar(CS);
const bud = makeChar(BUDDY_LOOK); RF.add(bud.root);
const pS = makePiano(ST), pR = makePiano(RF);
const bench = grp(ST); mk(new THREE.BoxGeometry(0.95, 0.12, 0.5), mat(0xd23a3a, { emissive: 0x3a0808 }), bench, [0, 0.4, 0]);
mk(new THREE.BoxGeometry(1.0, 0.07, 0.55), mat(0x5a2612), bench, [0, 0.31, 0]);
for (const x of [-0.4, 0.4]) for (const z of [-0.19, 0.19]) mk(new THREE.BoxGeometry(0.08, 0.3, 0.08), mat(0x5a2612), bench, [x, 0.15, z]);
// sheet music fluttering behind the falling piano
const sheets = []; for (let i = 0; i < 7; i++) sheets.push(mk(new THREE.PlaneGeometry(0.34, 0.46), new THREE.MeshStandardMaterial({ color: 0xfff8e8, side: THREE.DoubleSide, emissive: 0x666058 }), ST, [0, 0, 0], [0, 0, 0], [1, 1, 1], false));
// cracked crater under the cat after the catch
const crack = grp(ST, [0, G + 0.012, 1.5]); { const m = new THREE.MeshBasicMaterial({ color: 0x1c1b2c });
  mk(new THREE.CircleGeometry(0.62, 9), m, crack, [0, 0, 0], [-Math.PI / 2, 0, 0], [1, 1, 1], false);
  for (let i = 0; i < 9; i++) { const a = i * 0.7 + (i % 2) * 0.2, L = 0.9 + (i % 3) * 0.45; const b = grp(crack); b.rotation.y = a;
    mk(new THREE.ConeGeometry(0.09, L, 3), m, b, [0.5 + L / 2, 0, 0], [0, 0, -Math.PI / 2], [1, 1, 0.1], false); } }
// spotlight cone + bright pool (concert mode)
const cone = mk(new THREE.CylinderGeometry(0.5, 2.6, 14, 28, 1, true), new THREE.MeshBasicMaterial({ color: 0xffe6b0, transparent: true, opacity: 0.13, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), ST, [0, 7.2, 1.5], [0, 0, 0], [1, 1, 1], false);
cone.receiveShadow = false;
const pool = mk(new THREE.CircleGeometry(2.6, 36), new THREE.MeshBasicMaterial({ color: 0xffd890, transparent: true, opacity: 0.32, depthWrite: false, blending: THREE.AdditiveBlending }), ST, [0, G + 0.02, 1.5], [-Math.PI / 2, 0, 0], [1, 1, 1], false); pool.receiveShadow = false;
const spot = new THREE.SpotLight(0xffe2b0, 160, 24, 0.32, 0.5, 1.4); spot.position.set(0, 13, 3.2); spot.target.position.set(0, 0, 1.6); ST.add(spot); ST.add(spot.target);
// audience (end): neighbours clapping behind him
const crowd = [[-3.0, -1.2, { shirt: 0x58b27a, hair: 0x2b1d18, skin: 0x8d5a3c, pants: 0x2d3350 }], [-1.75, -2.0, { shirt: 0xe07ab0, hair: 0xe8c45a, skin: 0xf0c8a8, pants: 0x3b3b55 }],
  [2.2, -2.1, { shirt: 0x5a8fe0, hair: 0x4a2c1c, skin: 0xd9a57c, pants: 0x2a2a3a }], [3.3, -1.2, { shirt: 0xf08a3a, hair: 0x1c1c22, skin: 0xb57a52, pants: 0x444a66 }]]
  .map(([x, z, o]) => { const c = makeChar(Object.assign({ tuft: true, longSleeves: true }, o)); ST.add(c.root); c.root.position.set(x, G, z); c.x0 = x; return c; });
function makeCloud(S, n, col) { const g = grp(S); g.ms = [];
  for (let i = 0; i < n; i++) { const m = new THREE.MeshStandardMaterial({ color: col, roughness: 1, transparent: true, opacity: 0.95, depthWrite: false });
    const a = i * 2.4; const s = mk(new THREE.IcosahedronGeometry(0.34, 1), m, g, [Math.cos(a) * 0.9, 0.2, Math.sin(a) * 0.6], [i, i * 2, 0], [1, 1, 1], false);
    s.d = new THREE.Vector3(Math.cos(a), 0.25 + (i % 3) * 0.12, Math.sin(a) * 0.7); s.p0 = s.position.clone(); g.ms.push(s); } return g; }
const dust = makeCloud(ST, 14, 0xb9b4cc);
function cloud(g, q, spread, life) { g.visible = q >= 0 && q < life; if (!g.visible) return; const k = ease(q / life);
  g.ms.forEach(s => { s.position.copy(s.p0).addScaledVector(s.d, spread * k); s.scale.setScalar(0.4 + 0.45 * k); s.material.opacity = 0.85 * (1 - sstep(life * 0.4, life, q)); }); }

// ------------------------------------------------------------------ helpers
function reset() {
  for (const o of [pS, pR, bench, crack, dust, cone, pool]) o.visible = false; sheets.forEach(s => s.visible = false); crowd.forEach(c => c.root.visible = false);
  spot.intensity = 0; cat.root.visible = true; cat.root.rotation.set(0, 0, 0); cat.root.position.set(0, G, 1.5); cat.root.scale.setScalar(CS); stretchArms(cat, 1); cat.spikes.visible = false;
  pS.rotation.set(0, 0, 0); pS.scale.setScalar(1); pR.rotation.set(0, 0, 0); bud.mug.visible = false; bud.root.visible = true; bud.root.rotation.set(0, 0, 0);
}
function concert(k = 1) { cone.visible = pool.visible = true; cone.material.opacity = 0.12 * k; pool.material.opacity = 0.14 * k; spot.intensity = 55 * k; }
function beforeR() { const S = CUR === RF ? sunR : sunS, c = cam.position;
  S.target.position.set(c.x, CUR === RF ? 0 : Math.max(0, c.y - 4), c.z - 6); S.position.set(c.x + 10, S.target.position.y + 26, c.z + 18);
  S.key.position.set(c.x * 0.6 + 0.8, c.y + 1.2, c.z * 0.75); }
function catA(C) { const a = anchors(C); const h = wp(C.head); h.y += 0.8 * CS; a.head = proj(h); return a; }
const CATCH_Y = 1.72;   // underside of the piano resting on his paws (cat standing on the sidewalk)
function holdPiano(T, dy = 0, tilt = 0) { pS.visible = true; pS.position.set(0, G + CATCH_Y + dy, 1.45); pS.rotation.set(0, 0.12, tilt); }

// ------------------------------------------------------------------ choreography
const SCENES = {
  hook(lt, T, s, dur) {   // FLASH-FORWARD near-freeze: cat with rubber arms up, piano a hand's width above his paws
    reset(); CUR = ST; const t2 = s[1] + 1.35, t3 = s[1] + 2.6;
    pose(cat, "catch", T, { y: G, k: 0.6 }); stretchArms(cat, 2.1); cat.root.rotation.y = 0.12; catTail(cat, T, 0.6, 9); concert(0.8);
    face(cat, lt < t3 ? "shock" : "smug", T); look(cat, 0, lt < t3 ? 1 : 0); if (lt < t3) cat.head.rotation.x = -0.18;
    holdPiano(T, 0.45 - lt * 0.05, 0.1 + 0.02 * Math.sin(T * 2)); pS.rotation.x = 0.16;
    const k = ease(lt / dur);
    if (lt < t2) camAt([lerp(1.4, 1.1, k), 1.5, lerp(8.0, 7.3, k)], [0, 1.6, 1.3]);
    else if (lt < t3) camAt([-2.2, 0.95, 5.9], [0, 1.65, 1.5]);
    else camAt([0.5, 1.6, lerp(5.6, 5.2, (lt - t3) / 2)], [0, 1.2, 1.5]);
    return Object.assign(catA(cat), { piano: proj(pS.position) });
  },
  drop(lt, T, s, dur) {   // roof at night: buddy shoves the piano over the parapet
    reset(); CUR = RF; const tPush = s[0] + 2.2, tTip = s[0] + 2.95; pR.visible = true;
    const slide = lt < tTip ? lerp(0, 0.45, ease(lt / tTip)) : 0.45 + (lt - tTip) * 0.9, q = Math.max(0, lt - tTip);
    pR.position.set(0.2, 1.05 - 4.9 * Math.max(0, q - 0.25) ** 2, 2.45 + slide); pR.rotation.x = q ? Math.min(2.4, 0.5 * q + 1.5 * q * q) : 0.015 * Math.sin(T * 17);
    if (lt < tTip) { pose(bud, "shove", T); face(bud, lt < tPush ? "neutral" : "smug", T); look(bud, -0.5, 0.2); bud.root.position.set(0.2, 0, 0.85 + slide); bud.head.rotation.y = -1.15; }
    else { pose(bud, lt > tTip + 0.75 ? "shrug" : "stand", T); face(bud, lt > tTip + 0.75 ? "happy" : "shock", T); bud.root.position.set(0.2, 0, 1.5); bud.root.rotation.y = -0.5; look(bud, -0.2, -0.6); }
    const k = ease(lt / dur);
    if (lt < s[0] + 1.35) camAt([lerp(-8.6, -8.2, k), 2.7, 4.2], [0.2, 1.45, 2.0]);
    else if (lt < tTip) camAt([-5.0, 2.2, 2.1], [0.2, 1.45, 1.75]);
    else camAt([-4.0, 1.5, 8.4], [0.2, lerp(1.5, 1.1, clamp(q)), 2.4]);
    return Object.assign(anchors(bud), { piano: proj(pR.position) });
  },
  fall(lt, T, s, dur) {   // tracking the tumbling piano down the glowing facade, sheet music trailing
    reset(); CUR = ST; cat.root.visible = false; const t2 = s[0] + 1.87, t3 = s[0] + 3.1, t4 = s[1], y = 145 - lt * 13; pS.visible = true;
    const p = new THREE.Vector3(0.4, y, FACE_Z + 3.4); pS.position.copy(p); pS.position.y -= 0.8;
    const flat = sstep(t2 - 0.3, t2 + 0.3, lt) * (1 - sstep(t4 - 0.2, t4 + 0.5, lt));
    pS.rotation.set(lerp(0.5 * Math.sin(T * 1.7), 0.12, flat), lerp(T * 1.1, 0.35, flat > 0.5 ? 1 : 0), lerp(0.45 * Math.sin(T * 2.3), 0.05 * Math.sin(T * 9), flat));
    sheets.forEach((o, i) => { o.visible = true; const q = (lt * (0.5 + i * 0.05) + i / 7) % 1; o.position.set(p.x + Math.sin(i * 2.1 + T * 2) * (0.7 + q), p.y + 0.9 + q * 3.2, p.z + Math.cos(i * 1.7 + T) * 0.7); o.rotation.set(T * 4 + i, T * 3 + i * 2, i); });
    const c = (dx, dy, dz, ly) => camAt([p.x + dx, p.y + dy, p.z + dz], [p.x, p.y + ly, p.z]);
    if (lt < t2) c(1.9, 2.0, 4.6, 0.3); else if (lt < t3) c(-0.6, -0.1, 4.6 - 0.5 * (lt - t2), 0.5); else if (lt < t4) c(-1.8, -3.4, 2.9, 0.5); else c(1.5 - (lt - t4) * 0.5, 2.6, 4.2, 0.1);
    const a = proj(p); return { piano: a, head: a, foot: a, root: a };
  },
  catch(lt, T, s, dur) {   // street: cat cracks his knuckles ... CLANG, caught. Arms compress, pavement cracks, he goes smug
    reset(); CUR = ST; const tHit = s[2] + 0.35; concert(0.9);
    if (lt < tHit) {
      const up = sstep(s[2] - 0.35, s[2] + 0.1, lt);
      if (lt < s[1]) { pose(cat, "stand", T, { y: G }); face(cat, "neutral", T); look(cat, 0.3, 1); cat.head.rotation.x = -0.25; cat.root.rotation.y = 0.3; }
      else if (up <= 0) { pose(cat, "shrug", T, { y: G }); face(cat, "smug", T); look(cat, 0.2, 0.1); cat.root.rotation.y = 0.15; }
      else { pose(cat, "catch", T, { y: G, k: 0.3 }); stretchArms(cat, lerp(1, 2.1, up)); face(cat, "angry", T); look(cat, 0, 1); cat.root.rotation.y = 0.12; }
      catTail(cat, T, 0.4, 5);
      if (tHit - lt < 0.5) holdPiano(T, (tHit - lt) * 16, 0.12);
      const k = ease(lt / s[1]);
      if (lt < s[1]) camAt([lerp(2.0, 1.4, k), 1.2, lerp(7.2, 5.9, k)], [0.1, 1.15, 1.4]);
      else if (up <= 0) camAt([-0.5, 1.35, 4.6], [0, 1.2, 1.5]);
      else camAt([1.4, 1.6, 8.0], [0, 1.6, 1.3]);
      return catA(cat);
    }
    const q = lt - tHit, sq = Math.exp(-q * 5) * Math.cos(q * 22);   // squash + springy recovery
    cloud(dust, q, 2.2, 0.9); dust.position.set(0, G, 1.5); crack.visible = true;
    pose(cat, "catch", T, { y: G, k: q < 1 ? 2 : 0.8 }); stretchArms(cat, 2.1 - 0.75 * Math.max(0, sq)); cat.root.scale.set(CS * (1 + 0.22 * sq), CS * (1 - 0.2 * sq), CS); cat.root.rotation.y = 0.12; catTail(cat, T, 0.8, 14);
    face(cat, q < 0.55 ? "shock" : "smug", T); look(cat, 0, 0.1);
    holdPiano(T, -0.5 * Math.max(0, sq), 0.03 * Math.sin(T * 16) * Math.exp(-q)); 
    const sh = 0.14 * Math.exp(-q * 6); camAt([1.4 + sh * Math.sin(T * 70), 1.6 + sh * Math.cos(T * 61), 8.0 - ease(q / 1.2) * 0.6], [0, 1.6, 1.3]);
    return Object.assign(catA(cat), { piano: proj(pS.position) });
  },
  play(lt, T, s, dur) {   // he sets it down and plays. Profile-ish stage shot -> close-up on the paws -> front close-up
    reset(); CUR = ST; stage(T); const t2 = s[0] + 2.3, t3 = s[1], t4 = s[1] + 0.95;
    face(cat, lt < t3 ? "happy" : "smug", T); look(cat, 0.5, lt < t3 ? -0.4 : 0.1); cat.head.rotation.y = lt < t2 ? -0.5 : lt < t3 ? -0.7 : -0.95;
    const k = ease(lt / dur);
    if (lt < t2) camAt([lerp(-1.0, -0.6, k), 2.0, lerp(8.2, 7.4, k)], [0.45, 1.3, 1.5]);
    else if (lt < t3) { const q = (lt - t2) / (t3 - t2); camAt([lerp(-0.4, 0.1, q), 2.5, 5.2], [0.42, 0.95, 1.5]); }
    else if (lt < t4) camAt([0.6, 1.5, 4.7], [0.1, 1.3, 1.5]);
    else camAt([-1.6, 1.5, lerp(7.0, 6.6, k)], [0.45, 1.25, 1.5]);
    return Object.assign(catA(cat), { piano: proj(new THREE.Vector3(1.3, 2.1, 1.5)) });
  },
  end(lt, T, s, dur) {   // the bench falls ... and lands perfectly behind him. He sits, keeps playing, crowd cheers
    reset(); CUR = ST; stage(T); const tB = s[0] + 1.3, tL = tB + 0.3, tSit = tL + 0.22, t2 = s[1]; bench.visible = lt > tB - 0.45;
    bench.rotation.y = Math.PI / 2; bench.position.set(-0.42, G + Math.max(0, (tL - lt) * 15), 1.5);
    const sit = ease((lt - tSit) / 0.2);
    crowd.forEach((c, i) => { c.root.visible = true; pose(c, "yell", T + i * 0.7, { y: G }); face(c, "happy", T); look(c, 0, 0); c.root.rotation.y = -c.x0 * 0.08; });
    if (lt < tSit) { if (lt > tB - 0.5) { pose(cat, "stand", T, { y: G }); cat.root.rotation.y = 1.0; face(cat, "shock", T); look(cat, 0, 1); cat.head.rotation.x = -0.3; } else { face(cat, "happy", T); look(cat, 0.2, 0); cat.head.rotation.y = -0.5; } }
    else { cat.root.position.set(lerp(cat.root.position.x, -0.36, sit), G + 0.26 * sit, 1.5); cat.legs.forEach(l => l.rotation.x = -1.2 * sit); face(cat, lt < t2 + 0.2 ? "smug" : "happy", T); look(cat, 0.1, 0); cat.head.rotation.y = -0.75; }
    cloud(dust, lt - tL, 1.1, 0.6); dust.position.set(-0.42, G - 0.1, 1.5);
    const k = ease(lt / dur);
    if (lt < tB - 0.45) camAt([1.0, 2.0, 8.8], [0.2, 1.45, 1.2]);
    else if (lt < t2) camAt([-1.2, 1.6, 8.4], [0.3, 1.5, 1.2]);
    else camAt([lerp(0.6, 0.2, k), 2.2, lerp(9.8, 9.3, k)], [0.3, 1.75, 1.0]);
    return Object.assign(catA(cat), { bench: proj(bench.position) });
  },
};
// concert layout: piano on the right with its keyboard facing -x (turned a little to us), cat in front of it facing +x / camera
function stage(T) {
  concert(1); crack.visible = false; pS.visible = true; pS.position.set(1.15, G, 1.35); pS.rotation.y = -Math.PI / 2 + 0.5; playKeys(pS, T);
  pose(cat, "play", T, { y: G }); stretchArms(cat, 1.25); cat.root.position.x = 0.02; cat.root.position.z = 1.75; cat.root.rotation.y = Math.PI / 2 - 0.5; catTail(cat, T, 0.5, 6.5);
}
window.EP = { scenes: SCENES, sceneFor: () => CUR, interior: () => false, beforeRender: beforeR };
window.ready = true;
