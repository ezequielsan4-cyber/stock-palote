// Service worker mínimo: lo pide Chrome para ofrecer "Instalar app". Guarda la portada y los íconos.
var CACHE = 'stock-palote-v4';
var ARCHIVOS = ['./', 'index.html', '/palote-centro/volver.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ARCHIVOS.map(function (a) { return new Request(a, { cache: 'reload' }); })); }));
  self.skipWaiting();
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf('stock-palote') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }));
  self.clients.claim();
});

// Abre al instante con lo guardado y se actualiza por detrás; si no hay nada guardado, va a la red
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  var red = fetch(e.request.url, { cache: 'no-cache' }).then(function (r) {
    if (!r.ok) return r;
    var copia = r.clone();
    return caches.open(CACHE).then(function (c) { return c.put(e.request, copia); }).then(function () { return r; });
  });
  e.waitUntil(red.catch(function () {}));
  e.respondWith(caches.match(e.request).then(function (g) { return g || red; }));
});
