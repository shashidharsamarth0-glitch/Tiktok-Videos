// Episode: What if you grew back to normal size — from a bacterium to human?  (needs core.js loaded first)
// Viewer request ("Back to normal"), part 3 of the shrink saga (ep_tiny.js → ep_micro.js → this).
// ONE kitchen set inside a WORLD group that is scaled by g (world-scaling: the hero stays size 1, the world shrinks as he
// "grows"). The buddy (with his cocoa mustache from the last episode) lives inside WORLD; the hero dangles from the
// mustache, falls to the floor, lifts a crumb, then the world shrinks back to g = 1 (normal size).
const K = new THREE.Scene();
K.background = new THREE.Color(0xf6e7c9); K.fog = new THREE.Fog(0xf6e7c9, 20, 60);
K.add(new THREE.HemisphereLight(0xfff1dc, 0x8a7a66, 1.25));
const sun = new THREE.DirectionalLight(0xfff0d8, 2.0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 0.5, far: 120 }); sun.shadow.bias = -0.0008;
K.add(sun); K.add(sun.target);
const WORLD = grp(K);
const bud = makeChar(BUDDY_LOOK); WORLD.add(bud.root);
let stache, foam = [], buns = [];
{
  const cv = document.createElement("canvas"); cv.width = cv.height = 256; const g = cv.getContext("2d");
  g.fillStyle = "#efe4cf"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#9fb8a6"; g.fillRect(0, 0, 128, 128); g.fillRect(128, 128, 128, 128);
  const tex = new THREE.CanvasTexture(cv); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(16, 16); tex.colorSpace = THREE.SRGBColorSpace;
  mk(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 }), WORLD, [0, 0, 0], [-Math.PI / 2, 0, 0], [1, 1, 1], false);
  mk(new THREE.PlaneGeometry(80, 24), mat(0xf6e7c9), WORLD, [0, 12, -4]);
  const cab = mat(0x6f9c88);
  for (let i = 0; i < 7; i++) { mk(new THREE.BoxGeometry(1.3, 1.0, 0.7), cab, WORLD, [-4.2 + i * 1.4, 0.5, -3.6]); mk(new THREE.BoxGeometry(1.3, 0.8, 0.5), cab, WORLD, [-4.2 + i * 1.4, 3.2, -3.7]); }
  mk(new THREE.BoxGeometry(10, 0.1, 0.8), mat(0xe9e4dc), WORLD, [0, 1.05, -3.6]);
  mk(new THREE.PlaneGeometry(1.8, 1.2), new THREE.MeshBasicMaterial({ color: 0xa9d8ff }), WORLD, [2.2, 2.1, -3.95]);
  for (const [w, h, x, y] of [[1.9, 0.07, 2.2, 2.7], [1.9, 0.07, 2.2, 1.5], [0.07, 1.25, 1.27, 2.1], [0.07, 1.25, 3.13, 2.1], [0.05, 1.25, 2.2, 2.1]])
    mk(new THREE.BoxGeometry(w, h, 0.05), mat(0xffffff), WORLD, [x, y, -3.9]);
  // fridge + plant for depth
  mk(new THREE.BoxGeometry(1.2, 2.6, 0.9), mat(0xeef2f4), WORLD, [-4.6, 1.3, -3.3]);
  const pot = grp(WORLD, [3.6, 1.1, -3.5]); mk(new THREE.CylinderGeometry(0.16, 0.12, 0.25, 8), mat(0xd9774a), pot, [0, 0.12, 0]);
  for (let i = 0; i < 5; i++) mk(new THREE.ConeGeometry(0.07, 0.45, 5), mat(0x4fa04a), pot, [Math.cos(i * 1.3) * 0.06, 0.45, Math.sin(i * 1.3) * 0.06], [Math.cos(i) * 0.4, 0, Math.sin(i) * 0.4]);
  // the cocoa mustache (callback to the bacterium episode): wide foamy brown bar on the upper lip
  stache = grp(bud.head, [0, 0.29, 0.47]);
  const sm = mat(0x6b3a22, { roughness: 0.5 }), fm = mat(0xc89a72, { roughness: 0.7 });
  mk(new THREE.BoxGeometry(0.42, 0.07, 0.06), sm, stache, [0, 0, 0]);
  for (let i = 0; i < 7; i++) foam.push(mk(new THREE.IcosahedronGeometry(0.035, 0), i % 2 ? fm : sm, stache, [-0.18 + i * 0.06, -0.035, 0.02], [i, i * 2, 0]));
  // a couple of dust bunnies on the floor (in world units, near the buddy's feet)
  for (const [x, z, s] of [[-1.3, 0.9, 0.09], [1.5, 0.3, 0.07]]) { const b = grp(WORLD, [x, 0, z]); buns.push(b);
    for (let i = 0; i < 9; i++) { const r = s * (0.4 + rnd() * 0.5); mk(new THREE.IcosahedronGeometry(r, 1), mat(i % 3 ? 0xb9b2a8 : 0x9e968c, { roughness: 1 }), b, [(rnd() - 0.5) * s, r * 0.8, (rnd() - 0.5) * s]); } }
}
const hero = makeChar(HERO_LOOK); K.add(hero.root);
const crumb = grp(K); mk(new THREE.IcosahedronGeometry(1, 1), mat(0xe0a75a, { roughness: 0.9 }), crumb, [0, 0, 0], [0.3, 0.5, 0], [1.25, 0.75, 1]);
mk(new THREE.IcosahedronGeometry(0.45, 0), mat(0xb9772f), crumb, [0.5, 0.35, 0.3]);

const BUD_ROOT = [0, 0, 0];
function setWorld(g, budPose, T) {
  WORLD.scale.setScalar(g); stache.rotation.set(0, 0, 0); stache.scale.set(1, 1, 1); hero.toes.forEach(t => (t.material.emissiveIntensity = 0)); hero.arms.forEach(a => a.scale.set(1, 1, 1));
  K.fog.near = 4 * g + 6; K.fog.far = 14 * g + 30;
  bud.root.position.set(...BUD_ROOT); bud.root.rotation.set(0, 0, 0);
  pose(bud, budPose, T); bud.mug.visible = budPose === "mug" || budPose === "offer";
  if (budPose === "offer") { bud.arms[1].rotation.set(-1.35, 0.35, 0.15); }
  sun.position.set(6 * g + 4, 14 * g + 6, 10 * g + 6); sun.target.position.set(0, 0, 0);
  Object.assign(sun.shadow.camera, { left: -6 * g - 4, right: 6 * g + 4, top: 6 * g + 4, bottom: -6 * g - 4, far: 40 * g + 60 }); sun.shadow.camera.updateProjectionMatrix();
  K.updateMatrixWorld(true);
}
function stacheWorld() { return wp(stache); }
function hang(T, f, kick = 1) {   // hero dangling from the mustache by both hands
  const s = stacheWorld();
  pose(hero, "lift", T);
  hero.root.position.set(s.x, s.y - 0.06 - 2.14 - 0.3, s.z + 1.0); hero.arms.forEach(a => a.scale.set(1, 1.35, 1)); hero.root.rotation.set(0, 0, 0.05 * Math.sin(T * 2.2));
  hero.legs[0].rotation.x = 0.5 * kick * Math.sin(T * 9); hero.legs[1].rotation.x = -0.5 * kick * Math.sin(T * 9);
  face(hero, f, T); return s;
}
function noCrumb() { crumb.visible = false; }

const SCENES = {
  hook(lt, T, s, dur) {   // cold open: the absurd moment — dangling from the giant buddy's cocoa mustache
    setWorld(14, "stand", T); face(bud, "neutral", T); look(bud, 0, -1); bud.head.rotation.set(0.12, 0, 0); noCrumb();
    const p = hang(T, lt < s[1] ? "scared" : "shock", 1); look(hero, 0.2, 0.4);
    if (lt < s[1] + 0.2) { const k = ease(lt / 1.2); camAt([p.x + lerp(1.8, 1.4, k), p.y - 3.4, p.z + lerp(12.5, 11.5, k)], [p.x, p.y - 1.25, p.z]); }
    else { const k = ease((lt - s[1]) / (dur - s[1])); camAt([p.x - lerp(2.2, 2.6, k), p.y - 3.6, p.z + lerp(8.6, 7.6, k)], [p.x, p.y - 0.9, p.z]); }
    return Object.assign(anchors(hero), { stache: proj(p) });
  },
  stache(lt, T, s, dur) {
    setWorld(14, "stand", T); noCrumb();
    const sq = 1 + 0.12 * Math.sin(lt * 18) * Math.exp(-lt * 2.5); stache.scale.set(1, sq, 1);   // boing
    face(bud, lt < 2.4 ? "happy" : "smug", T); look(bud, 0, lt < 2.4 ? 0 : -1); bud.head.rotation.set(lt < 2.4 ? 0 : 0.12, 0, 0);
    const p = hang(T, lt < 2.4 ? "neutral" : "smug", 0.4); look(hero, 0.3, 0.2);
    if (lt < 2.4) { const k = ease(lt / 2.4); camAt([lerp(-8.4, -5.6, k), 24.5, lerp(36, 31, k)], [0, 23.8, 0]); }   // the buddy's whole giant face
    else { const k = ease((lt - 2.4) / 2.5); camAt([p.x + lerp(1.8, 1.3, k), p.y - 0.6, p.z + lerp(6.4, 5.6, k)], [p.x, p.y - 1.3, p.z]); }
    stache.scale.set(1, sq, 1);
    return Object.assign(anchors(hero), { stache: proj(p) });
  },
  fall(lt, T, s, dur) {
    stache.scale.set(1, 1, 1); noCrumb();
    const tLet = Math.max(1.9, s[1] - 2.0), tLand = s[1] - 0.15;
    const g = lerp(14, 7, ease((lt - 0.2) / 1.5));   // he "grows" = the world shrinks around him
    setWorld(g, "stand", T); face(bud, lt < tLet ? "smug" : "shock", T); look(bud, 0, -1); bud.head.rotation.set(0.15, 0, 0);
    if (lt < tLet) {   // growing, the mustache sags
      stache.rotation.x = 0.25 * ease((lt - 1.0) / 0.8); K.updateMatrixWorld(true);
      const p = hang(T, lt < 1.2 ? "shock" : "scared", 1.5); look(hero, 0, 0.5);
      camAt([p.x + 1.6, p.y - 0.9, p.z + 6.8], [p.x, p.y - 1.4, p.z]);
      return anchors(hero);
    }
    stache.rotation.x = 0.25; K.updateMatrixWorld(true);
    const s0 = stacheWorld(), y0 = s0.y - 2.2, z0 = s0.z + 0.45;
    if (lt < tLand) {   // the fall: float pose, camera tracks down past the giant hoodie
      const k = (lt - tLet) / (tLand - tLet), y = lerp(y0, 0, k * k);
      hero.root.position.set(s0.x, 0, z0); pose(hero, "float", T * 2, { y }); hero.root.rotation.set(0, 0.3, 0.2 * Math.sin(T * 5));
      face(hero, "scared", T); look(hero, 0, 0.6);
      camAt([s0.x + 2.4, y + 1.6, z0 + 6.5], [s0.x, y + 0.9, z0]);
      return anchors(hero);
    }
    // landed: totally fine — dusts himself off, smug
    const l = lt - tLand;
    hero.root.position.set(s0.x, 0, z0); hero.root.rotation.set(0, 0.35, 0);
    pose(hero, l < 0.35 ? "crouch" : (l < 2.2 ? "shrug" : "stand"), T); face(hero, l < 0.35 ? "shock" : "smug", T); look(hero, 0.4, 0.1);
    const k = ease(l / 1.0);
    camAt([s0.x + lerp(3.4, 2.4, k), lerp(1.6, 2.3, k), z0 + lerp(4.2, 5.4, k)], [s0.x - 0.2, lerp(0.8, 1.2, k), z0 - 1]);
    return anchors(hero);
  },
  strong(lt, T, s, dur) {
    setWorld(7, "stand", T); face(bud, "shock", T); look(bud, 0.2, -1); bud.head.rotation.set(0.35, 0, 0); stache.rotation.x = 0.25;
    const hx = 0.6, hz = 4.4;
    hero.root.position.set(hx, 0, hz); hero.root.rotation.set(0, -0.3, 0);
    const up = ease((lt - 0.5) / 0.4);
    crumb.visible = true; crumb.scale.setScalar(0.85);
    if (lt < 0.5) { pose(hero, "crouch", T); crumb.position.set(hx + 0.2, 0.65, hz + 0.9); face(hero, "neutral", T); }
    else { pose(hero, "lift", T); hero.arms.forEach(a => a.scale.set(1, 1.3, 1)); crumb.position.set(hx, lerp(0.65, 3.13, up) + 0.04 * Math.sin(T * 5), lerp(hz + 0.9, hz, up)); face(hero, lt < 1.6 ? "happy" : "smug", T); }
    crumb.rotation.set(0, 0.4, 0.1 * Math.sin(T * 2));
    look(hero, 0.5, 0.2);
    if (lt < 2.6) { const k = ease(lt / 2.6); camAt([hx + lerp(3.0, 2.4, k), lerp(2.2, 2.4, k), hz + lerp(7.4, 6.6, k)], [hx, 2.0, hz]); }   // low hero angle
    else { const k = ease((lt - 2.6) / 2.4); camAt([hx - 2.5, lerp(1.8, 2.2, k), hz + lerp(7.5, 8.5, k)], [hx - 0.3, 3.0, hz - 1.5]); }   // wide: giant buddy staring
    return Object.assign(anchors(hero), { crumb: proj(crumb.position.clone()) });
  },
  normal(lt, T, s, dur) {
    const k = ease((lt - 0.15) / 1.6), g = Math.exp(lerp(Math.log(7), 0, k));
    setWorld(g, "stand", T); stache.rotation.x = 0;
    face(bud, lt < 1.8 ? "shock" : "happy", T); look(bud, 0.6, lt < 1.8 ? -0.6 : 0); bud.head.rotation.set(lt < 1.8 ? 0.25 * (1 - k) : 0, 0, 0);
    BUD_ROOT[0] = 0;
    // hero walks with the world: stays at the same world-local spot, ends next to the buddy
    const hx = lerp(0.6, 1.25, k), hz = lerp(4.4, 0.5, k);
    hero.root.position.set(hx, 0, hz); hero.root.rotation.set(0, lerp(-0.3, -0.45, k), 0);
    const tDrop = 2.4, tOw = 3.4;
    crumb.visible = true;
    if (lt < tDrop) { pose(hero, "lift", T); const as = 1 + 0.3 * (g - 1) / 6, cs = 0.85 * g / 7; hero.arms.forEach(a => a.scale.set(1, as, 1)); crumb.scale.setScalar(cs); crumb.position.set(hx, 1.56 + 0.75 * as + 0.7 * cs, hz); face(hero, "shock", T); }
    else { const d = clamp((lt - tDrop) / 0.35); crumb.scale.setScalar(0.85 / 7); crumb.position.set(hx + 0.2, lerp(2.6, 0.05, d * d), hz + 0.25);
      pose(hero, lt < tOw ? "shrug" : "hug", T); face(hero, lt < tOw ? "neutral" : "sad", T); }
    hero.toes.forEach(t => (t.material.emissiveIntensity = lt > tOw ? 0.9 : 0));
    look(hero, 0.2, 0.1);
    if (lt < 1.9) { camAt([hx + lerp(3.0, 2.2, k), lerp(4.5, 2.4, k), hz + lerp(9, 4.6, k)], [hx - 0.3, lerp(3.0, 1.2, k), hz - 0.5]); }
    else { const c = ease((lt - 1.9) / 3); camAt([lerp(2.4, 2.1, c), 2.4, lerp(6.4, 5.8, c)], [0.75, 1.15, 0.2]); }
    return Object.assign(anchors(hero), { crumb: proj(crumb.position.clone()) });
  },
  end(lt, T, s, dur) {
    setWorld(1, lt < 0.4 ? "stand" : "offer", T); noCrumb(); stache.rotation.x = 0; hero.toes.forEach(t => (t.material.emissiveIntensity = 0));
    bud.root.rotation.set(0, 0.35, 0); face(bud, "happy", T); look(bud, 0.6, 0);
    hero.root.position.set(1.35, 0, 0.6); hero.root.rotation.set(0, -0.55, 0);
    const no = lt > 1.0 && lt < s[1] + 0.3;
    pose(hero, lt > 1.0 ? "shrug" : "stand", T); face(hero, lt > 1.0 ? "neutral" : "shock", T); look(hero, -0.5, 0);
    if (no) hero.head.rotation.y = 0.35 * Math.sin((lt - 1.0) * 9);
    const k = ease(lt / dur);
    if (lt < s[1]) camAt([lerp(0.7, 0.6, k), 2.4, lerp(5.6, 5.2, k)], [0.65, 1.55, 0.2]);
    else camAt([lerp(1.4, 1.2, k), 2.3, lerp(5.0, 4.7, k)], [0.75, 1.85, 0.3]);
    return Object.assign(anchors(hero), { mug: proj(wp(bud.mug)) });
  },
};

window.EP = { scenes: SCENES, sceneFor: id => K, interior: id => true };
window.ready = true;
