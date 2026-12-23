/* One-time invite to the Google Play closed test. Android phones only (iPhone users cannot join), once per visitor,
   never inside the Play app itself, never on the sign-up page, owner portal or account-deletion page. */
(function () {
  try {
    var KEY = "gsl-tester-invite-v1";
    if (!/Android/i.test(navigator.userAgent || "")) return;
    if (document.documentElement.classList.contains("gsl-play")) return;
    if (/(^|\/)(app|nexus|delete-account)\.html$/i.test(location.pathname)) return;
    if (localStorage.getItem(KEY)) return;
  } catch (e) { return; }
  function done() { try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {} }
  function show() {
    var lang = (location.pathname.match(/^\/([a-z]{2})\//) || [])[1];
    var href = (lang && lang !== "en" ? "/" + lang : "") + "/app.html#testers";
    var pm = document.querySelector('meta[name="gsl-tester-promo"]'), promo = "";
    if (pm && pm.content) { var e = document.createElement("span"); e.className = "tsi-promo"; e.textContent = pm.content; promo = e.outerHTML; }
    var box = document.createElement("div");
    box.className = "tsi"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "Become an Android tester");
    box.innerHTML =
      '<button type="button" class="tsi-x" aria-label="Close">\u00d7</button>' +
      '<b class="tsi-t">Android testers wanted</b>' + promo +
      '<p>Help us launch AI Inspector Studio and AI Repair Studio on Google Play. It\u2019s free: we only need the Gmail on your Android phone.</p>' +
      '<div class="tsi-row"><a class="tsi-go" href="' + href + '">Join the test</a><button type="button" class="tsi-no">Not now</button></div>' +
      '<small>We never ask for passwords or payment. Apps install only from Google Play.</small>';
    document.body.appendChild(box);
    requestAnimationFrame(function () { box.classList.add("on"); });
    function close() { done(); box.classList.remove("on"); setTimeout(function () { box.remove(); }, 300); }
    box.querySelector(".tsi-x").onclick = close;
    box.querySelector(".tsi-no").onclick = close;
    box.querySelector(".tsi-go").onclick = done;
    document.addEventListener("keydown", function k(e) { if (e.key === "Escape") { close(); document.removeEventListener("keydown", k); } });
  }
  var meta = document.querySelector('meta[name="gsl-tester-promo"]');
  function later() { setTimeout(show, 7000); }
  if (meta) fetch("https://api.goldstrategyinspector.com/testers/promo").then(function (r) { return r.json(); })
    .then(function (j) { if (j && j.open === false) meta.remove(); }).catch(function () {}).then(later);
  else later();
})();
