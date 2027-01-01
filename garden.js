// Flower Doku - My Garden: a pannable canvas world with plantable soil, movable things and visitors
const Garden = (() => {
  const ZW = 1300, ZH = 1050, TOP = -330, GS = 1.3;
  // zones open in this order: centre, right, left, below, below right, below left
  const ZONES = [[0, 0], [1, 0], [-1, 0], [0, 1], [1, 1], [-1, 1]].map(([c, r], i) => ({ i, x: c * ZW, y: r * ZH, r, cx: c * ZW + 650, cy: r ? r * ZH + 510 : 760 }));
  const NEED = [0, 7, 9, 12, 15, 19];
  const flowers = () => S.inv.filter(i => i.k === 'flower').length;
  const zonesFor = n => NEED.filter(v => n >= v).length;
  const BEDS = [], PONDS = [];
  for (const z of ZONES) [[-385, -200], [385, -200], [-385, 170], [385, 170]].forEach(([dx, dy], b) => {
    if ((z.i === 1 && b === 3) || (z.i === 5 && b === 0)) PONDS.push({ z: z.i, x: z.cx + dx, y: z.cy + dy });
    else BEDS.push({ id: z.i * 4 + b, z: z.i, x: z.cx + dx, y: z.cy + dy });
  });
  BEDS.forEach((b, i) => b.n = i);
  const bedOf = id => BEDS.find(b => b.id === id), flowerIn = id => S.inv.find(i => i.bed === id);
  const open = z => z < S.zones, zoneAt = (x, y) => ZONES.find(z => x >= z.x && x < z.x + ZW && y >= (z.r ? z.y : TOP) && y < z.y + ZH);
  const pos = it => it.bed != null ? bedOf(it.bed) : it, placed = it => it.bed != null || it.x != null;

  let cv, g, W = 0, H = 0, D = 1, on = false, raf = 0, last = 0, now = 0, cam = { x: 650, y: 560, z: .62 }, sel = null, edit = false, show = false, drag = null, people = [], poofs = [], grounds = {}, groundS = '', glide = null, trail = [], tipT = 0, crewT = 0, told = false;
  const ptr = new Map(); let pinch = null, held = null; const grown = new Map(), lastS = new Map(); let drops = [];

  /* ---- sprites: SVG strings rasterised once ---- */
  const SP = new Map();
  function sprite(key, vb, make, sc = 2) {
    let s = SP.get(key);
    if (!s) {
      s = { vb, c: null }; SP.set(key, s); if (SP.size > 230) SP.delete(SP.keys().next().value);
      const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = vb[2] * sc; c.height = vb[3] * sc; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); s.c = c; };
      im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${vb[2] * sc}" height="${vb[3] * sc}" viewBox="${vb.join(' ')}">${make()}</svg>`);
    }
    return s;
  }
  const put = (s, x, y, k = 1, f = 0) => { if (!s.c) return; if (f) { g.save(); g.translate(x, y); g.scale(-k, k); g.drawImage(s.c, s.vb[0], s.vb[1], s.vb[2], s.vb[3]); g.restore(); } else g.drawImage(s.c, x + s.vb[0] * k, y + s.vb[1] * k, s.vb[2] * k, s.vb[3] * k); };
  const itSprite = it => { const [w, h] = itemBox(it); return sprite(it.t + it.c.join(), [-w / 2 - 8, -h - 6, w + 16, h + 40], () => itemArt(it)); };

  /* ---- scenery that belongs to a zone ---- */
  const LIGHTS = [], DECOR = []; let seasonTree, snowCap;
  { const r = Puzzle.rng(77), ways = ['#ffc3d3', '#ffd0dc', '#ffb5c9'];
    const treeS = c => ['cherry', [-133, -276, 266, 310], c, () => ITEMS.tree.cherry[2](c, '#d9a07a')];
    const hedge = ['hedge', [-128, -78, 256, 96], '', () => E(0, 2, 122, 10, 'rgba(60,40,70,.16)') + (() => { let o = '', q = Puzzle.rng(5); const pts = []; for (let i = 0; i < 9; i++) pts.push([-100 + i * 25, -46 - (i % 2) * 8, 21]); for (let i = 0; i < 8; i++) pts.push([-88 + i * 25, -18, 20]); const s = '#3f9a97'; pts.forEach(p => o += C(...p, '#6cc9b8', s, 5)); o += R(-104, -46, 208, 36, 12, '#6cc9b8'); pts.forEach((p, i) => o += C(p[0], p[1], p[2] - 1, i < 9 ? '#7fd6c2' : '#62bfb1')); for (let i = 0; i < 9; i++) o += posy(i % 3 ? '#ffd3e6' : '#fff')(-98 + q() * 196, -56 + q() * 44); return o; })()];
    const bush = ['bush', [-60, -76, 120, 92], '', () => sdw(48, 11) + cloudCrown(0, -34, 36, '#8edba0', posy('#fff3b0'))];
    const tulips = ['tulips', [-80, -90, 160, 110], '', () => sdw(66, 13) + times(9, i => T(`translate(${-56 + i * 14} ${i % 2 ? -4 : -16}) scale(.52)`, plant('tulip', ['#ff9ec4', '#ffd64a', '#ff9a70', '#c6b2ff'][i % 4], '#ffe27a')))];
    seasonTree = i => treeS(LOOK[season()].trees[i]); snowCap = () => ['snowcap', [-128, -78, 256, 40], '', () => times(9, i => E(-100 + i * 25, -66 - (i % 2) * 8, 17, 9, '#fff', '#d5e3ee', 2))];
    const post = ['post', [-34, -188, 68, 200], '', () => ITEMS.furniture.lamp[2]('#6f7396', '#ffe9a8')];
    const pathL = ['pathL', [-20, -50, 40, 60], '', () => sdw(12, 4) + R(-3, -24, 6, 25, 2, '#6f7396', '#3f4263', 2) + P('M-10 -24L-8 -38H8L10 -24Z', '#ffe9a8', '#3f4263', 2.2) + P('M-14 -37Q0 -50 14 -37Z', '#6f7396', '#3f4263', 2.2)];
    const shroom = ['shroom', [-42, -58, 84, 68], '', () => sdw(30, 7) + [[-16, 0, .8], [16, 2, .7], [0, 0, 1.15]].map(([x, y, k]) => T(`translate(${x} ${y}) scale(${k})`, P('M-6 0Q-4 -14 -5 -22H5Q4 -14 6 0Z', '#f3fffb', '#4f8f95', 2.4) + P('M-19 -20Q-15 -42 0 -42Q15 -42 19 -20Q0 -14 -19 -20Z', '#7fe0d4', '#3a7f86', 2.6) + C(-7, -30, 3, '#eafffb') + C(6, -33, 2.4, '#eafffb') + C(9, -24, 2, '#eafffb'))).join('')];
    const bulbs = ['bulbs', [-128, -82, 256, 60], '', () => L('M-112 -66Q-75 -40 -38 -64Q0 -38 38 -64Q75 -40 112 -66', '#5a6a72', 2.4) + [[-94, -55], [-75, -51], [-56, -54], [-19, -54], [0, -51], [19, -54], [56, -54], [75, -51], [94, -55]].map(([x, y], i) => E(x, y + 6, 4.6, 6.4, ['#ff9fb8', '#ffe08a', '#9fdcff'][i % 3], '#6b5a68', 1.6) + C(x - 1.4, y + 4, 1.4, '#fff')).join('')];
    const add = (z, x, y, d, k = 1) => { DECOR.push({ z, x, y, d, k }); if (typeof d === 'string') LIGHTS.push({ z, x, y: y - 165 * k, r: 190, c: '#ffc4d6', a: .5, h: 0 }); };
    for (const z of ZONES) {
      if (!z.r) for (let i = 0; i < 9; i++) { const x = z.x + 75 + i * 144 + r() * 30 - 15; if (z.i === 0 && Math.abs(x - 650) < 230) continue; add(z.i, x, 25 + r() * 60, 't' + i % 3, .85 + r() * .25); }
      else add(z.i, z.x + 1190, z.y + 1000, 't' + z.i % 3, .9), add(z.i, z.x + 110, z.y + 1000, 't1', .95);
      const hy = z.cy - 325; for (const x of [170, 410, 890, 1130]) if (z.i || Math.abs(x) > 0) add(z.i, z.x + x, hy, hedge);
      add(z.i, z.cx - 175, z.cy + 262, bush, .9); add(z.i, z.cx + 185, z.cy + 268, bush); add(z.i, z.cx + 112, z.cy - 232, tulips, .72);
      // fixed lights: tall lamps round the plaza, path lanterns, bulbs on hedges and trees, glowing mushrooms
      const lit = (x, y, d, k, up, r, c, a, h) => { add(z.i, x, y, d, k); LIGHTS.push({ z: z.i, x, y: y - up, r, c, a, h }); };
      for (const [dx, dy] of [[-158, -122], [158, -122], [-158, 140], [158, 140]]) lit(z.cx + dx, z.cy + dy, post, .92, 136, 300, '#ffcf86', .95, 90);
      for (const dx of [-560, -430, -300, 300, 430, 560]) lit(z.cx + dx, z.cy + (dx / 10 % 2 ? 62 : -48), pathL, 1, 30, 150, '#ffd79a', .8, 34);
      for (const dy of z.r ? [-400, -290, 300, 400] : [-290, -215, 262]) for (const s of [-1, 1]) lit(z.cx + s * 62, z.cy + dy, pathL, 1, 30, 150, '#ffd79a', .8, 34);
      for (const x of [170, 410, 890, 1130]) { add(z.i, z.x + x, hy + .5, bulbs); ['#ff9fb8', '#ffe08a', '#9fdcff'].forEach((c, i) => LIGHTS.push({ z: z.i, x: z.x + x - 78 + i * 78, y: hy - 46, r: 120, c, a: .62, h: 42 })); }
      for (const [x, y] of [[z.x + 62, z.cy + 128], [z.x + 1238, z.cy - 62], [z.x + 1232, z.cy + 262]]) lit(x, y, shroom, 1, 22, 170, '#8ff0e0', .8, 62);
    }
  }
  function paintGround(z) {
    const c = document.createElement('canvas'), y0 = z.r ? z.y : TOP, h = z.r ? ZH : ZH - TOP; c.width = ZW * GS; c.height = h * GS;
    const q = c.getContext('2d'), r = Puzzle.rng(11 + z.i), Q = LOOK[season()], snow = season() === 'winter'; q.scale(GS, GS); q.translate(-z.x, -y0); q.lineJoin = q.lineCap = 'round';
    const ell = (x, y, a, b, f, s, w = 3, t = 0) => { q.beginPath(); q.ellipse(x, y, a, b, t, 0, 7); if (f) { q.fillStyle = f; q.fill(); } if (s) { q.strokeStyle = s; q.lineWidth = w; q.stroke(); } };
    const rr = (x, y, w, h, k) => { q.beginPath(); q.moveTo(x + k, y); q.arcTo(x + w, y, x + w, y + h, k); q.arcTo(x + w, y + h, x, y + h, k); q.arcTo(x, y + h, x, y, k); q.arcTo(x, y, x + w, y, k); q.closePath(); };
    if (!z.r) {
      const s = q.createLinearGradient(0, TOP, 0, 0); s.addColorStop(0, Q.sky[0]); s.addColorStop(.6, Q.sky[1]); s.addColorStop(1, Q.sky[2]); q.fillStyle = s; q.fillRect(z.x, TOP, ZW, -TOP + 10);
      for (const [hh, col, a] of [[-150, '#d9d2f5', 90], [-95, Q.spot[0], 60]]) { q.fillStyle = col; q.beginPath(); q.moveTo(z.x, 20); for (let x = z.x; x <= z.x + ZW; x += 20) q.lineTo(x, hh + Math.sin(x / 210 + a) * a * .5 + Math.sin(x / 97) * 14); q.lineTo(z.x + ZW, 20); q.fill(); }
      const R2 = Puzzle.rng(3); for (let x = -1360; x < 2700; x += 52) { const a = 44 + R2() * 26, yy = -28 - R2() * 34; if (x > z.x - 90 && x < z.x + ZW + 90) ell(x, yy, a, a * .92, Q.back[R2() * 3 | 0], Q.line, 3); else R2(); }
    }
    const gr = q.createLinearGradient(0, 0, 0, 2 * ZH); gr.addColorStop(0, Q.grass[0]); gr.addColorStop(.35, Q.grass[1]); gr.addColorStop(1, Q.grass[2]); q.fillStyle = gr; q.fillRect(z.x, z.r ? z.y : -4, ZW, ZH + 4);
    for (let i = 0; i < 26; i++) { q.globalAlpha = snow ? .75 : .35; ell(z.x + 90 + r() * (ZW - 180), (z.r ? z.y : 0) + 60 + r() * (ZH - 120), 50 + r() * 70, 18 + r() * 22, Q.spot[i % 2 ? 0 : 1]); q.globalAlpha = 1; }
    // paths, shared by all zones so they meet at the borders
    const lines = []; for (const a of [760, 1560]) lines.push([[-1300, a], [-900, a + 14], [-650, a], [-200, a - 12], [0, a], [400, a + 12], [650, a], [1000, a - 12], [1300, a], [1650, a + 14], [1950, a], [2300, a - 10], [2600, a]]);
    for (const x of [-650, 650, 1950]) lines.push([[x, x === 650 ? 325 : 400], [x + 14, 540], [x, 760], [x - 14, 980], [x + 10, 1200], [x, 1560], [x + 8, 1900], [x, 2110]]);
    const trace = l => { q.beginPath(); q.moveTo(...l[0]); for (let i = 1; i < l.length; i++) { const [x0, y0] = l[i - 1], [x1, y1] = l[i], v = Math.abs(y1 - y0) > Math.abs(x1 - x0); v ? q.bezierCurveTo(x0, (y0 + y1) / 2, x1, (y0 + y1) / 2, x1, y1) : q.bezierCurveTo((x0 + x1) / 2, y0, (x0 + x1) / 2, y1, x1, y1); } };
    for (const [w, col, k] of [[86, '#bd8a72', 182], [80, '#ffe9cf', 178], [60, '#d99f80', 164], [56, '#f9c3a0', 161]]) { q.strokeStyle = col; q.lineWidth = w; lines.forEach(l => { trace(l); q.stroke(); }); ZONES.forEach(o => ell(o.cx, o.cy, k, k * .74, col)); }
    const PR = Puzzle.rng(9), stone = (x, y) => { const a = 9 + PR() * 11, b = a * .62, t = PR() - .5; if (x > z.x - 40 && x < z.x + ZW + 40) ell(x, y, a, b, ['#f1ad8b', '#ffd7b8', '#eeb59a'][PR() * 3 | 0], '#cf9276', 2, t); else PR(); };
    for (const a of [760, 1560]) for (let x = -1280; x < 2600; x += 42) stone(x, a + (PR() - .5) * 34);
    for (const x of [-650, 650, 1950]) for (let y = 440; y < 2090; y += 40) stone(x + (PR() - .5) * 34, y);
    ZONES.forEach(o => { for (let i = 0; i < 26; i++) { const t = PR() * 6.28, d = 60 + PR() * 85; stone(o.cx + Math.cos(t) * d, o.cy + Math.sin(t) * d * .72); } });
    for (const [w, col] of [[1, 0]]) for (const o of ZONES) if (o.i === z.i) for (let i = 0; i < 40; i++) { const t = i * Math.PI / 20, x = Math.cos(t) * 171, y = Math.sin(t) * 171 * .74; if (Math.abs(x) < 34 || Math.abs(y) < 32) continue; ell(o.cx + x, o.cy + y, 13, 8.5, '#fff1df', '#bd8a72', 2.5, t + 1.57); }
    for (const p of PONDS) if (p.z === z.i) { ell(p.x, p.y + 6, 196, 92, 'rgba(70,60,80,.16)'); ell(p.x, p.y, 192, 88, '#fff1df', '#b99a8b', 4); ell(p.x, p.y, 172, 72, '#7fd8e8', '#58a9bf', 4); ell(p.x - 30, p.y - 14, 110, 34, '#a6e8f0'); for (const [dx, dy, a] of [[-90, 18, 24], [70, -20, 20], [100, 26, 27], [-20, 38, 17]]) ell(p.x + dx, p.y + dy, a, a * .42, '#8ed08a', '#4b8f5c', 3); }
    for (let i = 0; i < 90; i++) { const x = z.x + 20 + r() * (ZW - 40), y = (z.r ? z.y : 110) + 20 + r() * (ZH - (z.r ? 60 : 160)); if (!grass(x, y)) continue; if (i % 3 || snow) { q.strokeStyle = Q.tuft; q.lineWidth = 2.5; q.beginPath(); q.moveTo(x - 6, y - 8); q.lineTo(x - 3, y); q.moveTo(x, y - 11); q.lineTo(x, y); q.moveTo(x + 7, y - 7); q.lineTo(x + 3, y); q.stroke(); } else { for (let k = 0; k < 5; k++) ell(x + Math.sin(k * 1.257) * 5, y + Math.cos(k * 1.257) * 4, 3.6, 3, i % 2 ? '#fff3a8' : '#fff'); ell(x, y, 2.6, 2.2, '#ffc94a'); } }
    // ivy wall along the bottom edge of the lower row
    if (z.r) for (let i = 0; i < 44; i++) { const x = z.x + i * 30 + 10; ell(x, z.y + ZH - 12, 22, 17, '#fbe6d0', '#b99a8b', 3); ell(x + 12, z.y + ZH - 24, 15, 13, i % 2 ? '#62c9a4' : '#7ddab0', '#3f9a7c', 3); }
    return c;
  }
  const inBed = (x, y, m = 0) => BEDS.find(b => ((x - b.x) / (222 + m)) ** 2 + ((y - b.y - 4) / (116 + m)) ** 2 < 1);
  const grass = (x, y) => !inBed(x, y, 14) && !PONDS.some(p => ((x - p.x) / 205) ** 2 + ((y - p.y) / 100) ** 2 < 1) && !ZONES.some(o => ((x - o.cx) / 195) ** 2 + ((y - o.cy) / 145) ** 2 < 1 || Math.abs(y - o.cy) < 62 || Math.abs(x - o.cx) < 62);
  const houseHit = (x, y) => x > 480 && x < 822 && y > 40 && y < 330;
  function okAt(it, x, y) { const z = zoneAt(x, y); return z && open(z.i) && y > 100 && !inBed(x, y) && !(x > 460 && x < 840 && y < 340) && !PONDS.some(p => ((x - p.x) / 190) ** 2 + ((y - p.y) / 86) ** 2 < 1); }
  const freeBed = () => BEDS.filter(b => open(b.z) && !flowerIn(b.id)).sort((a, b) => Math.hypot(a.x - cam.x, a.y - cam.y) - Math.hypot(b.x - cam.x, b.y - cam.y))[0];

  /* ---- visitors ---- */
  const NODES = [], link = (a, b) => { NODES[a].e.push(b); NODES[b].e.push(a); };
  for (const z of ZONES) { const { cx, cy } = z, b = NODES.length; [[0, -145], [-172, 0], [172, 0], [0, 145], [-600, 0], [600, 0], [0, z.r ? 440 : 270], [0, z.r ? -440 : -330], [-390, 0], [390, 0]].forEach(([x, y]) => NODES.push({ z: z.i, x: cx + x, y: cy + y, e: [] })); link(b, b + 1); link(b, b + 2); link(b + 3, b + 1); link(b + 3, b + 2); link(b + 1, b + 8); link(b + 8, b + 4); link(b + 2, b + 9); link(b + 9, b + 5); link(b + 3, b + 6); link(b, b + 7); }
  for (const [a, b] of [[0, 1], [2, 0], [3, 4], [5, 3]]) link(a * 10 + 5, b * 10 + 4); for (const [a, b] of [[0, 3], [1, 4], [2, 5]]) link(a * 10 + 6, b * 10 + 7);
  const CREW = [[0, 1, 2, 3, 4, 5], [6, 7], [8, 9], [10, 11], [12], [13]];
  function aim(p) { const e = NODES[p.n].e.filter(i => open(NODES[i].z)), o = e.length > 1 ? e.filter(i => i !== p.pn) : e; p.pn = p.n; p.n = pick(o); p.tx = NODES[p.n].x + (Math.random() - .5) * 50; p.ty = NODES[p.n].y + (Math.random() - .5) * 40; }
  function crowd() { ZONES.forEach(z => { if (open(z.i)) [...CREW[z.i], ...(z.i === 0 && isNight() ? [14] : [])].forEach(i => { if (!people.some(p => p.i === i)) { const n = z.i * 10 + (Math.random() * 10 | 0), p = { i, n, pn: -1, x: NODES[n].x, y: NODES[n].y, st: 'walk', t: 0, cool: 1 + Math.random() * 4, sp: 38 + Math.random() * 22, ph: Math.random() * 9, d: 1, r: 0 }; aim(p); people.push(p); } }); }); }
  const nightCrew = () => { if (isNight()) crowd(); else people = people.filter(p => p.i !== 14 || p === held); };
  const nearNode = p => { let b = 0, d = 1e9; NODES.forEach((n, i) => { const q = Math.hypot(n.x - p.x, n.y - p.y); if (open(n.z) && q < d) { d = q; b = i; } }); p.n = b; p.pn = -1; p.tx = NODES[b].x; p.ty = NODES[b].y; };
  const poof = (x, y) => { poofs.push({ x, y, t: 0 }); if (on) Snd.fx('poof'); };
  const seen = (x, y, m) => Math.abs(x - cam.x) < W / 2 / cam.z + m && Math.abs(y - cam.y) < H / 2 / cam.z + m;
  function live(dt) {
    if ((crewT -= dt) < 0) { crewT = 5; nightCrew(); if (!told && S.tales.length && !held && !drag && !edit && !show) { told = true; tellTale(); } }
    for (const p of people) {
      p.cool -= dt; p.t -= dt; p.ph += dt * (p.st === 'walk' ? 9 : 4);
      if (p.st === 'walk') { const dx = p.tx - p.x, dy = p.ty - p.y, l = Math.hypot(dx, dy); if (l < 5) { if (Math.random() < .3) { p.st = 'idle'; p.t = 1 + Math.random() * 2.5; } else aim(p); } else { p.x += dx / l * p.sp * dt; p.y += dy / l * p.sp * dt; if (Math.abs(dx) > 4) p.d = Math.sign(dx); } }
      else if (p.st === 'idle') { if (p.t < 0) { p.st = 'walk'; aim(p); } }
      else if (p.st === 'chat') { if (p.t < 0 || p.w.st !== 'chat') { p.st = 'walk'; p.cool = 7 + Math.random() * 8; p.talk = 0; } else { p.d = Math.sign(p.w.x - p.x) || 1; p.talk = (Math.floor(p.t / 1.3) % 2 === 0) === p.lead; if (p.talk) { p.m = (p.m || 0) - dt; if (p.m < 0) { p.m = .11 + Math.random() * .13 + (Math.random() < .18 ? .3 : 0); p.open = !p.open; if (p.open && seen(p.x, p.y, 0)) Snd.mumble(PEOPLE[p.i].pitch, .2 * Math.max(.25, 1 - Math.hypot(p.x - cam.x, p.y - cam.y) / 900)); } } } }
      else if (p.st === 'fly') { p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; if (!seen(p.x, p.y, 130)) { p.st = 'gone'; p.t = 2.5; } }
      else if (p.st === 'gone' && p.t < 0) { p.x = p.hx; p.y = p.hy; p.r = 0; p.st = 'idle'; p.t = 1.2; p.cool = 3; nearNode(p); poof(p.x, p.y - 45); }
    }
    for (let i = 0; i < people.length; i++) for (let j = i + 1; j < people.length; j++) { const a = people[i], b = people[j]; if (a.cool > 0 || b.cool > 0 || !/walk|idle/.test(a.st) || !/walk|idle/.test(b.st)) continue; if (Math.hypot(a.x - b.x, (a.y - b.y) * 1.6) < 115) { const l = a.x < b.x ? a : b, r = l === a ? b : a, mx = (l.x + r.x) / 2, my = (l.y + r.y) / 2; l.x = mx - 42; r.x = mx + 42; l.y = my - 2; r.y = my + 2; const t = 5 + Math.random() * 5; for (const [p, w, k] of [[l, r, true], [r, l, false]]) { p.st = 'chat'; p.w = w; p.t = t; p.lead = k; p.icon = Math.random() * 4 | 0; } } }
  }
  function drawPerson(p) {
    if (p.st === 'gone') return; const P0 = PEOPLE[p.i], hold = p === held, bob = p.st === 'walk' ? Math.abs(Math.sin(p.ph)) * 5 : p.talk ? Math.abs(Math.sin(p.ph * 2)) * 3 : Math.sin(p.ph * .6) * 1.2, mood = p.st === 'fly' ? 'ouch' : hold ? 'talk' : p.talk && p.open ? 'talk' : Math.sin(p.ph * .7 + p.i) > .985 ? 'blink' : '';
    const s = sprite('p' + p.i + mood, [-58, -146, 116, 156], () => personArt(P0, mood), 2.4);
    g.save(); g.translate(p.x, p.y);
    if (p.st !== 'fly' && !hold) { g.fillStyle = 'rgba(60,40,70,.2)'; g.beginPath(); g.ellipse(0, 6, 24, 8, 0, 0, 7); g.fill(); }
    if (p.r) { g.translate(0, -55); g.rotate(p.r); g.translate(0, 55); }
    const c = P0.skin, o = sh(c, -.45), sw = Math.sin(p.ph) * 6; const blob = (x, y, a, b, f, k) => { g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fillStyle = f; g.fill(); g.strokeStyle = k; g.lineWidth = 2.6; g.stroke(); };
    const wk = p.st === 'walk' ? Math.sin(p.ph) * 4 : 0; blob(-9, 3 + Math.min(0, wk), 7.5, 5, '#6a5060', '#432f3d'); blob(9, 3 + Math.min(0, -wk), 7.5, 5, '#6a5060', '#432f3d');
    put(s, 0, -bob, 1, p.d < 0);
    const up = hold || p.st === 'fly' ? -46 + Math.sin(now * 22) * 9 : p.talk ? -28 + Math.sin(p.ph * 2) * 7 : -16; blob(-30, up - bob + (p.talk ? 0 : sw * .5), 6.5, 6.5, c, o); blob(30, (p.talk ? up : up - sw * .5) - bob, 6.5, 6.5, c, o);
    g.restore();
  }
  function bubble(p) { if (p.st !== 'chat' || !p.talk) return; const x = p.x, y = p.y - 142 + Math.sin(now * 5) * 2; g.save(); g.translate(x, y); g.fillStyle = '#fff'; g.strokeStyle = '#8a6a7a'; g.lineWidth = 3; g.beginPath(); g.moveTo(-6, 17); g.lineTo(0, 30); g.lineTo(9, 17); g.ellipse(0, 0, 34, 21, 0, 1.2, 1.9 + 6.28 - .1, false); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.fillRect(-5, 12, 13, 8);
    const k = (p.icon + Math.floor(p.t / 1.3)) % 4; g.lineWidth = 3.4; g.lineCap = 'round'; if (k === 0) { g.fillStyle = '#ef5a7a'; g.beginPath(); g.moveTo(0, 11); g.bezierCurveTo(-20, -3, -11, -15, 0, -6); g.bezierCurveTo(11, -15, 20, -3, 0, 11); g.fill(); } else if (k === 1) for (let i = 0; i < 3; i++) { g.fillStyle = '#8a6a7a'; g.beginPath(); g.arc(-13 + i * 13, Math.sin(now * 8 + i) * 3, 4, 0, 7); g.fill(); } else if (k === 2) { const f = sprite('bf', [-52, -52, 104, 104], () => head('daisy', '#ffb3d0', '#ffc94a')); put(f, 0, 0, .3); } else { g.strokeStyle = '#6f8fd8'; g.fillStyle = '#6f8fd8'; g.beginPath(); g.moveTo(-3, 7); g.lineTo(-3, -11); g.lineTo(9, -8); g.stroke(); g.beginPath(); g.ellipse(-7, 8, 5, 4, 0, 0, 7); g.fill(); } g.restore(); }

  function meter(b, it) { // little tag on the front edge: drops filled so far, or a bouncing basket sign
    const n = waterNeed(), v = Math.min(n, it.g || 0), y = b.y + 104; if (v >= n) { const q = harvested() < HARVESTS, h = q ? Math.abs(Math.sin(now * 3)) * 9 : 0; g.save(); g.translate(b.x, y - 6 - h); g.globalAlpha = q ? 1 : .6; g.fillStyle = '#fffdf8'; g.strokeStyle = '#c98f2a'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 29, 0, 7); g.fill(); g.stroke(); put(sprite('bskt', [-52, -52, 104, 104], POWER_BSKT), 0, 0, .46); g.restore(); if (q) for (let i = 0; i < 6; i++) { const a = now * 1.1 + i * 1.05, r = .5 + Math.sin(now * 4 + i * 2) * .5; g.globalAlpha = r; g.fillStyle = '#fff6b8'; g.beginPath(); g.arc(b.x + Math.cos(a) * 165, b.y - 14 + Math.sin(a) * 66, 5.5, 0, 7); g.fill(); g.globalAlpha = 1; } return; }
    g.fillStyle = '#fffdf8'; g.strokeStyle = '#a5816f'; g.lineWidth = 3; const w = n * 19 + 16; g.beginPath(); g.moveTo(b.x - w / 2 + 13, y - 14); g.arcTo(b.x + w / 2, y - 14, b.x + w / 2, y + 14, 13); g.arcTo(b.x + w / 2, y + 14, b.x - w / 2, y + 14, 13); g.arcTo(b.x - w / 2, y + 14, b.x - w / 2, y - 14, 13); g.arcTo(b.x - w / 2, y - 14, b.x + w / 2, y - 14, 13); g.closePath(); g.fill(); g.stroke();
    for (let i = 0; i < n; i++) { g.globalAlpha = i < v ? 1 : .25; put(sprite('drop', [-24, -24, 48, 48], () => IC.drop), b.x - (n - 1) * 9.5 + i * 19, y, .46); } g.globalAlpha = 1;
  }
  const POWER_BSKT = () => P('M-34 -4H34L26 32H-26Z', '#d9a870', '#8a5a34', 4) + L('M-30 8H30M-28 20H28', '#b9834f', 3.5) + L('M-28 -4Q0 -58 28 -4', '#8a5a34', 6) + T('translate(-17 -8) scale(.36)', head('rose', '#ef5a5f', '#ffd65c')) + T('translate(17 -8) scale(.36)', head('daisy', '#fff', '#ffc94a')) + T('translate(0 -14) scale(.38)', head('cosmos', '#ff9ec4', '#ffe27a'));
  function wish(p) { if (p.st === 'fly' || p.st === 'gone' || p === held || show || edit) return; const q = askOf(p.i); if (!q) return; const done = q.p >= q.n; put(sprite(done ? 'wg' : 'wa', [-24, -26, 48, 52], () => done ? IC.gift : IC.ask), p.x, p.y - 138 + Math.sin(now * 4 + p.i) * 4, done ? 1.15 : 1.05); }

  /* ---- camera and frame ---- */
  function clamp() { const zs = ZONES.filter(z => open(z.i)), x0 = Math.min(...zs.map(z => z.x)) - 170, x1 = Math.max(...zs.map(z => z.x + ZW)) + 170, y1 = Math.max(...zs.map(z => z.y + ZH)) + (S.zones < 4 ? 200 : 0) + (edit || sel ? 170 / cam.z : 0), y0 = TOP; cam.z = Math.min(1.7, Math.max(Math.max(.34, H / 2500), cam.z)); const hw = W / 2 / cam.z, hh = H / 2 / cam.z; cam.x = x1 - x0 < 2 * hw ? (x0 + x1) / 2 : Math.min(x1 - hw, Math.max(x0 + hw, cam.x)); cam.y = y1 - y0 < 2 * hh ? y0 + hh : Math.min(y1 - hh, Math.max(y0 + hh, cam.y)); }
  const cloudS = () => sprite('cloud', [-150, -95, 300, 190], () => [[-70, 15, 58], [0, -18, 72], [72, 12, 60], [-28, 35, 52], [38, 38, 50]].map(([x, y, r]) => C(x, y, r, '#fff', '#d5e6ee', 5)).join('') + [[-70, 15, 56], [0, -18, 70], [72, 12, 58], [-28, 35, 50], [38, 38, 48]].map(([x, y, r]) => C(x, y, r, '#fff')).join(''), 1.2);
  function frame(ts) {
    if (!on) return; raf = requestAnimationFrame(frame); const dt = Math.min(.05, (ts - last) / 1000 || 0); last = ts; now = ts / 1000; live(dt); Pets.live(dt, now);
    if (glide) { if (ptr.size || show) glide = null; else { const x0 = cam.x, y0 = cam.y; cam.x += glide.x * dt; cam.y += glide.y * dt; clamp(); const k = Math.exp(-4.2 * dt); glide.x *= cam.x === x0 ? 0 : k; glide.y *= cam.y === y0 ? 0 : k; if (Math.hypot(glide.x, glide.y) * cam.z < 6) glide = null; } }
    if (groundS !== season()) { grounds = {}; groundS = season(); }
    if (show) { const zs = ZONES.filter(z => open(z.i)), a = now * .13; cam.z += (.72 - cam.z) * dt; const mx = (Math.min(...zs.map(z => z.x)) + Math.max(...zs.map(z => z.x + ZW))) / 2, rx = (Math.max(...zs.map(z => z.x + ZW)) - Math.min(...zs.map(z => z.x))) / 2 - 250; cam.x += (mx + Math.sin(a) * rx - cam.x) * dt * .8; cam.y += ((S.zones > 3 ? 900 + Math.sin(a * 1.7) * 620 : 480 + Math.sin(a * 1.7) * 260) - cam.y) * dt * .8; clamp(); }
    g.setTransform(D, 0, 0, D, 0, 0); g.fillStyle = '#d3ecee'; g.fillRect(0, 0, W, H); g.setTransform(D * cam.z, 0, 0, D * cam.z, D * (W / 2 - cam.x * cam.z), D * (H / 2 - cam.y * cam.z));
    const vis = z => { const y0 = z.r ? z.y : TOP, hw = W / 2 / cam.z, hh = H / 2 / cam.z; return z.x < cam.x + hw && z.x + ZW > cam.x - hw && y0 < cam.y + hh && z.y + ZH > cam.y - hh; };
    for (const z of ZONES) if (open(z.i) && vis(z)) { const c = grounds[z.i] || (grounds[z.i] = paintGround(z)); g.drawImage(c, z.x, z.r ? z.y : TOP, ZW + .8, (z.r ? ZH : ZH - TOP) + .8); }
    if (drag) nudge(dt);
    const L0 = [{ y: 318, f: () => put(sprite('house' + S.house.join() + (season() === 'winter'), [-176, -312, 352, 340], () => house(...S.house) + (season() === 'winter' ? L('M-84 -122L30 -294Q38 -302 46 -294L160 -134', '#fff', 15) + L('M-154 -112L-86 -178', '#fff', 11) + R(-124, -270, 50, 13, 6, '#fff') : '')), 650, 318, 1.06) }];
    for (const p of Pets.list()) if (seen(p.x, p.y, 90)) L0.push({ y: p.y, f: () => Pets.draw(p, g, now) });
    for (const d of DECOR) if (open(d.z) && seen(d.x, d.y - 90, 190)) { const q = typeof d.d === 'string' ? seasonTree(+d.d[1]) : d.d; L0.push({ y: d.y, f: () => { put(sprite(q[0] + q[2], q[1], q[3]), d.x, d.y, d.k); if (q[0] === 'hedge' && season() === 'winter') { const c = snowCap(); put(sprite(c[0], c[1], c[3]), d.x, d.y, d.k); } } }); }
    for (const b of BEDS) if (open(b.z) && seen(b.x, b.y, 270)) {
      const it = flowerIn(b.id), lift = drag?.it === it, fl = it && !lift ? it : null, vb = [-264, -232, 528, 376], v = b.n % 7;
      L0.push({ y: b.y + 70, f: () => {
        const st = fl ? stage(fl) : 0, id = fl && fl.t + fl.c.join() + fl.s + fl.f, full = fl && sprite('bed' + b.n + id + st, vb, () => bedArt(v, fl, b.n, [.68, .86, 1.06][st]), 1.7), old = lastS.get(b.id), born = grown.get(b.id), k = born == null ? 1 : Math.min(1, (now - born) / .9);
        if (full?.c && (!old || old.s !== full)) { if (old && old.key !== 'bed' + b.n + id + st) SP.delete(old.key); lastS.set(b.id, { s: full, id, key: 'bed' + b.n + id + st }); }
        const look = full?.c ? full : fl && old?.id === id ? old.s : null;
        if (!look || k < 1) put(sprite('bed' + b.n, vb, () => bedArt(v, null, b.n), 1.5), b.x, b.y);
        if (look) { if (k < 1) { g.save(); g.beginPath(); g.ellipse(b.x, b.y - 20, 250 * k, 220 * k, 0, 0, 7); g.clip(); put(look, b.x, b.y); g.restore(); } else { grown.delete(b.id); put(look, b.x, b.y); } }
        const aim = drag?.it.k === 'flower', on2 = aim && drag.bed === b.id; if (aim || (sel && sel === it)) { g.strokeStyle = on2 ? '#ffd64a' : '#fff'; g.lineWidth = on2 ? 11 : 6; g.setLineDash(on2 ? [] : [18, 14]); g.lineDashOffset = -now * 24; g.beginPath(); g.ellipse(b.x, b.y + 4, 232, 120, 0, 0, 7); g.stroke(); g.setLineDash([]); }
      } });
    }
    for (const it of S.inv) if (it.x != null && drag?.it !== it) { const p = pos(it); if (p && seen(p.x, p.y - 90, 230)) L0.push({ y: p.y, f: () => { if (sel === it) { g.strokeStyle = '#fff'; g.lineWidth = 5; g.setLineDash([12, 9]); g.lineDashOffset = -now * 20; g.beginPath(); g.ellipse(p.x, p.y, itemBox(it)[0] * .5 * it.s + 12, itemBox(it)[0] * .17 * it.s + 9, 0, 0, 7); g.stroke(); g.setLineDash([]); } put(itSprite(it), p.x, p.y, it.s, it.f); } }); }
    for (const p of people) if (p !== held && p.st !== 'fly' && seen(p.x, p.y, 130)) L0.push({ y: p.y, f: () => drawPerson(p) });
    L0.sort((a, b) => a.y - b.y).forEach(o => o.f());
    if (drag) { g.globalAlpha = drag.ok ? .95 : .5; put(itSprite(drag.it), drag.x, drag.y - 6, drag.it.k === 'flower' ? 1.25 : drag.it.s, drag.it.f); g.globalAlpha = 1; if (!drag.ok && drag.it.k !== 'flower') { g.strokeStyle = '#e5383b'; g.lineWidth = 5; g.beginPath(); g.ellipse(drag.x, drag.y, 50, 17, 0, 0, 7); g.stroke(); } }
    for (const z of ZONES) if (!open(z.i) && vis(z)) { const y0 = z.r ? z.y : TOP; g.fillStyle = '#d3ecee'; g.fillRect(z.x, y0, ZW, z.y + ZH - y0); const c = cloudS(); for (let a = 0; a < 6; a++) for (let b = 0; b < 7; b++) { const x = z.x + a * 250 + (b % 2) * 120 + Math.sin(now * .4 + a + b * 2) * 14, y = y0 + b * 200 + 20; if (seen(x, y, 170)) put(c, x, y, 1.15); } }
    { const c = cloudS(), rim = (x, y) => seen(x, y, 190) && put(c, x + Math.sin(now * .4 + x + y) * 12, y, 1.15); for (let y = TOP - 40; y < 2250; y += 150) { rim(-1410, y); rim(-1620, y + 70); rim(2710, y); rim(2920, y + 70); } for (let x = -1300; x < 2700; x += 210) rim(x, 2215); }
    const nx = ZONES[S.zones]; if (nx) { const bx = nx.i === 1 || nx.i === 4 ? nx.x + 95 : nx.i === 2 || nx.i === 5 ? nx.x + ZW - 95 : nx.cx, by = nx.r ? nx.y + 100 : Math.min(860, Math.max(150, cam.y)), txt = t('zoneLock', NEED[nx.i] - flowers()); if (seen(bx, by, 200)) { g.save(); g.translate(bx, by); g.fillStyle = '#fffdf8'; g.strokeStyle = '#c98f63'; g.lineWidth = 5; g.beginPath(); g.ellipse(0, 0, 92, 74, 0, 0, 7); g.fill(); g.stroke(); put(sprite('lockf', [-52, -52, 104, 104], () => leaf2('#7cc37c') + head('sakura', '#ff9ec4', '#ffe27a')), 0, -30, .52); g.fillStyle = '#8a5452'; g.font = '800 18px Nunito,sans-serif'; g.textAlign = 'center'; const ws = txt.split(' '); let line = '', y = 16; ws.forEach((w, i) => { if (g.measureText(line + w).width > 140) { g.fillText(line, 0, y); y += 20; line = ''; } line += w + ' '; if (i === ws.length - 1) g.fillText(line, 0, y); }); g.restore(); } }
    people.forEach(p => p.st === 'fly' && drawPerson(p)); if (held) drawPerson(held); // before the night falls over the picture, so they stay in shade too
    sky(); Pets.hearts(g);
    if (!show) for (const b of BEDS) if (open(b.z) && seen(b.x, b.y, 200)) { const it = flowerIn(b.id); if (it && it !== drag?.it) meter(b, it); }
    drops = drops.filter(d => { d.t += dt; if (d.t < 0) return true; const k = d.t / .55; if (k > 1) return false; put(sprite('drop', [-24, -24, 48, 48], () => IC.drop), d.x, d.y - 150 * (1 - k * k), .8); return true; });
    people.forEach(p => seen(p.x, p.y, 60) && (p.talk && p.st === 'chat' ? bubble(p) : wish(p))); 
    poofs = poofs.filter(p => { p.t += dt; const k = p.t / .7; if (k > 1) return false; g.globalAlpha = 1 - k; for (let i = 0; i < 9; i++) { const a = i * .7, d = 20 + k * 62; g.fillStyle = i % 3 ? '#fff' : '#ffd3e6'; g.beginPath(); g.arc(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d * .8, 26 * (1 - k * .6), 0, 7); g.fill(); } g.globalAlpha = 1; return true; });
    g.setTransform(D, 0, 0, D, 0, 0); weather();
  }
  let lm = null, lc = null, glows = {}; // light map: a small dark picture with warm holes, multiplied over the garden
  const halo = c => { let k = glows[c]; if (!k) { k = glows[c] = document.createElement('canvas'); k.width = k.height = 128; const q = k.getContext('2d'), w = q.createRadialGradient(64, 64, 0, 64, 64, 64); w.addColorStop(0, c); w.addColorStop(.3, c + '90'); w.addColorStop(.62, c + '30'); w.addColorStop(1, c + '00'); q.fillStyle = w; q.fillRect(0, 0, 128, 128); } return k; };
  const WARM = '#ffcf86';
  function lamps(add) { // x, y, radius, colour, strength, halo size (0 = light without a visible glow)
    for (const [x, y, r] of [[694, 133, 150], [536, 257, 130], [760, 252, 140], [690, 300, 190]]) add(x, y, r, WARM, .9, 60);
    for (const l of LIGHTS) if (open(l.z)) add(l.x, l.y, l.r, l.c, l.a, l.h);
    for (const it of S.inv) if (it.x != null) { const y = { lamp: 148, lantern: 62, robot: 92, balloon: 60, teahouse: 70, cottage: 90, tower: 130, greenhouse: 90, gazebo: 110, windmill: 92, shed: 70, cakestand: 90, gramophone: 70 }[it.t]; if (y) add(it.x, it.y - y * it.s, (it.t === 'lamp' ? 300 : 230) * it.s, WARM, .9 + Math.sin(now * 3 + it.x) * .05, (it.t === 'lamp' ? 95 : 60) * it.s); else if (it.k === 'fountain') add(it.x, it.y - 50, 230, '#8fdcff', .8, 90); }
    for (const b of BEDS) if (open(b.z)) { const f = flowerIn(b.id), c = f && glowOf(f.t); add(b.x, b.y - 20, 250, c || '#ffdcae', c ? .95 : .32, c ? 210 : 0); }
    for (const p of people) if (p.i === 14 && p.st !== 'gone') add(p.x, p.y - 60, 170, '#b9c4ff', .8, 60);
  }
  function sky() {
    const n = darkness(); if (n < .02) return; const sc = 4, lw = Math.ceil(W / sc), lh = Math.ceil(H / sc); if (!lm) { lm = document.createElement('canvas'); lc = lm.getContext('2d'); } if (lm.width !== lw || lm.height !== lh) { lm.width = lw; lm.height = lh; }
    const dusk = Math.max(0, 1 - Math.abs(n - .38) / .38), all = []; lamps((x, y, r, c, a, h) => seen(x, y, r) && all.push([x, y, r, c, a, h]));
    lc.setTransform(1, 0, 0, 1, 0, 0); lc.globalCompositeOperation = 'source-over'; lc.globalAlpha = 1; lc.fillStyle = `rgb(${255 - n * 168 + dusk * 30 | 0},${255 - n * 156 | 0},${255 - n * 78 - dusk * 30 | 0})`; lc.fillRect(0, 0, lw, lh);
    const k = cam.z / sc; lc.setTransform(k, 0, 0, k, lw / 2 - cam.x * k, lh / 2 - cam.y * k); lc.globalCompositeOperation = 'screen'; for (const [x, y, r, c, a] of all) { lc.globalAlpha = Math.min(1, n * a * .7); lc.drawImage(halo(c), x - r * .8, y - r * .62, r * 1.6, r * 1.4); }
    const x0 = cam.x - W / 2 / cam.z, y0 = cam.y - H / 2 / cam.z; g.globalCompositeOperation = 'multiply'; g.drawImage(lm, x0, y0, lw * sc / cam.z, lh * sc / cam.z);
    if (n > .4) { g.globalCompositeOperation = 'source-over'; for (let i = 0; i < 46; i++) { const x = -1250 + (i * 397 % 3800), y = -318 + (i * 71 % 150); if (seen(x, y, 9)) { g.globalAlpha = (n - .4) * (.7 + Math.sin(now * 2 + i) * .5); g.fillStyle = '#fffbe0'; g.beginPath(); g.arc(x, y, 1.6 + i % 3, 0, 7); g.fill(); } } g.globalAlpha = Math.min(1, (n - .4) * 2); g.fillStyle = '#fff6d0'; g.beginPath(); g.arc(1010, -262, 31, 0, 7); g.fill(); g.globalAlpha = 1; }
    g.globalCompositeOperation = 'lighter'; const a = n * .8; for (const [x, y, , c, s, h] of all) if (h) { g.globalAlpha = a * s * .62; g.drawImage(halo(c), x - h, y - h, h * 2, h * 2); }
    for (let i = 0; i < 34; i++) { const x = cam.x + ((i * 173 + Math.sin(now * .5 + i) * 60 + now * 9 * (i % 3 - 1)) % 900) - 450 * (i % 2 ? 1 : 0), y = cam.y - 420 + (i * 97 % 900) + Math.cos(now * .7 + i * 2) * 40; if (y > 20 && seen(x, y, 15)) { g.globalAlpha = a * Math.max(0, Math.sin(now * 1.8 + i * 1.7)); g.drawImage(halo('#e8ff8a'), x - 14, y - 14, 28, 28); } }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  function weather() { const s = season(), n = { winter: 60, autumn: 24, spring: 18, summer: 10 }[s]; g.fillStyle = LOOK[s].fall; for (let i = 0; i < n; i++) { const w = s === 'winter', x = ((i * 97 + now * (14 + i % 5 * 5)) % (W + 40)) - 20, y = ((i * 61 + now * (w ? 38 + i % 4 * 13 : 22 + i % 4 * 7)) % (H + 40)) - 20; if (s === 'autumn') g.fillStyle = ['#f0903f', '#e8603f', '#ffc24a'][i % 3]; g.globalAlpha = w ? .85 : 1; g.beginPath(); if (w) g.arc(x + Math.sin(now + i) * 12, y, 1.8 + i % 4 * .9, 0, 7); else g.ellipse(x + Math.sin(now + i) * 14, y, s === 'autumn' ? 7 : 5, s === 'autumn' ? 4 : 3, now + i, 0, 7); g.fill(); } g.globalAlpha = 1; }

  /* ---- touch ---- */
  const world = e => { const b = cv.getBoundingClientRect(); return { x: (e.clientX - b.left - W / 2) / cam.z + cam.x, y: (e.clientY - b.top - H / 2) / cam.z + cam.y }; };
  const hitItem = (x, y) => S.inv.filter(i => i.x != null).map(it => ({ it, p: pos(it) })).filter(o => o.p).sort((a, b) => b.p.y - a.p.y).find(({ it, p }) => { const [w, h] = itemBox(it); return Math.abs(x - p.x) < Math.max(34, w * .43 * it.s) && y < p.y + 16 && y > p.y - h * .94 * it.s; })?.it || bedItem(x, y);
  const bedItem = (x, y) => { const b = inBed(x, y); return b && open(b.z) ? flowerIn(b.id) : null; };
  const hitMan = (x, y) => people.filter(p => /walk|idle|chat/.test(p.st)).sort((a, b) => b.y - a.y).find(p => Math.abs(x - p.x) < 40 && y < p.y + 12 && y > p.y - 112);
  function down(e) {
    if (show) { setShow(false); return; } try { cv.setPointerCapture(e.pointerId); } catch (_) { } const w = world(e); ptr.set(e.pointerId, { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, moved: false }); hideTip(); glide = null; trail = [];
    if (ptr.size === 2) { dropHeld(0, 0); if (drag) { drag = null; $('bag').classList.remove('ghost'); bag(); } const [a, b] = [...ptr.values()]; a.moved = b.moved = true; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), z: cam.z }; return; }
    if (ptr.size > 2) return;
    const m = hitMan(w.x, w.y);
    if (edit) { const it = hitItem(w.x, w.y); if (it) { const p = pos(it); ptr.get(e.pointerId).it = it; ptr.get(e.pointerId).off = [p.x - w.x, p.y - w.y]; return; } }
    const an = !edit && Pets.hit(w.x, w.y); if (an) { ptr.get(e.pointerId).pet = an; return; }
    if (m) { held = m; m.hx = m.x; m.hy = m.y; m.st = 'held'; m.talk = 0; m.tr = [[ts(), w.x, w.y]]; m.x = w.x; m.y = w.y + 78; Snd.mumble(PEOPLE[m.i].pitch * 1.7, .25); buzz(12); }
  }
  const ts = () => performance.now();
  function move(e) {
    const p = ptr.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; if (Math.hypot(p.x - p.sx, p.y - p.sy) > 8) p.moved = true;
    if (pinch && ptr.size === 2) { const [a, b] = [...ptr.values()]; cam.z = pinch.z * Math.hypot(a.x - b.x, a.y - b.y) / pinch.d; cam.x -= dx / 2 / cam.z; cam.y -= dy / 2 / cam.z; clamp(); return; }
    const w = world(e);
    if (held) { held.x = w.x; held.y = w.y + 78; held.r += (Math.max(-1, Math.min(1, dx / 14)) - held.r) * .35; held.tr.push([ts(), w.x, w.y]); if (held.tr.length > 8) held.tr.shift(); return; }
    if (p.it && p.moved) { if (!drag) { drag = { it: p.it, off: p.it.k === 'flower' ? [0, 46] : p.off }; closeCustom(); } aimDrag(e.clientX, e.clientY); return; }
    if (p.moved && !p.it) { cam.x -= dx / cam.z; cam.y -= dy / cam.z; clamp(); trail.push([ts(), e.clientX, e.clientY]); if (trail.length > 12) trail.shift(); }
  }
  function aimDrag(cx, cy) { const w = world({ clientX: cx, clientY: cy }); drag.cx = cx; drag.cy = cy; drag.x = w.x + drag.off[0]; drag.y = w.y + drag.off[1]; if (drag.it.k === 'flower') { const b = inBed(w.x, w.y, 14); drag.bed = b && open(b.z) ? b.id : null; drag.ok = drag.bed != null; } else drag.ok = okAt(drag.it, drag.x, drag.y); }
  // near an edge while dragging, the garden slides along
  function nudge(dt) { if (drag.cx == null) return; const b = cv.getBoundingClientRect(), x = drag.cx - b.left, y = drag.cy - b.top, m = 56, v = 520 * dt / cam.z, x0 = cam.x, y0 = cam.y; if (x < m) cam.x -= v; if (x > W - m) cam.x += v; if (y < m + 40) cam.y -= v; if (y > H - m && !drag.fresh) cam.y += v; if (cam.x !== x0 || cam.y !== y0) { clamp(); aimDrag(drag.cx, drag.cy); } }
  function sow(it, id) { const old = flowerIn(id); if (old && old !== it) { if (it.bed != null) old.bed = it.bed; else delete old.bed; } it.bed = id; const b = bedOf(id); grown.set(id, now); for (let i = 0; i < 5; i++) poofs.push({ x: b.x - 130 + i * 65, y: b.y - 10, t: .25 }); }
  function finishDrag() { const { it, ok, bed, x, y } = drag; drag = null; if (ok) { if (it.k === 'flower') sow(it, bed); else { it.x = Math.round(x); it.y = Math.round(y); } Snd.fx('plant'); buzz(12); save(); } else toast(t(it.k === 'flower' ? 'soilOnly' : 'blocked')); $('bag').classList.remove('ghost'); bag(); }
  function dropHeld(vx, vy) { if (!held) return; const p = held; held = null; if (Math.hypot(vx, vy) > 650) { const k = Math.max(1, 1300 / Math.hypot(vx, vy)); p.st = 'fly'; p.vx = vx * k; p.vy = vy * k; p.vr = (vx < 0 ? -1 : 1) * 11; Snd.fx('whee'); buzz([15, 30, 40]); } else { p.r = 0; const z = zoneAt(p.x, p.y); if (z && open(z.i) && p.y > 90 && !(p.x > 470 && p.x < 830 && p.y < 330)) { p.st = 'idle'; p.t = .8; p.cool = 1; nearNode(p); Snd.fx('un'); } else { p.st = 'gone'; p.t = .4; } } }
  function meet(p) { p.x = p.hx; p.y = p.hy; p.r = 0; p.st = 'idle'; p.t = 2; nearNode(p); if (p.i === 14) { if (lunaTap()) poof(p.x, p.y - 60); return; } const q = askOf(p.i); if (!q) { Snd.mumble(PEOPLE[p.i].pitch, .25); if (FRIENDS[p.i] && gHas('gPals')) friendCard(p.i); return; } if (q.p >= q.n) { claimAsk(q); for (let i = 0; i < 5; i++) poofs.push({ x: p.x - 40 + i * 20, y: p.y - 60, t: .3 }); } else asksBox(q); }
  function up(e) {
    const p = ptr.get(e.pointerId); ptr.delete(e.pointerId); if (!p) return; if (pinch) { if (ptr.size < 2) pinch = null; return; }
    if (held && !p.moved && e.type !== 'pointercancel') { const h = held; held = null; Snd.fx('tap'); meet(h); return; }
    if (held) { const a = held.tr, n = ts(), r = a.filter(q => n - q[0] < 130), f = r[0], l = a[a.length - 1]; const d = f ? Math.max(.016, (l[0] - f[0]) / 1000) : 1; dropHeld(f ? (l[1] - f[1]) / d : 0, f ? (l[2] - f[2]) / d : 0); return; }
    if (drag) return finishDrag();
    if (p.moved && !p.it) { const n = ts(), l = trail.filter(q => n - q[0] < 110), a = l[0], b = l[l.length - 1]; if (a && b[0] - a[0] > 8) { const d = (b[0] - a[0]) / 1000, m = 2600, v = [-(b[1] - a[1]) / d, -(b[2] - a[2]) / d], q = Math.min(1, m / (Math.hypot(...v) || 1)); glide = { x: v[0] * q / cam.z, y: v[1] * q / cam.z }; } trail = []; return; }
    if (p.moved || e.type === 'pointercancel') return; if (p.pet) { Pets.pet(p.pet); return; } const w = world(e), it = p.it || hitItem(w.x, w.y);
    if (it && it.k === 'flower' && !edit && ripe(it) && harvested() < HARVESTS) { closeCustom(); if (harvestBed(it)) hud(); }
    else if (it && it.t === 'greenhouse' && !edit) { Snd.fx('tap'); seraBox(); }
    else if (it) customize(it); else if (houseHit(w.x, w.y)) { if (edit) customize('house'); else { Snd.fx('tap'); Garden.exit(); } } else { closeCustom(); const b = inBed(w.x, w.y); if (b && open(b.z)) toast(t('bedTip')); }
  }

  /* ---- panels ---- */
  const COLS = ['#ef5a5f', '#ff9a45', '#ffd64a', '#fff0c9', '#7cc37c', '#8fd3a5', '#6fc7b4', '#8fd6f7', '#5f95f0', '#8a7fb8', '#9b6fdc', '#c6b2ff', '#d95fb0', '#ff9ec4', '#ffc3d3', '#fffaf2', '#d99a6c', '#8a5a48', '#dcd6ea', '#5b5468'];
  const hideTip = () => { $('gTip').style.opacity = 0; };
  function tip(k) { const e = $('gTip'); e.textContent = t(k); e.style.opacity = 1; clearTimeout(tipT); tipT = setTimeout(hideTip, 6500); }
  function closeCustom() { sel = null; $('custom').hidden = true; bag(); }
  function customize(it) {
    const isH = it === 'house', c = isH ? S.house : it.c; sel = isH ? null : it; const el = $('custom'); el.hidden = false; $('bag').hidden = true; Snd.fx('tap');
    const isF = !isH && it.k === 'flower', n = waterNeed(), v = isF ? Math.min(n, it.g || 0) : 0;
    el.innerHTML = `<h3><span>${esc(isH ? pickT(NAMES.cottage) : itemName(it))}</span><button data-a="x" class="rnd" style="width:40px;height:40px" aria-label="${t('close')}">${ic('x')}</button></h3>` + (!isH && SPECIAL.includes(it.t) ? `<p style="font-size:14.5px">${t('p_' + it.t)}</p>` : '') + (isF ? (it.bed == null ? '' : `<p style="font-size:14.5px">${v >= n ? t(harvested() < HARVESTS ? 'ripe' : 'harvMax') : t('growD', n - v)}</p><div class="row" style="align-items:center"><div class="bar" style="flex:1"><i style="width:${v / n * 100}%;background:#7fcdf0"></i><span>${v}/${n}</span></div><button class="sm" data-a="${v >= n ? 'h' : 'w'}">${v >= n ? t('harvest') : ic('drop') + t('doWater')}</button></div>`) : c.map((v, i) => `<div><div class="lbl">${t('col' + (i + 1))}</div><div class="dots">${COLS.map(k => `<button data-c="${i}" data-v="${k}" style="background:${k}" class="${k === v ? 'y' : ''}" aria-label="${k}"></button>`).join('')}</div></div>`).join('')) + (isH ? '' : `<div class="row"><button class="sm alt" data-a="-" aria-label="${t('size')} -">${ic('minus')}</button><button class="sm alt" data-a="+" aria-label="${t('size')} +">${ic('plus')}</button><button class="sm alt" data-a="f">${ic('flip')}${t('flip')}</button><button class="sm ${isF ? 'alt' : ''}" data-a="s">${ic('box')}${t('store')}</button></div>`);
    if (!isH) { const p = pos(it); if (Math.abs(p.y - 60 - cam.y) * cam.z > H * .5 - 90 || (p.y - cam.y) * cam.z > -10) { cam.y = p.y - 40 + H * .2 / cam.z; clamp(); } }
    el.onclick = e => { const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a; if (b.dataset.c) { const sc = [...el.querySelectorAll('.dots')].map(d => d.scrollLeft); setTimeout(() => el.querySelectorAll('.dots').forEach((d, i) => d.scrollLeft = sc[i])); c[+b.dataset.c] = b.dataset.v; if (!isH && +b.dataset.c === 0) delete it.tint; save(); customize(it); return; } if (a === 'x') return closeCustom(); if (a === 'w') { if (waterBed(it)) { const b = bedOf(it.bed); for (let i = 0; i < 16; i++) drops.push({ x: b.x - 150 + Math.random() * 300, y: b.y - 45 + Math.random() * 90, t: -Math.random() * .5 }); if (ripe(it)) { Snd.fx('gift'); } hud(); customize(it); } return; } if (a === 'h') { closeCustom(); if (harvestBed(it)) hud(); return; } if (a === '-' || a === '+') it.s = Math.round(Math.min(1.5, Math.max(.6, it.s + (a === '+' ? .1 : -.1))) * 10) / 10; if (a === 'f') it.f = it.f ? 0 : 1; if (a === 's') { delete it.bed; delete it.x; delete it.y; closeCustom(); hud(); } Snd.fx('tap'); save(); };
  }
  function bag() { const el = $('bag'); el.hidden = !edit || !!sel; if (el.hidden) return; const l = S.inv.filter(i => !placed(i)); el.innerHTML = l.length ? l.map(i => `<button data-i="${i.id}">${itemSvg(i)}<span>${esc(itemName(i))}</span></button>`).join('') : `<p>${t('bagEmpty')}</p>`; bagTouch(); }
  // tap = place it for me; pull up out of the tray = drag it where I want
  let pull = null, pulled = 0;
  function bagTouch() {
    const el = $('bag'); if (el.dataset.r) return; el.dataset.r = 1;
    el.addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (b && !pull) pull = { id: e.pointerId, x: e.clientX, y: e.clientY, it: S.inv.find(i => i.id === +b.dataset.i), b }; });
    el.addEventListener('pointermove', e => { if (!pull || pull.id !== e.pointerId) return; if (!drag) { const dx = e.clientX - pull.x, dy = e.clientY - pull.y; if (dy > -9 || (e.pointerType !== 'mouse' && -dy < Math.abs(dx) * .7)) return; try { el.setPointerCapture(e.pointerId); } catch (_) { } drag = { it: pull.it, off: pull.it.k === 'flower' ? [0, 46] : [0, 10], fresh: true }; el.classList.add('ghost'); hideTip(); buzz(8); } aimDrag(e.clientX, e.clientY); });
    const end = e => { if (!pull || pull.id !== e.pointerId) return; pull = null; if (!drag) return; pulled = performance.now(); if (e.type === 'pointercancel') { drag = null; el.classList.remove('ghost'); bag(); } else finishDrag(); };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
    el.onclick = e => { const b = e.target.closest('button'); if (b && performance.now() - pulled > 350) placeNew(S.inv.find(i => i.id === +b.dataset.i)); };
  }
  function placeNew(it) { let ok = false; if (it.k === 'flower') { const b = freeBed(); if (b) { sow(it, b.id); ok = true; if (!seen(b.x, b.y, -140)) { cam.x = b.x; cam.y = b.y; clamp(); } } } else for (let r = 0; r < 1500 && !ok; r += 45) for (let a = 0; a < 6.3 && !ok; a += .7) { const x = cam.x + Math.cos(a) * r, y = cam.y + Math.sin(a) * r; if (okAt(it, x, y) && !S.inv.some(o => o !== it && placed(o) && Math.hypot(pos(o).x - x, pos(o).y - y) < 95)) { it.x = Math.round(x); it.y = Math.round(y); ok = true; if (!seen(x, y, -60)) { cam.x = x; cam.y = y; clamp(); } } } if (!ok) return toast(t(it.k === 'flower' ? 'noSoil' : 'blocked')); if (it.k !== 'flower') poofs.push({ x: it.x, y: it.y - 30, t: .2 }); Snd.fx('plant'); buzz(12); save(); bag(); }
  function hud() { $('gPurse').innerHTML = coin('drop', S.water) + coin('pollen', S.pollen); for (const [id, k, l] of [['gAsk', 'ask', 'asks'], ['gPlay', 'game', 'games'], ['gSera', 'sera', 'sera'], ['gPals', 'paw', 'friends'], ['gShop', 'shop', 'shop'], ['gAlb', 'book', 'album'], ['gShow', 'cam', 'showcase']]) { const b = $(id), q = GSTEP[id]; b.hidden = q > S.gStep || (id === 'gAlb' && !gHas(id)); b.classList.toggle('lk', !gHas(id)); b.innerHTML = ic(gHas(id) ? k : 'lock') + `<span>${t(l)}</span>` + ((k === 'ask' && asks().some(q => q.p >= q.n && !q.c)) || (k === 'sera' && S.breed && !S.breed.left) ? '<i class="dot"></i>' : ''); } if (edit) bag(); }
  function giveGreenhouse() { S.gh = 1; if (!S.inv.some(i => i.t === 'greenhouse')) { const it = { id: S.nid++, s: 1, f: 0, k: 'building', t: 'greenhouse', c: ['#8fd0c8', '#ff9ec4', '#ffd64a'] }; S.inv.push(it); for (const [x, y] of [[1150, 330], [1130, 230], [160, 230], [1010, 240], [1100, 720], [200, 740]]) if (!S.inv.some(o => o !== it && o.x != null && Math.abs(o.x - x) < 135 && Math.abs(o.y - y) < 75)) { it.x = x; it.y = y; break; } setTimeout(() => on && toast(t('serraGift')), 3600); } save(); }
  function newPart([k, ...more]) { Snd.fx('gift'); dialog(t('gNew'), `<div class="art">${svg('-24 -24 48 48', IC[['shop', 'sera', 'paw', 'game'][k]])}</div><p>${t('gN' + k)}</p><button class="big green" data-o>${t(['shop', 'sera', 'friends', 'games'][k])}</button><button class="big line" data-c>${t('cont')}</button>`, 'c', null, { o: () => $(['gShop', 'gSera', 'gPals', 'gPlay'][k]).click(), c: () => more.length && newPart(more) }); }
  // a part that has not arrived yet only says when it will
  $('gUI').addEventListener('click', e => { const b = e.target.closest('.side'); if (b && !gHas(b.id)) { e.stopPropagation(); Snd.fx('tap'); toast(t('gSoon', gAt(GSTEP[b.id]))); } }, true);
  function setEdit(v) { $('gUI').classList.toggle('edit', v); edit = v; sel = null; $('custom').hidden = true; $('gEdit').classList.toggle('y', v); $('gEdit').innerHTML = ic(v ? 'check' : 'brush') + `<span>${t(v ? 'done' : 'edit')}</span>`; bag(); clamp(); if (v) tip('editTip'); }
  function setShow(v) { show = v; $('gUI').classList.toggle('off', v); if (v) setEdit(false); }
  function size() { const b = cv.getBoundingClientRect(); W = b.width; H = b.height; D = Math.min(2.5, devicePixelRatio || 1); cv.width = W * D; cv.height = H * D; clamp(); }
  function grow(quiet) { const n = Math.max(S.zones, zonesFor(flowers())); if (n > S.zones) { S.zones = n; save(); crowd(); if (!quiet) { toast(t('zoneOpen')); Snd.fx('gift'); } return true; } }
  return {
    // called while the loading screen is up, so the garden opens without a hitch
    warm: () => !gardenOpen() ? [] : [() => { groundS = season(); sprite('house' + S.house.join() + false, [-176, -312, 352, 340], () => house(...S.house)); }, ...ZONES.filter(z => open(z.i)).map(z => () => { if (!grounds[z.i]) grounds[z.i] = paintGround(z); }), ...BEDS.filter(b => open(b.z) && b.z < 1).map(b => () => sprite('bed' + b.n, [-264, -232, 528, 376], () => bedArt(b.n % 7, null, b.n), 1.5))],
    sprite, exit() { }, unshow: () => setShow(false), flowers, grow, hud: () => on && hud(), people: () => people, cam: () => cam, debug: () => ({ sel, edit, drag, held }),
    open(withEdit) {
      cv = $('gc'); g = cv.getContext('2d'); on = true; size(); if (!cv.dataset.r) { cv.dataset.r = 1; cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('wheel', e => { e.preventDefault(); cam.z *= Math.exp(-e.deltaY / 700); clamp(); }, { passive: false }); addEventListener('resize', () => on && size()); $('gEdit').onclick = () => { Snd.fx('tap'); setEdit(!edit); }; $('gShow').onclick = () => { Snd.fx('tap'); setShow(true); }; for (const [id, f] of [['gPlay', gamesBox], ['gSera', seraBox], ['gPals', friendsBox]]) $(id).onclick = () => { Snd.fx('tap'); closeCustom(); f(); }; Pets.init({ sprite, put, open, cam: () => cam, now: () => now, poof, hud, ok: (x, y, air) => { const z = zoneAt(x, y); return z && open(z.i) && y > 105 && !(x > 455 && x < 845 && y < 345) && (air || (okAt(null, x, y) && !S.inv.some(o => o.x != null && (o.k === 'fountain' || o.k === 'building') && Math.abs(o.x - x) < itemBox(o)[0] * .5 * o.s && y > o.y - 70 && y < o.y + 20) && !PONDS.some(p => ((x - p.x) / 205) ** 2 + ((y - p.y) / 100) ** 2 < 1))); } }); $('gAsk').onclick = () => { Snd.fx('tap'); closeCustom(); asksBox(); }; $('gShop').onclick = () => { Snd.fx('tap'); closeCustom(); shopBox(); }; $('gAlb').onclick = () => { Snd.fx('tap'); closeCustom(); albumBox(); }; }
      $('gHome').innerHTML = ic('back'); $('gHome').setAttribute('aria-label', t('home')); const nw = gStepUp(); if (nw.length) setTimeout(() => on && $('modal').hidden && newPart(nw), 900); if (!S.gh && S.gStep > 1) giveGreenhouse(); if (standing('robot') && S.robD !== dayStr()) { S.robD = dayStr(); S.water++; } if (standing('well') && S.wellD !== dayStr()) { S.wellD = dayStr(); S.water += 1; save(); setTimeout(() => on && toast(t('wellGot')), 900); } cam = { x: 650, y: 480, z: Math.max(.56, Math.min(1, W / 900)) }; clamp(); people = people.filter(p => open(NODES[p.n].z)); Pets.open(); glide = null; told = false; crewT = 0; people.forEach(p => { if (/held|fly|gone/.test(p.st)) { p.st = 'gone'; p.t = 1; } }); held = null; crowd(); setShow(false); setEdit(!!withEdit); hud(); if (!withEdit) tip('gardenTip'); grow(); cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(frame);
    },
    close() { on = false; cancelAnimationFrame(raf); ptr.clear(); drag = held = pinch = pull = null; $('bag').classList.remove('ghost'); }
  };
})();
