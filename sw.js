/* Service worker do Flipper Arena.
   - Páginas: sempre tenta a rede primeiro (atualizações chegam na hora); sem internet, usa a cópia guardada.
   - Ícones e manifesto: cópia guardada primeiro.
   - Firebase, fontes e o painel mestre NUNCA passam pelo cache. */
const V = 'fa-v1';
const BASE = ['./', 'index.html', 'jogos/nave.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => Promise.all(BASE.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;          // Firebase, fontes etc.: direto na rede
  if (url.pathname.endsWith('/painel.html') || url.pathname.endsWith('/admin.html')) return; // painel mestre: nunca em cache
  if (req.mode === 'navigate' || url.pathname.endsWith('.html')) {
    e.respondWith(fetch(req).then(r => { const cp = r.clone(); caches.open(V).then(c => c.put(req, cp)); return r; })
      .catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
    return;
  }
  e.respondWith(caches.match(req).then(r => r || fetch(req).then(n => { const cp = n.clone(); caches.open(V).then(c => c.put(req, cp)); return n; })));
});
