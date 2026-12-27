/* Owner notification bell in the top bar. Runs only on a device where the owner has opened GSL NEXUS
   (it sets "gsl-owner" in this browser), so public visitors never call the API. Clears the app-icon badge on view. */
(function () {
  var API = "https://api.goldstrategyinspector.com", SEEN = "gsl-bell-seen";
  var anchor = document.querySelector("header.site a.ins-b");
  try { if (localStorage.getItem("gsl-owner") !== "1" || !anchor) return; } catch (e) { return; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function ago(t) { var s = Date.now() / 1000 - t; return s < 60 ? "now" : s < 3600 ? Math.floor(s / 60) + "m" : s < 86400 ? Math.floor(s / 3600) + "h" : Math.floor(s / 86400) + "d"; }
  var wrap = document.createElement("div"); wrap.className = "ob-wrap";
  wrap.innerHTML = '<button type="button" class="ob-btn" aria-label="Notifications" title="Notifications"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg><b class="ob-n" hidden></b></button><div class="ob-pop" hidden><div class="ob-h"><b>Notifications</b><a href="/nexus.html">Open NEXUS</a></div><div class="ob-list"><p class="ob-empty">Loading…</p></div></div>';
  anchor.parentNode.insertBefore(wrap, anchor);
  var btn = wrap.querySelector(".ob-btn"), pop = wrap.querySelector(".ob-pop"), list = wrap.querySelector(".ob-list"), cnt = wrap.querySelector(".ob-n"), items = [];
  function seen() { try { return +localStorage.getItem(SEEN) || 0; } catch (e) { return 0; } }
  function draw() {
    var s = seen(), n = items.filter(function (x) { return x.t > s; }).length;
    cnt.hidden = !n; cnt.textContent = n > 99 ? "99+" : n;
    list.innerHTML = items.length ? items.slice(0, 30).map(function (x) {
      return '<a class="ob-it' + (x.t > s ? " un" : "") + '" href="' + esc(x.url || "/nexus.html") + '"><b>' + esc(x.title) + "</b><span>" + esc(x.body) + "</span><small>" + ago(x.t) + "</small></a>";
    }).join("") : '<p class="ob-empty">No notifications yet.</p>';
  }
  function load() {
    fetch(API + "/nexus/push/log", { credentials: "include" }).then(function (r) {
      if (r.status === 401 || r.status === 403) { wrap.remove(); try { localStorage.removeItem("gsl-owner"); } catch (e) {} throw 0; }
      return r.json();
    }).then(function (j) { items = j.items || []; draw(); }).catch(function () {});
  }
  function clearBadge() {
    try { if (navigator.clearAppBadge) navigator.clearAppBadge().catch(function () {}); } catch (e) {}
    try { if (navigator.serviceWorker && navigator.serviceWorker.controller) navigator.serviceWorker.controller.postMessage("gsl-clear-badge"); } catch (e) {}
  }
  btn.onclick = function (e) {
    e.stopPropagation(); pop.hidden = !pop.hidden;
    if (!pop.hidden) { draw(); try { localStorage.setItem(SEEN, items.length ? items[0].t : Date.now() / 1000); } catch (x) {} cnt.hidden = true; clearBadge(); }
  };
  document.addEventListener("click", function (e) { if (!wrap.contains(e.target)) pop.hidden = true; });
  if (location.pathname.indexOf("nexus") > -1) clearBadge();
  load(); setInterval(load, 120000);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) load(); });
})();
