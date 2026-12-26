
/* ---------- place, local time, sun and weather ---------- */
// [city, country, lat, lon, time zone, mean °C, seasonal swing °C, wettest month (0 none), rain chance, rain swing, fog]
const CITIES = [
  ['Madrid', 'España', 40.42, -3.7, 'Europe/Madrid', 15, 10, 11, .2, .1], ['Barcelona', 'España', 41.39, 2.17, 'Europe/Madrid', 16.5, 7.5, 10, .17, .07],
  ['Valencia', 'España', 39.47, -.38, 'Europe/Madrid', 18, 7, 10, .13, .07], ['Sevilla', 'España', 37.39, -5.98, 'Europe/Madrid', 19.5, 8.5, 12, .17, .13],
  ['Málaga', 'España', 36.72, -4.42, 'Europe/Madrid', 18.5, 6.5, 12, .14, .11], ['Bilbao', 'España', 43.26, -2.93, 'Europe/Madrid', 14.5, 6, 11, .38, .1, .08],
  ['Zaragoza', 'España', 41.65, -.88, 'Europe/Madrid', 15.5, 9.5, 5, .15, .05, .08], ['A Coruña', 'España', 43.36, -8.41, 'Europe/Madrid', 14.5, 4.5, 12, .4, .15, .08],
  ['Palma', 'España', 39.57, 2.65, 'Europe/Madrid', 17.5, 7.5, 10, .15, .07], ['Las Palmas', 'España', 28.12, -15.43, 'Atlantic/Canary', 21.5, 3, 12, .07, .06],
  ['Ciudad de México', 'México', 19.43, -99.13, 'America/Mexico_City', 17, 2.5, 7, .3, .28], ['Guadalajara', 'México', 20.67, -103.35, 'America/Mexico_City', 21, 3.5, 7, .25, .25],
  ['Monterrey', 'México', 25.69, -100.32, 'America/Monterrey', 22.5, 7.5, 9, .15, .1], ['Cancún', 'México', 21.16, -86.85, 'America/Cancun', 27, 2.5, 9, .25, .15],
  ['Buenos Aires', 'Argentina', -34.6, -58.38, 'America/Argentina/Buenos_Aires', 18, 6, 3, .22, .05], ['Córdoba', 'Argentina', -31.42, -64.18, 'America/Argentina/Cordoba', 18, 6.5, 1, .2, .12],
  ['Mendoza', 'Argentina', -32.89, -68.83, 'America/Argentina/Mendoza', 16.5, 8.5, 1, .1, .07], ['Ushuaia', 'Argentina', -54.8, -68.3, 'America/Argentina/Ushuaia', 5.5, 4.5, 0, .4, .05],
  ['Santiago', 'Chile', -33.45, -70.67, 'America/Santiago', 14.5, 6.5, 6, .1, .1], ['Punta Arenas', 'Chile', -53.16, -70.91, 'America/Punta_Arenas', 6.5, 4.5, 0, .45, .05],
  ['Bogotá', 'Colombia', 4.71, -74.07, 'America/Bogota', 14, .5, 10, .45, .15, .1], ['Medellín', 'Colombia', 6.24, -75.58, 'America/Bogota', 22.5, .5, 10, .5, .15],
  ['Cali', 'Colombia', 3.45, -76.53, 'America/Bogota', 24, .5, 10, .4, .1], ['Cartagena', 'Colombia', 10.39, -75.48, 'America/Bogota', 28, 1, 10, .25, .2],
  ['Lima', 'Perú', -12.05, -77.04, 'America/Lima', 19.5, 3.5, 0, .03, .01, .35], ['Cusco', 'Perú', -13.53, -71.97, 'America/Lima', 12, 1.5, 1, .35, .33],
  ['Caracas', 'Venezuela', 10.48, -66.9, 'America/Caracas', 22, 1, 8, .35, .25], ['Quito', 'Ecuador', -.18, -78.47, 'America/Guayaquil', 14, .3, 4, .45, .2, .1],
  ['Guayaquil', 'Ecuador', -2.17, -79.92, 'America/Guayaquil', 26, 1.5, 2, .25, .25], ['La Paz', 'Bolivia', -16.5, -68.15, 'America/La_Paz', 8, 2, 1, .35, .33],
  ['Santa Cruz', 'Bolivia', -17.78, -63.18, 'America/La_Paz', 24.5, 3.5, 1, .3, .18], ['Montevideo', 'Uruguay', -34.9, -56.16, 'America/Montevideo', 16.5, 5.5, 0, .25, .03, .08],
  ['Asunción', 'Paraguay', -25.26, -57.58, 'America/Asuncion', 23.5, 5, 12, .25, .1], ['La Habana', 'Cuba', 23.11, -82.37, 'America/Havana', 25.5, 2.5, 9, .3, .17],
  ['Santo Domingo', 'República Dominicana', 18.49, -69.93, 'America/Santo_Domingo', 26.5, 1.5, 9, .35, .15], ['San Juan', 'Puerto Rico', 18.47, -66.11, 'America/Puerto_Rico', 27, 1.5, 9, .45, .1],
  ['Ciudad de Guatemala', 'Guatemala', 14.63, -90.51, 'America/Guatemala', 19, 1.5, 6, .35, .33], ['San José', 'Costa Rica', 9.93, -84.08, 'America/Costa_Rica', 21, 1, 9, .4, .35],
  ['Ciudad de Panamá', 'Panamá', 8.98, -79.52, 'America/Panama', 27.5, .5, 10, .45, .3], ['San Salvador', 'El Salvador', 13.69, -89.22, 'America/El_Salvador', 23.5, 1.5, 6, .35, .33],
  ['Tegucigalpa', 'Honduras', 14.07, -87.19, 'America/Tegucigalpa', 22.5, 2, 9, .3, .25], ['Managua', 'Nicaragua', 12.11, -86.24, 'America/Managua', 27.5, 1.5, 9, .35, .33],
  ['Malabo', 'Guinea Ecuatorial', 3.75, 8.78, 'Africa/Malabo', 25.5, 1, 9, .5, .25],
  ['Nueva York', 'Estados Unidos', 40.71, -74.01, 'America/New_York', 13, 11.5, 0, .32, .02], ['Miami', 'Estados Unidos', 25.76, -80.19, 'America/New_York', 25.5, 3.5, 8, .35, .2],
  ['Los Ángeles', 'Estados Unidos', 34.05, -118.24, 'America/Los_Angeles', 18.5, 4.5, 1, .1, .09, .12], ['Chicago', 'Estados Unidos', 41.88, -87.63, 'America/Chicago', 10.5, 13.5, 6, .32, .05],
  ['Houston', 'Estados Unidos', 29.76, -95.37, 'America/Chicago', 21, 8, 6, .28, .04], ['Toronto', 'Canadá', 43.65, -79.38, 'America/Toronto', 9, 12.5, 0, .33, .02],
  ['Londres', 'Reino Unido', 51.51, -.13, 'Europe/London', 11.5, 6.5, 11, .45, .07, .12], ['París', 'Francia', 48.86, 2.35, 'Europe/Paris', 12.5, 8, 5, .4, .05, .08],
  ['Berlín', 'Alemania', 52.52, 13.4, 'Europe/Berlin', 10, 9.5, 6, .4, .04], ['Roma', 'Italia', 41.9, 12.5, 'Europe/Rome', 16, 8, 11, .22, .1],
  ['Lisboa', 'Portugal', 38.72, -9.14, 'Europe/Lisbon', 17.5, 6, 12, .22, .15], ['Ámsterdam', 'Países Bajos', 52.37, 4.9, 'Europe/Amsterdam', 10.5, 7, 10, .45, .05, .12],
  ['Zúrich', 'Suiza', 47.37, 8.54, 'Europe/Zurich', 9.5, 9, 6, .4, .07, .1], ['Oslo', 'Noruega', 59.91, 10.75, 'Europe/Oslo', 6.5, 10.5, 8, .38, .05],
  ['Estocolmo', 'Suecia', 59.33, 18.07, 'Europe/Stockholm', 7.5, 10, 7, .35, .05], ['Moscú', 'Rusia', 55.76, 37.62, 'Europe/Moscow', 6, 13.5, 7, .38, .05],
  ['Tokio', 'Japón', 35.68, 139.69, 'Asia/Tokyo', 16, 10.5, 9, .3, .12], ['Pekín', 'China', 39.9, 116.4, 'Asia/Shanghai', 13, 15.5, 7, .15, .15, .1],
  ['Bombay', 'India', 19.08, 72.88, 'Asia/Kolkata', 27.5, 2.5, 7, .3, .35], ['Manila', 'Filipinas', 14.6, 120.98, 'Asia/Manila', 28, 1.5, 8, .35, .3],
  ['Dubái', 'Emiratos Árabes', 25.2, 55.27, 'Asia/Dubai', 28, 7, 2, .02, .02], ['El Cairo', 'Egipto', 30.04, 31.24, 'Africa/Cairo', 22.5, 7, 1, .02, .02],
  ['Ciudad del Cabo', 'Sudáfrica', -33.92, 18.42, 'Africa/Johannesburg', 17, 4, 7, .25, .2], ['Sídney', 'Australia', -33.87, 151.21, 'Australia/Sydney', 18.5, 5, 3, .35, .07],
  ['São Paulo', 'Brasil', -23.55, -46.63, 'America/Sao_Paulo', 20, 3.5, 1, .35, .2], ['Río de Janeiro', 'Brasil', -22.91, -43.17, 'America/Sao_Paulo', 24, 3, 1, .3, .12]
].map(([name, country, lat, lon, tz, tm, ta, wet, pb, pa, fog = .04]) => ({ id: name + '|' + country, name, country, lat, lon, tz, tm, ta, wet, pb, pa, fog }));
const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const WXK = {
  despejado: { name: 'Despejado', sun: 1, hemi: 1, grey: 0 },
  nublado: { name: 'Nublado', sun: .32, hemi: .85, grey: .55 },
  lluvia: { name: 'Lluvia', sun: .2, hemi: .75, grey: .7 },
  tormenta: { name: 'Tormenta', sun: .12, hemi: .65, grey: .82 },
  nieve: { name: 'Nieve', sun: .35, hemi: .92, grey: .5 },
  niebla: { name: 'Niebla', sun: .25, hemi: .85, grey: .78 }
};
const WX_ORDER = ['despejado', 'nublado', 'lluvia', 'tormenta', 'nieve', 'niebla'];
const BGS = [
  ['auto', 'Automático', null], ['cielo', 'Como el cielo', null],
  ['crema', 'Crema', '#efe7da'], ['menta', 'Menta', '#d6e8de'], ['rosa', 'Rosa', '#f2dcda'], ['lavanda', 'Lavanda', '#dfdbf1'], ['celeste', 'Celeste', '#d3e3f0'],
  ['atardecer', 'Atardecer', 'linear-gradient(180deg,#fbe3c4,#f6c3ae 55%,#eaa9a6)'], ['aurora', 'Aurora', 'linear-gradient(180deg,#0e2230,#1e4d5c 55%,#3d8f7b)'],
  ['noche', 'Noche', 'radial-gradient(ellipse at 50% 30%,#22305a,#0d1226 70%)'], ['bosque', 'Bosque', '#1e3a2d'], ['carbon', 'Carbón', '#19191a']
];

/* saved in this browser */
const ENV_SAVE = 'pom.env.v1';
const devTz = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) { return ''; } })();
let env = { city: (CITIES.find(c => c.tz === devTz) || {}).id || null, wx: 'auto', bg: 'auto', bgc: '#d3e3f0' };
try { const raw = localStorage.getItem(ENV_SAVE); if (raw) env = { ...env, ...JSON.parse(raw) }; } catch (e) {}
function saveEnv() { try { localStorage.setItem(ENV_SAVE, JSON.stringify(env)); } catch (e) {} }
const cityNow = () => CITIES.find(c => c.id === env.city) || null;

/* time in that place */
const fmtCache = {};
function tzParts(tz, d = new Date()) {
  if (!tz) return null;
  try {
    const f = fmtCache[tz] ||= new Intl.DateTimeFormat('en-GB', { timeZone: tz, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric', hourCycle: 'h23', weekday: 'short' });
    const o = {}; for (const p of f.formatToParts(d)) o[p.type] = p.value;
    return { y: +o.year, m: +o.month, d: +o.day, h: +o.hour % 24, mi: +o.minute, s: +o.second, wd: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(o.weekday) };
  } catch (e) { return null; }
}
function placeNow() {
  const c = cityNow(), p = c && tzParts(c.tz);
  if (p) return p;
  const d = new Date(); return { y: d.getFullYear(), m: d.getMonth() + 1, d: d.getDate(), h: d.getHours(), mi: d.getMinutes(), s: d.getSeconds(), wd: d.getDay() };
}
const liveHour = () => { const p = placeNow(); return p.h + p.mi / 60 + p.s / 3600; };
const doyOf = p => (Date.UTC(p.y, p.m - 1, p.d) - Date.UTC(p.y, 0, 0)) / 864e5;
function tzOffsetH(p) { return Math.round((Date.UTC(p.y, p.m - 1, p.d, p.h, p.mi, p.s) - Date.now()) / 9e5) / 4; }

/* sunrise & sunset for that latitude and date */
let sunCache = { k: '', v: { rise: 7.4, set: 17.6 } };
function sunTimes() {
  const c = cityNow(), p = placeNow(), k = (c?.id || '-') + p.y + p.m + p.d;
  if (sunCache.k === k) return sunCache.v;
  let v = { rise: 7.4, set: 17.6 };
  if (c) {
    const n = doyOf(p), decl = 23.44 * Math.PI / 180 * Math.sin(2 * Math.PI * (284 + n) / 365), lat = c.lat * Math.PI / 180;
    const B = 2 * Math.PI * (n - 81) / 364, eot = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);
    const noon = 12 + (tzOffsetH(p) * 15 - c.lon) / 15 - eot / 60;
    const cw = (Math.sin(-0.833 * Math.PI / 180) - Math.sin(lat) * Math.sin(decl)) / (Math.cos(lat) * Math.cos(decl));
    if (cw >= 1) v = { rise: noon, set: noon, polar: 'night' };
    else if (cw <= -1) v = { rise: 0, set: 24, polar: 'day' };
    else { const half = Math.acos(cw) * 180 / Math.PI / 15; v = { rise: noon - half, set: noon + half }; }
  }
  sunCache = { k, v }; return v;
}

/* the day's weather: typical for that place and season (the page has no internet) */
function hashStr(s) { let h = 2166136261; for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0) % 2147483646 + 1; }
const GENERIC = { id: '-', lat: 40, tm: 13, ta: 9, wet: 11, pb: .28, pa: .08, fog: .06 };
let dayCache = { k: '' };
function dayWeather() {
  const c = cityNow() || GENERIC, p = placeNow(), k = c.id + p.y + p.m + p.d;
  if (dayCache.k === k) return dayCache.v;
  const r = rnd(hashStr(k)), n = doyOf(p);
  const warm = c.lat >= 0 ? 200 : 20, wetDoy = c.wet ? (c.wet - .5) * 30.4 : 0;
  const tm = c.tm + c.ta * Math.cos(2 * Math.PI * (n - warm) / 365) + (r() - .5) * 6;
  const spread = 4 + r() * 4 + Math.min(4, c.ta * .3);
  const pr = Math.max(.01, Math.min(.85, c.pb + (c.wet ? c.pa * Math.cos(2 * Math.PI * (n - wetDoy) / 365) : 0)));
  const a = r(), b = r();
  let kind = 'despejado';
  if (a < pr) kind = tm < 1.5 ? 'nieve' : tm > 17 && b < .35 ? 'tormenta' : 'lluvia';
  else if (a < pr + .22 + pr * .3) kind = 'nublado';
  else if (b < c.fog * (tm < 16 ? 1.4 : .6)) kind = 'niebla';
  const season = c.lat >= 0 ? [0, 0, 1, 1, 1, 2, 2, 2, 3, 3, 3, 0][p.m - 1] : [2, 2, 3, 3, 3, 0, 0, 0, 1, 1, 1, 2][p.m - 1]; // 0 winter 1 spring 2 summer 3 autumn
  const tropical = Math.abs(c.lat) < 23.5 && c.ta < 4;
  const v = { kind, tMin: tm - spread / 2, tMax: tm + spread / 2, tMean: tm, season: tropical ? 2 : season };
  if (kind === 'nieve') { v.tMax = Math.min(v.tMax, 2); v.tMin = Math.min(v.tMin, -3); }
  dayCache = { k, v }; return v;
}
const wxKind = () => env.wx === 'auto' ? dayWeather().kind : env.wx;
function tempAt(h) {
  const d = dayWeather(); let t = (d.tMin + d.tMax) / 2 + (d.tMax - d.tMin) / 2 * Math.cos(2 * Math.PI * (h - 15) / 24);
  const k = wxKind(); if (k === 'nieve') t = Math.min(t, 0); if ((k === 'lluvia' || k === 'tormenta') && env.wx !== 'auto') t = Math.min(t, d.tMax - 2);
  return t;
}

/* outside the window: rain, lightning, leaves, fog, ground */
const RAIN_N = 150, rainG = new THREE.BufferGeometry(), rp = new Float32Array(RAIN_N * 6);
for (let i = 0; i < RAIN_N; i++) { const x = WX0 + .05 + Math.random() * (fw - .1), y = WY0 + Math.random() * fh, z = OZ - .05 - Math.random() * .35; rp.set([x, y, z, x - .012, y - .1, z], i * 6); }
rainG.setAttribute('position', new THREE.BufferAttribute(rp, 3));
const rain = new THREE.LineSegments(rainG, new THREE.LineBasicMaterial({ color: 0xeef4fa, transparent: true, opacity: .95 })); rain.visible = false; scene.add(rain);
const fogM = new THREE.MeshBasicMaterial({ color: 0xdfe3e7, transparent: true, opacity: 0, depthWrite: false });
[[-.14, .5], [-.32, .75]].forEach(([dz, o]) => { const f = new THREE.Mesh(new THREE.PlaneGeometry(fw + .1, fh + .1), fogM.clone()); f.position.set(OX, (WY0 + WY1) / 2, OZ + dz); f.userData.o = o; f.renderOrder = 2; scene.add(f); (fogM.userData.list ||= []).push(f); });
const leafM = new THREE.MeshStandardMaterial({ color: 0x5c8a4a, roughness: .9 }), leafG = new THREE.Group(); scene.add(leafG);
[[-.45, -.38, 1.2], [.2, -.42, 1.35], [.6, -.3, .9]].forEach(([x, z, h], i) => { const r = rnd(5 + i); for (let k = 0; k < 4; k++) { const s = new THREE.Mesh(new THREE.SphereGeometry(.13 + r() * .07, 10, 8), leafM); s.position.set(OX + x + (r() - .5) * .18, WY0 + .14 + h * (.65 + r() * .3), OZ + z + (r() - .5) * .12); s.scale.y = .8; leafG.add(s); } });
const GROUND = { snow: new THREE.Color(0xf4f6f8), grass: new THREE.Color(0x7d9a5a), winter: new THREE.Color(0x8b8a6e), dry: new THREE.Color(0xc8b48a) };
const LEAF = [0x6f8f4e, 0x6fa35a, 0x4f7f3e, 0xc9782e];
const WXS = { kind: '', ground: new THREE.Color(), flash: 0, nextFlash: 3, sunK: 1, hemiK: 1, grey: 0, fog: 0 };
function updateWeather(dt) {
  const k = wxKind(), K = WXK[k], d = dayWeather();
  const L = (a, b) => a + (b - a) * Math.min(1, dt * 1.5);
  WXS.sunK = L(WXS.sunK, K.sun); WXS.hemiK = L(WXS.hemiK, K.hemi); WXS.grey = L(WXS.grey, K.grey); WXS.fog = L(WXS.fog, k === 'niebla' ? 1 : 0);
  const snowy = k === 'nieve' || (d.tMax < 1 && env.wx === 'auto');
  WXS.ground.copy(snowy ? GROUND.snow : d.season === 0 ? (d.tMean < 4 ? GROUND.winter : GROUND.grass) : d.tMean > 26 && d.season === 2 && cityNow()?.pb < .1 ? GROUND.dry : GROUND.grass);
  WXS.snowy = snowy;
  leafG.visible = !snowy && (d.season !== 0 || d.tMean > 12); leafM.color.set(d.season === 3 ? LEAF[3] : LEAF[d.season] ?? LEAF[0]);
  flakes.visible = k === 'nieve';
  rain.visible = k === 'lluvia' || k === 'tormenta';
  if (rain.visible) { const pa = rainG.attributes.position, sp = (k === 'tormenta' ? 5.5 : 4) * dt; for (let i = 0; i < RAIN_N; i++) { let y = pa.array[i * 6 + 1] - sp; if (y < WY0 + .15) y = WY1; pa.array[i * 6 + 1] = y; pa.array[i * 6 + 4] = y - .1; } pa.needsUpdate = true; }
  for (const f of fogM.userData.list) f.material.opacity = WXS.fog * f.userData.o;
  WXS.flash = Math.max(0, WXS.flash - dt * 6);
  if (k === 'tormenta') { WXS.nextFlash -= dt; if (WXS.nextFlash <= 0) { WXS.flash = 1; WXS.nextFlash = 4 + Math.random() * 8; } }
  if (WXS.kind && WXS.kind !== k) onWeatherChange(k);
  WXS.kind = k;
}
const WX_SAY = { despejado: '¡Qué día más despejado!', nublado: 'Se ha nublado un poco', lluvia: 'Está lloviendo… qué gusto estar en casa', tormenta: '¡Uy, truenos! Menos mal que estoy dentro', nieve: '¡Mira, está nevando!', niebla: 'Hay mucha niebla fuera' };
function onWeatherChange(k) { if (typeof say === 'function') say(WX_SAY[k]); }

const ICON_CLOUD = '<path d="M7 18.5h10.5a4 4 0 0 0 .3-8 6 6 0 0 0-11.4 1.6A3.3 3.3 0 0 0 7 18.5z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>';
const ICON_WX = {
  nublado: ICON_CLOUD,
  lluvia: '<path d="M7 15h10.5a4 4 0 0 0 .3-8A6 6 0 0 0 6.4 8.6 3.3 3.3 0 0 0 7 15z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M8 18l-1 3M12 18l-1 3M16 18l-1 3" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
  tormenta: '<path d="M7 15h10.5a4 4 0 0 0 .3-8A6 6 0 0 0 6.4 8.6 3.3 3.3 0 0 0 7 15z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M12.5 14.5 10 18.5h3l-1.5 3.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
  nieve: '<path d="M7 15h10.5a4 4 0 0 0 .3-8A6 6 0 0 0 6.4 8.6 3.3 3.3 0 0 0 7 15z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><g fill="currentColor"><circle cx="8" cy="19" r="1.1"/><circle cx="12" cy="21" r="1.1"/><circle cx="16" cy="19" r="1.1"/></g>',
  niebla: '<path d="M4 9h16M3 13h18M5 17h14" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>'
};

/* page background */
const hexLum = hex => { const c = new THREE.Color(hex); return .2126 * c.r + .7152 * c.g + .0722 * c.b; };
const INK = {
  light: { '--ink': '#151514', '--mute': '#5f5c57', '--chip': 'rgba(0,0,0,.08)', '--card': 'rgba(255,255,255,.9)', '--line': 'rgba(0,0,0,.14)' },
  dark: { '--ink': '#f1f0ec', '--mute': '#b9b6b0', '--chip': 'rgba(255,255,255,.12)', '--card': 'rgba(24,24,24,.9)', '--line': 'rgba(255,255,255,.16)' }
};
let bgSkyT = 0;
function applyBg(skyCol) {
  const root = document.documentElement.style, b = BGS.find(x => x[0] === env.bg);
  const clear = () => { for (const k of ['--bg', ...Object.keys(INK.light)]) root.removeProperty(k); document.body.style.background = ''; };
  if (!b || env.bg === 'auto') return clear();
  let fill, solid;
  if (env.bg === 'custom') fill = solid = env.bgc;
  else if (env.bg === 'cielo') { if (!skyCol) return; const top = skyCol.clone().lerp(new THREE.Color(0xffffff), .12), bot = skyCol.clone().multiplyScalar(.82); solid = '#' + skyCol.getHexString(); fill = `linear-gradient(180deg,#${top.getHexString()},#${bot.getHexString()})`; }
  else { fill = b[2]; solid = (b[2].match(/#[0-9a-f]{6}/gi) || ['#888888'])[1] || b[2].match(/#[0-9a-f]{6}/i)[0]; }
  const dark = hexLum(solid) < .45;
  root.setProperty('--bg', solid); for (const [k, v] of Object.entries(INK[dark ? 'dark' : 'light'])) root.setProperty(k, v);
  document.body.style.background = fill;
}
