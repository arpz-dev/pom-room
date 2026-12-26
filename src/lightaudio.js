/* ---------- light by time of day ---------- */
const cSun = new THREE.Color(), cSky = new THREE.Color(), cTmp = new THREE.Color();
const SKY = [[0, 0x0d1626], [6.5, 0x1e2a44], [7.6, 0xf2b38a], [9, 0xcfe0ee], [15.5, 0xd9e5ee], [17, 0xf0a77e], [18, 0x3b3f62], [19, 0x0d1626], [24, 0x0d1626]];
function lerpStops(stops, h, out) { for (let i = 0; i < stops.length - 1; i++) { const [a, ca] = stops[i], [b, cb] = stops[i + 1]; if (h >= a && h <= b) { const k = (h - a) / (b - a || 1); return out.set(ca).lerp(cTmp.set(cb), k); } } return out.set(stops[0][1]); }
let lampAuto = false;
const cGrey = new THREE.Color(), cFlash = new THREE.Color(0xe8eefc);
function solarHour(h) {
  // map the real clock onto a 7:24 sunrise / 17:36 sunset day, so the sky stops below fit any place and date
  const { rise, set, polar } = sunTimes();
  if (polar === 'night') return 1 + Math.max(0, Math.cos((h - 12) / 12 * Math.PI)) * 5.2;
  if (polar === 'day') return 9 + (1 + Math.cos((h - 13) / 12 * Math.PI)) * 2.2;
  if (h < rise) return 7.4 * h / rise;
  if (h < set) return 7.4 + (h - rise) / (set - rise) * 10.2;
  return 17.6 + (h - set) / (24 - set) * 6.4;
}
function updateLight(hReal, dt = .016) {
  updateWeather(dt);
  const h = solarHour(hReal);
  const rise = 7.4, set = 17.6, day = Math.max(0, Math.sin(Math.PI * (h - rise) / (set - rise)));
  const isDay = h > rise && h < set;
  const az = isDay ? (h - rise) / (set - rise) : .5; // 0 morning -> 1 evening
  const elev = .25 + day * .9;
  sun.position.set(11.5 - az * 18, 2.2 + elev * 5.5, -9.5);
  sun.intensity = (isDay ? 0.35 + day * 2.4 : 0) * WXS.sunK;
  cSun.setHSL(.08 + day * .04, .55 - day * .35, .62 + day * .3); sun.color.copy(cSun);
  lerpStops(SKY, h, cSky);
  { const l = (.2126 * cSky.r + .7152 * cSky.g + .0722 * cSky.b) * .95; cGrey.setRGB(l, l * 1.01, l * 1.04); cSky.lerp(cGrey, WXS.grey); }
  if (WXS.flash > 0) cSky.lerp(cFlash, WXS.flash);
  mat.sky.color.copy(cSky);
  const night = 1 - Math.min(1, Math.max(0, Math.max(day * 3, 0)));
  hemi.intensity = (.25 + day * 1.05) * WXS.hemiK + WXS.flash * .8; hemi.color.setHSL(.6, .2 * night, .6 + .4 * (1 - night));
  hemi.groundColor.setHSL(.08, .15, .35 + day * .3);
  fill.intensity = .15 + day * .5;
  renderer.toneMappingExposure = .9 + day * .15;
  if (WXS.snowy) mat.snow.color.setHSL(.6, .15 * night, .35 + .6 * (1 - night));
  else mat.snow.color.copy(WXS.ground).multiplyScalar(.25 + .75 * (1 - night));
  bgSkyT -= dt; if (env.bg === 'cielo' && bgSkyT <= 0) { bgSkyT = .5; applyBg(cSky); }
  lampAuto = h < 7.8 || h > 16.8 || (WXS.sunK < .25 && day < .7);
  const on = st.lampUser ?? lampAuto;
  for (const it of room.items) { const u = it.g?.userData; if (!u?.light) continue;
    u.light.intensity += ((on ? 5.5 : 0) - u.light.intensity) * .12;
    u.globe.emissiveIntensity += ((on ? 2.2 : 0) - u.globe.emissiveIntensity) * .12; }
  for (const l of ROOM_LIGHTS) l.intensity += ((on ? 3.2 : 0) - l.intensity) * .12;
  $('tLamp').setAttribute('aria-pressed', String(on));
  return { day, isDay };
}

/* ---------- audio: little lo-fi loop ---------- */
let ac, master, seqTimer;
function startMusic() {
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    ac.resume();
    master = ac.createGain(); master.gain.value = 0; master.connect(ac.destination);
    master.gain.linearRampToValueAtTime(.22, ac.currentTime + 1.2);
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1500; lp.connect(master);
    // crackle
    const nb = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), ch = nb.getChannelData(0);
    for (let i = 0; i < ch.length; i++) ch[i] = Math.random() < .0009 ? (Math.random() * 2 - 1) * .7 : (Math.random() * 2 - 1) * .012;
    const ns = ac.createBufferSource(); ns.buffer = nb; ns.loop = true; ns.connect(master); ns.start();
    const chords = [[57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 65], [52, 55, 59, 62]];
    const f = n => 440 * 2 ** ((n - 69) / 12);
    let step = 0, next = ac.currentTime + .1; const beat = 60 / 76;
    const tone = (n, at, len, vol, type = 'triangle') => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f(n); o.detune.value = (Math.random() - .5) * 12; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + .02); g.gain.exponentialRampToValueAtTime(.0001, at + len); o.connect(g); g.connect(lp); o.start(at); o.stop(at + len + .05); };
    seqTimer = setInterval(() => {
      while (next < ac.currentTime + .4) {
        const c = chords[(step / 8 | 0) % 4];
        if (step % 8 === 0) c.forEach(n => tone(n, next, beat * 4, .05, 'sine'));
        if (step % 8 === 0) tone(c[0] - 12, next, beat * 2, .12, 'sine');
        if (step % 2 === 0 || Math.random() < .35) tone(c[(step * 3 + (step >> 2)) % 4] + 12, next + (step % 2 ? .04 : 0), beat * .9, .045);
        next += beat / 2; step++;
      }
    }, 120);
    st.music = true;
  } catch (e) { st.music = false; }
  syncMusic();
}
function stopMusic() { clearInterval(seqTimer); if (master && ac) { const m = master; m.gain.linearRampToValueAtTime(0, ac.currentTime + .6); setTimeout(() => m.disconnect(), 800); } st.music = false; syncMusic(); }
function syncMusic() { $('tMusic').setAttribute('aria-pressed', String(st.music)); notes.forEach(n => n.visible = st.music); }
const toggleMusic = () => st.music ? stopMusic() : startMusic();

