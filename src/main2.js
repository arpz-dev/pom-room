
/* ---------- speech bubble ---------- */
const bubble = $('bubble'); let bubbleT = 0;
function say(text) { bubble.textContent = text; bubble.classList.add('on'); bubbleT = 2.8; }
const HELLO = ['¡Hola!', '¿Qué tal?', '¡Eh, cosquillas!', 'Hoy hace frío fuera', '¡Feliz Navidad!', '¿Me das un mimo?'];
const POSE_SAY = { cook: '¡Huele de maravilla!', watch: 'Este programa me encanta', game: '¡No me distraigas, que pierdo!', eat: 'Ñam, ñam', sleep: 'Zzz… cinco minutos más', sun: 'Qué calentito…', work: 'Un momento, que acabo esto', read: 'Este capítulo está buenísimo', listen: 'Esta canción me encanta', water: 'Crece, crece' };
const PET_SAY = ['Mmm… qué gusto', '¡Más, más!', 'Te quiero mucho', 'Prrrr…', 'Qué manos más suaves'];

/* ---------- picking & petting ---------- */
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
function pickAt(e) {
  const r = renderer.domElement.getBoundingClientRect();
  ptr.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
  ray.setFromCamera(ptr, camera);
  const hit = ray.intersectObjects(pickables, true)[0];
  if (!hit) return null;
  let o = hit.object; while (o && !o.userData.pick) o = o.parent; return o?.userData.pick || null;
}
let down = null, petting = null, laptopOff = false, plantWiggle = 0;
const cv = renderer.domElement;
cv.addEventListener('pointerdown', e => {
  if (st.decor) return;
  down = [e.clientX, e.clientY];
  if (pickAt(e) === 'pom') { petting = { x: e.clientX, y: e.clientY, moved: 0, acc: 0, said: false }; controls.enabled = false; cv.setPointerCapture?.(e.pointerId); }
}, { capture: true });
cv.addEventListener('pointermove', e => {
  if (st.decor) return;
  if (petting) {
    const d = Math.hypot(e.clientX - petting.x, e.clientY - petting.y); petting.x = e.clientX; petting.y = e.clientY; petting.moved += d;
    if (pickAt(e) === 'pom') { petting.acc += d; while (petting.acc > 40) { petting.acc -= 40; petPom(1.4); } if (!petting.said && petting.moved > 90) { petting.said = true; say(PET_SAY[Math.random() * PET_SAY.length | 0]); hideHint(); } }
    return;
  }
  if (!e.buttons) cv.style.cursor = pickAt(e) ? 'pointer' : 'grab';
});
cv.addEventListener('pointerup', e => {
  if (st.decor) return;
  const tap = down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 6; down = null;
  if (petting) { controls.enabled = true; const p = petting; petting = null; if (p.moved > 6) return; }
  if (!tap) return;
  const k = pickAt(e); if (!k) return;
  hideHint();
  if (k === 'pom') { ctrl.hop = 1; petPom(2); const p = ctrl.spot && SPOTS[ctrl.spot].pose; say(Math.random() < .5 && POSE_SAY[p] ? POSE_SAY[p] : HELLO[Math.random() * HELLO.length | 0]); }
  if (k === 'lamp') toggleLamp();
  if (k === 'records') toggleMusic();
  if (k === 'laptop') laptopOff = !laptopOff;
  if (k === 'plant') plantWiggle = 1;
  if (k === 'clock') say('Son las ' + fmt(hourNow()));
  if (k === 'wardrobe') openWard(true);
  if (k === 'tree') { say('¡Qué luces más bonitas!'); ctrl.hop = 1; }
  if (k === 'tv') startAction('games');
  if (k === 'stove') startAction('cook');
  if (k === 'bathtub') startAction('bath');
  if (k === 'fridge') say(pickR(['¡Cuánta comida rica!', '¿Algo de picar?', 'Hay helado…']));
});
cv.addEventListener('pointercancel', () => { petting = null; controls.enabled = true; });
function toggleLamp() { const cur = st.lampUser ?? lampAuto; st.lampUser = !cur; }
function hideHint() { $('hint').style.opacity = 0; }

/* ---------- camera: one room at a time, or the whole house ---------- */
let camTrans = true, pomRoom = 'dorm', lastFocus = null;
const focusId = () => st.focus === 'auto' ? pomRoom : st.focus;
const decorRoomId = () => { const f = focusId(); return f !== 'casa' ? f : sel ? roomAt(sel.x, sel.z).id : pomRoom; };
const VIEW_OFF = V(12.6, 9.1, 12.6), DECOR_OFF = V(10.2, 14.2, 9.95), viewCache = {};
function viewFor(id, decor) {
  const key = id + decor; if (viewCache[key]) return viewCache[key];
  let tg, k;
  if (id === 'casa') { tg = V(2.5, decor ? 0 : .3, 2.6); k = 1.75; }
  else { const r = ROOM_BY[id]; tg = V(r.cx, decor ? 0 : .9, r.cz + (decor ? .25 : 0)); k = .9 + .1 * Math.max(r.x1 - r.x0, r.z1 - r.z0) / 6; }
  return viewCache[key] = { target: tg, pos: tg.clone().add((decor ? DECOR_OFF : VIEW_OFF).clone().multiplyScalar(k)) };
}
function setCam(mode) {
  st.cam = mode; camTrans = true;
  $('tRoom').setAttribute('aria-pressed', String(mode === 'room' || mode === 'decor'));
  $('tFollow').setAttribute('aria-pressed', String(mode === 'follow'));
}
function setFocus(id) {
  st.focus = id; camTrans = true;
  if (st.cam !== 'room' && st.cam !== 'decor') { if (st.custom) openCustom(false); if (st.ward) openWard(false); setCam('room'); }
  if (st.decor) { select(null); renderDecor(); }
  syncRooms();
}
controls.addEventListener('start', () => { hideHint(); camTrans = false; });
const camPt = new THREE.Vector3(), camD = new THREE.Vector3();
function updateCam() {
  if (st.cam === 'room' || st.cam === 'decor') {
    const f = focusId(); wallFocus = f;
    if (f + st.cam !== lastFocus) { lastFocus = f + st.cam; camTrans = true; syncRooms(); }
    const H0 = viewFor(f, st.cam === 'decor');
    if (camTrans) { controls.target.lerp(H0.target, .07); camera.position.lerp(H0.pos, .06); if (camera.position.distanceTo(H0.pos) < .05) camTrans = false; }
    return;
  }
  wallFocus = pomRoom;
  camPt.copy(pom.position); camPt.y += st.cam === 'custom' ? .5 : .45;
  if (camTrans) {
    const off = st.cam === 'custom' ? (st.ward ? V(.55, 1.35, 2.5) : V(.7, .7, 3.5)).applyAxisAngle(up, SPOTS[goalSpot()]?.rot || 0) : V(2.6, 2.0, 3.0);
    controls.target.lerp(camPt, .08); camera.position.lerp(camPt.clone().add(off), .07);
    if (camera.position.distanceTo(camPt.clone().add(off)) < .03) camTrans = false;
  } else { camD.subVectors(camPt, controls.target).multiplyScalar(.08); controls.target.add(camD); camera.position.add(camD); }
}

/* ---------- care buttons ---------- */
$('aFeed').onclick = () => startAction('feed');
$('aPlay').onclick = () => startAction('play');
$('aBath').onclick = () => startAction('bath');
let mimoT = 0;
$('aPet').onclick = () => {
  if (mimoT > 0) return; mimoT = 1.2; ctrl.hop = 1;
  for (let i = 0; i < 4; i++) petPom(2.5);
  say(isAsleepNow() ? 'Mmm… (sigue durmiendo, feliz)' : PET_SAY[Math.random() * PET_SAY.length | 0]);
};
$('aSleep').onclick = () => setSleep(!(st.forcedSleep || (goalSpot() === 'bed')));
$('aCustom').onclick = () => openCustom(!st.custom);
function syncCare() {
  const asleep = st.forcedSleep || goalSpot() === 'bed';
  $('aSleep').setAttribute('aria-pressed', String(asleep));
  $('aSleep').querySelector('span').textContent = asleep ? 'Despertar' : 'Dormir';
  ['aFeed', 'aPlay', 'aBath'].forEach(id => $(id).setAttribute('aria-pressed', String(ov?.k === { aFeed: 'feed', aPlay: 'play', aBath: 'bath' }[id])));
  $('aCustom').setAttribute('aria-pressed', String(st.custom));
}
$('tRoom').onclick = () => { if (st.custom) openCustom(false); if (st.ward) openWard(false); st.focus = 'auto'; setCam(st.decor ? 'decor' : 'room'); syncRooms(); };
$('tFollow').onclick = () => { if (st.custom) openCustom(false); if (st.ward) openWard(false); if (st.decor) openDecor(false); setCam('follow'); };
$('tLamp').onclick = toggleLamp;
$('tMusic').onclick = toggleMusic;
function openTime(o = !$('time').classList.contains('open')) { $('time').classList.toggle('open', o); $('tTime').setAttribute('aria-pressed', String(o)); if (o) $('range').value = hourNow(); }
$('tTime').onclick = () => openTime();
$('clockWrap').onclick = () => openTime(true);
let rangeHeld = false;
$('range').addEventListener('pointerdown', () => rangeHeld = true);
addEventListener('pointerup', () => rangeHeld = false);
$('range').oninput = e => { st.manual = +e.target.value; };
$('liveBtn').onclick = () => { st.manual = null; st.speed = 1; syncSpeed(); };
const SPEEDS = [1, 60, 600];
$('speedBtn').onclick = () => {
  st.speed = SPEEDS[(SPEEDS.indexOf(st.speed) + 1) % SPEEDS.length];
  if (st.manual == null && st.speed !== 1) st.manual = hourNow();
  syncSpeed();
};
function syncSpeed() {
  const b = $('speedBtn'); b.textContent = st.speed === 1 ? '1×' : st.speed + '×';
  b.title = st.speed === 1 ? 'Velocidad normal: toca para acelerar el tiempo' : st.speed === 60 ? '1 minuto real = 1 hora' : '6 segundos reales = 1 hora';
  b.classList.toggle('main', st.speed !== 1);
}
function toggleLog(force) { st.logOpen = force ?? !st.logOpen; $('log').classList.toggle('open', st.logOpen); $('now').setAttribute('aria-expanded', String(st.logOpen)); $('now').querySelector('i').textContent = st.logOpen ? 'cerrar' : 'ver día'; }
$('now').onclick = () => toggleLog();

/* ---------- customizer ---------- */
const FIELDS = [
  ['fur', 'Color del pelo', 'swatch'], ['pattern', 'Patrón', 'opt'], ['alt', 'Color de barriga, puntas o manchas', 'swatch'],
  ['ears', 'Orejas', 'opt'], ['eyes', 'Ojos', 'opt'], ['eyeColor', 'Color de ojos (en «Grandes»)', 'swatch'],
  ['acc', 'Accesorio', 'opt'], ['accColor', 'Color del accesorio', 'swatch'],
  ['furLen', 'Largo del pelo', 'range', .02, .075, .001], ['chub', 'Forma: de esbelto a redondito', 'range', .86, 1.2, .01],
  ['blush', 'Mejillas', 'bool'], ['tail', 'Colita', 'bool']
];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function renderCustom() {
  const L = pet.look;
  $('nameIn').value = L.name;
  const html = FIELDS.map(([k, label, type, a, b, step]) => {
    let inner = '';
    if (type === 'opt') inner = OPTS[k].map(([v, t]) => `<button class="opt" role="radio" data-k="${k}" data-v="${v}" aria-checked="${L[k] === v}">${t}</button>`).join('');
    if (type === 'bool') inner = [[true, 'Sí'], [false, 'No']].map(([v, t]) => `<button class="opt" role="radio" data-k="${k}" data-v="${v}" aria-checked="${L[k] === v}">${t}</button>`).join('');
    if (type === 'swatch') inner = SW[k].map(v => `<button class="sw" role="radio" title="${v}" data-k="${k}" data-v="${v}" aria-checked="${L[k] === v}" style="background:${v}"></button>`).join('') + `<label class="sw pick" title="Otro color" aria-checked="${!SW[k].includes(L[k])}"><input type="color" data-k="${k}" value="${esc(L[k])}" aria-label="Otro color"></label>`;
    if (type === 'range') return `<div class="field"><label for="r-${k}">${label}</label><input class="sl" id="r-${k}" type="range" min="${a}" max="${b}" step="${step}" value="${L[k]}" data-k="${k}"></div>`;
    return `<div class="field"><span>${label}</span><div class="row" role="radiogroup" aria-label="${label}">${inner}</div></div>`;
  }).join('');
  const body = $('cBody'); body.querySelectorAll('.field:not(:first-child)').forEach(n => n.remove());
  body.insertAdjacentHTML('beforeend', html);
}
let rebuildReq = false;
function setLook(k, v) {
  pet.look[k] = v;
  if (k === 'furLen') FU.uLen.value = v;
  if (!rebuildReq) { rebuildReq = true; requestAnimationFrame(() => { rebuildReq = false; buildPom(curLook()); save(); }); }
}
$('cBody').addEventListener('click', e => {
  const b = e.target.closest('button[data-k]'); if (!b) return;
  const k = b.dataset.k; let v = b.dataset.v; if (v === 'true') v = true; else if (v === 'false') v = false;
  setLook(k, v);
  b.parentElement.querySelectorAll('[aria-checked]').forEach(x => x.setAttribute('aria-checked', String(x === b)));
  if (k === 'acc' && v !== 'ninguno') say('¿Me queda bien?');
});
$('cBody').addEventListener('input', e => {
  const k = e.target.dataset.k; if (!k) return;
  if (e.target.type === 'color') { setLook(k, e.target.value); e.target.closest('.row').querySelectorAll('[aria-checked]').forEach(x => x.setAttribute('aria-checked', String(x.classList.contains('pick')))); }
  if (e.target.type === 'range') setLook(k, +e.target.value);
});
$('nameIn').addEventListener('input', e => { pet.look.name = e.target.value.trim().slice(0, 14) || 'Pom'; syncName(); save(); });
function syncName() { const n = pet.look.name; $('petName').textContent = n; $('cName').textContent = n; document.title = 'El cuarto de ' + n; }
const pickR = a => a[Math.random() * a.length | 0];
$('cRandom').onclick = () => {
  const L = pet.look;
  for (const k of ['pattern', 'ears', 'eyes', 'acc']) L[k] = pickR(OPTS[k])[0];
  for (const k of ['fur', 'alt', 'eyeColor', 'accColor']) L[k] = pickR(SW[k]);
  L.furLen = .025 + Math.random() * .045; L.chub = .9 + Math.random() * .26; L.blush = Math.random() < .75; L.tail = Math.random() < .6;
  FU.uLen.value = L.furLen; buildPom(curLook()); save(); renderCustom(); ctrl.hop = 1; say('¡Tachán!');
};
$('cDone').onclick = () => openCustom(false);
$('cClose').onclick = () => openCustom(false);
function openCustom(on) {
  if (on === st.custom) return;
  st.custom = on;
  document.body.classList.toggle('cust', on);
  $('custom').classList.toggle('open', on); $('custom').setAttribute('aria-hidden', String(!on));
  if (on) closePanels('custom');
  if (on) { ov = null; st.prevCam = st.cam === 'custom' ? 'room' : st.cam; renderCustom(); setCam('custom'); say('¡Me pongo guapo!'); }
  else { setCam(st.prevCam || 'room'); save(); }
  syncCare(); resize();
}
addEventListener('keydown', e => { if (e.key === 'Escape' && st.custom) openCustom(false); });

/* ---------- HUD ---------- */
const DAYS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
const ICON_SUN = '<circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.7"/><g stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></g>';
const ICON_MOON = '<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>';
let lastHud = '', statT = 0;
const STAT_EL = { food: 'sFood', fun: 'sFun', energy: 'sEnergy', clean: 'sClean' };
const STAT_NAME = { food: 'Comida', fun: 'Alegría', energy: 'Energía', clean: 'Limpieza' };
function updateStats(pose) {
  for (const k in STAT_EL) { const el = $(STAT_EL[k]), v = Math.round(pet.s[k]); el.querySelector('b').style.width = v + '%'; el.classList.toggle('low', v < 25); el.title = `${STAT_NAME[k]}: ${v}%`; }
  const [label, , bad] = moodNow(pose); const m = $('mood'); m.textContent = label; m.classList.toggle('bad', bad);
  const days = Math.floor((Date.now() - pet.born) / 864e5);
  $('petLvl').textContent = `nivel ${level()} · ${days ? days + (days === 1 ? ' día' : ' días') : 'recién llegado'}`;
}
function updateHud(h, isDay) {
  const d = placeNow();
  const key = fmt(h) + pomRoom + (st.manual == null) + st.speed + isDay + st.logOpen + (ov?.k || '') + st.custom + st.decor + st.ward + wxKind() + env.city + st.forcedSleep;
  if (key === lastHud) return; lastHud = key;
  $('date').innerHTML = `${d.d}.${d.m}<small>${DAYS[d.wd]}</small>`;
  $('clock').textContent = fmt(h);
  const ph = h < 6 ? 'Madrugada' : h < 12 ? 'Mañana' : h < 18 ? 'Tarde' : 'Noche';
  const cty = cityNow(), wk = wxKind();
  $('phaseTxt').textContent = ph + (cty ? ' · ' + cty.name : '');
  $('wxTemp').textContent = Math.round(tempAt(h)) + '°';
  $('wxChip').title = `${WXK[wk].name}${cty ? ' en ' + cty.name : ''} · toca para cambiar el tiempo, el lugar o el fondo`;
  $('clockWrap').classList.toggle('manual', st.manual != null);
  $('clockTag').textContent = st.manual == null ? 'en vivo' : st.speed === 1 ? 'hora cambiada' : 'tiempo ×' + st.speed;
  $('wxIcon').innerHTML = wk === 'despejado' ? (isDay ? ICON_SUN : ICON_MOON) : ICON_WX[wk];
  const cur = entryAt(h);
  const doing = st.ward ? 'Eligiendo ropa en el armario' : st.custom ? 'Posando para ti' : st.decor && !ov ? (cur[1] === 'bed' ? cur[2] : 'Mirando cómo decoras') : ov ? ov.label : st.forcedSleep ? 'Echándose una siesta' : goalSpot() === 'awake' ? 'Despierto a deshoras' : cur[2];
  $('now').querySelector('b').textContent = ov || st.custom || st.forcedSleep ? fmt(h) : fmt(cur[0]);
  $('now').querySelector('span').textContent = doing;
  $('rangeVal').textContent = fmt(h);
  $('liveBtn').classList.toggle('live', st.manual == null);
  $('liveBtn').textContent = st.manual == null ? 'Hora real' : 'Volver a la hora real';
  if (!rangeHeld) $('range').value = h;
  const done = SCHEDULE.filter(s => s[0] <= h);
  $('log').innerHTML = done.map(s => `<li class="${s === cur ? 'cur' : ''}"><b>${fmt(s[0])}</b>${s[2]}</li>`).reverse().join('');
  syncCare();
}

/* ---------- loop ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.fov = w / h < .8 ? 34 : 24;
  if ((st.custom || st.ward) && innerWidth <= 980) camera.setViewOffset(w, h, 0, h * .3, w, h);
  else if (st.decor && innerWidth <= 980) camera.setViewOffset(w, h, 0, h * .22, w, h);
  else camera.clearViewOffset();
  camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(stage); resize();
function boot(d) {
  Object.assign(st, d || {}); st.music = false; st.custom = false; st.decor = false; st.ward = false; st.envp = false;
  if (!SPEEDS.includes(st.speed)) st.speed = 1;
  setCam(st.cam === 'custom' || st.cam === 'decor' ? 'room' : st.cam);
  if (!['auto', 'casa', ...ROOMS.map(r => r.id)].includes(st.focus)) st.focus = 'auto';
  pomRoom = roomAt(pom.position.x, pom.position.z).id;
  if (st.cam === 'room') { const v = viewFor(focusId(), false); camera.position.copy(v.pos); controls.target.copy(v.target); camTrans = false; }
  if (st.manual != null) { $('time').classList.add('open'); $('tTime').setAttribute('aria-pressed', 'true'); }
  toggleLog(!!st.logOpen); syncName(); syncCare(); syncSpeed(); applyBg(); syncRooms();
}
boot(hot?.data);
hot?.ready?.(d => boot(d));
addEventListener('pagehide', save);
let dressT = 1;
const DRESS_SAY = { pijama: 'Me pongo el pijama', jersey: 'Brr… me pongo el jersey', sudadera: 'Hace fresco, sudadera puesta', camiseta: 'Qué calor, camiseta y listo' };
const clock = new THREE.Clock(); const headV = new THREE.Vector3(), noteV = new THREE.Vector3();
function frame() {
  const dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime * (reduce ? .4 : 1);
  if (st.manual != null && !rangeHeld) st.manual = (st.manual + dt * st.speed / 3600) % 24;
  const h = hourNow();
  const { isDay } = updateLight(h, dt);
  FU.uTime.value = t;
  const pose = updatePom(dt, t);
  pomRoom = roomAt(pom.position.x, pom.position.z).id;
  updateWalls(dt); houseTick(dt, t, pose);
  const asleep = pose === 'sleep' && ctrl.blend >= 1;
  decay(dt / 3600, asleep);
  if (st.forcedSleep && pet.s.energy >= 99.5) { setSleep(false); say('¡Qué bien he dormido!'); }
  joyT = Math.max(0, joyT - dt); mimoT = Math.max(0, mimoT - dt);
  nagT -= dt;
  if (nagT <= 0) { nagT = 28; if (!asleep && !ov && !st.custom) { const low = Object.entries(pet.s).sort((a, b) => a[1] - b[1])[0]; if (low[1] < 25) { say(NAG[low[0]]); ctrl.hop = .6; } } }
  saveT += dt; if (saveT > 5) { saveT = 0; save(); }
  dressT -= dt; if (dressT <= 0) { dressT = 2; const o = autoOutfit(); if (o !== P.look.outfit) { buildPom(curLook()); if (pet.look.autoDress && !asleep) { ctrl.hop = 1; say(DRESS_SAY[o] || '¡Me cambio de ropa!'); } } }
  statT -= dt; if (statT <= 0) { statT = .25; updateStats(pose); }
  tickParticles(hearts, dt, .7); tickParticles(bubbles, dt, .5); tickParticles(stars, dt, .9);
  // room props
  hHand.rotation.z = -((h % 12) / 12) * Math.PI * 2; mHand.rotation.z = -((h * 60) % 60) / 60 * Math.PI * 2;
  const working = pose === 'work' && !laptopOff;
  mat.screen.color.set(laptopOff ? 0x141414 : working ? 0xbcd6f5 : 0x3a4656);
  plantWiggle = Math.max(0, plantWiggle - dt * .8);
  let rpW = null;
  for (const it of room.items) {
    const u = it.g?.userData; if (!u) continue;
    if (u.light2) u.light2.intensity = working ? .6 : 0;
    if (u.disc) { if (st.music) u.disc.rotation.y -= dt * 3.5; u.arm.rotation.y += ((st.music ? .85 : .45) - u.arm.rotation.y) * .1; if (!rpW) rpW = u.rp.getWorldPosition(noteV); }
    if (u.leaves) u.leaves.rotation.z = Math.sin(t * 1.3) * .015 + Math.sin(t * 12) * .12 * plantWiggle;
    if (u.doors) { u.open += ((st.ward || (ctrl.spot === 'wardrobe' && ctrl.blend >= 1) ? 1 : 0) - u.open) * Math.min(1, dt * 4); u.doors[0].rotation.y = -u.open * 1.9; u.doors[1].rotation.y = u.open * 1.9; }
    if (u.tw) u.tw.forEach((m, i) => m.emissiveIntensity = .35 + .9 * (.5 + .5 * Math.sin(t * 2.2 + i * 1.7)));
  }
  if (!rpW) rpW = noteV.copy(pom.position).add(V(0, .4, 0));
  notes.forEach((n, i) => { const p = (t * .4 + i / 4) % 1; n.position.set(rpW.x + Math.sin(p * 6 + i) * .15, rpW.y + .17 + p * 1.1, rpW.z); n.material.opacity = Math.sin(p * Math.PI); });
  const pa = flakesG.attributes.position; for (let i = 0; i < flakesN; i++) { let y = pa.array[i * 3 + 1] - dt * (.12 + (i % 5) * .03); if (y < WY0 + .15) y = WY1; pa.array[i * 3 + 1] = y; } pa.needsUpdate = true;
  updateCam(); controls.update();
  if (bubbleT > 0) {
    bubbleT -= dt; if (bubbleT <= 0) bubble.classList.remove('on');
    headV.copy(pom.position); headV.y += pose === 'sleep' ? .5 : .98; headV.project(camera);
    bubble.style.left = (headV.x * .5 + .5) * stage.clientWidth + 'px'; bubble.style.top = (-headV.y * .5 + .5) * stage.clientHeight + 'px';
  }
  updateHud(h, isDay);
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
