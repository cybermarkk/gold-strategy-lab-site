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

  function cost(box) {
    box.appendChild(el("p", "cnote", "What one round trip (open and close) costs you before the market moves. Use your broker's numbers; they differ a lot."));
    var cs = field(box, "Ounces per 1.00 lot", 100, "1", "Broker contract size");
    var lt = field(box, "Lot size", 0.1, "0.01");
    var sp = field(box, "Spread (USD per oz)", 0.3, "0.01", "Ask minus bid, e.g. 2650.30 - 2650.00 = 0.30");
    var cm = field(box, "Commission per 1.00 lot, round trip (USD)", 7, "0.01", "0 for most spread-only accounts");
    var sl = field(box, "Slippage per side (USD per oz)", 0, "0.01", "Extra price you lose filling the order, each way");
    var n = field(box, "Trades per month", 20, "1");
    var oS = out(box, "Spread cost"), oC = out(box, "Commission"), oL = out(box, "Slippage"), oT = out(box, "Total per trade"), oB = out(box, "Move needed to break even"), oM = out(box, "Cost per month");
    function calc() {
      var oz = v(lt) * v(cs), s = v(sp) * oz, c = v(cm) * v(lt), l = 2 * v(sl) * oz, t = s + c + l;
      oS.textContent = usd(s); oC.textContent = usd(c); oL.textContent = usd(l); oT.textContent = usd(t);
      oB.textContent = oz > 0 && isFinite(t) ? "$" + num(t / oz, 2) + " per oz" : "-";
      oM.textContent = usd(t * v(n));
    }
    box.addEventListener("input", calc); calc();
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
  (function () {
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
    function wo() { var f = wp.querySelector("iframe[data-src]"); wl = document.activeElement; wp.hidden = false; ws.hidden = false; requestAnimationFrame(function () { wp.classList.add("on"); ws.classList.add("on"); });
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
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !wp.hidden) wc(); });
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
