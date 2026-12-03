const CACHE = 'lead-money-v6';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'key.enc.json', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (url.origin !== location.origin || e.request.method !== 'GET') return;
  // Data and the page itself: try the network first so numbers stay fresh, fall back to the cached copy offline.
  if (url.pathname.endsWith('data.enc.json') || e.request.mode === 'navigate') {
    e.respondWith(
      fetch(e.request).then((r) => {
        const copy = r.clone();
        caches.open(CACHE).then((c) => c.put(url.pathname.endsWith('data.enc.json') ? 'data.enc.json' : 'index.html', copy));
        return r;
      }).catch(() => caches.match(url.pathname.endsWith('data.enc.json') ? 'data.enc.json' : 'index.html'))
    );
    return;
  }
  e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request)));
});
