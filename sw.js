const cacheName = 'vantage-0.4.0';
const assets = ['./','index.html','style.css','app.js','orbit.svg','icon.png','v192.png','v512.png','manifest.webmanifest'];
self.addEventListener('install', event => event.waitUntil(
  caches.open(cacheName).then(cache => cache.addAll(assets))
));
self.addEventListener('fetch', event => {
  if (assets.some(path => new URL(path,self.registration.scope).href === event.request.url)) {
    event.respondWith(fetch(event.request).catch(()=>caches.open(cacheName).then(cache=>cache.match(event.request))));
  }
});