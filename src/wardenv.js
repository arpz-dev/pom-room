
/* ---------- one side panel at a time ---------- */
function closePanels(except) {
  if (except !== 'custom' && st.custom) openCustom(false);
  if (except !== 'decor' && st.decor) openDecor(false);
  if (except !== 'ward' && st.ward) openWard(false);
  if (except !== 'env' && st.envp) openEnv(false);
  if (except !== 'skills' && st.skills) openSkills(false);
}

/* ---------- wardrobe ---------- */
const WFIELDS = [['outfit', 'Ropa', 'opt'], ['outfitColor', 'Color', 'swatch'], ['outfitPat', 'Estampado', 'opt'], ['autoDress', 'Vestirse solo según el tiempo y la hora', 'bool']];
function renderWard() {
  const L = pet.look;
  $('wBody').innerHTML = WFIELDS.map(([k, label, type]) => {
    let inner = '';
    if (type === 'opt') inner = OPTS[k].map(([v, t]) => `<button class="opt" role="radio" data-wk="${k}" data-v="${v}" aria-checked="${L[k] === v}">${t}</button>`).join('');
    if (type === 'bool') inner = [[true, 'Sí'], [false, 'No']].map(([v, t]) => `<button class="opt" role="radio" data-wk="${k}" data-v="${v}" aria-checked="${L[k] === v}">${t}</button>`).join('');
    if (type === 'swatch') inner = SW[k].map(v => `<button class="sw" role="radio" title="${v}" data-wk="${k}" data-v="${v}" aria-checked="${L[k] === v}" style="background:${v}"></button>`).join('') + `<label class="sw pick" title="Otro color" aria-checked="${!SW[k].includes(L[k])}"><input type="color" data-wk="${k}" value="${esc(L[k])}" aria-label="Otro color"></label>`;
    return `<div class="field"><span>${label}</span><div class="row" role="radiogroup" aria-label="${label}">${inner}</div></div>`;
  }).join('') + `<p class="note">${L.autoDress ? 'Se pondrá el pijama para dormir, un jersey si hace frío y una camiseta si hace calor. El resto del tiempo lleva lo que elijas.' : 'Siempre lleva lo que elijas aquí.'}</p>`;
}
const WEAR_SAY = { ninguna: 'Al natural', camiseta: '¡Qué fresquito!', jersey: 'Calentito, calentito', sudadera: '¡Con capucha y todo!', pijama: 'Listo para dormir', chubasquero: '¡Que llueva, que llueva!', vestido: '¿A que estoy guapo?', peto: '¡Listo para trabajar!' };
$('wBody').addEventListener('click', e => {
  const b = e.target.closest('button[data-wk]'); if (!b) return;
  const k = b.dataset.wk; let v = b.dataset.v; if (v === 'true') v = true; else if (v === 'false') v = false;
  setLook(k, v); ctrl.hop = 1;
  if (k === 'outfit') say(WEAR_SAY[v] || '¡Me encanta!');
  if (k === 'autoDress') say(v ? 'Vale, me visto según el tiempo' : 'Vale, me pongo lo que tú digas');
  renderWard();
});
$('wBody').addEventListener('input', e => { const k = e.target.dataset.wk; if (k && e.target.type === 'color') setLook(k, e.target.value); });
$('wBody').addEventListener('change', e => { if (e.target.dataset.wk) renderWard(); });
$('wDone').onclick = () => openWard(false);
$('wClose').onclick = () => openWard(false);
$('aWear').onclick = () => openWard(!st.ward);
function openWard(on) {
  if (on === st.ward) return;
  if (on) closePanels('ward');
  st.ward = on;
  document.body.classList.toggle('ward', on);
  $('ward').classList.toggle('open', on); $('ward').setAttribute('aria-hidden', String(!on));
  $('aWear').setAttribute('aria-pressed', String(on));
  if (on) { ov = null; if (st.forcedSleep) setSleep(false); st.prevCam = st.cam === 'custom' ? 'room' : st.cam; renderWard(); setCam('custom'); say(itemsOf('wardrobe').length ? 'Voy al armario' : '¿Dónde está mi armario?'); }
  else { setCam(st.prevCam || 'room'); save(); }
  syncCare(); resize();
}

/* ---------- place, weather and background ---------- */
function cityMatches(q) {
  const n = norm(q); if (!n) return [];
  return CITIES.filter(c => norm(c.name + ' ' + c.country).includes(n)).slice(0, 8);
}
function renderEnv() {
  const c = cityNow(), d = dayWeather(), s = sunTimes();
  $('cityNow').innerHTML = c ? `<b>${esc(c.name)}</b>, ${esc(c.country)}` : '<b>Sin lugar</b> · se usa la hora de tu dispositivo';
  const hl = c ? fmt(liveHour()) : '';
  $('cityInfo').textContent = c ? (s.polar === 'night' ? `Allí son las ${hl}. Hoy no sale el sol.` : s.polar === 'day' ? `Allí son las ${hl}. Hoy el sol no se pone.` : `Allí son las ${hl}. Amanece a las ${fmt(s.rise)} y anochece a las ${fmt(s.set)}.`) : 'Elige tu ciudad o país para usar su hora, sus horas de sol y su clima.';
  $('wxRow').innerHTML = [['auto', 'Automático'], ...WX_ORDER.map(k => [k, WXK[k].name])].map(([k, t]) => `<button class="opt" role="radio" data-wx="${k}" aria-checked="${env.wx === k}">${t}</button>`).join('');
  $('wxInfo').textContent = env.wx === 'auto'
    ? `Hoy${c ? ' en ' + c.name : ''}: ${WXK[d.kind].name.toLowerCase()}, entre ${Math.round(d.tMin)}° y ${Math.round(d.tMax)}°. Es el tiempo típico de esta época allí: la página no puede conectarse a internet para ver el parte real, así que puedes elegirlo tú.`
    : 'Has elegido el tiempo a mano. Pulsa «Automático» para volver al tiempo típico del lugar.';
  $('bgRow').innerHTML = BGS.map(([k, t, f]) => `<button class="bgsw" role="radio" data-bg="${k}" aria-checked="${env.bg === k}" title="${t}" style="${f ? 'background:' + f : ''}"><span>${t}</span></button>`).join('') +
    `<label class="bgsw pick" title="Otro color" aria-checked="${env.bg === 'custom'}" style="${env.bg === 'custom' ? 'background:' + env.bgc : ''}"><input type="color" id="bgPick" value="${esc(env.bgc)}" aria-label="Otro color de fondo"><span>Otro</span></label>`;
}
function renderCityHits() {
  const hits = cityMatches($('cityIn').value);
  $('cityHits').innerHTML = hits.map(c => `<button class="opt" data-city="${esc(c.id)}">${esc(c.name)} <small>${esc(c.country)}</small></button>`).join('') || ($('cityIn').value.trim() ? '<p class="note">No la tengo en la lista. Prueba con la capital de tu país o una ciudad cercana.</p>' : '');
}
function setCity(id) {
  env.city = id; saveEnv(); sunCache.k = ''; dayCache.k = ''; lastHud = '';
  $('cityIn').value = ''; renderCityHits(); renderEnv();
  const c = cityNow(); if (c) say(`¡Hola desde ${c.name}!`);
}
$('cityIn').addEventListener('input', renderCityHits);
$('cityIn').addEventListener('keydown', e => { if (e.key === 'Enter') { const h = cityMatches(e.target.value)[0]; if (h) setCity(h.id); } });
$('env').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.city) return setCity(b.dataset.city);
  if (b.id === 'cityClear') return setCity(null);
  if (b.dataset.wx) { env.wx = b.dataset.wx; saveEnv(); lastHud = ''; return renderEnv(); }
  if (b.dataset.bg) { env.bg = b.dataset.bg; saveEnv(); applyBg(env.bg === 'cielo' ? mat.sky.color : null); return renderEnv(); }
});
$('env').addEventListener('input', e => { if (e.target.id === 'bgPick') { env.bg = 'custom'; env.bgc = e.target.value; saveEnv(); applyBg(); } });
$('env').addEventListener('change', e => { if (e.target.id === 'bgPick') renderEnv(); });
$('eDone').onclick = () => openEnv(false);
$('eClose').onclick = () => openEnv(false);
$('tEnv').onclick = () => openEnv(!st.envp);
$('wxChip').onclick = () => openEnv(true);
let envT = 0;
function openEnv(on) {
  if (on === st.envp) return;
  if (on) closePanels('env');
  st.envp = on;
  document.body.classList.toggle('envp', on);
  $('env').classList.toggle('open', on); $('env').setAttribute('aria-hidden', String(!on));
  $('tEnv').setAttribute('aria-pressed', String(on));
  if (on) { renderEnv(); renderCityHits(); }
  resize();
}
addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (st.ward) openWard(false); if (st.envp) openEnv(false); });
// keep the "it's HH:MM there" line fresh while the panel is open
setInterval(() => { if (st.envp && document.activeElement?.id !== 'bgPick') { const c = cityNow(); if (c) $('cityInfo').textContent = $('cityInfo').textContent.replace(/\d\d:\d\d/, fmt(liveHour())); } }, 15000);
// say today's weather once, a moment after arriving
setTimeout(() => { if (!isAsleepNow() && !st.custom) { const c = cityNow(), k = wxKind(); say(`${WXK[k].name}${c ? ' en ' + c.name : ''} · ${Math.round(tempAt(hourNow()))}°`); } }, 3500);
