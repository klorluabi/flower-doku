// TulipDoku - plays over the whole screen on phones: no clock and no notification bar.
// An installed game gets this from manifest.json. Everywhere else the browser only allows it after a touch.
const Full = (() => {
  const root = document.documentElement, mm = q => matchMedia(q).matches;
  if (window.claude || window.top !== window || !root.requestFullscreen || !mm('(pointer: coarse)') || mm('(display-mode: fullscreen)')) return null;
  let asked = 0, touched = 0;
  const on = () => { if (document.fullscreenElement || Date.now() - asked < 1500) return; asked = Date.now(); root.requestFullscreen({ navigationUI: 'hide' }).catch(() => { }); };
  addEventListener('pointerdown', () => { touched = Date.now(); }, true);
  addEventListener('click', e => { if (!e.target.closest?.('input,select,textarea,a,.ac')) on(); }, true); // never while typing or signing in
  // the phone's back button first leaves the full screen: count it as one step back in the game, as the player meant
  document.addEventListener('fullscreenchange', () => { if (document.fullscreenElement || document.hidden || !document.hasFocus() || Date.now() - touched < 1200) return; if (Back && Back.depth() > 0) history.back(); });
  return { on };
})();
