// Flower Doku - what ties the garden to the puzzles: water, pollen, harvests, requests, shop, album
const HARVESTS = 3, PRICE = { flower: 40, furniture: 60, tree: 80, fountain: 120, building: 150 }, SPECIAL = ['beehive', 'well', 'greenhouse', 'windmill', 'teahouse'];
const standing = k => S.inv.some(i => i.t === k && i.x != null); // powers work only while the thing stands in the garden
const waterNeed = () => standing('greenhouse') ? 4 : 5, harvested = () => S.harv.d === dayStr() ? S.harv.n : 0;
const ripe = it => (it.g || 0) >= waterNeed(), stage = it => ripe(it) ? 2 : (it.g || 0) >= 2 ? 1 : 0;
const coin = (k, n) => `<span class="coin">${ic(k)}${n}</span>`;
function addItem(o) { const it = { s: 1, f: 0, ...o, c: [...o.c], id: S.nid++ }; S.inv.push(it); if (it.k === 'flower') collect(it); return it; }

/* album: 38 kinds x 10 colours, a full kind unlocks its golden frame */
const kindCount = sp => S.album.filter(a => a.split(':')[0] === sp).length, fullKinds = () => SPECIES.filter(sp => kindCount(sp) === TINTS.length);
function collect(it) { if (!it.tint) return; const k = it.t + ':' + it.tint; if (S.album.includes(k)) return; S.album.push(k); if (kindCount(it.t) === TINTS.length) setTimeout(() => { toast(t('albumNew')); Snd.fx('gift'); }, 1200); }
// streak flowers: owned ones in colour, the next one as a shadow
const weekRow = () => WEEKS.map((k, i) => { const own = S.wk.includes(k), nx = !own && WEEKS.findIndex(x => !S.wk.includes(x)) === i; return `<div class="${own ? 'full' : 'no'}${nx ? ' nx' : ''}">${own || nx ? svg('-52 -52 104 104', head(k)) : svg('-52 -52 104 104', C(0, 0, 36, '#d8cfd2', '#c4babd', 4))}<b>${own ? esc(pickT(NAMES[k])) : '???'}</b></div>`; }).join('');
const weekPage = () => `<h3 style="text-align:center;font-weight:900;font-size:20px">${t('weeks')} ${S.wk.length}/${WEEKS.length}</h3><p class="mid" style="margin-top:-8px">${t('weeksD')}</p><div class="alb">${weekRow()}</div>`;
function albumBox() {
  const has = new Set(S.album), order = [...SPECIES].sort((a, b) => kindCount(b) - kindCount(a));
  dialog(t('album'), `<p class="mid">${t('albumD')}<br><b>${t('albumN', S.album.length)}</b></p>${weekPage()}${rarePage()}<div class="alb">${order.map(sp => { const own = TINTS.filter(c => has.has(sp + ':' + c[0])), c = own[0] || ['', '#d8cfd2', '#c4babd']; return `<div class="${own.length === 10 ? 'full' : own.length ? '' : 'no'}">${flowerIcon(sp, c[1], c[2], own.length ? 1 : 0)}<b>${esc(pickT(NAMES[sp]))}</b><span class="tin">${TINTS.map(x => `<i style="${has.has(sp + ':' + x[0]) ? 'background:' + x[1] : ''}"></i>`).join('')}</span></div>`; }).join('')}</div>`, '', undefined, { x: () => { } });
}

/* shop: 8 things a day, always one with a power while you still miss some */
function stock() {
  const d = dayStr(); if (S.shop && S.shop.d === d) return S.shop.l;
  const own = c => S.inv.some(i => i.t === c.t && (c.k === 'flower' ? i.tint === c.tint : i.c[0] === c.c[0])), left = CATALOG.map((c, i) => ({ c, i })).filter(o => !own(o.c)), out = [], take = f => { const l = left.filter(o => f(o.c) && !out.includes(o)); if (l.length) out.push(pick(l)); };
  const fav = SPECIES.filter(sp => kindCount(sp) && kindCount(sp) < 10).sort((a, b) => kindCount(b) - kindCount(a)).slice(0, 2); // help finish the fullest album pages
  take(c => c.t === fav[0]); take(c => c.t === fav[0]); take(c => c.t === (fav[1] || fav[0])); take(c => c.k === 'flower');
  take(c => c.k === 'furniture' && c.t !== 'beehive'); take(c => c.k === 'tree'); take(c => c.k === 'fountain' || c.k === 'furniture'); const miss = SPECIAL.filter(p => !S.inv.some(i => i.t === p)); take(c => miss.length ? miss.includes(c.t) : c.k === 'building');
  S.shop = { d, l: out.map(o => ({ i: o.i, s: 0 })) }; save(); return S.shop.l;
}
function shopBox() {
  const l = stock(), top = $('modal').querySelector('.bd0')?.scrollTop || 0;
  dialog(t('shop'), `<div class="purse">${coin('pollen', S.pollen)}</div><p class="mid">${t('shopD')}</p><div class="shop">${l.map((o, n) => { const c = CATALOG[o.i], p = PRICE[c.k]; return `<div>${c.k === 'flower' ? flowerIcon(c.t, c.c[0], c.c[1]) : itemSvg(c)}<b>${esc(itemName(c))}</b>${SPECIAL.includes(c.t) ? `<small>${t('p_' + c.t)}</small>` : ''}<button data-b="${n}" class="sm ${o.s ? 'alt' : S.pollen < p ? 'alt' : ''}">${o.s ? ic('check') + t('sold') : coin('pollen', p)}</button></div>`; }).join('')}</div>`, '', undefined, { x: () => { }, b: b => { const o = l[+b.dataset.b], c = CATALOG[o.i], p = PRICE[c.k]; if (!o.s) { if (S.pollen < p) toast(t('poor')); else { S.pollen -= p; o.s = 1; addItem(c); save(); Snd.fx('gift'); buzz(15); toast(t('bought')); Garden.grow(); Garden.hud(); } } shopBox(); } });
  $('modal').querySelector('.bd0').scrollTop = top;
}

/* requests: three a day, puzzle goals from the visitors */
const ASKS = { win: [[2, 12], [3, 17]], clean: [[1, 12], [2, 20]], solo: [[1, 12], [2, 20]], row: [[10, 12], [15, 17]], find: [[15, 10], [25, 17]], day: [[1, 25]], harv: [[1, 12]], water: [[4, 10], [6, 15]] };
function asks() {
  if (!gardenOpen()) return []; // no visitors before the garden opens
  const d = dayStr(), n = standing('teahouse') ? 4 : 3;
  if (!S.asks || S.asks.d !== d) { S.asks?.l.forEach(q => q.p >= q.n && !q.c && payAsk(q)); S.asks = { d, l: [] }; }
  while (S.asks.l.length < n) { const l = S.asks.l, kinds = Object.keys(ASKS).filter(k => !l.some(q => q.k === k) && (k !== 'day' || (S.lv > 21 && S.day !== d))), k = !l.length ? pick(['clean', 'win', 'solo']) : pick(kinds), [m, r] = pick(ASKS[k]), who = pick([0, 1, 2, 3, 4, 5].filter(i => !l.some(q => q.w === i))); l.push({ k, n: m, p: 0, r, w: who, c: 0, g: Math.random() < .35 ? 1 : 0 }); }
  return S.asks.l;
}
function track(k, n = 1, set) { let any = 0; for (const q of asks()) if (q.k === k && q.p < q.n) { q.p = Math.min(q.n, set ? n : q.p + n); if (q.p >= q.n) any = 1; } if (any) setTimeout(() => toast(t('askDone')), 900); }
function payAsk(q) { q.c = 1; S.pollen += q.r; S.water += 1; if (q.g) S.pow.hint++; return befriend(q.w); }
const askText = q => t('q_' + q.k, q.n), askPay = q => coin('pollen', '+' + q.r) + coin('drop', '+1') + (q.g ? coin('bulb', '+1') : '');
const portrait = (q, m) => svg('-56 -122 112 96', personArt(PEOPLE[q.w], m));
const askRow = q => `<div class="ask ${q.c ? 'off' : ''}">${portrait(q, q.p >= q.n ? 'talk' : '')}<div><b>${FRIENDS[q.w].n}</b><p>${askText(q)}</p><div class="bar"><i style="width:${q.p / q.n * 100}%"></i><span>${q.p}/${q.n}</span></div><div class="pays">${askPay(q)}</div></div>${q.c ? `<em>${ic('check')}</em>` : ''}</div>${q.p >= q.n && !q.c ? `<button class="sm" data-t="${asks().indexOf(q)}">${t('claim')}</button>` : ''}`;
function claimAsk(q) { const story = payAsk(q); save(); Snd.fx('gift'); buzz(20); toast(t('thanks')); Garden.hud(); return story; }
function asksBox(only) { const l = only ? [only] : asks(); dialog(t('asks'), (only ? '' : `<p class="mid">${t('asksD')}</p>`) + l.map(askRow).join('') + (only && only.p < only.n ? `<button class="big" data-p>${t('play')}</button>` : ''), '', undefined, { x: () => { }, t: b => { const story = claimAsk(asks()[+b.dataset.t]); if (!only && !story) asksBox(); }, p: () => go('home') }); }
const askOf = i => asks().find(q => q.w === i && !q.c);

/* watering and harvest */
function waterBed(it) { if (ripe(it)) return false; if (S.water < 1) { toast(t('noWater')); return false; } S.water--; it.g = (it.g || 0) + 1; Snd.fx('water'); buzz(10); track('water'); save(); return true; }
function harvestBed(it) {
  if (harvested() >= HARVESTS) { toast(t('harvMax')); return false; }
  S.harv = { d: dayStr(), n: harvested() + 1 }; it.g = 0; const bagP = ['hint', 'hint', ...POWERS.map(p => p[0]).filter(isOpen)], k = pick(bagP); S.pow[k]++; track('harv'); save(); buzz([15, 30, 30]);
  prize(t('harvest'), POWER[k](), t(k) + ' ×1', t(k === 'hint' ? 'harvLeft' : k + 'D', harvested())); return true;
}
// earnings for a finished puzzle
function earn(day, clean, solo) {
  const p = (day ? 20 : 5 + G.lives) + (standing('windmill') ? 2 : 0), w = day ? 2 : 1; S.pollen += p; S.water += w;
  breedStep(); track('win'); if (clean) track('clean'); if (solo) track('solo'); if (day) track('day'); return coin('pollen', '+' + p) + coin('drop', '+' + w);
}
const gardenNews = () => gardenOpen() && (gDue() || (S.breed && !S.breed.left) || asks().some(q => q.p >= q.n && !q.c) || (harvested() < HARVESTS && S.inv.some(i => i.bed != null && ripe(i))));
