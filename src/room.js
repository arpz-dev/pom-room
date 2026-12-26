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
controls.minDistance = 3; controls.maxDistance = 34;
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

/* ---------- room shell ---------- */
const S = 3, H = 3, T = 0.14;
box(2 * S + T, 0.3, 2 * S + T, mat.slab, 0, -0.17, 0);
const fl = box(2 * S, 0.02, 2 * S, mat.floor, 0, -0.01, 0); fl.castShadow = false;
// left wall (x = -S)
box(T, H, 2 * S + T, mat.wall, -S - T / 2, H / 2, 0);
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
Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 40 });
sun.shadow.bias = -.0004; sun.shadow.normalBias = .02;
scene.add(sun, sun.target); sun.target.position.set(0, 0, 0);
const fill = new THREE.DirectionalLight(0xffffff, .6); fill.position.set(10, 8, 12); scene.add(fill);

