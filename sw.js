// Valdmora: guarda el juego para abrirlo sin conexión. Siempre intenta la versión nueva primero.
const CACHE = 'coronas-v2';
const CORE = ['./', 'index.html', 'i18n.js', 'campana/mundo.js', 'campana/campana.js', 'campana/precios.js', 'campana/sigilo.js', 'campana/trolls.js', 'campana/hadas.js', 'campana/piezas.js', 'campana/varn.js', 'campana/thalyr.js', 'campana/eldwen.js', 'campana/khardun.js', 'campana/durnhal.js', 'campana/myrr.js', 'campana/saltmar.js', 'campana/umbral.js', 'campana/gnomo.js', 'campana/centauro.js', 'campana/triton.js', 'campana/gigante.js', 'campana/larga.js', 'campana/marcha.js', 'campana/sucesos.js', 'campana/cerrojo.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'favicon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  // Supabase (cuentas, partidas, ranking) siempre por red
  if (u.hostname.endsWith('supabase.co')) return;
  // el mapa 3D en prueba pesa ~30 MB: no se guarda para jugar sin conexión
  if (u.pathname.startsWith('/ver3d/')) return;
  // tramos de las hojas de tropas animadas: la caché no guarda respuestas parciales; sin conexión, la tropa se ve quieta
  if (r.headers.has('range')) return;
  const same = u.origin === location.origin, lib = u.hostname === 'cdn.jsdelivr.net', fonts = /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (!same && !lib && !fonts) return;
  // la página se pregunta siempre al servidor: si no cambió responde 304 y casi no pesa. Sin esto el navegador podía abrir la versión anterior desde su caché
  const nav = r.mode === 'navigate';
  const saved = () => caches.match(r, { ignoreSearch: same && nav }).then(m => m || (nav ? caches.match('index.html') : undefined));
  const net = (nav ? fetch(r, { cache: 'no-cache' }) : fetch(r)).then(res => { if (res && (res.ok || res.type === 'opaque')) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); } return res; });
  if (!nav) { e.respondWith(net.catch(saved)); return; }
  // si el servidor no empieza a responder en 6 s, se abre la copia guardada de esa página, si hay; la nueva queda lista para la próxima vez
  const slow = new Promise(ok => setTimeout(ok, 6000)).then(() => caches.match(r, { ignoreSearch: same })).then(m => m || net);
  e.respondWith(Promise.race([net, slow]).catch(saved));
  e.waitUntil(net.catch(() => { }));
});
