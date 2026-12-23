// Service worker: funciona sin conexión y avisa los días de entreno.
// Actualización manual: la app sirve siempre la versión aprobada (clave 'approved' en la caché 'entreno-state').
// Una versión nueva se descarga en su propia caché, pero solo se usa cuando la usuaria toca «Buscar actualización» en Ajustes.
const V = 'entreno-v7';
const IMGS = 'abd apert bici bulg colum extp crunch1 crunch2 crunch3 curl curl2 deadbug eli flex fondos goblet hollow paseo plancha plflex plremo pm press puente remo remou rot90 rotgoma sent step sumo wrot wsent zanc'.split(' ').map(n => 'img/' + n + '.webp');
const SHELL = ['./', 'index.html', 'app.js', 'data.js', 'poses.js', 'anim.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', ...IMGS];

self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL.map(u => new Request(u, {cache: 'reload'})))).then(() => self.skipWaiting())); });
const approved = async () => { const r = await (await caches.open('entreno-state')).match('approved'); return r ? r.text() : V; };
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const st = await caches.open('entreno-state');
    if (!(await st.match('approved'))) await st.put('approved', new Response(V)); // primera instalación
    const ap = await approved();
    for (const k of await caches.keys()) if (![V, ap, 'entreno-state', 'entreno-fonts'].includes(k)) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (u.hostname.includes('fonts.g')) { // fuentes: se guardan la primera vez
    e.respondWith(caches.open('entreno-fonts').then(c => c.match(e.request).then(r => r || fetch(e.request).then(n => { c.put(e.request, n.clone()); return n; }))));
    return;
  }
  if (u.origin !== location.origin) return;
  // Siempre la copia de la versión aprobada; la red solo para lo que no esté guardado
  e.respondWith((async () => {
    const c = await caches.open(await approved()), req = e.request.mode === 'navigate' ? 'index.html' : e.request;
    const hit = await c.match(req, {ignoreSearch: true}); if (hit) return hit;
    try { const n = await fetch(e.request, {cache: 'no-cache'}); if (n.ok) c.put(e.request, n.clone()); return n; }
    catch (err) { return (await caches.match(req, {ignoreSearch: true})) || caches.match('index.html'); }
  })());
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
