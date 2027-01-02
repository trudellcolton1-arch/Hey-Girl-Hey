/* Hey Girl service worker. Shell cached for offline; HTML network-first; API never cached. */
const VERSION = 'hg-v13';
const SHELL = ['/', '/get-help', '/offline', '/assets/css/styles.css', '/assets/js/main.js', '/assets/js/panic.js', '/assets/js/butterflies.js', '/assets/js/events.js', '/assets/js/sheros.js', '/assets/img/logo-sm.jpg', '/assets/img/logo.jpg', '/assets/img/icon-192.png', '/assets/img/crown-btn.svg?v=2'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/')) return;
  const isHTML = e.request.mode === 'navigate' || (e.request.headers.get('accept') || '').includes('text/html');
  if (isHTML) {
    e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); return r; })
      .catch(() => caches.match(e.request).then(r => r || caches.match('/offline'))));
    return;
  }
  // Let the browser handle video and byte-range requests directly (required by Safari).
  if (e.request.headers.has('range') || e.request.destination === 'video' || /\.(mp4|webm|mov)$/i.test(url.pathname)) return;
  e.respondWith(caches.match(e.request).catch(() => undefined).then(hit => hit || fetch(e.request).then(r => {
    // Only keep complete, successful responses so a temporary error is never cached.
    if (r.status === 200 && r.type === 'basic') {
      const copy = r.clone();
      const saved = caches.open(VERSION).then(c => c.put(e.request, copy)).catch(() => {});
      e.waitUntil(saved);
    }
    return r;
  })));
});
