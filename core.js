// Lale Doku - saved state, palettes, sound, small helpers
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const pick = a => a[Math.random() * a.length | 0];
const VERSION = '1.0.0', KEY = 'flowerdoku.save.v1', APP_START = Date.now();

/* ---------- palettes: bg, grid line, card, soft, ink, deep, main, main text, logo, accent 1, accent 2 ---------- */
const PALS = {
  cream: ['#f7f2ee', '#f7e3d3', '#fffdf8', '#f9ede1', '#8a5452', '#6b4a55', '#f0932a', '#ffffff', '#8f5d3c', '#97a7fa', '#f7922b'],
  rose: ['#fff0f3', '#fbd9e2', '#fffafb', '#fde6ec', '#9a4a68', '#7a3a58', '#e8638f', '#ffffff', '#b04a72', '#ffb35c', '#e8638f'],
  lavender: ['#f3effc', '#e0d6f7', '#fdfbff', '#ebe3fa', '#6b538f', '#523d78', '#8d6be0', '#ffffff', '#6d4fb0', '#ff9ec4', '#ffc44f'],
  mint: ['#ecf7ef', '#cfeadb', '#fbfffc', '#ddf2e4', '#3f7560', '#2f5b4b', '#33a27a', '#ffffff', '#2f7d62', '#ff9a7a', '#ffc44f'],
  sky: ['#eaf5fc', '#cbe5f6', '#fbfeff', '#dceffa', '#3f6a8c', '#2f506f', '#3b8fd6', '#ffffff', '#35699c', '#ffc44f', '#ff8f9e'],
  peach: ['#fff1e6', '#ffd9c0', '#fffaf5', '#ffe6d5', '#a0553f', '#7c4035', '#f2704f', '#ffffff', '#b8573a', '#ffc44f', '#ef6f94'],
  citrus: ['#fbf8dd', '#eee7a8', '#fffef2', '#f5f0c4', '#6f6a2c', '#55511f', '#8fae2a', '#24300a', '#6f8420', '#ff9a45', '#ffd23f'],
  night: ['#2c2440', '#3a3054', '#3d3358', '#4b4069', '#e9dcf5', '#f6ecff', '#ffb86b', '#3a2440', '#f3d9ea', '#ff9ec4', '#ffd65c']
};
const VARS = ['bg', 'line', 'card', 'soft', 'ink', 'deep', 'main', 'mainT', 'logo', 'a1', 'a2'];
// colour between two others; the sewn look (cloth, frame, stitches) is mixed from the chosen palette
const mixC = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - k) + parseInt(b.substr(i, 2), 16) * k).toString(16).padStart(2, '0')).join('');
const sewn = p => S.pal === 'night' ? { cloth: mixC(p[0], '#120c20', .25), dot: 'rgb(255 255 255/.06)', frame: '#8d74b8', seam: '#8a76ad', pad: p[2], knob: '#d9cdec', knobT: '#3a2f55' } : { cloth: mixC(p[0], p[6], .24), dot: 'rgb(255 255 255/.5)', frame: mixC(p[6], '#ffffff', .25), seam: mixC(p[6], p[2], .42), pad: mixC(p[2], '#fff6e6', .5), knob: mixC(p[2], '#fff6e6', .5), knobT: p[4] };
const applyPal = () => { const p = PALS[S.pal] || PALS.cream, q = sewn(p); VARS.forEach((v, i) => document.documentElement.style.setProperty('--' + v, p[i])); for (const k in q) document.documentElement.style.setProperty('--' + k, q[k]); document.querySelector('meta[name=theme-color]')?.setAttribute('content', q.cloth); document.body.style.colorScheme = S.pal === 'night' ? 'dark' : 'light'; };

/* ---------- state ---------- */
const navLang = (navigator.language || 'en').slice(0, 2);
const fresh = () => ({
  at: 0, lv: 1, total: 0, lang: LANGS.some(l => l[0] === navLang) ? navLang : 'en', country: ((navigator.language || '').split('-')[1] || (navLang === 'tr' ? 'TR' : 'US')).slice(0, 2).toUpperCase(),
  name: Array.from({ length: 6 }, () => 'ABCDEFGHJKLMNPRSTUVYZ23456789'[Math.random() * 29 | 0]).join(''),
  av: { sp: 'daisy', a: '#fffaf2', b: '#ffc94a', bg: '#a9dcc0', face: 'smile', frame: 0 }, pal: 'rose', opt: { music: true, sound: true, voice: true, vibe: true, lines: false },
  pow: { hint: 5, black: 0, white: 0, bouquet: 0 }, unl: [], str: { cur: 0, best: 0, last: '' }, gifts: 0, wk: [], day: '', off: 0, cur: null, zones: 1, nid: 20, water: 6, pollen: 60, harv: { d: '', n: 0 }, wellD: '', robD: '', asks: null, shop: null, album: [], row: 0, sky: { s: 'auto', h: 'auto' }, pets: {}, fr: {}, rare: {}, tales: [], breed: null, pity: 0, mini: { d: '', n: {}, best: {} }, gh: 0, lunaD: '', gOpen: 0, gStep: 4, gDay: '', gLv: 0, tut: 0, lvv: 6, ads: { d: '', n: 0, r: 0 }, adTest: 0, house: ['#fff0cf', '#d8648f', '#8d6bb0'],
  inv: [
    { id: 1, k: 'fountain', t: 'tiered', c: ['#f7ecdc', '#74d3e6', '#ff9ec4'], x: 650, y: 800 }, { id: 2, k: 'furniture', t: 'bench', c: ['#f2a7bd', '#fff0c9'], x: 915, y: 712 }, { id: 3, k: 'building', t: 'well', c: ['#fff0cf', '#d8648f', '#8d6bb0'], x: 330, y: 345 },
    { id: 5, k: 'tree', t: 'topiary', c: ['#8fd3a5', '#b98560'], x: 1010, y: 350 },
    { id: 6, k: 'flower', t: 'tulip', c: ['#ff9ec4', '#ffe27a'], tint: 'pink', bed: 0 }, { id: 7, k: 'flower', t: 'daisy', c: ['#fffaf2', '#ffc94a'], tint: 'white' }, { id: 8, k: 'flower', t: 'violet', c: ['#9b6fdc', '#ffd65c'], tint: 'purple', bed: 1 },
    { id: 9, k: 'flower', t: 'rose', c: ['#ef5a5f', '#ffd65c'], tint: 'red' }, { id: 10, k: 'flower', t: 'sunflower', c: ['#ffd64a', '#f39a35'], tint: 'yellow' }].map(i => ({ s: 1, f: 0, ...i }))
});
const merge = o => { const d = fresh(); for (const k in o) if (k in d) d[k] = (d[k] && typeof d[k] === 'object' && !Array.isArray(d[k])) ? { ...d[k], ...o[k] } : o[k];
  if (o.at && o.gOpen === undefined) d.gOpen = 1; // people who already had the garden keep it
  if ((o.lvv || 0) < 5) { d.lvv = 5; if (d.cur && d.lv > 100) delete d.cur.lv; } // the boards after level 100 were replaced, so a half-finished one starts over
  if ((o.lvv || 0) < 6) { d.lvv = 6; d.opt.music = true; } // music used to be off from the start; switched on once, after that the player's choice counts
  // older saves kept one flower per hole; now one flower kind fills a whole bed
  const used = new Set(d.inv.filter(i => i.bed != null).map(i => i.bed)); d.inv.forEach(i => { if (i.slot == null) return; const b = i.slot >> 3; delete i.slot; if (!used.has(b)) { used.add(b); i.bed = b; } });
  d.inv = d.inv.filter(i => !(i.id === 4 && i.t === 'lamp')); // the starter lamp was dropped once the garden got its own lights
  d.inv.forEach(i => { const k = i.t + ':' + i.tint; if (i.k === 'flower' && i.tint && !d.album.includes(k)) d.album.push(k); }); return d; };
let S = merge({}), cloud = null, cloudT = 0;
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) S = merge(s); } catch (e) { }
setLang(S.lang);
function save() {
  S.at = Date.now();
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { }
  Acct.touch();
  if (cloud) { clearTimeout(cloudT); cloudT = setTimeout(pushCloud, 2500); }
}
let pushing = false;
async function pushCloud() { if (pushing) { cloudT = setTimeout(pushCloud, 1500); return; } pushing = true; try { await cloud.set({ json: JSON.stringify(S), at: S.at }); } catch (e) { } pushing = false; }
// the player's own private copy, so progress survives a cleared browser or a new phone
async function linkCloud(onNewer) {
  try {
    if (!window.claude?.use) return;
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]); if (!db || !user) return;
    const id = await user.id(); if (!id) return;
    const doc = db.doc('data/users/' + id + '/save'), snap = await doc.get();
    if (snap.metadata?.fromCache) return;
    cloud = doc;
    if (snap.exists) {
      const d = snap.data(), o = merge(JSON.parse(d.json)), prog = s => s.lv * 1000 + s.inv.length * 10 + s.str.best;
      if (prog(o) > prog(S) || (d.at > S.at && prog(o) === prog(S))) { S = o; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } onNewer(); return; }
    }
    if (S.at) pushCloud();
  } catch (e) { }
}
const dayStr = (add = 0) => { const d = new Date(); d.setDate(d.getDate() + add + (S.off || 0)); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const gardenOpen = () => !!S.gOpen; // new players get the garden after level 21
// the parts of the garden arrive one by one, by level only: after finishing 36, 51, 66 and 81 (people who already had everything keep it)
const GSTEP = { gShop: 0, gSera: 1, gAlb: 1, gPals: 2, gPlay: 3 }, gHas = id => !(id in GSTEP) || S.gStep > GSTEP[id], gAt = k => 36 + k * 15, gDue = () => S.gStep < 4 && S.lv > gAt(S.gStep);
function gStepUp() { const l = []; while (gDue()) l.push(S.gStep++); if (l.length) save(); return l; }
const streakNow = () => S.str.last === dayStr() || S.str.last === dayStr(-1) ? S.str.cur : 0;

/* ---------- sound ---------- */
const Snd = (() => {
  let ac, master, timer;
  const ctx = () => { if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ac = new A(); master = ac.createGain(); master.gain.value = .6; master.connect(ac.destination); } if (ac.state === 'suspended') ac.resume().catch(() => { }); return ac; };
  function tone(f, at, dur, type = 'sine', vol = .15, to) { if (!ctx()) return; const o = ac.createOscillator(), g = ac.createGain(), T0 = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, T0); if (to) o.frequency.exponentialRampToValueAtTime(to, T0 + dur); g.gain.setValueAtTime(.0001, T0); g.gain.exponentialRampToValueAtTime(vol, T0 + .012); g.gain.exponentialRampToValueAtTime(.0001, T0 + dur); o.connect(g).connect(master); o.start(T0); o.stop(T0 + dur + .03); }
  const fx = {
    x: () => clip('xon'), un: () => clip('xoff'), tap: () => tone(660, 0, .06, 'sine', .09),
    flower: () => [523, 659, 784].forEach((f, i) => tone(f, i * .07, .28, 'triangle', .13)), bad: () => { tone(220, 0, .22, 'sawtooth', .07, 130); tone(160, .1, .25, 'triangle', .12); },
    win: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, i * .1, .4, 'triangle', .13)), gift: () => [784, 988, 1175, 1568].forEach((f, i) => tone(f, i * .09, .45, 'sine', .13)),
    poof: () => { tone(900, 0, .2, 'sine', .1, 200); tone(180, .02, .18, 'triangle', .12); }, whee: () => tone(420, 0, .55, 'sine', .12, 1500), pet: () => [660, 880, 990].forEach((f, i) => tone(f, i * .08, .16, 'sine', .11, f * 1.15)), water: () => [900, 700, 1000, 800].forEach((f, i) => tone(f, i * .07, .12, 'sine', .08, f * .6)), plant: () => { tone(200, 0, .1, 'triangle', .15); tone(600, .07, .18, 'sine', .1); }
  };
  // little mumbled syllables: a buzzy voice through a moving vowel filter
  function mumble(p, vol) { if (!S.opt.voice || !ctx()) return; const t0 = ac.currentTime, o = ac.createOscillator(), b = ac.createBiquadFilter(), g = ac.createGain(), f = p * (.85 + Math.random() * .4), d = .08 + Math.random() * .08; o.type = 'sawtooth'; o.frequency.setValueAtTime(f, t0); o.frequency.linearRampToValueAtTime(f * (.85 + Math.random() * .3), t0 + d); b.type = 'bandpass'; b.Q.value = 4; b.frequency.setValueAtTime(400 + Math.random() * 500, t0); b.frequency.linearRampToValueAtTime(700 + Math.random() * 900, t0 + d); g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(Math.max(.001, vol), t0 + .02); g.gain.exponentialRampToValueAtTime(.0001, t0 + d); o.connect(b).connect(g).connect(master); o.start(t0); o.stop(t0 + d + .02); }
  // the five tunes in music/ follow each other for ever: one rings out on its last chord while the next one starts softly.
  // They are decoded at a lower rate to stay light on the phone, and played here instead of an <audio> tag so no player shows up in the notifications.
  const TUNES = 5, RING = 2.4; let tune = null, want = 0;
  const fetchTune = n => fetch('music/' + n + '.mp3').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => new Promise((y, n) => new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(2, 1, 32000).decodeAudioData(b, y, n)));
  const stopTune = (q, d) => { if (!q) return; const T = ac.currentTime; q.g.gain.cancelScheduledValues(T); q.g.gain.setValueAtTime(q.g.gain.value, T); q.g.gain.linearRampToValueAtTime(0, T + d); try { q.s.stop(T + d + .05); } catch (e) { } };
  function startTune(b, n, at, id) {
    const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.connect(g).connect(master); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(MVOL, at + 1.4); s.start(at); tune = { s, g, n, end: at + b.duration - RING }; S.tune = n;
    const nx = n % TUNES + 1; let nb = null, busy = false; clearInterval(timer); timer = setInterval(() => { if (id !== want) return; const left = tune.end - ac.currentTime; if (left < 25 && !nb && !busy) { busy = true; fetchTune(nx).then(x => nb = x).catch(() => { }).finally(() => busy = false); } if (left < 1 && nb) startTune(nb, nx, Math.max(ac.currentTime + .05, tune.end), id); else if (left < -6 && !busy) startTune(b, n, ac.currentTime + .05, id); }, 300);
  }
  const MVOL = .5;
  async function music() { // called again and again: starts when it should play, stops when it should not
    if (!S.opt.music) { want++; clearInterval(timer); timer = 0; stopTune(tune, .5); tune = null; return; }
    if (tune || timer || !ctx()) return; const id = ++want, n = (S.tune || 0) % TUNES + 1; timer = setInterval(() => { }, 1e6);
    try { const b = await fetchTune(n); if (id === want) startTune(b, n, ac.currentTime + .05, id); } catch (e) { if (id === want) { clearInterval(timer); timer = 0; setTimeout(() => { if (id === want) music(); }, 20000); } }
  }
  document.addEventListener('visibilitychange', () => { if (ac) document.hidden || hushed ? ac.suspend() : ac.resume().catch(() => { }); });
  // spoken cheers: short recordings in voice/, decoded once
  const lines = {}; let talking = null, talkT = 0;
  const load = k => lines[k] || (lines[k] = fetch('voice/' + k + '.mp3').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => new Promise((y, n) => { const c = ac || new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, 44100); c.decodeAudioData(b, y, n); })).catch(() => { delete lines[k]; return null; }));
  // every line was spoken two or three ways; the same recording never comes twice in a row
  const TAKES = { nice: 3, good: 3, lovely: 3, great: 3, welldone: 2, sweet: 3, yay: 2, awesome: 3, amazing: 3, brilliant: 2, wonderful: 2, beautiful: 3, fantastic: 2, perfect: 3, incredible: 2, unstoppable: 2, oops: 3, careful: 2, almost: 2, lastone: 2, letsgo: 3, youdidit: 3, congrats: 2, flawless: 2, tryagain: 2 }, takes = k => Array.from({ length: TAKES[k] || 1 }, (_, i) => k + (i ? i + 1 : '')), ready = {}, lastTake = {};
  const warm = k => takes(k).forEach(q => load(q).then(b => { if (b) ready[q] = 1; }));
  const take = k => { const l = takes(k).filter(q => ready[q]), o = l.filter(q => q !== lastTake[k]); return lastTake[k] = o.length ? o[Math.random() * o.length | 0] : l[0] || k; };
  async function say(k, wait = 0) { if (!S.opt.voice || !ctx()) return; const id = ++talkT, b = await load(take(k)); warm(k); if (!b || id !== talkT) return; try { talking?.stop(); } catch (e) { } const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; g.gain.value = 1.15; s.connect(g).connect(master); s.start(ac.currentTime + wait); talking = s; }
  function clip(k) { if (!ctx()) return; const go = b => { if (!b) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = .96 + Math.random() * .08; g.gain.value = 1.3; s.connect(g).connect(master); s.start(); }; load(k).then(go); }
  const lay = (i, n) => S.opt.sound && (tone(330 * Math.pow(2, [0, 2, 4, 7, 9][i % 5] / 12 + (i / 5 | 0) / 2.2), 0, .13, 'triangle', .075), tone(1400 + i * 60, 0, .035, 'sine', .03));
  let hushed = false; const hush = v => { hushed = v; if (ac) v ? ac.suspend() : ac.resume().catch(() => { }); };
  return { hush, say, lay, line: load, preload: l => l.forEach(warm), fx: k => S.opt.sound && fx[k](), mumble, music, now: () => tune && { n: tune.n, left: tune.end - ac.currentTime, vol: tune.g.gain.value, st: ac.state }, wake: () => { ctx(); if (S.opt.music && !timer) music(); } };
})();
addEventListener('pointerdown', () => Snd.wake(), { once: true });
const buzz = p => { if (S.opt.vibe) try { navigator.vibrate?.(p); } catch (e) { } };

let toastT;
const toast = m => { const e = $('toast'); e.textContent = m; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 2400); };
