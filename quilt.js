// Lale Doku - the patchwork board: every colour region is one piece of fabric, lying edge to edge with its neighbours
const Quilt = (() => {
  const rnd = i => { const v = Math.sin(i * 127.1 + 31.7) * 43758.5; return v - Math.floor(v); };
  // outline of one region as a single shape with rounded corners
  function outline(n, reg, g, r = .1) {
    const inn = (x, y) => x >= 0 && y >= 0 && x < n && y < n && reg[y * n + x] === g, E = {}, add = (a, b) => (E[a] = E[a] || []).push(b);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (inn(x, y)) { if (!inn(x, y - 1)) add([x, y], [x + 1, y]); if (!inn(x + 1, y)) add([x + 1, y], [x + 1, y + 1]); if (!inn(x, y + 1)) add([x + 1, y + 1], [x, y + 1]); if (!inn(x - 1, y)) add([x, y + 1], [x, y]); }
    let d = '';
    for (;;) {
      const s = Object.keys(E).find(k => E[k].length); if (!s) return d; const st = s.split(',').map(Number), L = [st]; let p = st, q = E[s].pop();
      while (q + '' !== st + '') { L.push(q); const o = E[q], dx = q[0] - p[0], dy = q[1] - p[1], k = o.length > 1 ? o.findIndex(v => v[0] - q[0] === -dy && v[1] - q[1] === dx) : 0; p = q; q = o.splice(Math.max(0, k), 1)[0]; }
      const C = L.filter((v, i) => { const a = L[(i + L.length - 1) % L.length], b = L[(i + 1) % L.length]; return !((a[0] === v[0] && v[0] === b[0]) || (a[1] === v[1] && v[1] === b[1])); });
      C.forEach((v, i) => { const to = o => { const l = Math.hypot(o[0] - v[0], o[1] - v[1]); return [0, 1].map(k => +(v[k] + (o[k] - v[k]) / l * r).toFixed(2)); }; d += (i ? 'L' : 'M') + to(C[(i + C.length - 1) % C.length]) + 'Q' + v + ' ' + to(C[(i + 1) % C.length]); }); d += 'Z';
    }
  }
  const WEAVE = h => [`<path d="M.25 .25h.01M.75 .75h.01" stroke="${h}" stroke-width=".13" stroke-linecap="round"/>`, `<path d="M0 .5H1M.5 0V1" stroke="${h}" stroke-width=".16" opacity=".5"/>`, `<path d="M-.1 .6L.6 -.1M.4 1.1L1.1 .4M-.1 .1L.1 -.1M.9 1.1L1.1 .9" stroke="${h}" stroke-width=".09" opacity=".75"/>`, `<path d="M.25 .2v.1M.2 .25h.1M.75 .7v.1M.7 .75h.1" stroke="${h}" stroke-width=".06" stroke-linecap="round"/>`];
  function draw(n, reg, look) {
    let s = '', o = ''; const step = Math.min(75, 950 / (2 * n - 1));
    look.forEach((l, g) => {
      let d = '', w = 99; const R = .075; reg.forEach((r, i) => {
        if (r !== g) return; const x = i % n, y = i / n | 0, e = (X, Y) => X < 0 || Y < 0 || X >= n || Y >= n ? 0 : reg[Y * n + X] === g ? .012 : .026; w = Math.min(w, x + n - 1 - y);
        const l = x + e(x - 1, y), t = y + e(x, y - 1), q = x + 1 - e(x + 1, y), m = y + 1 - e(x, y + 1), k = v => +v.toFixed(3); d += `M${k(l + R)} ${k(t)}H${k(q - R)}Q${k(q)} ${k(t)} ${k(q)} ${k(t + R)}V${k(m - R)}Q${k(q)} ${k(m)} ${k(q - R)} ${k(m)}H${k(l + R)}Q${k(l)} ${k(m)} ${k(l)} ${k(m - R)}V${k(t + R)}Q${k(l)} ${k(t)} ${k(l + R)} ${k(t)}Z`;
      });
      s += `<pattern id="qp${g}" width="1" height="1" patternUnits="userSpaceOnUse"><rect width="1" height="1" fill="${l.bg}"/>${WEAVE(sh(l.bg, .28))[g % 4]}</pattern>`;
      // softly rounded squares with only a hair of cream between them, a touch more where the colour changes
      o += `<g class="pt" style="--w:${Math.round(w * step)}ms"><path d="${d}" fill="url(#qp${g})"/></g>`;
    });
    return svg(`0 0 ${n} ${n}`, `<defs>${s}<clipPath id="qb"><rect width="${n}" height="${n}" rx="${(n * .03).toFixed(2)}"/></clipPath></defs><g clip-path="url(#qb)">${o}</g>`, 'quilt');
  }
  const f = (x, y, s, c, k = 'daisy') => T(`translate(${x} ${y}) scale(${s})`, head(k, c, '#ffd95a'));
  const RULE = () => [P('M-22 -8Q-26 -24 -8 -22Q8 -28 20 -18Q28 -2 18 14Q4 26 -14 18Q-28 10 -22 -8Z', '#ffb3c6', '#d9788f', 2.4) + f(0, -2, .3, '#fff'), L('M-25 0H25M0 -25V25', '#f0a23a', 9) + f(0, 0, .34, '#fff'), f(-11, -9, .24, '#fff') + f(12, 10, .24, '#b79cf0', 'rose') + L('M-20 20L20 -20', '#e5484d', 5)];
  // an X sewn on with thread: a soft band with a row of stitches along each arm
  const XD = ['M-23 -23L23 23', 'M23 -23L-23 23'], X = svg('-50 -50 100 100', `<path d="${XD.join('')}" stroke="#6b3f50" stroke-width="21" stroke-linecap="round"/>` + XD.map(d => `<path d="${d}" stroke="#fff6e6" stroke-width="15.5" stroke-linecap="round"/><path d="${d}" stroke="#c9496f" stroke-width="4.6" stroke-linecap="round" stroke-dasharray="7.4 8.86"/>`).join(''), 'xx');
  return { draw, outline, X, rules: () => RULE().map((r, i) => `<div>${svg('-28 -28 56 56', r)}<span>${t('rule' + (i + 1))}</span></div>`).join('') };
})();
// the first "L" of the title is a whole tulip: stem and leaf make the letter
const laleL = c => `<svg viewBox="-34 -50 66 100" class="tu tl"><path d="M-9 -2C-9 20 -9 30 -9 40" stroke="#35805a" stroke-width="15" stroke-linecap="round" fill="none"/><path d="M-9 42C-4 22 14 18 30 26C28 40 12 48 -9 46Z" fill="#5cb878" stroke="#35805a" stroke-width="4" stroke-linejoin="round"/><path d="M-9 -2V40" stroke="#5cb878" stroke-width="8" stroke-linecap="round"/><g transform="translate(-9 -22) scale(.58)"><path d="M0 45C-35 42 -43 4 -36 -40L-15 -15L0 -44L15 -15L36 -40C43 4 35 42 0 45Z" fill="${c}" stroke="${sh(c, -.3)}" stroke-width="7" stroke-linejoin="round"/><path d="M0 -44C-15 -18 -17 20 0 45C17 20 15 -18 0 -44Z" fill="${sh(c, .3)}"/></g></svg>`;
// a tulip cup
const tulipU = c => `<svg viewBox="-50 -50 100 100" class="tu"><path d="M0 45C-35 42 -43 4 -36 -40L-15 -15L0 -44L15 -15L36 -40C43 4 35 42 0 45Z" fill="${c}" stroke="${sh(c, -.3)}" stroke-width="5" stroke-linejoin="round"/><path d="M0 -44C-15 -18 -17 20 0 45C17 20 15 -18 0 -44Z" fill="${sh(c, .3)}"/></svg>`;
