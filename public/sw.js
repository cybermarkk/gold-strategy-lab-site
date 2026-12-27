/* Gold Strategy Lab app (PWA) service worker.
   Pages, styles and scripts: always from the network first, so updates show at once; the saved copy is used only
   when the visitor is offline. Images: saved copy first, refreshed in the background. Music, the inspector API and
   every other site are never touched (only same-site GET requests are handled). */
var V = "gsl-v4", CORE = ["/offline.html", "/icon-192.png", "/assets/mark.svg"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(V).then(function (c) { return c.addAll(CORE); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== V; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
function save(req, res) {
  if (res && res.ok && res.type === "basic") { var c = res.clone(); caches.open(V).then(function (x) { x.put(req, c); }); }
  return res;
}
self.addEventListener("fetch", function (e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin || r.headers.has("range") || u.pathname.indexOf("/assets/music/") === 0) return;
  if (r.mode === "navigate") {
    e.respondWith(fetch(r).then(function (res) { return save(r, res); }).catch(function () {
      return caches.match(r, { ignoreSearch: true }).then(function (m) { return m || caches.match("/offline.html"); });
    }));
    return;
  }
  if (/\.(png|jpe?g|webp|svg|ico|woff2?)$/i.test(u.pathname)) {
    e.respondWith(caches.match(r).then(function (m) {
      var net = fetch(r).then(function (res) { return save(r, res); }).catch(function () { return m; });
      return m || net;
    }));
    return;
  }
  if (/\.(css|js|json|webmanifest)$/i.test(u.pathname)) {
    e.respondWith(fetch(r).then(function (res) { return save(r, res); }).catch(function () { return caches.match(r); }));
  }
});

// ── Phone notifications (sent only to the site owner's devices, switched on in GSL NEXUS) ──
// Shows a banner like any other app, and a red count on the app icon (cleared when NEXUS is opened).
var BADGE_N = 0;
self.addEventListener("push", function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { body: e.data ? e.data.text() : "" }; }
  BADGE_N++;
  var shown = self.registration.showNotification(d.title || "Gold Strategy Lab", {
    body: d.body || "", icon: "/icon-192.png", tag: d.tag || "gsl", data: { url: d.url || "/nexus.html" }
  });
  var badge = (self.navigator && self.navigator.setAppBadge) ? self.navigator.setAppBadge(BADGE_N).catch(function () {}) : Promise.resolve();
  e.waitUntil(Promise.all([shown, badge]));
});
self.addEventListener("message", function (e) {
  if (e.data === "gsl-clear-badge") { BADGE_N = 0; if (self.navigator && self.navigator.clearAppBadge) self.navigator.clearAppBadge().catch(function () {}); }
});
self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  var url = new URL((e.notification.data && e.notification.data.url) || "/nexus.html", self.location.origin).href;
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (cs) {
    for (var i = 0; i < cs.length; i++) { if ("focus" in cs[i]) { if (cs[i].navigate) cs[i].navigate(url); return cs[i].focus(); } }
    return self.clients.openWindow(url);
  }));
});
