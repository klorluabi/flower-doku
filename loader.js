// Lale Doku - loading screen: a planter that fills with hundreds of flowers while the game really loads.
// Loaded first and on its own, so it cannot use anything from the other files.
const Loader = (() => {
  const box = document.getElementById('load'), cv = box.querySelector('canvas'), g = cv.getContext('2d'), N = 430, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  // the title wears the colours of the player's palette; the home screen leaves them here for the next start
  const ttl = box.querySelector('.ldn'), dress = o => { if (ttl.innerHTML !== o.h) ttl.innerHTML = o.h; box.style.setProperty('--lt', o.c); box.style.setProperty('--lc', o.b); };
  try { const o = JSON.parse(localStorage.getItem('flowerdoku.title')); if (o && o.h) dress(o); } catch (e) { }
  const leave = () => { // hand over to the title of the home screen in the very same pose
    const f = q => q ? [...q.querySelectorAll('svg')].map(x => x.getAnimations ? x.getAnimations()[0] : 0) : [], a = f(ttl).map(x => x && x.currentTime), l = document.getElementById('logo'); box.remove(); f(l).forEach((x, i) => { if (x && a[i] != null) x.currentTime = a[i]; });
  };
  const TIPS = {
    en: ['Lavender, sunflowers and cornflowers attract a bee.', 'Visitors can be tossed. They always come back!', 'Stuck? The bouquet lights up the color to search next.', 'The fox and the owl only come out at night.', 'Cross two flowers in the greenhouse for a rare one.', 'Pet your animals every day: they bring presents.'],
    es: ['La lavanda, el girasol y el aciano atraen a una abeja.', 'Puedes lanzar a los visitantes. ¡Siempre vuelven!', '¿Atascado? El ramo ilumina el próximo color.', 'El zorro y el búho solo salen de noche.', 'Cruza dos flores en el invernadero y busca una rara.', 'Acaricia a tus animales cada día: traen regalos.'],
    fr: ['Lavande, tournesol et bleuet attirent une abeille.', 'On peut lancer les visiteurs. Ils reviennent toujours !', 'Bloqué ? Le bouquet éclaire la prochaine couleur.', 'Le renard et la chouette ne sortent que la nuit.', 'Croisez deux fleurs dans la serre pour en trouver une rare.', 'Caressez vos animaux chaque jour : ils font des cadeaux.'],
    de: ['Lavendel, Sonnenblumen und Kornblumen locken eine Biene an.', 'Besucher kann man werfen. Sie kommen immer zurück!', 'Festgefahren? Der Strauß zeigt die nächste Farbe.', 'Fuchs und Eule kommen nur nachts heraus.', 'Kreuze zwei Blumen im Glashaus für eine seltene.', 'Streichle deine Tiere täglich: Sie bringen Geschenke.'],
    ru: ['Лаванда, подсолнух и василёк привлекают пчелу.', 'Гостей можно подбрасывать. Они всегда возвращаются!', 'Застряли? Букет подсветит следующий цвет.', 'Лиса и сова выходят только ночью.', 'Скрестите два цветка в теплице — вдруг выйдет редкий.', 'Гладьте животных каждый день: они приносят подарки.'],
    tr: ['Lavanta, ayçiçeği ve peygamber çiçeği arıları çeker.', 'Ziyaretçileri fırlatabilirsin. Hep geri gelirler!', 'Takıldın mı? Buket sıradaki rengi parlatır.', 'Tilki ve baykuş sadece gece ortaya çıkar.', 'Serada iki çiçek birleştir, belki nadir bir tür çıkar.', 'Hayvanlarını her gün sev, sana hediye getirirler.'],
    pt: ['Lavanda, girassol e centáurea atraem uma abelha.', 'Dá para lançar os visitantes. Eles sempre voltam!', 'Travou? O buquê ilumina a próxima cor.', 'A raposa e a coruja só aparecem à noite.', 'Cruze duas flores na estufa e busque uma rara.', 'Faça carinho nos animais todo dia: eles trazem presentes.'],
    ja: ['ラベンダー・ひまわり・矢車菊はミツバチを呼びます。', 'お客さんは投げられます。必ず戻ってきますよ！', '困ったら、花束が次に探す色を光らせます。', 'キツネとフクロウは夜だけ現れます。', '温室で花をかけ合わせると、珍しい花が出るかも。', '動物を毎日なでると、贈り物をくれます。'],
    ko: ['라벤더, 해바라기, 수레국화는 꿀벌을 불러요.', '손님을 던질 수 있어요. 꼭 다시 돌아와요!', '막혔나요? 꽃다발이 다음 색을 비춰 줘요.', '여우와 부엉이는 밤에만 나와요.', '온실에서 꽃을 교배하면 희귀한 꽃이 나올지도 몰라요.', '동물을 매일 쓰다듬으면 선물을 가져와요.']
  }, WAIT = { en: 'The garden is waking up…', es: 'El jardín despierta…', fr: 'Le jardin se réveille…', de: 'Der Garten erwacht…', ru: 'Сад просыпается…', tr: 'Bahçe uyanıyor…', pt: 'O jardim está acordando…', ja: '庭が目を覚まします…', ko: '정원이 깨어나는 중…' }, SLOW = { en: 'Taking long? Tap to reload', es: '¿Tarda mucho? Toca para recargar', fr: 'C’est long ? Touchez pour recharger', de: 'Dauert es zu lange? Tippen zum Neuladen', ru: 'Долго? Нажмите, чтобы перезагрузить', tr: 'Uzun mu sürdü? Yenilemek için dokun', pt: 'Demorando? Toque para recarregar', ja: '時間がかかっていますか？タップで再読み込み', ko: '오래 걸리나요? 눌러서 새로고침' };
  let lang = (navigator.language || 'en').slice(0, 2); try { lang = JSON.parse(localStorage.getItem('flowerdoku.save.v1')).lang || lang; } catch (e) { } if (!TIPS[lang]) lang = 'en';
  const pct = box.querySelector('b'), tip = box.querySelector('p'); let ti = Math.random() * 6 | 0; box.querySelector('small').textContent = WAIT[lang]; tip.textContent = TIPS[lang][ti];

  /* little flowers, drawn once each */
  let D = 1, W = 0, H = 0, sprites = [], beds = [], meadow = [], petals = [];
  const dark = (h, k = .68) => 'rgb(' + [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) * k + 18 | 0).join() + ')';
  const KINDS = [['#fffaf2', '#ffc94a', 11, .17, 1], ['#ff9ec4', '#ffe27a', 5, .36, .96], ['#ef5a5f', '#ffd65c', 6, .32, 1], ['#ffd64a', '#9a5a2c', 13, .16, 1], ['#9b6fdc', '#ffd65c', 5, .35, .95], ['#6fa5f5', '#fff0a0', 7, .26, 1], ['#ff9a45', '#7a3f22', 8, .24, 1], ['#d95fb0', '#ffe27a', 9, .22, 1], ['#c6b2ff', '#ffe27a', 6, .3, 1], ['#8fd6f7', '#ffb347', 5, .34, .96], ['#ffc3d3', '#ef5a7a', 12, .18, 1], ['#ff7f6b', '#fff3b8', 5, .38, .94]];
  function draw(r, [c, m, n, w, l]) {
    const s = document.createElement('canvas'), z = Math.ceil(r * 2.3 * D); s.width = s.height = z; const q = s.getContext('2d'); q.translate(z / 2, z / 2); q.scale(D, D); q.lineWidth = Math.max(.8, r * .075); q.strokeStyle = dark(c);
    for (let k = 0; k < 2; k++) for (let i = 0; i < n; i++) { const L = r * l * (k ? .62 : 1); q.save(); q.rotate((i + k * .5) * 6.2832 / n); q.beginPath(); q.ellipse(0, -L * .55, r * w * (k ? .72 : 1), L * .46, 0, 0, 7); q.fillStyle = c; q.fill(); if (k) { q.fillStyle = 'rgba(255,255,255,.28)'; q.fill(); } q.stroke(); q.restore(); }
    q.beginPath(); q.arc(0, 0, r * .25, 0, 7); q.fillStyle = m; q.fill(); q.strokeStyle = dark(m); q.stroke(); q.beginPath(); q.arc(-r * .07, -r * .08, r * .07, 0, 7); q.fillStyle = 'rgba(255,255,255,.75)'; q.fill(); return { s, r: r * 1.15 };
  }
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function size() {
    D = Math.min(2.5, devicePixelRatio || 1); W = box.clientWidth; H = box.clientHeight; cv.width = W * D; cv.height = H * D; seed = 7; sprites = [9, 12, 15].map(r => KINDS.map(k => draw(r, k))).concat([KINDS.map(k => draw(27, k))]);
    const bw = Math.min(W - 52, 440), bh = 56; B = { w: bw, h: bh, x: (W - bw) / 2, y: H * .6 };
    beds = Array.from({ length: N }, () => { const u = rnd(), a = Math.min(1, u * 9, (1 - u) * 9); return { u, x: B.x + 4 + u * (bw - 8), y: B.y + bh * .5 + (rnd() * 1.34 - .84) * bh * .55 * (.55 + a * .45), k: rnd() * 12 | 0, z: rnd() * 3 | 0, j: rnd() * .045, r: rnd() * 6.3, sp: rnd() * 2 + 1 }; }).sort((a, b) => a.y - b.y);
    meadow = Array.from({ length: Math.round(W / 21) }, (_, i) => ({ x: i * 21 + rnd() * 16, h: 46 + rnd() * 72, k: rnd() * 12 | 0, b: rnd() * 20, d: rnd() * .5 })).sort((a, b) => a.b - b.b);
    petals = Array.from({ length: 22 }, () => ({ x: rnd() * W, y: rnd() * H, v: 16 + rnd() * 26, p: rnd() * 7, s: 3 + rnd() * 4 }));
  }
  let B, shown = 0, scripts = 0, boot = 0, t0 = performance.now(), last = t0, bye = 0, gone = false, tipT = 0, trail = [];
  const pop = v => v <= 0 ? 0 : v >= 1 ? 1 : 1 + 2.7 * Math.pow(v - 1, 3) + 1.7 * Math.pow(v - 1, 2), mix = (a, b, k) => 'rgb(' + a.map((v, i) => v + (b[i] - v) * k | 0).join() + ')';
  const pill = (x, y, w, h) => { const r = h / 2; g.beginPath(); g.arc(x + r, y + r, r, Math.PI / 2, Math.PI * 1.5); g.arc(x + w - r, y + r, r, -Math.PI / 2, Math.PI / 2); g.closePath(); };
  const put = (s, x, y, k, r) => { if (k <= 0) return; g.save(); g.translate(x, y); g.rotate(r); g.scale(k, k); g.drawImage(s.s, -s.r, -s.r, s.r * 2, s.r * 2); g.restore(); };
  function scene(now) {
    const k = shown, s = g.createLinearGradient(0, 0, 0, H * .9); s.addColorStop(0, mix([173, 160, 226], [158, 218, 250], k)); s.addColorStop(.55, mix([255, 190, 196], [214, 240, 252], k)); s.addColorStop(1, mix([255, 220, 180], [255, 241, 222], k)); g.fillStyle = s; g.fillRect(0, 0, W, H);
    const sx = W * .78, sy = H * (.66 - k * .5), h = g.createRadialGradient(sx, sy, 8, sx, sy, 170); h.addColorStop(0, 'rgba(255,240,170,.95)'); h.addColorStop(.25, 'rgba(255,226,150,.5)'); h.addColorStop(1, 'rgba(255,226,150,0)'); g.fillStyle = h; g.fillRect(0, 0, W, H); g.fillStyle = '#fff0a8'; g.beginPath(); g.arc(sx, sy, 34, 0, 7); g.fill();
    for (const [x, y, z, v] of [[.1, .1, 1, 7], [.62, .3, .7, 5], [.35, .4, .55, 9]]) { const X = (x * W + now * v) % (W + 200) - 100; g.fillStyle = 'rgba(255,255,255,.8)'; for (const [a, b, r] of [[-34, 6, 20], [0, -6, 28], [34, 5, 21], [10, 10, 20]]) { g.beginPath(); g.arc(X + a * z, y * H + b * z, r * z, 0, 7); g.fill(); } }
    const hill = (y, c, a, f) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W + 12; x += 12) g.lineTo(x, y + Math.sin(x / f + a) * 16); g.lineTo(W, H); g.fill(); };
    hill(H * .71, mix([190, 175, 205], [190, 232, 205], k), 1, 90); for (let i = 0; i < 7; i++) { const x = (i + .3) * W / 6.4 - 12, y = H * .71 + Math.sin(x / 90 + 1) * 16, r = 20 + i * 7 % 13; g.fillStyle = '#b98a72'; g.fillRect(x - 3, y - 14, 6, 20); g.strokeStyle = '#f09db6'; g.lineWidth = 2; g.fillStyle = i % 2 ? '#ffc9d8' : '#ffd8e2'; for (const [a, b, q] of [[-.6, .1, .62], [.6, .1, .62], [0, -.5, .72], [0, .1, .6]]) { g.beginPath(); g.arc(x + a * r, y - 14 - r * .7 + b * r, q * r, 0, 7); g.stroke(); g.fill(); } }
    hill(H * .8, mix([150, 178, 168], [150, 219, 170], k), 2.4, 120); hill(H * .88, mix([118, 160, 138], [124, 204, 146], k), .4, 150);
    for (const m of meadow) { const u = pop(Math.min(1, Math.max(0, (k - m.d) * 2.1))); if (u <= 0) continue; const y = H * .93 + m.b * 2.4, t = Math.sin(now * 1.5 + m.x) * 5, tx = m.x + t, ty = y - m.h * u; g.strokeStyle = '#4f9c64'; g.lineWidth = 3.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(m.x, H + 4); g.quadraticCurveTo(m.x, y - m.h * .4 * u, tx, ty); g.stroke(); g.fillStyle = '#66b878'; g.beginPath(); g.ellipse(m.x + 9, y - m.h * .25 * u, 10 * u, 4, -.6, 0, 7); g.ellipse(m.x - 9, y - m.h * .15 * u, 10 * u, 4, .6, 0, 7); g.fill(); put(sprites[3][m.k], tx, ty, u * .78, t * .05); }
  }
  function bar(now) {
    const { x, y, w, h } = B; g.fillStyle = 'rgba(90,50,60,.2)'; pill(x - 9, y - 3, w + 18, h + 18); g.fill(); g.fillStyle = '#fff3e4'; g.strokeStyle = '#a5816f'; g.lineWidth = 3; pill(x - 9, y - 9, w + 18, h + 18); g.fill(); g.stroke(); g.fillStyle = '#96644d'; g.strokeStyle = '#6e4638'; pill(x, y, w, h); g.fill(); g.stroke(); g.fillStyle = '#7f523e'; for (let i = 0; i < 26; i++) { g.beginPath(); g.ellipse(x + 20 + i * (w - 40) / 25, y + h * (.3 + i * 37 % 45 / 100), 5, 2, 0, 0, 7); g.fill(); }
    const f = shown * 1.1; for (const b of beds) { const u = pop((f - b.u - b.j) / .055); if (u > 0) put(sprites[b.z][b.k], b.x, b.y, u, b.r + Math.sin(now * b.sp + b.x) * .13); }
  }
  function flutter(now) {
    const fx = B.x + Math.min(1, shown * 1.06) * B.w, fy = B.y - 40 + Math.sin(now * 4) * 9, w = .45 + Math.abs(Math.sin(now * 15)) * .6; if (Math.random() < .5) trail.push({ x: fx - 6, y: fy + 8, t: 0, v: Math.random() * 14 - 7 }); trail = trail.filter(p => { p.t += .02; if (p.t > 1) return false; g.globalAlpha = 1 - p.t; g.fillStyle = '#fff6b8'; g.beginPath(); g.arc(p.x + p.v * p.t, p.y + p.t * 26, 2.6 * (1 - p.t) + .6, 0, 7); g.fill(); g.globalAlpha = 1; return true; });
    g.save(); g.translate(fx, fy); g.rotate(.25); g.lineWidth = 1.8; g.strokeStyle = '#a4562a'; for (const d of [-1, 1]) { g.save(); g.scale(d * w, 1); g.fillStyle = '#ffab4a'; g.beginPath(); g.ellipse(11, -7, 11, 9, -.5, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#ffd98a'; g.beginPath(); g.ellipse(8, 7, 7.5, 7, .5, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#fff6d8'; g.beginPath(); g.arc(12, -7, 3, 0, 7); g.fill(); g.restore(); } g.fillStyle = '#5a342a'; g.beginPath(); g.ellipse(0, 0, 2.3, 10, 0, 0, 7); g.fill(); g.restore();
  }
  function frame(ts) {
    if (gone) return; requestAnimationFrame(frame); const now = ts / 1000, dt = Math.min(.05, (ts - last) / 1000); last = ts; const goal = bye ? 1 : Math.min(1, scripts * .35 + boot * .65), speed = calm ? 9 : .46; if (shown < goal) shown = Math.min(goal, shown + Math.max(.02, Math.min(speed, (goal - shown) * 3.2)) * dt);
    g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); const v = Math.round(shown * 100) + '%'; if (pct.textContent !== v) { pct.textContent = v; pct.parentNode.setAttribute('aria-valuenow', Math.round(shown * 100)); }
    if ((tipT += dt) > 3.4) { tipT = 0; ti = (ti + 1) % 6; tip.textContent = TIPS[lang][ti]; tip.classList.remove('in'); void tip.offsetWidth; tip.classList.add('in'); }
    if (!bye) { scene(now); bar(now); g.fillStyle = '#ffd0de'; for (const p of petals) { p.y += p.v * dt; if (p.y > H + 9) p.y = -9; g.beginPath(); g.ellipse(p.x + Math.sin(now + p.p) * 22, p.y, p.s, p.s * .6, now + p.p, 0, 7); g.fill(); } flutter(now); if (shown >= .999 && boot >= 1) { bye = now; box.classList.add('bye'); for (const b of beds) { const a = Math.atan2(b.y - B.y - 60, b.x - W / 2), q = 190 + Math.random() * 520; b.vx = Math.cos(a) * q + (Math.random() - .5) * 240; b.vy = Math.sin(a) * q - 300 - Math.random() * 260; b.o = (Math.random() - .5) * 12; } } return; }
    const e = now - bye, a = Math.max(0, 1 - e / .6); if (a > 0) { g.globalAlpha = a; scene(now); g.globalAlpha = 1; } for (const b of beds) { b.vy += 980 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.o * dt; put(sprites[b.z][b.k], b.x, b.y, 1 + e * .9, b.r); } if (e > 1.7 || (calm && e > .3)) { gone = true; leave(); removeEventListener('resize', size); }
  }
  document.addEventListener('load', e => { if (e.target.tagName === 'SCRIPT') { n++; scripts = Math.min(1, n / Math.max(1, document.querySelectorAll('script[defer]').length)); } }, true); let n = 0;
  size(); addEventListener('resize', size); requestAnimationFrame(frame);
  // if something never arrives, offer a reload instead of an endless bar
  setTimeout(() => { if (!bye && scripts < 1) { tip.textContent = SLOW[lang]; tipT = -1e9; box.onclick = () => location.reload(); } }, 15000);
  return { step: v => { scripts = 1; boot = Math.max(boot, v); }, busy: () => !gone, title: o => { try { localStorage.setItem('flowerdoku.title', JSON.stringify(o)); } catch (e) { } if (!gone) dress(o); } };
})();
