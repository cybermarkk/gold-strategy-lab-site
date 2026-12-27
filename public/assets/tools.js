/* Trader tools: the slide-out panel (closed by default) and three calculators.
   Plain arithmetic on the numbers typed; nothing is sent anywhere, nothing is stored, nothing is predicted. Not advice. */
(function () {
  var usd = function (v) { return isFinite(v) ? v.toLocaleString("en-US", {style: "currency", currency: "USD"}) : "-"; };
  var num = function (v, d) { return isFinite(v) ? v.toLocaleString("en-US", {maximumFractionDigits: d, minimumFractionDigits: d}) : "-"; };
  var uid = 0;
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function field(box, label, val, step, hint) {
    var id = "tt" + (++uid), w = el("div", "cf"), l = el("label", "", label), i = el("input");
    l.htmlFor = id; i.id = id; i.type = "number"; i.inputMode = "decimal"; i.value = val; i.step = step || "any";
    w.appendChild(l); w.appendChild(i); if (hint) w.appendChild(el("small", "", hint)); box.appendChild(w); return i;
  }
  function out(box, label) { var r = el("div", "co"); r.appendChild(el("span", "", label)); var b = el("b", "", "-"); r.appendChild(b); box.appendChild(r); return b; }
  function v(i) { return parseFloat(i.value); }

  function lot(box) {
    box.appendChild(el("p", "cnote", "XAUUSD on most brokers: 1 standard lot = 100 troy ounces, so a $1 move = $100 per lot. Check your broker's contract size."));
    var cs = field(box, "Ounces per 1.00 lot", 100, "1", "Broker contract size");
    box.appendChild(el("h4", "", "Risk-based lot size"));
    var bal = field(box, "Account balance (USD)", 1000, "any");
    var rp = field(box, "Risk per trade (%)", 1, "0.1");
    var sd = field(box, "Stop-loss distance (USD per oz)", 5, "0.1", "Entry price minus stop price, e.g. 2650.00 - 2645.00 = 5.00");
    var oRisk = out(box, "Amount at risk"), oLots = out(box, "Lot size"), oOz = out(box, "Position in ounces");
    box.appendChild(el("h4", "", "Profit or loss for a move"));
    var lt = field(box, "Lot size", 0.1, "0.01");
    var mv = field(box, "Price move (USD per oz)", 10, "0.1");
    var oPnl = out(box, "Profit / loss");
    function calc() {
      var c = v(cs), risk = v(bal) * v(rp) / 100, l = (c > 0 && v(sd) > 0) ? risk / (v(sd) * c) : NaN;
      oRisk.textContent = usd(risk);
      oLots.textContent = isFinite(l) ? num(l, 2) + " lots" + (l < 0.01 ? " (below 0.01, the usual minimum)" : "") : "Enter a stop distance above 0";
      oOz.textContent = isFinite(l) ? num(l * c, 2) + " oz" : "-";
      oPnl.textContent = usd(v(lt) * c * v(mv));
    }
    box.addEventListener("input", calc); calc();
  }

  function compound(box) {
    box.appendChild(el("p", "cnote", "Growth at a fixed rate you choose. Real trading returns are not fixed and can be negative; this is arithmetic, not a forecast."));
    var p = field(box, "Starting amount (USD)", 1000, "any");
    var r = field(box, "Return per year (%)", 10, "0.1");
    var y = field(box, "Years", 5, "1");
    var fw = el("div", "cf"), fl = el("label", "", "Compounding"), f = el("select"); f.id = "tt" + (++uid); fl.htmlFor = f.id;
    [["12", "Monthly"], ["4", "Quarterly"], ["1", "Yearly"], ["365", "Daily"]].forEach(function (o) { var op = el("option", "", o[1]); op.value = o[0]; f.appendChild(op); });
    fw.appendChild(fl); fw.appendChild(f); box.appendChild(fw);
    var c = field(box, "Added each period (USD)", 0, "any", "Deposit added at the end of each compounding period");
    var oF = out(box, "Final balance"), oC = out(box, "Total put in"), oI = out(box, "Growth");
    var tbl = el("table", "ctbl"); box.appendChild(tbl);
    function calc() {
      var n = parseInt(f.value, 10), yrs = Math.min(Math.max(v(y), 0), 60), rate = v(r) / 100 / n, k = Math.round(yrs * n), bal = v(p), add = v(c) || 0;
      tbl.textContent = "";
      if (!isFinite(bal) || !isFinite(rate)) { oF.textContent = oC.textContent = oI.textContent = "-"; return; }
      var h = el("tr"); h.appendChild(el("th", "", "Year")); h.appendChild(el("th", "", "Balance")); tbl.appendChild(h);
      for (var i = 1; i <= k; i++) {
        bal = bal * (1 + rate) + add;
        if (i % n === 0 || i === k) { var tr = el("tr"); tr.appendChild(el("td", "", num(i / n, i % n ? 2 : 0))); tr.appendChild(el("td", "", usd(bal))); tbl.appendChild(tr); }
      }
      var put = v(p) + add * k;
      oF.textContent = usd(bal); oC.textContent = usd(put); oI.textContent = usd(bal - put);
    }
    box.addEventListener("input", calc); box.addEventListener("change", calc); calc();
  }

  /* Trading cost calculator, every market. Contract sizes and pip sizes are the common broker defaults and can be edited.
     Currency conversion: quote currency -> account currency from the price when one side is the account currency,
     otherwise from approximate USD rates the visitor can overwrite with today's rate. */
  var USDV = { USD: 1, EUR: 1.08, GBP: 1.27, AUD: 0.66, NZD: 0.60, CAD: 0.735, CHF: 1.136, JPY: 0.00667 };
  var MK = [
    ["Forex majors", [["EURUSD", 1.08], ["GBPUSD", 1.27], ["AUDUSD", 0.66], ["NZDUSD", 0.60], ["USDJPY", 150], ["USDCHF", 0.88], ["USDCAD", 1.36]]],
    ["Forex crosses", [["EURGBP", 0.85], ["EURJPY", 162], ["GBPJPY", 190], ["EURCHF", 0.95], ["EURAUD", 1.64], ["EURCAD", 1.47], ["EURNZD", 1.80], ["GBPCHF", 1.12], ["GBPAUD", 1.93], ["GBPCAD", 1.73], ["GBPNZD", 2.12],
      ["AUDJPY", 99], ["AUDCAD", 0.90], ["AUDCHF", 0.58], ["AUDNZD", 1.10], ["NZDJPY", 90], ["NZDCAD", 0.82], ["NZDCHF", 0.53], ["CADJPY", 110], ["CADCHF", 0.65], ["CHFJPY", 170]]],
    ["Metals", [["XAUUSD", 3600, 100, 0.01, "oz"], ["XAGUSD", 41, 5000, 0.001, "oz"], ["XPTUSD", 1000, 100, 0.01, "oz"]]],
    ["Indices (CFD)", [["US30", 44000, 1, 1, "", "USD"], ["NAS100", 21000, 1, 1, "", "USD"], ["SPX500", 6000, 1, 0.1, "", "USD"], ["GER40", 20000, 1, 1, "", "EUR"], ["UK100", 8300, 1, 1, "", "GBP"], ["JP225", 39000, 1, 1, "", "JPY"]]],
    ["Crypto", [["BTCUSD", 45000, 1, 1, "coins"], ["ETHUSD", 3000, 1, 0.1, "coins"], ["SOLUSD", 150, 1, 0.01, "coins"], ["XRPUSD", 0.6, 1, 0.0001, "coins"]]],
    ["Energy", [["USOIL (WTI)", 70, 1000, 0.01, "barrels", "USD"], ["UKOIL (Brent)", 74, 1000, 0.01, "barrels", "USD"], ["NATGAS", 3, 10000, 0.001, "MMBtu", "USD"]]],
    ["Stocks (CFD)", [["Stock in USD", 100, 1, 0.01, "shares", "USD"], ["Stock in EUR", 100, 1, 0.01, "shares", "EUR"], ["Stock in GBP", 100, 1, 0.01, "shares", "GBP"]]]
  ];
  function spec(name) {
    for (var g = 0; g < MK.length; g++) for (var i = 0; i < MK[g][1].length; i++) {
      var m = MK[g][1][i]; if (m[0] !== name) continue;
      if (g < 2) return { name: name, price: m[1], cs: 100000, pip: /JPY$/.test(name) ? 0.01 : 0.0001, unit: "units", q: name.slice(3, 6), b: name.slice(0, 3), fx: 1 };
      return { name: name, price: m[1], cs: m[2], pip: m[3], unit: m[4] || "contracts", q: m[5] || name.replace(/\s.*$/, "").slice(-3), b: "", fx: 0 };
    }
  }
  function cost(box) {
    box.appendChild(el("p", "cnote", "What one round trip (open and close) costs on any market: forex, metals, indices, crypto, energy and stocks. Contract and pip sizes below are common defaults; use your broker's numbers."));
    var row = function (label, opts, hint) {
      var w = el("div", "cf"), l = el("label", "", label), s = el("select"); s.id = "tt" + (++uid); l.htmlFor = s.id;
      opts.forEach(function (o) { if (o.group) { var og = el("optgroup"); og.label = o.group; o.items.forEach(function (x) { var op = el("option", "", x); op.value = x; og.appendChild(op); }); s.appendChild(og); } else { var op = el("option", "", o); op.value = o; s.appendChild(op); } });
      w.appendChild(l); w.appendChild(s); if (hint) w.appendChild(el("small", "", hint)); box.appendChild(w); return s;
    };
    var mk = row("Market", MK.map(function (g) { return { group: g[0], items: g[1].map(function (m) { return m[0]; }) }; }));
    var ac = row("Account currency", ["USD", "EUR", "GBP", "JPY", "AUD", "CAD", "CHF", "NZD"]);
    var lt = field(box, "Lot size", 1, "0.01");
    var px = field(box, "Current price", 1.08, "any", "Used for currency conversion and percent commission");
    box.appendChild(el("h4", "", "Contract"));
    var cs = field(box, "Contract size (per 1.00 lot)", 100000, "any"), pp = field(box, "Pip / point size", 0.0001, "any");
    var cv = field(box, "1 quote currency = ? account currency", 1, "any", "Same currency: 1");
    box.appendChild(el("h4", "", "Costs"));
    var sp = field(box, "Spread (pips)", 1.2, "0.1", "Ask minus bid, in pips / points of the size above");
    var ct = row("Commission type", ["Per 1.00 lot, round trip", "Percent of trade value, per side", "None (spread only)"]);
    var cm = field(box, "Commission", 7, "any", "Account currency per lot, or percent");
    var sl = field(box, "Slippage per side (pips)", 0, "0.1");
    var sw = field(box, "Swap per lot per night", 0, "any", "Account currency; enter a charge as a positive number, a credit as negative");
    var nt = field(box, "Nights held", 0, "1");
    var n = field(box, "Trades per month", 20, "1");
    var oPv = out(box, "Pip / point value"), oS = out(box, "Spread cost"), oC = out(box, "Commission"), oL = out(box, "Slippage"), oW = out(box, "Swap"),
      oT = out(box, "Total per trade"), oB = out(box, "Move needed to break even"), oM = out(box, "Cost per month");
    var lab = function (i) { return i.parentNode.querySelector("label"); }, hint = function (i) { return i.parentNode.querySelector("small"); };
    function money(x) { return isFinite(x) ? x.toLocaleString("en-US", { style: "currency", currency: ac.value }) : "-"; }
    function rate(m) {
      if (m.q === ac.value) return 1;
      if (m.b === ac.value && v(px) > 0) return 1 / v(px);
      return (USDV[m.q] || 1) / (USDV[ac.value] || 1);
    }
    function setMarket() {
      var m = spec(mk.value); px.value = m.price; cs.value = m.cs; pp.value = m.pip;
      var u = m.fx ? "pips" : "points";
      lab(sp).textContent = "Spread (" + u + ")"; lab(sl).textContent = "Slippage per side (" + u + ")";
      lab(cs).textContent = "Contract size (" + m.unit + " per 1.00 lot)";
      sp.value = m.fx ? (m.b !== "USD" && m.q !== "USD" ? 2 : 1.2) : (m.name === "XAUUSD" ? 30 : m.name === "BTCUSD" ? 30 : 2);
      setRate();
    }
    function setRate() {
      var m = spec(mk.value), r = rate(m);
      cv.value = +r.toPrecision(6); lab(cv).textContent = "1 " + m.q + " = ? " + ac.value;
      hint(cv).textContent = m.q === ac.value ? "Same currency: 1" : m.b === ac.value ? "Worked out from the price" : "Approximate rate: enter today's rate for exact numbers";
    }
    function calc() {
      var m = spec(mk.value), units = v(lt) * v(cs), pv = units * v(pp) * v(cv), pct = /^Percent/.test(ct.value), none = /^None/.test(ct.value);
      var s = v(sp) * pv, c = none ? 0 : pct ? 2 * units * v(px) * v(cv) * v(cm) / 100 : v(cm) * v(lt), l = 2 * v(sl) * pv, w = v(sw) * v(lt) * (v(nt) || 0), t = s + c + l + w;
      oPv.textContent = money(pv) + " per " + (m.fx ? "pip" : "point");
      oS.textContent = money(s); oC.textContent = money(c); oL.textContent = money(l); oW.textContent = money(w); oT.textContent = money(t);
      oB.textContent = pv > 0 && isFinite(t) ? num(t / pv, 1) + (m.fx ? " pips" : " points") : "-";
      oM.textContent = money(t * v(n));
      cm.disabled = none; hint(cm).textContent = pct ? "Percent of the trade value, charged on opening and on closing" : "Account currency per 1.00 lot, open and close together";
    }
    ct.addEventListener("change", function () { cm.value = /^Percent/.test(ct.value) ? 0.05 : /^Per/.test(ct.value) ? 7 : 0; });
    mk.addEventListener("change", function () { setMarket(); calc(); });
    ac.addEventListener("change", function () { setRate(); calc(); });
    px.addEventListener("input", function () { var m = spec(mk.value); if (m.b === ac.value) setRate(); });
    box.addEventListener("input", calc); box.addEventListener("change", calc); setMarket(); calc();
  }

  document.querySelectorAll(".calc[data-k]").forEach(function (b) { ({lot: lot, cost: cost, compound: compound}[b.getAttribute("data-k")] || compound)(b); });

  // Phones: the side tabs (GSL Spotlight, GSL NEXUS, Trader tools) show near the top of the page and when the visitor
  // scrolls up, hide while scrolling down, and tuck away again after a few seconds so they don't cover the page.
  (function () {
    var mq = window.matchMedia("(max-width:700px)"), lastY = window.scrollY, timer = null, b = document.body;
    function show() { b.classList.remove("tabs-off"); clearTimeout(timer); timer = setTimeout(function () { if (mq.matches && window.scrollY > 120) b.classList.add("tabs-off"); }, 3000); }
    function hide() { clearTimeout(timer); b.classList.add("tabs-off"); }
    window.addEventListener("scroll", function () {
      if (!mq.matches) { b.classList.remove("tabs-off"); return; }
      var y = window.scrollY;
      if (y < 120) show(); else if (y > lastY + 6) hide(); else if (y < lastY - 6) show();
      lastY = y;
    }, {passive: true});
    mq.addEventListener("change", function () { b.classList.remove("tabs-off"); });
  })();

  // Left "Owner" panel: only a link to the app's private, sign-in-checked page.
  (function () {
    var op = document.getElementById("ow"), ob = document.getElementById("ow-open"), os = document.getElementById("ow-shade");
    if (!op || !ob) return;
    var ol = null;
    function oo() { ol = document.activeElement; op.hidden = false; os.hidden = false; requestAnimationFrame(function () { op.classList.add("on"); os.classList.add("on"); });
      ob.setAttribute("aria-expanded", "true"); op.querySelector(".tt-x").focus(); }
    function oc() { op.classList.remove("on"); os.classList.remove("on"); ob.setAttribute("aria-expanded", "false");
      setTimeout(function () { op.hidden = true; os.hidden = true; }, 220); if (ol && ol.focus) ol.focus(); }
    ob.addEventListener("click", function () { op.hidden ? oo() : oc(); });
    op.querySelector(".tt-x").addEventListener("click", oc);
    os.addEventListener("click", oc);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !op.hidden) oc(); });
  })();

  // Left "Watch" panel (present only once a video link is set in build.py).
  // The clip list is first refreshed from assets/spotlight.json (written by build.py and by GSL NEXUS > Media).
  function spotEsc(x) { return String(x == null ? "" : x).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function spotRows(items) {
    var ol = document.querySelector("#wt ol.wt-grid"); if (!ol || !items || !items.length) return;
    ol.innerHTML = items.map(function (c, k) {
      return '<li><a class="wt-card" href="' + spotEsc(c.page) + '" data-kind="' + spotEsc(c.kind) + '" data-src="' + spotEsc(c.play) + '" data-site="' + spotEsc(c.site) + '" target="_blank" rel="noopener" aria-label="Play: ' + spotEsc(c.t) + '">' +
        '<span class="wt-no" aria-hidden="true">' + (k + 1) + '</span>' +
        (c.kind === "yt" ? '<span class="wt-th"><img src="assets/yt/' + spotEsc(c.yt) + '.jpg" width="270" height="480" alt="" loading="lazy"><span class="wt-pl" aria-hidden="true"></span></span>'
          : '<span class="wt-th wt-gen" aria-hidden="true"><i>' + spotEsc(String(c.site).slice(0, 9)) + '</i><span class="wt-pl"></span></span>') +
        '<span class="wt-t">' + spotEsc(c.t) + '</span><span class="wt-go" aria-hidden="true">&#9654;</span></a></li>';
    }).join("");
  }
  (function () {
    var done = false; function go() { if (done) return; done = true; spotInit(); }
    if (!document.getElementById("wt")) return;
    setTimeout(go, 2500);
    fetch("/assets/spotlight.json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { if (!done && j) spotRows(j.items); }).catch(function () {}).then(go);
  })();
  function spotInit() {
    var wp = document.getElementById("wt"), wb = document.getElementById("wt-open"), ws = document.getElementById("wt-shade");
    if (!wp || !wb) return;
    var wl = null;
    // Small preview while the video is paused or not started; full size while it plays. YouTube's player reports its
    // state by postMessage when the URL has enablejsapi=1 (no YouTube script is loaded on our page).
    var box = wp.querySelector(".wt-video");
    function setBig(on) { if (box) box.classList.toggle("big", !!on); }
    function ytUrl(u) { return u + "&enablejsapi=1&origin=" + encodeURIComponent(location.origin); }
    function hello() { var f = wp.querySelector("iframe[data-src]"); if (!f || !f.contentWindow) return;
      f.contentWindow.postMessage(JSON.stringify({event: "listening", id: "wt", channel: "widget"}), "*");
      f.contentWindow.postMessage(JSON.stringify({event: "command", func: "addEventListener", args: ["onStateChange"], id: "wt", channel: "widget"}), "*"); }
    var fr = wp.querySelector("iframe[data-src]"); if (fr) fr.addEventListener("load", function () { hello(); setTimeout(hello, 800); });
    window.addEventListener("message", function (e) {
      if (!/^https:\/\/www\.youtube(-nocookie)?\.com$/.test(e.origin)) return;
      var d; try { d = typeof e.data === "string" ? JSON.parse(e.data) : e.data; } catch (x) { return; }
      var st = d && (d.event === "onStateChange" ? d.info : (d.event === "infoDelivery" && d.info && "playerState" in d.info ? d.info.playerState : null));
      if (st === 1 || st === 3) setBig(true); else if (st === 0 || st === 2 || st === -1 || st === 5) setBig(false);
    });
    function wtop() { var hb = 0; [].forEach.call(document.querySelectorAll("header.site, .ribbon"), function (el) { var r = el.getBoundingClientRect(); if (r.height && r.bottom > hb) hb = r.bottom; });
      wp.style.top = Math.round(Math.max(8, hb) + 12) + "px"; wp.style.maxHeight = "calc(100vh - " + Math.round(Math.max(8, hb) + 24) + "px)"; }
    window.addEventListener("resize", function () { if (!wp.hidden) wtop(); });
    function wo() { var f = wp.querySelector("iframe[data-src]"); wl = document.activeElement; wtop(); wp.hidden = false; ws.hidden = false; requestAnimationFrame(function () { wp.classList.add("on"); ws.classList.add("on"); });
      wb.setAttribute("aria-expanded", "true"); wp.querySelector(".tt-x").focus(); }
    function wc() { var f = wp.querySelector("iframe[data-src]"); if (f) f.removeAttribute("src"); setBig(false); if (box) box.hidden = true; wp.querySelectorAll(".wt-card").forEach(function (o) { o.classList.remove("on"); o.setAttribute("aria-pressed", "false"); }); wp.classList.remove("on"); ws.classList.remove("on"); wb.setAttribute("aria-expanded", "false");
      setTimeout(function () { wp.hidden = true; ws.hidden = true; }, 220); if (wl && wl.focus) wl.focus(); }
    wb.addEventListener("click", function () { wp.hidden ? wo() : wc(); });
    wp.querySelectorAll(".wt-card").forEach(function (b) { b.addEventListener("click", function () {
      var f = wp.querySelector("iframe[data-src]"); if (!f) return;
      f.setAttribute("data-src", b.getAttribute("data-src"));
      if (box) box.hidden = false; f.setAttribute("src", ytUrl(b.getAttribute("data-src")) + "&autoplay=1"); setBig(true);
      wp.querySelectorAll(".wt-card").forEach(function (o) { o.classList.toggle("on", o === b); o.setAttribute("aria-pressed", o === b ? "true" : "false"); });
      wp.scrollTo({top: 0, behavior: "smooth"});
    }); });
    wp.querySelector(".tt-x").addEventListener("click", wc);
    ws.addEventListener("click", wc);
    // Centre pop-up player (16:9, over a dimmed page): a clip in the list plays here; Esc, the X or a click outside closes it.
    var pop = document.getElementById("wt-pop"), rows = [].slice.call(wp.querySelectorAll("a.wt-card[data-src]")), cur = -1, pl = null;
    function pstop() { var f = pop.querySelector("iframe"), v = pop.querySelector("video"); f.removeAttribute("src"); f.hidden = true; v.pause(); v.removeAttribute("src"); v.load(); v.hidden = true; }
    function pplay(i) { if (!pop || !rows.length) return; cur = (i + rows.length) % rows.length; var r = rows[cur], k = r.getAttribute("data-kind"), src = r.getAttribute("data-src");
      pstop();
      if (k === "file" || k === "video") { var v = pop.querySelector("video"); v.hidden = false; v.src = src; var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); }
      else { var f = pop.querySelector("iframe"); f.hidden = false; f.src = src + (src.indexOf("?") < 0 ? "?" : "&") + "autoplay=1"; }
      var ex = pop.querySelector(".wt-ext"); ex.hidden = k === "yt" || k === "file"; ex.href = r.getAttribute("href"); ex.textContent = "Watch on " + r.getAttribute("data-site") + " \u2197";
      pop.querySelector(".wt-pt").textContent = r.querySelector(".wt-t").textContent; pop.querySelector(".wt-pn").textContent = (cur + 1) + " / " + rows.length;
      rows.forEach(function (o, k) { o.classList.toggle("on", k === cur); }); }
    function popen(i) { pl = document.activeElement; pop.hidden = false; requestAnimationFrame(function () { pop.classList.add("on"); }); pplay(i); pop.querySelector(".wt-px").focus(); }
    function pclose() { pop.classList.remove("on"); pstop(); rows.forEach(function (o) { o.classList.remove("on"); });
      setTimeout(function () { pop.hidden = true; }, 200); if (pl && pl.focus) pl.focus(); }
    if (pop) {
      rows.forEach(function (r, k) { r.addEventListener("click", function (e) { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); popen(k); }); });
      pop.querySelector(".wt-px").addEventListener("click", pclose);
      pop.addEventListener("click", function (e) { if (e.target === pop) pclose(); var d = e.target.getAttribute && e.target.getAttribute("data-d"); if (d) pplay(cur + +d); });
      document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !pop.hidden) { e.stopImmediatePropagation(); pclose(); } }, true);
    }
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !wp.hidden) wc(); });
  }

  // Phones and tablets: the side tabs stay hidden behind small golden arrows (styles: .st-arrow in style_extra.css).
  // The left arrow slides out GSL Spotlight and GSL NEXUS for a few seconds; the right one opens Trader tools itself.
  (function () {
    var tabs = [].slice.call(document.querySelectorAll(".tt-tab.wt-tab, .tt-tab.ow-tab")), timer = 0;
    if (!tabs.length) return;
    var b = document.createElement("button"); b.type = "button"; b.id = "st-open"; b.className = "st-arrow";
    b.setAttribute("aria-label", tabs.map(function (x) { return x.textContent.trim(); }).join(", "));
    b.setAttribute("aria-expanded", "false"); tabs[0].parentNode.insertBefore(b, tabs[0]);
    function set(on) { clearTimeout(timer); document.documentElement.classList.toggle("st-on", on); b.setAttribute("aria-expanded", String(on));
      if (on) timer = setTimeout(function () { set(tabs.indexOf(document.activeElement) > -1); }, 5000); }
    b.addEventListener("click", function () { set(b.getAttribute("aria-expanded") !== "true"); });
    document.addEventListener("click", function (e) {
      if (b.getAttribute("aria-expanded") !== "true" || b.contains(e.target)) return;
      if (tabs.some(function (x) { return x.contains(e.target); })) b.focus();   /* so closing the panel returns here */
      set(false); }, true);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && b.getAttribute("aria-expanded") === "true") { b.focus(); set(false); } });
  })();

  // Slide-out panel: closed by default; Esc, the close button or a click on the dimmed page closes it.
  var panel = document.getElementById("tt"), tab = document.getElementById("tt-open"), shade = document.getElementById("tt-shade");
  if (!panel || !tab) return;
  var last = null;
  function open() { last = document.activeElement; panel.hidden = false; shade.hidden = false; requestAnimationFrame(function () { panel.classList.add("on"); shade.classList.add("on"); });
    tab.setAttribute("aria-expanded", "true"); panel.querySelector(".tt-x").focus(); }
  function close() { panel.classList.remove("on"); shade.classList.remove("on"); tab.setAttribute("aria-expanded", "false");
    setTimeout(function () { panel.hidden = true; shade.hidden = true; }, 220); if (last && last.focus) last.focus(); }
  tab.addEventListener("click", function () { panel.hidden ? open() : close(); });
  panel.querySelector(".tt-x").addEventListener("click", close);
  shade.addEventListener("click", close);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !panel.hidden) close(); });
  document.querySelectorAll("[data-open-tools]").forEach(function (a) { a.addEventListener("click", function (e) {
    e.preventDefault(); open();
    var sec = a.getAttribute("data-open-tools"), d = sec && panel.querySelector('details[data-sec="' + sec + '"]');
    if (d) { d.open = true; setTimeout(function () { d.scrollIntoView({block: "start", behavior: "smooth"}); }, 240); }
  }); });
})();

/* article share: copy link (uses the phone's share sheet when there is one) */
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest(".sh[data-copy]");if(!b)return;var u=b.getAttribute("data-copy"),box=b.parentNode,ok=box.querySelector(".share-ok");
function done(){if(ok){ok.hidden=false;setTimeout(function(){ok.hidden=true},2000)}}
if(navigator.share&&matchMedia("(pointer:coarse)").matches){navigator.share({title:document.title,url:u}).catch(function(){});return}
if(navigator.clipboard){navigator.clipboard.writeText(u).then(done,function(){prompt("Copy this link:",u)})}else{prompt("Copy this link:",u)}});
