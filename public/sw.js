const CACHE_NAME = "mathi-app-v1";
const APP_SHELL = [
  "/",
  "/login",
  "/niveles",
  "/ejercicio/sumas",
  "/manifest.webmanifest",
  "/images/bg-vertical.png",
  "/images/candado.png",
  "/images/desafio_back_vacio.png",
  "/images/estrella.png",
  "/images/flecha_derecha.png",
  "/images/flecha_izquierda.png",
  "/images/levels/level_01.png",
  "/images/levels/level_02.png",
  "/images/levels/level_03.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") {
    return;
  }
  // Always fetch from network, never use cache
  event.respondWith(
    fetch(event.request).catch(() => caches.match("/"))
  );
});