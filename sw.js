const files=["Notices.txt","assets/dm-sans-latin-wght-normal-Xz1IZZA0.woff2","assets/fraunces-latin-wght-normal-rT_7SC_4.woff2","assets/index-DITSbcUs.css","assets/index-DxW2wbV4.js","assets/lora-latin-wght-italic-DBI-iqMr.woff2","hills.webp","icon-192.png","icon-512.png","index.html","manifest.webmanifest","pip.webp","realms.webp","runner.js","runtime/pyodide-lock.json","runtime/pyodide.asm.js","runtime/pyodide.asm.wasm","runtime/pyodide.js","runtime/python_stdlib.zip","starlight.webp"],version="04b0f4fe44b540f5";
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
