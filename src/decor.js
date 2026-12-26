
/* ---------- decorating: move, rotate, recolour, add, remove ---------- */
const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const selMat = new THREE.MeshBasicMaterial({ color: 0xe2672f, depthTest: false, transparent: true, opacity: .95 });
const selG = new THREE.Group(); selG.renderOrder = 10;
let sel = null, drag = null, ddown = null;
const HINT_DEFAULT = $('hint').textContent;

function buildSelGizmo() {
  selG.clear(); if (!sel) { selG.removeFromParent(); return; }
  const [w, d, cx, cz] = TYPES[sel.t].fp, th = .035, y = .03;
  const bar = (bw, bd, x, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(bw, .004, bd), selMat); m.position.set(x, y, z); m.renderOrder = 10; selG.add(m); };
  bar(w + th, th, cx, cz - d / 2); bar(w + th, th, cx, cz + d / 2); bar(th, d, cx - w / 2, cz); bar(th, d, cx + w / 2, cz);
  const kz = cz + d / 2 + .32;
  bar(.025, .3, cx, cz + d / 2 + .16);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(.1, 20, 14), selMat); knob.position.set(cx, .1, kz); knob.renderOrder = 11; knob.userData.knob = true; selG.add(knob);
  const arrow = new THREE.Mesh(new THREE.TorusGeometry(.17, .014, 6, 28, Math.PI * 1.3), selMat); arrow.rotation.x = -Math.PI / 2; arrow.rotation.z = -Math.PI * .15; arrow.position.set(cx, .1, kz); arrow.renderOrder = 11; selG.add(arrow);
  selG.userData.knobLocal = [cx, kz];
  sel.g.add(selG);
}
function select(it) {
  sel = it; buildSelGizmo(); renderDecorSel();
}
function clampItem(it) {
  // keep every corner of the footprint on the floor of the room the piece is in
  const [w, d, cx, cz] = TYPES[it.t].fp, c = Math.cos(it.r), s = Math.sin(it.r), R = roomAt(it.x, it.z);
  const lo = (v, outer) => v + (v === outer ? .02 : T / 2 + .02), hi = (v, outer) => v - (v === outer ? .02 : T / 2 + .02);
  const X0 = lo(R.x0, HX0), X1 = hi(R.x1, HX1), Z0 = lo(R.z0, HZ0), Z1 = hi(R.z1, HZ1);
  let minx = Infinity, maxx = -Infinity, minz = Infinity, maxz = -Infinity;
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const lx = cx + a * w / 2, lz = cz + b * d / 2, wx = lx * c + lz * s, wz = -lx * s + lz * c;
    minx = Math.min(minx, wx); maxx = Math.max(maxx, wx); minz = Math.min(minz, wz); maxz = Math.max(maxz, wz);
  }
  it.x = maxx - minx < X1 - X0 ? Math.min(X1 - maxx, Math.max(X0 - minx, it.x)) : (X0 + X1) / 2 - (minx + maxx) / 2;
  it.z = maxz - minz < Z1 - Z0 ? Math.min(Z1 - maxz, Math.max(Z0 - minz, it.z)) : (Z0 + Z1) / 2 - (minz + maxz) / 2;
}
function applyTransform(it) { clampItem(it); it.g.position.x = it.x; it.g.position.z = it.z; it.g.rotation.y = it.r; computeSpots(); replan(it); }
function commit() { rebuildGrid(); computeSpots(); replan(); saveRoom(); }

function rayFrom(e) {
  const r = cv.getBoundingClientRect();
  ptr.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
  ray.setFromCamera(ptr, camera);
}
function hitDecor(e) {
  rayFrom(e);
  if (sel && selG.parent) { const k = ray.intersectObjects(selG.children, false).find(h => h.object.userData.knob || h.object.geometry.type === 'TorusGeometry'); if (k) return { knob: true }; }
  const h = ray.intersectObjects(itemsRoot.children, true)[0]; if (!h) return null;
  let o = h.object; while (o && !o.userData.item) o = o.parent;
  return o ? { item: o.userData.item } : null;
}
const fpt = new THREE.Vector3();
cv.addEventListener('pointerdown', e => {
  if (!st.decor) return;
  ddown = [e.clientX, e.clientY];
  const h = hitDecor(e); if (!h) return;
  if (!ray.ray.intersectPlane(floorPlane, fpt)) return;
  if (h.knob) drag = { mode: 'rot', it: sel };
  else { if (h.item !== sel) select(h.item); drag = { mode: 'move', it: h.item, ox: h.item.x - fpt.x, oz: h.item.z - fpt.z, moved: false }; }
  controls.enabled = false; cv.setPointerCapture?.(e.pointerId); hideHint();
}, { capture: true });
cv.addEventListener('pointermove', e => {
  if (!st.decor) return;
  if (!drag) { if (!e.buttons) { const h = hitDecor(e); cv.style.cursor = h ? (h.knob ? 'alias' : 'move') : 'grab'; } return; }
  rayFrom(e); if (!ray.ray.intersectPlane(floorPlane, fpt)) return;
  const it = drag.it;
  if (drag.mode === 'move') {
    const snap = e.shiftKey ? .01 : .05;
    it.x = Math.round((fpt.x + drag.ox) / snap) * snap; it.z = Math.round((fpt.z + drag.oz) / snap) * snap; drag.moved = true;
  } else {
    const [kx, kz] = selG.userData.knobLocal, a0 = Math.atan2(kx, kz);
    let r = Math.atan2(fpt.x - it.x, fpt.z - it.z) - a0;
    const step = e.shiftKey ? Math.PI / 180 : Math.PI / 12; r = Math.round(r / step) * step;
    it.r = (r + Math.PI * 4) % (Math.PI * 2);
  }
  applyTransform(it); syncRotUI();
}, { capture: true });
const endDrag = e => {
  if (!st.decor) return;
  const tap = ddown && e && Math.hypot(e.clientX - ddown[0], e.clientY - ddown[1]) < 6; ddown = null;
  if (drag) { drag = null; controls.enabled = true; commit(); return; }
  if (tap && e.type === 'pointerup') { rayFrom(e); if (!ray.intersectObjects(itemsRoot.children, true).length) select(null); }
};
cv.addEventListener('pointerup', endDrag, { capture: true });
cv.addEventListener('pointercancel', endDrag, { capture: true });

/* ---------- panel ---------- */
const deg = r => Math.round(r * 180 / Math.PI) % 360;
function swatchRow(list, cur, kind) {
  return list.map(v => `<button class="sw" role="radio" title="${v}" data-${kind}="${v}" aria-checked="${cur === v}" style="background:${v}"></button>`).join('') +
    `<label class="sw pick" title="Otro color" aria-checked="${!list.includes(cur)}"><input type="color" data-${kind}="pick" value="${esc(cur)}" aria-label="Otro color"></label>`;
}
const ROOM_OF = { dorm: 'del dormitorio', salon: 'del salón', cocina: 'de la cocina', bano: 'del baño' };
const surfNow = () => room.surf[decorRoomId()];
function renderDecor() {
  const id = decorRoomId(), sf = surfNow();
  $('decor').querySelector('h2').textContent = 'Decora ' + { dorm: 'el dormitorio', salon: 'el salón', cocina: 'la cocina', bano: 'el baño' }[id];
  $('dWallL').textContent = 'Paredes ' + ROOM_OF[id]; $('dFloorL').textContent = 'Suelo ' + ROOM_OF[id];
  $('dAdd').innerHTML = CATALOG.map(t => `<button class="opt add" data-add="${t}">${TYPES[t].name}</button>`).join('');
  $('dWall').innerHTML = swatchRow(WALL_SW, sf.wall, 'wall');
  $('dFloor').innerHTML = swatchRow(FLOOR_SW, sf.floor, 'floor');
  $('dFloorT').innerHTML = FLOOR_T.map(([v, t]) => `<button class="opt" role="radio" data-ft="${v}" aria-checked="${sf.floorT === v}">${t}</button>`).join('');
  renderDecorSel();
}
function renderDecorSel() {
  const box = $('dSel');
  if (!sel) { box.innerHTML = `<p class="note">Toca un mueble para elegirlo. Arrástralo para moverlo y gira la bolita naranja para rotarlo.</p>`; return; }
  const T = TYPES[sel.t], col = sel.c || T.col;
  box.innerHTML = `<div class="selhd"><b>${T.name}</b><button class="tool" id="dDesel" title="Dejar de editar"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>
    <div class="field"><label for="dRot">Giro · <span id="dRotV">${deg(sel.r)}°</span></label>
      <div class="row rot"><button class="opt" data-rot="-15" title="Girar 15° a la izquierda">↺ 15°</button><input class="sl" id="dRot" type="range" min="0" max="355" step="5" value="${deg(sel.r)}"><button class="opt" data-rot="15" title="Girar 15° a la derecha">15° ↻</button><button class="opt" data-rot="90">90°</button></div></div>
    <div class="field"><span>Color${T.tint ? ' de la ' + T.tint.toLowerCase() : ''}</span><div class="row" role="radiogroup" aria-label="Color">${swatchRow(ITEM_SW, col, 'ic')}</div></div>
    <div class="row"><button class="pill" id="dDup">Duplicar</button><button class="pill danger" id="dDel">Quitar</button></div>`;
}
function syncRotUI() { if (!sel) return; const r = $('dRot'); if (r) { r.value = deg(sel.r); $('dRotV').textContent = deg(sel.r) + '°'; } }
function placeNew(it) {
  const T = TYPES[it.t], R = ROOM_BY[decorRoomId()];
  if (T.floor) { it.x = R.cx; it.z = R.cz; clampItem(it); return; }
  const tryAt = (x, z) => { if (roomAt(x, z) !== R) return false; it.x = x; it.z = z; clampItem(it); if (Math.abs(it.x - x) > .01 || Math.abs(it.z - z) > .01) return false; let ok = true; footprintCells(it, 0, (i, j) => { if (blocked[i * GN + j]) ok = false; }); return ok; };
  for (let r = 0; r < 3.2; r += .2) for (let k = 0, n = Math.max(1, Math.round(r * 10)); k < n; k++) { const a = k / n * Math.PI * 2; if (tryAt(Math.round((R.cx + Math.cos(a) * r) / .05) * .05, Math.round((R.cz + Math.sin(a) * r) / .05) * .05)) return; }
  it.x = R.cx; it.z = R.cz; clampItem(it);
}
function addItem(t, from) {
  const it = from ? { t, x: from.x + .3, z: from.z + .3, r: from.r, c: from.c } : { t, x: 0, z: 0, r: 0 };
  if (from) { clampItem(it); let ok = true; footprintCells(it, 0, (i, j) => { if (blocked[i * GN + j]) ok = false; }); if (!ok) placeNew(it); } else placeNew(it);
  if (TYPES[t].floor) room.items.unshift(it); else room.items.push(it);
  makeItem(it); if (TYPES[t].floor) room.items.forEach(i => TYPES[i.t].floor && i.g && (i.g.position.y = room.items.filter(j => TYPES[j.t].floor).indexOf(i) * .002));
  syncLampShadows(); commit(); select(it);
  say(pickR(['¡Qué bonito!', '¡Me encanta!', '¿Eso es para mí?', 'Queda genial ahí']));
}
function removeSel() {
  if (!sel) return; const it = sel; select(null);
  room.items.splice(room.items.indexOf(it), 1); disposeItem(it); syncLampShadows(); commit();
}
function recolor(v) {
  if (!sel) return; sel.c = v; makeItem(sel); syncLampShadows(); buildSelGizmo(); saveRoom();
  $('dSel').querySelectorAll('[data-ic]').forEach(x => x.setAttribute('aria-checked', String(x.dataset.ic === v || (x.dataset.ic === 'pick' && !ITEM_SW.includes(v)))));
}
function rotateBy(d) { if (!sel) return; sel.r = ((sel.r + d * Math.PI / 180) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2); applyTransform(sel); commit(); syncRotUI(); }
$('decor').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.add) return addItem(b.dataset.add);
  if (b.dataset.rot) return rotateBy(+b.dataset.rot);
  if (b.dataset.ic && b.dataset.ic !== 'pick') return recolor(b.dataset.ic);
  if (b.dataset.wall) { surfNow().wall = b.dataset.wall; applySurfaces(); saveRoom(); return renderDecor(); }
  if (b.dataset.floor) { surfNow().floor = b.dataset.floor; applySurfaces(); saveRoom(); return renderDecor(); }
  if (b.dataset.ft) { const sf = surfNow(); sf.floorT = b.dataset.ft; if (b.dataset.ft === 'madera' && sf.floor === '#cfccc6') sf.floor = '#d8b98f'; applySurfaces(); saveRoom(); return renderDecor(); }
  if (b.id === 'dDesel') return select(null);
  if (b.id === 'dDup' && sel) return addItem(sel.t, sel);
  if (b.id === 'dDel') return removeSel();
});
$('decor').addEventListener('input', e => {
  const el = e.target;
  if (el.id === 'dRot' && sel) { sel.r = +el.value * Math.PI / 180; applyTransform(sel); $('dRotV').textContent = el.value + '°'; return; }
  if (el.type !== 'color') return;
  if (el.dataset.ic) recolor(el.value);
  if (el.dataset.wall) { surfNow().wall = el.value; applySurfaces(); saveRoom(); }
  if (el.dataset.floor) { surfNow().floor = el.value; applySurfaces(); saveRoom(); }
});
$('decor').addEventListener('change', e => { if (e.target.id === 'dRot') commit(); if (e.target.dataset.wall || e.target.dataset.floor) renderDecor(); });
let resetArm = 0;
$('dReset').onclick = () => {
  const b = $('dReset');
  if (Date.now() - resetArm > 3000) { resetArm = Date.now(); b.textContent = '¿Seguro? Toca otra vez'; setTimeout(() => { if (Date.now() - resetArm >= 2900) b.textContent = 'Restablecer'; }, 3000); return; }
  resetArm = 0; b.textContent = 'Restablecer'; select(null);
  room = ROOM_DEFAULT(); buildRoom(); replan(); saveRoom(); renderDecor(); say('La casa, como al principio');
};
$('dDone').onclick = () => openDecor(false);
$('dClose').onclick = () => openDecor(false);
$('aDecor').onclick = () => openDecor(!st.decor);
function openDecor(on) {
  if (on === st.decor) return;
  if (on) closePanels('decor');
  st.decor = on;
  document.body.classList.toggle('deco', on);
  $('decor').classList.toggle('open', on); $('decor').setAttribute('aria-hidden', String(!on));
  $('aDecor').setAttribute('aria-pressed', String(on));
  if (on) { st.prevCam = st.cam === 'decor' ? 'room' : st.cam; renderDecor(); setCam('decor'); $('hint').textContent = 'Arrastra un mueble para moverlo · arrastra el suelo para girar la vista'; $('hint').style.opacity = 1; }
  else { select(null); drag = null; controls.enabled = true; setCam(st.prevCam === 'follow' ? 'follow' : 'room'); $('hint').textContent = HINT_DEFAULT; saveRoom(); }
  cv.style.cursor = 'grab'; resize();
}
addEventListener('keydown', e => {
  if (!st.decor) return;
  if (e.target.closest?.('input,textarea')) return;
  if (e.key === 'Escape') { if (sel) select(null); else openDecor(false); return; }
  if (!sel) return;
  if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); removeSel(); return; }
  if (e.key === 'q' || e.key === 'Q') return rotateBy(-15);
  if (e.key === 'e' || e.key === 'E' || e.key === 'r' || e.key === 'R') return rotateBy(15);
  const mv = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
  if (mv && !e.target.closest?.('button')) { e.preventDefault(); const s = e.shiftKey ? .25 : .05; sel.x += mv[0] * s; sel.z += mv[1] * s; applyTransform(sel); commit(); }
});

// rooms saved before the wardrobe existed get one, against a wall where nothing else stands
function overlapsAny(it) {
  const occ = new Set(); for (const o of room.items) if (o !== it && !TYPES[o.t].floor) footprintCells(o, .04, (i, j) => occ.add(i * GN + j));
  let hit = false; footprintCells(it, 0, (i, j) => { if (occ.has(i * GN + j)) hit = true; }); return hit;
}
if (!room.wardV) {
  room.wardV = 1;
  if (!room.items.some(i => i.t === 'wardrobe')) {
    const it = { t: 'wardrobe', x: 0, z: 0, r: 0 };
    const tries = [[-2.68, -.45, Math.PI / 2], [-2.68, -.1, Math.PI / 2], [-2.68, .3, Math.PI / 2], [-2.68, -1.3, Math.PI / 2], [.4, -2.68, 0], [-.2, -2.68, 0], [-2.68, 2.2, Math.PI / 2]];
    let ok = false; for (const [x, z, r] of tries) { Object.assign(it, { x, z, r }); clampItem(it); if (!overlapsAny(it)) { ok = true; break; } }
    if (!ok) placeNew(it);
    room.items.push(it); makeItem(it); commit();
  } else saveRoom();
}

// houses saved when there was only the bedroom get the living room, kitchen and bathroom furnished
if (!room.houseV) {
  room.houseV = 1;
  for (const d of HOUSE_ITEMS()) {
    if (room.items.some(i => i.t === d.t && roomAt(i.x, i.z) === roomAt(d.x, d.z))) continue;
    const it = { ...d }; if (!TYPES[it.t].floor && overlapsAny(it)) continue;
    if (TYPES[it.t].floor) room.items.unshift(it); else room.items.push(it);
  }
  buildRoom(); saveRoom();
}
