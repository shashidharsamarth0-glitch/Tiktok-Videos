// Episode: What if you went to Death Valley on its hottest day... in full winter clothing?  (needs core.js)
// Viewer request (@Saltwatercowboy). Role swap of the -40° episode: hero in a parka, buddy in shorts + ice drink.
// Set: cracked salt flat, ochre mountains, a "DEATH VALLEY" signpost, the buddy's umbrella + cooler.
const ext = new THREE.Scene();
ext.fog = new THREE.Fog(0xf2d8ae, 35, 190);
ext.add(new THREE.HemisphereLight(0xfff0d6, 0xb58a5a, 1.3));
const sun = new THREE.DirectionalLight(0xfff1cf, 2.8); sun.position.set(10, 26, 14); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 80 });
sun.shadow.bias = -0.0008; ext.add(sun); ext.add(sun.target);

// ------------------------------------------------------------------ cracked salt flat + mountains
{
  const cv = document.createElement("canvas"); cv.width = cv.height = 512; const g = cv.getContext("2d");
  g.fillStyle = "#ead9b8"; g.fillRect(0, 0, 512, 512);
  // jittered hexagon-ish cells = dried mud / salt cracks (tileable: points wrap)
  const pts = []; for (let i = 0; i < 70; i++) pts.push([rnd() * 512, rnd() * 512]);
  const img = g.getImageData(0, 0, 512, 512), d = img.data;
  for (let y = 0; y < 512; y++) for (let x = 0; x < 512; x++) {
    let a = 1e9, b = 1e9, ia = 0;
    for (let k = 0; k < pts.length; k++) for (const [ox, oy] of [[0, 0], [512, 0], [-512, 0], [0, 512], [0, -512]]) {
      const dx = x - pts[k][0] - ox, dy = y - pts[k][1] - oy, dd = dx * dx + dy * dy;
      if (dd < a) { b = a; a = dd; ia = k; } else if (dd < b) b = dd; }
    const edge = Math.sqrt(b) - Math.sqrt(a), i = (y * 512 + x) * 4, shade = (ia * 37 % 17) - 8;
    if (edge < 3.2) { d[i] = 168; d[i + 1] = 138; d[i + 2] = 100; }
    else { d[i] = 234 + shade; d[i + 1] = 217 + shade; d[i + 2] = 184 + shade; }
  }
  g.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(cv); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(40, 40); tex.colorSpace = THREE.SRGBColorSpace;
  mk(new THREE.PlaneGeometry(320, 320), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95 }), ext, [0, 0, -60], [-Math.PI / 2, 0, 0], [1, 1, 1], false);
  const cols = [0xb8693c, 0xc98b55, 0x9c5a3a, 0xd6a06a];
  for (let i = 0; i < 60; i++) { const x = -110 + rnd() * 220, z = -70 - rnd() * 70, h = 10 + rnd() * 26;
    mk(new THREE.ConeGeometry(h * 1.1, h, 5 + Math.floor(rnd() * 3)), mat(cols[i % 4]), ext, [x, h / 2 - 1, z], [0, rnd() * 3, 0], [1, 1, 0.7], false); }
  // scattered rocks + dry shrubs
  for (let i = 0; i < 40; i++) { const x = -20 + rnd() * 40, z = -30 + rnd() * 26;
    if (Math.abs(x) < 4.5 && z > -4) continue;
    if (i % 3) mk(new THREE.IcosahedronGeometry(0.2 + rnd() * 0.5, 0), mat(0x9c6a48), ext, [x, 0.05, z], [rnd(), rnd(), rnd()], [1.3, 0.6, 1]);
    else mk(new THREE.IcosahedronGeometry(0.35 + rnd() * 0.3, 0), mat(0x8f8a4a), ext, [x, 0.25, z], [rnd(), rnd(), rnd()], [1.2, 0.8, 1.2]); }
}

// ------------------------------------------------------------------ signpost
{
  const s = grp(ext, [-3.4, 0, -1.2]); s.rotation.y = 0.35;
  const post = mat(0x6b4a32);
  mk(new THREE.BoxGeometry(0.14, 2.6, 0.14), post, s, [-0.9, 1.3, 0]); mk(new THREE.BoxGeometry(0.14, 2.6, 0.14), post, s, [0.9, 1.3, 0]);
  const cv = document.createElement("canvas"); cv.width = 512; cv.height = 256; const g = cv.getContext("2d");
  g.fillStyle = "#6b3f26"; g.fillRect(0, 0, 512, 256); g.strokeStyle = "#f3e6c8"; g.lineWidth = 10; g.strokeRect(14, 14, 484, 228);
  g.fillStyle = "#f3e6c8"; g.textAlign = "center"; g.font = "bold 74px Georgia, serif"; g.fillText("DEATH", 256, 112); g.fillText("VALLEY", 256, 196);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  mk(new THREE.BoxGeometry(2.3, 1.15, 0.1), [mat(0x5a3420), mat(0x5a3420), mat(0x5a3420), mat(0x5a3420), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 }), mat(0x5a3420)], s, [0, 2.1, 0.08]);
}

// ------------------------------------------------------------------ buddy's beach camp: umbrella, chair, cooler
const camp = grp(ext, [3.3, 0, -1.0]);
{
  mk(new THREE.CylinderGeometry(0.04, 0.04, 2.6, 6), mat(0xeeeeee), camp, [0, 1.3, 0]);
  for (let k = 0; k < 8; k++) { // striped canopy wedges
    const w = mk(new THREE.ConeGeometry(1.7, 0.6, 8, 1, true, k * Math.PI / 4, Math.PI / 4), mat(k % 2 ? 0xf4f1e8 : 0xe23b3b, { side: THREE.DoubleSide }), camp, [0, 2.6, 0]); }
  mk(new THREE.BoxGeometry(0.8, 0.5, 0.55), mat(0x3b6fd8), camp, [0.9, 0.25, 0.6]);
  mk(new THREE.BoxGeometry(0.84, 0.1, 0.59), mat(0xf4f4f4), camp, [0.9, 0.53, 0.6]);
  mk(new THREE.CircleGeometry(1.6, 20), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.0 }), camp, [0, 0.01, 0], [-Math.PI / 2, 0, 0], [1, 1, 1], false);
}

// ------------------------------------------------------------------ cast
const PARKA = 0xe8632b;
const heroP = makeChar(Object.assign({}, HERO_LOOK, { shirt: PARKA, longSleeves: true, bareLegs: false, shorts: null, pants: 0x34405e, flipflops: false,
  beanie: 0x3b6fd8, beanieBand: 0xf4f4f4, scarf: 0xe23b3b }));
const heroT = makeChar(Object.assign({}, HERO_LOOK, { mug: true }));                     // what was under the parka: the classic look
const buddy = makeChar(Object.assign({}, BUDDY_LOOK, { longSleeves: false, bareLegs: true, shorts: 0x3b6fd8, flipflops: true, scarf: null, beanie: null }));
[heroP, heroT, buddy].forEach(c => ext.add(c.root));
// parka puffs, fur hood rim, mittens
{
  const pm = mat(PARKA);
  for (const [y, r] of [[0.12, 0.4], [0.36, 0.39], [0.58, 0.37]]) mk(new THREE.TorusGeometry(r, 0.07, 6, 14), pm, heroP.torso, [0, y, 0], [Math.PI / 2, 0, 0]);
  mk(new THREE.BoxGeometry(0.04, 0.66, 0.04), mat(0x333333), heroP.torso, [0.06, 0.36, 0.385]);
  mk(new THREE.TorusGeometry(0.42, 0.1, 6, 14), mat(0xe9e0cc), heroP.torso, [0, 0.8, -0.12], [Math.PI / 2 + 0.5, 0, 0]);
  heroP.arms.forEach(a => mk(new THREE.IcosahedronGeometry(0.15, 1), mat(0x3b6fd8), a, [0, -0.7, 0]));
}
// buddy's sun hat + iced drink
{
  const hat = mat(0xe9cf86);
  mk(new THREE.CylinderGeometry(0.85, 0.85, 0.04, 16), hat, buddy.head, [0, 0.8, -0.02], [-0.08, 0, 0]);
  mk(new THREE.CylinderGeometry(0.42, 0.5, 0.36, 12), hat, buddy.head, [0, 0.96, -0.04]);
  mk(new THREE.CylinderGeometry(0.505, 0.505, 0.08, 12), mat(0xe23b3b), buddy.head, [0, 0.84, -0.04]);
  for (const C of [buddy, heroT]) {
    C.mug.children[0].material = new THREE.MeshStandardMaterial({ color: 0x9fdcff, transparent: true, opacity: 0.85, roughness: 0.1 });
    C.mug.children[1].material = mat(0xff7a3a);
    for (let i = 0; i < 3; i++) mk(new THREE.BoxGeometry(0.07, 0.07, 0.07), mat(0xffffff, { emissive: 0xaaddff, emissiveIntensity: 0.4 }), C.mug, [-0.04 + i * 0.04, 0.17, (i % 2) * 0.03], [rnd(), rnd(), 0]);
    mk(new THREE.CylinderGeometry(0.012, 0.012, 0.34, 5), mat(0x3bd86a), C.mug, [0.04, 0.25, 0], [0, 0, -0.25]);
  }
}
// thrown-away parka prop
const parkaProp = grp(ext);
{
  const pm = mat(PARKA);
  mk(new THREE.IcosahedronGeometry(0.45, 1), pm, parkaProp, [0, 0, 0], [0, 0, 0], [1.2, 0.35, 0.9]);
  for (const s of [-1, 1]) mk(new THREE.CylinderGeometry(0.11, 0.1, 0.65, 7), pm, parkaProp, [s * 0.6, 0, 0.15], [Math.PI / 2, 0, s * 0.5]);
  mk(new THREE.TorusGeometry(0.25, 0.07, 6, 12), mat(0xe9e0cc), parkaProp, [0, 0.12, -0.35], [Math.PI / 2, 0, 0]);
}

// sweat drops (parented to a head; front hemisphere of the head sphere: centre y=0.42, r=0.5)
const sweatM = mat(0x8fd4ff, { emissive: 0x3a8ad0, emissiveIntensity: 0.5, roughness: 0.15, flatShading: false });
function makeSweat(C, n = 9) {
  C.sweat = [];
  for (let i = 0; i < n; i++) { const m = mk(new THREE.SphereGeometry(0.045, 8, 6), sweatM, C.head, [0, 0, 0], [0, 0, 0], [1, 1.5, 1], false);
    C.sweat.push({ m, x: (i / (n - 1) - 0.5) * 0.78 + (rnd() - 0.5) * 0.05, y0: 0.62 + rnd() * 0.2, ph: rnd() }); }
}
function sweat(C, T, k, rate = 0.8) {
  C.sweat.forEach((s, i) => { s.m.visible = i < Math.round(k * C.sweat.length);
    const p = (T * rate + s.ph) % 1, y = s.y0 - p * 0.55, dy = y - 0.42;
    const z = Math.sqrt(Math.max(0.0, 0.25 - s.x * s.x - dy * dy)) * 0.95 + 0.04;
    s.m.position.set(s.x * (1 - p * 0.1), y, z); s.m.scale.set(1, 1.3 + p, 1); });
}
makeSweat(heroP); makeSweat(heroT, 6); makeSweat(buddy, 5);
makePuffs(ext);
function steam(p, t, strength = 1, period = 1.6) { // rising heat wisps at world point p
  puffs.forEach((g, i) => { const q = ((t / period) + i / puffs.length) % 1;
    puffM[i].opacity = strength > 0 ? 0.5 * strength * (1 - q) : 0;
    g.position.set(p[0] + Math.sin(i * 2.1 + t) * 0.25, p[1] + q * 1.2, p[2] + Math.cos(i * 1.7) * 0.15);
    g.scale.setScalar(0.4 + q * 1.4); g.lookAt(cam.position); });
}
function noSteam() { puffM.forEach(m => (m.opacity = 0)); }
function heat(C, k, burn = 0) { // flushed (k) / sunburnt (burn) skin
  C.m.skin.color.copy(C.skin0).lerp(new THREE.Color(0xff7a62), k * 0.45).lerp(new THREE.Color(0xff3b2a), burn * 0.65);
  C.nose.material.color.copy(C.m.skin.color).lerp(new THREE.Color(0xff3b3b), Math.min(1, k * 0.8 + burn));
}

// ------------------------------------------------------------------ shared state helpers
function place(C, x, z, ry) { C.root.position.set(x, 0, z); C.root.rotation.set(0, ry, 0); C.root.visible = true; }
function setBuddyCamp(f, T, p = "mug", burn = 0) {
  place(buddy, 3.0, -0.4, -0.35); pose(buddy, p, T); face(buddy, f, T); look(buddy, -0.6, 0); buddy.mug.visible = p === "mug";
  heat(buddy, 0, burn); sweat(buddy, T, 0);
}
function reset() { heroT.root.visible = false; heroT.mug.visible = false; parkaProp.visible = false; noSteam(); heroP.root.visible = true; sweat(heroT, 0, 0); }
function sunAt() { sun.target.position.set(cam.position.x, 0, 0); sun.position.set(cam.position.x + 10, 26, 14); }

// ------------------------------------------------------------------ choreography
const SCENES = {
  hook(lt, T, s, dur) { // cold open: the absurd moment first. Parka guy, drenched, deadpan wave.
    reset(); const t2 = s[1];
    place(heroP, 0, 2, 0.12);
    pose(heroP, lt < t2 + 1.6 ? "wave" : "shrug", T * 0.6); face(heroP, lt < t2 ? "neutral" : "sad", T); look(heroP, 0, 0);
    heat(heroP, 0.75); sweat(heroP, T, 1, 1.0);
    setBuddyCamp(lt > t2 + 0.5 ? "happy" : "smug", T, lt > t2 + 0.5 ? "point" : "mug");
    if (lt > t2 + 0.5) buddy.root.rotation.y = -0.9;
    steam([0, 2.2, 2.0], T, 0.5, 1.2);
    const k = ease(lt / dur); camAt([lerp(1.3, 0.9, k), lerp(2.6, 2.5, k), lerp(7.6, 6.4, k)], [0.55, lerp(2.05, 2.1, k), 1.0]);
    return anchors(heroP);
  },
  heat(lt, T, s, dur) {
    reset(); const t2 = s[1], shotB = 2.4;
    heat(heroP, 0.8); setBuddyCamp("happy", T);
    if (lt < shotB) { // wide establishing: sign, camp, mountains, the parka in the middle of it all
      place(heroP, 0, 2, 0.1); pose(heroP, "hugstill", T); face(heroP, "sad", T); look(heroP, 0, 0.2); sweat(heroP, T, 1);
      const k = ease(lt / shotB); camAt([lerp(-1.5, -0.8, k), lerp(4.4, 3.9, k), lerp(14.5, 13.0, k)], [0.2, 1.4, 0]);
    } else if (lt < t2) { // tracking 3/4: trudging through the heat
      const x = -0.6 + (lt - shotB) * 0.55; place(heroP, x, 2, Math.PI / 2 - 0.45);
      pose(heroP, "trudge", T); face(heroP, "sad", T); look(heroP, 0.3, 0); sweat(heroP, T, 1);
      camAt([x + 3.2, 2.5, 7.2], [x + 0.4, 1.25, 2]);
    } else { // ground level: boots on a 200° floor, hopping foot to foot
      place(heroP, 0.6, 2, 0.35); pose(heroP, "stand", T); face(heroP, "shock", T); look(heroP, 0, -0.6); sweat(heroP, T, 1);
      const hop = Math.sin((lt - t2) * 14); heroP.legs[0].rotation.x = Math.max(0, hop) * -0.9; heroP.legs[1].rotation.x = Math.max(0, -hop) * -0.9;
      heroP.root.position.y = Math.abs(hop) * 0.12; heroP.arms[0].rotation.z = -0.9; heroP.arms[1].rotation.z = 0.9;
      steam([0.6, 0.0, 2.1], T, 0.9, 0.9);
      const k = ease((lt - t2) / (dur - t2)); camAt([lerp(2.0, 1.7, k), lerp(0.9, 1.1, k), lerp(7.4, 6.8, k)], [0.6, lerp(1.25, 1.35, k), 2.0]);
    }
    return anchors(heroP);
  },
  sweat(lt, T, s, dur) {
    reset(); const t2 = s[1], shotB = 2.8;
    setBuddyCamp("smug", T);
    if (lt < shotB) { // close-up: drenched face
      place(heroP, 0, 2, 0.15); pose(heroP, "stand", T); face(heroP, "neutral", T); look(heroP, 0.1, 0); heat(heroP, 0.85); sweat(heroP, T, 1, 1.3);
      heroP.m.lens.opacity = 0.35;
      const k = ease(lt / shotB); camAt([0.45, 2.05, lerp(4.9, 4.4, k)], [0.1, 1.85, 2]);
    } else if (lt < t2) { // medium: tugging the collar, steam venting from it
      place(heroP, 0, 2, -0.25); pose(heroP, "shrug", T); face(heroP, "sad", T); look(heroP, -0.4, 0.3); heat(heroP, 0.9); sweat(heroP, T, 1, 1.3);
      heroP.m.lens.opacity = 0.35; steam([0, 2.05, 2.1], T, 0.7, 1.1);
      camAt([-1.4, 2.3, 6.2], [-0.2, 1.4, 2]);
    } else { // the parka seals it in: pull back, steam pouring out of the collar, parka swelling
      place(heroP, 0, 2, 0.3); pose(heroP, "hugstill", T); face(heroP, "scared", T); look(heroP, 0, 0); heat(heroP, 1.0); sweat(heroP, T, 1, 1.5);
      heroP.m.lens.opacity = 0.6;
      const sw = 1 + 0.06 * ease((lt - t2) / 2.0) + 0.015 * Math.sin(T * 8); heroP.torso.scale.set(sw, 1, sw);
      steam([0, 2.1, 2.05], T, 1.0, 0.8);
      const k = ease((lt - t2) / (dur - t2)); camAt([lerp(1.2, 1.6, k), lerp(2.5, 2.8, k), lerp(6.8, 8.0, k)], [0.1, 1.4, 2]);
    }
    if (lt < t2) heroP.torso.scale.set(1, 1, 1);
    return anchors(heroP);
  },
  core(lt, T, s, dur) {
    reset(); heroP.torso.scale.set(1, 1, 1); heroP.m.lens.opacity = 0.5;
    const tD = s[1] + 0.85; // the parka comes off
    setBuddyCamp("happy", T);
    if (lt < tD) { // staggering, wobbling, getting redder; slow orbit
      const wob = Math.sin(T * 2.2) * 0.18; place(heroP, 0.2 + Math.sin(T * 1.3) * 0.25, 2, 0.2 + wob);
      pose(heroP, "trudge", T * 0.7); heroP.torso.rotation.z = wob * 0.7; face(heroP, lt < s[1] ? "scared" : "shock", T); look(heroP, Math.sin(T * 3) * 0.6, 0);
      heat(heroP, lerp(0.9, 1.3, clamp(lt / tD))); sweat(heroP, T, 1, 1.6); steam([heroP.root.position.x, 2.1, 2.05], T, 0.8, 0.9);
      const a = lerp(-0.5, 0.35, ease(lt / tD)); camAt([0.2 + Math.sin(a) * 5.6, 2.3, 2 + Math.cos(a) * 5.6], [0.2, 1.45, 2]);
    } else { // parka flung away -> classic tee + shorts underneath, arms up, sweat finally works
      const u = lt - tD; heroP.root.visible = false; noSteam();
      place(heroT, 0.2, 2, 0.15); pose(heroT, u < 1.6 ? "lift" : "stand", T); face(heroT, "happy", T); look(heroT, 0, 0.2);
      heat(heroT, lerp(1.0, 0.45, clamp(u / 2.0))); sweat(heroT, T, clamp(1 - u / 1.5), 2.0);
      parkaProp.visible = true; const f = clamp(u / 0.8);
      parkaProp.position.set(lerp(0.2, -2.4, f), lerp(2.0, 0.12, f) + Math.sin(f * Math.PI) * 1.4, lerp(2, 2.6, f)); parkaProp.rotation.set(f * 4, f * 2, 0);
      const k = ease(u / 1.0); camAt([lerp(1.4, 0.4, k), lerp(2.5, 2.7, k), lerp(5.4, 8.2, k)], [lerp(0.2, -0.3, k), 1.4, 2]);
    }
    return anchors(heroP.root.visible ? heroP : heroT);
  },
  twist(lt, T, s, dur) {
    reset(); heroP.root.visible = false;
    place(heroT, 0.2, 2, 0.6); pose(heroT, "stand", T); face(heroT, "smug", T); look(heroT, 0.8, 0); heat(heroT, 0.35);
    parkaProp.visible = true; parkaProp.position.set(-2.4, 0.12, 2.6); parkaProp.rotation.set(4, 2, 0);
    const t2 = s[1];
    if (lt < t2) { // the buddy, cackling in his shorts, slowly pinking up
      setBuddyCamp("happy", T, lt < 1.6 ? "mug" : "point", clamp(lt / t2) * 0.35); buddy.root.rotation.y = -0.55;
      buddy.root.position.y = Math.abs(Math.sin(T * 9)) * 0.05;
      const k = ease(lt / t2); camAt([lerp(2.0, 2.4, k), lerp(2.3, 2.15, k), lerp(5.6, 4.4, k)], [2.9, 1.55, -0.4]);
    } else { // snap close-up: lobster red
      const u = lt - t2; setBuddyCamp(u < 0.35 ? "shock" : "sad", T, "stand", 0.35 + 0.65 * ease(u / 0.35)); buddy.root.rotation.y = -0.25;
      steam([3.0, 2.0, -0.2], T, 0.6, 1.0);
      camAt([3.0, 2.05, 2.1], [2.95, 1.85, -0.4]);
    }
    return Object.assign(anchors(heroT), { buddy: anchors(buddy).head });
  },
  end(lt, T, s, dur) { // both in the shade: hero cooled off with the iced drink, buddy red and miserable
    reset(); heroP.root.visible = false;
    parkaProp.visible = true; parkaProp.position.set(-2.4, 0.12, 2.6); parkaProp.rotation.set(4, 2, 0);
    place(heroT, 2.0, 0.2, 0.25); pose(heroT, "mug", T); face(heroT, "smug", T); look(heroT, 0.6, 0); heat(heroT, 0.2);
    heroT.mug.visible = true;
    setBuddyCamp("sad", T, "hugstill", 1.0); buddy.root.position.set(3.9, 0, 0.1); buddy.root.rotation.y = -0.5; buddy.mug.visible = false;
    const k = ease(lt / dur); camAt([lerp(4.6, 4.3, k), lerp(2.6, 2.4, k), lerp(9.5, 8.6, k)], [2.9, 1.75, 0]);
    return Object.assign(anchors(heroT), { buddy: anchors(buddy).head });
  },
};

window.EP = { scenes: SCENES, sceneFor: () => ext, interior: () => false, beforeRender: sunAt };
window.ready = true;
