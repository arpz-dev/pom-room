
/* ---------- schedule ---------- */
const SCHEDULE = [
  [0, 'bed', 'Durmiendo profundamente'],
  [7.5, 'records', 'Poniendo un disco para despertar'],
  [8, 'cook', 'Preparando el desayuno'],
  [8.6, 'feed', 'Desayunando en la cocina'],
  [9, 'plant', 'Regando la planta'],
  [9.25, 'desk', 'Trabajando en el portátil'],
  [13, 'cook', 'Cocinando la comida'],
  [13.6, 'feed', 'Comiendo en la cocina'],
  [14.1, 'sun', 'Tomando el sol junto a la ventana'],
  [14.75, 'desk', 'Trabajando en el portátil'],
  [17.5, 'tv', 'Viendo la tele en el salón'],
  [18.5, 'read', 'Leyendo en la butaca'],
  [20.25, 'cook', 'Haciendo la cena'],
  [20.9, 'feed', 'Cenando'],
  [21.4, 'sofa', 'Haciendo nada, con gusto'],
  [22.75, 'bed', 'Durmiendo profundamente']
];
const entryAt = h => { let e = SCHEDULE[0]; for (const s of SCHEDULE) if (h >= s[0]) e = s; return e; };
const fmt = h => { const m = Math.floor(((h % 24) + 24) % 24 * 60 + 1e-6); return String(m / 60 | 0).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };

/* ---------- saved pet (this browser only) ---------- */
const SAVE = 'pom.v2';
const RATE = { food: -7, fun: -6, clean: -3.5, energy: -5, sleepEnergy: 22 }; // per real hour
function freshPet() { return { born: Date.now(), t: Date.now(), s: { food: 75, fun: 70, energy: 80, clean: 85 }, love: 0, skills: {}, look: { ...LOOK_DEFAULT } }; }
let pet = freshPet();
try { const raw = localStorage.getItem(SAVE); if (raw) { const p = JSON.parse(raw); pet = { ...freshPet(), ...p, s: { ...freshPet().s, ...p.s }, look: { ...LOOK_DEFAULT, ...p.look } }; } } catch (e) {}
const clamp = v => Math.max(0, Math.min(100, v));
function decay(hours, asleep) {
  const s = pet.s;
  s.food = clamp(s.food + RATE.food * hours * (asleep ? .5 : 1));
  s.fun = clamp(s.fun + RATE.fun * hours * (asleep ? .3 : 1));
  s.clean = clamp(s.clean + RATE.clean * hours);
  s.energy = clamp(s.energy + (asleep ? RATE.sleepEnergy : RATE.energy) * hours);
}
{ const away = Math.min(48, (Date.now() - pet.t) / 3.6e6); if (away > .01) { const h = new Date().getHours(); decay(away, h < 7 || h >= 23); } }
let saveT = 0;
function save() { pet.t = Date.now(); try { localStorage.setItem(SAVE, JSON.stringify(pet)); } catch (e) {} }
const level = () => 1 + Math.floor(Math.sqrt(pet.love / 4));
buildPom(pet.look);
// what Pom actually wears: his chosen outfit, or one picked for the weather and the hour
function autoOutfit() {
  const L = pet.look; if (!L.autoDress) return L.outfit;
  const e = entryAt(hourNow()); if (st.forcedSleep || (e[1] === 'bed' && st.awakeFor !== e[0])) return 'pijama';
  const t = tempAt(hourNow());
  if (t < 9) return L.outfit === 'sudadera' ? 'sudadera' : 'jersey';
  if (t > 24) return L.outfit === 'vestido' ? 'vestido' : 'camiseta';
  return L.outfit;
}
const curLook = () => ({ ...pet.look, outfit: autoOutfit() });

/* ---------- ui state ---------- */
const hot = self.claude?.hot;
const st = { focus: 'auto', skills: false, manual: null, speed: 1, decor: false, ward: false, envp: false, cam: 'room', prevCam: 'room', lampUser: null, music: false, logOpen: false, custom: false, forcedSleep: false, awakeFor: null };
hot?.snapshot(() => ({ focus: st.focus, manual: st.manual, speed: st.speed, cam: st.cam === 'custom' ? st.prevCam : st.cam, lampUser: st.lampUser, logOpen: st.logOpen, forcedSleep: st.forcedSleep }));
const hourNow = () => st.manual != null ? st.manual : liveHour();

/* ---------- skills: they grow with practice ---------- */
const SKILLS = [
  { id: 'cocina', name: 'Cocina', act: 'cook', verb: 'Cocinar', perk: l => `Sus platos dan +${20 + 4 * l} de comida`,
    icon: '<path d="M5 11h14v2a6 6 0 0 1-6 6h-2a6 6 0 0 1-6-6z"/><path d="M3 11h18M9 7c0-1.5 1.5-1.5 1.5-3M13.5 7c0-1.5 1.5-1.5 1.5-3"/>' },
  { id: 'lectura', name: 'Lectura', act: 'read', verb: 'Leer', perk: l => `Leer da +${8 + 2 * l} de alegría`,
    icon: '<path d="M12 6.5C10 5 7 4.5 4 5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5z"/><path d="M12 6.5v13"/>' },
  { id: 'juegos', name: 'Videojuegos', act: 'games', verb: 'Jugar a la consola', perk: l => `Cada partida da +${14 + 3 * l} de alegría`,
    icon: '<rect x="3" y="7.5" width="18" height="10" rx="5"/><path d="M8 10.5v4M6 12.5h4"/><circle cx="15.5" cy="11.5" r=".9"/><circle cx="17.5" cy="13.8" r=".9"/>' },
  { id: 'estudio', name: 'Estudio', act: 'study', verb: 'Estudiar', perk: l => `Estudiar le da ${(1 + l * .5).toFixed(1).replace('.0', '')} de cariño y sube de nivel antes`,
    icon: '<path d="M3 9l9-4.5L21 9l-9 4.5z"/><path d="M7 11v4.5c3 2 7 2 10 0V11M21 9v5"/>' },
  { id: 'deporte', name: 'Deporte', act: 'play', verb: 'Jugar a la pelota', perk: l => `Jugar gasta solo ${Math.max(3, 9 - Math.floor(l / 2))} de energía`,
    icon: '<circle cx="12" cy="12" r="8.5"/><path d="M3.8 9.5c5 1.5 11.4 1.5 16.4 0M3.8 14.5c5-1.5 11.4-1.5 16.4 0"/>' }
];
const SK_BY = Object.fromEntries(SKILLS.map(k => [k.id, k])), SK_MAX = 10, skNeed = l => 8 + l * 4;
function skLevel(id) { let xp = pet.skills?.[id] || 0, l = 1; while (l < SK_MAX && xp >= skNeed(l)) { xp -= skNeed(l); l++; } return { l, xp, need: l < SK_MAX ? skNeed(l) : 0 }; }
const skL = id => skLevel(id).l;
function gainSkill(id, n) {
  pet.skills ??= {}; const before = skL(id);
  pet.skills[id] = (pet.skills[id] || 0) + n;
  const after = skL(id);
  if (after > before) setTimeout(() => { say(`¡Nivel ${after} en ${SK_BY[id].name}!`); ctrl.hop = 1; joyT = 2.4; burst(stars, pom.position.clone().add(V(0, .8, 0)), 8, .6, .9); pet.love += 3; }, ov ? 0 : 1600);
  if (st.skills) renderSkills();
}
const DISHES = ['una tostada', 'un huevo frito', 'una sopa calentita', 'tortitas', 'una tortilla de patatas', 'pasta con tomate', 'una pizza casera', 'una paella', 'un pastel de chocolate', 'un menú de gran chef'];

/* ---------- care actions ---------- */
const ACTIONS = {
  feed: { spot: 'feed', dur: 4.5, label: 'Comiendo', go: 'Voy a la cocina a comer', done() { pet.s.food = clamp(pet.s.food + 38 + skL('cocina')); pet.s.clean = clamp(pet.s.clean - 4); pet.love += 2; return '¡Ñam! Qué rico'; } },
  play: { spot: 'play', dur: 6.5, label: 'Jugando con la pelota', go: '¡Sí! ¡Al salón a jugar!', skill: 'deporte', done() { pet.s.fun = clamp(pet.s.fun + 32 + 2 * skL('deporte')); pet.s.energy = clamp(pet.s.energy - Math.max(3, 9 - Math.floor(skL('deporte') / 2))); pet.s.clean = clamp(pet.s.clean - 7); pet.s.food = clamp(pet.s.food - 4); pet.love += 3; return '¡Otra vez, otra vez!'; } },
  bath: { spot: 'bath', dur: 6, label: 'Dándose un baño', go: 'Vale… ¡al baño!', done() { pet.s.clean = 100; pet.s.fun = clamp(pet.s.fun + 4); pet.love += 2; return 'Huelo a limpio'; } },
  cook: { spot: 'cook', dur: 7, label: 'Cocinando', go: '¡A la cocina!', skill: 'cocina', done() { const l = skL('cocina'); pet.s.food = clamp(pet.s.food + 20 + 4 * l); pet.s.fun = clamp(pet.s.fun + 4); pet.s.energy = clamp(pet.s.energy - 3); pet.love += 2; return `¡He hecho ${DISHES[l - 1]}!`; } },
  read: { spot: 'read', dur: 7, label: 'Leyendo un libro', go: 'Voy a por un libro', skill: 'lectura', done() { pet.s.fun = clamp(pet.s.fun + 8 + 2 * skL('lectura')); pet.s.energy = clamp(pet.s.energy - 2); pet.love += 2; return pickR(['¡Qué final!', 'Me he aprendido una palabra nueva', 'Un capítulo más y lo dejo']); } },
  games: { spot: 'tv', pose: 'game', dur: 7, label: 'Jugando a la consola', go: '¡Una partida rápida!', skill: 'juegos', done() { pet.s.fun = clamp(pet.s.fun + 14 + 3 * skL('juegos')); pet.s.energy = clamp(pet.s.energy - 5); pet.love += 2; return pickR(['¡He batido mi récord!', '¡Nivel superado!', 'Casi me gana el jefe final']); } },
  study: { spot: 'desk', pose: 'work', dur: 7, label: 'Estudiando', go: 'A estudiar un rato', skill: 'estudio', done() { pet.s.energy = clamp(pet.s.energy - 4); pet.s.fun = clamp(pet.s.fun - 2); pet.love += 1 + skL('estudio') * .5; return pickR(['¡Ya me lo sé!', 'Cada día sé más cosas', 'Mi cabeza echa humo']); } }
};
// what he practises on his own when the day's routine takes him there (game hours per point)
const PASSIVE = { desk: 'estudio', read: 'lectura', cook: 'cocina' };
let passiveAcc = 0;
let ov = null, joyT = 0, nagT = 18;
function startAction(k) {
  if (st.custom || st.ward) return;
  const s = pet.s;
  if (k === 'feed' && s.food > 92) return say('Estoy lleno, gracias');
  if (k === 'play' && s.energy < 12) return say('Estoy muy cansado para jugar…');
  if (k === 'bath' && s.clean > 96) return say('¡Si ya estoy limpio!');
  if (['cook', 'read', 'games', 'study'].includes(k) && s.energy < 10) return say('Estoy agotado… mejor una siesta');
  st.focus = 'auto';
  if (st.forcedSleep) setSleep(false);
  ov = { k, ...ACTIONS[k], t0: 0 };
  say(isAsleepNow() ? 'Mmm… ¿qué pasa? Ah, vale' : ACTIONS[k].go);
  syncCare();
}
function finishAction() { const a = ov, msg = a.done(); ov = null; joyT = 2.2; ctrl.hop = 1; say(msg); if (a.skill) gainSkill(a.skill, pet.s.fun > 60 ? 8 : 6); save(); syncCare(); }
function setSleep(on) {
  st.forcedSleep = on; st.awakeFor = null;
  if (on) { ov = null; st.lampUser = false; say('Buenas noches'); }
  else { st.lampUser = null; if (entryAt(hourNow())[1] === 'bed') st.awakeFor = entryAt(hourNow())[0]; say('¡Ya estoy despierto!'); }
  syncCare();
}
function goalSpot() {
  if (st.ward) return 'wardrobe';
  if (st.custom) return 'studio';
  if (ov) return ov.spot;
  if (st.forcedSleep) return 'bed';
  const e = entryAt(hourNow());
  if (e[1] === 'bed' && st.awakeFor === e[0]) return 'awake';
  return e[1];
}
const isAsleepNow = () => ctrl.spot === 'bed' && ctrl.blend >= 1;
function petPom(amount) {
  pet.s.fun = clamp(pet.s.fun + amount); pet.love += amount * .12; joyT = 1.6;
  const head = pom.position.clone(); head.y += isAsleepNow() ? .4 : .75; burst(hearts, head, 1, .3, .6);
}

/* ---------- character controller ---------- */
const ctrl = { spot: null, goal: null, route: [], walking: false, blend: 1, from: null, fromQ: new THREE.Quaternion(), hop: 0 };
function placeAt(key) { const s = SPOTS[key]; pom.position.copy(s.pos); pom.rotation.set(0, s.rot, 0); ctrl.spot = key; ctrl.goal = key; ctrl.route = []; ctrl.walking = false; ctrl.blend = 1; }
function goTo(key) {
  if (ctrl.goal === key) return;
  const tgt = SPOTS[key], here = !ctrl.walking && ctrl.spot && SPOTS[ctrl.spot];
  let route;
  if (here && Math.hypot(here.pos.x - tgt.pos.x, here.pos.z - tgt.pos.z) < .05) route = [tgt.app.clone()];
  else { const start = here ? here.app.clone() : pom.position.clone().setY(0); route = [start, ...findPath(start, tgt.app)]; }
  ctrl.route = route;
  if (!ctrl.walking) { pom.position.copy(ctrl.route[0]); pom.rotation.set(0, pom.rotation.y, 0); }
  ctrl.goal = key; ctrl.walking = true; ctrl.spot = null;
}
// furniture moved: re-seat Pom if his seat moved, re-plan if walking
function replan(movedItem) {
  if (ctrl.walking) { ctrl.goal = null; return; }
  const s = ctrl.spot && SPOTS[ctrl.spot];
  if (!s) return;
  if (movedItem && s.item === movedItem) { pom.position.copy(s.pos); pom.rotation.set(0, s.rot, 0); return; }
  if (Math.hypot(pom.position.x - s.pos.x, pom.position.z - s.pos.z) > .02) { pom.position.y = 0; ctrl.spot = null; ctrl.walking = true; ctrl.route = [pom.position.clone()]; ctrl.goal = null; }
}
const tmpV = new THREE.Vector3(), up = V(0, 1, 0);
let lastManual = null;
function updatePom(dt, t) {
  const goal = goalSpot();
  if (!ctrl.spot && !ctrl.walking) placeAt(goal);
  else if (goal !== ctrl.goal) {
    if (st.manual != null && lastManual != null && Math.abs(st.manual - lastManual) > 1.5 && !ov && !st.custom) placeAt(goal); else goTo(goal);
  }
  lastManual = st.manual;
  let pose = 'stand';
  if (ctrl.walking) {
    pose = 'walk';
    const tgt = ctrl.route[0];
    tmpV.subVectors(tgt, pom.position); tmpV.y = 0;
    const d = tmpV.length(), sp = (ov || st.custom ? 1.7 : 1.15) * dt;
    if (d < sp || d < 1e-4) {
      pom.position.x = tgt.x; pom.position.z = tgt.z; ctrl.route.shift();
      if (!ctrl.route.length) { ctrl.walking = false; ctrl.spot = ctrl.goal; ctrl.blend = 0; ctrl.from = pom.position.clone(); ctrl.fromQ.copy(pom.quaternion); }
    } else {
      tmpV.normalize(); pom.position.addScaledVector(tmpV, sp);
      const want = Math.atan2(tmpV.x, tmpV.z); let dr = want - pom.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr));
      pom.rotation.y += dr * Math.min(1, dt * 10);
    }
  }
  if (ctrl.spot) {
    const s = SPOTS[ctrl.spot]; pose = ov?.pose && ov.spot === ctrl.spot ? ov.pose : !ov && ctrl.spot === 'tv' ? 'watch' : s.pose;
    if (ctrl.blend < 1) {
      ctrl.blend = Math.min(1, ctrl.blend + dt * 2.2); const k = ctrl.blend * ctrl.blend * (3 - 2 * ctrl.blend);
      pom.position.lerpVectors(ctrl.from, s.pos, k); pom.position.y += Math.sin(k * Math.PI) * .25;
      pom.quaternion.slerpQuaternions(ctrl.fromQ, new THREE.Quaternion().setFromAxisAngle(up, s.rot), k);
    }
  }
  // practising on his own during the routine
  if (!ov && ctrl.spot && ctrl.blend >= 1 && PASSIVE[ctrl.spot] && ctrl.spot === goalSpot()) { passiveAcc += dt * (st.manual != null ? st.speed : 1) / 3600; if (passiveAcc > .5) { passiveAcc = 0; gainSkill(PASSIVE[ctrl.spot], 1); } }
  // action timing
  if (ov && ctrl.spot === ov.spot && ctrl.blend >= 1) { if (!ov.t0) ov.t0 = t; if (t - ov.t0 > ov.dur) finishAction(); }
  const active = ov && ov.t0 ? (t - ov.t0) / ov.dur : -1;
  const eating = ov?.k === 'feed' || (!ov && ctrl.spot === 'feed' && goalSpot() === 'feed');
  bowl.visible = eating; if (eating) bowl.position.copy(SPOTS.feed.prop);
  if (ov?.k === 'bath') tub.position.copy(SPOTS.bath.pos).setY(0); kib.scale.setScalar(active >= 0 && ov?.k === 'feed' ? Math.max(.05, 1 - active) : 1);
  tub.visible = ov?.k === 'bath' && !SPOTS.bath.item;
  { const u = SPOTS.bath.item?.g?.userData; if (u?.water) { const on = ov?.k === 'bath'; u.water.visible = u.foam.visible = on; u.duck.position.set(on ? .3 + Math.sin(t * .8) * .2 : .55, on ? .43 + Math.sin(t * 2) * .01 : .6, on ? .15 : .3); } }
  ball.visible = ov?.k === 'play' && active >= 0;
  animatePose(pose, t, dt, active);
  return pose;
}

/* ---------- mood & face ---------- */
function moodNow(pose) {
  const s = pet.s;
  if (pose === 'sleep' && ctrl.blend >= 1) return ['Durmiendo', 'sleep', false];
  if (joyT > 0) return ['¡Feliz!', 'joy', false];
  if (s.food < 25) return ['Tiene hambre', 'sad', true];
  if (s.energy < 20) return ['Muy cansado', 'tired', true];
  if (s.clean < 25) return ['Necesita un baño', 'sad', true];
  if (s.fun < 25) return ['Se aburre', 'sad', true];
  const avg = (s.food + s.fun + s.energy + s.clean) / 4;
  if (avg > 70) return ['Contento', 'happy', false];
  return ['Tranquilo', 'ok', false];
}
const NAG = { food: 'Me suenan las tripas…', energy: 'Tengo muchísimo sueño', clean: 'Creo que necesito un baño', fun: '¿Jugamos a algo?' };
let blinkT = 2, yawnT = 0;
function setFace(expr, t, dt, pose) {
  const m = P.mouth, L = (a, b) => a + (b - a) * Math.min(1, dt * 12);
  let eyes = P.eyeBase, happy = false, closed = false, mouth = 'smile';
  if (expr === 'sleep' || pose === 'sun') { closed = true; mouth = 'o'; }
  if (expr === 'joy') { happy = true; mouth = 'open'; }
  if (expr === 'sad') { mouth = 'frown'; eyes *= .8; }
  if (expr === 'tired') { eyes *= .5; mouth = 'o'; yawnT -= dt; if (yawnT < 0) { if (yawnT < -1.4) yawnT = 4 + Math.random() * 4; mouth = 'open'; eyes *= .3; } }
  if (pose === 'eat') { mouth = Math.sin(t * 14) > 0 ? 'open' : 'o'; eyes = Math.min(eyes, .7); }
  if (pose === 'bath') { happy = expr !== 'sad'; mouth = 'smile'; }
  if (pose === 'play') { happy = Math.sin(t * 5) > .3; mouth = 'open'; }
  blinkT -= dt; let bl = 1; if (blinkT < 0) { bl = Math.abs(blinkT + .07) / .07; if (blinkT < -.14) blinkT = 2 + Math.random() * 3; }
  const ey = closed || happy ? .01 : Math.min(eyes, bl < 1 ? Math.max(.08, bl) : 1);
  P.eyes.forEach(e => { e.scale.y = L(e.scale.y, ey); e.visible = e.scale.y > .05; });
  P.happy.forEach(h => h.visible = happy && !closed); P.closed.forEach(h => h.visible = closed);
  for (const k in m) m[k].visible = k === mouth;
}

function animatePose(pose, t, dt, active) {
  const settled = ctrl.blend >= 1;
  let by = 0, bx = 0, bz = 0, sq = 1, aLx = 0, aRx = 0, aLz = .15, aRz = -.15;
  const fL = P.footL, fR = P.footR, c = P.look.chub;
  fL.position.set(-.12 * c, .04, .06); fR.position.set(.12 * c, .04, .06);
  P.book.visible = false; P.pad.visible = false;
  if (pose === 'walk') { const w = t * 9; by = Math.abs(Math.sin(w)) * .05; bz = Math.sin(w) * .08; aLx = Math.sin(w) * .6; aRx = -aLx; fL.position.z = .06 + Math.sin(w) * .07; fR.position.z = .06 - Math.sin(w) * .07; }
  if (pose === 'sit' || pose === 'read' || pose === 'work' || pose === 'watch' || pose === 'game') { sq = .96; fL.position.z = fR.position.z = .2; by = Math.sin(t * 1.6) * .006; }
  if (pose === 'work') { aLx = -1.1 + Math.sin(t * 18) * .12; aRx = -1.1 + Math.sin(t * 18 + 1.7) * .12; aLz = aRz = 0; bx = .12; }
  if (pose === 'read') { aLx = aRx = -1.0; aLz = .5; aRz = -.5; P.book.visible = true; bx = .08; }
  if (pose === 'sleep') { bx = -Math.PI / 2 * .92; sq = 1 + Math.sin(t * 1.3) * .025; aLz = .5; aRz = -.5; }
  if (pose === 'sun') { sq = .9 + Math.sin(t * 1.1) * .015; aLz = .9; aRz = -.9; bz = Math.sin(t * .7) * .06; }
  if (pose === 'listen') { const b = t * 4.2; bz = Math.sin(b) * .1; by = Math.abs(Math.sin(b)) * .02; aLz = .4 + Math.sin(b) * .3; aRz = -.4 + Math.sin(b) * .3; }
  if (pose === 'water') { aRx = -1.2 + Math.sin(t * 2) * .15; aRz = -.2; bz = .08; }
  if (pose === 'game') { const j = active >= 0 ? 1 : .3; aLx = -1.05 + Math.sin(t * 21) * .1 * j; aRx = -1.05 + Math.sin(t * 17 + 1) * .1 * j; aLz = .3; aRz = -.3; P.pad.visible = true; bz = Math.sin(t * 2.3) * .07 * j; bx = .06; }
  if (pose === 'watch') { bx = -.06; aLz = .45; aRz = -.45; by = Math.sin(t * 1.4) * .005; }
  if (pose === 'cook') { aRx = -1.25 + Math.sin(t * 5) * .18; aRz = -.25 + Math.cos(t * 5) * .2; aLx = -.8; bz = Math.sin(t * 2.5) * .05; by = Math.abs(Math.sin(t * 2.5)) * .01; }
  if (pose === 'stand' || pose === 'pose') { by = Math.sin(t * 2) * .006; }
  if (pose === 'pose') { aRz = -2.3 + Math.sin(t * 6) * .35; bz = Math.sin(t * 1.5) * .04; }
  if (pose === 'eat') { bx = .28 + Math.max(0, Math.sin(t * 7)) * .12; aLx = aRx = -.5; }
  if (pose === 'play' && active >= 0) { const p = (t * 1.6) % 1; by = Math.sin(p * Math.PI) * .12; aLz = 2.4; aRz = -2.4; sq = p < .08 ? .88 : 1.02;
    ball.position.set(pom.position.x, pom.position.y + .8 + Math.sin(((t * 1.6 + .5) % 1) * Math.PI) * .7, pom.position.z + .05); ball.rotation.x += dt * 6; }
  if (pose === 'bath') { bz = Math.sin(t * 3) * .07; aLz = 1.2 + Math.sin(t * 9) * .3; aRz = -1.2 - Math.sin(t * 9) * .3; if (active >= 0 && Math.random() < dt * 9) burst(bubbles, pom.position.clone().add(V(0, .35, 0)), 1, .7, .45); }
  if (ctrl.hop > 0) { ctrl.hop = Math.max(0, ctrl.hop - dt * 1.8); const h = Math.sin(ctrl.hop * Math.PI); by += h * .26; sq *= 1 + h * .08; }
  if (joyT > 0) { bz += Math.sin(t * 12) * .05 * Math.min(1, joyT); }
  const body = P.body;
  body.position.set(0, by + (pose === 'sleep' ? .02 : 0), pose === 'sleep' ? .3 : 0);
  body.rotation.set(bx, 0, bz); body.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
  fL.visible = fR.visible = pose !== 'sleep';
  const L = (a, b) => a + (b - a) * Math.min(1, dt * 10);
  P.armL.rotation.x = L(P.armL.rotation.x, aLx); P.armR.rotation.x = L(P.armR.rotation.x, aRx);
  P.armL.rotation.z = L(P.armL.rotation.z, aLz); P.armR.rotation.z = L(P.armR.rotation.z, aRz);
  if (P['ear-1']) { const w = Math.sin(t * 2.2) * .06 + (joyT > 0 ? Math.sin(t * 16) * .15 : 0); P['ear-1'].rotation.z = .22 + w; P.ear1.rotation.z = -.22 - w; }
  if (P.sprout) P.sprout.rotation.z = Math.sin(t * 2.4) * .15;
  const [, expr] = moodNow(pose);
  setFace(expr, t, dt, pose);
  // zzz
  const sleeping = (pose === 'sleep' || pose === 'sun') && settled && ctrl.hop <= 0;
  zs.forEach((z, i) => { const p = ((t * .35 + i / 3) % 1); z.visible = sleeping; z.position.set(pom.position.x + .2 + p * .25, pom.position.y + (pose === 'sleep' ? .45 : .7) + p * .6, pom.position.z + (pose === 'sleep' ? -.2 : 0)); z.material.opacity = Math.sin(p * Math.PI); z.scale.setScalar(.1 + p * .12); });
  // flies when dirty
  const dirty = pet.s.clean < 25 && pose !== 'bath';
  flies.forEach((f, i) => { f.visible = dirty; const a = t * (2 + i) + i * 2; f.position.set(pom.position.x + Math.cos(a) * .35, pom.position.y + .55 + Math.sin(a * 1.7) * .15, pom.position.z + Math.sin(a) * .35); });
}
