// Service worker – pozwala zainstalować stronę na telefonie i działać bez internetu.
// Po każdej zmianie plików podbij numer w CACHE.
var CACHE = "smieci-v32";
var FILES = ["./", "dodaj.js", "kotek.webp", "index.html", "style.css?v=31", "config.js?v=31", "app.js?v=31", "dane.json?v=31", "ikona.svg", "kawa-qr.png", "ikona-192.png", "manifest.webmanifest", "ikona-kafel.svg"];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(FILES.map(function (f) { return fetch(f, { cache: "reload" }).then(function (r) { if (r.ok) return c.put(f, r); }).catch(function () {}); }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
// Najpierw sieć (żeby zawsze były świeże dane), a bez internetu – kopia z pamięci.
self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin || /\.mp4$/.test(new URL(req.url).pathname)) return;
  e.respondWith(
    fetch(req.mode === "navigate" ? req.url : req, { cache: "no-cache" }).then(function (r) {
      if (r.ok) { var cp = r.clone(); caches.open(CACHE).then(function (c) { c.put(req, cp); }); }
      return r;
    }).catch(function () {
      return caches.match(req).then(function (m) { return m || caches.match("index.html"); });
    })
  );
});
