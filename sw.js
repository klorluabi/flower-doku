// Flower Doku - keeps a copy of the game on the phone so it opens without internet.
// Online, the newest files always win; the copy is only the fallback.
const CACHE = 'flowerdoku-21';
const FILES = [
  './',
  'index.html',
  'style.css',
  'manifest.json',
  'account.js',
  'back.js',
  'firebase.js',
  'art.js',
  'art2.js',
  'core.js',
  'daily.js',
  'economy.js',
  'game.js',
  'garden.js',
  'i18n.js',
  'levels.js',
  'ads.js',
  'island.js',
  'life.js',
  'loader.js',
  'puzzle.js',
  'story.js',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/apple-180.png',
  'voice/almost.mp3',
  'voice/amazing.mp3',
  'voice/awesome.mp3',
  'voice/beautiful.mp3',
  'voice/brilliant.mp3',
  'voice/careful.mp3',
  'voice/congrats.mp3',
  'voice/fantastic.mp3',
  'voice/flawless.mp3',
  'voice/good.mp3',
  'voice/great.mp3',
  'voice/incredible.mp3',
  'voice/lastone.mp3',
  'voice/letsgo.mp3',
  'voice/lovely.mp3',
  'voice/nice.mp3',
  'voice/oops.mp3',
  'voice/perfect.mp3',
  'voice/sweet.mp3',
  'voice/tryagain.mp3',
  'voice/unstoppable.mp3',
  'voice/welldone.mp3',
  'voice/wonderful.mp3',
  'voice/yay.mp3',
  'voice/youdidit.mp3'
];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('flowerdoku-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return; const own = new URL(r.url).origin === location.origin; if (own && r.url.includes('version.json')) return; // always asked from the site
  const keep = res => { if (res && (res.ok || res.type === 'opaque')) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)); } return res; };
  if (own) e.respondWith(fetch(r.mode === 'navigate' ? new Request(r.url, { cache: 'no-cache', credentials: 'same-origin' }) : new Request(r, { cache: 'no-cache' })).then(keep).catch(() => caches.match(r).then(m => m || caches.match(r, { ignoreSearch: true })).then(m => m || (r.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
  else if (/^(fonts\.(googleapis|gstatic)\.com|cdnjs\.cloudflare\.com)$/.test(new URL(r.url).hostname)) e.respondWith(caches.match(r).then(m => m || fetch(r).then(keep))); // fonts never change; sign-in and saves always go straight to the network
});
