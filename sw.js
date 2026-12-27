// Cambia este nombre cuando cambie la lista de archivos
const CACHE_NAME = 'engreminder-v4';

// Rutas relativas (./) para que funcione en GitHub Pages (subcarpeta) y en local
const STATIC_ASSETS = [
  './',
  './index.html',
  './css/styles.css',
  './js/config.js',
  './js/vendor/supabase.js',
  './js/data/words.js',
  './js/utils/learning.js',
  './js/utils/storage.js',
  './js/utils/sync.js',
  './js/utils/pomodoro.js',
  './js/utils/notifications.js',
  './js/components/welcome.js',
  './js/components/account.js',
  './js/components/selector.js',
  './js/components/practice.js',
  './js/components/break.js',
  './js/components/summary.js',
  './js/components/settings.js',
  './js/components/install.js',
  './js/app.js',
  './icons/icon.svg',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './manifest.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(STATIC_ASSETS.map((url) => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((names) => Promise.all(names.filter((name) => name !== CACHE_NAME).map((name) => caches.delete(name))))
      .then(() => self.clients.claim())
  );
});

// Primero la red, para que las mejoras lleguen al recargar; sin conexión, la copia guardada.
// Las peticiones a otros sitios (como Supabase) no se tocan.
self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    try {
      const response = await fetch(request);
      if (response.ok) event.waitUntil(cache.put(request, response.clone()));
      return response;
    } catch (err) {
      const cached = await cache.match(request, { ignoreSearch: true });
      if (cached) return cached;
      if (request.mode === 'navigate') return cache.match('./index.html');
      throw err;
    }
  })());
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    if (windows.length) return windows[0].focus();
    return self.clients.openWindow('./');
  })());
});
