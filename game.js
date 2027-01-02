// Lale Doku - screens, the puzzle board, rewards and settings
const TILES = ['#c46ba9', '#e39c38', '#f2d675', '#8dd07a', '#71c9f5', '#ffb1cb', '#50a6a2', '#a5714f', '#a79bf0', '#ea7566', '#5f6c94', '#cdc3bb'];
const POWERS = [['hint', 1], ['black', 21], ['white', 26], ['bouquet', 31]];
const COUNTRIES = 'TR DE AT CH FR BE ES MX AR CO CL PE US GB IE CA AU NZ RU BY KZ UA AZ IT PT BR NL SE NO DK FI PL CZ SK HU RO BG GR CY RS HR BA AL MK GE AM JP KR CN TW HK IN ID PH TH VN MY SG IL PS JO LB SA AE QA EG MA TN DZ NG KE ZA'.split(' ');
const flag = c => String.fromCodePoint(...[...c].map(x => 127397 + x.charCodeAt(0)));
let scr = 'home', G = null, mode = null, hintStep = null, note = null;
const isOpen = k => S.lv >= POWERS.find(p => p[0] === k)[1];

function go(s, arg) {
  if (scr === 'garden' && s !== 'garden') { Garden.close(); Mini.stop(); }
  scr = s; document.querySelectorAll('.scr').forEach(e => e.classList.toggle('on', e.id === s));
  if (s === 'home') home(); if (s === 'streak') streakScr(); if (s === 'garden') Garden.open(arg); if (s === 'game') drawGame();
}
Garden.exit = () => go('home');

/* ---------- home ---------- */
// "install" button: only on the game's own website, and only while it runs in a browser tab
let installer = null; const INAPP = matchMedia('(display-mode: fullscreen)').matches, WEB = () => !INAPP && !Rem.app && !window.claude && location.protocol.startsWith('http') && !matchMedia('(display-mode: standalone)').matches && !navigator.standalone;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installer = e; if (scr === 'home') home(); });
addEventListener('appinstalled', () => { installer = null; $('insBtn').hidden = true; });
async function install() {
  Snd.fx('tap'); if (installer) { const i = installer; installer = null; i.prompt(); await i.userChoice.catch(() => { }); return home(); }
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent); dialog(t('install'), `<div class="art"><img src="icons/icon-192.png" alt="" style="width:110px;border-radius:26px"></div><p>${t(ios ? 'instI' : 'instA')}</p><p style="font-size:14px;user-select:text;-webkit-user-select:text;overflow-wrap:anywhere">${esc(location.href.split('#')[0])}</p><button class="big" data-cp>${t('copyL')}</button>`, 'c', undefined, { x: () => { }, cp: () => navigator.clipboard?.writeText(location.href.split('#')[0]).then(() => toast(t('copied')), () => { }) });
}
if (!$('insBtn')) { const b = document.createElement('button'); b.id = 'insBtn'; document.querySelector('#home nav').append(b); } // an older saved page may lack it
$('insBtn').onclick = install;
function home() {
  $('insBtn').hidden = !WEB(); $('insBtn').innerHTML = ic('down') + t('install');
  document.documentElement.lang = S.lang; $('turnT').textContent = t('upright');
  $('avBtn').innerHTML = avatarArt(S.av) + `<b>${esc(S.name)}</b>`; $('avBtn').setAttribute('aria-label', t('profile'));
  $('stBtn').innerHTML = flowerIcon('sunflower', '#ffc93d', '#8a4a2a') + `<span>${streakNow()}<small>${t('streak')}</small></span>`; $('stBtn').setAttribute('aria-label', t('streak'));
  $('setBtn').innerHTML = ic('gear'); $('setBtn').setAttribute('aria-label', t('settings'));
  const p = PALS[S.pal] || PALS.cream; $('logo').innerHTML = `<span>${laleL(S.pal === 'rose' ? '#ef5f86' : p[10])}ALE</span><span>D${flowerIcon('gerbera', p[9], '#ffe27a', 0)}KU</span>`; Loader.title({ h: $('logo').innerHTML, c: p[VARS.indexOf('logo')], b: sewn(p).cloth });
  Island.draw(); setTimeout(Rem.ask, 900);
  $('playBtn').textContent = t('level') + ' ' + S.lv; if (S.lang === 'tr') $('playBtn').textContent = S.lv + '. Seviye';
  const lk = S.lv <= 21, dn = S.day === dayStr(); $('dayBtn').className = 'big' + (lk || dn ? ' off' : ''); $('dayBtn').innerHTML = (lk ? ic('lock') : dn ? ic('check') : '') + `<span>${t('daily')}${lk ? `<small>${t('dailyLock')}</small>` : dn ? '<small id="dayLeft"></small>' : ''}</span>`; tick();
  const gl = !gardenOpen(); $('garBtn').className = 'big ' + (gl ? 'off' : 'green'); $('garBtn').innerHTML = (gl ? ic('lock') : flowerIcon('tulip', '#ffb1cb', '#ffe27a')) + `<span>${t('garden')}${gl ? `<small>${t('dailyLock')}</small>` : ''}</span>${gardenNews() ? '<i class="dot"></i>' : ''}`;
}
$('playBtn').onclick = () => { Snd.fx('tap'); startLevel(); };
$('dayBtn').onclick = () => { Snd.fx('tap'); if (S.lv <= 21) return toast(t('dailyLock')); if (S.day === dayStr()) return toast(t('dailyDone')); startDaily(); };
$('garBtn').onclick = () => { Snd.fx('tap'); if (!gardenOpen()) return toast(t('dailyLock')); go('garden'); };
// countdown to the next Daily Challenge (local midnight)
function tick() { const e = $('dayLeft'); if (!e || scr !== 'home') return; const n = new Date(), m = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1), s = Math.max(0, Math.round((m - n) / 1000)), f = v => String(v).padStart(2, '0'); if (S.day !== dayStr()) return home(); e.textContent = t('nextDay', f(s / 3600 | 0) + ':' + f((s / 60 | 0) % 60) + ':' + f(s % 60)); }
setInterval(tick, 1000);
// the garden opens once, with everything collected on the way
function openGarden() { S.gOpen = 1; S.gStep = 0; S.gDay = dayStr(); S.gLv = S.lv; save(); Snd.fx('gift'); confetti(); const bag = S.inv.filter(i => i.bed == null && i.x == null).length; dialog(t('gWait'), `<div class="art" style="width:200px">${svg('-176 -312 352 340', house(...S.house))}</div><p>${t('gWaitD')}</p><div class="pays">${coin('pollen', S.pollen)}${coin('drop', S.water)}</div><p class="mid">${t('things', bag)}</p><button class="big green" data-g>${t('gGo')}</button><button class="big line" data-c>${t('cont')}</button>`, 'c', null, { g: () => { chain = null; go('garden'); }, c: () => chain ? chain() : home() }); }
$('stBtn').onclick = () => { Snd.fx('tap'); go('streak'); };
$('setBtn').onclick = $('gSet').onclick = () => { Snd.fx('tap'); settings(); };
$('avBtn').onclick = () => { Snd.fx('tap'); profile(); };
$('gBack').onclick = $('gHome').onclick = () => { Snd.fx('tap'); go('home'); };
$('sBack').onclick = () => { Snd.fx('tap'); chain ? chain() : go('home'); };

/* ---------- starting puzzles ---------- */
const hash = s => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
// after the last level the hardest half comes round again, turned and mirrored so that it plays as new
function levelPuzzle(n) {
  const M = LEVELS.length; if (n <= M) return Puzzle.unpack(LEVELS[n - 1]);
  const k = n - M - 1, half = M >> 1, p = Puzzle.unpack(LEVELS[half + k % half]), z = p.n, way = (k / half | 0) % 7 + 1, reg = [], sol = [];
  for (let y = 0; y < z; y++) for (let x = 0; x < z; x++) { let a = x, b = y; if (way & 1) a = z - 1 - a; if (way & 2) b = z - 1 - b; if (way & 4) [a, b] = [b, a]; reg.push(p.reg[b * z + a]); if (p.sol[b] === a) sol[y] = x; }
  return { n: z, reg, sol };
}
function dress(p, seed) { // give each colour region its own tile colour, flower kind and petal colour
  const r = Puzzle.rng(seed), n = p.n, near = new Set(); p.reg.forEach((g, i) => { for (const j of [i % n < n - 1 ? i + 1 : -1, i + n < n * n ? i + n : -1]) if (j >= 0 && p.reg[j] !== g) near.add(Math.min(g, p.reg[j]) * 20 + Math.max(g, p.reg[j])); });
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); let tiles, best = -1; // neighbours get clearly different colours
  for (let k = 0; k < 80; k++) { const c = Puzzle.shuffle([...TILES], r), m = Math.min(...[...near].map(v => { const a = rgb(c[v / 20 | 0]), b = rgb(c[v % 20]); return Math.hypot(...a.map((x, i) => x - b[i])); })); if (m > best) { best = m; tiles = c; } }
  const sp = Puzzle.shuffle([...SPECIES], r);
  return Array.from({ length: p.n }, (_, i) => { const a = rgb(tiles[i]), ok = TINTS.filter(x => Math.hypot(...rgb(x[1]).map((v, k) => v - a[k])) > 135), c = ok[r() * ok.length | 0] || TINTS[9]; return { bg: tiles[i], sp: sp[i], a: c[1], b: c[2] }; });
}
const day3 = k => k === 'day' && standing('beehive') ? 4 : 3;
function setup(p, kind, key, seed) {
  G = { ...p, kind, key, cell: Array(p.n * p.n).fill(0), lives: day3(kind), max: day3(kind), lost: 0, help: 0, score: 0, t0: Date.now(), look: dress(p, seed), over: false };
  const c = S.cur && S.cur[kind]; if (c && c.key === key && c.cell.length === G.cell.length) { G.cell = [...c.cell].map(Number); G.lives = c.lives; G.score = c.score; G.lost = c.lost || 0; G.help = c.help || 0; G.max = Math.max(G.max, G.lives); }
  const gv = kind !== 'day' ? GIVEN[+key.slice(1) - 1] : ''; if (gv && gv !== '-') { const y = gv.charCodeAt(0) - 97; G.given = y * p.n + p.sol[y]; G.cell[G.given] = 2; }
  G.undo = []; if (kind === 'tut' || (key === 'c1' && S.lv === 1 && !S.tut && G.given != null && flowersOn().length < 2)) G.tut = { wait: 1 }; mode = hintStep = note = null; go('game'); deal(); Snd.preload(['letsgo', 'nice', 'good', 'lovely', 'great', 'yay', 'lastone', 'oops', 'youdidit']);
}
function startLevel() { setup(levelPuzzle(S.lv), 'lv', 'c' + S.lv, S.lv * 7 + 3); unlockCheck(); }
function startTut() { setup(levelPuzzle(1), 'tut', 't1', 10); }
function startDaily() { const d = dayStr(), h = hash(d); const a = DAILY[Math.round(new Date(d + 'T12:00Z') / 864e5) % DAILY.length].split(':'), num = s => [...s].map(c => c.charCodeAt(0) - 97); setup({ n: +a[0], reg: num(a[1]), sol: num(a[2]) }, 'day', d, h); }
function keep() { if (G.kind === 'tut') return; S.cur = S.cur || {}; if (G.over) delete S.cur[G.kind]; else S.cur[G.kind] = { key: G.key, cell: G.cell.join(''), lives: G.lives, score: G.score, lost: G.lost, help: G.help }; save(); }
function unlockCheck() {
  for (const [k, l] of POWERS) if (k !== 'hint' && S.lv >= l && !S.unl.includes(k)) {
    S.unl.push(k); S.pow[k] += 3; save(); Snd.fx('gift');
    dialog(t('unlocked'), `<div class="art">${POWER[k]()}</div><h3>${t(k)} ×3</h3><p>${t(k + 'D')}</p><button class="big" data-x>${t('cont')}</button>`, 'c', () => { drawGame(); unlockCheck(); }); return;
  }
}

/* ---------- board ---------- */
// on the board the leaves stay put and the head moves: round blooms twirl, upright ones sway
const UPRIGHT = ['tulip', 'crocus', 'lotus', 'lavender', 'hyacinth', 'foxglove', 'bluebell', 'snowdrop', 'orchid', 'pansy', 'iris'];
const live = l => svg('-52 -52 104 104', C(0, 0, 47, '#fff').replace('<circle', '<circle opacity=".42"') + leaf2('#7cc37c'), 'fw') + svg('-52 -52 104 104', head(l.sp, l.a, l.b), 'fw hd ' + (UPRIGHT.includes(l.sp) ? 'sway' : 'spin'));
const fw = (l, c = 'fw') => svg('-52 -52 104 104', C(0, 0, 47, '#fff').replace('<circle', '<circle opacity=".42"') + leaf2('#7cc37c') + head(l.sp, l.a, l.b), c);
function drawGame() {
  if (!G) return; const n = G.n;
  $('gBack').innerHTML = ic('back'); $('gBack').setAttribute('aria-label', t('home')); $('gSet').innerHTML = ic('gear'); $('gSet').setAttribute('aria-label', t('settings'));
  $('gLvL').textContent = G.kind === 'day' ? t('daily') : t('level'); $('gLv').textContent = G.kind === 'day' ? new Intl.DateTimeFormat(S.lang, { day: 'numeric', month: 'short' }).format(new Date(G.key + 'T12:00')) : G.kind === 'tut' ? 1 : S.lv; $('gScL').textContent = t('score');
  $('rules').innerHTML = Quilt.rules();
  $('board').classList.toggle('tiny', n > 10); $('game').classList.toggle('hard', n > 10); $('board').style.gridTemplateColumns = `repeat(${n},1fr)`; $('board').style.gridTemplateRows = `repeat(${n},1fr)`;
  $('board').innerHTML = G.reg.map((g, i) => `<div class="cell" data-i="${i}"></div>`).join(''); G.el = [...$('board').children]; $('board').insertAdjacentHTML('beforeend', Quilt.draw(n, G.reg, G.look)); regionLines(); G.cell.forEach((v, i) => v && paint(i)); if (G.area != null) lightArea(G.area);
  if (G.given != null) G.el[G.given].classList.add('given');
  $('coach').textContent = G.kind === 'lv' && S.lv < 4 && !G.tut ? t('coach') + (G.given != null ? ' ' + t('givenD') : '') : ''; info(); powers(); panel(); undoBtn(); if (G.tut && !G.tut.wait) tutShow(); fit();
}
// optional bold lines along the borders of the colour regions
function regionLines() {
  $('board').querySelector('.rl')?.remove(); if (!S.opt.lines) return; const n = G.n; const d = G.look.map((l, g) => Quilt.outline(n, G.reg, g)).join('');
  $('board').insertAdjacentHTML('beforeend', svg(`0 0 ${n} ${n}`, `<path d="${d}" fill="none" stroke="#4b3038" stroke-width="${n > 10 ? .13 : .1}" stroke-linecap="round" stroke-linejoin="round"/>`, 'rl'));
}
// undo takes back the last X's (one tap or one slide); flowers and lives stay
function undoBtn() { const b = $('gUndo'); if (!b) return; b.innerHTML = ic('undo'); b.setAttribute('aria-label', t('undo')); b.disabled = G.over || !G.undo.length; }
const mark = (i, was) => { if (P0) (P0.log = P0.log || []).push([i, was]); };
const logged = l => { if (l?.length) { G.undo.push(l); if (G.undo.length > 60) G.undo.shift(); } undoBtn(); };
function undo() { if (!G || G.over || G.busy || P0) return; clearHint(); let hit = false; while (!hit && G.undo.length) for (const [i, was] of G.undo.pop().reverse()) if (G.cell[i] !== 2 && G.cell[i] !== was) { G.cell[i] = was; paint(i); hit = true; } if (hit) { Snd.fx('un'); buzz(8); keep(); } lastTap = { i: -1, t: 0 }; undoBtn(); }

/* ---------- guided first puzzle ---------- */
const HAND = svg('0 0 54 60', '<path d="M15 27V9a5.5 5.5 0 0 1 11 0V25l3-1a5 5 0 0 1 6 2a5 5 0 0 1 7 2.500a5 5 0 0 1 6 4.500V43C48 52 42 57 33 57H29C22 57 18 53 14 47L6 36C3 31 9 27 13 31L15 33Z" fill="#fffdf8" stroke="#8a5452" stroke-width="3" stroke-linejoin="round"/>');
function tutNext() {
  if (!G.tut) return; const n = G.n, g = G.given, y = g / n | 0, x = g % n, all = G.cell.map((_, i) => i), open = f => all.filter(i => !G.cell[i] && f(i / n | 0, i % n, i));
  const sets = [(r) => r === y, (r, c) => c === x, (r, c) => Math.abs(r - y) < 2 && Math.abs(c - x) < 2, (r, c, i) => G.reg[i] === G.reg[g]];
  let k = 0, l = []; for (; k < 4; k++) if ((l = open(sets[k])).length) break;
  let msg = k < 4 ? t('tu' + k) : '', place = null;
  if (k === 4) { const s = Puzzle.logicStep(n, G.reg, G.cell.map(v => v ? 0 : 1), flowersOn()) || deep(); if (s.place != null) { place = s.place; l = [place]; msg = t('tu4'); } else { l = s.elim; msg = t('h_' + (s.t === 'fit' ? 'fit_' + s.a + s.b : s.t), s.count); } }
  G.tut = { cells: l, place, msg }; tutShow();
}
function tutShow() {
  const q = G.tut, b = $('board'), n = G.n; b.classList.add('tut'); G.el.forEach((e, i) => e.classList.toggle('now', q.cells.includes(i))); $('hand')?.remove(); panel(); undoBtn();
  const a = q.cells.find(i => !G.cell[i]) ?? q.cells[0], z = q.cells[q.cells.length - 1], P = i => [(i % n + .5) / n * 100, ((i / n | 0) + .5) / n * 100], line = (a / n | 0) === (z / n | 0) || a % n === z % n, [x, y] = P(a), [u, v] = P(line ? z : a), w = b.clientWidth / 100;
  b.insertAdjacentHTML('beforeend', `<div id="hand" class="${q.place == null && a !== z && line ? 'sl' : 'tp'}" style="left:${x}%;top:${y}%;--hx:${(u - x) * w}px;--hy:${(v - y) * w}px">${HAND}</div>`); fit();
}
function tutEnd(done) {
  const re = G.kind === 'tut'; G.tut = null; G.undo = []; S.tut = 1; save(); $('hand')?.remove(); $('board').classList.remove('tut'); G.el.forEach(e => e.classList.remove('now'));
  if (re) { if (!done) return go('home'); panel(); return setTimeout(() => dialog(t('howto'), `<div class="art">${POWER.hint()}</div><p>${t('tuEnd')}</p><button class="big" data-h>${t('ok')}</button>`, 'c', () => go('home'), { h: () => go('home') }), 900); }
  if (done) { note = t('tuEnd'); noteI = 'hint'; } $('coach').textContent = done ? '' : t('coach') + ' ' + t('givenD'); panel(); undoBtn(); fit();
}
function fit() { if (scr !== 'game') return; const m = $('mid'), c = $('coach'), room = m.clientHeight - $('tray').offsetHeight - 26; c.style.display = ''; let h = room - (c.textContent ? c.offsetHeight : 0); if (h < 230 && c.textContent) { c.style.display = 'none'; h = room; } // no room for both: the board comes first
  $('board').style.setProperty('--bs', Math.max(190, h) + 'px'); }
const fitRO = new ResizeObserver(fit); fitRO.observe($('mid'));
function paint(i) { const v = G.cell[i]; G.el[i].innerHTML = v === 1 ? Quilt.X : v === 2 ? live(G.look[G.reg[i]]) : ''; if (v === 2) G.el[i].style.setProperty('--d', -(i * 7 % 60) / 10 + 's'); }
function info() {
  $('gSc').textContent = G.score; $('lives').innerHTML = Array.from({ length: G.max }, (_, i) => svg('-24 -24 48 48', IC.butterfly, i >= G.lives ? 'gone' : '')).join(''); $('lives').setAttribute('aria-label', G.lives + '/' + G.max);
  // top bar: a found colour shows its flower, a missing one is only a small plain square
  const got = G.look.map((l, g) => G.cell.some((v, i) => v === 2 && G.reg[i] === g)), fresh = got.findIndex((v, g) => v && G.seen && !G.seen[g]); G.seen = got;
  $('tray').innerHTML = G.look.map((l, g) => got[g] ? svg('-50 -50 100 100', leaf2('#7cc37c') + head(l.sp, l.a, l.b), 'on' + (g === fresh ? ' new' : '')) : svg('-52 -52 104 104', R(-25, -25, 50, 50, 13, l.bg, '#fff6e6', 7), 'miss')).join('');
}
const isSol = i => G.sol[i / G.n | 0] === i % G.n, flowersOn = () => G.cell.map((v, i) => v === 2 ? i : -1).filter(i => i >= 0);
// spoken and floating cheers grow with the run of correct flowers in this puzzle
const CHEER = [['nice', 'Nice!'], ['good', 'Good job!'], ['lovely', 'Lovely!'], ['great', 'Great!'], ['yay', 'Yay!'], ['welldone', 'Well done!'], ['sweet', 'So pretty!'], ['awesome', 'Awesome!'], ['wonderful', 'Wonderful!'], ['beautiful', 'Beautiful!'], ['amazing', 'Amazing!'], ['brilliant', 'Brilliant!'], ['fantastic', 'Fantastic!'], ['perfect', 'Perfect!'], ['incredible', 'Incredible!'], ['unstoppable', 'Unstoppable!']];
const TIER = [[0, 5], [3, 10], [7, 14], [10, 16]]; let lastCheer = '';
function cheer(i) {
  G.run = (G.run || 0) + 1; const left = G.n - flowersOn().length, [a, b] = TIER[Math.min(3, G.run - 1 >> 1)], c = left === 1 ? ['lastone', 'Last one!'] : pick(CHEER.slice(a, b).filter(x => x[0] !== lastCheer)); lastCheer = c[0]; // the words float up every time, the voice joins only now and then so it stays special
  G.hush = (G.hush || 0) - 1; if (left && (left === 1 || G.hush < 0)) { Snd.say(c[0], .12); G.hush = 1 + (Math.random() * 2 | 0); }
  const e = document.createElement('div'), n = G.n, x = i % n, y = i / n | 0; e.className = 'cheerw'; e.textContent = left ? c[1] : 'Perfect!'; e.style.cssText = `left:${Math.min(76, Math.max(24, (x + .5) / n * 100))}%;top:${Math.max(9, y / n * 100)}%;--c:${pick(['#f0932a', '#e8638f', '#8d6be0', '#33a27a', '#3b8fd6'])}`; $('board').append(e); setTimeout(() => e.remove(), 1250);
  for (let k = 0; k < 9; k++) { const s = document.createElement('i'), t = k * .7; s.className = 'spk'; s.style.cssText = `left:${(x + .5) / n * 100}%;top:${(y + .5) / n * 100}%;--x:${Math.cos(t) * 58}px;--y:${Math.sin(t) * 58}px;background:${TINTS[k][1]}`; $('board').append(s); setTimeout(() => s.remove(), 750); }
  G.el.forEach((q, j) => { if (G.cell[j] === 2 && j !== i) { q.classList.remove('hop'); void q.offsetWidth; q.classList.add('hop'); } });
}
// tiles fly in from the lower left to the upper right
function deal() {
  const n = G.n, step = Math.min(75, 950 / (2 * n - 1)), me = G; G.busy = true; $('board').classList.add('deal'); G.el.forEach((e, i) => e.style.setProperty('--w', (i % n + n - 1 - (i / n | 0)) * step + 'ms'));
  for (let k = 0; k < 2 * n - 1; k++) setTimeout(() => { if (G === me && scr === 'game') { Snd.lay(k, n); if (k % 4 === 0) buzz(5); } }, k * step + 60);
  setTimeout(() => { if (G !== me) return; G.busy = false; $('board').classList.remove('deal'); if (G.tut) tutNext(); if (scr === 'game' && $('modal').hidden) Snd.say('letsgo'); }, (2 * n - 1) * step + 430);
}
function place(i, helped) {
  G.cell[i] = 2; paint(i); Snd.fx('flower'); buzz(18); if (!helped) G.score += 100 + Math.max(0, 75 - ((Date.now() - (G.tl || G.t0)) / 1000 | 0) * 3); G.tl = Date.now(); if (!helped) { S.row++; track('find'); track('row', S.row, true); }
  if (!helped) cheer(i); clearArea(); info(); if (flowersOn().length === G.n) win(); else keep();
}
function tryFlower(i) {
  if (G.tut) { if (i !== G.tut.place) return; place(i, true); cheer(i); return tutEnd(true); }
  if (G.over || G.cell[i] === 2) return; if (isSol(i)) return place(i);
  G.cell[i] = 1; paint(i); G.lives--; G.lost++; S.row = 0; asks().forEach(q => { if (q.k === 'row' && q.p < q.n) q.p = 0; }); const e = G.el[i]; e.classList.add('bad'); setTimeout(() => e.classList.remove('bad'), 450); G.run = 0; Snd.fx('bad'); Snd.say(G.lives <= 0 ? 'tryagain' : G.lives === 1 ? 'careful' : pick(['oops', 'almost']), .15); buzz([40, 40, 60]); info(); toast(t('wrong'));
  if (G.lives <= 0) { G.over = true; keep(); setTimeout(() => dialog(t('lose'), `<div class="art">${svg('-24 -24 48 48', IC.butterfly)}</div><button class="big" data-r>${t('retry')}</button><button class="big line" data-h>${t('home')}</button>`, 'c', null, { r: () => { S.cur && delete S.cur[G.kind]; G.kind === 'day' ? startDaily() : startLevel(); }, h: () => go('home') }), 600); } else keep();
}
/* one tap = X, two quick taps or a long press = flower, slide = paint or erase X */
let P0 = null, lastTap = { i: -1, t: 0 };
const cellAt = e => { const b = $('board').getBoundingClientRect(), k = (b.width - 12) / G.n, x = Math.floor((e.clientX - b.left - 6) / k), y = Math.floor((e.clientY - b.top - 6) / k); return x >= 0 && y >= 0 && x < G.n && y < G.n ? y * G.n + x : -1; };
const setX = (i, v) => { if (i < 0 || G.cell[i] === 2 || G.cell[i] === v) return; if (G.tut && (G.tut.place != null || !G.tut.cells?.includes(i))) return; mark(i, G.cell[i]); G.cell[i] = v; paint(i); Snd.fx(v ? 'x' : 'un'); buzz(6); if (v) bloomX(i); };
// now and then an X on a right square makes a few little flowers pop out of it. Each square decides once, so tapping it again and again tells nothing.
const STILL = matchMedia('(prefers-reduced-motion: reduce)');
function bloomX(i) {
  if (G.tut || G.over || isSol(i) || (G.bl ||= {})[i]) return; G.bl[i] = 1; const n = performance.now(); if (Math.random() > .2 || n - (G.blT || -1e4) < 1500 || STILL.matches) return; G.blT = n;
  const b = $('board').getBoundingClientRect(), a = $('app').getBoundingClientRect(), k = (b.width - 12) / G.n, x = b.left - a.left + 6 + (i % G.n + .5) * k, y = b.top - a.top + 6 + ((i / G.n | 0) + .5) * k, m = 6 + Math.random() * 3 | 0;
  for (let j = 0; j < m; j++) { const d = document.createElement('div'), c = pick(TINTS), w = (j + Math.random() * .7) / m * 6.283, r = 30 + Math.random() * 34, z = 13 + Math.random() * 11; d.className = 'popf'; d.innerHTML = j % 3 === 2 ? svg('-8 -8 16 16', P('M0 -7C6 -3 5 5 0 7C-5 5 -6 -3 0 -7Z', c[1], sh(c[1], -.25), 1)) : flowerIcon(pick(SPECIES), c[1], c[2], 0); d.style.cssText = `left:${x - z / 2}px;top:${y - z / 2}px;width:${z}px;--x:${(Math.cos(w) * r).toFixed(0)}px;--y:${(Math.sin(w) * r - 12).toFixed(0)}px;--r:${(Math.random() * 400 - 200).toFixed(0)}deg;animation-delay:${(j * 18)}ms`; $('app').append(d); setTimeout(() => d.remove(), 1300); }
}
$('board').addEventListener('pointerdown', e => {
  if (!G || G.over || G.busy || P0) return; const i = cellAt(e); if (i < 0) return; if (mode === 'bouquet') { mode = null; panel(); } if (mode) return aimed(i); clearHint(); if (note) { note = null; panel(); } try { $('board').setPointerCapture(e.pointerId); } catch (_) { }
  P0 = { id: e.pointerId, i, last: i, v: G.cell[i] === 1 && !G.tut ? 0 : 1, fl: G.cell[i] === 2, x: e.clientX, y: e.clientY, slid: false, hold: setTimeout(() => { if (P0 && !P0.slid && !P0.fl) { P0.done = true; tryFlower(i); } }, 520) };
});
$('board').addEventListener('pointermove', e => {
  if (!P0 || P0.id !== e.pointerId || P0.done) return;
  for (const q of (e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e])) { const n = Math.ceil(Math.hypot(q.clientX - P0.x, q.clientY - P0.y) / 8) || 1; for (let k = 1; k <= n; k++) { const i = cellAt({ clientX: P0.x + (q.clientX - P0.x) * k / n, clientY: P0.y + (q.clientY - P0.y) * k / n }); if (i >= 0 && i !== P0.last) { if (!P0.slid) { P0.slid = true; clearTimeout(P0.hold); setX(P0.i, P0.v); } setX(i, P0.v); P0.last = i; } } P0.x = q.clientX; P0.y = q.clientY; }
});
const endTap = e => {
  if (!P0 || P0.id !== e.pointerId) return; const p = P0; P0 = null; clearTimeout(p.hold); if (p.done) return; if (p.slid) { logged(p.log); keep(); tutCheck(); return; } if (p.fl || e.type === 'pointercancel') return;
  const n = performance.now(); if (lastTap.i === p.i && n - lastTap.t < 330) { lastTap = { i: -1, t: 0 }; if (G.undo.at(-1)?.length === 1 && G.undo.at(-1)[0][0] === p.i) G.undo.pop(); tryFlower(p.i); if (G) undoBtn(); return; } lastTap = { i: p.i, t: n }; P0 = p; setX(p.i, p.v); P0 = null; logged(p.log); keep(); tutCheck();
};
const tutCheck = () => { if (G.tut?.cells && G.tut.place == null && G.tut.cells.every(i => G.cell[i])) { Snd.fx('flower'); tutNext(); } };
$('board').addEventListener('pointerup', endTap); $('board').addEventListener('pointercancel', endTap);

/* ---------- helpers ---------- */
let noteI = 'bouquet';
function powers() { $('powers').innerHTML = `<button id="gUndo" class="pw un"></button>` + POWERS.map(([k, l]) => isOpen(k) ? `<div class="pwb"><button class="pw" data-k="${k}" aria-label="${t(k)}">${POWER[k]()}<b>${S.pow[k]}</b></button>${Ads.on() && Ads.left() ? `<button class="adp" data-ad="${k}" aria-label="${t('adWatch')}: ${t(k)} +1">${ic('play')}+1</button>` : ''}</div>` : `<button class="pw lk" data-k="${k}" aria-label="${t(k)}">${POWER[k]()}<span>Lv.${l}</span><i>${ic('lock')}</i></button>`).join(''); undoBtn(); }
$('powers').onclick = e => { const b = e.target.closest('button'); if (!b || G.over || G.busy) return; if (b.id === 'gUndo') return undo(); if (b.dataset.ad) { Snd.fx('tap'); return Ads.offer(b.dataset.ad); } const k = b.dataset.k; Snd.fx('tap'); if (!isOpen(k)) return toast(t(k) + ' · ' + t('unlockAt', POWERS.find(p => p[0] === k)[1])); if (S.pow[k] < 1) return Ads.offer(k); clearHint(); if (k === 'hint') return hint(); mode = k; panel(); };
const spend = k => { S.pow[k]--; G.help++; powers(); };
function panel() {
  const el = $('panel'), show = mode || hintStep || note || G.tut?.msg; el.hidden = !show; $('powers').hidden = !!show; if (!show) return;
  if (G.tut) { el.innerHTML = `<div class="hd">${POWER.hint()}<p>${G.tut.msg}</p></div><div class="row"><button class="sm alt" data-a="skip">${t('skip')}</button></div>`; return; }
  const [i, m, b] = hintStep ? ['hint', hintStep.msg, `<button class="sm" data-a="ok">${t('apply')}</button>`] : mode ? [mode, t(mode + 'D'), `<button class="sm alt" data-a="no">${t('cancel')}</button>` + (mode === 'bouquet' ? `<button class="sm" data-a="use">${t('use')}</button>` : `<button class="sm" data-a="rnd">${ic('dice')}${t('random')}</button>`)] : [noteI, note, `<button class="sm" data-a="fine">${t('ok')}</button>`];
  el.innerHTML = `<div class="hd">${POWER[i]()}<p>${m}</p></div><div class="row">${b}</div>`;
}
$('panel').onclick = e => { const a = e.target.closest('button')?.dataset.a; if (!a) return; Snd.fx('tap'); if (a === 'skip') return tutEnd(false); if (a === 'ok') { const h = hintStep; clearHint(); doStep(h); } if (a === 'use') bouquet(); if (a === 'fine') { note = null; panel(); } if (a === 'no') { mode = null; panel(); } if (a === 'rnd') aimed(-1); };
function clearHint() { if (!hintStep) return; hintStep = null; G.el.forEach(e => e.classList.remove('dim', 'glow', 'mark')); panel(); }
const need = i => G.cell[i] !== 2 && isSol(i);
// what the player can still consider possible; wrong X's are ignored so advice is always true
const state = () => ({ fl: flowersOn(), cand: G.cell.map((v, i) => v === 2 ? 0 : v === 1 && !isSol(i) ? 0 : 1) });
const deep = () => ({ t: 'deep', src: [], place: G.cell.findIndex((_, i) => need(i)) });
function nextStep() { const { fl, cand } = state(); let s = Puzzle.logicStep(G.n, G.reg, cand, fl), src = [], elim = []; while (s && s.t === 'nb') { src.push(...s.src); elim.push(...s.elim); s.elim.forEach(i => cand[i] = 0); s = Puzzle.logicStep(G.n, G.reg, cand, fl); } return src.length ? { t: 'nb', src, elim, more: true } : s || deep(); }
// colour region of the first flower that logic reaches from here
function nextArea() { const { fl, cand } = state(); for (let k = 0; k < 300; k++) { const s = Puzzle.logicStep(G.n, G.reg, cand, fl); if (!s) break; if (s.place != null) return G.reg[s.place]; s.elim.forEach(i => cand[i] = 0); } return G.reg[deep().place]; }
const clearArea = () => { if (G.area == null) return; G.area = null; G.el.forEach(e => e.classList.remove('area')); };
const lightArea = a => { G.area = a; G.el.forEach((e, i) => e.classList.toggle('area', G.reg[i] === a)); };
function show(st, msg) { hintStep = { ...st, msg }; const hot = new Set(st.src), mk = new Set(st.elim || [st.place]); G.el.forEach((e, i) => { e.classList.toggle('glow', hot.has(i)); e.classList.toggle('mark', mk.has(i)); e.classList.toggle('dim', !hot.has(i) && !mk.has(i)); }); panel(); }
function tell(s) { const k = s.t === 'one' ? 'h_one_' + s.k : s.t === 'fit' ? 'h_fit_' + s.a + s.b : 'h_' + s.t; show(s, t(k, s.count)); }
function hint() { spend('hint'); tell(nextStep()); keep(); }
function doStep(s) { if (s.elim) { logged(s.elim.filter(i => !G.cell[i]).map(i => [i, 0])); s.elim.forEach((i, k) => setTimeout(() => { if (!G.cell[i]) { G.cell[i] = 1; paint(i); if (k % 2 === 0) Snd.fx('x'); } if (k === s.elim.length - 1) { keep(); if (s.more && !G.over && !hintStep) tell(nextStep()); } }, k * Math.min(45, 700 / s.elim.length))); } else place(s.place, true); }
function aimed(i) {
  const m = mode, left = G.cell.map((_, k) => k).filter(need); let l;
  if (m === 'black') l = [i < 0 ? pick(left) : left.find(k => G.reg[k] === G.reg[i])];
  else l = i < 0 ? Puzzle.shuffle([...left], Math.random).slice(0, 2) : left.filter(k => (k / G.n | 0) === (i / G.n | 0) || G.reg[k] === G.reg[i]);
  l = l.filter(k => k != null); if (!l.length) return; mode = null; spend(m); panel(); l.forEach((k, j) => setTimeout(() => { if (G.over || G.cell[k] === 2) return; place(k, true); }, j * 420));
}
function bouquet() { mode = null; spend('bouquet'); lightArea(nextArea()); Snd.fx('gift'); note = t('bqArea'); noteI = 'bouquet'; panel(); keep(); }

/* ---------- winning, streak, rewards ---------- */
function confetti() { for (let i = 0; i < 26; i++) { const d = document.createElement('div'); d.className = 'conf'; const c = pick(TINTS); d.innerHTML = flowerIcon(pick(SPECIES), c[1], c[2], 0); d.style.cssText = `left:${Math.random() * 96}%;top:-40px;animation-duration:${1.8 + Math.random() * 1.8}s;animation-delay:${Math.random() * .7}s`; $('app').append(d); setTimeout(() => d.remove(), 4600); } }
function win() {
  const done = S.lv; G.over = true; G.score += G.lives * 100; S.total += G.score; keep(); info(); const day = G.kind === 'day', q = [], got = earn(day, !G.lost, !G.help);
  if (day) { S.day = G.key; const k = pick(POWERS.map(p => p[0]).filter(isOpen)); S.pow[k]++; q.push(() => prize(t('won'), POWER[k](), t(k) + ' ×1', t(k === 'hint' ? 'daily' : k + 'D'))); } else {
    if (!gardenOpen() && S.lv < 21 && S.lv % 5 === 0) { S.pow.hint++; q.push(() => prize(t('hintGift'), POWER.hint(), t('hint') + ' ×1', '')); }
    S.lv++;
  }
  if (S.str.last !== dayStr()) {
    S.str.cur = streakNow() + 1; S.str.last = dayStr(); S.str.best = Math.max(S.str.best, S.str.cur); q.push(() => go('streak'));
    if (S.str.cur % 2 === 0) { const r = gardenPrize(); if (gardenOpen()) q.push(() => prize(t('gardenGift'), itemSvg(r), itemName(r), '', true)); }
    if (S.str.cur % 7 === 0) { S.gifts++; q.push(() => S.gifts ? weekGift() : chain()); }
  }
  if (S.lv > 21 && !gardenOpen()) q.push(openGarden);
  save(); setTimeout(() => { Snd.fx('win'); buzz([20, 40, 20, 40, 60]); confetti(); Snd.say(!G.lost && !G.help ? pick(['flawless', 'perfect']) : pick(['youdidit', 'congrats']), .5); }, 350);
  const after = fin => { const f = q.shift(); if (f) { after.fin = fin; chain = () => after(fin); f(); } else { chain = null; fin(); } };
  setTimeout(() => dialog(t('win'), `<div class="art" style="width:230px;height:130px">${svg('-120 -60 240 124', G.look.slice(0, 5).map((l, i) => T(`translate(${-88 + i * 44} ${[14, -8, -18, -8, 14][i]}) scale(${i === 2 ? .8 : .6})`, leaf2('#7cc37c') + head(l.sp, l.a, l.b))).join(''))}</div><h3 style="font-size:24px">${t('score')}: ${G.score}</h3>${gardenOpen() ? `<div class="pays">${got}</div>` : ''}<button class="big" data-n>${t(day ? 'cont' : 'next')}</button>${day ? '' : `<button class="big line" data-h>${t('home')}</button>`}`, 'c', null, { n: async () => { await Ads.between(done); after(day ? () => go('home') : startLevel); }, h: async () => { await Ads.between(done); after(() => go('home')); } }), 1300);
}
let chain = null;
function gardenPrize() { const r = Math.random(), k = r < .6 ? 'flower' : r < .78 ? 'furniture' : r < .88 ? 'tree' : r < .94 ? 'building' : 'fountain', o = CATALOG.filter(c => c.k === k), nw = o.filter(c => !S.inv.some(i => i.t === c.t && (c.k === 'flower' ? i.tint === c.tint : i.c[0] === c.c[0]))); return addItem(pick(nw.length ? nw : o)); }
function prize(title, art, name, text, garden) { Snd.fx('gift'); const grew = garden && Garden.grow(true); dialog(title, `<div class="art">${art}</div>${name ? `<h3 style="font-size:22px">${esc(name)}</h3>` : ''}${text ? `<p>${text}</p>` : ''}${grew ? `<p>${t('zoneOpen')}</p>` : ''}<button class="big" data-c>${t('cont')}</button>${garden ? `<button class="big line" data-g>${t('toGarden')}</button>` : ''}`, 'c', null, { c: () => chain ? chain() : 0, g: () => { chain = null; go('garden', true); } }); }
// every 7th day in a row: a closed box, then a flower that exists nowhere else plus two helpers
function weekGift() {
  Snd.fx('gift'); dialog(t('week'), `<div class="art box">${svg('-24 -24 48 48', IC.gift)}</div><button class="big" data-o>${t('weekO')}</button>`, 'c', null, { o: () => {
    if (!S.gifts) return; S.gifts--; const k = WEEKS.find(x => !S.wk.includes(x)) || pick(WEEKS), it = addItem({ k: 'flower', t: k, c: [...WEEK[k].c] }), pw = ['black', 'bouquet'].map(p => isOpen(p) ? p : 'hint'); if (!S.wk.includes(k)) S.wk.push(k); pw.forEach(p => S.pow[p]++); save(); if (scr === 'streak') streakScr(); confetti(); buzz([20, 40, 60]);
    prize(t('week'), itemSvg(it), itemName(it), t('weekD') + (gardenOpen() ? '' : ' ' + t('weekW')) + `</p><div class="pays wkp">${pw[0] === pw[1] ? `<span>${POWER.hint()}×2</span>` : pw.map(p => `<span>${POWER[p]()}×1</span>`).join('')}</div><p hidden>`, gardenOpen());
  } });
}
function streakScr() {
  const c = streakNow(), inBlock = c ? (c - 1) % 7 + 1 : 0, start = c ? c - inBlock : 0, first = new Date(); first.setDate(first.getDate() + (S.off || 0) - (inBlock ? inBlock - 1 : 0) - (c && S.str.last !== dayStr() ? 1 : 0));
  $('sBack').innerHTML = ic('back'); $('sT').textContent = t('streak');
  $('sBody').innerHTML = `<div class="hero">${flowerIcon('sunflower', '#ffc93d', '#8a4a2a')}</div><div class="num">${c}</div><h3>${t('cur')}</h3><div class="pill">${t('best')}: ${S.str.best}</div><div class="days">${[1, 2, 3, 4, 5, 6, 7].map(d => { const w = new Date(first); w.setDate(w.getDate() + d - 1); const y = d <= inBlock; return `<div class="${y ? 'now' : ''}">${new Intl.DateTimeFormat(S.lang, { weekday: 'short' }).format(w).toUpperCase()}<i class="${y ? 'y' : d === 7 ? 'g' : ''}">${y ? ic('check') : d === 7 ? ic('gift') : ''}${(start + d) % 2 === 0 ? `<span class="bd">${flowerIcon('cosmos', '#ff9ec4', '#ffe27a')}</span>` : ''}</i></div>`; }).join('')}</div><p>${t('streakD')}</p>${S.gifts ? `<button class="pill" id="gifts" style="margin-top:8px;min-height:50px">${ic('gift')}<b>${t('weekO')}${S.gifts > 1 ? ' ×' + S.gifts : ''}</b></button>` : ''}${chain ? `<button class="big" id="sGo" style="margin-top:14px">${t('cont')}</button>` : ''}<h3 class="wkh">${t('weeks')} ${S.wk.length}/${WEEKS.length}</h3><div class="wkr">${weekRow()}</div>`;
  if ($('gifts')) $('gifts').onclick = () => { Snd.fx('tap'); weekGift(); }; if ($('sGo')) $('sGo').onclick = () => { Snd.fx('tap'); chain && chain(); };
}

/* ---------- dialogs ---------- */
function dialog(title, body, cls = '', onX, acts = {}) {
  const m = $('modal'), still = m.hidden ? '' : ' still'; m.hidden = false; m.dataset.lv = acts.lv || 1; m.innerHTML = `<div class="dlg${still}" role="dialog" aria-modal="true" aria-label="${esc(title)}"><h2>${esc(title)}${acts.x ? `<button data-x aria-label="${t('close')}">${ic('x')}</button>` : ''}</h2><div class="bd0 ${cls}">${body}</div></div>`;
  m.onclick = e => { const b = e.target.closest('button'); if (!b) return; for (const k in acts) if (k in b.dataset) { Snd.fx('tap'); if (k !== 'keep' && !('stay' in b.dataset)) m.hidden = true; acts[k](b); return; } if ('x' in b.dataset) { Snd.fx('tap'); m.hidden = true; onX && onX(); } };
  return m;
}
const refresh = () => { applyPal(); if (scr === 'home') home(); if (scr === 'game') drawGame(); if (scr === 'streak') streakScr(); };
let vTaps = 0;
function settings() {
  Acct.warm();
  const o = S.opt, tg = [['music', 'music'], ['sound', 'sound'], ['voice', 'voice'], ['vibe', 'vibe']];
  dialog(t('settings'), `<div class="tg">${tg.map(([k, i]) => `<button data-t="${k}" role="switch" aria-checked="${o[k]}">${svg('-24 -24 48 48', IC[i] + (o[k] ? '' : L('M-18 18L18 -18', 'var(--card)', 10) + L('M-18 18L18 -18', 'currentColor', 4.5)), 'ic')}<span class="sw ${o[k] ? 'y' : ''}">${t(o[k] ? 'on' : 'off')}</span>${t(k)}</button>`).join('')}</div>
  <div><div class="lbl">${t('theme')}</div><div class="pals">${Object.keys(PALS).map(k => `<button data-p="${k}" class="${S.pal === k ? 'y' : ''}" aria-label="${k}">${[0, 6, 9, 8].map(i => `<i style="background:${PALS[k][i]}"></i>`).join('')}</button>`).join('')}</div></div>
  <div class="sel"><span class="slb">${t('season')}</span><select id="skS" aria-label="${t('season')}">${['auto', ...SEASONS].map(k => `<option value="${k}"${S.sky.s === k ? ' selected' : ''}>${t(k)}</option>`).join('')}</select></div><div class="sel"><span class="slb">${t('hour')}</span><select id="skH" aria-label="${t('hour')}">${['auto', 'dayT', 'nightT'].map(k => `<option value="${k}"${S.sky.h === k ? ' selected' : ''}>${t(k)}</option>`).join('')}</select></div><div class="sel"><span class="slb">${t('lines')}</span><select id="skL" aria-label="${t('lines')}" style="flex:0 0 auto">${['off', 'on'].map((k, i) => `<option value="${i}"${+!!S.opt.lines === i ? ' selected' : ''}>${t(k)}</option>`).join('')}</select></div>
  <button class="big line" data-how>${t('howto')}</button>
  <div class="lst"><button data-ac>${ic('save')}<span>${t('save')}${Acct.who() ? `<small>✓ ${esc(Acct.who().mail)}</small>` : ''}</span><span class="go">${ic('next')}</span></button><button data-sh>${ic('share')}${t('share')}<span class="go">${ic('next')}</span></button>${Rem.app ? `<button data-rm role="switch" aria-checked="${Rem.on()}">${ic('bell')}<span>${t('remind')}</span><span class="sw ${Rem.on() ? 'y' : ''}">${t(Rem.on() ? 'on' : 'off')}</span></button>` : ''}</div>
  <button class="big line" data-l>${t('language')}</button>
  <div class="lnk"><a href="${INFO()}" target="_blank" rel="noopener">${t('priv')}</a><a href="mailto:laledokugame@gmail.com?subject=Lale%20Doku%20${VERSION}">${t('feedback')}</a><button data-cr>${t('oss')}</button></div>
  <button class="ver" data-v>${t('version')} ${VERSION}${BUILD ? ' (' + BUILD + ')' : ''}</button>`, '', undefined, { x: () => { } });
  $('skS').onchange = e => { S.sky.s = e.target.value; save(); }; $('skH').onchange = e => { S.sky.h = e.target.value; save(); };
  $('skL').onchange = e => { S.opt.lines = e.target.value === '1'; save(); if (scr === 'game' && G) regionLines(); };
  const old = $('modal').onclick; $('modal').onclick = e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset, top = $('modal').querySelector('.bd0').scrollTop, re = () => { settings(); $('modal').querySelector('.bd0').scrollTop = top; };
    if ('rm' in d) { Snd.fx('tap'); Rem.flip(); return re(); } if ('cr' in d) { Snd.fx('tap'); return credits(); } if ('ac' in d) { Snd.fx('tap'); return Acct.box(); } if ('sh' in d) { Snd.fx('tap'); return shareGame(); } if ('how' in d) { Snd.fx('tap'); $('modal').hidden = true; chain = null; return startTut(); } if (d.t) { o[d.t] = !o[d.t]; save(); if (d.t === 'music') Snd.music(); if (d.t === 'vibe') buzz(30); Snd.fx('tap'); return re(); } if (d.p) { S.pal = d.p; save(); refresh(); Snd.fx('tap'); return re(); } if ('l' in d) return langs(); if ('v' in d) { if (DEV && ++vTaps >= 5) { vTaps = 0; tester(); } return; } vTaps = 0; old(e); };
}
// the phone's own share sheet; where there is none the link is copied
const INFO = () => SITE + 'gizlilik.html#' + (S.lang === 'tr' ? 'tr' : 'en');
const SITE = 'https://klorluabi.github.io/flower-doku/';
async function shareGame() {
  const text = t('shareT', S.lv); if (navigator.share) try { return await navigator.share({ title: 'Lale Doku', text, url: SITE }); } catch (e) { if (e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(text + ' ' + SITE); toast(t('copied')); } catch (e) { dialog(t('share'), `<p>${esc(text)}</p><p style="user-select:all;-webkit-user-select:all;word-break:break-all"><b>${SITE}</b></p><button class="big" data-x>${t('ok')}</button>`, 'c'); }
}
function langs() { dialog(t('language'), LANGS.map(([c, n]) => `<button class="big ${c === S.lang ? '' : 'line'}" data-s="${c}">${n}</button>`).join(''), '', undefined, { s: b => { S.lang = b.dataset.s; setLang(S.lang); save(); refresh(); settings(); Rem.lang(); }, x: settings, lv: 2 }); }

const AV_SP = ['daisy', 'rose', 'sunflower', 'tulip', 'sakura', 'violet', 'hibiscus', 'cosmos', 'lotus', 'peony', 'petunia', 'gerbera'], AV_BG = ['#a9dcc0', '#ffe3b0', '#ffc9d6', '#c9d8ff', '#d9c8f5', '#ffd0b0', '#bfe9f2', '#f5f0c0'];
function profile(d = { ...S.av, name: S.name, country: S.country }, tab = 0) {
  const names = (() => { try { return new Intl.DisplayNames([S.lang], { type: 'region' }); } catch (e) { return { of: c => c }; } })(), cs = COUNTRIES.includes(d.country) ? COUNTRIES : [d.country, ...COUNTRIES], nm = c => { try { return names.of(c); } catch (e) { return c; } };
  const dots = (k, l) => `<div class="dots">${l.map(c => `<button data-k="${k}" data-v="${c}" class="${d[k] === c ? 'y' : ''}" style="background:${c}" aria-label="${c}"></button>`).join('')}</div>`;
  dialog(t('profile'), `<div class="who">${avatarArt(d)}<div class="nm"><input id="pname" maxlength="14" value="${esc(d.name)}" aria-label="${t('name')}" autocomplete="off"><label for="pname">${ic('pen')}</label></div></div>
  <div class="tabs"><button data-tab="0" class="${tab ? '' : 'y'}">${t('avatar')}</button><button data-tab="1" class="${tab ? 'y' : ''}">${t('frame')}</button></div>
  <div class="pick">${tab ? `<div class="g4">${[...fullKinds(), ...FRAMES.map((_, i) => i)].map(i => `<button data-k="frame" data-v="${i}" class="${d.frame === i ? 'y' : ''}" aria-label="${t('frame')} ${i}">${svg('-74 -74 148 148', R(-54, -54, 108, 108, 22, d.bg) + frameArt(i))}</button>`).join('')}</div><p style="font-size:14px;text-align:center">${t('albumD')}</p>` : `<div class="g4">${AV_SP.map(s => `<button data-k="sp" data-v="${s}" class="${d.sp === s ? 'y' : ''}" aria-label="${pickT(NAMES[s])}">${avatarArt({ ...d, sp: s }, 0).replace('-74 -74 148 148', '-56 -56 112 112')}</button>`).join('')}</div><div><div class="lbl">${t('petal')}</div>${dots('a', TINTS.map(c => c[1]))}</div><div><div class="lbl">${t('face')}</div><div class="dots f">${FACES.map(f => `<button data-k="face" data-v="${f}" class="${d.face === f ? 'y' : ''}" aria-label="${f}">${svg('-22 -21 44 44', face(f))}</button>`).join('')}</div></div><div><div class="lbl">${t('bg')}</div>${dots('bg', AV_BG)}</div>`}</div>
  <div class="sel"><span>${flag(d.country)}</span><select id="pctry" aria-label="${t('country')}">${cs.map(c => `<option value="${c}"${c === d.country ? ' selected' : ''}>${esc(nm(c))}</option>`).join('')}</select></div>
  <button class="big" data-ok>${t('confirm')}</button>`, '', undefined, { x: () => { }, ok: () => { S.name = (d.name || '').trim().slice(0, 14) || S.name; S.country = d.country; S.av = { sp: d.sp, a: d.a, b: d.b, bg: d.bg, face: d.face, frame: d.frame }; save(); refresh(); } });
  $('pname').oninput = e => d.name = e.target.value; $('pctry').onchange = e => { d.country = e.target.value; redo(tab); };
  const redo = tb => { const s = $('modal').querySelector('.bd0').scrollTop; profile(d, tb); $('modal').querySelector('.bd0').scrollTop = s; }, old = $('modal').onclick;
  $('modal').onclick = e => { const b = e.target.closest('button'); if (!b) return; const q = b.dataset; if (q.tab) { Snd.fx('tap'); return redo(+q.tab); } if (q.k) { d[q.k] = q.k === 'frame' && !isNaN(q.v) ? +q.v : q.v; if (q.k === 'a') d.b = TINTS.find(c => c[1] === q.v)[2]; Snd.fx('tap'); redo(tab); $('modal').querySelector('.who svg').classList.add('bump'); [...$('modal').querySelectorAll('.pick button')].find(x => x.dataset.k === q.k && x.dataset.v === q.v)?.classList.add('bump'); return; } old(e); };
}
// what the game is built with; the voices must be named as computer made
function credits() {
  dialog(t('oss'), `<div class="cred">${[[t('voice'), t('aiVoice') + ' Supertonic 3, Supertone Inc. (BigScience Open RAIL-M)'], [t('music'), 'VSCO 2 Community Edition, Versilian Studios; Simon Dalzell, Ivy Audio (CC0)'], ['Firebase JS SDK', 'Google LLC (Apache 2.0)'], ['Nunito', 'The Nunito Project Authors (SIL OFL 1.1)'], ['Font Awesome Free', 'Fonticons, Inc. (SIL OFL 1.1, CC BY 4.0)']].map(([a, b]) => `<p><b>${a}</b><br>${b}</p>`).join('')}</div><button class="big" data-ok>${t('ok')}</button>`, '', undefined, { x: () => settings(), ok: () => settings() });
}
/* test menu for the maker: open the site once with ?test, then tap the version number five times */
let DEV = false; try { if (/[?&]test\b/.test(location.search)) localStorage.setItem('flowerdoku.dev', '1'); DEV = !!localStorage.getItem('flowerdoku.dev') || location.protocol === 'file:'; } catch (e) { }
function tester() {
  dialog(t('test'), `<div class="sel"><input id="tl" type="number" min="1" max="9999" value="${S.lv}" aria-label="${t('level')}" style="flex:1;font:800 20px Nunito,sans-serif;border:0;background:none;color:inherit;min-height:46px"></div><button class="big" data-lv>${t('level')} →</button><button class="big line" data-day>+1 ${S.lang === 'tr' ? 'gün' : 'day'} (${dayStr()})</button><button class="big line" data-p>+5 ${t('hint')} / ${t('bouquet')} · +20 ${t('water')} · +300 ${t('pollen')}</button><button class="big line" data-g>+8 ${t('garden')}</button><button class="big line" data-wk>+1 ${t('week')}</button><button class="big line" data-ad>${t('adSample')}: ${t(S.adTest ? 'on' : 'off')}</button><button class="big line" data-nw>${S.lang === 'tr' ? 'Yeni oyuncu gibi başlat' : 'Start as a new player'}</button>`, '', undefined, { wk: () => { S.gifts++; save(); go('streak'); }, ad: () => { S.adTest = S.adTest ? 0 : 1; save(); refresh(); tester(); }, nw: () => { dialog(t('test'), `<p>${S.lang === 'tr' ? 'Bu cihazdaki bütün ilerleme silinir. Emin misin?' : 'This deletes all progress on this device. Are you sure?'}</p><button class="big line" data-y>${S.lang === 'tr' ? 'Evet, sil' : 'Yes, delete'}</button><button class="big" data-c>${t('cancel')}</button>`, 'c', undefined, { y: () => { const l = S.lang; Acct.drop(); S = merge({}); S.lang = l; save(); setLang(l); applyPal(); go('home'); }, c: () => tester() }); }, x: () => { }, lv: () => { S.lv = Math.max(1, Math.min(9999, +$('tl').value | 0)); save(); go('home'); }, day: () => { S.off = (S.off || 0) + 1; save(); refresh(); tester(); }, p: () => { for (const k in S.pow) S.pow[k] += 5; S.water += 20; S.pollen += 300; if (S.breed) S.breed.left = 0; save(); refresh(); tester(); }, g: () => { for (let i = 0; i < 8; i++) gardenPrize(); save(); S.gOpen = 1; go('garden'); } });
}

/* ---------- boot ---------- */
applyPal(); home();
// keep the phone upright: a real lock where the system allows it (installed app), a friendly screen elsewhere
const upright = () => { try { screen.orientation?.lock?.('portrait').catch(() => { }); } catch (e) { } }; upright(); addEventListener('pointerdown', upright, { once: true });
setInterval(() => { if (scr === 'home' && S.lv > 21 && !gardenOpen() && $('modal').hidden && !chain && !Loader.busy()) openGarden(); }, 700);
// on its own website the game installs like an app and works offline (inside Claude this is not available)
if (!window.claude && location.protocol.startsWith('http') && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
linkCloud(() => { setLang(S.lang); if (scr === 'home' && $('modal').hidden) { applyPal(); home(); } });
// while you think, the screen stays on until 3 minutes pass without a touch; after that the phone's own timer decides
const AWAKE = 180000; let wake = null, waking = false, idleT = 0;
const sleepOk = () => { clearTimeout(idleT); idleT = 0; const w = wake; wake = null; w?.release().catch(() => { }); };
async function stayAwake() {
  if (document.hidden || !navigator.wakeLock) return; clearTimeout(idleT); idleT = setTimeout(sleepOk, AWAKE); if (wake || waking) return; waking = true;
  try { const w = await navigator.wakeLock.request('screen'); if (!idleT) w.release().catch(() => { }); else { wake = w; w.addEventListener('release', () => { if (wake === w) wake = null; }); } } catch (e) { } waking = false;
}
for (const k of ['pointerdown', 'keydown']) addEventListener(k, stayAwake, { capture: true, passive: true }); addEventListener('pointermove', () => { if (Date.now() - (stayAwake.t || 0) > 5000) { stayAwake.t = Date.now(); stayAwake(); } }, { capture: true, passive: true });
document.addEventListener('visibilitychange', () => document.hidden ? sleepOk() : stayAwake()); stayAwake();

// a phone keeps an installed app alive for days, so the game asks the site for a newer build and reloads itself
const BUILD = +(document.querySelector('meta[name=build]')?.content || 0); let asked = 0, newer = 0;
async function checkBuild() {
  if (window.claude || !BUILD || !location.protocol.startsWith('http')) return;
  if (!newer) { if (Date.now() - asked < 30000) return; asked = Date.now(); try { const v = (await (await fetch('version.json?' + asked, { cache: 'no-store' })).json()).build; if (v > BUILD) newer = v; } catch (e) { } }
  if (!newer || scr !== 'home' || !$('modal').hidden || chain || Loader.busy()) return; // never in the middle of a puzzle
  let tried = 0; try { const o = JSON.parse(sessionStorage.getItem('fd.update') || '{}'); tried = o.v === newer ? o.n : 0; sessionStorage.setItem('fd.update', JSON.stringify({ v: newer, n: tried + 1 })); } catch (e) { return; }
  if (tried > 2) return; const to = newer; newer = 0;
  try { const reg = await navigator.serviceWorker?.getRegistration(); if (tried) { await reg?.unregister(); for (const k of await caches.keys()) if (k.startsWith('flowerdoku-')) await caches.delete(k); } else await reg?.update(); } catch (e) { }
  location.replace(location.pathname + '?v=' + to);
}
setInterval(() => { if (!document.hidden && (newer || Date.now() - asked > 600000)) checkBuild(); }, 3000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) checkBuild(); if (!document.hidden && scr === 'home') home(); });

// real loading work behind the flower bar: font, spoken lines, garden pictures
(async () => {
  const rest = () => new Promise(r => setTimeout(r, 0)), jobs = [() => Promise.race([document.fonts?.load('900 20px Nunito') || 0, new Promise(r => setTimeout(r, 2500))]), ...Garden.warm(), ...[...CHEER.map(c => c[0]), 'oops', 'careful', 'almost', 'lastone', 'letsgo', 'youdidit', 'congrats', 'flawless', 'tryagain'].map(k => () => Promise.race([Snd.line(k), new Promise(r => setTimeout(r, 1500))]))];
  const quit = Date.now() + 9000; for (let i = 0; i < jobs.length; i++) { try { if (Date.now() < quit) await jobs[i](); } catch (e) { } Loader.step((i + 1) / jobs.length); await rest(); }
  Loader.step(1); Acct.start();
})();
