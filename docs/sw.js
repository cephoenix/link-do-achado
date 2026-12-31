// Busca sempre a versão nova; usa a cópia guardada só quando estiver sem internet.
var CACHE = "link-do-achado";
self.addEventListener("install", function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return c.addAll(["./", "estilo.css", "config.js", "conversor.js", "app.js", "instalar.js", "manifest.webmanifest", "icons/icon-192.png"]);
  }));
});
self.addEventListener("activate", function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(function (r) {
    if (r.ok && !new URL(e.request.url).search) { var copia = r.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, copia); }); }
    return r;
  }).catch(function () { return caches.match(e.request, { ignoreSearch: true }); }));
});
