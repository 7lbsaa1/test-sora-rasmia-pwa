/* 7LBSAA - صورة رسمية | service worker */
const VERSION = "v1";
const SHELL_CACHE = "sr-shell-" + VERSION;
const RUNTIME_CACHE = "sr-runtime-" + VERSION;

const SHELL = [
  "./",
  "./index.html",
  "./style.css",
  "./pwa.css",
  "./app.js",
  "./mount.js",
  "./logos.js",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png",
  "./apple-touch-icon.png",
  "./404.html"
];

/* big AI model files from imgly stay out of our cache - the browser HTTP cache handles them */
const CACHEABLE_HOSTS = /(^|\.)(esm\.sh|fonts\.googleapis\.com|fonts\.gstatic\.com|cdn\.tailwindcss\.com)$/;

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL_CACHE);
    await Promise.all(SHELL.map(async (url) => {
      try { await cache.add(new Request(url, { cache: "reload" })); } catch (_) { /* keep installing */ }
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.map((k) => (k === SHELL_CACHE || k === RUNTIME_CACHE) ? null : caches.delete(k)));
    await self.clients.claim();
  })());
});

async function networkFirst(request) {
  const cache = await caches.open(SHELL_CACHE);
  try {
    const fresh = await fetch(request);
    if (fresh && fresh.ok) cache.put("./index.html", fresh.clone());
    return fresh;
  } catch (_) {
    return (await cache.match("./index.html")) || (await cache.match("./")) || Response.error();
  }
}

async function cacheFirst(request) {
  const cached = await caches.match(request, { ignoreSearch: true });
  if (cached) return cached;
  const fresh = await fetch(request);
  if (fresh && fresh.ok && fresh.type === "basic") {
    const cache = await caches.open(SHELL_CACHE);
    cache.put(request, fresh.clone());
  }
  return fresh;
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(RUNTIME_CACHE);
  const cached = await cache.match(request);
  const network = fetch(request).then((fresh) => {
    if (fresh && fresh.ok) cache.put(request, fresh.clone());
    return fresh;
  }).catch(() => null);
  return cached || (await network) || Response.error();
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);

  if (url.origin !== self.location.origin) {
    if (CACHEABLE_HOSTS.test(url.hostname)) event.respondWith(staleWhileRevalidate(request));
    return;
  }
  if (request.mode === "navigate") { event.respondWith(networkFirst(request)); return; }
  event.respondWith(cacheFirst(request));
});
