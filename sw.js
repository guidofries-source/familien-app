// Hält die App auf dem Gerät bereit, damit sie auch ohne Internet startet. Daten speichert die App selbst.
const NAME = 'familie-39', DATEIEN = ['./', 'index.html', 'qr.js', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png'];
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
   Das iPhone bricht zu langes Warten ab und zeigt dann gar nichts. Deshalb kommt nach acht Sekunden ein allgemeiner Hinweis.
   Kommen mehrere Mitteilungen auf einmal, zeigt jeder Weckruf genau eine davon, immer die älteste noch nicht gezeigte. Sonst stünde dieselbe mehrmals da. */
let reihe = Promise.resolve();
const nacheinander = f => { const p = self.navigator && self.navigator.locks ? self.navigator.locks.request('mitteilung', f) : reihe.then(f, f); reihe = Promise.resolve(p).catch(() => {}); return p; };
/* Ersetzt eine Mitteilung, die schon da steht. Das iPhone tut das bei gleicher Kennung nicht von selbst. */
const zeige = async (titel, text, tag) => {
  try { (await self.registration.getNotifications()).forEach(n => { if (n.tag === tag || n.tag === 'neu') n.close(); }); } catch (err) {}
  await self.registration.showNotification(titel, { body: text, icon: 'icon-180.png', tag, data: 'mitteilung' });
};
/* Zeigt die älteste Nachricht aus l, die dieses Gerät noch nicht gezeigt hat */
const naechste = l => nacheinander(async () => {
  const c = await caches.open(PRIVAT), da = await c.match('zugang'); if (!da) return false;
  const v = await da.json(), n = l.find(x => x.i > (v.seit || 0)); if (!n) return false;
  await c.put('zugang', new Response(JSON.stringify({ ...v, seit: n.i, letzte: n }))); await zeige(n.v || 'Familie', n.t, String(n.i)); return true;
});
self.addEventListener('push', e => e.waitUntil((async () => {
  let l = [], v = null;
  const ab = new AbortController(), uhr = setTimeout(() => ab.abort(), 8000);
  try {
    const c = await caches.open(PRIVAT); v = await (await c.match('zugang')).json();
    const x = await (await fetch(v.api, { method: 'POST', body: JSON.stringify({ code: v.code, frage: 'nachrichtHolen', args: [v.name, v.seit || 0] }), signal: ab.signal })).json();
    l = x.antwort || [];
  } catch (err) {}
  clearTimeout(uhr);
  if (await naechste(l)) {
    /* Hat das iPhone Weckrufe zusammengefasst, kommen die übrigen gleich hinterher */
    if (l.length > 1) { await new Promise(k => setTimeout(k, 4000)); while (await naechste(l)); }
    return;
  }
  /* Jeder Weckruf muss etwas zeigen, sonst schaltet das iPhone die Mitteilungen ab. Ohne Neues wird die letzte ersetzt statt verdoppelt. */
  await nacheinander(async () => {
    try { v = await (await (await caches.open(PRIVAT)).match('zugang')).json(); } catch (err) {}
    const n = v && v.letzte; if (n && Date.now() - n.i < 6e5) return zeige(n.v || 'Familie', n.t, String(n.i));
    return zeige('Familie', 'Es gibt etwas Neues. Tippen zum Lesen.', 'neu');
  });
})()));
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const z = e.notification.data || 'heute';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => l.length ? (l[0].postMessage({ seite: z }), l[0].focus()) : self.clients.openWindow('./#s=' + z)));
});
