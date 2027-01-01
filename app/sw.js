// Deixa o aplicativo abrir sem internet. A versão é preenchida por tools/montar.mjs.
const V = 'matchbox-__VERSAO__', IMG = 'matchbox-imagens', MAX = 1200;
const ARQ = ['./', 'app.html', 'entrada.js', 'config.js', 'comum.js', 'ponte.js', 'ponte.css', 'festas.js', 'festas.css', 'manifest.webmanifest', 'icones/192.png', 'icones/512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(ARQ.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('matchbox-') && k !== V && k !== IMG).map(k => caches.delete(k)))).then(() => self.clients.claim())));
async function imagem(req) {
  const c = await caches.open(IMG), g = await c.match(req.url);
  if (g) return g;
  try {
    // com CORS dá para saber se veio mesmo uma imagem ou fonte antes de guardar
    const r = await fetch(req.url, { mode: 'cors', credentials: 'omit', referrerPolicy: 'no-referrer' });
    if (r.ok) {
      await c.put(req.url, r.clone());
      const ks = await c.keys(); await Promise.all(ks.slice(0, Math.max(0, ks.length - MAX)).map(k => c.delete(k)));
      return r;
    }
  } catch { /* tenta do jeito normal */ }
  return fetch(req);
}
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (['lh3.googleusercontent.com', 'fonts.googleapis.com', 'fonts.gstatic.com'].includes(u.host)) return e.respondWith(imagem(e.request));
  if (u.origin === location.origin) e.respondWith(caches.open(V).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
