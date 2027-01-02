// Lale Doku - the reminder switch. Only the Android app can remind: the phone does it by itself, nothing is sent anywhere.
// The app opens the game with ?app; the switch is handed to the app through a laledoku:// link, which needs a touch.
const Rem = (() => {
  let app = false, on = null; const KEY = 'flowerdoku.remind';
  try { if (/[?&]app\b/.test(location.search)) sessionStorage.setItem('flowerdoku.app', '1'); app = !!sessionStorage.getItem('flowerdoku.app'); on = localStorage.getItem(KEY); } catch (e) { }
  const tell = (what, more = '') => { location.href = `intent://remind/${what}?lang=${S.lang}${more}#Intent;scheme=laledoku;package=io.github.klorluabi.laledoku;end`; };
  const keep = v => { on = v; try { localStorage.setItem(KEY, v); } catch (e) { } };
  const set = v => { keep(v ? '1' : '0'); tell(v ? 'on' : 'off'); };
  // asked one single time, on the home screen, once the player knows the game
  const ask = () => { if (!app || on !== null || S.lv < 8 || scr !== 'home' || !$('modal').hidden || Loader.busy()) return; keep('0'); dialog(t('remind'), `<div class="art">${flowerIcon('tulip', '#ef5f86', '#ffe27a')}</div><p>${t('remindQ')}</p><button class="big" data-y>${t('remindY')}</button><button class="big line" data-n>${t('remindN')}</button>`, 'c', undefined, { y: () => set(true), n: () => { } }); };
  return { app, ask, on: () => on === '1', flip: () => set(on !== '1'), lang: () => { if (app && on === '1') tell('on', '&quiet=1'); } };
})();
