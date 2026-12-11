const CACHE_NAME = 'tykamy-math-v61';
const ASSETS = [
  './',
  './index.html',
  './assets/icons-3d/logo-tykamy-hero.png',
  './assets/icons-3d/tier-1.png',
  './assets/icons-3d/tier-2.png',
  './assets/icons-3d/tier-3.png',
  './assets/icons-3d/tier-4.png',
  './assets/icons-3d/hud-iq.png',
  './assets/icons-3d/hud-speed.png',
  './assets/icons-3d/hud-score.png',
  './assets/icons-3d/hud-reminder.png',
  './assets/icons-3d/hud-back.png',
  './takamy_icons/backgrounds/bg-ocean-mobile.png',
  './takamy_icons/backgrounds/bg-ocean-desktop.png',
  './assets/takamy-sprite.svg',
  './assets/icons-3d/logo-takamy.png',
  './assets/icons-3d/mascot-jellyfish.png',
  './assets/icons-3d/topic-q1.png',
  './assets/icons-3d/topic-q2.png',
  './assets/icons-3d/topic-q3.png',
  './assets/icons-3d/topic-q4.png',
  './assets/icons-3d/island-complete.png',
  './assets/icons-3d/island-current.png',
  './assets/icons-3d/island-locked.png',
  './assets/icons-3d/island-treasure.png',
  './assets/icons/jellyfish.svg',
  './css/style.css',
  './js/icons.js',
  './js/app.js',
  './js/audio.js',
  './js/i18n.js',
  './js/module-pattern.js',
  './js/module-sort.js',
  './js/module-geometry.js',
  './js/module-realworld.js',
  './js/questions-pattern.js',
  './js/questions-sort.js',
  './js/questions-geometry.js',
  './js/questions-realworld.js',
  './manifest.json'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  if (e.request.url.includes('/api/')) {
    return;
  }
  e.respondWith(
    fetch(e.request)
      .then(res => {
        const clone = res.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(e.request, clone)).catch(() => {});
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});
