// TulipDoku - the living garden island on the home screen and the flowers drifting down behind it.
// Every moving thing is its own small picture, so the phone only has to slide and turn them.
const Island = (() => {
  const W = 480, H = 484; let key = '', rain = '';
  // one layer: drawing, its box, where its foot stands, size, motion class, extra style
  const lay = (art, vb, x, y, s, cls = '', st = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.join(' ')}" class="ly ${cls}" aria-hidden="true" style="left:${((x + vb[0] * s) / W * 100).toFixed(2)}%;top:${((y + vb[1] * s) / H * 100).toFixed(2)}%;width:${(vb[2] * s / W * 100).toFixed(2)}%;transform-origin:${(-vb[0] / vb[2] * 100).toFixed(1)}% ${(-vb[1] / vb[3] * 100).toFixed(1)}%;${st}">${art}</svg>`;
  const dot = (x, y, d, cls, st = '') => `<i class="${cls}" style="left:${(x / W * 100).toFixed(2)}%;top:${(y / H * 100).toFixed(2)}%;width:${(d / W * 100).toFixed(2)}%;${st}"></i>`;
  // a root that starts thick and ends in a hair, drawn along a soft curve through the given points
  function root(p, w, f = '#9a6b4f', e = '#694333') {
    const q = []; for (let i = 0; i < p.length - 1; i++) { const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], d = p[i + 2] || c; for (let k = 0; k < 7; k++) { const t = k / 7, m = j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t); q.push([m(0), m(1)]); } } q.push(p.at(-1));
    const l = [], r = []; q.forEach(([x, y], i) => { const [x0, y0] = q[i - 1] || q[i], [x1, y1] = q[i + 1] || q[i], dx = x1 - x0, dy = y1 - y0, n = Math.hypot(dx, dy) || 1, z = w / 2 * Math.pow(1 - i / (q.length - 1), .8) + .7; l.push((x - dy / n * z).toFixed(1) + ' ' + (y + dx / n * z).toFixed(1)); r.unshift((x + dy / n * z).toFixed(1) + ' ' + (y - dx / n * z).toFixed(1)); });
    return P('M' + l.join('L') + 'L' + r.join('L') + 'Z', f, e, 2.2) + (w > 7 ? L('M' + q.slice(1, q.length * .6 | 0).map(([x, y]) => (x - w * .14).toFixed(1) + ' ' + y.toFixed(1)).join('L'), sh(f, .28), w * .16) : '');
  }
  const gem = (x, y, z, c, r = 0) => T(`translate(${x} ${y}) rotate(${r}) scale(${z})`, P('M-7 0L-5 -18L1 -26L7 -17L7 0Z', c, sh(c, -.38), 2.2) + P('M1 -26L2 -15L7 -17Z', sh(c, .5)) + P('M-5 -18L2 -15L2 0L-7 0Z', sh(c, .25)) + P('M-3 -14L-1 -13L-2 -4L-4 -4Z', '#fff'));
  // everything below the grass: dark topsoil, clay, rock with facets, stones, crystals, a fossil, a burrow and roots running through it
  function under() {
    const B = 'M20 320C26 346 44 352 58 364C70 374 74 392 92 396C104 399 108 416 124 421C138 425 146 412 158 418C172 426 176 446 196 452C212 457 218 470 234 470C250 470 254 452 270 447C284 443 290 428 306 424C320 421 328 432 342 424C356 415 358 400 374 394C390 388 394 374 412 366C432 356 454 346 460 320Z';
    const r = Puzzle.rng(7), pebble = (x, y, a, c = '#cdb3a0') => E(x, y, a, a * .68, c, '#6f4b3c', 2, (x * 7) % 40 - 20) + E(x - a * .25, y - a * .22, a * .42, a * .2, sh(c, .45));
    let o = `<clipPath id="islU"><path d="${B}"/></clipPath>` + P(B, '#8d6b62', '#5d4038', 4) + '<g clip-path="url(#islU)">';
    // rock facets at the bottom
    o += P('M60 380L110 372L128 430L90 420Z', '#a07d72') + P('M110 372L170 384L160 430L128 430Z', '#7f5f57') + P('M170 384L214 396L204 470L160 430Z', '#a5837a') + P('M214 396L262 392L240 480L204 470Z', '#84645b') + P('M262 392L312 384L300 440L240 480Z', '#9b786d') + P('M312 384L360 372L352 430L300 440Z', '#7b5b53') + P('M360 372L420 352L390 410L352 430Z', '#a17e73') + L('M170 384L160 430M262 392L240 474M312 384L300 436M110 372L128 424M214 396L204 462', '#6b4c44', 1.8);
    // clay, then topsoil, with wavy borders
    o += P('M0 300V362C40 376 70 366 104 380C138 394 168 384 204 396C240 406 276 388 312 390C350 390 376 370 412 360C440 352 460 346 480 340V300Z', '#b57a58', '#7d5344', 2.5) + P('M0 300V352C50 366 84 358 118 370C160 382 190 372 226 380C270 388 306 372 342 372C384 370 420 350 480 332V300Z', '#c68d68') + P('M0 300V338C44 356 92 350 130 360C172 368 210 362 250 366C300 368 346 358 390 348C420 342 450 332 480 322V300Z', '#7c5142', '#5f3c31', 2) + P('M0 300V330C60 352 140 354 240 357C340 354 420 342 480 316V300Z', '#663f33');
    o += L('M70 373q14 5 26 6M196 388q18 6 34 3M330 381q16 0 30 -5', '#d9a683', 2.4) + times(34, i => C((40 + r() * 400).toFixed(0), (344 + r() * 36).toFixed(0), (1.2 + r() * 1.7).toFixed(1), i % 3 ? '#e0b697' : '#5b382d'));
    o += L('M140 402l10 10l-4 10M284 404l-10 12l6 12M340 396l8 10', '#5f433b', 2);
    o += '</g>';
    // a warm burrow with somebody asleep inside
    o += E(300, 377, 27, 17, '#4b2e28', '#5f3c31', 3) + E(300, 381, 22, 11, '#ffcf7a') + E(300, 385, 20, 7, '#f0a95a') + E(302, 381, 13, 8.5, '#8d7f9c', '#5a4d6b', 2) + C(291, 382, 5.6, '#a497b3', '#5a4d6b', 2) + C(286, 383, 2, '#ff9fb2') + L('M289 380q2 1.6 4 0', '#4a3b58', 1.6) + L('M312 384q7 1 8 -5', '#5a4d6b', 2);
    // fossil shell, bulb, worm
    o += T('translate(196 420)', C(0, 0, 11, '#e9d2bd', '#6f4b3c', 2.2) + L('M8 1C8 -7 -7 -8 -7 1C-7 7 4 7 4 1C4 -3 -3 -3 -3 1', '#a27d68', 2));
    o += T('translate(372 372) rotate(8)', P('M0 -10C9 -6 10 7 0 9C-10 7 -9 -6 0 -10Z', '#f2c9a0', '#a0694a', 2.2) + L('M-3 -5Q-6 1 -3 6M3 -5Q6 1 3 6', '#c98f66', 1.6) + L('M-3 9l-2 6M0 10v7M3 9l2 6', '#a0694a', 1.6)) + L('M226 371q5 -6 10 0t10 0t9 -1', '#8f4a52', 7) + L('M226 371q5 -6 10 0t10 0t9 -1', '#f39aa4', 4.4) + C(255, 370, 1, '#5b2f38');
    o += [[62, 356, 8], [158, 372, 9], [262, 398, 8, '#bda79c'], [342, 404, 10, '#bda79c'], [414, 352, 8], [98, 388, 9, '#bda79c'], [228, 446, 8, '#bda79c'], [146, 407, 6], [176, 358, 5], [338, 362, 6], [440, 338, 5]].map(a => pebble(...a)).join('');
    o += gem(112, 416, .8, '#b79bff', -24) + gem(122, 420, 1, '#9fd8ff', 4) + gem(132, 418, .66, '#b79bff', 30) + gem(268, 444, .7, '#ffa6cf', -18) + gem(277, 440, .95, '#ffc4de', 14) + gem(362, 404, .72, '#8fe3cf', 22);
    // the cherry tree's roots, the strongest ones, and thinner ones from the flowers and the house side
    o += root([[92, 338], [84, 356], [66, 366], [60, 384], [48, 398], [50, 418]], 13) + root([[72, 364], [56, 364], [42, 372], [34, 388]], 6) + root([[96, 340], [104, 362], [92, 384], [100, 408], [90, 430], [96, 452]], 15) + root([[97, 396], [112, 404], [116, 420]], 5) + root([[102, 340], [128, 358], [140, 380], [160, 396], [162, 420], [176, 444], [170, 470]], 13) + root([[146, 384], [136, 400], [140, 420], [134, 438]], 6) + root([[162, 414], [150, 428], [152, 446]], 5);
    o += root([[214, 356], [210, 378], [222, 400], [214, 424], [222, 444]], 8) + root([[218, 394], [236, 404], [242, 420]], 4) + root([[388, 346], [396, 362], [388, 380], [396, 400], [388, 420]], 10) + root([[394, 370], [412, 378], [416, 396]], 5) + root([[330, 352], [326, 366], [336, 384], [326, 408], [332, 430]], 6) + root([[428, 336], [430, 350], [440, 362], [436, 380]], 7);
    return o;
  }
  function ground(Q, snow) {
    const g1 = Q.grass[1], g0 = Q.grass[0], e = sh(g1, -.36), r = Puzzle.rng(21); let o = '';
    o += under();
    o += E(240, 318, 224, 41, sh(g1, -.16), e, 3.5) + times(23, i => { const t = .12 + i / 22 * 2.9, x = 240 + Math.cos(t) * 222, y = 318 + Math.sin(t) * 40, l = 9 + (i * 7 % 5) * 3.2; return P(`M${(x - 10).toFixed(1)} ${(y - 5).toFixed(1)}Q${(x - 7).toFixed(1)} ${(y + l).toFixed(1)} ${x.toFixed(1)} ${(y + l + 2).toFixed(1)}Q${(x + 7).toFixed(1)} ${(y + l).toFixed(1)} ${(x + 10).toFixed(1)} ${(y - 5).toFixed(1)}Z`, sh(g1, i % 2 ? -.16 : -.1), e, 2.4); }) + E(240, 313, 224, 40, g1, e, 3.5) + E(220, 306, 176, 25, g0) + times(20, i => { const t = i / 20 * 6.28, x = 240 + Math.cos(t) * (120 + r() * 88), y = 314 + Math.sin(t) * (18 + r() * 15); return L(`M${(x - 4).toFixed(0)} ${(y - 6).toFixed(0)}l2 6M${x.toFixed(0)} ${(y - 8).toFixed(0)}v8M${(x + 5).toFixed(0)} ${(y - 5).toFixed(0)}l-2 5`, Q.tuft, 2); });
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
    // long loose roots and flowering vines swing slowly under the island, with a few crumbs of rock floating along
    [[206, 448, 13, [[0, 0], [6, 12], [-3, 24], [2, 35]]], [256, 440, 10, [[0, 0], [-6, 12], [5, 24], [0, 40]]], [316, 416, 9, [[0, 0], [5, 16], [-4, 32], [2, 52]]], [118, 412, 9, [[0, 0], [-5, 16], [4, 34], [-2, 58]]]].forEach(([x, y, w, q], i) => h.push(lay(root(q, w, '#87594a') + root(q.slice(1).map(([a, b], j) => [a + j * 7, b + j * 2]), w * .45, '#87594a'), [-26, -4, 52, 70], x, y, 1, 'sway slow', `animation-delay:${-i * 1.4}s`)));
    h.push(lay(ground(Q, snow), [10, 250, 460, 234], 0, 0, 1));
    [[32, 340, 46, '#ff9ec4'], [446, 340, 54, '#ffd25e'], [356, 356, 40, '#b9a2ff'], [186, 358, 36, '#ff9ec4']].forEach(([x, y, n, c], i) => h.push(lay(L(`M0 0C-7 ${n * .3} 7 ${n * .6} 0 ${n}`, '#4d9a66', 3) + times(5, k => { const v = (k + .7) / 5, yy = v * n, xx = Math.sin(v * 6.28) * -3; return E((xx + (k % 2 ? 6 : -6)).toFixed(1), yy.toFixed(1), 5.4, 3.4, k % 2 ? '#86cf95' : '#6fbf84', '#4d9a66', 1.5, k % 2 ? 28 : -28); }) + posy(c)(0, n), [-16, -4, 32, 68], x, y, 1, 'sway slow', `animation-delay:${-i * .9 - .4}s`)));
    [[62, 452, 8], [420, 432, 10], [284, 474, 6]].forEach(([x, y, z], i) => h.push(lay(P(`M${-z} -2L${-z * .4} ${-z * .7}L${z * .6} ${-z * .6}L${z} 0L${z * .3} ${z}L${-z * .5} ${z * .7}Z`, '#a5837a', '#5d4038', 2) + P(`M${-z * .4} ${-z * .7}L${z * .6} ${-z * .6}L0 ${z * .1}Z`, '#c4a297'), [-14, -12, 28, 26], x, y, 1, 'breathe', `animation-delay:${-i}s`)));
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
