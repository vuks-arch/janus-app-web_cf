/* OneSlip service worker: keeps the app working with no internet. Built by tools/build.py. */
const CACHE = 'oneslip-c619b837fbd2';
const SHELL = ["index.html", "manifest.webmanifest", "fonts/bricolage.woff2", "fonts/plex.woff2", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png", "icons/apple-touch-icon.png", "icons/favicon-48.png", "icons/icon.svg"];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, {cache: 'reload'})))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.indexOf('oneslip-') === 0 && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if(req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  const p = new URL(req.url).pathname;
  /* only the app page itself is answered with the app. Other files, such as LICENSES.txt, are served as they are. */
  if(req.mode === 'navigate' && (p.slice(-1) === '/' || p.slice(-11) === '/index.html')){
    e.respondWith(caches.match('index.html').then(hit => hit || fetch(req)).catch(() => caches.match('index.html')));
    return;
  }
  e.respondWith(caches.match(req, {ignoreSearch:true}).then(hit => hit || fetch(req)));
});
