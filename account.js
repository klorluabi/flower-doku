// Lale Doku - saving to the player's Google account (Firebase). Works on the website and the installed app.
// This setup text is public by design; the database rules decide who may read what (see firestore.rules).
const FIRE = { apiKey: 'AIzaSyBc9xtdgPJibSXpMbL4nBjLixrOxRq-Gms', authDomain: 'flower-doku.firebaseapp.com', projectId: 'flower-doku', storageBucket: 'flower-doku.firebasestorage.app', messagingSenderId: '110252637602', appId: '1:110252637602:web:6de2fadbb12077cc6f06fb' };
const Acct = (() => {
  const K = 'flowerdoku.account', prog = s => s.lv * 1000 + s.inv.length * 10 + s.str.best, pack = () => ({ json: JSON.stringify(S), at: S.at, lv: S.lv });
  let A = null, api = null, loading = null, timer = 0, busy = false, waiting = null, err = '', last = 0; // A = the linked account and what both sides held at the last exchange
  try { A = JSON.parse(localStorage.getItem(K)); } catch (e) { }
  const note = o => { A = o; try { o ? localStorage.setItem(K, JSON.stringify(o)) : localStorage.removeItem(K); } catch (e) { } };
  const inClaude = () => !!window.claude;
  function load() {
    return loading || (loading = (async () => {
      if (!window.FDCloud) await new Promise((y, n) => { const s = document.createElement('script'); s.src = 'firebase.js?v=' + (document.querySelector('meta[name=build]')?.content || 0); s.onload = y; s.onerror = () => { s.remove(); n({ code: 'auth/network-request-failed' }); }; document.head.append(s); });
      api = FDCloud.open(FIRE, S.lang); await api.ready(); return api;
    })().catch(e => { loading = null; throw e; }));
  }
  const idle = () => scr === 'home' && $('modal').hidden && !chain && !Loader.busy();
  function adopt(r) { S = merge(JSON.parse(r.json)); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } note({ ...A, at: r.at, sat: S.at }); last = Date.now(); setLang(S.lang); applyPal(); }
  async function push(force) { const d = pack(), old = await api.write(d, o => force || !o || o.at === A.at || prog(merge(JSON.parse(o.json))) <= prog(S)); if (!A) return; if (old) { waiting = old; return; } note({ ...A, at: d.at, sat: d.at }); last = Date.now(); }
  async function sync() {
    if (!A || busy || inClaude()) return; busy = true; clearTimeout(timer); timer = 0;
    try {
      await load(); if (api.user()?.uid !== A?.uid) return note(null); // signed out somewhere else
      const r = await api.read(), mine = S.at !== A.sat; if (!A) return;
      if (!r) await push(true); else if (r.at === A.at) { if (mine) await push(); else last = Date.now(); } else if (!mine || prog(merge(JSON.parse(r.json))) > prog(S)) waiting = r; else await push(true);
      err = '';
    } catch (e) { err = e.code || 'x'; loading = api ? loading : null; } finally { busy = false; take(); }
  }
  function take() { if (!waiting || !A || !idle()) return; const r = waiting; waiting = null; if (S.at !== A.sat && prog(S) >= prog(merge(JSON.parse(r.json)))) return touch(); adopt(r); home(); toast(t('acGot')); }
  function touch() { if (A && !timer && !inClaude()) timer = setTimeout(sync, 30000); } // at most one write every half minute
  const say = c => { if (/popup-closed|cancelled-popup|user-cancelled/.test(c)) return; toast(t(/popup-blocked/.test(c) ? 'acBlock' : /network|unavailable|timeout/.test(c) ? 'acNet' : 'acErr', c)); };
  async function enter() { try { await load(); await api.enter(); } catch (e) { box(); return say(e.code || e.message); } return settle(); }
  const why = c => /invalid-credential|wrong-password|user-not-found|missing-password/.test(c) ? 'acBad' : /already-in-use/.test(c) ? 'acUsed' : /weak-password|password-does-not/.test(c) ? 'acWeak' : /email/.test(c) ? 'acMailX' : /too-many/.test(c) ? 'acMany' : /network|timeout/.test(c) ? 'acNet' : 'acErr';
  const field = (id, label, type, auto) => `<label class="fld"><span>${label}</span><input id="${id}" type="${type}" autocomplete="${auto}" autocapitalize="none" spellcheck="false" ${type === 'email' ? 'inputmode="email"' : 'minlength="6"'}></label>`;
  // e-mail and password, for people without a Google account; mistakes are told inside the window so nothing typed is lost
  function mail(fresh, m0 = '') {
    dialog(t(fresh ? 'acNew' : 'acMailIn'), `<form id="mf" novalidate>${field('mfM', t('acMail'), 'email', 'username')}${field('mfP', t('acPass'), 'password', fresh ? 'new-password' : 'current-password')}<button type="button" class="ver" data-eye data-stay>${t('acShow')}</button><p id="mfE" role="alert" hidden></p><button type="submit" hidden></button></form><button class="big" data-go data-stay>${t(fresh ? 'acNewGo' : 'acGo')}</button><button class="big line" data-sw>${t(fresh ? 'acHave' : 'acNew')}</button>${fresh ? '' : `<button class="ver" data-fg data-stay style="text-decoration:underline">${t('acForgot')}</button>`}`, 'c', null, {
      lv: 3, x: box, sw: () => mail(!fresh, $('mfM').value), eye: b => { const p = $('mfP'), on = p.type === 'password'; p.type = on ? 'text' : 'password'; b.textContent = t(on ? 'acHide' : 'acShow'); },
      go: async b => {
        const m = $('mfM').value.trim(), p = $('mfP').value; if (!/^\S+@\S+\.\S+$/.test(m)) return tell('acMailX'); if (p.length < 6) return tell('acWeak');
        hold(b); try { await load(); await (fresh ? api.mailNew(m, p) : api.mailIn(m, p)); } catch (e) { const c = e.code || e.message; if (b.isConnected) { free(b, t(fresh ? 'acNewGo' : 'acGo')); tell(why(c), c); } return; }
        await settle(); if (fresh && A) sendV();
      },
      fg: async b => { const m = $('mfM').value.trim(); if (!/^\S+@\S+\.\S+$/.test(m)) return tell('acFirst'); hold(b); let k = 'acSent', c = m; try { await load(); await api.forgot(m); } catch (e) { c = e.code || ''; if (!/user-not-found/.test(c)) k = why(c); else c = m; } if (b.isConnected) { free(b, t('acForgot')); tell(k, c, k === 'acSent'); } }
    });
    const tell = (k, c, ok) => { const e = $('mfE'); e.hidden = false; e.textContent = t(k, c); e.className = ok ? 'okm' : ''; };
    $('mfM').value = m0; $('mf').onsubmit = e => { e.preventDefault(); $('modal').querySelector('[data-go]').click(); };
  }
  async function settle() {
    const u = api.user(); dialog(t('save'), `<p class="mid">${t('acWait')}</p>`, 'c', null, { lv: 2 });
    try {
      const r = await api.read(); note({ uid: u.uid, name: u.displayName || '', mail: u.email || '', at: 0, sat: -1, pw: u.providerData?.[0]?.providerId === 'password' ? 1 : 0, ver: u.emailVerified ? 1 : 0 });
      const done = () => { box(); Snd.fx('gift'); toast(t('acOk')); refresh(); };
      if (!r) { await push(true); return done(); }
      const o = merge(JSON.parse(r.json)), blank = !S.at || (S.lv === 1 && S.str.best === 0);
      if (blank || r.at === S.at) { adopt(r); if (scr !== 'home') go('home'); return done(); }
      const card = (k, s, l) => `<button class="big ${l}" data-${k}><span>${t(k === 'here' ? 'acHere' : 'acThere')}<small>${t('level')} ${s.lv} · ${t('best')}: ${s.str.best}</small></span></button>`;
      dialog(t('acPick'), `<p>${t('acPickD')}</p>${card('here', S, prog(S) >= prog(o) ? '' : 'line')}${card('there', o, prog(S) >= prog(o) ? 'line' : '')}`, 'c ac', null, { lv: 2, here: async () => { try { await push(true); done(); } catch (e) { box(); say(e.code); } }, there: () => { adopt(r); chain = null; go('home'); done(); } });
    } catch (e) { note(null); api.leave().catch(() => { }); box(); say(e.code || e.message); }
  }
  // accounts are for players over 13. The question stays neutral and is asked once, before anything of the sign-in is loaded.
  const AGE = 'flowerdoku.age'; let grown = null; try { grown = localStorage.getItem(AGE); } catch (e) { }
  function age() {
    if (grown === '0') return dialog(t('save'), `<div class="art">${svg('-24 -24 48 48', IC.save)}</div><p>${t('acYoung')}</p><button class="big" data-x>${t('ok')}</button>`, 'c', settings, { lv: 2 });
    const y = new Date().getFullYear(); dialog(t('save'), `<label class="fld"><span>${t('acBorn')}</span><select id="agY"><option value="">–</option>${Array.from({ length: 100 }, (_, i) => `<option>${y - i}</option>`).join('')}</select></label><button class="big" data-go data-stay>${t('ok')}</button><button class="big line" data-c>${t('cancel')}</button>`, 'c', null, { lv: 2, c: settings, go: () => { const v = +$('agY').value; if (!v) return $('agY').focus(); grown = y - v > 13 ? '1' : '0'; try { localStorage.setItem(AGE, grown); } catch (e) { } box(); } });
  }
  const hold = b => { $('modal').querySelectorAll('.bd0 button').forEach(x => x.disabled = true); b.textContent = t('acWait'); }, free = (b, l) => { $('modal').querySelectorAll('.bd0 button').forEach(x => x.disabled = false); b.classList.remove('okk'); b.textContent = l; };
  function box() {
    if (inClaude()) return dialog(t('save'), `<div class="art">${svg('-24 -24 48 48', IC.save)}</div><p>${t('acClaude')}</p><button class="big" data-x>${t('ok')}</button>`, 'c', settings, { lv: 2 });
    if (!A && grown !== '1') return age();
    if (!A) { load().catch(() => { }); return dialog(t('save'), `<p>${t('acWhy')}</p><p class="lnk"><a href="${INFO()}" target="_blank" rel="noopener">${t('priv')}</a></p><button class="big goo" data-in><svg class="ic" viewBox="0 0 488 512" fill="currentColor" aria-hidden="true"><path d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 123 24.5 166.3 64.9l-67.5 64.9C258.5 52.6 94.3 116.6 94.3 256c0 86.5 69.1 156.6 153.7 156.6 98.2 0 135-70.4 140.8-106.9H248v-85.3h236.1c2.3 12.7 3.9 24.9 3.9 41.4z"/></svg><span>${t('acIn')}</span></button><button class="big goo" data-ml>${svg('-24 -24 48 48', '<path d="M-17 -11H17V12H-17Z M-17 -10L0 4L17 -10" fill="none" stroke="#8a5452" stroke-width="4" stroke-linejoin="round"/>', 'ic')}<span>${t('acMailIn')}</span></button><button class="big line" data-c>${t('cancel')}</button>`, 'c', null, { in: () => enter(), ml: () => mail(false), c: settings, lv: 2 }); }
    dialog(t('save'), `<div class="acw">${avatarArt(S.av)}<div>${A.name ? `<b>${esc(A.name)}</b>` : ''}<small>${esc(A.mail)}</small></div></div><p class="mid">${err ? t('acLate') : t('acOn')}</p>${A.pw ? (A.ver ? `<p class="mid vok">${ic('check')} ${t('acVOk')}</p>` : `<div class="vno"><p>${t('acVNo')}</p><button class="sm" data-vf data-stay>${t('acVGo')}</button></div>`) : ''}<button class="big" data-now data-stay>${t('acNow')}</button><button class="big line" data-out data-stay>${t('acOut')}</button><button class="ver" data-del style="text-decoration:underline">${t('acDel')}</button>`, 'c', null, {
      lv: 2, vf: async b => { b.disabled = true; try { await load(); if (await api.verified()) return seen(); await sendV(); } catch (e) { toast(t(why(e.code || ''), e.code)); } setTimeout(() => b.disabled = false, 8000); },
      x: settings, // the window stays open; the button itself tells what happens
      now: async b => { hold(b); await Promise.all([sync(), new Promise(r => setTimeout(r, 450))]); if (!b.isConnected) return; if (err) { say(err); return free(b, t('acNow')); } b.innerHTML = ic('check') + `<span>${t('acDone')}</span>`; b.classList.add('okk'); Snd.fx('x'); setTimeout(() => b.isConnected && free(b, t('acNow')), 1800); },
      out: async b => { hold(b); await sync(); drop(); settings(); toast(t('acBye')); },
      del: () => dialog(t('acDel'), `<p>${t('acDelD')}</p>${A.pw ? `<form onsubmit="return false">${field('mfP', t('acPass'), 'password', 'current-password')}</form><p id="mfE" role="alert" hidden></p>` : ''}<button class="big line" data-y data-stay>${t('acDelY')}</button><button class="big" data-c>${t('cancel')}</button>`, 'c', null, { lv: 3, c: box, y: async b => { const pw = A.pw ? $('mfP').value : null; if (A.pw && !pw) { $('mfP').focus(); return; } hold(b); try { await load(); await api.erase(pw); note(null); settings(); toast(t('acGone')); } catch (e) { if (A?.pw && b.isConnected) { free(b, t('acDelY')); $('mfE').hidden = false; const k = why(e.code || ''); $('mfE').textContent = t(k === 'acBad' ? 'acBadP' : k, e.code); return; } box(); say(e.code || e.message); } } })
    });
  }
  // says inside the window whether the mail really left, who it is from and that it holds a link, not a code
  async function sendV() {
    let ok = true, c = ''; try { await api.verify(); } catch (e) { ok = false; c = e.code || 'x'; }
    const w = $('modal').querySelector('.vno'); if (!w) return toast(ok ? t('acVSent', A?.mail) : t(why(c), c));
    w.querySelector('p').innerHTML = ok ? `${esc(t('acVSent', A.mail))}<br><b style="overflow-wrap:anywhere">noreply@${FIRE.authDomain}</b><br>${esc(t('acVLink'))}` : esc(t(why(c), c)); w.querySelector('button').textContent = t('acVAgain');
  }
  const seen = () => { note({ ...A, ver: 1 }); if ($('modal').querySelector('[data-vf]')) box(); toast(t('acVOk')); Snd.fx('gift'); };
  // the link is opened in the mail app, so the game looks again whenever it comes back to the front
  async function look() { if (!A?.pw || A.ver || inClaude() || document.hidden) return; try { await load(); if (await api.verified() && A) seen(); } catch (e) { } }
  // forget the account on this device; the saved copy stays in the account
  function drop() { note(null); waiting = null; clearTimeout(timer); timer = 0; (api ? Promise.resolve(api) : load()).then(a => a.leave()).catch(() => { }); }
  document.addEventListener('visibilitychange', () => { if (A && (document.hidden ? S.at !== A.sat : Date.now() - last > 20000)) sync(); });
  document.addEventListener('visibilitychange', () => { if ($('modal').querySelector('[data-vf]')) look(); });
  addEventListener('online', sync); setInterval(take, 1500);
  return { box, touch, sync, drop: () => A && drop(), warm: () => { if (!inClaude() && !A && grown === '1') load().catch(() => { }); }, who: () => A, start: () => { if (A) { setTimeout(sync, 800); setTimeout(look, 6000); } } };
})();
