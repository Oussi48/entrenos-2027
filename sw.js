// Guarda la app en el iPhone para que abra sin conexión.
// Sirve lo guardado al momento y descarga la versión nueva en segundo plano.
const VERSION = 'entrenos-v6';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png',
  './barlow-condensed-latin-700-normal.woff2', './inter-latin-400-normal.woff2', './inter-latin-600-normal.woff2'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  e.respondWith(caches.open(VERSION).then(async cache => {
    const hit = await cache.match(req, { ignoreSearch: true });
    const same = new URL(req.url).origin === self.location.origin;
    // En los archivos propios pregunta siempre al servidor si hay versión nueva
    const net = fetch(same ? req.url : req, same ? { cache: 'no-cache', credentials: 'same-origin' } : undefined)
      .then(res => { if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone()); return res; })
      .catch(() => hit);
    if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
    return net;
  }));
});
