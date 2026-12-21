/* SP PRUEBA · puerta (punto 229, diseño 366): guarda solo la cáscara de la puerta de SP PRUEBA (alcance /prueba/), para
   abrirla rápido. Nunca datos: lo que va a Google pasa directo y no se guarda. */
const CACHE = "sp-prueba-4a5753c7b3";
const CASCARA = ["/prueba/", "/prueba/manifest.webmanifest", "/prueba/iconos/icono-192.png", "/prueba/iconos/icono-512.png", "/prueba/iconos/favicon-48.png"];

self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CASCARA)).then(() => self.skipWaiting())); });

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(L => Promise.all(L.filter(k => /^sp-prueba-/.test(k) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || u.pathname.indexOf("/prueba/") !== 0) return;
  if (e.request.mode === "navigate" && u.pathname !== "/prueba/" && u.pathname !== "/prueba/index.html") return;   // /prueba/links no se guarda
  const clave = e.request.mode === "navigate" ? "/prueba/" : u.pathname;
  if (!CASCARA.includes(clave)) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copia = r.clone(); caches.open(CACHE).then(c => c.put(clave, copia)); }
    return r;
  }).catch(() => caches.match(clave)));
});

/* Punto 227 (diseño 365): los avisos de SHAP. SP LICENCIAS manda el aviso cifrado (Web Push); aquí solo se muestra.
   Nunca trae el nombre del hábito: solo «Tienes un hábito pendiente» (o «En N minutos tienes un hábito»). */
const AVISO_DEF = { t: "Tienes un hábito pendiente", b: "Toca para verlo en SHAP", tag: "sp-shap-aviso" };
self.addEventListener("push", e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = {}; }
  const titulo = typeof d.t === "string" && d.t.length <= 80 ? d.t : AVISO_DEF.t;
  const cuerpo = typeof d.b === "string" && d.b.length <= 120 ? d.b : AVISO_DEF.b;
  e.waitUntil(self.registration.showNotification(titulo, {
    body: cuerpo, tag: AVISO_DEF.tag, renotify: true, lang: "es",
    icon: "/prueba/iconos/icono-192.png", badge: "/prueba/iconos/favicon-48.png", data: { ir: "shap" }
  }));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  // Abre SP PRUEBA en SHAP: la puerta lleva a la App (con el Gmail de este celular) y, después del PIN, entra directo a SHAP
  e.waitUntil(self.clients.openWindow("/prueba/?ir=shap"));
});
