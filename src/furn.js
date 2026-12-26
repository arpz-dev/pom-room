
/* ---------- furniture catalogue ---------- */
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const itemsRoot = new THREE.Group(); scene.add(itemsRoot); pickables.push(itemsRoot);
const sph2 = (r, m, x, y, z, p, sx = 1, sy = 1, sz = 1, seg = 20) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.max(8, seg * .6 | 0)), m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const BOOKC = [0xe2672f, 0x1d1d1d, 0xf6f4ef, 0x3f6e8c, 0xcab48c, 0x4d6b3c, 0xc8352b, 0x8b6fa8];
// fp: footprint [w, d, cx, cz] in local space · spots: where Pom goes, in local space
const TYPES = {
  bed: { name: 'Cama', col: '#2a2a2a', mo: { roughness: 1 }, fp: [1.6, 2.05, 0, 0], tint: 'Colcha',
    spots: [{ act: 'bed', p: [0, .56, .05], r: 0, pose: 'sleep', app: [0, 1.3] }],
    build(g, mm) {
      box(1.55, .24, 2.0, mat.wood, 0, .22, 0, g, .02);
      [[-.7, -.92], [.7, -.92], [-.7, .92], [.7, .92]].forEach(([x, z]) => box(.08, .12, .08, mat.wood, x, .06, z, g));
      box(1.6, .7, .08, mat.wood, 0, .45, -.98, g, .02);
      box(1.45, .16, 1.85, mat.linen, 0, .42, .02, g, .06);
      // one continuous duvet draped over the mattress, with a turned-down sheet at the top
      const duv = box(1.6, .2, 1.5, mm, 0, .46, .27, g, .07);
      const pa = duv.geometry.attributes.position;
      for (let k = 0; k < pa.count; k++) { const x = pa.getX(k), y = pa.getY(k), z = pa.getZ(k); if (y > .05) pa.setY(k, y + .012 * Math.sin(x * 5 + 1) * Math.cos(z * 4)); }
      duv.geometry.computeVertexNormals();
      box(1.62, .07, .2, mat.white, 0, .53, -.5, g, .03);
      box(1.6, .05, .1, mm, 0, .565, -.38, g, .025);
      box(.6, .14, .32, mat.white, -.36, .56, -.68, g, .07); box(.6, .14, .32, mat.white, .36, .56, -.68, g, .07);
    } },
  desk: { name: 'Escritorio', col: '#1d1d1d', mo: { roughness: .55 }, fp: [1.45, 1.55, .32, 0],
    spots: [{ act: 'desk', p: [.66, .5, 0], r: -Math.PI / 2, pose: 'work', app: [1.32, 0] }],
    build(g, mm, ud) {
      box(.8, .04, 1.55, mm, 0, .74, 0, g);
      [[-.36, -.72], [.36, -.72], [-.36, .72], [.36, .72]].forEach(([x, z]) => box(.025, .72, .025, mm, x, .36, z, g));
      box(.025, .025, 1.45, mm, -.36, .12, 0, g); box(.025, .025, 1.45, mm, .36, .12, 0, g);
      const laptop = group(-.02, .76, .05, g); laptop.rotation.y = Math.PI / 2;
      box(.42, .016, .3, mat.steel, 0, .008, 0, laptop);
      const lid = group(0, .016, -.15, laptop); lid.rotation.x = -0.25;
      box(.42, .28, .012, mat.steel, 0, .14, 0, lid);
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(.38, .24), mat.screen); scr.position.set(0, .14, .007); lid.add(scr);
      laptop.userData.pick = 'laptop';
      ud.light2 = new THREE.PointLight(0x9fc6ff, 0, 2.2, 2); ud.light2.position.set(.2, .25, .2); lid.add(ud.light2);
      cyl(.035, .03, .1, mat.glass, -.05, .81, -.55, g); cyl(.04, .04, .09, mat.white, -.2, .8, .6, g);
      const chair = group(.7, 0, 0, g); chair.rotation.y = -Math.PI / 2 + .25;
      cyl(.03, .03, .4, mat.steel, 0, .22, 0, chair, 10);
      for (let i = 0; i < 5; i++) { const leg = box(.3, .025, .04, mat.steel, 0, .04, 0, chair); leg.rotation.y = i / 5 * Math.PI * 2; leg.position.x = Math.cos(-leg.rotation.y) * .15; leg.position.z = Math.sin(-leg.rotation.y) * .15; }
      box(.5, .09, .48, mm, 0, .46, 0, chair, .04);
      box(.48, .55, .08, mm, 0, .8, -.24, chair, .04).rotation.x = -.1;
      box(.04, .03, .32, mat.steel, -.26, .64, -.02, chair); box(.04, .03, .32, mat.steel, .26, .64, -.02, chair);
    } },
  sofa: { name: 'Sofá', col: '#1d1d1d', mo: { roughness: .8 }, fp: [2.14, .8, 0, 0],
    spots: [{ act: 'sofa', p: [-.2, .43, .07], r: 0, pose: 'sit', app: [-.2, .6] }, { act: 'read', p: [.35, .43, .07], r: -.2, pose: 'read', app: [.35, .6] }],
    build(g, mm) {
      box(2.0, .18, .8, mm, 0, .2, 0, g, .03);
      box(2.0, .45, .18, mm, 0, .52, -.32, g, .05);
      box(.94, .14, .6, mm, -.49, .36, .07, g, .05); box(.94, .14, .6, mm, .49, .36, .07, g, .05);
      box(.14, .32, .8, mm, -1.0, .38, 0, g, .04); box(.14, .32, .8, mm, 1.0, .38, 0, g, .04);
      [[-.95, -.35], [.95, -.35], [-.95, .35], [.95, .35]].forEach(([x, z]) => box(.03, .11, .03, mat.steel, x, .055, z, g));
    } },
  armchair: { name: 'Butaca', col: '#c9a77c', mo: { roughness: .95 }, fp: [.9, .8, 0, -.02],
    spots: [{ act: 'read', p: [0, .47, .08], r: 0, pose: 'read', app: [0, .62] }],
    build(g, mm) {
      box(.78, .16, .7, mm, 0, .3, .04, g, .05);
      box(.64, .1, .6, mm, 0, .42, .07, g, .05);
      box(.82, .52, .16, mm, 0, .6, -.32, g, .06).rotation.x = -.12;
      box(.13, .26, .72, mm, -.39, .44, .02, g, .05); box(.13, .26, .72, mm, .39, .44, .02, g, .05);
      [[-.32, -.27], [.32, -.27], [-.32, .3], [.32, .3]].forEach(([x, z]) => cyl(.022, .015, .24, mat.woodL, x, .11, z, g, 8));
    } },
  beanbag: { name: 'Puf', col: '#e2672f', mo: { roughness: 1 }, fp: [.84, .84, 0, 0],
    spots: [{ act: 'sofa', p: [0, .36, .03], r: 0, pose: 'sit', app: [0, .62] }],
    build(g, mm) {
      sph2(.42, mm, 0, .23, 0, g, 1, .55, 1, 40);
      sph2(.3, mm, 0, .36, -.16, g, 1, .7, .55, 32);
    } },
  table: { name: 'Mesa baja', col: '#1d1d1d', fp: [.95, .95, 0, 0],
    build(g, mm) {
      const top = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, .02, 48), mat.glass); top.position.y = .38; g.add(top);
      cyl(.42, .42, .015, mm, 0, .12, 0, g, 40);
      for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; cyl(.012, .012, .38, mm, Math.cos(a) * .44, .19, Math.sin(a) * .44, g, 6); }
      box(.3, .04, .22, mat.white, -.12, .41, .08, g); box(.26, .03, .2, mat.black, -.1, .445, .07, g);
      cyl(.04, .035, .08, mat.white, .2, .43, -.1, g);
    } },
  sideTable: { name: 'Mesita', col: '#8a6145', mo: { roughness: .6 }, fp: [.5, .5, 0, 0],
    build(g, mm) {
      cyl(.24, .24, .03, mm, 0, .52, 0, g, 36); cyl(.025, .025, .5, mm, 0, .26, 0, g, 10); cyl(.16, .18, .02, mm, 0, .01, 0, g, 30);
      cyl(.05, .04, .14, mat.white, .05, .6, 0, g, 18);
      const st = cyl(.004, .004, .2, mat.leaf, .05, .76, 0, g, 4); st.castShadow = false;
      sph2(.03, M(0xe9b949), .05, .87, 0, g);
      box(.16, .03, .12, mat.black, -.1, .55, .07, g).rotation.y = .4;
    } },
  shelf: { name: 'Estantería', col: '#8a6145', mo: { roughness: .6 }, fp: [1.0, .32, 0, 0],
    build(g, mm) {
      const H2 = 1.8, W = 1.0, D = .3;
      box(.03, H2, D, mm, -W / 2 + .015, H2 / 2, 0, g); box(.03, H2, D, mm, W / 2 - .015, H2 / 2, 0, g);
      box(W, H2, .015, mm, 0, H2 / 2, -D / 2 + .008, g);
      const r = rnd(7);
      for (let s = 0; s < 5; s++) {
        const y = .04 + s * .43; box(W - .03, .03, D, mm, 0, y, 0, g);
        if (s === 4) continue;
        let x = -W / 2 + .06;
        while (x < W / 2 - .12) {
          const w = .04 + r() * .05, h = .22 + r() * .14;
          if (r() < .12) { x += .1; continue; }
          const b = box(w, h, .2, M(BOOKC[r() * BOOKC.length | 0], { roughness: .8 }), x + w / 2, y + .015 + h / 2, .02, g);
          if (r() < .1) b.rotation.z = .2;
          x += w + .005;
        }
      }
    } },
  credenza: { name: 'Mueble con tocadiscos', col: '#5a3a28', mo: { roughness: .6 }, fp: [1.6, .44, 0, 0],
    spots: [{ act: 'records', p: [-.3, 0, .57], r: Math.PI, pose: 'listen' }],
    build(g, mm, ud) {
      box(1.6, .5, .44, mm, 0, .33, 0, g, .015);
      [[-.74, -.18], [.74, -.18], [-.74, .18], [.74, .18]].forEach(([x, z]) => box(.03, .08, .03, mat.black, x, .04, z, g));
      box(.012, .4, .01, mat.woodL, 0, .33, .222, g);
      const rp = group(-.3, .58, 0, g);
      box(.5, .08, .38, mat.black, 0, .04, 0, rp, .01);
      const disc = group(-.05, .09, 0, rp);
      cyl(.16, .16, .008, mat.soft, 0, 0, 0, disc, 40);
      const label = cyl(.05, .05, .01, M(0xe2672f), 0, .002, 0, disc, 24);
      box(.02, .012, .07, mat.white, .03, .008, 0, label);
      const arm = group(.18, .1, -.12, rp); box(.012, .012, .24, mat.steel, 0, 0, .12, arm); arm.rotation.y = .5;
      rp.userData.pick = 'records';
      box(.32, .14, .32, mat.black, .45, .65, 0, g); box(.3, .02, .3, mat.white, .45, .73, 0, g);
      Object.assign(ud, { disc, arm, rp });
    } },
  lamp: { name: 'Lámpara', col: '#1d1d1d', mo: { roughness: .55 }, fp: [.34, .34, 0, 0], pick: 'lamp',
    build(g, mm, ud) {
      cyl(.16, .16, .02, mm, 0, .01, 0, g, 32); cyl(.01, .01, 1.45, mm, 0, .73, 0, g, 8);
      ud.globe = mat.lampGlobe.clone();
      const globe = new THREE.Mesh(new THREE.SphereGeometry(.2, 32, 20), ud.globe); globe.position.y = 1.62; g.add(globe);
      ud.light = new THREE.PointLight(0xffc98a, 0, 7, 1.6); ud.light.position.y = 1.62; ud.light.shadow.mapSize.set(512, 512); ud.light.shadow.bias = -.004; g.add(ud.light);
    } },
  plant: { name: 'Planta', col: '#2b2b2b', mo: { roughness: .7 }, fp: [.42, .42, 0, 0], pick: 'plant',
    spots: [{ act: 'plant', p: [-.45, 0, .1], r: Math.PI / 2 + .3, pose: 'water' }],
    build(g, mm, ud) {
      cyl(.2, .15, .42, mm, 0, .21, 0, g, 28);
      cyl(.18, .18, .02, M(0x2e2620), 0, .41, 0, g, 24);
      const leaves = group(0, .42, 0, g);
      for (let i = 0; i < 9; i++) {
        const st = group(0, 0, 0, leaves); st.rotation.y = i * 2.4; st.rotation.z = .25 + (i % 3) * .18;
        cyl(.008, .01, .55 + (i % 4) * .15, mat.leaf, 0, (.55 + (i % 4) * .15) / 2, 0, st, 5);
        const lf = new THREE.Mesh(new THREE.SphereGeometry(.16, 12, 8), mat.leaf); lf.scale.set(1, .12, .55); lf.position.y = .55 + (i % 4) * .15; lf.rotation.z = .6; lf.castShadow = true; st.add(lf);
      }
      const can = group(-.35, 0, .5, g);
      cyl(.09, .1, .2, mat.black, 0, .1, 0, can, 20);
      const spout = cyl(.012, .02, .22, mat.black, .13, .17, 0, can, 8); spout.rotation.z = -.9;
      const handle = new THREE.Mesh(new THREE.TorusGeometry(.08, .012, 6, 20, Math.PI), mat.black); handle.position.y = .2; can.add(handle);
      ud.leaves = leaves;
    } },
  cactus: { name: 'Cactus', col: '#c96f4a', mo: { roughness: .9 }, fp: [.32, .32, 0, 0], pick: 'plant',
    spots: [{ act: 'plant', p: [-.4, 0, .05], r: Math.PI / 2, pose: 'water' }],
    build(g, mm, ud) {
      cyl(.15, .11, .26, mm, 0, .13, 0, g, 24); cyl(.16, .16, .04, mm, 0, .26, 0, g, 24);
      const green = M(0x5c8a4a, { roughness: .8 }), c = group(0, .27, 0, g);
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(.08, .34, 6, 16), green); body.position.y = .24; body.castShadow = true; c.add(body);
      [[-1, .2, .14], [1, .3, .1]].forEach(([s, y, l]) => {
        const a = group(s * .08, y, 0, c); const h = new THREE.Mesh(new THREE.CapsuleGeometry(.045, .06, 4, 12), green); h.rotation.z = Math.PI / 2; h.position.x = s * .05; a.add(h);
        const u = new THREE.Mesh(new THREE.CapsuleGeometry(.045, l, 4, 12), green); u.position.set(s * .1, l / 2 + .02, 0); u.castShadow = true; a.add(u);
      });
      sph2(.03, M(0xe8566a), 0, .51, 0, c);
      ud.leaves = c;
    } },
  tree: { name: 'Árbol de Navidad', col: '#2f5a3a', mo: { roughness: .85 }, fp: [.8, .8, 0, 0], pick: 'tree',
    build(g, mm, ud) {
      cyl(.2, .16, .26, M(0xc8352b, { roughness: .6 }), 0, .13, 0, g, 24);
      cyl(.04, .05, .25, mat.trunk, 0, .35, 0, g, 8);
      [[.4, .55, .7], [.32, .5, 1.05], [.22, .42, 1.37]].forEach(([r, h, y]) => { const cn = new THREE.Mesh(new THREE.ConeGeometry(r, h, 24), mm); cn.position.y = y; cn.castShadow = true; g.add(cn); });
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(.07), new THREE.MeshStandardMaterial({ color: 0xf1cf6b, emissive: 0xf1cf6b, emissiveIntensity: .8 })); star.position.y = 1.66; g.add(star);
      ud.tw = [];
      const cols = [0xffd27a, 0xe8566a, 0x8fd0ff, 0xffffff], r = rnd(3);
      for (let i = 0; i < 26; i++) {
        const y = .5 + r() * 1.05, rr = .42 * (1 - (y - .45) / 1.25) + .01, a = r() * Math.PI * 2;
        const m = new THREE.MeshStandardMaterial({ color: cols[i % 4], emissive: cols[i % 4], emissiveIntensity: 1 });
        const b = new THREE.Mesh(new THREE.SphereGeometry(.022, 8, 6), m); b.position.set(Math.cos(a) * rr, y, Math.sin(a) * rr); g.add(b); ud.tw.push(m);
      }
    } },
  wardrobe: { name: 'Armario', col: '#8a6145', mo: { roughness: .6 }, fp: [1.0, .56, 0, 0], pick: 'wardrobe',
    spots: [{ act: 'wardrobe', p: [0, 0, .62], r: 0, pose: 'pose' }],
    build(g, mm, ud) {
      const W = 1.0, H = 1.95, D = .56, t = .03, inside = M(0xe8e1d6, { roughness: .9 });
      box(t, H, D, mm, -W / 2 + t / 2, H / 2, 0, g); box(t, H, D, mm, W / 2 - t / 2, H / 2, 0, g);
      box(W + .04, .04, D + .03, mm, 0, H + .02, 0, g); box(W, .08, D, mm, 0, .04, 0, g);
      box(W - 2 * t, H - .1, .015, inside, 0, H / 2, -D / 2 + .01, g); box(W - 2 * t, .02, D - .03, inside, 0, .42, 0, g);
      const rail = cyl(.012, .012, W - .08, mat.steel, 0, 1.68, 0, g, 8); rail.rotation.z = Math.PI / 2;
      const cols = [0x3f6e8c, 0xc8352b, 0xe9b949, 0xf6f4ef, 0x4d6b3c, 0xe8a7b5, 0x1f1e1d], r = rnd(21);
      for (let i = 0; i < 7; i++) {
        const x = -.38 + i * .127, cm = M(cols[i], { roughness: .95 }), len = .5 + r() * .35;
        const hk = new THREE.Mesh(new THREE.TorusGeometry(.03, .005, 4, 12, Math.PI), mat.steel); hk.position.set(x, 1.69, 0); hk.rotation.y = Math.PI / 2; g.add(hk);
        box(.012, .012, .34, mat.steel, x, 1.64, 0, g);
        box(.05, len, .36, cm, x, 1.63 - len / 2, 0, g, .02);
      }
      [[-.22, 0xd8d2c8], [.2, 0x3f6e8c]].forEach(([x, c], k) => { for (let j = 0; j < 3; j++) box(.34, .07, .34, M([c, 0xc8352b, 0xf6f4ef][(j + k) % 3], { roughness: 1 }), x, .47 + j * .075, .02, g, .02); });
      const door = s => { const d = group(s * (W / 2 - .01), 0, D / 2, g); box(.49, H - .1, .025, mm, -s * .245, H / 2, .0125, d, .006); sph2(.02, mat.steel, -s * .44, 1.0, .04, d, 1, 1, 1, 10); return d; };
      ud.doors = [door(-1), door(1)]; ud.open = 0;
      const mirror = new THREE.Mesh(new THREE.PlaneGeometry(.32, 1.15), new THREE.MeshStandardMaterial({ color: 0xdfe7ec, metalness: .9, roughness: .08 })); mirror.position.set(.245, 1.05, .027); ud.doors[0].add(mirror);
    } },
  tv: { name: 'Tele y consola', col: '#1d1d1d', mo: { roughness: .6 }, fp: [1.6, .45, 0, 0], pick: 'tv',
    build(g, mm, ud) {
      box(1.6, .4, .42, mm, 0, .24, 0, g, .02);
      [-.4, .4].forEach(x => { box(.74, .3, .01, mat.woodL, x, .24, .212, g); box(.12, .015, .02, mat.steel, x, .33, .225, g); });
      [[-.74, -.17], [.74, -.17], [-.74, .17], [.74, .17]].forEach(([x, z]) => box(.03, .04, .03, mat.black, x, .02, z, g));
      box(.36, .025, .18, mat.black, 0, .455, -.04, g); box(.06, .16, .03, mat.black, 0, .54, -.06, g);
      const sg = group(0, .98, -.05, g);
      box(1.3, .76, .05, mat.black, 0, 0, 0, sg, .012);
      const c = document.createElement('canvas'); c.width = 192; c.height = 108;
      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.24, .7), new THREE.MeshBasicMaterial({ map: tex, color: 0x222222 })); scr.position.z = .027; sg.add(scr);
      ud.tv = { c, x: c.getContext('2d'), tex, scr, on: 0, t: 0, mode: '' };
      ud.tvLight = new THREE.PointLight(0x9fc6ff, 0, 4, 2); ud.tvLight.position.set(0, 0, .6); sg.add(ud.tvLight);
      box(.3, .06, .2, M(0xf6f4ef, { roughness: .45 }), .52, .47, .02, g, .015);
      sph2(.012, M(0x4fd26b, { emissive: 0x4fd26b, emissiveIntensity: .8 }), .63, .47, .12, g, 1, 1, 1, 8);
      const pad = group(-.5, .45, .08, g); box(.16, .035, .08, M(0x2a2a2a, { roughness: .5 }), 0, .02, 0, pad, .015); pad.rotation.y = .3;
    } },
  kitchen: { name: 'Encimera con fogones', col: '#f6f4ef', mo: { roughness: .5 }, fp: [2.6, .65, 0, 0], pick: 'stove',
    spots: [{ act: 'cook', p: [-.85, .29, .5], r: Math.PI, pose: 'cook', app: [-.85, 1.2] }],
    build(g, mm, ud) {
      box(2.56, .08, .52, mat.black, 0, .04, -.05, g);
      box(2.6, .78, .6, mm, 0, .47, -.025, g, .012);
      for (let i = 0; i <= 4; i++) box(.01, .7, .005, M(0xbdb8af), -1.3 + i * .65, .47, .277, g);
      for (let i = 0; i < 4; i++) box(.16, .016, .022, mat.steel, -.975 + i * .65, .78, .29, g);
      const top = M(0x3a3634, { roughness: .35 }); box(2.64, .05, .66, top, 0, .885, 0, g);
      box(.62, .012, .5, mat.black, -.85, .916, .02, g);
      [[-1.0, -.1], [-.7, -.1], [-1.0, .14], [-.7, .14]].forEach(([x, z]) => { const r = new THREE.Mesh(new THREE.TorusGeometry(.07, .008, 6, 24), M(0x555555)); r.rotation.x = Math.PI / 2; r.position.set(x, .924, z); g.add(r); });
      const pot = group(-.7, .925, .14, g); cyl(.1, .09, .12, mat.steel, 0, .06, 0, pot, 24); cyl(.105, .105, .012, mat.steel, 0, .125, 0, pot, 24); sph2(.015, mat.black, 0, .14, 0, pot, 1, 1, 1, 8);
      [-1, 1].forEach(k => box(.05, .012, .02, mat.black, k * .12, .1, 0, pot));
      ud.pot = pot;
      const pan = group(-1.0, .925, -.1, g); cyl(.11, .1, .03, mat.black, 0, .015, 0, pan, 24); const hd = box(.18, .015, .03, mat.black, .17, .025, 0, pan); hd.rotation.y = .4;
      box(.5, .015, .36, mat.steel, .3, .912, .02, g); box(.42, .01, .28, M(0x7d8186, { roughness: .3 }), .3, .914, .02, g);
      cyl(.014, .014, .22, mat.steel, .3, 1.02, -.2, g, 8); box(.022, .022, .13, mat.steel, .3, 1.12, -.14, g);
      box(.34, .02, .24, mat.woodL, .95, .92, .03, g, .006);
      sph2(.045, M(0xc8352b, { roughness: .5 }), .88, .965, .02, g, 1, .9, 1, 14);
      const car = cyl(.018, .006, .17, M(0xe2672f), 1.02, .945, .05, g, 8); car.rotation.z = Math.PI / 2;
      [[1.15, 0xe9b949], [1.24, 0x4d6b3c]].forEach(([x, c]) => { cyl(.04, .04, .14, M(c, { roughness: .4, transparent: true, opacity: .85 }), x, .98, -.18, g, 16); cyl(.042, .042, .02, mat.woodL, x, 1.06, -.18, g, 16); });
      // hood over the hob and a little shelf
      box(.62, .22, .42, mat.steel, -.85, 1.92, -.1, g, .01); box(.2, .7, .18, mat.steel, -.85, 2.38, -.2, g);
      box(.55, .03, .2, mat.woodL, 1.06, 1.55, -.2, g); [[.88, 0xf6f4ef], [1.02, 0xc8352b], [1.16, 0xf6f4ef], [1.28, 0x3f6e8c]].forEach(([x, c]) => cyl(.045, .04, .09, M(c, { roughness: .5 }), x, 1.61, -.2, g, 14));
      // step stool so Pom can reach the hob
      const stool = group(-.85, 0, .5, g); cyl(.17, .17, .04, mat.woodL, 0, .27, 0, stool, 24);
      for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2, l = box(.03, .27, .03, mat.woodL, Math.cos(a) * .11, .135, Math.sin(a) * .11, stool); l.rotation.set(Math.sin(a) * .12, 0, -Math.cos(a) * .12); }
    } },
  fridge: { name: 'Nevera', col: '#e8e4dc', mo: { roughness: .35 }, fp: [.72, .68, 0, 0], pick: 'fridge',
    build(g, mm) {
      box(.72, 1.85, .66, mm, 0, .935, 0, g, .04);
      box(.71, .012, .01, M(0x9b968e), 0, 1.3, .333, g);
      box(.025, .34, .035, mat.steel, -.29, 1.5, .35, g); box(.025, .42, .035, mat.steel, -.29, .98, .35, g);
      [[.1, 1.6, 0xe2672f], [.2, 1.45, 0x3f6e8c], [.05, 1.0, 0xe9b949]].forEach(([x, y, c]) => box(.06, .06, .012, M(c), x, y, .338, g, .01));
      box(.16, .2, .006, mat.white, .14, 1.05, .336, g);
      box(.64, .06, .58, mat.black, 0, .03, 0, g);
    } },
  dining: { name: 'Mesa de comedor', col: '#8a6145', mo: { roughness: .6 }, fp: [1.0, 1.7, 0, 0],
    spots: [{ act: 'feed', p: [0, .48, -.6], r: 0, pose: 'eat', app: [0, -1.25], prop: [0, .785, -.2] }],
    build(g, mm) {
      cyl(.48, .48, .04, mm, 0, .76, 0, g, 40); cyl(.045, .06, .72, mat.black, 0, .38, 0, g, 12); cyl(.26, .28, .025, mat.black, 0, .013, 0, g, 28);
      const chair = (z, ry) => { const c = group(0, 0, z, g); c.rotation.y = ry; box(.42, .05, .42, mm, 0, .45, 0, c, .02);
        [[-.17, -.17], [.17, -.17], [-.17, .17], [.17, .17]].forEach(([x, zz]) => box(.03, .43, .03, mat.black, x, .215, zz, c));
        box(.42, .38, .04, mm, 0, .7, -.19, c, .02); };
      chair(-.62, 0); chair(.62, Math.PI);
      cyl(.045, .035, .14, mat.white, .05, .85, .05, g, 16); sph2(.04, M(0xe8a7b5), .05, .95, .05, g, 1, .8, 1, 12); sph2(.03, M(0xf6f4ef), .1, .93, .02, g, 1, .8, 1, 10);
      cyl(.1, .1, .01, mat.white, -.05, .785, .22, g, 24);
    } },
  bathtub: { name: 'Bañera', col: '#f6f4ef', mo: { roughness: .3 }, fp: [1.7, .8, 0, 0], pick: 'bathtub',
    spots: [{ act: 'bath', p: [.12, .1, .02], r: 0, pose: 'bath', app: [.12, .9] }],
    build(g, mm, ud) {
      const w = 1.7, d = .8, h = .55, t = .08;
      box(w, .1, d, mm, 0, .06, 0, g, .03);
      box(w, h, t, mm, 0, h / 2 + .03, -d / 2 + t / 2, g, .035); box(w, h, t, mm, 0, h / 2 + .03, d / 2 - t / 2, g, .035);
      box(t, h, d, mm, -w / 2 + t / 2, h / 2 + .03, 0, g, .035); box(t, h, d, mm, w / 2 - t / 2, h / 2 + .03, 0, g, .035);
      [[-.72, -.3], [.72, -.3], [-.72, .3], [.72, .3]].forEach(([x, z]) => sph2(.045, mat.steel, x, .02, z, g, 1, .8, 1, 10));
      const water = box(w - 2 * t, .02, d - 2 * t, M(0x9fd3ee, { roughness: .05, transparent: true, opacity: .7 }), 0, .4, 0, g); water.castShadow = false;
      const foam = group(0, .41, 0, g); const fm = M(0xffffff, { roughness: 1 }), r = rnd(5);
      for (let i = 0; i < 26; i++) sph2(.04 + r() * .05, fm, (r() - .5) * 1.35, 0, (r() - .5) * .5, foam, 1, .55, 1, 10);
      ud.water = water; ud.foam = foam; water.visible = foam.visible = false;
      cyl(.02, .02, .22, mat.steel, -w / 2 + .14, .66, -d / 2 + .05, g, 8); box(.03, .03, .14, mat.steel, -w / 2 + .14, .76, -d / 2 + .11, g);
      const duck = group(.55, .6, .3, g); sph2(.05, M(0xf2c230, { roughness: .5 }), 0, 0, 0, duck, 1.2, .8, 1, 12); sph2(.032, M(0xf2c230, { roughness: .5 }), 0, .05, .03, duck, 1, 1, 1, 10); sph2(.012, M(0xe2672f), 0, .05, .065, duck, 1.4, .6, 1, 8);
      ud.duck = duck;
    } },
  washbasin: { name: 'Lavabo con espejo', col: '#f6f4ef', mo: { roughness: .3 }, fp: [.62, .46, 0, 0],
    build(g, mm, ud) {
      box(.58, .6, .4, mat.woodL, 0, .3, -.02, g, .02); box(.012, .5, .005, mat.wood, 0, .3, .183, g);
      box(.62, .12, .46, mm, 0, .66, 0, g, .04); box(.44, .012, .28, M(0xdfe7ec, { roughness: .2 }), 0, .722, .03, g);
      cyl(.014, .014, .14, mat.steel, 0, .78, -.15, g, 8); box(.02, .02, .09, mat.steel, 0, .845, -.11, g);
      cyl(.035, .03, .09, M(0x3f6e8c), .22, .765, -.12, g, 12); box(.008, .12, .008, M(0xe2672f), .21, .83, -.12, g); box(.008, .12, .008, M(0x4d6b3c), .235, .83, -.11, g);
      const wp = group(0, 0, 0, g); ud.wallParts = wp; // hidden while the wall behind is cut down
      box(.56, .72, .03, mat.black, 0, 1.45, -.215, wp, .012);
      const mir = new THREE.Mesh(new THREE.PlaneGeometry(.5, .66), new THREE.MeshStandardMaterial({ color: 0xdfe7ec, metalness: .9, roughness: .08 })); mir.position.set(0, 1.45, -.198); wp.add(mir);
      box(.06, .3, .05, mat.steel, .38, 1.1, -.2, wp); box(.18, .34, .04, M(0xe8a7b5, { roughness: 1 }), .38, .92, -.17, wp, .02);
    } },
  bathMat: { name: 'Alfombrilla', col: '#9cc3d5', mo: { roughness: 1 }, fp: [.95, .6, 0, 0], floor: true,
    build(g, mm) {
      const r = box(.95, .02, .6, mm, 0, .01, 0, g, .008); r.castShadow = false;
      for (let i = -2; i <= 2; i++) { const l = box(.9, .022, .03, mat.white, 0, .011, i * .1, g); l.castShadow = false; }
    } },
  rug: { name: 'Alfombra', col: '#191919', mo: { roughness: 1 }, fp: [3.1, 2.2, 0, 0], floor: true,
    build(g, mm) {
      const r = box(3.1, .015, 2.2, mm, 0, .008, 0, g); r.castShadow = false;
      [-.6, .6].forEach(x => { const l = box(.02, .016, 2.2, mat.line, x, .01, 0, g); l.castShadow = false; });
      const ln = box(3.1, .016, .02, mat.line, 0, .01, .6, g); ln.castShadow = false;
    } },
  rugRound: { name: 'Alfombra redonda', col: '#c8b89a', mo: { roughness: 1 }, fp: [2, 2, 0, 0], floor: true,
    build(g, mm) {
      const r = cyl(1, 1, .015, mm, 0, .008, 0, g, 64); r.castShadow = false;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(.8, .012, 4, 64), mat.line); ring.rotation.x = Math.PI / 2; ring.position.y = .017; g.add(ring);
    } }
};
const CATALOG = ['bed', 'desk', 'wardrobe', 'tv', 'kitchen', 'fridge', 'dining', 'bathtub', 'washbasin', 'sofa', 'armchair', 'beanbag', 'table', 'sideTable', 'shelf', 'credenza', 'lamp', 'plant', 'cactus', 'tree', 'rug', 'rugRound', 'bathMat'];
const ITEM_SW = ['#1d1d1d', '#2a2a2a', '#5a3a28', '#8a6145', '#c9a77c', '#d8d2c8', '#f6f4ef', '#c8352b', '#e2672f', '#e9b949', '#4d6b3c', '#2f5a3a', '#3f6e8c', '#8b6fa8', '#d98fa0'];
const WALL_SW = ['#e9e6e1', '#f5f3ef', '#efe3cf', '#e6d9d6', '#dfe7e1', '#d9e2ec', '#c9c4bb', '#7d8b80', '#3a3a3c'];
const FLOOR_SW = ['#cfccc6', '#e6dccb', '#d8b98f', '#b8946c', '#8a6145', '#5a4636', '#9aa3a8', '#4a4a4c'];
const FLOOR_T = [['liso', 'Liso'], ['madera', 'Madera'], ['baldosa', 'Baldosa']];

/* ---------- room layout (saved in this browser) ---------- */
const ROOM_SAVE = 'pom.room.v1';
const SURF_DEFAULT = () => ({
  dorm: { wall: '#e9e6e1', floor: '#cfccc6', floorT: 'liso' }, salon: { wall: '#efe3cf', floor: '#d8b98f', floorT: 'madera' },
  cocina: { wall: '#f5f3ef', floor: '#e6dccb', floorT: 'baldosa' }, bano: { wall: '#d9e2ec', floor: '#f5f3ef', floorT: 'baldosa' } });
const HOUSE_ITEMS = () => [
  // salón
  { t: 'tv', x: -.6, z: 3.32, r: 0 }, { t: 'rug', x: -.6, z: 4.55, r: 0 }, { t: 'table', x: -.6, z: 4.3, r: 0 }, { t: 'sofa', x: -.6, z: 5.55, r: Math.PI },
  { t: 'shelf', x: -2.8, z: 4.4, r: Math.PI / 2 }, { t: 'armchair', x: -2.25, z: 7.05, r: 1.1 }, { t: 'lamp', x: -2.7, z: 6.2, r: 0 },
  { t: 'tree', x: 2.3, z: 7.35, r: 0 }, { t: 'plant', x: -2.65, z: 3.35, r: 0 },
  // cocina
  { t: 'kitchen', x: 5.6, z: -2.65, r: 0 }, { t: 'fridge', x: 7.55, z: -2.6, r: 0 }, { t: 'dining', x: 5.6, z: .55, r: 0 }, { t: 'cactus', x: 3.4, z: -2.7, r: 0 },
  // baño
  { t: 'bathtub', x: 6.45, z: 3.5, r: 0 }, { t: 'washbasin', x: 3.33, z: 6.7, r: Math.PI / 2 }, { t: 'bathMat', x: 6.45, z: 4.45, r: 0 }, { t: 'plant', x: 7.6, z: 7.55, r: 0 }];
const ROOM_DEFAULT = () => ({ surf: SURF_DEFAULT(), wardV: 1, houseV: 1, items: [
  { t: 'rugRound', x: .4, z: .9, r: 0 }, ...HOUSE_ITEMS().filter(i => TYPES[i.t].floor),
  { t: 'wardrobe', x: -2.68, z: -.45, r: Math.PI / 2 },
  { t: 'bed', x: -.75, z: -2, r: 0 }, { t: 'desk', x: -2.52, z: .9, r: 0 }, { t: 'beanbag', x: .55, z: 1.05, r: -.5 },
  { t: 'lamp', x: 1.85, z: .35, r: 0 }, { t: 'credenza', x: 1.9, z: -2.72, r: 0 }, { t: 'plant', x: 2.6, z: -1.75, r: 0 },
  ...HOUSE_ITEMS().filter(i => !TYPES[i.t].floor)] });
let room = ROOM_DEFAULT();
try { const raw = localStorage.getItem(ROOM_SAVE); if (raw) { const p = JSON.parse(raw); if (p && Array.isArray(p.items)) {
  room = { ...ROOM_DEFAULT(), wardV: 0, houseV: 0, ...p, items: p.items.filter(i => TYPES[i.t]) };
  room.surf = { ...SURF_DEFAULT(), ...(p.surf || {}) };
  if (!p.surf && p.wall) room.surf.dorm = { wall: p.wall, floor: p.floor || '#cfccc6', floorT: p.floorT || 'liso' }; // saved before the house existed
} } } catch (e) {}
function saveRoom() { try { const { wall, floor, floorT, ...rest } = room; localStorage.setItem(ROOM_SAVE, JSON.stringify({ ...rest, items: room.items.map(({ t, x, z, r, c }) => ({ t, x, z, r, c })) })); } catch (e) {} }

function floorTex(kind) {
  if (kind === 'liso') return null;
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'), r = rnd(11);
  x.fillStyle = '#fff'; x.fillRect(0, 0, 512, 512);
  if (kind === 'madera') {
    const rows = 10, h = 512 / rows;
    for (let i = 0; i < rows; i++) {
      let off = -r() * 400;
      while (off < 512) {
        const w = 280 + r() * 240, v = 206 + r() * 26 | 0;
        x.fillStyle = `rgb(${v},${v - 4},${v - 10})`; x.fillRect(off, i * h, w, h);
        x.strokeStyle = 'rgba(80,50,20,.07)'; x.lineWidth = 1.2;
        for (let k = 0; k < 6; k++) { x.beginPath(); const yy = i * h + 4 + r() * (h - 8); x.moveTo(off, yy); x.bezierCurveTo(off + w * .3, yy + 2, off + w * .6, yy - 2, off + w, yy + r() * 2); x.stroke(); }
        x.fillStyle = 'rgba(0,0,0,.16)'; x.fillRect(off, i * h, 1.5, h); off += w;
      }
      x.fillStyle = 'rgba(0,0,0,.2)'; x.fillRect(0, i * h, 512, 1.5);
    }
  } else {
    const n = 6, s = 512 / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = 222 + r() * 30 | 0; x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(i * s, j * s, s, s); }
    x.fillStyle = 'rgba(0,0,0,.35)'; for (let i = 0; i <= n; i++) { x.fillRect(i * s - 2, 0, 4, 512); x.fillRect(0, i * s - 2, 512, 4); }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); t.anisotropy = 4; return t;
}
const floorTexCache = {};
function applySurfaces() {
  for (const r of ROOMS) {
    const sf = room.surf[r.id]; r.wall.color.set(sf.wall); r.floor.color.set(sf.floor);
    const k = sf.floorT || 'liso'; if (!(k in floorTexCache)) floorTexCache[k] = floorTex(k);
    r.floor.map = floorTexCache[k]; r.floor.needsUpdate = true;
  }
}

let itemSeq = 1;
function makeItem(it) {
  const T = TYPES[it.t]; it.id ??= itemSeq++;
  if (it.g) disposeItem(it);
  const g = new THREE.Group(); g.position.set(it.x, T.floor ? room.items.filter(i => TYPES[i.t].floor).indexOf(it) * .002 : 0, it.z); g.rotation.y = it.r;
  const mm = M(it.c || T.col, T.mo || {}); const ud = { mm };
  T.build(g, mm, ud);
  g.traverse(o => { if (o.isMesh && T.floor) o.castShadow = false; });
  g.userData = { item: it, pick: T.pick || null, ...ud };
  itemsRoot.add(g); it.g = g; return g;
}
function disposeItem(it) {
  if (!it.g) return;
  it.g.traverse(o => { if (o.geometry) o.geometry.dispose(); });
  it.g.userData.mm?.dispose(); itemsRoot.remove(it.g); it.g = null;
}
function syncLampShadows() { let first = true; for (const it of room.items) { const l = it.g?.userData.light; if (l) { l.castShadow = first; first = false; } } }
const itemsOf = t => room.items.filter(i => i.t === t && i.g);
const localToWorld = (it, lx, lz) => { const c = Math.cos(it.r), s = Math.sin(it.r); return V(it.x + lx * c + lz * s, 0, it.z - lx * s + lz * c); };

/* ---------- walk grid & path finding ---------- */
const GC = .05, GN = Math.round((HX1 - HX0) / GC), INF = .1;
const blocked = new Uint8Array(GN * GN);
const ci = v => Math.max(0, Math.min(GN - 1, Math.floor((v - HX0) / GC)));
const cellX = i => HX0 + (i + .5) * GC;
function footprintCells(it, inflate, fn) {
  const [w, d, cx, cz] = TYPES[it.t].fp, hw = w / 2 + inflate, hd = d / 2 + inflate, c = Math.cos(it.r), s = Math.sin(it.r);
  const R = Math.hypot(hw + Math.abs(cx), hd + Math.abs(cz));
  for (let i = ci(it.x - R); i <= ci(it.x + R); i++) for (let j = ci(it.z - R); j <= ci(it.z + R); j++) {
    const dx = cellX(i) - it.x, dz = cellX(j) - it.z, lx = dx * c - dz * s, lz = dx * s + dz * c;
    if (Math.abs(lx - cx) < hw && Math.abs(lz - cz) < hd) fn(i, j);
  }
}
const inDoor = (v, d) => v > d[0] + .12 && v < d[1] - .12;
function wallCell(x, z) {
  if (x < HX0 + .2 || z < HZ0 + .2 || x > HX1 - .16 || z > HZ1 - .16) return true;
  const W = .07 + .16;
  if (Math.abs(x - MID) < W) { if (z < MID ? !inDoor(z, DOORS.p1) : !inDoor(z, DOORS.p3)) return true; }
  if (Math.abs(z - MID) < W) { if (x < MID ? !inDoor(x, DOORS.p2) : true) return true; }
  return false;
}
function rebuildGrid() {
  blocked.fill(0);
  for (let i = 0; i < GN; i++) for (let j = 0; j < GN; j++) if (wallCell(cellX(i), cellX(j))) blocked[i * GN + j] = 1;
  for (const it of room.items) if (!TYPES[it.t].floor) footprintCells(it, INF, (i, j) => blocked[i * GN + j] = 1);
}
const free = (i, j) => i >= 0 && j >= 0 && i < GN && j < GN && !blocked[i * GN + j];
function nearestFree(i, j, clear = 0) {
  const ok = (a, b) => { if (!free(a, b)) return false; if (!clear) return true; const n = Math.ceil(clear / GC); for (let k = 0; k < 8; k++) { const an = k / 8 * Math.PI * 2; if (!free(a + Math.round(Math.cos(an) * n), b + Math.round(Math.sin(an) * n))) return false; } return true; };
  if (ok(i, j)) return [i, j];
  for (let r = 1; r < GN; r++) { let best = null, bd = 1e9;
    for (let a = -r; a <= r; a++) for (const [x, y] of [[i + a, j - r], [i + a, j + r], [i - r, j + a], [i + r, j + a]]) if (ok(x, y)) { const d = (x - i) ** 2 + (y - j) ** 2; if (d < bd) { bd = d; best = [x, y]; } }
    if (best) return best; }
  return [i, j];
}
function los(a, b) {
  const d = Math.hypot(b.x - a.x, b.z - a.z), n = Math.ceil(d / (GC * .5));
  for (let k = 1; k < n; k++) { const t = k / n; if (!free(ci(a.x + (b.x - a.x) * t), ci(a.z + (b.z - a.z) * t))) return false; }
  return true;
}
function findPath(from, to) {
  let [si, sj] = [ci(from.x), ci(from.z)], [gi, gj] = [ci(to.x), ci(to.z)];
  const goalFree = free(gi, gj);
  if (!free(si, sj)) [si, sj] = nearestFree(si, sj);
  if (!goalFree) [gi, gj] = nearestFree(gi, gj);
  const N = GN * GN, gs = new Float32Array(N).fill(Infinity), par = new Int32Array(N).fill(-1), closed = new Uint8Array(N);
  const heap = [], push = (k, f) => { heap.push([f, k]); let i = heap.length - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top[1]; };
  const s = si * GN + sj, goal = gi * GN + gj, hz = (i, j) => Math.hypot(i - gi, j - gj);
  gs[s] = 0; push(s, hz(si, sj)); let found = false;
  while (heap.length) {
    const k = pop(); if (closed[k]) continue; closed[k] = 1; if (k === goal) { found = true; break; }
    const i = k / GN | 0, j = k % GN;
    for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) {
      if (!di && !dj) continue; const a = i + di, b = j + dj; if (!free(a, b)) continue;
      if (di && dj && (!free(i + di, j) || !free(i, j + dj))) continue;
      const nk = a * GN + b, ng = gs[k] + (di && dj ? 1.4142 : 1);
      if (ng < gs[nk]) { gs[nk] = ng; par[nk] = k; push(nk, ng + hz(a, b)); }
    }
  }
  const end = goalFree ? to.clone().setY(0) : V(cellX(gi), 0, cellX(gj));
  if (!found) return [end];
  const pts = []; for (let k = goal; k !== -1; k = par[k]) pts.push(V(cellX(k / GN | 0), 0, cellX(k % GN)));
  pts.reverse(); pts[pts.length - 1] = end;
  const out = []; let cur = from.clone().setY(0), idx = 0;
  if (!free(ci(cur.x), ci(cur.z))) { cur = pts[0]; out.push(cur); idx = 1; }
  while (idx < pts.length) { let far = idx; for (let k = pts.length - 1; k > idx; k--) if (los(cur, pts[k])) { far = k; break; } cur = pts[far]; out.push(cur); idx = far + 1; }
  return out;
}

/* ---------- where Pom does each thing ---------- */
const SPOTS = {};
// each activity: furniture that can host it (in order), the room it belongs in, and a floor spot if none exists
const ACTS = {
  wardrobe: { chain: ['wardrobe'], room: 'dorm', floor: ['pose', .3, 2.1, 0] },
  bed: { chain: ['bed'], room: 'dorm', floor: ['sleep', -.8, -1.9, .05] },
  desk: { chain: ['desk', 'armchair', 'sofa:1', 'beanbag'], room: 'dorm', floor: ['sit', -1.6, .9, 0] },
  sofa: { chain: ['sofa', 'beanbag', 'armchair'], room: 'salon', floor: ['sit', -.6, 5.4, 0] },
  read: { chain: ['armchair', 'sofa:1', 'beanbag'], room: 'salon', floor: ['read', -1.8, 6.8, 0] },
  tv: { chain: ['sofa', 'beanbag', 'armchair'], room: 'salon', near: 'tv', floor: ['sit', -.6, 5.2, 0] },
  records: { chain: ['credenza'], room: 'dorm', floor: ['listen', 1.6, -2.1, 0] },
  plant: { chain: ['plant', 'cactus'], room: 'dorm', floor: ['stand', 2, -1.6, 0] },
  cook: { chain: ['kitchen'], room: 'cocina', floor: ['cook', 4.8, -1.9, 0] },
  feed: { chain: ['dining'], room: 'cocina', floor: ['eat', 5.6, .3, 0] },
  bath: { chain: ['bathtub'], room: 'bano', floor: ['bath', 5.8, 5.8, .05] }
};
function floorSpot(x, z, rot, pose, y = 0, clear = .2) {
  const [i, j] = nearestFree(ci(x), ci(z), clear); const p = V(cellX(i), y, cellX(j));
  return { pos: p, rot, pose, app: p.clone().setY(0), item: null };
}
function computeSpots() {
  const sp = {};
  for (const act in ACTS) {
    const cfg = ACTS[act], nearIt = cfg.near && itemsOf(cfg.near)[0], pref = nearIt ? roomAt(nearIt.x, nearIt.z).id : cfg.room;
    for (const ref of cfg.chain) {
      const [t, n] = ref.split(':'); const def = TYPES[t].spots?.[+(n || 0)]; if (!def) continue;
      const all = itemsOf(t); const it = all.find(i => roomAt(i.x, i.z).id === pref) || all[0]; if (!it) continue;
      const w = localToWorld(it, def.p[0], def.p[2]);
      sp[act] = { pos: V(w.x, def.p[1], w.z), rot: it.r + def.r, pose: def.pose, app: def.app ? localToWorld(it, def.app[0], def.app[1]) : w.clone(), item: it };
      if (def.prop) sp[act].prop = localToWorld(it, def.prop[0], def.prop[2]).setY(def.prop[1]);
      break;
    }
    if (!sp[act]) { const [pose, x, z, y] = cfg.floor; sp[act] = floorSpot(x, z, 0, pose, y, .25); if (act === 'feed') sp[act].prop = sp[act].pos.clone().setY(0).add(V(0, 0, .35)); }
  }
  sp.sun = floorSpot(1.05, -1.55, .35, 'sun');
  sp.awake = sp.sofa;
  const pl = floorSpot(1.75, 6.55, 0, 'stand', 0, .5);
  sp.play = { ...pl, pose: 'play' };
  sp.studio = { ...floorSpot(.3, 2.1, 0, 'stand', 0, .5), pose: 'pose' };
  for (const k in SPOTS) delete SPOTS[k];
  Object.assign(SPOTS, sp);
}
function buildRoom() {
  for (const it of room.items) disposeItem(it);
  itemsRoot.clear();
  applySurfaces();
  for (const it of room.items) makeItem(it);
  syncLampShadows(); rebuildGrid(); computeSpots();
}
buildRoom();
