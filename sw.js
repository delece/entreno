// Service worker: funciona sin conexión y avisa los días de entreno.
const V = 'entreno-v6';
const IMGS = 'abd apert bici bulg colum extp crunch1 crunch2 crunch3 curl curl2 deadbug eli flex fondos goblet hollow paseo plancha plflex plremo pm press puente remo remou rot90 rotgoma sent step sumo wrot wsent zanc'.split(' ').map(n => 'img/' + n + '.webp');
const SHELL = ['./', 'index.html', 'app.js', 'data.js', 'poses.js', 'anim.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', ...IMGS];

self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL.map(u => new Request(u, {cache: 'reload'})))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k !== 'entreno-state' && k !== 'entreno-fonts').map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (u.hostname.includes('fonts.g')) { // fuentes: se guardan la primera vez
    e.respondWith(caches.open('entreno-fonts').then(c => c.match(e.request).then(r => r || fetch(e.request).then(n => { c.put(e.request, n.clone()); return n; }))));
    return;
  }
  if (u.origin !== location.origin) return;
  // Primero la red (para recibir mejoras), si no hay conexión, la copia guardada
  // cache 'no-cache': pregunta siempre al servidor y evita la copia del navegador (GitHub Pages la guarda 10 min)
  e.respondWith(fetch(e.request, {cache: 'no-cache'}).then(n => { if (n.ok) { const cl = n.clone(); caches.open(V).then(c => c.put(e.request, cl)); } return n; })
    .catch(() => caches.match(e.request, {ignoreSearch: true}).then(r => r || caches.match('index.html'))));
});

const pad = n => String(n).padStart(2, '0');
const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
async function check() {
  const c = await caches.open('entreno-state'), r = await c.match('state'); if (!r) return;
  const s = await r.json(); if (!s.notif) return;
  const now = new Date(), wd = now.getDay(), today = ymd(now);
  if (wd === 0 || wd === 6 || now.getHours() < 8 || now.getHours() >= 22) return;
  if ((s.dates || []).includes(today) || s.notified === today) return;
  const k = ['dom','lun','mar','mie','jue','vie','sab'][wd], left = Math.max(0, s.goal - s.week);
  await self.registration.showNotification('Hoy toca: ' + ((s.titles || {})[k] || 'entreno'), {
    body: left ? `Te ${left == 1 ? 'falta 1 sesión' : 'faltan ' + left + ' sesiones'} para cumplir la semana. ¿Con tiempo, exprés o calistenia?` : 'Objetivo de la semana cumplido. ¿Una más? 💪',
    icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', tag: 'recordatorio'
  });
  s.notified = today; await c.put('state', new Response(JSON.stringify(s)));
}
self.addEventListener('periodicsync', e => { if (e.tag === 'recordatorio') e.waitUntil(check()); });
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type: 'window', includeUncontrolled: true}).then(cs => cs.length ? cs[0].focus() : self.clients.openWindow('./')));
});
