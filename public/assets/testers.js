/* Android closed-test sign-up on app.html: sends the visitor's Google account e-mail to the GSL API (NEXUS inbox). */
(function () {
  var API = "https://api.goldstrategyinspector.com";
  var f = document.querySelector(".tst-form");
  if (!f) return;
  var want = /[?&]a=([ir])\b/.exec(location.search);   // GS Apps links and QR codes choose the app
  if (want) f.elements.app.value = want[1] === "i" ? "inspector" : "repair";
  var pr = document.querySelector(".tst-promo");
  if (pr) fetch(API + "/testers/promo").then(function (r) { return r.json(); }).then(function (j) { if (j && j.open === false) pr.hidden = true; }).catch(function () {});
  var btn = f.querySelector("button"), msg = f.querySelector(".tst-msg"), em = f.elements.email;
  f.addEventListener("submit", function (ev) {
    ev.preventDefault();
    if (btn.disabled) return;
    var mail = (em.value || "").trim();
    if (!/^[^@\s]+@[^@\s]+\.[A-Za-z]{2,}$/.test(mail)) { msg.className = "tst-msg bad"; msg.textContent = "Please enter the Google account e-mail you use on your Android phone."; em.focus(); return; }
    btn.disabled = true; btn.textContent = "Sending\u2026"; msg.className = "tst-msg"; msg.textContent = "";
    fetch(API + "/testers/signup", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: mail, name: f.elements.name.value, app: f.elements.app.value, website: f.elements.website.value }) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return [r.ok, j]; }); })
      .then(function (x) {
        if (!x[0]) throw new Error((x[1] && x[1].detail) || "Something went wrong.");
        f.reset();
        msg.className = "tst-msg ok";
        msg.textContent = "Thank you! You're on the list. Check your inbox: we've e-mailed " + mail + " from support@goldstrategyinspector.com" + (pr && !pr.hidden ? ", with your free-month code" : "") + ". The Google Play join link follows once the test opens.";
        btn.textContent = "Signed up";
      })
      .catch(function (e) {
        btn.disabled = false; btn.textContent = "Become a tester";
        msg.className = "tst-msg bad";
        msg.textContent = (e && e.message) || "Could not send. Please e-mail support@goldstrategyinspector.com.";
      });
  });
})();
