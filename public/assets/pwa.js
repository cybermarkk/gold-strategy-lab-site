/* Installable app (PWA): registers the service worker and shows the "Install app" links only where installing is
   possible: Chrome/Edge/Android give an install prompt; on iPhone/iPad a short tip explains Add to Home Screen.
   Nothing shows once the site runs as the installed app. */
(function () {
  if ("serviceWorker" in navigator) addEventListener("load", function () { navigator.serviceWorker.register("/sw.js").catch(function () {}); });
  var app = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone;
  var btns = document.querySelectorAll(".pwa-btn"), tip = document.getElementById("pwa-tip"), ev = null;
  function tipFor(os) {   // show the install steps for one platform
    if (!tip) return;
    Array.prototype.forEach.call(tip.querySelectorAll("[data-os]"), function (p) { p.hidden = p.getAttribute("data-os") !== os; });
    tip.hidden = false;
  }
  function show(on) { Array.prototype.forEach.call(btns, function (b) { b.hidden = !on; }); }
  var ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (ios) show(true);
  // "Get the app" section: the iPhone and Android buttons work everywhere, also inside the installed app
  document.addEventListener("click", function (e) {
    var g = e.target.closest && e.target.closest(".app-get");
    if (!g) return;
    e.preventDefault();
    var os = g.getAttribute("data-os");
    if (app) { tipFor("done"); return; }
    if (os === "web") os = ios ? "ios" : (/android/i.test(navigator.userAgent) ? "android" : "web");
    if (os !== "ios" && ev) { ev.prompt(); ev.userChoice.then(function () { ev = null; show(false); }); return; }
    tipFor(os);
  });
  // "Get the app" page: Preview / QR code switch
  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-actab]");
    if (!t) return;
    var k = t.getAttribute("data-actab");
    Array.prototype.forEach.call(document.querySelectorAll("[data-actab]"), function (b) {
      var on = b === t; b.classList.toggle("on", on); b.setAttribute("aria-selected", on ? "true" : "false"); });
    Array.prototype.forEach.call(document.querySelectorAll("[data-acpane]"), function (p) { p.hidden = p.getAttribute("data-acpane") !== k; });
  });
  if (app) return;
  addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); ev = e; show(true); });
  addEventListener("appinstalled", function () { ev = null; show(false); if (tip) tip.hidden = true; });
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".pwa-btn,[data-pwa-close]");
    if (!b) { if (tip && !tip.hidden && e.target === tip) tip.hidden = true; return; }
    e.preventDefault();
    if (b.hasAttribute("data-pwa-close")) { tip.hidden = true; return; }
    var m = b.closest("details"); if (m) m.open = false;
    if (ev) { ev.prompt(); ev.userChoice.then(function () { ev = null; show(false); }); }
    else tipFor(ios ? "ios" : "android");
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && tip) tip.hidden = true; });
})();
