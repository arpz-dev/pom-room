
/* ---------- settings menu (gear in the header) ---------- */
{
  const UI_SAVE = 'pom.ui.v1', SITE = 'https://arpz-dev.github.io/pom-room/';
  let ui = {}; try { ui = JSON.parse(localStorage.getItem(UI_SAVE)) || {}; } catch (e) {}
  const saveUi = () => { try { localStorage.setItem(UI_SAVE, JSON.stringify(ui)); } catch (e) {} };
  const menu = $('settings'), gear = $('setBtn');
  const standalone = () => matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: window-controls-overlay)').matches || navigator.standalone === true;
  const embedded = window.top !== window;
  const ua = navigator.userAgent, isIOS = /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const isSafari = /Safari/.test(ua) && !/Chrome|Chromium|Edg|CriOS|FxiOS|Android/.test(ua), isFirefox = /Firefox|FxiOS/.test(ua);

  function setOpen(on) {
    menu.hidden = !on; gear.setAttribute('aria-expanded', String(on));
    if (on) { refresh(); disarmReset(); }
  }
  gear.addEventListener('click', e => { e.stopPropagation(); setOpen(menu.hidden); });
  addEventListener('pointerdown', e => { if (!menu.hidden && !menu.contains(e.target) && e.target !== gear && !gear.contains(e.target)) setOpen(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { setOpen(false); gear.focus(); } });

  /* install */
  function refresh() {
    const b = $('sInstall'), t = $('sInstallTxt'), p = window.pomInstall || {};
    b.disabled = false;
    if (standalone() || p.done) { b.disabled = true; t.textContent = 'Ya la estás usando como app'; }
    else if (p.prompt) t.textContent = 'Úsala como app de escritorio, también sin internet';
    else if (embedded) t.textContent = 'Abre la web de Pom para instalarla';
    else if (isIOS) t.textContent = 'En Safari: Compartir → Añadir a pantalla de inicio';
    else if (isSafari) t.textContent = 'En Safari: Archivo → Añadir al Dock';
    else if (isFirefox) t.textContent = 'Firefox no instala apps web: ábrela en Chrome o Edge';
    else t.textContent = 'Usa el icono de instalar de la barra de direcciones';
    gear.classList.toggle('dot', !!p.prompt && !standalone());
    syncTheme(); syncMusicRow(); syncFull();
  }
  addEventListener('pom-install', refresh);
  $('sInstall').addEventListener('click', async () => {
    const p = window.pomInstall || {};
    if (p.prompt) { p.prompt.prompt(); const r = await p.prompt.userChoice.catch(() => ({})); p.prompt = null; if (r.outcome === 'accepted') { p.done = true; say('¡Ahora vivo en tu escritorio!'); } refresh(); return; }
    if (embedded) window.open(SITE, '_blank', 'noopener');
  });

  /* theme */
  const THEME_COL = { light: '#f2f0ec', dark: '#121211' };
  function applyTheme() {
    const t = ui.theme === 'light' || ui.theme === 'dark' ? ui.theme : null, root = document.documentElement;
    if (t) root.dataset.theme = t; else delete root.dataset.theme;
    const dark = t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', THEME_COL[dark ? 'dark' : 'light']);
  }
  function syncTheme() {
    const t = ui.theme || 'auto';
    $('sTheme').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.th === t)));
    $('sThemeNote').hidden = env.bg === 'auto';
  }
  $('sTheme').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    ui.theme = b.dataset.th; saveUi();
    if (env.bg !== 'auto') { env.bg = 'auto'; saveEnv(); applyBg(); if (st.envp) renderEnv(); }
    applyTheme(); syncTheme();
  });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
  applyTheme();

  /* music */
  function syncMusicRow() { $('sMusic').setAttribute('aria-checked', String(!!st.music)); }
  $('sMusic').setAttribute('role', 'switch');
  $('sMusic').addEventListener('click', () => { toggleMusic(); syncMusicRow(); });
  $('tMusic').addEventListener('click', () => setTimeout(syncMusicRow));

  /* fullscreen */
  const canFull = !!document.documentElement.requestFullscreen && document.fullscreenEnabled !== false;
  if (!canFull) $('sFull').hidden = true;
  function syncFull() { $('sFullTxt').textContent = document.fullscreenElement ? 'Salir de pantalla completa' : 'Pantalla completa'; }
  $('sFull').addEventListener('click', () => {
    (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {});
    setOpen(false);
  });
  document.addEventListener('fullscreenchange', syncFull);

  /* weather / place / background panel */
  $('sEnv').addEventListener('click', () => { setOpen(false); openEnv(true); });

  /* backup */
  if (embedded) { $('sExport').hidden = true; $('sImport').hidden = true; } // embedded viewers can't download files: backups live on the full site
  const KEYS = [SAVE, ROOM_SAVE, ENV_SAVE, UI_SAVE];
  const freeze = () => { Storage.prototype.setItem = function () {}; }; // stop the page saving over what we just wrote before reloading
  $('sExport').addEventListener('click', () => {
    save(); saveRoom(); saveEnv();
    const data = { app: 'pom-room', v: 1, saved: new Date().toISOString(), data: {} };
    for (const k of KEYS) { const v = localStorage.getItem(k); if (v != null) data.data[k] = JSON.parse(v); }
    const a = document.createElement('a'), name = (pet.look.name || 'pom').toLowerCase().replace(/[^a-z0-9áéíóúñü]+/gi, '-');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' }));
    a.download = `${name}-${new Date().toISOString().slice(0, 10)}.json`; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    setOpen(false); say('¡Copia guardada!');
  });
  $('sImport').addEventListener('click', () => $('sFile').click());
  $('sFile').addEventListener('change', async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    try {
      const d = JSON.parse(await f.text());
      if (d.app !== 'pom-room' || !d.data || !d.data[SAVE]) throw new Error('bad');
      for (const k of KEYS) if (d.data[k] != null) localStorage.setItem(k, JSON.stringify(d.data[k])); else localStorage.removeItem(k);
      freeze(); location.reload();
    } catch (err) { setOpen(false); say('Ese archivo no es una copia de Pom'); }
  });

  /* reset: tap twice */
  let armT = 0;
  function disarmReset() { clearTimeout(armT); $('sReset').classList.remove('armed'); $('sResetTxt').textContent = 'Empezar de cero'; $('sResetSub').textContent = 'Borra la mascota y el cuarto de este navegador'; }
  $('sReset').addEventListener('click', () => {
    const b = $('sReset');
    if (!b.classList.contains('armed')) {
      b.classList.add('armed'); $('sResetTxt').textContent = 'Toca otra vez para borrarlo todo'; $('sResetSub').textContent = 'No se puede deshacer. Guarda una copia antes si quieres';
      armT = setTimeout(disarmReset, 5000); return;
    }
    for (const k of [SAVE, ROOM_SAVE, ENV_SAVE]) localStorage.removeItem(k);
    freeze(); location.reload();
  });

  refresh();
}
