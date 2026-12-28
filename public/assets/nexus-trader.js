/* GSL NEXUS → Trader Tools: operating costs, renewals and maintenance checklist.
   Every figure and task comes from the API after it checks the owner's sign-in. Nothing private is in this file. */
(function () {
  var root = document.getElementById("nx"), box = document.getElementById("nx-trader");
  if (!root || !box) return;
  var API = root.getAttribute("data-api"), D = null, view = "dash", loading = false;
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };
  var usd = function (v) { return (v < 0 ? "−$" : "$") + Math.abs(v).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  var php = function (v) { return (v < 0 ? "−₱" : "₱") + Math.abs(v * D.fx.rate).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  var both = function (v) { return "<b>" + usd(v) + "</b><small>" + php(v) + "</small>"; };
  var UNV = '<span class="nxt-unv">UNVERIFIED</span>';
  var money = function (c) { return c.amount == null ? UNV + (c.recorded != null ? "<small>your record: " + usd(c.recorded) + "</small>" : "") : both(c.amount); };
  var FREQ = { monthly: "Monthly", yearly: "Yearly" }, PN = { daily: "Daily", weekly: "Weekly", monthly: "Monthly", quarterly: "Quarterly", annually: "Annually" };
  var VIEWS = [["dash", "Dashboard"], ["check", "Maintenance checklist"], ["costs", "Cost report"], ["cal", "Renewal calendar"], ["open", "Open questions"]];
  var when = function (n) { return n === 0 ? "today" : n === 1 ? "tomorrow" : "in " + n + " days"; };
  function call(path, body) {
    return fetch(API + path, body ? { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : { credentials: "include" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
  }
  function tile(label, value, sub, cls) { return '<div class="nxt-t ' + (cls || "") + '"><span>' + label + "</span><b>" + value + "</b><small>" + (sub || "") + "</small></div>"; }
  function sec(title, html, sub) { return '<section class="nxt-s"><h3>' + title + "</h3>" + (sub ? '<p class="nxt-sub">' + sub + "</p>" : "") + html + "</section>"; }
  function src(c) { return c.url ? '<a href="' + esc(c.url) + '" target="_blank" rel="noopener">' + esc(c.source) + "</a>" : esc(c.source); }
  function tag(s) { return '<span class="nxt-tag ' + s + '">' + s.charAt(0).toUpperCase() + s.slice(1) + "</span>"; }

  function dash() {
    var s = D.sum, plus = s.monthly_recorded ? "+ " + usd(s.monthly_recorded) + " not verified" : "";
    var h = '<div class="nxt-hero"><div><span>Trader Tools costs you now</span><b>' + usd(s.monthly) + " <i>a month</i></b><small>" + php(s.monthly) + (plus ? " · " + plus : "") + "</small></div>" +
      '<div><span>In a year</span><b>' + usd(s.annual) + "</b><small>" + php(s.annual) + (s.annual_recorded ? " · + " + usd(s.annual_recorded) + " not verified" : "") + ", " + esc(D.text.annual_not) + "</small></div></div>";
    h += '<div class="nxt-g">' +
      tile("Essential per month", usd(s.essential), esc(D.text.essential)) +
      tile("Optional per month", usd(s.optional), esc(D.text.optional) + (plus ? ", " + plus : "")) +
      tile("One-time costs paid", usd(s.once_paid), esc(D.text.once_paid)) +
      tile("One-time costs planned", usd(s.once_planned), esc(D.text.once_planned)) +
      tile("Outstanding payments", esc(D.text.outstanding), esc(D.text.outstanding_sub)) +
      tile("Unverified expenses", s.unverified, esc(s.unverified_names.join(", ")), s.unverified ? "warn" : "") +
      tile("Revenue this month", usd(s.revenue), D.launched ? "Google Play" : "Not on sale yet") +
      tile("Profit or loss per month", usd(s.profit), s.monthly_recorded ? usd(s.profit - s.monthly_recorded) + " with unverified costs" : "", s.profit < 0 ? "bad" : "good") + "</div>";
    h += sec("Next payments", '<ul class="nxt-due">' + D.due.map(function (d) {
      return '<li class="' + (d.days <= 3 ? "now" : d.days <= 31 ? "soon" : "") + '"><span><b>' + esc(d.service) + "</b><small>" + esc(d.next_pretty) + " · " + when(d.days) + "</small></span><span class=nxt-m>" + money(d) + "</span></li>";
    }).join("") + "</ul>");
    h += sec("Where the money goes", '<ul class="nxt-kv"><li><span>Only for Trader Tools</span><span class=nxt-m>' + both(s.own) + '</span></li><li><span>Shared with your other work<small>' + esc(D.text.shared) + '</small></span><span class=nxt-m>' + both(s.shared) +
      '</span></li><li class="off"><span>Website and NEXUS server<small>Not a Trader Tools cost, so not counted</small></span><span class=nxt-m>' + both(s.website) + "</span></li></ul>");
    h += plan() + fx();
    return h;
  }
  function plan() {
    var p = D.plan_sum;
    return sec("After launch: planned, not a bill yet", '<div class="nxt-tw"><table class="nxt-tb"><tr><th>Service</th><th>Status</th><th class=r>Months 1 to 3</th><th class=r>From month 4</th></tr>' + D.planned.map(function (x) {
      return "<tr><td><b>" + esc(x.service) + "</b><small>" + esc(x.provider) + ". " + esc(x.source) + "</small></td><td>" + tag(x.status) + "</td><td class=r><small class=nxt-ph>Months 1 to 3</small>" + both(x.first) + "</td><td class=r><small class=nxt-ph>From month 4</small>" + both(x.later) + "</td></tr>";
    }).join("") + '<tr class="sum"><td colspan=2><b>Planned per month</b><small>First 12 months: ' + usd(p.year) + " (" + php(p.year) + ")</small></td><td class=r>" + both(p.first) + "</td><td class=r>" + both(p.later) + "</td></tr></table></div>",
      'These come on top of today\'s costs. Tax is not included. <a href="' + esc(D.play_fee.url) + '" target="_blank" rel="noopener">' + esc(D.play_fee.text) + "</a>");
  }
  function fx() { return '<p class="nxt-fx">$1 = ₱' + D.fx.rate + " on " + esc(D.fx.date) + " (" + esc(D.fx.source) + "). Prices checked on " + esc(D.checked) + ".</p>"; }

  function costTable(rows) {
    return '<div class="nxt-tw"><table class="nxt-tb"><tr><th>Service</th><th>Needed?</th><th>Next payment</th><th class=r>Amount</th></tr>' + rows.map(function (c) {
      return "<tr><td><b>" + esc(c.service) + "</b><small>" + esc(c.provider) + " · " + esc(c.cat) + "</small><small>" + src(c) + (c.note ? ". " + esc(c.note) : "") + "</small></td><td>" + (c.scope === "other" ? "Website only" : c.essential ? "Essential" : "Optional") + "<small>" + tag(c.status) + "</small></td><td>" +
        (c.next_pretty ? esc(c.next_pretty) : c.amount === 0 ? "Nothing to pay" : "Not known") + "<small>" + FREQ[c.freq] + "</small></td><td class=r>" + money(c) + "</td></tr>";
    }).join("") + "</table></div>";
  }
  function costs() {
    var paid = function (c) { return c.scope !== "other" && c.amount !== 0; }, s = D.sum;
    return sec("A. What you pay now", costTable(D.costs.filter(paid)), "Total per month: <b>" + usd(s.monthly) + "</b> (" + php(s.monthly) + "). Unverified amounts are not in the total.") +
      sec("B. A year at today's level", '<ul class="nxt-kv"><li><span>Monthly bills × 12</span><span class=nxt-m>' + both(s.annual) + "</span></li>" + D.text.annual_rows.map(function (r) { return "<li><span>" + esc(r[0]) + "</span><span class=nxt-m>" + UNV + (r[1] ? "<small>your record: " + usd(s.annual_recorded) + "</small>" : "") + "</span></li>"; }).join("") + "</ul>") +
      sec("C. Launch and one-time costs", '<div class="nxt-tw"><table class="nxt-tb"><tr><th>Item</th><th>Status</th><th>When</th><th class=r>Amount</th></tr>' + D.once.map(function (o) {
        return "<tr><td><b>" + esc(o.service) + "</b><small>" + esc(o.provider) + ". " + src(o) + "</small></td><td>" + tag(o.status) + "</td><td>" + esc(o.when) + "</td><td class=r>" + money(o) + "</td></tr>";
      }).join("") + "</table></div>") + plan() +
      sec("In use at no cost", costTable(D.costs.filter(function (c) { return c.scope !== "other" && c.amount === 0; }))) +
      sec("Website costs, not counted for Trader Tools", costTable(D.costs.filter(function (c) { return c.scope === "other"; }))) + fx();
  }
  function cal() {
    return sec("Renewal calendar", '<div class="nxt-cal">' + D.calendar.map(function (m) {
      return '<div class="nxt-mo"><h4>' + esc(m.month) + "</h4>" + (m.items.length ? "<ul>" + m.items.map(function (i) {
        return "<li><span>" + esc(i.pretty.replace(/ \d{4}$/, "")) + "</span><b>" + esc(i.name) + "</b><em>" + (i.amount == null ? '<span class="nxt-unv">?</span>' : usd(i.amount)) + "</em></li>";
      }).join("") + "</ul>" : "<p>Nothing due</p>") + "</div>";
    }).join("") + "</div>", esc(D.text.calendar)) + fx();
  }
  function open_() {
    return sec("Unverified costs and open questions", '<ol class="nxt-q">' + D.questions.map(function (q) {
      return "<li><b>" + esc(q.what) + "</b><p>" + esc(q.missing) + "</p><p><strong>What to do:</strong> " + esc(q.check) + "</p><small>Affects: " + esc(q.affects) + "</small></li>";
    }).join("") + "</ol>", "Send Claude the amounts and they go into the report.");
  }
  function check() {
    return '<p class="nxt-sub">Ticks clear by themselves when a new day, week, month, quarter or year starts (Manila time). Grey tasks start at launch.</p>' + D.checks.map(function (g) {
      var all = g.total && g.done === g.total;
      return '<section class="nxt-s nxt-ck"><h3>' + PN[g.period] + '<span class="' + (all ? "ok" : "") + '">' + (all ? "All done" : g.done + " of " + g.total) + '</span></h3><div class="nxt-bar"><i style="width:' + (g.total ? Math.round(g.done / g.total * 100) : 0) + '%"></i></div>' + g.items.map(function (x) {
        return '<label class="' + (x.active ? "" : "off ") + (x.done ? "done" : "") + '"><input type="checkbox" data-c="' + esc(x.id) + '"' + (x.done ? " checked" : "") + (x.active ? "" : " disabled") + "><span><b>" + esc(x.task) + "</b><small>" + esc(x.how) + "</small>" +
          (x.active ? (x.last ? "<small>Last done: " + esc(x.last) + "</small>" : "") : "<small>Starts at launch</small>") + "</span></label>";
      }).join("") + "</section>";
    }).join("");
  }
  function draw() {
    var f = { dash: dash, check: check, costs: costs, cal: cal, open: open_ }[view];
    box.innerHTML = '<div class="nxt-nav" role="group" aria-label="Trader Tools pages">' + VIEWS.map(function (v) { return '<button type="button" data-v="' + v[0] + '"' + (v[0] === view ? ' class="on" aria-pressed="true"' : ' aria-pressed="false"') + ">" + v[1] + "</button>"; }).join("") + '</div><p class="nxt-msg" role="status"></p><div class="nxt-body">' + f() + "</div>";
    var b = document.getElementById("nx-trader-n"); if (b) { b.hidden = !D.due_soon; b.textContent = D.due_soon; }
  }
  function load() {
    if (loading || queue.length) return; loading = true;
    call("/nexus/trader").then(function (j) { if (queue.length) return; D = j; draw(); }).catch(function () { if (!D) box.innerHTML = '<p class="nx-load">Could not load the Trader Tools costs. Press Refresh now to try again.</p>'; }).then(function () { loading = false; });
  }
  box.addEventListener("click", function (e) { var b = e.target.closest("[data-v]"); if (b) { view = b.getAttribute("data-v"); draw(); } });
  // a tick shows at once and is saved in the background, one after the other, so quick ticks cannot overwrite each other
  var queue = [], saving = false;
  function mark(id, on) {
    D.checks.forEach(function (g) {
      g.items.forEach(function (x) { if (x.id === id) { x.done = on; if (!on) x.last = ""; } });
      g.done = g.items.filter(function (x) { return x.active && x.done; }).length;
    });
  }
  function show(msg) {
    if (view !== "check") return;
    var a = document.activeElement, id = a && a.getAttribute && a.getAttribute("data-c"); draw();
    var n = id && box.querySelector('[data-c="' + id + '"]'); if (n) n.focus({ preventScroll: true });
    if (msg) box.querySelector(".nxt-msg").textContent = msg;
  }
  function save() {
    if (saving || !queue.length) return; saving = true; var q = queue[0];
    call("/nexus/trader/check", q).then(function (j) {
      queue.shift(); saving = false;
      if (queue.length) save(); else { D.checks = j.checks; show(); }
    }).catch(function () {
      queue = []; saving = false;
      call("/nexus/trader").then(function (j) { D = j; }).catch(function () { mark(q.id, !q.done); }).then(function () { show("Not saved. Check your connection and try again."); });
    });
  }
  box.addEventListener("change", function (e) {
    var c = e.target; if (!c.hasAttribute("data-c")) return;
    var id = c.getAttribute("data-c"), on = c.checked;
    mark(id, on); queue.push({ id: id, done: on }); show(); save();
  });
  window.addEventListener("beforeunload", function (e) { if (queue.length) e.preventDefault(); });
  // the owner's sign-in is checked by nexus.js, which then shows #nx-body
  var body = document.getElementById("nx-body");
  if (!body.hidden) load();
  new MutationObserver(function () { if (!body.hidden) load(); }).observe(body, { attributes: true, attributeFilter: ["hidden"] });
  document.getElementById("nx-refresh").addEventListener("click", load);
  document.addEventListener("nx-tab", function (e) { if (e.detail === "trader" && !body.hidden) load(); });
})();
