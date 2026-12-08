const CACHE_NAME = 'teeniping-pwa-v10';

const PRECACHE_ASSETS = [
  './',
  './index.html',
  './style.css',
  './manifest.webmanifest',
  './js/data.js',
  './js/sound.js',
  './js/game.js',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/apple-touch-icon.png',
  './assets/images/hachu_1.png',
  './assets/images/hachu_2.png',
  './assets/images/hachu_3.png',
  './assets/images/bangle_1.png',
  './assets/images/bangle_2.png',
  './assets/images/bangle_3.png',
  './assets/images/believe_1.png',
  './assets/images/believe_2.png',
  './assets/images/believe_3.png',
  './assets/images/chacha_1.png',
  './assets/images/chacha_2.png',
  './assets/images/chacha_3.png',
  './assets/images/lala_1.png',
  './assets/images/lala_2.png',
  './assets/images/lala_3.png',
  './assets/images/tru_1.png',
  './assets/images/tru_2.png',
  './assets/images/tru_3.png',
  './assets/images/bboni_1.png',
  './assets/images/bboni_2.png',
  './assets/images/bboni_3.png',
  './assets/images/areum_1.png',
  './assets/images/areum_2.png',
  './assets/images/areum_3.png',
  './assets/images/eclipse_1.png',
  './assets/images/eclipse_2.png',
  './assets/images/eclipse_3.png',
  './assets/images/sappun_1.png',
  './assets/images/sappun_2.png',
  './assets/images/sappun_3.png',
  './assets/images/manna_1.png',
  './assets/images/manna_2.png',
  './assets/images/manna_3.png',
  './assets/images/bed_back.png',
  './assets/images/bed_blanket.png',
  './assets/images/sleep_mask.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  // HTML 네비게이션은 네트워크 우선, 오프라인 시 캐시 fallback
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          return res;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  // 정적 에셋은 캐시 우선, 없으면 네트워크 후 캐시 저장
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((res) => {
        if (!res || res.status !== 200 || res.type !== 'basic') return res;
        const copy = res.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        return res;
      });
    })
  );
});
