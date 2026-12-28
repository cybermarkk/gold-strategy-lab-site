/* Account page: sign-in, plan, checkout, saved audits. Everything comes from api.goldstrategyinspector.com, which
   checks the signed-in session. Amounts are set on the server; card and wallet details are only entered on the
   payment provider's own page. */
(function () {
  var box = document.getElementById("acc");
  if (!box) return;
  var API = box.getAttribute("data-api");
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };
  var S = { me: null, opt: null, buy: null };
  var qs = new URLSearchParams(location.search);
  S.buy = qs.get("buy");
  S.offer = (qs.get("offer") || "").replace(/[^A-Za-z0-9]/g, "").slice(0, 40) || null;

  function show(id) { ["acc-wait", "acc-out", "acc-in"].forEach(function (k) { $(k).hidden = k !== id; }); }
  function msg(t, kind) { var m = $("acc-msg"); m.textContent = t || ""; m.className = "acc-msg" + (kind ? " " + kind : ""); m.hidden = !t; }
  function back() { return location.origin + location.pathname + (S.offer ? "?offer=" + S.offer : S.buy ? "?buy=" + encodeURIComponent(S.buy) : ""); }
  function loginHref() { return API + "/auth/login?next=" + encodeURIComponent(back()); }
  function call(path, opts) {
    opts = opts || {};
    var ctl = new AbortController(), t = setTimeout(function () { ctl.abort(); }, 30000);
    var o = { credentials: "include", signal: ctl.signal, method: opts.method || "GET" };
    if (opts.body) { o.body = JSON.stringify(opts.body); o.headers = { "Content-Type": "application/json" }; }
    return fetch(API + path, o).then(function (r) {
      clearTimeout(t);
      return r.json().then(function (j) { j._s = r.status; return j; }, function () { return { _s: r.status }; });
    }, function () { clearTimeout(t); return { _s: 0 }; });
  }

  var sig = qs.get("signin");
  if (sig === "failed") msg("Sign-in did not complete. Please try again.", "bad");
  if (sig === "cancelled") msg("Sign-in was cancelled.");
  var note = qs.get("note");
  if (note) call("/account/note?n=" + encodeURIComponent(note)).then(function (j) { if (j.text) msg(j.text, j.kind); });
  if (sig || note) history.replaceState(null, "", location.pathname + (S.offer ? "?offer=" + S.offer : S.buy ? "?buy=" + encodeURIComponent(S.buy) : ""));
  $("acc-login").href = loginHref();

  /* ---------- what can be bought ---------- */
  function findItem(key) {
    var o = S.opt; if (!o) return null;
    var p = o.plans.filter(function (x) { return x.key === key && key !== "free"; })[0];
    if (p) return { kind: "plan", key: key, name: p.label + " plan", price: p.price };
    var it = o.inspections.concat(o.services, o.test || []).filter(function (x) { return x.key === key; })[0];
    return it ? { kind: "item", key: key, name: it.name, price: it.price } : null;
  }
  function plansHtml() {
    var o = S.opt, cur = S.me ? S.me.plan : null;
    return '<div class="acc-plans">' + o.plans.map(function (p) {
      var on = cur === p.key;
      return '<div class="acc-plan' + (p.key === "plus" ? " hot" : "") + (on ? " on" : "") + '"><h3>' + esc(p.label) + (on ? ' <span class="acc-tag">Your plan</span>' : "") +
        '</h3><div class="acc-price">' + esc(p.price) + "</div><p>" + esc(p.text) + "</p>" +
        (p.key === "free" ? '<a class="btn ghost" href="/audit.html">Open the inspector</a>' : on ? "" :
          '<button class="btn' + (p.key === "plus" ? "" : " ghost") + '" type="button" data-buy="' + p.key + '">Subscribe to ' + esc(p.label) + "</button>") + "</div>";
    }).join("") + "</div>";
  }
  function itemsHtml(list, delivery) {
    return '<div class="acc-items">' + list.map(function (it) {
      return '<div class="acc-item' + (it.main ? " hot" : "") + '"><div><b>' + esc(it.name) + "</b><span>" + esc(it.price) + (delivery && it.delivery ? " · " + esc(it.delivery) : "") +
        "</span></div><p>" + esc(it.text) + '</p><button class="btn ghost" type="button" data-buy="' + esc(it.key) + '">Order · ' + esc(it.price) + "</button></div>";
    }).join("") + "</div>";
  }
  function renderShop() {
    if (!S.opt) return;
    $("acc-shop").innerHTML = "<h2>Plans</h2>" + plansHtml() +
      '<details class="acc-more"' + (S.buy && S.buy.indexOf("insp-") === 0 ? " open" : "") + "><summary>One-off inspection reports</summary>" + itemsHtml(S.opt.inspections) + "</details>" +
      '<details class="acc-more"' + (S.buy && S.buy.indexOf("svc-") === 0 ? " open" : "") + "><summary>Expert services (done by a person)</summary>" + itemsHtml(S.opt.services, true) +
      '<p class="acc-small">' + esc(S.opt.hourly) + " Email <b>" + esc(S.opt.receipt.email) + '</b> or <a href="' + esc(S.opt.receipt.telegram) + '" target="_blank" rel="noopener">Telegram</a>.</p></details>';
  }

  /* ---------- checkout ---------- */
  function checkout(key) {
    var it = findItem(key), m = S.opt && S.opt.methods, d = $("acc-buy");
    if (!it) return;
    S.buy = key;
    if (!S.me) {
      d.innerHTML = '<div class="acc-buy-in"><button class="acc-x" type="button" aria-label="Close">×</button><span class="eyebrow">Checkout</span><h3>' + esc(it.name) + " · " + esc(it.price) +
        '</h3><p>Sign in with Google first, so your payment is linked to your account.</p><a class="btn" href="' + loginHref() + '">Sign in with Google</a></div>';
      d.hidden = false; d.scrollIntoView({ behavior: "smooth", block: "center" }); return;
    }
    var pp = it.kind === "plan" ? m.paypal_plans : m.paypal_items, h = '<div class="acc-buy-in"><button class="acc-x" type="button" aria-label="Close">×</button>' +
      '<span class="eyebrow">Checkout</span><h3>' + esc(it.name) + " · " + esc(it.price) + "</h3>" + '<div class="acc-logos">' +
      (pp ? '<img src="/assets/pay/paypal.svg" alt="PayPal"><img src="/assets/pay/visa.svg" alt="Visa"><img src="/assets/pay/mastercard.svg" alt="Mastercard">' : "") +
      (m.binance ? '<img src="/assets/pay/binance.svg" alt="Binance Pay">' : "") + (m.gcash ? '<img src="/assets/pay/gcash.svg" alt="GCash">' : "") + '</div><div class="acc-pay">';
    if (pp) h += '<button class="btn" type="button" data-pay="paypal">Pay with PayPal or card</button>';
    if (m.binance) h += '<button class="btn ghost" type="button" data-pay="binance">Pay with Binance Pay (USDT)</button>';
    if (m.gcash) h += '<button class="btn ghost" type="button" data-gcash="1">Pay with GCash (Philippines)</button>';
    if (!pp && !m.binance && !m.gcash) h += '<p>Online payment is not available right now. Please <a href="contact.html">contact us</a> to order.</p>';
    h += '</div><p class="acc-small">' + (pp ? (it.kind === "plan" ? "PayPal renews monthly until you cancel it in PayPal. " : "One payment, no subscription. ") : "") +
      (m.binance ? (it.kind === "plan" ? "Binance Pay covers one month and does not renew by itself. " : "") + "Crypto payments cannot be reversed. " : "") +
      "Card and wallet details are entered on the provider's own page, never here.</p>" +
      (it.kind === "item" ? '<p class="acc-small">After paying, send your Pine file or trade export and any notes to <b>' + esc(S.opt.receipt.email) + "</b> so we can start.</p>" : "") +
      '<div id="acc-gcash" hidden></div><p class="acc-err" id="acc-err" hidden></p></div>';
    d.innerHTML = h; d.hidden = false;
    d.scrollIntoView({ behavior: "smooth", block: "center" });
  }
  function gcash() {
    var it = findItem(S.buy), g = $("acc-gcash");
    g.innerHTML = '<img class="acc-qr" src="/assets/pay/gcash-qr.png" alt="GCash QR code" width="260" height="260"><ol>' +
      "<li>Open GCash, scan the QR and send the peso equivalent of <b>" + esc(it.price) + "</b> (" + esc(it.name) + ") at that day's rate.</li>" +
      "<li>Send a screenshot of the receipt to <b>" + esc(S.opt.receipt.email) + '</b> or <a href="' + esc(S.opt.receipt.telegram) + '" target="_blank" rel="noopener">Telegram</a>, saying <b>' +
      esc(it.name) + "</b>, with the email you sign in with (<b>" + esc(S.me.email) + "</b>).</li>" +
      "<li>" + (it.kind === "plan" ? "We activate your plan by hand once we have confirmed the payment. GCash does not renew by itself: each payment adds one month."
        : "Once we have confirmed the payment we start your order and reply by email.") + "</li></ol>";
    g.hidden = false;
  }
  function pay(method, btn) {
    var it = findItem(S.buy), e = $("acc-err");
    btn.disabled = true; var old = btn.textContent; btn.textContent = "Opening checkout…"; e.hidden = true;
    call("/pay/start", { method: "POST", body: { kind: it.kind, key: it.key, method: method } }).then(function (j) {
      if (j.url && /^https:\/\//.test(j.url)) { location.href = j.url; return; }
      e.textContent = j.detail || "Could not start the checkout. Please try again."; e.hidden = false;
      btn.disabled = false; btn.textContent = old;
    });
  }

  /* ---------- custom offer (private link: account.html?offer=ID) ---------- */
  var money = function (v) { return "$" + (+v).toFixed(2); };
  function offerBox(html) { var d = $("acc-buy"); d.innerHTML = '<div class="acc-buy-in acc-offer"><button class="acc-x" type="button" aria-label="Close">×</button><span class="eyebrow">Custom offer</span>' + html + "</div>"; d.hidden = false; d.scrollIntoView({ behavior: "smooth", block: "center" }); }
  function offer() {
    if (!S.me) { offerBox('<h3>You have a custom offer</h3><p>Sign in with Google using the e-mail address the offer was sent to.</p><a class="btn" href="' + loginHref() + '">Sign in with Google</a>'); return; }
    call("/offer/" + S.offer).then(function (o) {
      if (o._s !== 200) { offerBox('<h3>Offer not found</h3><p class="acc-err">' + esc(o.detail || "This offer could not be loaded just now.") + "</p>"); return; }
      S.of = o;
      var h = "<h3>" + esc(o.title) + "</h3>" + '<p class="acc-of-meta"><b>' + money(o.price) + "</b>" + (o.days ? " · delivery in " + o.days + " day" + (o.days > 1 ? "s" : "") : "") + "</p>" +
        (o.details ? '<p class="acc-of-det">' + esc(o.details) + "</p>" : "");
      if (o.status === "paid") { offerBox(h + '<p class="acc-msg ok">This offer is paid. Thank you! Your receipt is in "Payments &amp; receipts" below.</p>'); return; }
      if (o.status !== "open") { offerBox(h + '<p class="acc-msg">This offer is no longer available. Please message us for a new one.</p>'); return; }
      if (!o.for_me) h += '<p class="acc-msg">Owner preview: only ' + "the client it was made for can pay it.</p>";
      if (o.extras.length) h += '<div class="acc-of-x"><b>Add extras</b>' + o.extras.map(function (x, i) {
        return '<label><input type="checkbox" data-ox="' + i + '"><span>' + esc(x.name) + (x.days ? ' <small>+' + x.days + " day" + (x.days > 1 ? "s" : "") + "</small>" : "") + "</span><b>+" + money(x.usd) + "</b></label>"; }).join("") + "</div>";
      if (o.tips) h += '<div class="acc-of-tip"><b>Add a tip <small>optional</small></b><div>' + [0, 10, 15, 20].map(function (p) {
        return '<button type="button" class="acc-chip' + (p ? "" : " on") + '" data-otip="' + p + '">' + (p ? p + "%" : "No tip") + "</button>"; }).join("") +
        '<label class="acc-of-own">Other $<input type="number" min="1" step="1" id="acc-of-tip" inputmode="decimal"></label></div></div>';
      var m = o.methods || {};
      h += '<div class="acc-of-tot"><span>Total</span><b id="acc-of-total"></b></div><div class="acc-pay">' +
        (m.paypal_items ? '<button class="btn" type="button" data-opay="paypal">Pay with PayPal or card</button>' : "") +
        (m.binance ? '<button class="btn ghost" type="button" data-opay="binance">Pay with Binance Pay (USDT)</button>' : "") +
        (!m.paypal_items && !m.binance ? '<p>Online payment is not available right now. Please <a href="contact.html">contact us</a>.</p>' : "") +
        '</div><p class="acc-small">One payment, no subscription. Card and wallet details are entered on the provider\'s own page, never here. You get a branded receipt as soon as the payment is confirmed.</p><p class="acc-err" id="acc-err" hidden></p>';
      S.tipPct = 0; offerBox(h); total();
    });
  }
  function picked() { return Array.prototype.map.call(box.querySelectorAll("[data-ox]:checked"), function (c) { return +c.getAttribute("data-ox"); }); }
  function tipNow(base) { var own = $("acc-of-tip"); if (own && +own.value > 0) return Math.round(+own.value * 100) / 100; return Math.round(base * (S.tipPct || 0)) / 100; }
  function total() {
    var o = S.of; if (!o || !$("acc-of-total")) return;
    var base = +o.price; picked().forEach(function (i) { base += +o.extras[i].usd; });
    var t = o.tips ? tipNow(base) : 0; S.tip = t;
    $("acc-of-total").textContent = money(base + t) + (t ? " (incl. " + money(t) + " tip)" : "");
  }
  function payOffer(method, btn) {
    var e = $("acc-err"); btn.disabled = true; var old = btn.textContent; btn.textContent = "Opening checkout…"; e.hidden = true;
    call("/pay/offer", { method: "POST", body: { id: S.offer, extras: picked(), tip: S.tip || 0, method: method } }).then(function (j) {
      if (j.url && /^https:\/\//.test(j.url)) { location.href = j.url; return; }
      e.textContent = j.detail || "Could not start the checkout. Please try again."; e.hidden = false; btn.disabled = false; btn.textContent = old;
    });
  }
  box.addEventListener("change", function (ev) { if (ev.target.hasAttribute("data-ox")) total(); });
  box.addEventListener("input", function (ev) {
    if (ev.target.id !== "acc-of-tip") return;
    box.querySelectorAll("[data-otip]").forEach(function (b) { b.classList.toggle("on", !ev.target.value && b.getAttribute("data-otip") === "0"); });
    total();
  });

  /* ---------- the member's account ---------- */
  function sub(j) {
    var s = j.subscription;
    if (!s || s.status !== "active") return j.gates ? "No paid plan" : "All features are open to members for now";
    var how = { paypal: "PayPal, renews monthly", binance: "Binance Pay, prepaid", gcash: "GCash, prepaid" }[s.provider] || s.provider;
    return esc(how) + (s.period_end ? " · " + (s.provider === "paypal" ? "paid until " : "ends ") + esc(String(s.period_end).slice(0, 10)) : "");
  }
  function trend(hs) {
    var pts = hs.filter(function (h) { return h.health && h.health.overall != null; }).slice().reverse();
    if (pts.length < 2) return "";
    var W = 600, H = 140, x = function (i) { return 30 + i * (W - 40) / (pts.length - 1); }, y = function (v) { return 10 + (H - 30) * (1 - v / 100); };
    var d = pts.map(function (p, i) { return (i ? "L" : "M") + x(i).toFixed(1) + " " + y(p.health.overall).toFixed(1); }).join(" ");
    return '<svg class="acc-svg" viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="none" role="img" aria-label="Health score history">' +
      [0, 50, 100].map(function (v) { return '<line x1="30" x2="' + (W - 10) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="#263040"/><text x="24" y="' + (y(v) + 4) + '" text-anchor="end" fill="#9aa7ba" font-size="11">' + v + "</text>"; }).join("") +
      '<path d="' + d + '" fill="none" stroke="#e3bb55" stroke-width="2" vector-effect="non-scaling-stroke"/>' +
      pts.map(function (p, i) { return '<circle cx="' + x(i) + '" cy="' + y(p.health.overall) + '" r="3.5" fill="#e3bb55"><title>' + esc(p.saved_at + " · " + p.file_name + " · " + p.health.overall) + "</title></circle>"; }).join("") + "</svg>";
  }
  function renderMe(j) {
    $("acc-email").textContent = j.email;
    $("acc-plan").textContent = j.plan_label;
    $("acc-sub").innerHTML = sub(j);
    $("acc-admin").hidden = !j.admin;
    (j.notes || []).forEach(function (n) { msg(n, /received|active/i.test(n) ? "ok" : ""); });
    var h = "", hs = j.history || [], rc = j.receipts || [];
    h += "<h2>Payments &amp; receipts <small>" + rc.length + "</small></h2>";
    h += rc.length ? '<div class="acc-tw"><table class="acc-tb acc-rc"><tr><th>Date</th><th>Receipt</th><th>Item</th><th>Paid with</th><th>Amount</th><th></th></tr>' + rc.map(function (r) {
      return "<tr><td>" + esc(r.date) + "</td><td>" + esc(r.no) + "</td><td>" + esc(r.item) + "</td><td>" + esc(r.method) + "</td><td><b>" + esc(r.amount) +
        '</b></td><td><a class="btn ghost acc-rcb" href="' + API + "/account/receipt?ref=" + encodeURIComponent(r.ref) + '">PDF receipt</a></td></tr>'; }).join("") + "</table></div>"
      : '<p class="acc-small">No payments yet. After you pay, your receipt appears here and is e-mailed to you.</p>';
    h += "<h2>Score history</h2>";
    if (!j.dashboard) h += '<div class="acc-lock">🔒 The score-history dashboard is included in the ' + esc(j.dashboard_plan) + " plan.</div>";
    else {
      var sc = hs.filter(function (x) { return x.health && x.health.overall != null; });
      h += sc.length ? '<div class="acc-tiles"><div><span>Audits with a score</span><b>' + sc.length + "</b></div><div><span>Latest score</span><b>" + sc[0].health.overall +
        "</b></div><div><span>Best score</span><b>" + Math.max.apply(null, sc.map(function (x) { return x.health.overall; })) + "</b></div></div>" + trend(hs)
        : '<p class="acc-small">Save an audit from the <a href="/audit.html">inspector</a> (Report tab) to see your score history here.</p>';
    }
    h += "<h2>Saved audits <small>" + hs.length + "</small></h2>";
    h += hs.length ? '<ul class="acc-hist">' + hs.map(function (x) {
      var c = x.counts || {};
      return '<li><details><summary><b>' + esc(x.file_name) + "</b><span>" + esc(x.saved_at) + " UTC · confirmed " + (c.confirmed || 0) + ", potential " + (c.potential || 0) +
        (x.health ? " · score " + x.health.overall : "") + "</span></summary><p class=\"acc-small\">Pine v" + esc(x.pine_version || "?") + " · " + esc(x.type || "") + " · " + esc(x.lines || "?") + " lines · sha256 " + esc(String(x.sha256).slice(0, 16)) + "…</p>" +
        (x.findings.length ? '<div class="acc-tw"><table class="acc-tb"><tr><th>Rule</th><th>Certainty</th><th>Line</th><th>Message</th></tr>' + x.findings.map(function (f) {
          return "<tr><td>" + esc(f.rule) + "</td><td>" + esc(f.certainty) + "</td><td>" + esc(f.line == null ? "" : f.line) + "</td><td>" + esc(f.message) + "</td></tr>"; }).join("") + "</table></div>" : "") +
        '<button class="btn ghost acc-del" type="button" data-del="' + x.id + '">Delete this entry</button></details></li>';
    }).join("") + "</ul>" : '<p class="acc-small">Nothing saved yet. Use "Save this audit to my history" in the <a href="/audit.html">inspector</a>.</p>';
    h += '<h2>Your data</h2><p class="acc-small">We store your email, your watchlist and the audit summaries you choose to save. No passwords (sign-in is handled by Google) and no source code.</p>' +
      '<details class="acc-more"><summary>Delete my account data</summary><p class="acc-small">Removes your email record, watchlist and all saved audits. This cannot be undone. A PayPal subscription is not cancelled by this: cancel it in PayPal.</p>' +
      '<div class="acc-delall"><input id="acc-confirm" placeholder="Type DELETE" autocomplete="off"><button class="btn ghost" type="button" id="acc-delall">Delete everything</button></div></details>';
    $("acc-mine").innerHTML = h;
  }
  function load() {
    Promise.all([call("/me"), call("/pay/options")]).then(function (r) {
      var me = r[0], opt = r[1];
      S.opt = opt._s === 200 ? opt : null;
      if (me._s === 0) { show("acc-out"); msg("The sign-in service is not reachable right now. Please try again in a minute.", "bad"); renderShop(); return; }
      if (!me.signed_in) { S.me = null; show("acc-out"); renderShop(); if (S.offer) offer(); else if (S.buy) checkout(S.buy); return; }
      S.me = me;
      $("acc-email").textContent = me.email; $("acc-plan").textContent = me.plan_label; show("acc-in"); renderShop();
      if (S.offer) offer(); else if (S.buy) checkout(S.buy);
      call("/account").then(function (j) {
        if (j._s !== 200) { $("acc-mine").innerHTML = '<p class="acc-err">' + esc(j.detail || "Your saved audits could not be loaded just now.") + "</p>"; return; }
        S.me.plan = j.plan; renderMe(j); renderShop();
      });
    });
  }

  box.addEventListener("click", function (ev) {
    var t = ev.target.closest("button"); if (!t) return;
    if (t.hasAttribute("data-buy")) return checkout(t.getAttribute("data-buy"));
    if (t.classList.contains("acc-x")) { $("acc-buy").hidden = true; S.buy = null; S.offer = null; S.of = null; history.replaceState(null, "", location.pathname); return; }
    if (t.hasAttribute("data-opay")) return payOffer(t.getAttribute("data-opay"), t);
    if (t.hasAttribute("data-otip")) {
      S.tipPct = +t.getAttribute("data-otip"); if ($("acc-of-tip")) $("acc-of-tip").value = "";
      box.querySelectorAll("[data-otip]").forEach(function (b) { b.classList.toggle("on", b === t); }); total(); return;
    }
    if (t.hasAttribute("data-pay")) return pay(t.getAttribute("data-pay"), t);
    if (t.hasAttribute("data-gcash")) return gcash();
    if (t.hasAttribute("data-del")) {
      t.disabled = true;
      call("/account/history/" + t.getAttribute("data-del") + "/delete", { method: "POST" }).then(function (j) {
        if (j.ok) t.closest("li").remove(); else { t.disabled = false; alert(j.detail || "Could not delete just now."); }
      });
      return;
    }
    if (t.id === "acc-delall") {
      if ($("acc-confirm").value.trim() !== "DELETE") { alert("Type DELETE in the box first."); return; }
      t.disabled = true;
      call("/account/delete", { method: "POST", body: { confirm: "DELETE" } }).then(function (j) {
        if (!j.ok) { t.disabled = false; alert(j.detail || "Could not delete just now."); return; }
        msg("Your data was deleted.", "ok"); load();
      });
      return;
    }
    if (t.id === "acc-logout-all") {
      if (!confirm("Sign out on every device?\n\nThis signs you out on every phone, tablet and computer, including this one, and in the Gold Strategy Lab phone apps. You can sign in again any time.")) return;
      t.disabled = true;
      call("/auth/logout-all", { method: "POST" }).then(function (j) {
        t.disabled = false;
        if (!j.ok) { alert(j.error || "Could not sign out everywhere just now. Please try again."); return; }
        S.me = null; show("acc-out"); renderShop(); $("acc-mine").innerHTML = "";
        msg("You are signed out on every device.", "ok");
      });
      return;
    }
    if (t.id === "acc-logout") {
      call("/auth/logout", { method: "POST" }).then(function () { msg(""); S.me = null; show("acc-out"); renderShop(); $("acc-mine").innerHTML = ""; });
    }
  });

  load();
})();
