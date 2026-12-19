/* SP CORE · puerta (punto 229, diseño 366): guarda solo la cáscara de la puerta de SP CORE (alcance /core/), para
   abrirla rápido. Nunca datos: lo que va a Google pasa directo y no se guarda. */
const CACHE = "sp-core-d17efc340a";
const CASCARA = ["/core/", "/core/manifest.webmanifest", "/core/iconos/icono-192.png", "/core/iconos/icono-512.png", "/core/iconos/favicon-48.png"];

self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CASCARA)).then(() => self.skipWaiting())); });

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(L => Promise.all(L.filter(k => /^sp-core-/.test(k) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || u.pathname.indexOf("/core/") !== 0) return;
  if (e.request.mode === "navigate" && u.pathname !== "/core/" && u.pathname !== "/core/index.html") return;   // /core/links no se guarda
  const clave = e.request.mode === "navigate" ? "/core/" : u.pathname;
  if (!CASCARA.includes(clave)) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copia = r.clone(); caches.open(CACHE).then(c => c.put(clave, copia)); }
    return r;
  }).catch(() => caches.match(clave)));
});
