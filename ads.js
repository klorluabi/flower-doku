// Flower Doku - adverts for the store versions. On the website and inside Claude nothing here runs.
// The store app provides window.FlowerAds = { interstitial(): Promise, rewarded(): Promise<boolean> }
// (rewarded resolves true only when the whole advert was watched). See README, "Reklamlar".
const ADS = {
  from: 10,      // no adverts up to and including this level
  every: 2,      // one advert after every 2nd finished puzzle; 1 = after every puzzle
  gap: 75,       // and never less than this many seconds after the previous advert
  perDay: 5      // helpers a player can earn by watching adverts in one day
};
const Ads = (() => {
  let last = 0; const on = () => !!window.FlowerAds || !!S.adTest;
  const today = () => { if (S.ads.d !== dayStr()) S.ads = { ...S.ads, d: dayStr(), n: 0 }; return S.ads; }, left = () => Math.max(0, ADS.perDay - today().n);
  // stand-in advert for the test menu
  const sample = reward => new Promise(done => { const e = document.createElement('div'); let s = reward ? 5 : 3; e.id = 'adbox'; e.innerHTML = `<div>${flowerIcon('sunflower', '#ffd64a', '#8a4a2a')}<h3>${t('adSample')}</h3><p></p><button class="big off"></button></div>`; $('app').append(e); const b = e.querySelector('button'), p = e.querySelector('p'), draw = () => { p.textContent = s > 0 ? s + ' s' : ''; b.textContent = t('close'); b.classList.toggle('off', s > 0); }; draw(); const iv = setInterval(() => { s--; draw(); if (s <= 0) clearInterval(iv); }, 1000); b.onclick = () => { if (s > 0) return; clearInterval(iv); e.remove(); done(true); }; });
  const play = async kind => { Snd.hush(true); try { return window.FlowerAds ? await window.FlowerAds[kind]() : await sample(kind === 'rewarded'); } catch (e) { return false; } finally { Snd.hush(false); last = Date.now(); } };
  return {
    on, left,
    // called after a finished puzzle, before the next screen; done = the level just finished
    async between(done) { if (!on() || done <= ADS.from) return; S.ads.r = (S.ads.r || 0) + 1; save(); if (S.ads.r < ADS.every || Date.now() - last < ADS.gap * 1000 * (S.adTest ? 0 : 1)) return; S.ads.r = 0; save(); await play('interstitial'); },
    offer(k) { // dialog: watch an advert for one more helper
      if (!on()) return toast(t(gardenOpen() ? 'none' : 'noneL')); if (!left()) return toast(t('adMax'));
      dialog(t(k), `<div class="art">${POWER[k]()}</div><p>${t('adAsk')}</p><p class="mid">${t('adLeft', left())}</p><button class="big" data-w>${ic('play')}${t('adWatch')}</button>`, 'c', undefined, { x: () => { }, w: async () => { if (await play('rewarded')) { today().n++; S.pow[k]++; save(); powers(); Snd.fx('gift'); buzz(20); toast(t(k) + ' +1'); } else toast(t('adFail')); } });
    }
  };
})();
