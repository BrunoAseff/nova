// Service worker do Nova: abre sem internet depois da primeira visita.
// - Navegação: rede primeiro (pega versão nova), cache se estiver offline.
// - /assets/*: arquivos com hash, nunca mudam: cache primeiro, guardados ao serem usados
//   (código, fontes, fotos vistas). Sons pedidos em pedaços (Range) passam direto.
// - Ícones e logos: rede primeiro, cache de reserva.
const CACHE = "nova-v1";
const SHELL = [
  "/",
  "/manifest.webmanifest",
  "/logo/haze.svg",
  "/logo/nocturne.svg",
  "/logo/etude.svg",
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(SHELL)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))),
      )
      .then(() => self.clients.claim()),
  );
});

async function networkFirst(request, fallback) {
  const cache = await caches.open(CACHE);
  try {
    const response = await fetch(request);
    if (response.ok) cache.put(fallback ?? request, response.clone());
    return response;
  } catch {
    return (await cache.match(fallback ?? request)) ?? Response.error();
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok && response.status === 200) cache.put(request, response.clone());
  return response;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  if (request.headers.has("range")) return;

  if (request.mode === "navigate") {
    // Toda rota é o app (SPA): offline, qualquer endereço abre o "/" guardado.
    event.respondWith(networkFirst(request, "/"));
  } else if (url.pathname.startsWith("/assets/")) {
    event.respondWith(cacheFirst(request));
  } else {
    event.respondWith(networkFirst(request));
  }
});

// Clicar na notificação do pomodoro traz o Nova para a frente.
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((windows) => {
      const open = windows.find((w) => new URL(w.url).origin === self.location.origin);
      return open ? open.focus() : self.clients.openWindow("/");
    }),
  );
});
