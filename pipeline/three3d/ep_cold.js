// Episode: What if you stepped outside at -40° in shorts?  (needs core.js loaded first)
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


// ------------------------------------------------------------------ cast + fx
const hero = makeChar(HERO_LOOK);
const buddy = makeChar(BUDDY_LOOK);
ext.add(hero.root); ext.add(buddy.root);
makePuffs(ext);
const drops = []; const dropM = mat(0x6fb8ff, { emissive: 0x2a6ab0, emissiveIntensity: 0.5 });
const flakeM = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, roughness: 1, depthWrite: false, emissive: 0x8899cc, emissiveIntensity: 0.3 });
for (let i = 0; i < 70; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.05, 0), dropM); ext.add(m);
  drops.push({ m, vx: 1.2 + rnd() * 2.6, vy: 3.2 + rnd() * 2.6, vz: (rnd() - 0.5) * 1.6, jx: rnd() - 0.5, jy: rnd() - 0.5, jz: rnd() - 0.5, r: 0.4 + rnd() }); }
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
  heroIn = makeChar(HERO_LOOK);
  buddyIn = makeChar(BUDDY_LOOK);
  inn.add(heroIn.root); inn.add(buddyIn.root);
  heroIn.blanket = mk(new THREE.ConeGeometry(0.9, 1.5, 9, 1, true), mat(0x3d6fc4, { side: THREE.DoubleSide }), heroIn.root, [0, 0.55, 0.05]);
  // steam
  heroIn.steam = [];
}


// ------------------------------------------------------------------ episode helpers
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

window.EP = {
  scenes: SCENES,
  sceneFor: id => (id === "end" ? inn : ext),
  interior: id => id === "end",
  beforeRender: () => { moon.target.position.set(cam.position.x, 0, 0); moon.position.set(cam.position.x - 14, 22, 16); },
};
window.ready = true;
