const prefix = "lumina:" + self.registration.scope + ":";
const current = prefix + version;
const url = (path) => new URL(path, self.registration.scope).href;
const urls = new Set(files.map(url));
self.addEventListener("install", (event) =>
  event.waitUntil(
    caches
      .open(current)
      .then((cache) =>
        cache.addAll(
          [...urls].map((href) => new Request(href, { cache: "reload" })),
        ),
      ),
  ),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys())
        if (name.startsWith(prefix) && name !== current)
          await caches.delete(name);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const target = new URL(event.request.url);
  target.hash = "";
  if (event.request.mode === "navigate") target.search = "";
  const key = target.href === url("./") ? url("index.html") : target.href;
  if (!urls.has(key)) return;
  event.respondWith(
    caches
      .open(current)
      .then(async (cache) => (await cache.match(key)) || fetch(event.request)),
  );
});
