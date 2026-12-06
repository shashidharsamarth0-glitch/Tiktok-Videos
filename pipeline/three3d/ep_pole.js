// Episode: What if you licked a frozen lamppost?  (needs core.js loaded first)
// One sunny winter-afternoon street set (sky is drawn in 2D behind it by ep3d_pole.py): snowy sidewalk, a green metal
// lamppost, houses with lit windows, pines, snowbanks. Tongues are added to the cast here (addTongue) — the tongue tip
// is kept glued to the pole surface by moving the character (glue()).
const S = new THREE.Scene();
S.fog = new THREE.Fog(0xf3d9c4, 28, 120);
S.add(new THREE.HemisphereLight(0xcfe0ff, 0x8a8fb0, 1.25));
const sun = new THREE.DirectionalLight(0xffe2bd, 2.3); sun.position.set(10, 12, 9); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 60 });
sun.shadow.bias = -0.0008; S.add(sun); S.add(sun.target);
const POLE_R = 0.09;
let frostRing, lampGlow;
{
  const snow = mat(0xf4f6ff, { roughness: 0.95 });
  const g = new THREE.PlaneGeometry(200, 120, 70, 40); const pa = g.attributes.position;
  for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), y = pa.getY(i); pa.setZ(i, Math.sin(x * 0.4) * 0.05 + Math.sin(y * 0.5 + x * 0.2) * 0.05 + (rnd() - 0.5) * 0.04); }
  g.computeVertexNormals(); mk(g, snow, S, [0, 0, -30], [-Math.PI / 2, 0, 0], [1, 1, 1], false);
  mk(new THREE.PlaneGeometry(200, 2.6), mat(0xb9bdd6, { roughness: 1 }), S, [0, 0.03, 0.2], [-Math.PI / 2, 0, 0], [1, 1, 1], false);     // shovelled sidewalk
  mk(new THREE.PlaneGeometry(200, 6), mat(0x6d7088, { roughness: 1 }), S, [0, 0.02, 5.2], [-Math.PI / 2, 0, 0], [1, 1, 1], false);      // road
  for (let i = 0; i < 40; i++) mk(new THREE.IcosahedronGeometry(0.4 + rnd() * 0.5, 0), mat(0xe9edff), S, [-30 + i * 1.5, -0.1, 1.9 + rnd() * 0.4], [rnd(), rnd(), rnd()], [1.6, 0.55, 1], false);
  // houses
  const cols = [0xd98a5a, 0x7fa6c9, 0xe0c26a, 0x9d6fb0, 0x84b38a, 0xc96a6a];
  for (let i = 0; i < 9; i++) {
    const hx = -24 + i * 6.2, hz = -17 - (i % 2) * 2.5, w = 4.2 + (i % 3) * 0.6, h = 3.0 + (i % 2) * 0.8;
    const hg = grp(S, [hx, 0, hz]);
    mk(new THREE.BoxGeometry(w, h, 4), mat(cols[i % 6]), hg, [0, h / 2, 0]);
    mk(new THREE.CylinderGeometry(w * 0.62, w * 0.62, 4.3, 3), mat(0x9a6a72), hg, [0, h + w * 0.3, 0], [Math.PI / 2, 0, Math.PI / 2], [1, 0.75, 1]);
    mk(new THREE.CylinderGeometry(w * 0.63, w * 0.63, 4.4, 3), snow, hg, [0, h + w * 0.33, 0], [Math.PI / 2, 0, Math.PI / 2], [0.8, 0.76, 0.6]);
    for (const wx of [-w * 0.25, w * 0.25]) mk(new THREE.PlaneGeometry(0.8, 0.8), new THREE.MeshBasicMaterial({ color: 0xffd08a }), hg, [wx, h * 0.55, 2.01], [0, 0, 0], [1, 1, 1], false);
    mk(new THREE.PlaneGeometry(0.8, 1.5), mat(0x4a2c22), hg, [0, 0.75, 2.01], [0, 0, 0], [1, 1, 1], false);
  }
  const pineM = mat(0x2f6a5a), trunkM = mat(0x4a3830);
  const pine = (x, z, s) => { const p = grp(S, [x, 0, z]); mk(new THREE.CylinderGeometry(0.14 * s, 0.18 * s, 0.6 * s, 6), trunkM, p, [0, 0.3 * s, 0]);
    for (let k = 0; k < 3; k++) { const w = (1.2 - k * 0.3) * s, y = (0.6 + k * 0.85) * s;
      mk(new THREE.ConeGeometry(w, 1.4 * s, 7), pineM, p, [0, y + 0.7 * s, 0]); mk(new THREE.ConeGeometry(w * 0.55, 0.6 * s, 7), snow, p, [0, y + 1.12 * s, 0]); } };
  for (let i = 0; i < 14; i++) pine(-26 + i * 4.1 + rnd() * 1.5, -4.2 - rnd() * 2.5, 0.8 + rnd() * 0.6);
  for (let i = 0; i < 30; i++) pine(-40 + i * 3 + rnd(), -18 - rnd() * 10, 1.3 + rnd() * 0.9);
  // the lamppost (painted metal), at the origin
  const pm = mat(0x2f4f45, { metalness: 0.55, roughness: 0.35, flatShading: false });
  mk(new THREE.CylinderGeometry(0.2, 0.26, 0.4, 10), pm, S, [0, 0.2, 0]);
  mk(new THREE.CylinderGeometry(POLE_R, POLE_R, 4.4, 16), pm, S, [0, 2.4, 0]);
  mk(new THREE.TorusGeometry(0.13, 0.03, 6, 14), pm, S, [0, 1.1, 0], [Math.PI / 2, 0, 0]);
  mk(new THREE.CylinderGeometry(0.06, 0.06, 0.7, 8), pm, S, [0.3, 4.55, 0], [0, 0, Math.PI / 2]);
  mk(new THREE.ConeGeometry(0.32, 0.35, 8), pm, S, [0.62, 4.4, 0]);
  lampGlow = mk(new THREE.SphereGeometry(0.15, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffe6a8 }), S, [0.62, 4.22, 0], [0, 0, 0], [1, 1, 1], false);
  mk(new THREE.CylinderGeometry(0.16, 0.12, 0.08, 10), snow, S, [0.62, 4.6, 0]);
  frostRing = mk(new THREE.CylinderGeometry(POLE_R + 0.012, POLE_R + 0.012, 0.16, 16, 1, true), new THREE.MeshStandardMaterial({ color: 0xeaf6ff, emissive: 0x9fd4ff, emissiveIntensity: 0.4, transparent: true, opacity: 0, roughness: 0.3 }), S, [0, 1.8, 0], [0, 0, 0], [1, 1, 1], false);
}
function addTongue(C) {
  C.tongue = grp(C.head, [0, 0.22, 0.42]);
  C.tongueM = mk(new THREE.BoxGeometry(0.11, 0.035, 1), mat(0xe8707e, { roughness: 0.4 }), C.tongue, [0, 0, 0.5], [0, 0, 0], [1, 1, 1], false);
  C.tongueTip = grp(C.tongue, [0, 0, 1]); C.tongue.scale.set(1, 1, 0.001); C.tongue.visible = false;
}
const hero = makeChar(HERO_LOOK), bud = makeChar(BUDDY_LOOK);
S.add(hero.root); S.add(bud.root); addTongue(hero); addTongue(bud);
makePuffs(S);
// cocoa stream + drops for the pour
const streamM = mat(0x7a4426, { roughness: 0.3 });
const stream = mk(new THREE.CylinderGeometry(0.025, 0.035, 1, 6), streamM, S, [0, 0, 0], [0, 0, 0], [1, 1, 1], false);
const drips = []; for (let i = 0; i < 14; i++) drips.push({ m: mk(new THREE.IcosahedronGeometry(0.03, 0), streamM, S, [0, 0, 0], [0, 0, 0], [1, 1, 1], false), p: rnd(), dx: (rnd() - 0.5) * 0.3, dz: (rnd() - 0.5) * 0.3 });
const steamM = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0, roughness: 1, depthWrite: false });
const steam = []; for (let i = 0; i < 8; i++) steam.push({ m: mk(new THREE.IcosahedronGeometry(0.08, 1), steamM.clone(), S, [0, 0, 0], [0, 0, 0], [1, 1, 1], false), p: rnd() });

function reset(T) {
  [hero, bud].forEach(C => { C.tongue.visible = false; C.tongue.scale.set(1, 1, 0.001); if (C.mug) C.mug.visible = false; frost(C, 0); C.icicles.forEach(i => (i.visible = false)); });
  frostRing.material.opacity = 0; frostRing.scale.set(1, 1, 1); stream.visible = false; drips.forEach(d => (d.m.visible = false)); steam.forEach(s => (s.m.material.opacity = 0));
  hideBreath();
}
function hideBreath() { puffM.forEach(m => (m.opacity = 0)); }
function place(C, x, z, ry) { C.root.position.set(x, 0, z); C.root.rotation.set(0, ry, 0); }
function tongueOut(C, len) { C.tongue.visible = len > 0.01; C.tongue.scale.set(1, 1, Math.max(0.001, len)); }
// move the character (x/z only) so its tongue tip touches the pole surface at the current tongue length
function glue(C, len) {
  tongueOut(C, len); S.updateMatrixWorld(true);
  for (let it = 0; it < 3; it++) {
    const tip = wp(C.tongueTip), d = new THREE.Vector2(tip.x, tip.z); const L = d.length() || 1;
    const want = d.clone().multiplyScalar(POLE_R / L);
    C.root.position.x += want.x - tip.x; C.root.position.z += want.y - tip.z; S.updateMatrixWorld(true);
  }
  const tip = wp(C.tongueTip); frostRing.position.y = tip.y; return tip;
}
function tipPos(C) { S.updateMatrixWorld(true); return wp(C.tongueTip); }

// hero facing the pole from +x, turned ~25° toward the camera (+z) so his face reads
const HERO_RY = -Math.PI / 2 + 0.45;
function heroStuck(T, f, p = "stuck", len = 0.32) {
  place(hero, 0.8, 0.25, HERO_RY);
  if (p === "stuck") { pose(hero, "stand", T); hero.arms[0].rotation.set(-0.3, 0, -1.1 - 0.35 * Math.sin(T * 10)); hero.arms[1].rotation.set(-0.3, 0, 1.1 + 0.35 * Math.sin(T * 10 + 1));
    hero.legs[0].rotation.x = 0.25 * Math.sin(T * 8); hero.legs[1].rotation.x = -0.25 * Math.sin(T * 8); }
  else pose(hero, p, T);
  hero.torso.rotation.x = 0.12; hero.head.rotation.x = 0.1;
  face(hero, f, T); look(hero, -0.6, 0.1);
  const tip = glue(hero, len); breath(hero, T, 0.3, 1.6); return tip;
}

const SCENES = {
  hook(lt, T, s, dur) {   // cold open: already stuck, flailing, deadpan close-up after the opener
    reset(T); const tip = heroStuck(T, lt < s[1] ? "scared" : "shock"); frostRing.material.opacity = 0.9;
    place(bud, -1.7, 0.9, 0.5); pose(bud, "mug", T); bud.mug.visible = true; face(bud, "smug", T); look(bud, 0.8, 0.3);
    if (lt < s[1] + 0.1) { const k = ease(lt / 1.1); camAt([lerp(-0.6, -0.4, k), 2.2, lerp(5.2, 4.7, k)], [0.25, 1.85, 0.2]); }
    else { const k = ease((lt - s[1]) / (dur - s[1])); camAt([tip.x - 0.35, tip.y + 0.25, tip.z + lerp(2.4, 2.0, k)], [tip.x + 0.3, tip.y - 0.05, tip.z]); }
    return Object.assign(anchors(hero), { tip: proj(tip) });
  },
  dare(lt, T, s, dur) {
    reset(T); const t2 = s[1];
    place(bud, -1.5, 0.9, 0.55); pose(bud, lt < t2 ? (lt < 1.6 ? "mug" : "point") : "mug", T); bud.mug.visible = lt < 1.6 || lt >= t2;
    if (lt >= 1.6 && lt < t2) bud.root.rotation.y = 1.3;
    face(bud, lt < 1.6 ? "neutral" : "smug", T); look(bud, 0.8, 0);
    if (lt < t2) {
      place(hero, 1.35, 0.55, -0.6); pose(hero, lt < 1.6 ? "hug" : "shrug", T, { shiver: 0.5 }); face(hero, lt < 1.6 ? "neutral" : "smug", T); look(hero, -0.7, 0.2);
      breath(hero, T, 0.6, 1.7);
      const k = ease(lt / t2); camAt([lerp(-0.2, 0.3, k), lerp(2.9, 2.6, k), lerp(8.2, 7.2, k)], [0, 1.4, 0.4]);
      return anchors(hero);
    }
    const k = ease((lt - t2) / 0.45); heroStuck(T, k < 1 ? "smug" : "shock", "stand", lerp(0.0, 0.32, k));
    const tip = tipPos(hero); frostRing.material.opacity = 0.9 * clamp((lt - t2 - 0.4) / 0.3);
    camAt([-0.6, 2.1, 4.6], [0.35, 1.6, 0.2]);
    return Object.assign(anchors(hero), { tip: proj(tip) });
  },
  freeze(lt, T, s, dur) {
    reset(T); const tip = heroStuck(T, lt < 3.5 ? "shock" : "scared", lt < 3.5 ? "hugstill" : "stuck"); frostRing.material.opacity = 0.9;
    frostRing.scale.set(1, 1 + clamp(lt / 4), 1);
    place(bud, -1.6, 1.0, 0.5); pose(bud, "mug", T); bud.mug.visible = true; face(bud, "shock", T); look(bud, 0.8, 0.2);
    if (lt < 3.0) { const k = ease(lt / 3.0); camAt([tip.x - lerp(0.1, 0.2, k), tip.y + 0.3, tip.z + lerp(2.1, 1.7, k)], [tip.x + 0.2, tip.y - 0.05, tip.z]); }   // side close-up of the contact
    else { const k = ease((lt - 3.0) / 3.0); camAt([tip.x - lerp(0.6, 0.45, k), tip.y + 0.15, tip.z + lerp(2.0, 1.7, k)], [tip.x + 0.35, tip.y - 0.15, tip.z]); }   // face + tongue
    return Object.assign(anchors(hero), { tip: proj(tip) });
  },
  stuck(lt, T, s, dur) {
    reset(T); frostRing.material.opacity = 0.9; frostRing.scale.set(1, 2, 1);
    // tries to pull: leans back, tongue stretches like gum; then freezes still ("don't pull")
    const pull = lt > 0.6 && lt < 2.6 ? Math.sin(clamp((lt - 0.6) / 2.0) * Math.PI) : 0;
    const tip = heroStuck(T, lt < 0.6 ? "neutral" : (lt < 2.6 ? "scared" : "sad"), lt < 2.6 ? "stuck" : "hugstill", 0.32 + 0.45 * pull);
    hero.torso.rotation.x = 0.12 - 0.35 * pull;
    place(bud, -1.6, 1.0, 0.5); pose(bud, "mug", T); bud.mug.visible = true; face(bud, lt < 2.6 ? "shock" : "neutral", T); look(bud, 0.8, 0.2);
    if (lt < 3.0) { const k = ease(lt / 3.0); camAt([lerp(-0.4, -0.25, k), 2.0, lerp(5.2, 4.6, k)], [0.45, 1.5, 0.2]); }
    else { const k = ease((lt - 3.0) / 3.0); camAt([tip.x - 0.4, tip.y + 0.2, tip.z + lerp(2.2, 1.9, k)], [tip.x + 0.35, tip.y - 0.1, tip.z]); }
    return Object.assign(anchors(hero), { tip: proj(tip) });
  },
  fix(lt, T, s, dur) {
    reset(T);
    const tFree = dur - 1.0, tPour = 2.2;
    const freed = lt > tFree;
    let tip;
    if (!freed) { tip = heroStuck(T, lt < tPour ? "sad" : "neutral", "hugstill"); frostRing.material.opacity = 0.9 * (1 - clamp((lt - tPour - 0.6) / 1.6)); }
    else { const k = ease((lt - tFree) / 0.25); place(hero, 0.8, 0.25, HERO_RY); pose(hero, "lift", T); face(hero, "happy", T); look(hero, 0, 0.2);
      tongueOut(hero, 0.32 * (1 - k)); tip = tipPos(hero); hero.root.position.x += 0.15 * k; }
    // buddy walks up and pours the mug above the tongue
    const bx = lerp(-1.6, -0.55, ease(lt / 1.2));
    place(bud, bx, 0.75, 0.9); bud.mug.visible = true;
    if (lt < 1.2) pose(bud, "walk", T); else { pose(bud, "mug", T); bud.arms[1].rotation.x = -1.75; bud.arms[1].rotation.z = 0.15 + 0.5 * clamp((lt - 1.4) / 0.6); }
    face(bud, lt < tPour ? "neutral" : "happy", T); look(bud, 0.8, -0.3);
    S.updateMatrixWorld(true);
    const m = wp(bud.mug).add(new THREE.Vector3(0.05, 0.12, 0.05)), pouring = lt > tPour && lt < tFree + 0.3;
    const htip = pouring ? tipPos(hero) : m;
    if (pouring) { stream.visible = true; const mid = m.clone().add(htip).multiplyScalar(0.5); stream.position.copy(mid);
      stream.scale.set(1, m.distanceTo(htip), 1); stream.lookAt(htip); stream.rotateX(Math.PI / 2);
      drips.forEach(d => { d.m.visible = true; const k = (T * 1.6 + d.p) % 1; d.m.position.set(htip.x + d.dx * k, htip.y - k * 1.6, htip.z + d.dz * k); }); }
    steam.forEach(st => { const k = (T * 0.5 + st.p) % 1; st.m.position.set(m.x + Math.sin(k * 7 + st.p * 9) * 0.08, m.y + k * 0.7, m.z); st.m.scale.setScalar(0.6 + k * 1.6); st.m.material.opacity = 0.35 * Math.sin(k * Math.PI); });
    const k = ease(lt / dur);
    if (lt < tPour) camAt([lerp(-0.6, -0.4, k), 2.4, lerp(6.4, 5.6, k)], [0.15, 1.55, 0.3]);
    else camAt([lerp(0.9, 0.8, k), 2.3, lerp(4.4, 4.0, k)], [0.1, 1.75, 0.3]);
    return Object.assign(anchors(hero), { tip: proj(tip) });
  },
  end(lt, T, s, dur) {   // the buddy licks it "for science" — now HE is stuck
    reset(T);
    place(hero, 1.1, 0.7, -0.5); pose(hero, lt < s[1] ? "shrug" : "stand", T); face(hero, lt < 1.3 ? "shock" : "smug", T); look(hero, -0.8, 0); breath(hero, T, 0.5, 1.8);
    const k = ease((lt - 0.2) / 0.5);
    place(bud, -0.85, 0.3, Math.PI / 2 - 0.45); bud.mug.visible = false;
    pose(bud, lt < 1.2 ? "stand" : "hug", T, { shiver: lt > 1.2 ? 0.6 : 0 }); bud.torso.rotation.x = 0.12;
    face(bud, lt < 1.0 ? "happy" : "shock", T); look(bud, 0.6, 0.1);
    const tip = glue(bud, 0.32 * k); frostRing.material.opacity = 0.9 * clamp((lt - 0.8) / 0.3);
    const c = ease(lt / dur);
    if (lt < s[1]) camAt([lerp(0.5, 0.3, c), 2.3, lerp(5.8, 5.2, c)], [0.15, 1.5, 0.3]);
    else camAt([lerp(0.7, 0.5, c), 2.6, lerp(6.6, 6.2, c)], [0.2, 1.65, 0.3]);
    return Object.assign(anchors(hero), { tip: proj(tip), bud: anchors(bud).head });
  },
};

window.EP = { scenes: SCENES, sceneFor: id => S, interior: id => false };
window.ready = true;
