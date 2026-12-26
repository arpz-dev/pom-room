
/* ---------- house: room tabs, TV, steam, skills panel ---------- */
function syncRooms() {
  const nav = $('rooms'); if (!nav) return;
  if (!nav.children.length) nav.innerHTML = [['casa', 'Casa'], ...ROOMS.map(r => [r.id, r.name])].map(([id, n]) => `<button data-room="${id}" title="${id === 'casa' ? 'Ver la casa entera' : 'Ver ' + n.toLowerCase()}">${n}</button>`).join('');
  const f = focusId();
  nav.querySelectorAll('button').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.room === f)); b.classList.toggle('here', b.dataset.room === pomRoom); });
}
$('rooms').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const id = b.dataset.room; setFocus(id !== 'casa' && id === pomRoom ? 'auto' : id); hideHint();
});

function drawTV(tv, mode, t) {
  const x = tv.x, W = 192, Hh = 108;
  if (mode === 'game') {
    const g = x.createLinearGradient(0, 0, 0, Hh); g.addColorStop(0, '#6cc6f4'); g.addColorStop(1, '#bfe6fa'); x.fillStyle = g; x.fillRect(0, 0, W, Hh);
    x.fillStyle = '#ffffff'; for (let i = 0; i < 3; i++) { const cx = ((i * 80 - t * 12) % 260 + 260) % 260 - 30; x.beginPath(); x.arc(cx, 18 + i * 7, 9, 0, 7); x.arc(cx + 11, 16 + i * 7, 11, 0, 7); x.arc(cx + 23, 19 + i * 7, 8, 0, 7); x.fill(); }
    x.fillStyle = '#5fbf6a'; x.beginPath(); for (let i = 0; i <= W; i += 8) x.lineTo(i, 70 + Math.sin(i * .05 + t * .6) * 6); x.lineTo(W, Hh); x.lineTo(0, Hh); x.fill();
    const off = (t * 70) % 32; x.fillStyle = '#c8673a'; for (let i = -1; i < 8; i++) { x.fillRect(i * 32 - off, 86, 32, 22); x.fillStyle = i % 2 ? '#c8673a' : '#b55a30'; }
    x.fillStyle = '#f2c230'; for (let i = 0; i < 4; i++) { const cx = ((i * 56 - t * 70) % 224 + 224) % 224; x.beginPath(); x.ellipse(cx, 58 - (i % 2) * 14, 4 + Math.sin(t * 6 + i) * 1.5, 6, 0, 0, 7); x.fill(); }
    const jy = Math.abs(Math.sin(t * 3.2)) * 30, py = 74 - jy;
    x.fillStyle = '#dcc4a0'; x.beginPath(); x.arc(52, py, 11, 0, 7); x.fill();
    x.fillStyle = '#1b1714'; x.fillRect(48, py - 4, 3, 4); x.fillRect(55, py - 4, 3, 4);
    x.fillStyle = 'rgba(0,0,0,.55)'; x.fillRect(4, 4, 62, 14); x.fillStyle = '#fff'; x.font = '700 11px monospace'; x.fillText('★ ' + String((t * 37 | 0) % 99999).padStart(5, '0'), 8, 15);
  } else {
    const hue = (t * 8) % 360, g = x.createLinearGradient(0, 0, W, Hh); g.addColorStop(0, `hsl(${hue},55%,62%)`); g.addColorStop(1, `hsl(${(hue + 60) % 360},55%,45%)`); x.fillStyle = g; x.fillRect(0, 0, W, Hh);
    x.fillStyle = 'rgba(255,240,200,.9)'; x.beginPath(); x.arc(150 + Math.sin(t * .3) * 10, 30, 14, 0, 7); x.fill();
    x.fillStyle = 'rgba(30,40,60,.35)'; x.fillRect(0, 78, W, 30);
    [[60, '#f6f4ef', 1.9], [105, '#e2672f', 2.3]].forEach(([cx, c, f]) => { const y = 66 - Math.abs(Math.sin(t * f)) * 12; x.fillStyle = c; x.beginPath(); x.ellipse(cx, y, 15, 17, 0, 0, 7); x.fill(); x.fillStyle = '#1b1714'; x.beginPath(); x.arc(cx - 5, y - 4, 2, 0, 7); x.arc(cx + 5, y - 4, 2, 0, 7); x.fill(); });
    x.fillStyle = 'rgba(0,0,0,.6)'; x.fillRect(30, 92, 132, 12); x.fillStyle = '#fff'; x.font = '600 9px sans-serif'; x.textAlign = 'center'; x.fillText(['¡Qué aventura!', '¿Y ahora qué?', 'Continuará…'][(t / 3 | 0) % 3], 96, 101); x.textAlign = 'left';
  }
  tv.tex.needsUpdate = true;
}
let tvT = 0, roomSeen = null;
const steamV = new THREE.Vector3();
function houseTick(dt, t, pose) {
  if (pomRoom !== roomSeen) { roomSeen = pomRoom; syncRooms(); if (st.decor && st.focus === 'auto') renderDecor(); }
  const seated = ctrl.spot === 'tv' && ctrl.blend >= 1;
  const watching = seated ? (pose === 'game' ? 'game' : pose === 'watch' ? 'show' : '') : '';
  tvT -= dt; const draw = tvT <= 0; if (draw) tvT = 1 / 15;
  for (const it of room.items) {
    const u = it.g?.userData; if (!u) continue;
    if (u.wallParts) u.wallParts.visible = roomAt(it.x, it.z).id === wallFocus || it.x < HX0 + .7 || it.z < HZ0 + .7;
    if (!u.tv) continue;
    const tv = u.tv, mode = roomAt(it.x, it.z).id === pomRoom ? watching : '';
    if (mode !== tv.mode) { tv.mode = mode; tv.scr.material.color.set(mode ? 0xffffff : 0x222222); if (!mode) { tv.x.fillStyle = '#0d0d0d'; tv.x.fillRect(0, 0, 192, 108); tv.tex.needsUpdate = true; } }
    if (mode && draw) drawTV(tv, mode, t);
    u.tvLight.intensity += ((mode ? 1.3 + Math.sin(t * 7) * .25 : 0) - u.tvLight.intensity) * .2;
    if (mode) u.tvLight.color.setHSL(mode === 'game' ? .55 : (t * .02) % 1, .5, .65);
  }
  const k = SPOTS.cook?.item;
  if (pose === 'cook' && ctrl.blend >= 1 && k?.g?.userData.pot && Math.random() < dt * 6) { k.g.userData.pot.getWorldPosition(steamV); steamV.y += .16; burst(bubbles, steamV, 1, .08, .45); }
}

/* skills panel */
function renderSkills() {
  $('skName').textContent = pet.look.name;
  $('skBody').innerHTML = `<p class="note">Cuanto más practica, mejor se le da y más le aprovecha. También aprende solo cuando cocina, lee o trabaja en su rutina.</p>` + SKILLS.map(k => {
    const { l, xp, need } = skLevel(k.id), pct = need ? Math.round(xp / need * 100) : 100, busy = ov?.k === k.act;
    return `<div class="skill"><svg viewBox="0 0 24 24" aria-hidden="true">${k.icon}</svg>
      <div class="skm"><div class="skt"><b>${k.name}</b><span>Nivel ${l}${l >= SK_MAX ? ' · ¡máximo!' : ` · ${xp}/${need}`}</span></div><i role="progressbar" aria-label="${k.name}" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><b style="width:${pct}%"></b></i><small>${k.perk(l)}</small></div>
      <button class="pill${busy ? ' main' : ''}" data-sk="${k.act}">${busy ? 'Practicando…' : k.verb}</button></div>`;
  }).join('');
}
$('skBody').addEventListener('click', e => {
  const b = e.target.closest('[data-sk]'); if (!b) return;
  startAction(b.dataset.sk);
  if (innerWidth <= 980) openSkills(false); else renderSkills();
});
function openSkills(on) {
  if (on === st.skills) return;
  if (on) closePanels('skills');
  st.skills = on; document.body.classList.toggle('skp', on);
  $('skills').classList.toggle('open', on); $('skills').setAttribute('aria-hidden', String(!on)); $('aSkill').setAttribute('aria-pressed', String(on));
  if (on) renderSkills();
  resize();
}
$('aSkill').onclick = () => openSkills(!st.skills);
$('skDone').onclick = () => openSkills(false);
$('skClose').onclick = () => openSkills(false);
addEventListener('keydown', e => { if (e.key === 'Escape' && st.skills) openSkills(false); });
syncRooms();
