/* MannaFish apps offline (Ken, 15 Dec: "make sure I don't have to be online to hear the testimonies ... saved on the app").
   Saves the three apps (Jehovah Java, Prophetic Popcorn, Refreshing Rain): their pages, quotes, pictures and scripts, so they open with no
   connection. The newest copy is used whenever there is a connection. Every voice clip that has been heard is kept too, so it plays again
   offline; a clip never heard offline is read by the phone's own voice. Nothing else on the site is touched. */
var V = "mf-apps-v1", SAYV = "mf-say-v1", SAYMAX = 3000;
var SHELL = ["/jehovahjava/", "/jehovahjava/cups.js", "/jehovahjava/minds.js", "/jehovahjava/cup-1.svg", "/jehovahjava/cup-2.svg", "/jehovahjava/cup-3.svg", "/jehovahjava/icon-192.png", "/jehovahjava/manifest.webmanifest",
  "/popcorn/app/", "/popcorn/app/data.js", "/popcorn/app/prophecy.js", "/popcorn/app/scenes.js", "/popcorn/app/icon-192.png", "/popcorn/app/manifest.webmanifest",
  "/popcorn/heard/", "/refreshingrain/", "/refreshingrain/icon-192.png", "/refreshingrain/manifest.webmanifest",
  "/refreshingrain/drop-1.webp", "/refreshingrain/drop-2.webp", "/refreshingrain/drop-3.webp", "/refreshingrain/drop-1.svg", "/refreshingrain/drop-2.svg", "/refreshingrain/drop-3.svg"]
  .concat([1, 2, 3, 4, 5, 6, 7, 8].map(function (n) { return "/popcorn/kernel-" + n + ".webp"; }));
var OURS = /^\/(jehovahjava|refreshingrain|popcorn)(\/|$)/;
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(V).then(function (c) { return Promise.all(SHELL.map(function (u) { return c.add(u).catch(function () {}); })); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== V && k !== SAYV; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
function netFirst(req, key) {
  return caches.open(V).then(function (c) {
    return new Promise(function (resolve) {
      var done = false, timer = setTimeout(function () { c.match(key).then(function (m) { if (m && !done) { done = true; resolve(m); } }); }, 4500);
      fetch(req).then(function (r) {
        clearTimeout(timer);
        if (r && r.ok) { c.put(key, r.clone()); if (!done) { done = true; resolve(r); } }
        else c.match(key).then(function (m) { if (!done) { done = true; resolve(m || r); } });
      }).catch(function () { clearTimeout(timer); c.match(key).then(function (m) { if (!done) { done = true; resolve(m || Response.error()); } }); });
    });
  });
}
function sayClip(req) {
  return caches.open(SAYV).then(function (c) {
    return c.match(req).then(function (m) {
      if (m) return m;
      return fetch(req).then(function (r) {
        if (r && r.ok && r.type !== "opaque") { c.put(req, r.clone()).then(function () { return c.keys(); }).then(function (ks) { if (ks.length > SAYMAX) c.delete(ks[0]); }); }
        return r;
      });
    });
  });
}
self.addEventListener("fetch", function (e) {
  var req = e.request; if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.pathname === "/api/say") { e.respondWith(sayClip(req)); return; }
  if (url.origin !== location.origin || !OURS.test(url.pathname)) return;
  var key = url.origin + url.pathname + (url.pathname === "/jehovahjava" || url.pathname === "/refreshingrain" ? "/" : "");
  e.respondWith(netFirst(req, key));
});
