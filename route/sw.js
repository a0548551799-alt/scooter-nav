/* Route shortcuts: each route gets a manifest of its own, so each is an icon of its own on the home screen. */
const CACHE = "route-v1", COLORS = ["blue", "green", "red", "purple", "black"];
const SHELL = ["index.html", ...COLORS.flatMap(c => ["icon-" + c + "-192.png", "icon-" + c + "-512.png"])];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL))); });
self.addEventListener("activate", e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith("route-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));

function manifest(q) {
  const color = COLORS.includes(q.get("c")) ? q.get("c") : "blue", name = q.get("n") || "מסלול";
  const start = new URL("./?" + q, self.registration.scope).href;
  return new Response(JSON.stringify({
    id: start, start_url: start, scope: self.registration.scope, name, short_name: name, lang: "he", dir: "rtl",
    display: "standalone", background_color: "#1F4FD1", theme_color: "#1F4FD1",
    icons: [192, 512].map(s => ({ src: new URL("icon-" + color + "-" + s + ".png", self.registration.scope).href, sizes: s + "x" + s, type: "image/png", purpose: "any" }))
      .concat({ src: new URL("icon-" + color + "-512.png", self.registration.scope).href, sizes: "512x512", type: "image/png", purpose: "maskable" })
  }), { headers: { "Content-Type": "application/manifest+json" } });
}
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  if (u.pathname.endsWith("/app.webmanifest")) return e.respondWith(manifest(u.searchParams));
  // The page is asked for without the addresses that stand in its link.
  const ask = e.request.mode === "navigate" ? "index.html" : e.request;
  e.respondWith(fetch(ask).then(res => { if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(ask, copy))); } return res; })
    .catch(() => caches.match(ask)));
});
