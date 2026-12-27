// Hält die App auf dem Gerät bereit, damit sie auch ohne Internet startet. Daten speichert die App selbst.
const NAME = 'familie-14', DATEIEN = ['./', 'index.html', 'qr.js', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png'];
const SCHRIFT = /^https:\/\/fonts\.(googleapis|gstatic)\.com\//;
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(DATEIEN.map(d => new Request(d, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== NAME).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = e.request.url, eigen = u.startsWith(self.registration.scope);
  if (e.request.method !== 'GET' || !(eigen || SCHRIFT.test(u))) return;
  e.respondWith(caches.open(NAME).then(async c => {
    const da = await c.match(e.request, { ignoreSearch: eigen });
    const netz = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    if (da) { e.waitUntil(netz.catch(() => {})); return da; }
    return netz;
  }));
});
