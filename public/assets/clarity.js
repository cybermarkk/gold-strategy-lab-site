/* Microsoft Clarity: anonymous session replays + click/scroll heatmaps, so the owner can see how visitors use the site.
   - The project ID comes from <meta name="gsl-clarity">; with no ID nothing loads.
   - Loads after the page has finished (or on the first scroll/click/key/touch), like gtm.js, so it never slows the first paint.
   - Never loads on the owner's NEXUS page or inside the Google Play app (html.gsl-play).
   - Pages where visitors paste code or see account details are fully masked: Clarity records only the layout and clicks,
     never the text (typed fields are always masked by Clarity anyway). */
(function () {
  var m = document.querySelector('meta[name="gsl-clarity"]'), id = m && m.content;
  if (!id || !/^[a-z0-9]{6,20}$/i.test(id)) return;
  var p = location.pathname.replace(/^\/[a-z]{2}(-[a-z]{2})?\//i, "/");
  if (/\/nexus\.html$/.test(p) || document.documentElement.classList.contains("gsl-play")) return;
  var MASK = /\/(audit|repair|account|delete-account|launch)\.html$/;
  var done = false, ev = ["scroll", "pointerdown", "keydown", "touchstart", "mousemove"];
  function load() {
    if (done) return; done = true;
    for (var i = 0; i < ev.length; i++) removeEventListener(ev[i], load, { passive: true });
    if (MASK.test(p) && document.body) document.body.setAttribute("data-clarity-mask", "true");
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
      t = l.createElement(r); t.async = 1; t.src = "https://www.clarity.ms/tag/" + i;
      y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
    })(window, document, "clarity", "script", id);
  }
  for (var i = 0; i < ev.length; i++) addEventListener(ev[i], load, { passive: true, once: true });
  function later() { setTimeout(load, 3000); }
  if (document.readyState === "complete") later(); else addEventListener("load", later, { once: true });
})();
