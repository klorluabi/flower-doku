// Flower Doku - the living garden island on the home screen and the flowers drifting down behind it.
// Every moving thing is its own small picture, so the phone only has to slide and turn them.
const Island = (() => {
  const W = 480, H = 410; let key = '', rain = '';
  // one layer: drawing, its box, where its foot stands, size, motion class, extra style
  const lay = (art, vb, x, y, s, cls = '', st = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.join(' ')}" class="ly ${cls}" aria-hidden="true" style="left:${((x + vb[0] * s) / W * 100).toFixed(2)}%;top:${((y + vb[1] * s) / H * 100).toFixed(2)}%;width:${(vb[2] * s / W * 100).toFixed(2)}%;transform-origin:${(-vb[0] / vb[2] * 100).toFixed(1)}% ${(-vb[1] / vb[3] * 100).toFixed(1)}%;${st}">${art}</svg>`;
  const dot = (x, y, d, cls, st = '') => `<i class="${cls}" style="left:${(x / W * 100).toFixed(2)}%;top:${(y / H * 100).toFixed(2)}%;width:${(d / W * 100).toFixed(2)}%;${st}"></i>`;
  function ground(Q, snow) {
    const g1 = Q.grass[1], g0 = Q.grass[0], e = sh(g1, -.36), r = Puzzle.rng(21); let o = '';
    o += P('M22 322C40 352 78 352 96 372C112 392 140 374 160 388C184 404 214 392 240 402C268 406 290 384 318 386C344 388 352 364 384 362C420 358 446 344 458 322Z', '#b07a5f', '#7d5344', 3.5) + P('M60 346C90 352 96 366 128 368C176 372 200 382 240 382C290 380 330 368 372 352L440 338C330 372 160 374 60 346Z', '#966350') + [[120, 360], [176, 376], [262, 384], [330, 366], [392, 348]].map(([x, y], i) => E(x, y, 9 + i % 2 * 4, 6, '#d9b8a0', '#7d5344', 2.2)).join('') + L('M150 386q-4 10 2 18M300 386q6 8 2 16M226 396q-3 6 0 12', '#8a6250', 3);
    o += E(240, 318, 224, 41, sh(g1, -.16), e, 3.5) + E(240, 313, 224, 40, g1, e, 3.5) + E(220, 306, 176, 25, g0) + times(20, i => { const t = i / 20 * 6.28, x = 240 + Math.cos(t) * (120 + r() * 88), y = 314 + Math.sin(t) * (18 + r() * 15); return L(`M${(x - 4).toFixed(0)} ${(y - 6).toFixed(0)}l2 6M${x.toFixed(0)} ${(y - 8).toFixed(0)}v8M${(x + 5).toFixed(0)} ${(y - 5).toFixed(0)}l-2 5`, Q.tuft, 2); });
    o += P('M352 316C350 330 318 330 300 338C282 346 276 350 280 354L330 347C334 338 372 336 378 316Z', '#ffe3c6', '#c99878', 2.5) + [[356, 322], [334, 331], [312, 338], [298, 346], [366, 330]].map(([x, y], i) => E(x, y, 9, 4.2, i % 2 ? '#f6c4a2' : '#ffd3b5', '#d9a585', 1.8)).join('');
    o += times(9, i => { const x = 128 + i * 15; return R(x, 262, 7, 30, 3, '#fffaf2', '#b9a29a', 2); }) + R(124, 270, 138, 5, 2, '#fffaf2', '#b9a29a', 2) + R(124, 281, 138, 5, 2, '#fffaf2', '#b9a29a', 2);
    return o + (snow ? '' : times(7, i => posy(i % 2 ? '#fff' : '#ffe08a')(70 + i * 57, 300 + (i * 37 % 34))));
  }
  function build() {
    const night = S.pal === 'night', s = season(), snow = s === 'winter', Q = LOOK[s], leaf = s === 'spring' ? '#ffb5cb' : Q.trees[0] === '#ffe6ef' ? '#ffd3e0' : Q.trees[0], m = S.av, h = [];
    // sky
    h.push(night ? lay(C(0, 0, 34, '#fff3c4', '#e0bd6a', 3) + C(-10, -8, 6, '#f3dd97') + C(9, 9, 8, '#f3dd97') + C(12, -12, 4, '#f3dd97'), [-40, -40, 80, 80], 86, 62, 1, 'glowy') : lay(times(12, i => T(`rotate(${i * 30})`, P('M-5 -40L0 -56L5 -40Z', '#ffd25e', '#eaa63a', 2))) + C(0, 0, 33, '#ffdf7e', '#eaa63a', 3) + C(-9, -9, 8, '#fff3bf'), [-60, -60, 120, 120], 84, 62, .92, 'turn'));
    if (night) for (let i = 0; i < 13; i++) h.push(dot(20 + i * 97 % 440, 14 + i * 53 % 120, 4 + i % 3 * 2, 'star', `animation-delay:${-i * .7}s`));
    const cl = [[-52, 8, 24], [-18, -8, 33], [24, -4, 29], [56, 9, 22], [4, 12, 26]], cloud = cl.map(([x, y, r]) => C(x, y, r, night ? '#6a5f92' : '#fff', night ? '#50477a' : '#cfdcec', 4)).join('') + cl.map(([x, y, r]) => C(x, y, r - 1, night ? '#6a5f92' : '#fff')).join('');
    h.push(lay(cloud, [-84, -46, 168, 92], 250, 50, .62, 'cloud'), lay(cloud, [-84, -46, 168, 92], 408, 92, .5, 'cloud b'));
    h.push('<div class="float">');
    // standing things, back to front
    h.push(lay(ground(Q, snow), [10, 250, 460, 160], 0, 0, 1));
    h.push(lay(ITEMS.tree.cypress[2](s === 'autumn' ? '#e59a5a' : '#6fc7a4', '#a87860'), [-54, -236, 108, 252], 262, 292, .5, 'sway slow', 'animation-delay:-2s'), lay(ITEMS.tree.pine[2](s === 'autumn' ? '#d98a5a' : '#62b99a', '#a87860'), [-90, -256, 180, 272], 446, 300, .46, 'sway slow'));
    h.push(lay(house(...S.house) + (snow ? L('M-84 -122L30 -294Q38 -302 46 -294L160 -134', '#fff', 15) + L('M-154 -112L-86 -178', '#fff', 11) : '') + (night ? [[16, -204, 44, 46], [-126, -78, 36, 40], [82, -84, 40, 44]].map(([x, y, w, k]) => `<rect x="${x}" y="${y}" width="${w}" height="${k}" rx="7" fill="#ffd36b" opacity=".78"/>`).join('') : ''), [-176, -312, 352, 334], 352, 318, .62));
    for (let i = 0; i < 4; i++) h.push(dot(292, 152, 15, 'smoke', `animation-delay:${-i * 1.3}s`));
    h.push(lay(bedTree(0, leaf), [-96, -196, 192, 212], 92, 308, 1.12, 'sway slow', 'animation-delay:-1s'));
    h.push(lay(ITEMS.fountain.tiered[2]('#f7ecdc', '#74d3e6', '#ff9ec4'), [-118, -218, 236, 262], 226, 310, .46)); for (let i = 0; i < 8; i++) h.push(dot(226 + (i % 2 ? 1 : -1) * (4 + i % 3 * 3), 240, 5, 'drop', `--x:${(i % 2 ? 1 : -1) * (130 + i * 45)}%;animation-delay:${-i * .17}s`));
    h.push(lay(ITEMS.furniture.lamp[2]('#8a7fb8', '#ffe08a'), [-36, -192, 72, 204], 286, 324, .46)); if (night) h.push(dot(286, 256, 120, 'halo'), dot(344, 262, 150, 'halo'), dot(226, 272, 120, 'halo c'));
    // flowers in front, each with its own rhythm; the player's flower is the star
    const f = [['lavender', '#b9a2ff', 42, 332, .5], ['tulip', '#ff9ec4', 116, 334, .6], ['hyacinth', '#5f95f0', 128, 350, .58], ['daisy', '#fffaf2', 202, 356, .5], ['poppy', '#ef5a5f', 262, 354, .56], ['cosmos', '#ffb04f', 232, 362, .48], ['hibiscus', '#ff8f9e', 392, 344, .56], ['sunflower', '#ffd64a', 428, 334, .62], ['violet', '#9b6fdc', 66, 346, .54]].sort((a, b) => a[3] - b[3]);
    f.forEach(([k, c, x, y, z], i) => h.push(lay(plant(k, c, k === 'sunflower' ? '#8a4a2a' : '#ffc94a'), [-60, -152, 120, 168], x, y, z, 'sway tap', `animation-delay:${(-i * .53).toFixed(2)}s;animation-duration:${(2.9 + i % 4 * .45).toFixed(2)}s`)));
    h.push(lay(plant(m.sp, m.a, m.b) + T('translate(0 -84) scale(.8)', face(m.face)), [-62, -156, 124, 172], 160, 362, 1, 'sway tap hero'));
    // animals and flyers
    h.push(lay(PETS.cat(0), [-62, -96, 124, 108], 338, 362, .58, 'breathe tap'), lay(PETS.robin(0), [-62, -96, 124, 108], 374, 137, .46, 'peck tap'), lay(PETS.bunny(0), [-62, -96, 124, 108], 96, 364, .56, 'hopper'));
    [['#ffab4a', '#fff3c9', 150, 190, 1], ['#9fb8ff', '#fff', 300, 120, .85], ['#ff9ec4', '#fff3c9', 60, 250, .8]].forEach(([c, d, x, y, z], i) => h.push(`<div class="fl f${i}" style="left:${x / W * 100}%;top:${y / H * 100}%;width:${44 * z / W * 100}%">${svg('-30 -24 60 50', PROP.fly(c, d), 'flap')}</div>`));
    h.push(`<div class="fl f3" style="left:52%;top:64%;width:7%">${svg('-34 -52 68 60', PETS.bee(0))}</div>`);
    for (let i = 0; i < 9; i++) h.push(dot(36 + i * 41 % 150, 150 + i * 17 % 60, snow ? 6 : 8, snow ? 'pet flake' : 'pet', `background:${snow ? '#fff' : Q.fall};animation-delay:${(-i * .83).toFixed(2)}s;--x:${(i % 2 ? 1 : -1) * (160 + i * 30)}%`));
    if (night) for (let i = 0; i < 9; i++) h.push(dot(50 + i * 89 % 390, 230 + i * 47 % 110, 7, 'ffly', `animation-delay:${-i * .9}s`));
    return h.join('') + '</div>';
  }
  function backdrop() { // big faint flowers sinking slowly past the title
    const p = PALS[S.pal] || PALS.cream, cols = [p[6], p[9], p[10], p[8]], r = Puzzle.rng(12), kinds = ['sakura', 'daisy', 'rose', 'tulip', 'violet', 'poppy', 'cosmos', 'peony', 'hibiscus', 'lotus', 'dahlia', 'camellia'];
    return Array.from({ length: 20 }, (_, i) => { const z = 34 + r() * 48, t = 17 + (82 - z) * .28 + r() * 6; return flowerIcon(kinds[i % 12], cols[i % 4], sh(cols[(i + 1) % 4], .2), 0).replace('<svg', `<svg style="left:${((i * 37 + r() * 14) % 100 - 6).toFixed(1)}%;width:${z.toFixed(0)}px;--s:${((r() - .5) * 90).toFixed(0)}px;--r:${(r() < .5 ? -1 : 1) * (160 + r() * 260) | 0}deg;animation-duration:${t.toFixed(1)}s;animation-delay:${(-r() * t).toFixed(1)}s"`); }).join('');
  }
  document.getElementById('scene').addEventListener('click', e => { const t = e.target.closest('.tap'); if (!t) return; t.classList.remove('boing'); void t.getBoundingClientRect(); t.classList.add('boing'); setTimeout(() => t.classList.remove('boing'), 750); Snd.fx('pet'); buzz(8); });
  return {
    draw() { // rebuilt only when something in it changed, so the motion never jumps
      const k = JSON.stringify([S.av, S.house, S.pal, season()]); if (k !== key) { key = k; document.getElementById('scene').innerHTML = `<div class="isle">${build()}</div>`; }
      if (rain !== S.pal) { rain = S.pal; document.getElementById('petals').innerHTML = backdrop(); }
    }
  };
})();
