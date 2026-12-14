// Episode: What if a bowling ball fell from a skyscraper... onto a cat with 9 lives?  (needs core.js loaded first)
// Viewer request @gillavanillaa. Sets reused from the penny episode (sequel): ST = city street at the foot of a 100-floor
// tower (face at z = -6, the cat on the sidewalk at z = 1.5); RF = the tower's roof (deck y = 0, parapet top y = 1.05 at z = 2.85,
// no railing) with the city ~160 units below. The hero is a ginger cat this time (makeCat + CAT_HERO_LOOK: glasses + red shorts).
let CUR = null;
const TOWER_H = 160, FACE_Z = -6;

function facadeTex(base, glass, lit, cols, rows, seed) {
  const c = document.createElement("canvas"); c.width = 256; c.height = 256; const g = c.getContext("2d");
  g.fillStyle = base; g.fillRect(0, 0, 256, 256); let s = seed;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const cw = 256 / cols, rh = 256 / rows;
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    g.fillStyle = r() < 0.18 ? lit : glass; g.fillRect(i * cw + cw * 0.14, j * rh + rh * 0.2, cw * 0.72, rh * 0.62);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
const TEX = [facadeTex("#c9c2b4", "#5d7690", "#f6e7b0", 4, 4, 7), facadeTex("#8b95a5", "#3d5068", "#e9f1ff", 3, 5, 11),
             facadeTex("#d9b48c", "#4f6a84", "#ffe2a0", 4, 3, 19), facadeTex("#6f7d8c", "#9fc3e0", "#ffffff", 2, 6, 23)];
function tower(parent, x, z, w, d, h, ti, y0 = 0) {
  const t = TEX[ti % TEX.length].clone(); t.needsUpdate = true; t.repeat.set(Math.max(1, Math.round(w / 3)), Math.max(1, Math.round(h / 3)));
  const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.8, flatShading: true });
  const b = mk(new THREE.BoxGeometry(w, h, d), m, parent, [x, y0 + h / 2, z]);
  mk(new THREE.BoxGeometry(w + 0.6, 0.8, d + 0.6), mat(0x5a5f6a), parent, [x, y0 + h + 0.4, z]);   // roof cap
  return b;
}
function lights(S, fogC, near, far) {
  S.fog = new THREE.Fog(fogC, near, far);
  S.add(new THREE.HemisphereLight(0xeaf4ff, 0x6a6a72, 1.3));
  const sun = new THREE.DirectionalLight(0xfff0dc, 2.2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 140 }); sun.shadow.bias = -0.0008;
  S.add(sun); S.add(sun.target); return sun;
}
// ------------------------------------------------------------------ STREET set
const ST = new THREE.Scene(); const sunS = lights(ST, 0xcfdcea, 70, 330);
{
  mk(new THREE.PlaneGeometry(800, 800), mat(0x6c6f76), ST, [0, -0.02, 0], [-Math.PI / 2, 0, 0], [1, 1, 1], false);
  mk(new THREE.BoxGeometry(400, 0.22, 10), mat(0xc9c4ba), ST, [0, 0.11, -1], [0, 0, 0], [1, 1, 1], false);       // sidewalk z -6..4
  for (let x = -200; x < 200; x += 2.5) mk(new THREE.BoxGeometry(0.05, 0.23, 10), mat(0xaaa59b), ST, [x, 0.115, -1], [0, 0, 0], [1, 1, 1], false);
  mk(new THREE.BoxGeometry(400, 0.26, 0.3), mat(0xe0dcd2), ST, [0, 0.13, 4.0], [0, 0, 0], [1, 1, 1], false);       // curb
  mk(new THREE.PlaneGeometry(400, 14), mat(0x3e4148, { roughness: 0.95 }), ST, [0, 0.0, 11], [-Math.PI / 2, 0, 0], [1, 1, 1], false);
  for (let x = -200; x < 200; x += 7) mk(new THREE.PlaneGeometry(3.5, 0.25), mat(0xf2d24a), ST, [x, 0.01, 11], [-Math.PI / 2, 0, 0], [1, 1, 1], false);
  // the tower (face at z = FACE_Z) + entrance canopy
  tower(ST, 0, FACE_Z - 12, 26, 24, TOWER_H, 0);
  mk(new THREE.BoxGeometry(9, 0.3, 2.4), mat(0xb5553c), ST, [0, 4.4, FACE_Z + 1.2]);
  mk(new THREE.BoxGeometry(6, 3.8, 0.2), new THREE.MeshStandardMaterial({ color: 0x7d9ab4, roughness: 0.25, metalness: 0.2 }), ST, [0, 1.9, FACE_Z + 0.05]);
  // neighbours on our side and across the street
  const hs = [70, 120, 55, 95, 140, 60, 85, 110];
  for (let i = 0; i < 8; i++) { const x = (i % 2 ? 1 : -1) * (24 + Math.floor(i / 2) * 22); tower(ST, x, FACE_Z - 12 - (i % 3) * 3, 18, 22, hs[i], i + 1); }
  for (let i = 0; i < 9; i++) tower(ST, -88 + i * 22, 32 + (i % 2) * 4, 18, 18, 40 + ((i * 37) % 90), i + 2);
  // lamps, planter trees, parked cars
  for (let x = -60; x <= 60; x += 15) { const l = grp(ST, [x + 6, 0.22, 3.3]);
    mk(new THREE.CylinderGeometry(0.08, 0.1, 5, 6), mat(0x2f343d), l, [0, 2.5, 0]); mk(new THREE.BoxGeometry(0.35, 0.18, 0.9), mat(0x2f343d), l, [0, 5, -0.35]); }
  for (const x of [-9, 9, -24, 24]) { const t = grp(ST, [x, 0.22, 2.4]); mk(new THREE.BoxGeometry(1.4, 0.7, 1.4), mat(0x8a8276), t, [0, 0.35, 0]);
    mk(new THREE.CylinderGeometry(0.12, 0.16, 1.6, 6), mat(0x6a4a2c), t, [0, 1.3, 0]); mk(new THREE.IcosahedronGeometry(1.2, 0), mat(0x5f9a45), t, [0, 2.6, 0]); }
  const carC = [0xe2a23a, 0x3b6fd8, 0xd8d8d8, 0xc0392b];
  for (let i = 0; i < 6; i++) { const c = grp(ST, [-40 + i * 15 + (i % 2) * 3, 0, 6.2]);
    mk(new THREE.BoxGeometry(4.2, 0.9, 1.9), mat(carC[i % 4], { roughness: 0.5 }), c, [0, 0.75, 0]);
    mk(new THREE.BoxGeometry(2.4, 0.75, 1.7), new THREE.MeshStandardMaterial({ color: 0x2a3644, roughness: 0.2 }), c, [-0.2, 1.55, 0]);
    for (const wx of [-1.3, 1.3]) for (const wz of [-0.85, 0.85]) mk(new THREE.CylinderGeometry(0.38, 0.38, 0.25, 12), mat(0x15161a), c, [wx, 0.38, wz], [Math.PI / 2, 0, 0]); }
}
// ------------------------------------------------------------------ ROOF set
const RF = new THREE.Scene(); const sunR = lights(RF, 0xc8d8ea, 60, 420);
{
  mk(new THREE.BoxGeometry(26, 1, 24), mat(0x9b968c), RF, [0, -0.5, -9]);                    // deck (edge at z = 3)
  tower(RF, 0, -9, 26, 24, TOWER_H - 1, 0, -TOWER_H);                                        // the tower below the deck
  mk(new THREE.BoxGeometry(26, 1.05, 0.35), mat(0xb8b2a6), RF, [0, 0.52, 2.85]);              // parapet
  mk(new THREE.BoxGeometry(3.4, 2.2, 2.4), mat(0xa8adb5), RF, [-6.5, 1.1, -4]); mk(new THREE.CylinderGeometry(0.9, 0.9, 0.3, 12), mat(0x60656e), RF, [-6.5, 2.3, -4]);
  mk(new THREE.CylinderGeometry(1.6, 1.6, 3, 10), mat(0x8a5a3a), RF, [7, 3.2, -8]); mk(new THREE.ConeGeometry(1.75, 1.1, 10), mat(0x6a4430), RF, [7, 5.2, -8]);
  for (const x of [5.8, 8.2]) mk(new THREE.CylinderGeometry(0.1, 0.1, 1.8, 6), mat(0x5a3a28), RF, [x, 0.9, -8]);
  mk(new THREE.CylinderGeometry(0.08, 0.12, 14, 6), mat(0xd8d8d8), RF, [-2, 7, -14]);
  // the city far below
  mk(new THREE.PlaneGeometry(1600, 1600), mat(0x7a7e86), RF, [0, -TOWER_H, 0], [-Math.PI / 2, 0, 0], [1, 1, 1], false);
  for (let i = -10; i <= 10; i++) { mk(new THREE.PlaneGeometry(1600, 6), mat(0x3e4148), RF, [0, -TOWER_H + 0.05, i * 40 + 20], [-Math.PI / 2, 0, 0], [1, 1, 1], false);
    mk(new THREE.PlaneGeometry(6, 1600), mat(0x3e4148), RF, [i * 40 + 20, -TOWER_H + 0.05, 0], [-Math.PI / 2, 0, 0], [1, 1, 1], false); }
  let k = 0;
  for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) { if (Math.abs(i) <= 0 && Math.abs(j) <= 0) continue; k++;
    const h = 30 + ((k * 53) % 110) * (Math.abs(i) + Math.abs(j) < 3 ? 1 : 0.7);
    tower(RF, i * 40 + ((k * 7) % 9) - 4, j * 40 + ((k * 13) % 9) - 4, 16 + (k % 3) * 4, 16 + (k % 2) * 6, h, k, -TOWER_H); }
}
// ------------------------------------------------------------------ cast + props
const CS = 0.8;                                        // cat scale (head ≈ a person's head, body smaller)
const catS = makeCat(CAT_HERO_LOOK); ST.add(catS.root); catS.root.scale.setScalar(CS);
const catR = makeCat(CAT_HERO_LOOK); RF.add(catR.root); catR.root.scale.setScalar(CS);
const ghost = ghostify(makeCat(CAT_HERO_LOOK)); ST.add(ghost.root); ghost.root.scale.setScalar(CS * 0.85);
const bud = makeChar(BUDDY_LOOK); RF.add(bud.root);
function makeBall(parent, r) {   // glossy purple bowling ball with 3 finger holes
  const g = grp(parent);
  mk(new THREE.SphereGeometry(r, 24, 18), mat(0x5b2a9a, { flatShading: false, roughness: 0.18, metalness: 0.15, emissive: 0x1a0830, emissiveIntensity: 0.4 }), g);
  for (const [x, y] of [[-0.18, 0.35], [0.18, 0.35], [0, 0.05]]) {
    const v = new THREE.Vector3(x, y, 1).normalize();
    const h = mk(new THREE.CylinderGeometry(r * 0.12, r * 0.12, r * 0.06, 12), mat(0x0c0612, { flatShading: false }), g, v.clone().multiplyScalar(r * 0.985).toArray(), [0, 0, 0], [1, 1, 1], false);
    h.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v); }
  return g;
}
const BALL_R = 0.42;
const ballS = makeBall(ST, BALL_R), ball2S = makeBall(ST, BALL_R), ballR = makeBall(RF, BALL_R), ball2R = makeBall(RF, BALL_R);
// poof cloud (lost a life) + dust ring (landing)
function makeCloud(S, n, col) { const g = grp(S); g.ms = [];
  for (let i = 0; i < n; i++) { const m = new THREE.MeshStandardMaterial({ color: col, roughness: 1, transparent: true, opacity: 0.95, depthWrite: false });
    const a = i * 2.4, b = (i % 5) / 5 * 2 - 0.8; const s = mk(new THREE.IcosahedronGeometry(0.42, 1), m, g, [Math.cos(a) * 0.5, 0.5 + b * 0.5, Math.sin(a) * 0.4], [i, i * 2, 0], [1, 1, 1], false);
    s.d = new THREE.Vector3(Math.cos(a), b * 0.8 + 0.25, Math.sin(a) * 0.7); s.p0 = s.position.clone(); g.ms.push(s); }
  return g; }
const poof = makeCloud(ST, 14, 0xf4f1ea), dust = makeCloud(ST, 10, 0xd8d0c0);
function cloud(g, q, spread, life) { g.visible = q >= 0 && q < life; if (!g.visible) return; const k = ease(q / life);
  g.ms.forEach((s, i) => { s.position.copy(s.p0).addScaledVector(s.d, spread * k); s.scale.setScalar((0.6 + 0.9 * k) * (1 - 0.15 * Math.sin(i))); s.material.opacity = 0.95 * (1 - sstep(life * 0.45, life, q)); }); }

// ------------------------------------------------------------------ helpers
function reset() {
  for (const o of [ballS, ball2S, ballR, ball2R, poof, dust, ghost.root]) o.visible = false;
  for (const C of [catS, catR]) { C.root.rotation.set(0, 0, 0); C.spikes.visible = false; C.root.visible = true; }
  catS.root.position.set(0, 0.22, 1.5); bud.root.rotation.set(0, 0, 0); bud.root.position.set(0.5, 0, 2.15); bud.mug.visible = false; bud.root.visible = true;
}
function sunAt() { const S = CUR === RF ? sunR : sunS; const c = cam.position;
  S.target.position.set(c.x, CUR === RF ? 0 : Math.max(0, c.y - 6), c.z - 6); S.position.set(c.x + 14, S.target.position.y + 30, c.z + 18); }
function hands(C) { const a = C.arms[0].localToWorld(new THREE.Vector3(0, -0.78, 0)), b = C.arms[1].localToWorld(new THREE.Vector3(0, -0.78, 0)); return a.add(b).multiplyScalar(0.5); }
function headTop(C) { const h = wp(C.head); return new THREE.Vector3(h.x, h.y + 0.95 * CS, h.z); }
function spinBall(o, T, k = 1) { o.rotation.set(T * 3 * k, T * 1.3 * k, 0.4); }
function catA(C) { const a = anchors(C); const h = wp(C.head); h.y += 0.8 * CS; a.head = proj(h); return a; }

// ------------------------------------------------------------------ choreography
const SCENES = {
  hook(lt, T, s, dur) {   // FLASH-FORWARD: the cat on the sidewalk staring up at a bowling ball a metre above his head (near-freeze)
    reset(); CUR = ST; const C = catS, t2 = s[1] + 1.65;
    pose(C, "stand", T, { y: 0.22 }); catTail(C, T, 0.5, 6); C.root.rotation.set(0, 0.3, 0);
    face(C, lt < 0.2 ? "neutral" : "shock", T); look(C, 0.15, 1); C.head.rotation.x = -0.35;
    const h = headTop(C); ballS.visible = true; ballS.position.set(h.x + 0.05, h.y + 0.95 - lt * 0.06, h.z + 0.1); spinBall(ballS, lt * 0.15);
    const k = ease(lt / dur);
    if (lt < t2) camAt([lerp(1.8, 1.6, k), 0.9, lerp(6.4, 6.0, k)], [0.15, 1.3, 1.0]);
    else camAt([-1.1, 1.05, 4.9], [0.05, 1.5, 1.2]);
    return Object.assign(catA(C), { ball: proj(ballS.position) });
  },
  drop(lt, T, s, dur) {   // the roof: buddy holds the ball over the parapet, lets go; then tracking it down the facade
    reset(); const tRel = 1.0, t2 = s[0] + 2.58, t3 = s[1];
    if (lt < t2) {
      CUR = RF; catR.root.visible = false; pose(bud, "hold", T); face(bud, lt < tRel ? "smug" : "happy", T); look(bud, 0, -0.6);
      bud.root.position.set(0.5, 0, 2.05);
      if (lt > tRel) { pose(bud, "shrug", T); face(bud, "happy", T); }
      ballR.visible = true; const hd = new THREE.Vector3(0.75, 1.3, 3.0);
      if (lt < tRel) ballR.position.copy(hd);
      else { const q = lt - tRel; ballR.position.set(hd.x, hd.y - 0.5 * 9.8 * q * q, hd.z + q * 0.6); }
      spinBall(ballR, T, lt < tRel ? 0.05 : 1);
      const k = ease(lt / t2);
      camAt([lerp(-2.4, -1.9, k), lerp(1.1, 0.9, k), lerp(7.6, 6.8, k)], [0.4, lerp(1.6, 1.25, k), 2.4]);
      return Object.assign(anchors(bud), { ball: proj(ballR.position) });
    }
    CUR = ST; const q = lt - t2; const y = 150 - q * 12 - q * q * 2.5; ballS.visible = true; spinBall(ballS, T, 2);
    const p = new THREE.Vector3(0.4, y, FACE_Z + 2.2); ballS.position.copy(p);
    if (lt < t3) camAt([p.x + 1.6, p.y - 1.8, p.z + 3.0], [p.x, p.y, p.z]);
    else { const r = lt - t3; camAt([p.x - 1.0, p.y - 3.2 - r * 0.4, p.z + 2.0], [p.x, p.y + 0.4, p.z]); }
    return { ball: proj(p), head: proj(p), foot: proj(p), root: proj(p) };
  },
  hit(lt, T, s, dur) {   // street: cat licking his paw ... POOF. Cloud clears: frazzled cat, ball beside him, his ghost floats up waving
    reset(); CUR = ST; const C = catS, tHit = s[1];
    C.root.rotation.set(0, 0.35, 0);
    if (lt < tHit) {
      pose(C, "lick", T, { y: 0.22 }); catTail(C, T, 0.3, 2.5); face(C, "happy", T); look(C, 0.4, -0.3);
      if (lt > tHit - 0.9) { ballS.visible = true; const q = tHit - lt; const h = headTop(C); ballS.position.set(h.x, h.y + BALL_R + q * 14, h.z); spinBall(ballS, T, 2); }
      const k = ease(lt / tHit); camAt([lerp(2.6, 2.2, k), 1.3, lerp(7.8, 7.1, k)], [0.1, 0.95, 1.3]);
      return catA(C);
    }
    const q = lt - tHit;
    cloud(poof, q, 1.4, 1.1); poof.position.set(0, 0.22, 1.5);
    pose(C, "stand", T, { shiver: q < 1.2 ? 1 : 0.3 }); C.root.position.y = 0.22; C.spikes.visible = true; catTail(C, T, 0.15, 9);
    face(C, "shock", T); look(C, 0, 0.2);
    ballS.visible = true; ballS.position.set(0.85, 0.22 + BALL_R * 0.75, 1.75); ballS.rotation.set(0.3, 0.6, 0);
    ghost.root.visible = q > 0.35; const gq = Math.max(0, q - 0.35);
    pose(ghost, "wave", T); face(ghost, "happy", T); look(ghost, 0, 0); catTail(ghost, T, 0.4, 4);
    ghost.root.position.set(-0.15 + Math.sin(gq * 3) * 0.15, 0.6 + gq * 1.6, 1.4); ghost.m.ghost.opacity = 0.55 * clamp(gq / 0.3);
    camAt([1.6, 1.4, 8.6], [0.2, 1.45, 1.3]);
    return Object.assign(catA(C), { ghost: proj(wp(ghost.head)), ball: proj(ballS.position) });
  },
  slip(lt, T, s, dur) {   // roof: the cat stomps along the parapet and yells at the buddy (holding ball #2) ... slips off the edge
    reset(); CUR = RF; const C = catR, tYell = 1.35, tSlip = s[0] + 2.88;
    bud.root.position.set(1.0, 0, 0.9); bud.root.rotation.set(0, -0.5, 0); ball2R.visible = true;
    pose(bud, "hold", T); face(bud, lt < tSlip ? "neutral" : "shock", T); look(bud, -0.6, 0.2);
    ball2R.position.copy(hands(bud)).add(new THREE.Vector3(-0.35, 0.05, -0.2));
    C.root.rotation.set(0, Math.PI - 0.3, 0);
    if (lt < tYell) { pose(C, "walk", T, { y: 1.05 }); C.root.position.set(lerp(-2.3, -0.6, lt / tYell), 1.05, 2.85); face(C, "angry", T); look(C, 0.4, 0); catTail(C, T, 0.6, 8); }
    else if (lt < tSlip) { pose(C, "yell", T, { y: 1.05 }); C.root.position.set(-0.6, C.root.position.y, 2.85); face(C, "angry", T); look(C, 0.5, 0.2); catTail(C, T, 0.7, 10); }
    else { const q = lt - tSlip; pose(C, "float", T); face(C, "scared", T); look(C, 0, 1); catTail(C, T, 1, 14);
      C.root.position.set(-0.6, 1.05 + (q < 0.25 ? q * 1.2 : 0.3 - 4.9 * (q - 0.25) * (q - 0.25) * 0.9), 2.85 + q * 1.3);
      C.root.rotation.set(ease(q / 0.6) * 1.3, Math.PI - 0.3, 0); }
    const k = ease(lt / dur);
    if (lt < tSlip) camAt([lerp(-1.6, -1.3, k), 2.4, lerp(-4.4, -3.8, k)], [0.3, 1.5, 2.2]);
    else { const q = lt - tSlip, c = C.root.position;
      if (q < 0.45) camAt([-1.3, 2.7, -3.4], [0.0, 1.2, 2.6]);
      else { bud.root.visible = false; ball2R.visible = false; camAt([-1.2, 3.0, 3.2], [c.x, c.y - 0.6, c.z + 0.2]); } }
    return catA(C);
  },
  para(lt, T, s, dur) {   // free fall past the facade: tumbling upside down -> righting reflex -> spread out like a parachute
    reset(); CUR = ST; const C = catS, tTw = s[1], tSp = s[1] + 1.22;
    const y = 120 - lt * 9; const p = new THREE.Vector3(0.6, y, FACE_Z + 3.0); C.root.position.copy(p);
    catTail(C, T, 1, 12);
    if (lt < tTw) { pose(C, "yell", T); C.root.position.y = y; face(C, "scared", T); look(C, 0, -1);
      C.root.rotation.set(0.3 * Math.sin(lt * 3), 0.4 * Math.sin(lt * 2), Math.PI + 0.35 * Math.sin(lt * 4)); }
    else if (lt < tSp) { const k = ease((lt - tTw) / 0.9); pose(C, "land", T); C.root.position.y = y; face(C, k < 0.6 ? "shock" : "neutral", T); look(C, 0, -0.6);
      C.root.rotation.set(0, 0, lerp(Math.PI, 0, k)); C.head.rotation.z = (1 - k) * -0.8; }
    else { const k = ease((lt - tSp) / 0.6); pose(C, "float", T); C.root.position.y = y; face(C, lt > s[1] + 2.6 ? "smug" : "happy", T); look(C, 0.3, -0.4);
      C.root.rotation.set(lerp(0, 0.85, k), 0.25, 0); }
    const c = C.root.position;
    if (lt < tTw) camAt([c.x + 1.4, c.y + 0.2, c.z + 3.6], [c.x, c.y - 1.15, c.z]);
    else if (lt < tSp) camAt([c.x - 1.6, c.y + 0.2, c.z + 3.0], [c.x, c.y + 0.6, c.z]);
    else { const k = ease((lt - tSp) / (dur - tSp)); camAt([c.x + lerp(1.0, 1.6, k), c.y - lerp(2.4, 2.9, k), c.z + lerp(2.6, 3.4, k)], [c.x, c.y + 0.5, c.z]); }
    return catA(C);
  },
  end(lt, T, s, dur) {   // lands perfectly (dust ring, smug) ... then a shadow: the buddy dropped ball #2. Freeze on the CTA.
    reset(); CUR = ST; const C = catS, tLand = 0.22, t2 = s[1], t3 = s[2];
    C.root.rotation.set(0, 0.3, 0); catTail(C, T, 0.4, 4);
    if (lt < t2) {
      if (lt < tLand) { pose(C, "float", T); C.root.position.y = 0.22 + (tLand - lt) * 26; face(C, "happy", T); }
      else if (lt < tLand + 0.35) { pose(C, "land", T, { y: 0.22 }); face(C, "happy", T); }
      else { pose(C, "shrug", T, { y: 0.22 }); face(C, "smug", T); look(C, 0.4, 0.1); }
      cloud(dust, lt - tLand, 1.6, 0.9); dust.position.set(0, 0.0, 1.5); dust.scale.set(1, 0.4, 1);
      const k = ease(lt / t2); camAt([lerp(2.6, 2.2, k), 1.3, lerp(7.8, 7.0, k)], [0.1, 1.0, 1.3]);
      return catA(C);
    }
    // ball #2 coming down at him; he looks up
    pose(C, "stand", T, { y: 0.22 }); face(C, lt < t2 + 0.6 ? "neutral" : "shock", T); look(C, 0.1, 1); C.head.rotation.x = -0.4;
    const h = headTop(C); ball2S.visible = true; spinBall(ball2S, T, 1.2);
    if (lt < t3) { const q = (lt - t2) / (t3 - t2);
      ball2S.position.set(h.x + 0.1, h.y + lerp(7.5, 2.2, ease(q)), h.z + 0.15);
      camAt([2.2, lerp(9.8, 9.2, q), 3.4], [0.0, 0.6, 1.4]); }
    else { const q = lt - t3; ball2S.position.set(h.x + 0.05, h.y + 0.62 - Math.min(q, 4) * 0.02, h.z + 0.1);
      camAt([1.8, 1.0, 8.6], [0.1, 1.2, 0.9]); C.root.rotation.y = 0.25; }
    return Object.assign(catA(C), { ball: proj(ball2S.position) });
  },
};

window.EP = { scenes: SCENES, sceneFor: () => CUR, interior: () => false, beforeRender: sunAt };
window.ready = true;
