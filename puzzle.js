// Flower Doku - puzzle engine: generator, logic solver (used for grading and for hints)
const Puzzle = (() => {
  const rng = seed => { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const shuffle = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };

  function randomSolution(n, r) {
    const s = [];
    const go = row => {
      if (row === n) return true;
      for (const c of shuffle([...Array(n).keys()], r)) {
        if (s.includes(c) || (row && Math.abs(s[row - 1] - c) < 2)) continue;
        s.push(c); if (go(row + 1)) return true; s.pop();
      }
      return false;
    };
    go(0); return s;
  }
  const nb4 = (n, i) => { const x = i % n, y = i / n | 0, o = []; if (x) o.push(i - 1); if (x < n - 1) o.push(i + 1); if (y) o.push(i - n); if (y < n - 1) o.push(i + n); return o; };

  function grow(n, sol, r) {
    const reg = Array(n * n).fill(-1), w = sol.map(() => .25 + r() * r() * 3);
    sol.forEach((c, y) => reg[y * n + c] = y);
    for (let left = n * n - n; left;) {
      const opts = [];
      for (let i = 0; i < n * n; i++) if (reg[i] < 0) for (const j of nb4(n, i)) if (reg[j] >= 0) opts.push([i, reg[j], w[reg[j]]]);
      let t = r() * opts.reduce((a, o) => a + o[2], 0), k = 0;
      while (k < opts.length - 1 && (t -= opts[k][2]) > 0) k++;
      reg[opts[k][0]] = opts[k][1]; left--;
    }
    return reg;
  }
  function otherSolution(n, reg, sol) {
    const cur = [], used = new Set(), cols = new Set(); let found = null;
    const go = y => {
      if (y === n) { if (cur.some((c, i) => c !== sol[i])) { found = [...cur]; return true; } return false; }
      for (let c = 0; c < n; c++) {
        const g = reg[y * n + c];
        if (cols.has(c) || used.has(g) || (y && Math.abs(cur[y - 1] - c) < 2)) continue;
        cur.push(c); cols.add(c); used.add(g);
        if (go(y + 1)) return true;
        cur.pop(); cols.delete(c); used.delete(g);
      }
      return false;
    };
    go(0); return found;
  }
  function connectedWithout(n, reg, i) {
    const g = reg[i], cells = []; reg.forEach((v, k) => { if (v === g && k !== i) cells.push(k); });
    if (!cells.length) return false;
    const seen = new Set([cells[0]]), q = [cells[0]];
    while (q.length) for (const j of nb4(n, q.pop())) if (j !== i && reg[j] === g && !seen.has(j)) { seen.add(j); q.push(j); }
    return seen.size === cells.length;
  }

  const attacks = (n, reg, a, b) => {
    if (a === b) return false;
    const ax = a % n, ay = a / n | 0, bx = b % n, by = b / n | 0;
    return ax === bx || ay === by || reg[a] === reg[b] || (Math.abs(ax - bx) < 2 && Math.abs(ay - by) < 2);
  };
  // cand[i]: 1 = still possible; flowers: placed cell indexes. Returns the simplest next deduction.
  function logicStep(n, reg, cand, flowers) {
    const all = [...Array(n * n).keys()];
    for (const f of flowers) {
      const el = all.filter(i => cand[i] && attacks(n, reg, f, i));
      if (el.length) return { t: 'nb', src: [f], elim: el, cost: 0 };
    }
    const done = new Set(); flowers.forEach(f => { done.add('g' + reg[f]); done.add('r' + (f / n | 0)); done.add('c' + f % n); });
    const units = [];
    for (const [k, fn] of [['g', i => reg[i]], ['r', i => i / n | 0], ['c', i => i % n]])
      for (let u = 0; u < n; u++) if (!done.has(k + u)) units.push({ k, u, cells: all.filter(i => cand[i] && fn(i) === u) });
    for (const u of units) if (u.cells.length === 1) return { t: 'one', k: u.k, src: all.filter(i => (u.k === 'g' ? reg[i] : u.k === 'r' ? i / n | 0 : i % n) === u.u), place: u.cells[0], cost: 1 };
    const confine = k => {
      for (const [A, B] of [['g', 'r'], ['g', 'c'], ['r', 'g'], ['c', 'g']]) {
        const key = B === 'r' ? i => i / n | 0 : B === 'c' ? i => i % n : i => reg[i];
        const us = units.filter(u => u.k === A).map(u => ({ ...u, set: new Set(u.cells.map(key)) })).filter(u => u.set.size <= k);
        const pick = (st, chosen, set) => {
          if (chosen.length === k) {
            if (set.size !== k) return null;
            const inside = new Set(chosen.flatMap(u => u.cells));
            const el = all.filter(i => cand[i] && set.has(key(i)) && !inside.has(i));
            return el.length ? { t: 'fit', a: A, b: B, count: k, src: [...inside], elim: el, cost: [0, 2, 5, 9][k] } : null;
          }
          for (let i = st; i < us.length; i++) { const s = new Set([...set, ...us[i].set]); if (s.size > k) continue; const r = pick(i + 1, [...chosen, us[i]], s); if (r) return r; }
          return null;
        };
        const r = pick(0, [], new Set()); if (r) return r;
      }
      return null;
    };
    const s1 = confine(1); if (s1) return s1;
    for (const u of [...units].sort((a, b) => a.cells.length - b.cells.length)) {
      const el = all.filter(i => cand[i] && !u.cells.includes(i) && u.cells.every(c => attacks(n, reg, i, c)));
      if (el.length) return { t: 'kill', k: u.k, src: u.cells, elim: el, cost: 2 + Math.min(3, u.cells.length - 1) };
    }
    return confine(2) || confine(3);
  }
  function grade(n, reg, start = []) { // start: flowers that are on the board from the beginning
    const cand = Array(n * n).fill(1), fl = [...start]; start.forEach(i => cand[i] = 0); let score = 0, hard = 0, guard = 0;
    while (fl.length < n && guard++ < 400) {
      const s = logicStep(n, reg, cand, fl); if (!s) return null;
      if (s.elim) { s.elim.forEach(i => cand[i] = 0); } else { fl.push(s.place); cand[s.place] = 0; }
      score += s.cost; hard = Math.max(hard, s.cost);
    }
    return fl.length === n ? score + hard * 3 : null;
  }
  function make(n, seed) {
    const r = rng(seed);
    for (let tries = 0; tries < 400; tries++) {
      const sol = randomSolution(n, r), reg = grow(n, sol, r); let ok = false;
      for (let k = 0; k < 60; k++) {
        const alt = otherSolution(n, reg, sol); if (!alt) { ok = true; break; }
        const c = shuffle(alt.map((c, y) => y * n + c).filter((i, y) => alt[y] !== sol[y]), r).find(i => connectedWithout(n, reg, i) && nb4(n, i).some(j => reg[j] !== reg[i]));
        if (c === undefined) break;
        const o = nb4(n, c).map(j => reg[j]).filter(g => g !== reg[c]); reg[c] = o[r() * o.length | 0];
      }
      if (!ok) continue;
      const score = grade(n, reg);
      if (score !== null) return { n, reg, sol, score };
    }
    return make(n - 1, seed + 1);
  }
  const pack = p => p.n + ':' + p.reg.map(g => 'abcdefghijkl'[g]).join('');
  function unpack(s) {
    const [n, t, a] = s.split(':'), N = +n, num = q => [...q].map(c => c.charCodeAt(0) - 97), reg = num(t);
    return { n: N, reg, sol: a ? num(a) : otherSolution(N, reg, Array(N).fill(-1)) };
  }
  return { rng, shuffle, grade, connectedWithout, nb4, make, pack, unpack, logicStep, attacks };
})();
if (typeof module !== 'undefined') module.exports = Puzzle;
