
/* ---------- Pom: parametric fluffy creature ---------- */
const LOOK_DEFAULT = { name: 'Pom', fur: '#d8c2a2', alt: '#f4ead9', pattern: 'barriga', ears: 'oso', eyes: 'redondos', eyeColor: '#5a3b24', acc: 'navidad', accColor: '#c8352b', furLen: .034, chub: 1, blush: true, tail: true, outfit: 'ninguna', outfitColor: '#3f6e8c', outfitPat: 'liso', autoDress: false };
const OPTS = {
  pattern: [['liso', 'Liso'], ['barriga', 'Barriga'], ['puntas', 'Puntas'], ['manchas', 'Manchas']],
  ears: [['oso', 'Osito'], ['gato', 'Gato'], ['conejo', 'Conejo'], ['antena', 'Brote'], ['ninguna', 'Ninguna']],
  eyes: [['redondos', 'Redondos'], ['grandes', 'Grandes'], ['puntitos', 'Puntitos'], ['dormilones', 'Dormilones']],
  outfit: [['ninguna', 'Nada'], ['camiseta', 'Camiseta'], ['jersey', 'Jersey'], ['sudadera', 'Sudadera'], ['pijama', 'Pijama'], ['chubasquero', 'Chubasquero'], ['vestido', 'Vestido'], ['peto', 'Peto']],
  outfitPat: [['liso', 'Liso'], ['rayas', 'Rayas'], ['topos', 'Topos'], ['cuadros', 'Cuadros']],
  acc: [['ninguno', 'Nada'], ['navidad', 'Gorro navideño'], ['lana', 'Gorro de lana'], ['lazo', 'Lazo'], ['flor', 'Flor'], ['gafas', 'Gafas'], ['bufanda', 'Bufanda']]
};
const SW = {
  fur: ['#d8c2a2', '#f3efe8', '#1f1e1d', '#8a8f98', '#c98b5a', '#e8a7b5', '#9fc2d9', '#b7c79a', '#f1cf6b'],
  alt: ['#f4ead9', '#ffffff', '#3a3836', '#f6c9d1', '#fde7a8', '#cfe6f2'],
  eyeColor: ['#5a3b24', '#2f6fa8', '#3e7d4a', '#8c4fb0', '#c8352b'],
  outfitColor: ['#3f6e8c', '#c8352b', '#e9b949', '#4d6b3c', '#f6f4ef', '#1f1e1d', '#e8a7b5', '#8b6fa8', '#e2672f'],
  accColor: ['#c8352b', '#2b4c7e', '#e2672f', '#f1cf6b', '#3e7d4a', '#e8a7b5', '#1f1e1d']
};

// body silhouette: a soft bean, slightly wider at the bottom
const PROF = [];
for (let i = 0; i <= 48; i++) {
  const th = -Math.PI / 2 + Math.PI * i / 48, sn = Math.sin(th);
  const k = Math.min(1, Math.max(0, (sn + .6) / 1.2)), sm = k * k * (3 - 2 * k); // smooth blend from the wider bottom to the top
  const r = (.335 + (.3 - .335) * sm) * Math.pow(Math.max(0, Math.cos(th)), .82);
  PROF.push(new THREE.Vector2(i === 0 || i === 48 ? 0 : r, (sn < 0 ? .345 : .36) * sn + .355));
}
const rAt = y => { for (let i = 1; i < PROF.length; i++) { const a = PROF[i - 1], b = PROF[i]; if (y >= a.y && y <= b.y) return a.x + (b.x - a.x) * (y - a.y) / (b.y - a.y || 1); } return 0; };

// fur: shell layers, each a copy of the surface pushed out along its normal, with strands cut by a hash
const FUR_LAYERS = 18;
const FU = { uLen: { value: .045 }, uDensity: { value: 105 }, uBase: { value: new THREE.Color() }, uAlt: { value: new THREE.Color() }, uPattern: { value: 1 }, uTime: { value: 0 }, uCloth: { value: new THREE.Vector2(9, 9) } };
function furMaterial(layer, part) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 });
  const uLayer = { value: layer }, uPart = { value: part };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, FU, { uLayer, uPart });
    sh.vertexShader = 'uniform float uLayer,uLen,uTime;\nvarying vec2 vFurUv;\nvarying vec3 vFurPos;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vFurUv = uv; vFurPos = position;
      float fl = uLayer * uLen;
      transformed += normal * fl;
      transformed.y -= uLayer * uLayer * uLen * .3;
      transformed.x += sin(uTime * 1.6 + position.y * 9.) * uLayer * uLayer * uLen * .15;`);
    sh.fragmentShader = 'uniform float uLayer,uDensity,uPattern,uPart;\nuniform vec2 uCloth;\nuniform vec3 uBase,uAlt;\nvarying vec2 vFurUv;\nvarying vec3 vFurPos;\nfloat fh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      vec3 col = uBase;
      if (uPart < .5 && uLayer > 0. && vFurPos.y > uCloth.x && vFurPos.y < uCloth.y) discard;
      if (uPart < .5) {
        if (uPattern > .5 && uPattern < 1.5) { float b = (1. - smoothstep(.12, .2, length(vec2(vFurPos.x, (vFurPos.y - .25) * .8)))) * smoothstep(.06, .22, vFurPos.z); col = mix(col, uAlt, b); }
        if (uPattern > 2.5) { float n = sin(vFurPos.x * 21.) * sin(vFurPos.y * 17. + 1.3) * sin(vFurPos.z * 19. + 2.1); col = mix(col, uAlt, smoothstep(.18, .3, n)); }
      }
      if (uPattern > 1.5 && uPattern < 2.5) col = mix(col, uAlt, uLayer * uLayer);
      if (uLayer > 0.) {
        float dn = uPart > .5 ? uDensity * .45 : uDensity;
        vec2 g = vFurUv * vec2(dn * 2.2, dn);
        vec2 c = floor(g), f = fract(g) - .5;
        float h = fh(c); vec2 o = vec2(fh(c + 7.3), fh(c + 3.1)) - .5;
        float d = length(f - o * .35);
        if (d > (1. - uLayer * .85) * .7 * (.75 + .25 * h) || uLayer > .62 + .38 * h) discard;
      }
      diffuseColor.rgb = col * (.62 + .38 * uLayer);`);
  };
  m.customProgramCacheKey = () => 'fur' + (layer > 0 ? 1 : 0);
  return m;
}
const FURM = { body: [], limb: [] };
for (let i = 0; i <= FUR_LAYERS; i++) { FURM.body.push(furMaterial(i / FUR_LAYERS, 0)); FURM.limb.push(furMaterial(i / FUR_LAYERS, 1)); }
function furry(geo, parent, part = 'limb', layers = FUR_LAYERS) {
  const set = FURM[part], core = new THREE.Mesh(geo, set[0]); core.castShadow = true; parent.add(core);
  const step = Math.max(1, Math.round(FUR_LAYERS / layers));
  for (let i = step; i <= FUR_LAYERS; i += step) { const s = new THREE.Mesh(geo, set[i]); s.castShadow = false; core.add(s); }
  return core;
}

const pom = new THREE.Group(); scene.add(pom);
pom.userData.pick = 'pom'; pickables.push(pom);
const P = {}; // live part refs used by animation
const eyeBlack = new THREE.MeshStandardMaterial({ color: 0x121212, roughness: .2 });
const whiteB = new THREE.MeshBasicMaterial({ color: 0xffffff });
const blushM = new THREE.MeshBasicMaterial({ color: 0xee8f80, transparent: true, opacity: .6, depthWrite: false });
const mouthM = new THREE.MeshBasicMaterial({ color: 0x2a1a16 });
const tongueM = new THREE.MeshBasicMaterial({ color: 0xe86f6a });
const G = {
  body: new THREE.LatheGeometry(PROF, 64), ball: new THREE.SphereGeometry(1, 28, 20), ballLo: new THREE.SphereGeometry(1, 16, 12),
  arc: new THREE.TorusGeometry(.03, .0065, 6, 20, Math.PI), disc: new THREE.CircleGeometry(1, 24)
};
const fg = (x, y, z) => new THREE.SphereGeometry(1, 28, 18).scale(x, y, z);
function sph(r, m, x, y, z, parent, sx = 1, sy = 1, sz = 1) { const o = new THREE.Mesh(G.ball, m); o.scale.set(r * sx, r * sy, r * sz); o.position.set(x, y, z); parent.add(o); return o; }

function buildPom(L) {
  const keep = new Set(Object.values(G));
  pom.traverse(o => { if (o.geometry && !keep.has(o.geometry)) o.geometry.dispose(); if (o.material?.userData?.cloth) { o.material.map?.dispose(); o.material.dispose(); } });
  while (pom.children.length) pom.remove(pom.children[0]);
  FU.uBase.value.set(L.fur); FU.uAlt.value.set(L.alt); FU.uLen.value = L.furLen;
  FU.uPattern.value = OPTS.pattern.findIndex(p => p[0] === L.pattern);
  const c = L.chub, fl = L.furLen;
  const body = P.body = new THREE.Group(); pom.add(body);
  const core = furry(G.body, body, 'body'); core.scale.set(c, 1, c * .96);
  // ears
  if (L.ears === 'oso') [-1, 1].forEach(s => { const e = furry(fg(.075, .085, .06), body, 'limb', 9); e.position.set(s * .16 * c, .655, -.02); });
  if (L.ears === 'gato') { const cone = new THREE.ConeGeometry(.075, .15, 20, 3); [-1, 1].forEach(s => { const e = furry(cone, body, 'limb', 9); e.position.set(s * .15 * c, .69, 0); e.rotation.z = -s * .35; e.scale.z = .6; }); }
  if (L.ears === 'conejo') [-1, 1].forEach(s => { const g = new THREE.Group(); g.position.set(s * .1 * c, .66, -.03); g.rotation.z = -s * .22; body.add(g); P['ear' + s] = g; const e = furry(fg(.055, .17, .04), g, 'limb', 9); e.position.y = .13; });
  if (L.ears === 'antena') { const g = new THREE.Group(); g.position.set(0, .7, 0); body.add(g); P.sprout = g; cyl(.008, .01, .12, mat.leaf, 0, .06, 0, g, 6); [-1, 1].forEach(s => { const lf = sph(.06, mat.leaf, s * .055, .13, 0, g, 1, .28, .55); lf.rotation.z = s * .5; }); }
  // arms & feet
  const armL = P.armL = new THREE.Group(), armR = P.armR = new THREE.Group(); body.add(armL, armR);
  const ay = .3, ax = rAt(ay) * c - .02;
  armL.position.set(-ax, ay, .03); armR.position.set(ax, ay, .03);
  [armL, armR].forEach(a => { const m = furry(fg(.065, .11, .065), a, 'limb', 9); m.position.y = -.07; });
  const footG = fg(.085, .05, .1); P.footL = furry(footG, pom, 'limb', 6); P.footR = furry(footG, pom, 'limb', 6);
  [P.footL, P.footR].forEach((f, i) => { f.position.set((i ? 1 : -1) * .12 * c, .04, .06); });
  if (L.tail) { const t = furry(fg(.07, .07, .07), body, 'limb', 9); t.position.set(0, .16, -rAt(.16) * c * .96 - .02); }
  P.cloth = dress(L, body, armL, armR);
  // face
  const fy = .45, fz = rAt(fy) * c * .96 + fl * .55;
  const face = P.face = new THREE.Group(); face.position.set(0, fy, fz); body.add(face);
  const ex = .095 * Math.min(1.15, c);
  P.eyes = []; P.happy = []; P.closed = [];
  [-1, 1].forEach(s => {
    const eg = new THREE.Group(); eg.position.set(s * ex, 0, 0); face.add(eg); P.eyes.push(eg);
    if (L.eyes === 'grandes') {
      sph(.052, eyeBlack, 0, 0, 0, eg, 1, 1.05, .5);
      const iris = new THREE.Mesh(G.disc, new THREE.MeshBasicMaterial({ color: L.eyeColor })); iris.scale.setScalar(.036); iris.position.set(0, -.006, .027); eg.add(iris);
      const pu = new THREE.Mesh(G.disc, eyeBlack); pu.scale.setScalar(.019); pu.position.set(0, -.006, .028); eg.add(pu);
      sph(.012, whiteB, .016, .02, .028, eg); sph(.006, whiteB, -.016, -.018, .028, eg);
    } else if (L.eyes === 'puntitos') {
      sph(.021, eyeBlack, 0, 0, 0, eg, 1, 1.15, .6); sph(.006, whiteB, .006, .008, .012, eg);
    } else {
      sph(.038, eyeBlack, 0, 0, 0, eg, 1, 1.1, .55); sph(.011, whiteB, .012, .015, .02, eg); sph(.005, whiteB, -.012, -.014, .02, eg);
    }
    const h = new THREE.Mesh(G.arc, mouthM); h.position.set(s * ex, -.008, .015); face.add(h); h.visible = false; P.happy.push(h);
    const cl = new THREE.Mesh(G.arc, mouthM); cl.rotation.z = Math.PI; cl.position.set(s * ex, .01, .015); face.add(cl); cl.visible = false; P.closed.push(cl);
  });
  P.eyeBase = L.eyes === 'dormilones' ? .55 : 1;
  if (L.eyes === 'dormilones') P.eyes.forEach(e => { const lid = sph(.04, FURM.limb[0], 0, .02, .01, e, 1.05, .6, .6); lid.material = new THREE.MeshStandardMaterial({ color: new THREE.Color(L.fur).multiplyScalar(.8), roughness: 1 }); });
  if (L.blush) [-1, 1].forEach(s => { const b = new THREE.Mesh(G.disc, blushM); b.scale.set(.034, .022, 1); b.position.set(s * (ex + .055), -.045, .004); face.add(b); });
  // mouths
  const mouth = P.mouth = {};
  mouth.smile = new THREE.Mesh(G.arc, mouthM); mouth.smile.scale.setScalar(.55); mouth.smile.rotation.z = Math.PI; mouth.smile.position.set(0, -.045, .016);
  mouth.frown = new THREE.Mesh(G.arc, mouthM); mouth.frown.scale.setScalar(.55); mouth.frown.position.set(0, -.062, .016);
  mouth.open = new THREE.Group(); mouth.open.position.set(0, -.055, .014);
  const om = new THREE.Mesh(G.disc, mouthM); om.scale.set(.022, .018, 1); mouth.open.add(om);
  const tg = new THREE.Mesh(G.disc, tongueM); tg.scale.set(.012, .008, 1); tg.position.set(0, -.008, .001); mouth.open.add(tg);
  mouth.o = new THREE.Mesh(G.disc, mouthM); mouth.o.scale.setScalar(.01); mouth.o.position.set(0, -.052, .015);
  Object.values(mouth).forEach(m => { face.add(m); m.visible = false; });
  sph(.011, eyeBlack, 0, -.025, .012, face, 1.3, 1, 1);
  // accessories
  const A = new THREE.Group(); body.add(A); const am = M(L.accColor, { roughness: .8 }), aw = M(0xf6f4ef, { roughness: 1 });
  const top = .72 + fl * .6;
  if (L.acc === 'navidad') { const g = new THREE.Group(); g.position.set(0, top - .07, -.01); g.rotation.z = .22; A.add(g); const cn = new THREE.Mesh(new THREE.ConeGeometry(.19 * c, .34, 32, 4), am); cn.position.y = .17; cn.castShadow = true; g.add(cn); const br = new THREE.Mesh(new THREE.TorusGeometry(.18 * c, .045, 12, 36), aw); br.rotation.x = Math.PI / 2; g.add(br); sph(.05, aw, .03, .34, 0, g); }
  if (L.acc === 'lana') { const g = new THREE.Group(); g.position.set(0, top - .13, 0); A.add(g); const cap = new THREE.Mesh(new THREE.SphereGeometry(.215 * c, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), am); cap.scale.y = .9; cap.castShadow = true; g.add(cap); const br = new THREE.Mesh(new THREE.TorusGeometry(.212 * c, .035, 10, 40), am); br.rotation.x = Math.PI / 2; g.add(br); sph(.055, aw, 0, .2, 0, g); }
  if (L.acc === 'lazo') { const g = new THREE.Group(); g.position.set(.12 * c, top - .07, .1); g.rotation.z = -.35; A.add(g); [-1, 1].forEach(s => { const w = new THREE.Mesh(new THREE.ConeGeometry(.05, .09, 16), am); w.rotation.z = s * Math.PI / 2; w.position.x = s * .045; w.scale.z = .45; g.add(w); }); sph(.022, am, 0, 0, 0, g); }
  if (L.acc === 'flor') { const g = new THREE.Group(); g.position.set(-.13 * c, top - .08, .12); g.rotation.set(-.6, 0, .5); A.add(g); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; sph(.028, am, Math.cos(a) * .035, Math.sin(a) * .035, 0, g, 1, 1, .35); } sph(.02, M(0xf1cf6b), 0, 0, .008, g, 1, 1, .5); }
  if (L.acc === 'gafas') { const g = new THREE.Group(); face.add(g); g.position.z = .03; const rm = M(L.accColor, { roughness: .4 }); [-1, 1].forEach(s => { const r = new THREE.Mesh(new THREE.TorusGeometry(.052, .007, 8, 32), rm); r.position.x = s * ex; g.add(r); }); const br = box(ex * 2 - .1, .008, .008, rm, 0, .01, 0, g); br.castShadow = false; }
  if (L.acc === 'bufanda') { const y = .27, r = rAt(y) * c + fl * .4 + (L.outfit !== 'ninguna' && L.outfit !== 'vestido' ? fl * .7 + .014 : 0); const sc = new THREE.Mesh(new THREE.TorusGeometry(r, .045, 12, 40), am); sc.rotation.x = Math.PI / 2; sc.position.y = y; sc.scale.set(1, .96, 1); sc.castShadow = true; A.add(sc); const tail = box(.07, .2, .03, am, .12 * c, y - .1, r - .01, A, .012); tail.rotation.z = .15; }
  // held props
  P.book = group(0, .3, fz - .01, body); box(.26, .18, .03, M(0xe2672f), 0, 0, 0, P.book); box(.24, .16, .035, mat.white, 0, 0, 0, P.book); P.book.rotation.x = -.6; P.book.visible = false;
  P.pad = group(0, .27, fz + .05, body); box(.22, .045, .1, M(0x2a2a2a, { roughness: .5 }), 0, 0, 0, P.pad, .02); sph(.012, M(0xe2672f), .06, .03, .01, P.pad); sph(.012, M(0x3f6e8c), .085, .03, -.015, P.pad); P.pad.rotation.x = -.5; P.pad.visible = false;
  P.look = L;
}

// sprites for zzz, hearts, notes, bubbles
function spriteTex(ch, color, font = '700 50px Archivo, sans-serif') { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.font = font; x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(ch, 32, 36); return new THREE.CanvasTexture(c); }
function heartTex() { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#e8566a'; x.beginPath(); x.moveTo(32, 54); x.bezierCurveTo(4, 36, 6, 10, 22, 10); x.bezierCurveTo(28, 10, 32, 16, 32, 20); x.bezierCurveTo(32, 16, 36, 10, 42, 10); x.bezierCurveTo(58, 10, 60, 36, 32, 54); x.fill(); return new THREE.CanvasTexture(c); }
function bubTex() { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.strokeStyle = 'rgba(255,255,255,.95)'; x.lineWidth = 4; x.fillStyle = 'rgba(190,225,255,.35)'; x.beginPath(); x.arc(32, 32, 26, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.arc(22, 22, 5, 0, 7); x.fill(); return new THREE.CanvasTexture(c); }
const pool = (tex, n, s) => Array.from({ length: n }, () => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false })); sp.scale.setScalar(s); sp.visible = false; scene.add(sp); return sp; });
const zs = pool(spriteTex('z', '#6b6965'), 3, .18);
const notes = pool(spriteTex('♪', '#e2672f', '700 50px serif'), 4, .16);
const hearts = pool(heartTex(), 10, .14).map(s => (s.userData = { life: 0, v: new THREE.Vector3() }, s));
const stars = pool(spriteTex('★', '#e9b949', '700 64px sans-serif'), 12, .15).map(s => (s.userData = { life: 0, v: new THREE.Vector3() }, s));
const bubbles = pool(bubTex(), 14, .1).map(s => (s.userData = { life: 0, v: new THREE.Vector3() }, s));
const flies = pool(spriteTex('·', '#3b3631', '900 80px sans-serif'), 3, .2);
function burst(list, at, n, spread = .25, up = .7) { let k = 0; for (const s of list) { if (k >= n) break; if (s.userData.life > 0) continue; s.userData.life = 1; s.position.copy(at).add(new THREE.Vector3((Math.random() - .5) * spread, Math.random() * .1, (Math.random() - .5) * spread)); s.userData.v.set((Math.random() - .5) * .3, up * (.6 + Math.random() * .6), (Math.random() - .5) * .3); s.visible = true; k++; } }
function tickParticles(list, dt, fade = .6) { for (const s of list) { const u = s.userData; if (u.life <= 0) continue; u.life -= dt * fade; s.position.addScaledVector(u.v, dt); s.material.opacity = Math.min(1, u.life * 2); if (u.life <= 0) s.visible = false; } }

// care props: food bowl, ball, tub
const bowl = group(-0.6, 0, 2.15); bowl.visible = false;
cyl(.14, .1, .07, M(0xe2672f, { roughness: .5 }), 0, .035, 0, bowl, 28);
const kib = group(0, .07, 0, bowl); for (let i = 0; i < 14; i++) sph(.022, M(0x9a5a2c), (Math.random() - .5) * .16, Math.random() * .03, (Math.random() - .5) * .16, kib);
const ball = new THREE.Mesh(new THREE.SphereGeometry(.08, 24, 16), M(0xe2672f, { roughness: .45 })); ball.castShadow = true; ball.visible = false; scene.add(ball);
const tub = group(0.3, 0, 2.25); tub.visible = false;
{ const t = new THREE.Mesh(new THREE.CylinderGeometry(.42, .36, .34, 36, 1, true), M(0x8a6145, { roughness: .6, side: THREE.DoubleSide })); t.position.y = .17; t.castShadow = true; tub.add(t);
  cyl(.36, .36, .02, M(0x5a3a28), 0, .01, 0, tub, 36); const w = cyl(.4, .4, .02, M(0xb9dcf0, { roughness: .1, transparent: true, opacity: .8 }), 0, .25, 0, tub, 36); w.castShadow = false;
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; sph(.06 + Math.random() * .04, M(0xffffff, { roughness: 1 }), Math.cos(a) * .3, .3, Math.sin(a) * .3, tub); } }

/* ---------- clothes ---------- */
const OUTFIT = {
  camiseta: { y0: .07, y1: .36, sl: 1 }, jersey: { y0: .04, y1: .37, sl: 2, rib: true }, sudadera: { y0: .04, y1: .37, sl: 2, rib: true, hood: true, pocket: true },
  pijama: { y0: .03, y1: .36, sl: 2, pat: 'topos' }, chubasquero: { y0: .02, y1: .37, sl: 2, gloss: true, buttons: true },
  vestido: { y0: .2, y1: .36, sl: 0, skirt: true }, peto: { y0: .03, y1: .2, sl: 0, bib: true }
};
function clothTex(col, pat, rx, ry) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  x.fillStyle = col; x.fillRect(0, 0, 128, 128);
  const dark = hexLum(col) < .5; x.fillStyle = dark ? 'rgba(255,255,255,.75)' : 'rgba(0,0,0,.22)';
  if (pat === 'rayas') { x.fillRect(0, 0, 128, 40); }
  if (pat === 'topos') { [[32, 32], [96, 96], [96, 32], [32, 96]].forEach(([a, b], i) => { if (i < 2) { x.beginPath(); x.arc(a, b, 14, 0, 7); x.fill(); } }); }
  if (pat === 'cuadros') { x.globalAlpha = .6; x.fillRect(0, 0, 64, 128); x.fillRect(0, 0, 128, 64); x.globalAlpha = 1; }
  // knit texture
  x.fillStyle = 'rgba(0,0,0,.05)'; for (let i = 0; i < 128; i += 4) x.fillRect(0, i, 128, 1);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t;
}
function dress(L, body, armL, armR) {
  FU.uCloth.value.set(9, 9);
  const O = OUTFIT[L.outfit]; if (!O) return null;
  const c = L.chub, fl = L.furLen, off = fl * .8 + .012, pat = L.outfitPat !== 'liso' ? L.outfitPat : O.pat || 'liso';
  const cm = (rx, ry) => new THREE.MeshStandardMaterial({ color: 0xffffff, map: clothTex(L.outfitColor, pat, rx, ry), roughness: O.gloss ? .28 : .95, metalness: 0, side: THREE.DoubleSide, userData: { cloth: true } });
  const plain = new THREE.MeshStandardMaterial({ color: L.outfitColor, roughness: O.gloss ? .28 : .95 });
  const trim = new THREE.MeshStandardMaterial({ color: new THREE.Color(L.outfitColor).multiplyScalar(.78), roughness: .95 });
  const G2 = new THREE.Group(); body.add(G2);
  const R = y => rAt(y) * c + off;
  const band = (y0, y1, mtl) => { const pts = []; for (let i = 0; i <= 16; i++) { const y = y0 + (y1 - y0) * i / 16; pts.push(new THREE.Vector2(R(y), y)); } const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 56), mtl); m.scale.z = .96; m.castShadow = true; G2.add(m); return m; };
  const ring = (y, tube, mtl) => { const m = new THREE.Mesh(new THREE.TorusGeometry(R(y) - tube * .3, tube, 8, 56), mtl); m.rotation.x = Math.PI / 2; m.position.y = y; m.scale.y = .96; G2.add(m); return m; };
  const front = (y, dz = 0) => R(y) * .96 + dz;
  const h = O.y1 - O.y0;
  band(O.y0, O.y1, cm(18, Math.max(2, h / .08)));
  FU.uCloth.value.set(O.skirt ? .015 : O.y0 + .005, O.y1 - .004);
  ring(O.y1, O.rib ? .02 : .012, O.rib ? trim : plain);
  if (O.rib) ring(O.y0 + .012, .018, trim);
  if (O.sl) [armL, armR].forEach(a => {
    const sr = .065 + fl + .012, sh = O.sl === 2 ? .2 : .1;
    const sl = new THREE.Mesh(new THREE.CylinderGeometry(sr, sr * 1.05, sh, 22, 1, true), cm(4, 2)); sl.position.y = .04 - sh / 2; sl.castShadow = true; a.add(sl);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(sr, 22, 8, 0, Math.PI * 2, 0, Math.PI / 2), cm(4, 1)); cap.position.y = .04; cap.scale.y = .7; a.add(cap);
    if (O.rib) { const cf = new THREE.Mesh(new THREE.TorusGeometry(sr * 1.02, .014, 6, 22), trim); cf.rotation.x = Math.PI / 2; cf.position.y = .04 - sh; a.add(cf); }
  });
  if (O.hood) { const hd = new THREE.Mesh(new THREE.TorusGeometry(R(.38) * .82, .065, 12, 32, Math.PI), plain); hd.rotation.x = -Math.PI / 2; hd.position.set(0, .4, -.02); hd.scale.set(1, 1.05, .7); G2.add(hd);
    const pk = new THREE.Mesh(new RoundedBoxGeometry(.22, .09, .025, 2, .01), trim); pk.position.set(0, .17, front(.17)); pk.rotation.x = -.15; G2.add(pk);
    [-1, 1].forEach(s2 => { const d = new THREE.Mesh(new THREE.CylinderGeometry(.005, .005, .09, 6), mat.white); d.position.set(s2 * .05, .32, front(.33, .01)); G2.add(d); }); }
  if (O.buttons) [.12, .2, .28].forEach(y => sph(.014, mat.black, 0, y, front(y, .004), G2, 1, 1, .5));
  if (O.skirt) { const pts = [new THREE.Vector2(R(.23), .23), new THREE.Vector2(R(.23) + .04, .17), new THREE.Vector2(R(.1) + .11, .06), new THREE.Vector2(R(.1) + .15, .015)];
    const sk = new THREE.Mesh(new THREE.LatheGeometry(pts, 56), cm(18, 3)); sk.scale.z = .96; sk.castShadow = true; G2.add(sk); ring(.23, .016, trim); }
  if (O.bib) { const bb = new THREE.Mesh(new RoundedBoxGeometry(.24, .15, .025, 2, .012), cm(3, 2)); bb.position.set(0, .27, front(.27)); bb.rotation.x = -.18; G2.add(bb);
    [-1, 1].forEach(s2 => { const st2 = box(.035, .12, .012, plain, s2 * .1, .37, front(.36, -.02), G2); st2.rotation.x = -.5; sph(.014, mat.steel, s2 * .09, .33, front(.33, .012), G2, 1, 1, .5); }); }
  return G2;
}
