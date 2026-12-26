/* ---------- renderer / scene ---------- */
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
stage.prepend(renderer.domElement);
$('loading').remove();

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 200);
const HOME = { pos: new THREE.Vector3(12.6, 10, 12.6), target: new THREE.Vector3(0, 0.9, 0) };
camera.position.copy(HOME.pos);
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.copy(HOME.target);
controls.enableDamping = true;
controls.minPolarAngle = 0.25; controls.maxPolarAngle = 1.45;
controls.minDistance = 3; controls.maxDistance = 52;
controls.enablePan = true; controls.screenSpacePanning = true;

/* ---------- materials ---------- */
const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .85, metalness: 0, ...o });
const mat = {
  wall: M(0xe9e6e1, { roughness: .95 }), floor: M(0xcfccc6, { roughness: .9 }), slab: M(0xdedbd5),
  wood: M(0x5a3a28, { roughness: .6 }), woodL: M(0x8a6145, { roughness: .6 }),
  black: M(0x1d1d1d, { roughness: .55 }), soft: M(0x2a2a2a, { roughness: 1 }), steel: M(0xb8b8b8, { metalness: .9, roughness: .3 }),
  white: M(0xf6f4ef), linen: M(0xd8d2c8, { roughness: 1 }), leaf: M(0x4d6b3c, { roughness: .8, side: THREE.DoubleSide }),
  pot: M(0x2b2b2b, { roughness: .7 }), rug: M(0x191919, { roughness: 1 }), line: M(0xcab48c, { roughness: .8 }),
  glass: new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .25, roughness: .05, metalness: 0 }),
  screen: new THREE.MeshBasicMaterial({ color: 0x222222 }), lampGlobe: new THREE.MeshStandardMaterial({ color: 0xfff3df, emissive: 0xffd9a0, emissiveIntensity: 0, roughness: .4 }),
  sky: new THREE.MeshBasicMaterial({ color: 0xcfe0ee, side: THREE.DoubleSide }), snow: M(0xf4f6f8, { roughness: 1 }), trunk: M(0x3b3430, { roughness: 1 })
};
const pickables = [];
function box(w, h, d, m, x, y, z, parent = scene, r = 0) {
  const g = r ? new RoundedBoxGeometry(w, h, d, 3, r) : new THREE.BoxGeometry(w, h, d);
  const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o;
}
function cyl(rt, rb, h, m, x, y, z, parent = scene, seg = 24) {
  const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o;
}
const group = (x = 0, y = 0, z = 0, parent = scene) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };

/* ---------- house shell: four rooms joined by doorways ---------- */
const S = 3, H = 3, T = 0.14, MID = 3, HX0 = -S, HX1 = 8, HZ0 = -S, HZ1 = 8, DOOR_H = 2.15;
const ROOMS = [
  { id: 'dorm', name: 'Dormitorio', x0: -3, x1: 3, z0: -3, z1: 3 },
  { id: 'cocina', name: 'Cocina', x0: 3, x1: 8, z0: -3, z1: 3 },
  { id: 'salon', name: 'Salón', x0: -3, x1: 3, z0: 3, z1: 8 },
  { id: 'bano', name: 'Baño', x0: 3, x1: 8, z0: 3, z1: 8 }
];
const ROOM_BY = {};
for (const r of ROOMS) { r.cx = (r.x0 + r.x1) / 2; r.cz = (r.z0 + r.z1) / 2; r.wall = M(0xe9e6e1, { roughness: .95 }); r.floor = M(0xcfccc6, { roughness: .9 }); ROOM_BY[r.id] = r; }
mat.wall = ROOM_BY.dorm.wall; mat.floor = ROOM_BY.dorm.floor;
const roomAt = (x, z) => ROOM_BY[x < MID ? (z < MID ? 'dorm' : 'salon') : (z < MID ? 'cocina' : 'bano')];
box(HX1 - HX0 + T, 0.3, HZ1 - HZ0 + T, mat.slab, (HX0 - T + HX1) / 2, -0.17, (HZ0 - T + HZ1) / 2);
for (const r of ROOMS) {
  const w = r.x1 - r.x0, d = r.z1 - r.z0, g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2);
  const uv = g.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * w / 6, uv.getY(k) * d / 6);
  const f = new THREE.Mesh(g, r.floor); f.position.set(r.cx, 0, r.cz); f.receiveShadow = true; scene.add(f);
}
// walls between rooms are cut down unless they are the back or left wall of the room in view (dollhouse style)
const unitBox = new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0);
function wallPiece(x0, x1, z0, z1, m, y0 = 0, y1 = H) {
  const o = new THREE.Mesh(unitBox, m); o.scale.set(x1 - x0, y1 - y0, z1 - z0); o.position.set((x0 + x1) / 2, y0, (z0 + z1) / 2);
  o.castShadow = o.receiveShadow = true; scene.add(o); return o;
}
const WALLS = [], WALL_LOW = .3;
function partition(axis, at, a, b, door, sides, fullFor) {
  const w = { full: fullFor, h: WALL_LOW, low: [], lintel: [] };
  const spans = door ? [[a, door[0]], [door[1], b]] : [[a, b]];
  sides.forEach((rid, k) => {
    const m = ROOM_BY[rid].wall, t0 = k ? at : at - T / 2, t1 = k ? at + T / 2 : at;
    const P = (s0, s1, y0, y1) => axis === 'x' ? wallPiece(t0, t1, s0, s1, m, y0, y1) : wallPiece(s0, s1, t0, t1, m, y0, y1);
    for (const [s0, s1] of spans) w.low.push(P(s0, s1, 0, H));
    if (door) w.lintel.push(P(door[0], door[1], DOOR_H, H));
  });
  WALLS.push(w); return w;
}
const DOORS = { p1: [1.4, 2.4], p2: [1.3, 2.3], p3: [4.3, 5.3] };
partition('x', MID, -3, 3, DOORS.p1, ['dorm', 'cocina'], 'cocina');
partition('z', MID, -3, 3, DOORS.p2, ['dorm', 'salon'], 'salon');
partition('x', MID, 3, 8, DOORS.p3, ['salon', 'bano'], 'bano');
partition('z', MID, 3, 8, null, ['cocina', 'bano'], 'bano');
let wallFocus = 'dorm';
function updateWalls(dt) {
  for (const w of WALLS) {
    w.h += ((w.full === wallFocus ? H : WALL_LOW) - w.h) * Math.min(1, dt * 5);
    for (const o of w.low) o.scale.y = w.h;
    for (const o of w.lintel) { o.visible = w.h > DOOR_H + .02; o.scale.y = Math.max(.001, w.h - DOOR_H); }
  }
}
// left wall (x = -S): bedroom part and living-room part
box(T, H, 2 * S + T, mat.wall, -S - T / 2, H / 2, -T / 2);
box(T, H, HZ1 - MID, ROOM_BY.salon.wall, -S - T / 2, H / 2, (MID + HZ1) / 2);
// back wall (z = -S) with window opening x∈[1.1,2.7], y∈[0.95,2.45]
const WX0 = 1.1, WX1 = 2.7, WY0 = 0.95, WY1 = 2.45;
box(WX0 + S + T, H, T, mat.wall, (-S - T + WX0) / 2, H / 2, -S - T / 2);
box(S - WX1, H, T, mat.wall, (WX1 + S) / 2, H / 2, -S - T / 2);
box(WX1 - WX0, WY0, T, mat.wall, (WX0 + WX1) / 2, WY0 / 2, -S - T / 2);
box(WX1 - WX0, H - WY1, T, mat.wall, (WX0 + WX1) / 2, (WY1 + H) / 2, -S - T / 2);
// window frame
const wf = group((WX0 + WX1) / 2, (WY0 + WY1) / 2, -S - T / 2);
const fw = WX1 - WX0, fh = WY1 - WY0;
[[fw, .05, 0, fh / 2], [fw, .05, 0, -fh / 2], [.05, fh, -fw / 2, 0], [.05, fh, fw / 2, 0], [.035, fh, 0, 0], [fw, .035, 0, .15]].forEach(([w, h, x, y]) => box(w, h, .09, mat.black, x, y, 0, wf));
const glass = new THREE.Mesh(new THREE.PlaneGeometry(fw, fh), mat.glass); glass.position.z = .01; wf.add(glass);
box(fw + .1, .04, .28, mat.white, 0, -fh / 2 - .02, .12, wf);
// kitchen back wall with its own window
const KX0 = 5.05, KX1 = 6.55, KY0 = 1.2, KY1 = 2.3, KW = ROOM_BY.cocina.wall;
box(KX0 - MID, H, T, KW, (MID + KX0) / 2, H / 2, -S - T / 2); box(HX1 - KX1, H, T, KW, (KX1 + HX1) / 2, H / 2, -S - T / 2);
box(KX1 - KX0, KY0, T, KW, (KX0 + KX1) / 2, KY0 / 2, -S - T / 2); box(KX1 - KX0, H - KY1, T, KW, (KX0 + KX1) / 2, (KY1 + H) / 2, -S - T / 2);
{
  const kf = group((KX0 + KX1) / 2, (KY0 + KY1) / 2, -S - T / 2), w = KX1 - KX0, h = KY1 - KY0;
  [[w, .05, 0, h / 2], [w, .05, 0, -h / 2], [.05, h, -w / 2, 0], [.05, h, w / 2, 0], [.035, h, 0, 0]].forEach(([bw, bh, x, y]) => box(bw, bh, .09, mat.black, x, y, 0, kf));
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat.glass); gl.position.z = .01; kf.add(gl);
  const ks = new THREE.Mesh(new THREE.PlaneGeometry(w + .6, h + .5), mat.sky); ks.position.set((KX0 + KX1) / 2, (KY0 + KY1) / 2, -S - T - .5); scene.add(ks);
  const kg = box(w + .6, .05, .5, mat.snow, (KX0 + KX1) / 2, KY0 + .05, -S - T - .26); kg.castShadow = false;
  [[-.4, .9], [.45, 1.1]].forEach(([x, th]) => { const tr = group((KX0 + KX1) / 2 + x, KY0 + .07, -S - T - .35); cyl(.012, .022, th, mat.trunk, 0, th / 2, 0, tr, 6); });
}
// outside: a shallow diorama box seen only through the window
const OX = (WX0 + WX1) / 2, OZ = -S - T - .02;
const sky = new THREE.Mesh(new THREE.PlaneGeometry(fw + .6, fh + .4), mat.sky); sky.position.set(OX - .25, (WY0 + WY1) / 2 - .05, OZ - .45); scene.add(sky);
{ const w = new THREE.Mesh(new THREE.PlaneGeometry(.46, fh + .4), mat.sky); w.rotation.y = Math.PI / 2; w.position.set(WX0 - .55, (WY0 + WY1) / 2 - .05, OZ - .22); scene.add(w); }
const snowGround = box(fw + .6, .05, .46, mat.snow, OX - .25, WY0 + .12, OZ - .22); snowGround.castShadow = false;
[[-.45, -.38, 1.2], [.2, -.42, 1.35], [.6, -.3, .9]].forEach(([x, z, h]) => {
  const t = group(OX + x, WY0 + .14, OZ + z); cyl(.012, .025, h, mat.trunk, 0, h / 2, 0, t, 6);
  for (let i = 0; i < 5; i++) { const b = cyl(.004, .009, h * .32, mat.trunk, 0, h * (.45 + i * .1), 0, t, 4); b.rotation.z = (i % 2 ? 1 : -1) * (.6 + i * .08); b.castShadow = false; }
});
const flakesN = 70, flakesG = new THREE.BufferGeometry(), fp = new Float32Array(flakesN * 3);
for (let i = 0; i < flakesN; i++) { fp[i * 3] = WX0 + .05 + Math.random() * (fw - .1); fp[i * 3 + 1] = WY0 + Math.random() * fh; fp[i * 3 + 2] = OZ - .05 - Math.random() * .35; }
flakesG.setAttribute('position', new THREE.BufferAttribute(fp, 3));
const flakes = new THREE.Points(flakesG, new THREE.PointsMaterial({ color: 0xffffff, size: .025, transparent: true, opacity: .9 }));
scene.add(flakes);

/* ---------- art on back wall ---------- */
function artTexture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 340; const x = c.getContext('2d');
  x.fillStyle = '#f3f1ec'; x.fillRect(0, 0, 512, 340);
  x.fillStyle = '#141414'; x.beginPath(); x.arc(170, 175, 110, 0, Math.PI * 2); x.fill();
  x.fillStyle = '#e2672f'; x.beginPath(); x.arc(330, 150, 62, 0, Math.PI * 2); x.fill();
  x.strokeStyle = '#141414'; x.lineWidth = 6; x.beginPath(); x.moveTo(40, 290); x.bezierCurveTo(180, 230, 320, 330, 470, 260); x.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const art = group(-1.0, 1.95, -S + .02);
box(1.5, 1.05, .04, mat.black, 0, 0, 0, art);
const artP = new THREE.Mesh(new THREE.PlaneGeometry(1.36, .9), new THREE.MeshStandardMaterial({ map: artTexture(), roughness: .9 })); artP.position.z = .025; art.add(artP);

/* ---------- wall clock (left wall) ---------- */
const clk = group(-S + .02, 2.25, -1.4); clk.rotation.y = Math.PI / 2;
cyl(.24, .24, .04, mat.white, 0, 0, 0, clk, 40).rotation.x = Math.PI / 2;
const ring = new THREE.Mesh(new THREE.TorusGeometry(.24, .015, 8, 48), mat.black); clk.add(ring);
for (let i = 0; i < 12; i++) { const k = box(.012, i % 3 ? .03 : .05, .01, mat.black, 0, 0, .025, clk); const a = i / 12 * Math.PI * 2; k.position.x = Math.sin(a) * .19; k.position.y = Math.cos(a) * .19; k.rotation.z = -a; }
const hand = (len, w) => { const p = group(0, 0, .03, clk); box(w, len, .008, mat.black, 0, len / 2 - .02, 0, p); return p; };
const hHand = hand(.12, .016), mHand = hand(.18, .011);
clk.userData.pick = 'clock'; pickables.push(clk);

/* ---------- lights ---------- */
const hemi = new THREE.HemisphereLight(0xffffff, 0xb9b2a6, 1.2); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 3);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 50 });
sun.shadow.bias = -.0004; sun.shadow.normalBias = .02;
scene.add(sun, sun.target); sun.target.position.set(2.5, 0, 2.5);
const ROOM_LIGHTS = ['cocina', 'bano'].map(id => { const r = ROOM_BY[id], l = new THREE.PointLight(0xffdcb0, 0, 7, 1.5); l.position.set(r.cx, 2.7, r.cz); scene.add(l); return l; });
const fill = new THREE.DirectionalLight(0xffffff, .6); fill.position.set(10, 8, 12); scene.add(fill);

