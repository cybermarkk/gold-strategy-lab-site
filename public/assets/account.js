/* Account page: asks the Gold Strategy Lab API who is signed in (cookie on api.goldstrategyinspector.com). */
(function () {
  var box = document.getElementById("acc");
  if (!box) return;
  var API = box.getAttribute("data-api");
  var $ = function (id) { return document.getElementById(id); };
  var show = function (id) { ["acc-wait", "acc-out", "acc-in"].forEach(function (k) { $(k).hidden = k !== id; }); };
  var msg = function (t) { var m = $("acc-msg"); m.textContent = t; m.hidden = !t; };

  var q = new URLSearchParams(location.search).get("signin");
  if (q === "failed") msg("Sign-in did not complete. Please try again.");
  if (q === "cancelled") msg("Sign-in was cancelled.");
  if (q) history.replaceState(null, "", location.pathname);

  // Come back to this page (in the visitor's language folder) after Google.
  $("acc-login").href = API + "/auth/login?next=" + encodeURIComponent(location.origin + location.pathname);

  function load() {
    var ctl = new AbortController();
    var t = setTimeout(function () { ctl.abort(); }, 12000);
    fetch(API + "/me", { credentials: "include", signal: ctl.signal })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        clearTimeout(t);
        if (!j.signed_in) return show("acc-out");
        $("acc-email").textContent = j.email;
        $("acc-plan").textContent = j.plan_label || j.plan;
        $("acc-admin").hidden = !j.admin;
        show("acc-in");
      })
      .catch(function () {
        clearTimeout(t);
        show("acc-out");
        msg("The sign-in service is not reachable right now. Please try again in a minute.");
      });
  }

  $("acc-logout").addEventListener("click", function () {
    fetch(API + "/auth/logout", { method: "POST", credentials: "include" })
      .finally(function () { msg(""); show("acc-out"); });
  });

  load();
})();
