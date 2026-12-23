/* Account page: redeem a tester promo code (30 days of Plus from today). ?promo=CODE in the link fills it in. */
(function () {
  var f = document.getElementById("acc-promo");
  if (!f) return;
  var API = "https://api.goldstrategyinspector.com", inp = f.querySelector("input"), btn = f.querySelector("button"), msg = f.querySelector(".acc-promo-msg");
  var q = new URLSearchParams(location.search).get("promo");
  if (q) { inp.value = q.toUpperCase().slice(0, 20); try { sessionStorage.setItem("gsl-promo", inp.value); } catch (e) {} }
  else { try { inp.value = sessionStorage.getItem("gsl-promo") || ""; } catch (e) {} }
  if (inp.value) { var w = setInterval(function () { var a = document.getElementById("acc-in"); if (a && !a.hidden) { clearInterval(w); f.scrollIntoView({ block: "center" }); inp.focus(); } }, 400); setTimeout(function () { clearInterval(w); }, 15000); }
  f.addEventListener("submit", function (ev) {
    ev.preventDefault(); if (btn.disabled) return;
    var code = (inp.value || "").trim();
    if (code.length < 6) { msg.className = "acc-promo-msg bad"; msg.textContent = "Enter the code from your e-mail."; inp.focus(); return; }
    btn.disabled = true; btn.textContent = "Checking\u2026"; msg.className = "acc-promo-msg"; msg.textContent = "";
    fetch(API + "/promo/redeem", { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code: code }) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return [r.ok, j]; }); })
      .then(function (x) {
        if (!x[0]) throw new Error((x[1] && x[1].detail) || "Something went wrong.");
        try { sessionStorage.removeItem("gsl-promo"); } catch (e) {}
        var d = new Date((x[1].until || "").replace(" ", "T") + "Z");
        msg.className = "acc-promo-msg ok";
        msg.textContent = "Done! Plus is active until " + (isNaN(d) ? x[1].until : d.toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" })) + ". After that your account returns to Free by itself.";
        btn.textContent = "Redeemed"; inp.disabled = true;
        setTimeout(function () { location.href = "/account.html"; }, 3500);
      })
      .catch(function (e) { btn.disabled = false; btn.textContent = "Redeem"; msg.className = "acc-promo-msg bad"; msg.textContent = (e && e.message) || "Could not check the code. Please try again."; });
  });
})();
