/* Contact page form. Sends the message to the support inbox (api.goldstrategyinspector.com/help/ask, the same route the
   "Ask us" chat uses: rate-limited, with a hidden honeypot field for bots). The reply goes to the e-mail entered. */
(function () {
  var f = document.getElementById("cx-form");
  if (!f) return;
  var API = "https://api.goldstrategyinspector.com", out = f.querySelector(".cx-out"), btn = f.querySelector("button[type=submit]");
  function say(t, ok) { out.textContent = t; out.className = "cx-out " + (ok ? "ok" : "bad"); out.hidden = false; }
  f.addEventListener("submit", function (e) {
    e.preventDefault();
    var email = f.email.value.trim(), msg = f.message.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { say("Please enter a valid e-mail address so we can reply.", false); f.email.focus(); return; }
    if (msg.length < 3) { say("Please type your message.", false); f.message.focus(); return; }
    btn.disabled = true; btn.textContent = "Sending…"; out.hidden = true;
    fetch(API + "/help/ask", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: f.name.value.trim(), email: email, question: "[" + f.topic.value + "]\n\n" + msg, page: "Contact page", website: f.website.value }) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return [r.ok, j]; }); })
      .then(function (x) {
        if (x[0]) { f.reset(); say("Thank you. Your message was sent to our support team, and we will reply to " + email + ".", true); }
        else say(x[1].detail || "Your message could not be sent just now. Please try again, or e-mail us.", false);
      })
      .catch(function () { say("Your message could not be sent just now. Please check your connection, or e-mail us.", false); })
      .then(function () { btn.disabled = false; btn.textContent = "Send message"; });
  });
})();
