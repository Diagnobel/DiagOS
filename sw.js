/* DiagOS – service worker. Rede primeiro (sempre a versão mais nova quando online); sem internet, usa a cópia guardada.
   A API do Apps Script (outro domínio) nunca passa por aqui: os dados continuam vindo do servidor/cache do app.
   Ao publicar uma versão nova do site não é preciso mexer neste arquivo; troque V só para forçar limpeza do cache. */
const V = 'diagos-v1-icone3';
const BASE = ['./', 'index.html', 'cliente.html', 'avisos.html', 'logo.jpg', 'manifest.webmanifest', 'icon-32.png', 'favicon.ico', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'icon-maskable.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(BASE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  if (u.origin !== location.origin && !/(^|\.)(fonts\.googleapis\.com|fonts\.gstatic\.com)$/.test(u.hostname)) return;
  e.respondWith(fetch(r).then(res => {
    if (res.ok || res.type === 'opaque') { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); }
    return res;
  }).catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || (r.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
