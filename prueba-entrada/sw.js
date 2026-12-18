/* Punto 231 · prueba de entrada: un trabajador mínimo para que la página se pueda instalar. No guarda nada. */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", () => {});
