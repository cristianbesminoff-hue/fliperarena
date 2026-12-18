/* Service worker do Flipper Arena: abre o app mesmo sem rede e mantém o resto sempre fresco. */
const VERSAO = 'fa-v1';
const BASE = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(BASE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return; /* Firebase, pagamentos etc. passam direto */
  if (u.pathname.endsWith('/painel.html')) return;                 /* painel nunca é cacheado */
  if (r.mode === 'navigate') {                                     /* páginas: rede primeiro, cache se offline */
    e.respondWith(fetch(r).then(res => { const c = res.clone(); caches.open(VERSAO).then(x => x.put(r, c)); return res; })
      .catch(() => caches.match(r).then(m => m || caches.match('./index.html'))));
    return;
  }
  e.respondWith(caches.match(r).then(m => { const f = fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(VERSAO).then(x => x.put(r, c)); } return res; }).catch(() => m); return m || f; }));
});
