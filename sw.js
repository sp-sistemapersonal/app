/* SP · puerta (diseño 191): guarda solo la cáscara de la puerta, para abrirla rápido. Nunca datos del cliente:
   lo que va a SP WEB, a Google o a otro sitio pasa directo y no se guarda. */
const CACHE = "sp-puerta-c0e796e2f7";
const CASCARA = ["/", "/manifest.webmanifest", "/iconos/icono-192.png", "/iconos/icono-512.png", "/iconos/favicon-48.png"];

self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CASCARA)).then(() => self.skipWaiting())); });

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(L => Promise.all(L.filter(k => /^sp-puerta-/.test(k) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  // Puntos 229 y 232: las puertas de SP CORE (/core/) y de SP APP PRUEBA (/prueba/) tienen su propio service worker, y
  // /prueba-entrada/ es otra página: esta no las toca
  if (/^\/(core|prueba|prueba-entrada)(\/|$)/.test(u.pathname)) return;
  // Una página abierta con ?gm= no se guarda: la cáscara siempre es «/»
  const clave = e.request.mode === "navigate" ? "/" : u.pathname;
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
    icon: "/iconos/icono-192.png", badge: "/iconos/favicon-48.png", data: { ir: "shap" }
  }));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  // Abre SP en SHAP: la puerta lleva a la App (con el Gmail de este celular) y, después del PIN, entra directo a SHAP
  e.waitUntil(self.clients.openWindow("/?ir=shap"));
});
