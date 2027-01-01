// Flower Doku - the phone's own back button and edge swipe walk back through the game, one layer at a time.
// Every open layer (screen, panel, window) owns one step in the browser history; on the home screen back leaves the game as usual.
const Back = (() => {
  if (window.claude || window.top !== window || !history.pushState) return null;
  const open = id => !$(id).hidden, gui = c => $('gUI').classList.contains(c), lv = () => open('modal') ? +$('modal').dataset.lv || 1 : 0;
  const depth = () => (scr === 'home' ? 0 : 1) + (scr === 'game' && mode ? 1 : 0) + (scr === 'garden' ? (gui('off') || gui('edit') ? 1 : 0) + (open('custom') ? 1 : 0) : 0) + (open('mini') ? 1 : 0) + lv();
  let at = history.state?.fd || 0, moving = 0, due = 0;
  function sync() {
    due = 0; if (moving) return; const want = depth();
    while (at < want) history.pushState({ fd: ++at }, '');
    if (at > want) { moving = setTimeout(() => { moving = 0; at = history.state?.fd || 0; later(); }, 600); history.go(want - at); }
  }
  const later = () => { if (!due) due = setTimeout(sync, 0); };
  function step() { // closes the topmost layer with the button the player would have pressed
    if (open('modal')) { const m = $('modal'), b = ['x', 'c', 'h', 'n', 'ok', 'o', 'fine'].map(k => m.querySelector(`[data-${k}]`)).find(b => b); if (b && !b.disabled) b.click(); return; }
    if (open('mini')) return $('mX')?.click();
    if (scr === 'garden') { if (open('custom')) return $('custom').querySelector('[data-a="x"]')?.click(); if (gui('off')) return Garden.unshow(); if (gui('edit')) return $('gEdit').click(); return $('gHome').click(); }
    if (scr === 'game') { if (mode) return $('panel').querySelector('[data-a="no"]')?.click(); return $('gBack').click(); }
    if (scr === 'streak') $('sBack').click();
  }
  addEventListener('popstate', e => {
    const to = e.state?.fd || 0; if (moving) { clearTimeout(moving); moving = 0; at = to; return later(); }
    const back = to < at; at = to; if (back) { document.activeElement?.blur?.(); step(); } later();
  });
  const mo = new MutationObserver(later); for (const id of ['modal', 'mini', 'custom', 'gUI', 'panel', 'home', 'game', 'garden', 'streak']) mo.observe($(id), { attributes: true, attributeFilter: ['hidden', 'class', 'data-lv'] });
  later(); return { depth, at: () => at };
})();
