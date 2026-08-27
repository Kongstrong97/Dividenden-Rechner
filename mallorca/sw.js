/* Service Worker – macht die App installierbar und offline nutzbar.
   Strategie: App-Dateien werden gecacht (cache-first), damit die App
   auch ohne Internet startet. Die lokalen Daten liegen ohnehin im
   localStorage, die Cloud-Sync greift, sobald wieder online. */
const CACHE = 'mallorca-v1';
const ASSETS = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './data.js',
  './config.js',
  './manifest.webmanifest',
  './icons/icon.svg',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(k => k !== CACHE).map(k => caches.delete(k))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Fremd-Hosts (z.B. Supabase, CDN, Google Maps) nicht cachen – direkt durchreichen.
  if (url.origin !== self.location.origin) return;

  e.respondWith(
    caches.match(req).then(hit => hit || fetch(req).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
      return res;
    }).catch(() => caches.match('./index.html')))
  );
});
