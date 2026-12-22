/* MY FITNESS — service worker: a app abre mesmo sem internet (os vídeos precisam de ligação). */
const CACHE = 'myfitness-v3'; // altera este número sempre que publicares uma nova versão
const ASSETS = [
  './', './index.html', './css/styles.css', './css/splash.css', './manifest.webmanifest', './icons/icon.svg',
  './js/data.js', './js/utils.js', './js/db.js', './js/store.js', './js/app.js', './js/splash.js',
  './js/views/dashboard.js', './js/views/plan.js', './js/views/library.js', './js/views/workout.js',
  './js/views/progress.js', './js/views/nutrition.js', './js/views/profile.js'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

/* Rede primeiro (para receber atualizações), cache como recurso offline. Apenas ficheiros da própria app. */
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' }).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
  );
});
