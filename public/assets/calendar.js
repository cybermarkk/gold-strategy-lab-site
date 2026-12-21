/* Red-news calendar: red circle on days with high-impact US news for gold. Data: assets/rednews.json
   (official release schedules). Times are shown in Philippine time (PHT, UTC+8). No third-party requests.
   Renders every .rc[data-src] box (Trader tools panel, calculators page) and the footer's "next red-news day" line. */
(function () {
  var hosts = document.querySelectorAll(".rc[data-src]"), nexts = document.querySelectorAll("#rc-next,[data-rc-next]");
  if (!hosts.length && !nexts.length) return;
  var MON = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  var DOW = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  var fmtT = new Intl.DateTimeFormat("en-GB", {timeZone: "Asia/Manila", hour: "2-digit", minute: "2-digit", hour12: false});
  var fmtD = new Intl.DateTimeFormat("en-CA", {timeZone: "Asia/Manila", year: "numeric", month: "2-digit", day: "2-digit"});
  var src = hosts.length ? hosts[0].getAttribute("data-src") : "/assets/rednews.json";
  fetch(src).then(function (r) { return r.json(); }).then(function (data) {
    if (nexts.length) {
      var txt = "Red-news calendar", nowMs = Date.now(), up = data.events.filter(function (e) { return new Date(e.u).getTime() > nowMs; })
        .sort(function (a, b) { return a.u < b.u ? -1 : 1; })[0];
      if (up) {
        var ud = new Date(up.u), dd = new Intl.DateTimeFormat("en-GB", {timeZone: "Asia/Manila", weekday: "short", day: "numeric", month: "short"}).format(ud);
        txt = dd + " \u00b7 " + fmtT.format(ud) + " PHT \u00b7 " + up.t;
      }
      Array.prototype.forEach.call(nexts, function (n) { n.textContent = (n.id === "rc-next" && txt !== "Red-news calendar" ? "Next red-news day: " : "") + txt; });
    }
    Array.prototype.forEach.call(hosts, function (host) { render(host, data); });
  }).catch(function () {
    Array.prototype.forEach.call(hosts, function (h) { h.textContent = "Calendar unavailable right now."; });
    Array.prototype.forEach.call(nexts, function (n) { n.textContent = "Red-news calendar"; });
  });
  function render(host, data) {
    var by = {}; data.events.forEach(function (e) { (by[e.d] = by[e.d] || []).push(e); });
    var from = data.from.split("-"), to = data.to.split("-");
    var minK = (+from[0]) * 12 + (+from[1]) - 1, maxK = (+to[0]) * 12 + (+to[1]) - 1;
    var now = new Date(), tk = now.getFullYear() + "-" + pad(now.getMonth() + 1) + "-" + pad(now.getDate());
    var k = Math.min(maxK, Math.max(minK, now.getFullYear() * 12 + now.getMonth()));
    host.textContent = "";
    var head = el("div", "rc-h"), prev = el("button", "rc-nav", "\u2039"), next = el("button", "rc-nav", "\u203a"), ttl = el("div", "rc-t");
    prev.type = next.type = "button"; prev.setAttribute("aria-label", "Previous month"); next.setAttribute("aria-label", "Next month");
    head.appendChild(prev); head.appendChild(ttl); head.appendChild(next);
    var sub = el("div", "rc-sub", "Red circle = high-impact US news for gold");
    var grid = el("div", "rc-g"), list = el("ul", "rc-l");
    var note = el("div", "rc-n");
    note.appendChild(document.createTextNode("Key US releases from official schedules (BLS, Federal Reserve, BEA): NFP, CPI, Core PCE, GDP advance, FOMC rate decisions. Not every red event on Forex Factory. Times in PHT. Dates can change. Updated " + data.updated + ". "));
    var a = el("a", "", "Forex Factory calendar \u2192"); a.href = "https://www.forexfactory.com/calendar"; a.target = "_blank"; a.rel = "noopener noreferrer"; note.appendChild(a);
    [head, sub, grid, list, note].forEach(function (n) { host.appendChild(n); });
    function draw() {
      var y = Math.floor(k / 12), m = k % 12;
      ttl.textContent = MON[m] + " " + y;
      prev.disabled = k <= minK; next.disabled = k >= maxK;
      grid.textContent = ""; list.textContent = "";
      DOW.forEach(function (d) { grid.appendChild(el("span", "rc-d", d.charAt(0))); });
      var first = (new Date(y, m, 1).getDay() + 6) % 7, days = new Date(y, m + 1, 0).getDate();
      for (var i = 0; i < first; i++) grid.appendChild(el("span", "rc-e"));
      for (var d = 1; d <= days; d++) {
        var key = y + "-" + pad(m + 1) + "-" + pad(d), evs = by[key], c = el("span", "rc-c" + (evs ? " red" : "") + (key === tk ? " today" : ""), d);
        if (evs) { c.setAttribute("title", evs.map(function (e) { return e.t; }).join(", ")); c.setAttribute("aria-label", MON[m] + " " + d + ": " + evs.map(function (e) { return e.t; }).join(", ")); }
        grid.appendChild(c);
      }
      var any = false;
      Object.keys(by).sort().forEach(function (key) {
        if (key.slice(0, 7) !== y + "-" + pad(m + 1)) return; any = true;
        by[key].forEach(function (e) {
          var dt = new Date(e.u), t = fmtT.format(dt), pd = fmtD.format(dt), li = el("li");
          li.appendChild(el("b", "", MON[m].slice(0, 3) + " " + (+key.slice(8))));
          li.appendChild(document.createTextNode(" \u00b7 " + t + " PHT" + (pd !== key ? " (next day)" : "") + " \u00b7 " + e.t));
          list.appendChild(li);
        });
      });
      if (!any) list.appendChild(el("li", "rc-none", "No scheduled high-impact US releases listed this month."));
    }
    prev.onclick = function () { if (k > minK) { k--; draw(); } };
    next.onclick = function () { if (k < maxK) { k++; draw(); } };
    draw();
  }
})();
