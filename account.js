// Flower Doku - saving to the player's Google account (Firebase). Works on the website and the installed app.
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
  async function enter() {
    try { await load(); await api.enter(); } catch (e) { box(); return say(e.code || e.message); }
    const u = api.user(); dialog(t('save'), `<p class="mid">${t('acWait')}</p>`, 'c');
    try {
      const r = await api.read(); note({ uid: u.uid, name: u.displayName || '', mail: u.email || '', at: 0, sat: -1 });
      const done = () => { box(); Snd.fx('gift'); toast(t('acOk')); refresh(); };
      if (!r) { await push(true); return done(); }
      const o = merge(JSON.parse(r.json)), blank = !S.at || (S.lv === 1 && S.str.best === 0);
      if (blank || r.at === S.at) { adopt(r); if (scr !== 'home') go('home'); return done(); }
      const card = (k, s, l) => `<button class="big ${l}" data-${k}><span>${t(k === 'here' ? 'acHere' : 'acThere')}<small>${t('level')} ${s.lv} · ${t('best')}: ${s.str.best}</small></span></button>`;
      dialog(t('acPick'), `<p>${t('acPickD')}</p>${card('here', S, prog(S) >= prog(o) ? '' : 'line')}${card('there', o, prog(S) >= prog(o) ? 'line' : '')}`, 'c ac', null, { here: async () => { try { await push(true); done(); } catch (e) { box(); say(e.code); } }, there: () => { adopt(r); chain = null; go('home'); done(); } });
    } catch (e) { note(null); api.leave().catch(() => { }); box(); say(e.code || e.message); }
  }
  const hold = b => { $('modal').querySelectorAll('.bd0 button').forEach(x => x.disabled = true); b.textContent = t('acWait'); }, free = (b, l) => { $('modal').querySelectorAll('.bd0 button').forEach(x => x.disabled = false); b.classList.remove('okk'); b.textContent = l; };
  function box() {
    if (inClaude()) return dialog(t('save'), `<div class="art">${svg('-24 -24 48 48', IC.save)}</div><p>${t('acClaude')}</p><button class="big" data-x>${t('ok')}</button>`, 'c', settings);
    if (!A) { load().catch(() => { }); return dialog(t('save'), `<p>${t('acWhy')}</p><button class="big goo" data-in><i class="fa-brands fa-google"></i><span>${t('acIn')}</span></button><button class="big line" data-c>${t('cancel')}</button>`, 'c', null, { in: () => enter(), c: settings }); }
    dialog(t('save'), `<div class="acw">${avatarArt(S.av)}<div><b>${esc(A.name)}</b><small>${esc(A.mail)}</small></div></div><p class="mid">${err ? t('acLate') : t('acOn')}</p><button class="big" data-now data-stay>${t('acNow')}</button><button class="big line" data-out data-stay>${t('acOut')}</button><button class="ver" data-del style="text-decoration:underline">${t('acDel')}</button>`, 'c', null, {
      x: settings, // the window stays open; the button itself tells what happens
      now: async b => { hold(b); await Promise.all([sync(), new Promise(r => setTimeout(r, 450))]); if (!b.isConnected) return; if (err) { say(err); return free(b, t('acNow')); } b.innerHTML = ic('check') + `<span>${t('acDone')}</span>`; b.classList.add('okk'); Snd.fx('x'); setTimeout(() => b.isConnected && free(b, t('acNow')), 1800); },
      out: async b => { hold(b); await sync(); drop(); settings(); toast(t('acBye')); },
      del: () => dialog(t('acDel'), `<p>${t('acDelD')}</p><button class="big line" data-y data-stay>${t('acDelY')}</button><button class="big" data-c>${t('cancel')}</button>`, 'c', null, { c: box, y: async b => { hold(b); try { await load(); await api.erase(); note(null); settings(); toast(t('acGone')); } catch (e) { box(); say(e.code || e.message); } } })
    });
  }
  // forget the account on this device; the saved copy stays in the account
  function drop() { note(null); waiting = null; clearTimeout(timer); timer = 0; (api ? Promise.resolve(api) : load()).then(a => a.leave()).catch(() => { }); }
  document.addEventListener('visibilitychange', () => { if (A && (document.hidden ? S.at !== A.sat : Date.now() - last > 20000)) sync(); });
  addEventListener('online', sync); setInterval(take, 1500);
  return { box, touch, sync, drop: () => A && drop(), warm: () => { if (!inClaude() && !A) load().catch(() => { }); }, who: () => A, start: () => { if (A) setTimeout(sync, 800); } };
})();
