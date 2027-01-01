# TulipDoku

**Oyna:** https://klorluabi.github.io/flower-doku/

Çiçekli bir mantık bulmacası ve büyüyen bir bahçe. Her satıra, sütuna ve renge bir çiçek yerleştirilir; çiçekler birbirine değemez.

- 1000 hazır bölüm (5×5'ten 12×12'ye), bitince en zorları çevrilmiş hâlde yeniden gelir
- Zor Günlük Görev, günlük seri, ipucu ve üç özel güç
- Bahçe: sulama ve hasat, dükkân, albüm, çiçek melezleme, hayvanlar, hikâyeli ziyaretçiler, mini oyunlar, mevsimler ve gece
- 6 dil: Türkçe, İngilizce, İspanyolca, Fransızca, Almanca, Rusça

## Çalıştırma

Derleme adımı yok. Klasörü basit bir sunucuyla aç:

```
python3 -m http.server 8000
```

Sonra tarayıcıda `http://localhost:8000` adresine git. `index.html` çift tıklanarak da açılır, ama o zaman sesli övgüler çalışmaz.

## Dosyalar

| Dosya | İçinde ne var |
|---|---|
| `index.html`, `style.css` | Ekranlar ve görünüm |
| `puzzle.js` | Bulmaca üretici ve mantık çözücü (ipuçları da bunu kullanır) |
| `levels.js`, `daily.js` | Hazır bölümler ve günlük görevler |
| `game.js` | Bulmaca ekranı, ödüller, ayarlar, profil |
| `garden.js` | Bahçenin çizimi, dokunma, ziyaretçiler, gece ışıkları |
| `economy.js` | Su, polen, hasat, istekler, dükkân, albüm |
| `life.js` | Mevsimler, hayvanlar, dostlar, melezleme, mini oyunlar |
| `art.js`, `art2.js` | Bütün çizimler (SVG) |
| `i18n.js`, `story.js` | Çeviriler ve hikâyeler |
| `loader.js` | Çiçekli yüklenme ekranı |
| `island.js` | Ana ekrandaki canlı ada ve süzülen çiçekler |
| `ads.js` | Mağaza sürümündeki reklamların kuralları |
| `core.js` | Kayıt, renk paletleri, sesler |
| `voice/` | Sesli övgüler |
| `manifest.json`, `sw.js`, `icons/` | Telefona uygulama gibi kurulma ve internetsiz çalışma |

## Reklamlar

Web sitesinde ve Claude içinde reklam yoktur. Mağaza sürümünü saran uygulama şu nesneyi sağladığında reklamlar açılır:

```js
window.FlowerAds = {
  interstitial: () => Promise,          // geçiş reklamı kapanınca biter
  rewarded: () => Promise<boolean>      // reklam sonuna kadar izlendiyse true
};
```

Kurallar `ads.js` dosyasının başındaki `ADS` içindedir: 10. seviyeden sonra, 2 bölümde 1 (`every: 1` yapılırsa her bölümden sonra), iki reklam arası en az 75 saniye, ödüllü reklamla günde en çok 5 özellik.

## Notlar

- İlerleme tarayıcıda saklanır. Claude hesabına yedekleme yalnızca oyun Claude içinde açıldığında çalışır.
- Hesap bağlama, geri bildirim, şartlar ve sosyal medya tuşları şimdilik bir şey yapmaz.
- Ayarlar'daki sürüm yazısına 5 kez dokununca test menüsü açılır. Oyunu yayınlamadan önce kaldırılmalı (`game.js`, `tester`).
- Sesli övgüler Kokoro-82M ses modeliyle üretildi (Apache 2.0).

## Music

The five tunes in `music/` were written for this game. They are played with the CC0 recordings of [VSCO 2 Community Edition](https://github.com/sgossner/VSCO-2-CE) by Versilian Studios (upright piano by Simon Dalzell, Ivy Audio).
