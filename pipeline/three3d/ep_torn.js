// Episode: What if you got caught outside in a tornado?  (needs core.js loaded first)  Viewer request ("Tornado").
// Two sets: PL = flat stormy plains (dirt road along x, a roadside ditch along x at z = ZD, barn, silo, siren pole,
// fence, power poles) with an animated low-poly funnel; PO = a sunny porch "two states away" where the buddy finds the
// selfie. Skies are drawn in 2D behind (ep3d_torn.py). 1 unit ≈ 1 m.
let CUR = null;
const ZD = 2.5, DD = -0.7;        // ditch centre line (z) and floor height

// ------------------------------------------------------------------ the selfie (instant photo with the hero's face)
function selfieTexture() {
  const c = document.createElement("canvas"); c.width = 256; c.height = 300; const g = c.getContext("2d");
  g.fillStyle = "#fbfaf4"; g.fillRect(0, 0, 256, 300);
  const sky = g.createLinearGradient(0, 16, 0, 236); sky.addColorStop(0, "#4b5a52"); sky.addColorStop(1, "#9aa79a");
  g.fillStyle = sky; g.fillRect(16, 16, 224, 220);
  g.fillStyle = "#3c423f"; g.beginPath(); g.moveTo(186, 22); g.lineTo(236, 22); g.lineTo(214, 200); g.lineTo(206, 200); g.closePath(); g.fill(); // tiny tornado
  g.fillStyle = "#f6f6f2"; g.beginPath(); g.ellipse(118, 240, 70, 46, 0, Math.PI, 0); g.fill();               // tee
  g.fillStyle = "#f0c3a0"; g.beginPath(); g.arc(118, 140, 62, 0, Math.PI * 2); g.fill();                    // face
  g.fillStyle = "#d8692a"; g.beginPath(); g.ellipse(118, 98, 64, 34, 0, Math.PI, 0); g.fill();
  for (const x of [92, 118, 144]) { g.beginPath(); g.arc(x, 78, 16, 0, Math.PI * 2); g.fill(); }
  g.strokeStyle = "#1d1d24"; g.lineWidth = 5; for (const x of [96, 140]) { g.beginPath(); g.arc(x, 134, 17, 0, Math.PI * 2); g.stroke(); }
  g.beginPath(); g.moveTo(113, 132); g.lineTo(123, 132); g.stroke();
  g.fillStyle = "#111118"; for (const x of [96, 140]) { g.beginPath(); g.arc(x, 134, 6, 0, Math.PI * 2); g.fill(); }
  g.strokeStyle = "#2a0f12"; g.lineWidth = 5; g.beginPath(); g.arc(118, 158, 22, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();   // grin
  g.fillStyle = "rgba(255,138,138,0.5)"; for (const x of [80, 156]) { g.beginPath(); g.arc(x, 162, 10, 0, Math.PI * 2); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const SELFIE_TEX = selfieTexture();
function makePhoto(S) {
  const p = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.52), new THREE.MeshBasicMaterial({ map: SELFIE_TEX, side: THREE.DoubleSide }));
  S.add(p); return p;
}
function flutter(p, pos, T, sz = 1, spin = 1) { p.position.copy(pos); p.scale.setScalar(sz); p.userData = { T, spin }; }
function faceCam(p) { if (!p.visible) return; const u = p.userData || {}, T = u.T || 0, spin = u.spin || 0;   // after the camera is set
  p.lookAt(cam.position); p.rotateZ(0.5 * Math.sin(T * 5 * spin)); p.rotateY(0.6 * Math.sin(T * 3.3 * spin)); }

// ------------------------------------------------------------------ PL: stormy plains
const PL = new THREE.Scene();
PL.fog = new THREE.Fog(0x7c877c, 30, 140);
PL.add(new THREE.HemisphereLight(0xbcc8b4, 0x4a4436, 1.25));
const sun = new THREE.DirectionalLight(0xe8ecd8, 1.5); sun.position.set(14, 20, 16); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 90 }); sun.shadow.bias = -0.0008;
PL.add(sun); PL.add(sun.target);
const grassM = mat(0x7d8a4a), grass2 = mat(0x96974e), roadM = mat(0x8a6a4a), woodM = mat(0x6a4a34), redM = mat(0x9a3a30), metalM = mat(0x9aa0a6, { metalness: 0.3 });
let clouds, funnel, rings = [], orbit = [], dust = [], flyers = [], loose, photoPL, camBox, wall;
{
  mk(new THREE.PlaneGeometry(500, 300), grassM, PL, [0, 0, 1.6 - 150], [-Math.PI / 2, 0, 0], [1, 1, 1], false);
  mk(new THREE.PlaneGeometry(500, 300), grassM, PL, [0, 0, 3.4 + 150], [-Math.PI / 2, 0, 0], [1, 1, 1], false);
  mk(new THREE.PlaneGeometry(500, 3.0), roadM, PL, [0, 0.02, 0], [-Math.PI / 2, 0, 0], [1, 1, 1], false);
  // the ditch: floor + two sloped banks
  mk(new THREE.PlaneGeometry(500, 1.0), mat(0x6a7640), PL, [0, DD, ZD], [-Math.PI / 2, 0, 0], [1, 1, 1], false);
  const bank = Math.hypot(0.4, -DD), ang = Math.atan2(-DD, 0.4);
  mk(new THREE.PlaneGeometry(500, bank), grassM, PL, [0, DD / 2, ZD - 0.7], [-Math.PI / 2 + ang, 0, 0], [1, 1, 1], false);
  mk(new THREE.PlaneGeometry(500, bank), grassM, PL, [0, DD / 2, ZD + 0.7], [-Math.PI / 2 - ang, 0, 0], [1, 1, 1], false);
  // wheat / grass tufts
  for (let i = 0; i < 700; i++) { const x = (rnd() - 0.5) * 160, z = -80 + rnd() * 100; if (z > -2 && z < 4) continue;
    mk(new THREE.ConeGeometry(0.12 + rnd() * 0.1, 0.4 + rnd() * 0.4, 4), i % 2 ? grass2 : mat(0xb8a05a), PL, [x, 0.2, z], [0, rnd() * 3, 0], [1, 1, 1], false); }
  for (let i = 0; i < 60; i++) { const x = -20 + i * 1.3; if (Math.abs(x - 2) < 1.2) continue;     // ditch-side grass
    mk(new THREE.ConeGeometry(0.1, 0.5, 4), grass2, PL, [x, DD + 0.25, ZD + 0.42 + rnd() * 0.1], [0, rnd(), 0], [1, 1, 1], false); }
  // fence along the far side of the road
  for (let x = -60; x < 60; x += 2.4) { mk(new THREE.BoxGeometry(0.12, 1.1, 0.12), woodM, PL, [x, 0.55, -2.0]); }
  for (const y of [0.45, 0.85]) mk(new THREE.BoxGeometry(120, 0.06, 0.04), woodM, PL, [0, y, -2.0], [0, 0, 0], [1, 1, 1], false);
  // barn + silo
  const barn = grp(PL, [15, 0, -16]);
  mk(new THREE.BoxGeometry(8, 5, 6), redM, barn, [0, 2.5, 0]);
  const roof = new THREE.CylinderGeometry(4.6, 4.6, 6.2, 4, 1, false, Math.PI / 4); roof.rotateX(Math.PI / 2);
  mk(roof, mat(0x4a4a4e), barn, [0, 5, 0], [0, 0, 0], [1, 0.42, 1]);
  mk(new THREE.BoxGeometry(2.4, 3, 0.1), mat(0xf0e8dc), barn, [0, 1.5, 3.02]);
  mk(new THREE.CylinderGeometry(1.4, 1.4, 9, 10), metalM, PL, [22, 4.5, -18]);
  mk(new THREE.SphereGeometry(1.4, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), metalM, PL, [22, 9, -18]);
  // power poles
  for (let x = -70; x < 80; x += 16) { const g = grp(PL, [x, 0, -5]); mk(new THREE.CylinderGeometry(0.12, 0.15, 7, 6), woodM, g, [0, 3.5, 0]);
    mk(new THREE.BoxGeometry(1.6, 0.12, 0.12), woodM, g, [0, 6.6, 0]); }
  // siren pole by the road
  const sp = grp(PL, [6, 0, -3.2]); mk(new THREE.CylinderGeometry(0.12, 0.16, 8, 6), metalM, sp, [0, 4, 0]);
  const horn = new THREE.ConeGeometry(0.55, 1.2, 10, 1, true); horn.rotateZ(Math.PI / 2);
  mk(horn, mat(0xd8d040), sp, [0.55, 7.6, 0]); mk(horn, mat(0xd8d040), sp, [-0.55, 7.6, 0], [0, Math.PI, 0]);
  // a few trees
  for (let i = 0; i < 14; i++) { const t = grp(PL, [-60 + rnd() * 120, 0, -30 - rnd() * 40]); const s = 1 + rnd();
    mk(new THREE.CylinderGeometry(0.2 * s, 0.3 * s, 2 * s, 5), woodM, t, [0, s, 0]); mk(new THREE.IcosahedronGeometry(1.6 * s, 0), mat(0x4f6a3a), t, [0, 2.6 * s, 0]); }
  // the funnel: stacked open rings + orbiting debris + dust skirt + wall cloud
  funnel = grp(PL, [0, 0, 0]);
  const fM = new THREE.MeshStandardMaterial({ color: 0x9a9a90, roughness: 1, flatShading: true, transparent: true, opacity: 0.95, side: THREE.DoubleSide });
  const fM2 = new THREE.MeshStandardMaterial({ color: 0x80847a, roughness: 1, flatShading: true, transparent: true, opacity: 0.93, side: THREE.DoubleSide });
  for (let i = 0; i < 16; i++) { const k0 = i / 16, k1 = (i + 1) / 16, r = k => 0.8 + Math.pow(k, 2.2) * 9;
    const g = grp(funnel, [0, i * 1.6, 0]); mk(new THREE.CylinderGeometry(r(k1), r(k0), 1.75, 9, 1, true), i % 2 ? fM : fM2, g, [0, 0.8, 0], [0, 0, 0], [1, 1, 1], false);
    rings.push({ g, k: k0 }); }
  wall = mk(new THREE.CylinderGeometry(60, 30, 4, 14), mat(0x3e4542, { roughness: 1 }), funnel, [0, 26.5, 0], [0, 0, 0], [1, 1, 1], false);
  const dM = [mat(0x4a3a2c), mat(0x6a5a44), mat(0x2e2e30), mat(0x8a6a4a)];
  for (let i = 0; i < 260; i++) { const k = Math.pow(rnd(), 1.6);
    orbit.push({ m: mk(i % 5 ? new THREE.BoxGeometry(0.3 + rnd() * 0.6, 0.08, 0.15 + rnd() * 0.3) : new THREE.IcosahedronGeometry(0.25 + rnd() * 0.3, 0), dM[i % 4], funnel, [0, 0, 0], [0, 0, 0], [1, 1, 1], false),
      k, ph: rnd() * 6.28, w: 2.2 + rnd() * 1.6, rr: 0.8 + rnd() * 1.6 }); }
  const duM = new THREE.MeshStandardMaterial({ color: 0x9a8e7c, transparent: true, opacity: 0.35, roughness: 1, depthWrite: false });
  for (let i = 0; i < 18; i++) dust.push({ m: mk(new THREE.IcosahedronGeometry(1.0 + rnd() * 1.2, 1), duM, funnel, [0, 0, 0], [0, 0, 0], [1, 1, 1], false), ph: rnd() * 6.28, r: 2 + rnd() * 3, y: 0.6 + rnd() * 2.2 });
  // close flying debris (boards, branches, a sign) used over the ditch
  for (let i = 0; i < 26; i++) flyers.push({ m: mk(i % 3 ? new THREE.BoxGeometry(1.2 + rnd(), 0.1, 0.25) : new THREE.IcosahedronGeometry(0.35, 0), i % 3 ? woodM : mat(0x4f6a3a), PL, [0, 0, 0], [0, 0, 0], [1, 1, 1], true),
    y: 0.9 + rnd() * 3.5, z: ZD - 3 + rnd() * 6, v: 14 + rnd() * 14, ph: rnd() * 40 });
  loose = grp(PL); mk(new THREE.BoxGeometry(0.2, 0.04, 0.36), mat(0x3e8ee8), loose, [0, 0, 0]);   // the flip-flop that escapes
  photoPL = makePhoto(PL);
  clouds = grp(PL); const cM = [mat(0xf2f4f0, { roughness: 1 }), mat(0xd6dcd6, { roughness: 1 })];
  for (let i = 0; i < 90; i++) mk(new THREE.IcosahedronGeometry(2.5 + rnd() * 3, 1), cM[i % 2], clouds, [-40 + rnd() * 110, 14 + rnd() * 1.5, -40 + rnd() * 50], [rnd(), rnd(), rnd()], [1.4, 0.45, 1.2], false);
  clouds.visible = false;
}
function storm(T, x, z, spin = 1) {   // place + animate the funnel
  funnel.visible = true; funnel.position.set(x, 0, z);
  rings.forEach((r, i) => { r.g.rotation.y = T * (3.2 - r.k * 1.6) * spin + i;
    r.g.position.x = 1.6 * Math.pow(r.k, 1.3) * Math.sin(T * 0.9 + r.k * 2.0); r.g.position.z = 0.8 * Math.pow(r.k, 1.3) * Math.cos(T * 0.7 + r.k * 2.0); });
  orbit.forEach((o, i) => { const a = o.ph + T * o.w * spin, y = o.k * 22 + 0.4 * Math.sin(T * 2 + i), r = 0.8 + Math.pow(o.k, 2.2) * 9 + o.rr;
    o.m.position.set(Math.cos(a) * r + 1.6 * Math.pow(o.k, 1.3) * Math.sin(T * 0.9 + o.k * 2), y, Math.sin(a) * r); o.m.rotation.set(T * 5 + i, T * 3, i); });
  dust.forEach((d, i) => { const a = d.ph + T * 1.6 * spin; d.m.position.set(Math.cos(a) * d.r, d.y + 0.3 * Math.sin(T * 2 + i), Math.sin(a) * d.r); });
  wall.rotation.y = T * 0.2;
}
const hero = makeChar(HERO_LOOK); PL.add(hero.root);
const holder = grp(PL); const proneHero = makeChar(HERO_LOOK); holder.add(proneHero.root);
// the instant camera in the hero's right hand
camBox = grp(hero.arms[1], [0, -0.74, 0.1]);
mk(new THREE.BoxGeometry(0.3, 0.24, 0.2), mat(0xf0ece4), camBox, [0, 0, 0]); mk(new THREE.CylinderGeometry(0.07, 0.07, 0.06, 12), mat(0x1d1d24), camBox, [0, 0.02, 0.12], [Math.PI / 2, 0, 0]);
mk(new THREE.BoxGeometry(0.06, 0.04, 0.03), mat(0xe23b3b), camBox, [0.1, 0.1, 0.1]);
function prone(x, T, f, k = 1) {     // face-down in the ditch, head toward +x, arms over the head, face lifted to camera
  holder.position.set(x, DD, ZD); holder.rotation.set(0, Math.PI / 2, 0);
  proneHero.root.position.set(0, 0, -1.2); pose(proneHero, "lift", T, { y: 0.46 }); proneHero.root.rotation.set(Math.PI / 2, 0, 0);
  proneHero.arms[0].rotation.set(0, 0, -2.55 - 0.1 * k); proneHero.arms[1].rotation.set(0, 0, 2.55 + 0.1 * k);
  proneHero.head.rotation.set(-1.15, 0, 0); face(proneHero, f, T);
  proneHero.legs.forEach((l, i) => (l.rotation.x = 0.1 * Math.sin(T * 30 + i) * (1 - k)));
  return wp(proneHero.head);
}
function flyAll(T, on, x0 = 0) { flyers.forEach((f, i) => { f.m.visible = on; if (!on) return;
  const x = x0 + 14 - ((T * f.v + f.ph) % 30); f.m.position.set(x, f.y + 0.3 * Math.sin(T * 3 + i), f.z); f.m.rotation.set(T * 6 + i, T * 4, T * 7); }); }
function resetPL() { clouds.visible = false; hero.root.visible = false; holder.visible = false; loose.visible = false; photoPL.visible = false; flyAll(0, false); camBox.visible = true; }

// ------------------------------------------------------------------ PO: sunny porch two states away
const PO = new THREE.Scene();
PO.fog = new THREE.Fog(0xcfe4f6, 40, 150);
PO.add(new THREE.HemisphereLight(0xeaf2ff, 0x8a9a6a, 1.25));
const sun2 = new THREE.DirectionalLight(0xfff2d8, 2.4); sun2.position.set(8, 14, 12); sun2.castShadow = true;
sun2.shadow.mapSize.set(2048, 2048); Object.assign(sun2.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 60 }); sun2.shadow.bias = -0.0008;
PO.add(sun2); PO.add(sun2.target);
const STEP = 0.66;
let photoPO;
{
  mk(new THREE.PlaneGeometry(300, 300), mat(0x7fb058), PO, [0, 0, 0], [-Math.PI / 2, 0, 0], [1, 1, 1], false);
  const house = grp(PO, [0, 0, -4]);
  mk(new THREE.BoxGeometry(12, 5.5, 6), mat(0x8fb7d8), house, [0, 2.75, 0]);
  const roof = new THREE.ConeGeometry(9, 3.2, 4); roof.rotateY(Math.PI / 4);
  mk(roof, mat(0x5a4a5e), house, [0, 7.1, 0], [0, 0, 0], [1, 1, 0.55]);
  mk(new THREE.BoxGeometry(1.4, 2.4, 0.1), mat(0xb84a3a), house, [0, 1.2 + STEP, 3.02]);
  for (const x of [-3.6, 3.6]) { mk(new THREE.BoxGeometry(1.6, 1.4, 0.08), mat(0xfff6d8), house, [x, 2.9, 3.02]); mk(new THREE.BoxGeometry(1.8, 0.12, 0.2), mat(0xf6f6f2), house, [x, 2.15, 3.08]); }
  mk(new THREE.BoxGeometry(12, STEP, 2.6), mat(0xe6dccb), PO, [0, STEP / 2, -0.3]);                 // porch deck
  mk(new THREE.BoxGeometry(3, STEP / 2, 0.6), mat(0xd6ccbb), PO, [0, STEP / 4, 1.25]);              // lower step
  for (const x of [-5.6, -2, 2, 5.6]) mk(new THREE.CylinderGeometry(0.12, 0.12, 3.2, 8), mat(0xf6f6f2), PO, [x, STEP + 1.6, 0.8]);
  mk(new THREE.BoxGeometry(12.2, 0.3, 2.8), mat(0xf6f6f2), PO, [0, STEP + 3.3, -0.3]);
  for (let x = -14; x <= 14; x += 0.6) if (Math.abs(x) > 2) mk(new THREE.BoxGeometry(0.12, 0.9, 0.06), mat(0xffffff), PO, [x, 0.45, 6.5]);
  mk(new THREE.BoxGeometry(28, 0.08, 0.05), mat(0xffffff), PO, [0, 0.7, 6.5]);
  for (const [x, z, s] of [[-9, 1, 1.3], [9.5, 0, 1.1], [-16, -10, 1.6], [15, -12, 1.8], [-24, -20, 2]]) { const t = grp(PO, [x, 0, z]);
    mk(new THREE.CylinderGeometry(0.25 * s, 0.35 * s, 2.4 * s, 6), woodM, t, [0, 1.2 * s, 0]); mk(new THREE.IcosahedronGeometry(1.9 * s, 0), mat(0x5a9a46), t, [0, 3.4 * s, 0]); }
  for (let i = 0; i < 10; i++) { const h = grp(PO, [-60 + i * 13, 0, -40 - (i % 3) * 8]); mk(new THREE.BoxGeometry(8, 4, 6), mat([0xe8d6b0, 0xd98c6a, 0xa8c49a][i % 3]), h, [0, 2, 0]); }
  mk(new THREE.BoxGeometry(0.5, 0.4, 0.7), mat(0x3e5a8a), PO, [4.5, 1.25, 5.6]); mk(new THREE.CylinderGeometry(0.06, 0.06, 1.1, 6), woodM, PO, [4.5, 0.55, 5.6]);
  photoPO = makePhoto(PO);
}
const bud = makeChar(Object.assign({}, BUDDY_LOOK)); PO.add(bud.root);

const SCENES = {
  hook(lt, T, s, dur) {     // cold open: face-down in the ditch, deadpan; the selfie whirls up toward the funnel
    CUR = PL; resetPL(); holder.visible = true; storm(T, -30, -2);
    const h = prone(0, T, lt < s[1] + 1.8 ? "neutral" : "smug"); look(proneHero, -0.1, 0.2);
    flyAll(T, true, -2);
    photoPL.visible = true;
    const pk = clamp(lt / dur), pp = new THREE.Vector3(lerp(h.x - 1.2, h.x - 9, pk), lerp(1.0, 4.6, pk) + 0.3 * Math.sin(T * 6), lerp(ZD + 0.6, ZD - 1.2, pk));
    flutter(photoPL, pp, T, lerp(1.2, 2.2, pk));
    const k = ease(lt / dur);
    camAt([h.x + lerp(4.4, 5.0, k), lerp(0.05, 0.15, k), ZD + lerp(0.45, 0.6, k)], [h.x - 20, lerp(1.6, 2.4, k), ZD - 1.5]);
    return anchors(proneHero);
  },
  warn(lt, T, s, dur) {     // on the road, taking a tornado selfie; the sirens go; he turns and sees it
    CUR = PL; resetPL(); hero.root.visible = true; storm(T, -18, -38);
    const t2 = s[1];
    hero.root.position.set(1.5, 0, 0.6);
    if (lt < t2) {
      hero.root.rotation.set(0, 0.35, 0); pose(hero, "stand", T); face(hero, "happy", T); look(hero, 0.2, 0.3);
      hero.arms[1].rotation.set(-2.1, 0, 0.35);           // selfie arm up
      const k = ease(lt / t2);
      camAt([lerp(4.8, 4.2, k), 2.9, lerp(8.8, 7.8, k)], [lerp(-0.6, -0.3, k), 0.9, -3]);
    } else {
      hero.root.rotation.set(0, 0.35, 0); pose(hero, "stand", T); face(hero, "shock", T); look(hero, -0.9, 0.3);
      hero.head.rotation.y = -0.55 * ease((lt - t2) / 0.3); hero.arms[1].rotation.set(-0.4, 0, 0.3);
      const k = ease((lt - t2) / (dur - t2));
      camAt([lerp(3.6, 3.0, k), 2.7, lerp(6.4, 5.4, k)], [lerp(-0.3, 0, k), 1.2, -3]);
    }
    return anchors(hero);
  },
  wind(lt, T, s, dur) {     // close on the spinning funnel; then sprinting in flip-flops, one flies off
    CUR = PL; resetPL(); const t2 = s[1];
    if (lt < t2) {
      storm(T, -18, -22, 1.4);
      const k = ease(lt / t2);
      camAt([lerp(6, 3, k), lerp(2.0, 3.0, k), lerp(14, 10, k)], [-18, lerp(6, 9, k), -22]);
      return { head: [540, 900], foot: [540, 1100], root: [540, 1100] };
    }
    storm(T, -26, -10, 1.4);
    const tt = lt - t2, x = 4 + tt * 3.2;
    hero.root.visible = true; hero.root.position.set(x, 0, 0.4); hero.root.rotation.set(0, Math.PI / 2 - 0.5, 0);
    pose(hero, "sprint", T); face(hero, "scared", T); look(hero, 0.5, 0); camBox.visible = false;
    if (tt > 0.5) { loose.visible = true; const u = tt - 0.5; loose.position.set(x - 0.6 - u * 2.5, 0.2 + 3.2 * u - 4.5 * u * u + (u > 1.3 ? 0 : 0), 0.6); if (loose.position.y < 0.03) loose.position.y = 0.03; loose.rotation.set(u * 12, u * 7, 0); }
    camAt([x + 4.6, 2.3, 4.6], [x - 0.6, 1.4, 0.2]);
    return anchors(hero);
  },
  ditch(lt, T, s, dur) {    // dives into the ditch, lies flat; then the debris rips overhead
    CUR = PL; resetPL(); storm(T, -22, -6, 1.3);
    const t2 = s[1];
    if (lt < 0.5) {   // the dive
      hero.root.visible = true; camBox.visible = false; const u = lt / 0.5;
      hero.root.position.set(lerp(-1.4, 0, u), lerp(0.2, DD + 0.2, u) + 0.8 * Math.sin(u * Math.PI), lerp(0.6, ZD, u)); hero.root.rotation.set(lerp(0, 1.3, u), Math.PI / 2, 0);
      pose(hero, "float", T, { y: hero.root.position.y }); face(hero, "scared", T);
      camAt([6.0, 2.4, ZD + 5.4], [-0.4, 0.2, ZD - 0.6]);
      return anchors(hero);
    }
    holder.visible = true;
    const h = prone(0, T, lt < t2 ? "scared" : "neutral", ease((lt - 0.5) / 0.6));
    look(proneHero, 0, lt < t2 ? 0.6 : 0.9);
    if (lt < t2) { const k = ease((lt - 0.5) / (t2 - 0.5)); camAt([h.x + lerp(3.4, 2.8, k), lerp(1.1, 0.8, k), ZD + lerp(1.8, 1.4, k)], [h.x - 0.8, lerp(-0.9, -0.7, k), ZD - 0.2]); }
    else { flyAll(T, true, 0); const k = ease((lt - t2) / (dur - t2)); camAt([h.x + lerp(4.4, 4.8, k), lerp(0.35, 0.5, k), ZD + lerp(0.8, 1.0, k)], [h.x - 6, lerp(-0.5, -0.2, k), ZD - 0.6]); }
    return anchors(proneHero);
  },
  photo(lt, T, s, dur) {    // the selfie slips away and spirals up the funnel; then flies over the clouds
    CUR = PL; resetPL(); const t2 = s[1];
    photoPL.visible = true;
    if (lt < t2) {
      storm(T, -12, -4, 1.3); holder.visible = true; prone(0, T, "shock", 1); look(proneHero, -0.5, 0.9);
      const u = clamp(lt / t2), a = u * 9, r = lerp(0.2, 4, u);
      const p = new THREE.Vector3(lerp(1.6, -12, Math.pow(u, 0.7)) + Math.cos(a) * r, lerp(0.4, 15, Math.pow(u, 1.3)), lerp(ZD, -4, Math.pow(u, 0.7)) + Math.sin(a) * r);
      flutter(photoPL, p, T, 1.6 + u * 1.2, 1.8);
      camAt([p.x + lerp(2.0, 5, u), p.y + lerp(0.6, -2.5, u), p.z + lerp(2.6, 9, u)], [p.x, p.y + 0.2, p.z]);
      return anchors(proneHero);
    }
    // above the storm: the photo surfs the wind over the cloud tops (we follow it)
    storm(T, -12, -4, 1.3); clouds.visible = true; funnel.visible = false;
    const u = lt - t2, p = new THREE.Vector3(-12 + u * 9, 31 + 0.6 * Math.sin(T * 2), -4 + u * 2);
    flutter(photoPL, p, T, 2.2, 1.2);
    camAt([p.x + 3.2, p.y + 1.4, p.z + 3.6], [p.x - 0.4, p.y - 0.6, p.z]);
    return { head: proj(p), foot: proj(p), root: proj(p) };
  },
  end(lt, T, s, dur) {      // two states away: it flutters onto the buddy's porch; "Bro... you look great."
    CUR = PO; const t2 = s[1], t3 = s[2];
    bud.root.position.set(0.3, 0, 0.55); bud.root.rotation.set(0, 0.25, 0); pose(bud, "sit", T, { y: STEP + 0.08 });
    bud.mug.visible = true; bud.arms[1].rotation.set(-1.25, 0, -0.35);
    const hd = wp(bud.head);
    if (lt < t2) {
      face(bud, lt < 1.6 ? "neutral" : "shock", T);
      const u = clamp(lt / 1.6), p = new THREE.Vector3(hd.x + 1.4 * (1 - u) * Math.sin(T * 4), hd.y + 0.45 + (1 - u) * 5, hd.z + 0.62);
      look(bud, 0.0, lt < 1.6 ? 0.8 : 0);
      flutter(photoPO, p, T, lerp(1.4, 1.1, u), u < 1 ? 1.5 : 0);
      if (lt > 1.6) { photoPO.position.set(hd.x, hd.y + 0.5, hd.z + 0.6); photoPO.userData = { T, spin: 0 }; }   // slapped on his face
      const k = ease(lt / t2);
      camAt([lerp(2.2, 1.6, k), lerp(2.6, 2.3, k), lerp(6.4, 5.0, k)], [0.2, lerp(2.2, 1.9, k), 0.4]);
    } else {
      face(bud, "smug", T); look(bud, 0.5, 0);
      bud.arms[0].rotation.set(-2.2, 0, -0.55);
      const hand = wp(bud.arms[0].children[bud.arms[0].children.length - 1]);
      photoPO.position.set(hand.x + 0.22, hand.y + 0.2, hand.z + 0.15); photoPO.scale.setScalar(1.25); photoPO.userData = { T, spin: 0 };
      if (lt < t3 - 0.2) { const k = ease((lt - t2) / 0.6); camAt([lerp(1.0, 0.7, k), 2.2, lerp(5.4, 4.6, k)], [-0.15, 2.05, 0.4]); }
      else { const k = ease((lt - t3 + 0.2) / 1.0); camAt([lerp(0.7, 1.0, k), lerp(2.2, 2.9, k), lerp(4.6, 9.0, k)], [-0.3, lerp(2.05, 2.2, k), 0.4]); }
    }
    return Object.assign(anchors(bud), { bud: anchors(bud).head });
  },
};

window.EP = { scenes: SCENES, sceneFor: id => CUR, interior: id => false, beforeRender: id => { faceCam(photoPL); faceCam(photoPO); } };
window.ready = true;
