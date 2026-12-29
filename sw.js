// Hält die App auf dem Gerät bereit, damit sie auch ohne Internet startet. Daten speichert die App selbst.
const NAME = 'familie-36', DATEIEN = ['./', 'index.html', 'qr.js', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png'];
const PRIVAT = 'familie-privat';
const SCHRIFT = /^https:\/\/fonts\.(googleapis|gstatic)\.com\//;
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(DATEIEN.map(d => new Request(d, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== NAME && n !== PRIVAT).map(n => caches.delete(n)))).then(() => self.clients.claim())));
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
/* Mitteilungen: Der Push-Dienst weckt nur, den Text holt das Gerät mit seinem eigenen Zugang ab.
   Das iPhone bricht zu langes Warten ab und zeigt dann gar nichts. Deshalb kommt nach acht Sekunden ein allgemeiner Hinweis. */
self.addEventListener('push', e => e.waitUntil((async () => {
  let l = [];
  const ab = new AbortController(), uhr = setTimeout(() => ab.abort(), 8000);
  try {
    const c = await caches.open(PRIVAT), v = await (await c.match('zugang')).json();
    const x = await (await fetch(v.api, { method: 'POST', body: JSON.stringify({ code: v.code, frage: 'nachrichtHolen', args: [v.name, v.seit || 0] }), signal: ab.signal })).json();
    l = x.antwort || [];
    if (l.length) { v.seit = l[l.length - 1].i; v.letzte = l[l.length - 1]; await c.put('zugang', new Response(JSON.stringify(v))); } else if (v.letzte && Date.now() - v.letzte.i < 6e5) l = [v.letzte];
  } catch (err) {}
  clearTimeout(uhr);
  if (!l.length) return self.registration.showNotification('Familie', { body: 'Es gibt etwas Neues. Tippen zum Lesen.', icon: 'icon-180.png', tag: 'neu' + Date.now(), data: 'mitteilung' });
  for (const n of l) await self.registration.showNotification(n.v || 'Familie', { body: n.t, icon: 'icon-180.png', tag: String(n.i), data: 'mitteilung' });
})()));
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const z = e.notification.data || 'heute';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => l.length ? (l[0].postMessage({ seite: z }), l[0].focus()) : self.clients.openWindow('./#s=' + z)));
});
