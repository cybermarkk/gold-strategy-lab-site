/* LIVE page (live.html): gold console around the TradingView chart.
   Chart, price and technical meter are TradingView widgets. Market hours, candle countdown, sessions and
   red news are worked out in the browser (red news from assets/rednews.json).
   Spot gold trades Sunday 18:00 to Friday 17:00 New York time, with a daily break 17:00-18:00. */
(function () {
"use strict";
var root = document.getElementById("lx"); if (!root) return;
var SYM = "OANDA:XAUUSD", NY = "America/New_York", MIN = 60000, DAY = 864e5, KEY = "gsl-lx";
var STUDY = {
  ma20: {id: "MASimple@tv-basicstudies", inputs: {length: 20}},
  ma50: {id: "MASimple@tv-basicstudies", inputs: {length: 50}},
  ma200: {id: "MASimple@tv-basicstudies", inputs: {length: 200}},
  bb: {id: "BB@tv-basicstudies", inputs: {length: 20}},
  rsi: {id: "RSI@tv-basicstudies", inputs: {length: 14}},
  macd: {id: "MACD@tv-basicstudies", inputs: {"fast length": 12}}   /* without an input the chart never loads */
};
function $(s) { return root.querySelector(s); }
function $$(s) { return Array.prototype.slice.call(root.querySelectorAll(s)); }
var W = {}; $$("#lx-words [data-k]").forEach(function (e) { W[e.getAttribute("data-k")] = e.textContent; });
var V = {}; $$("[data-v]").forEach(function (e) { V[e.getAttribute("data-v")] = e; });
function put(k, t) { if (V[k] && V[k].textContent !== t) V[k].textContent = t; }
function ring(k, f) { var r = $('[data-ring="' + k + '"]'); if (r) r.style.strokeDashoffset = (100 - Math.max(0, Math.min(1, f)) * 100).toFixed(2); }
function tfName() { return $('[data-tf="' + S.tf + '"]').textContent; }

/* ---- language and time zone for the widgets ---- */
var LANG = (document.documentElement.lang || "en").slice(0, 2);
var TVL = {en: "en", fr: "fr", es: "es", ar: "ar_AE", pt: "br", id: "id", tr: "tr", ru: "ru"}[LANG] || "en";
var LOC = LANG === "en" ? "en-GB" : (LANG === "tl" ? "fil" : LANG) + "-u-nu-latn";
var myTz = "Etc/UTC", TZS = " Africa/Cairo Africa/Casablanca Africa/Johannesburg Africa/Lagos Africa/Nairobi America/Argentina/Buenos_Aires America/Bogota America/Chicago America/Denver America/Los_Angeles America/Mexico_City America/New_York America/Phoenix America/Sao_Paulo America/Toronto America/Vancouver Asia/Bahrain Asia/Bangkok Asia/Colombo Asia/Dhaka Asia/Dubai Asia/Ho_Chi_Minh Asia/Hong_Kong Asia/Jakarta Asia/Jerusalem Asia/Karachi Asia/Kathmandu Asia/Kolkata Asia/Kuwait Asia/Manila Asia/Qatar Asia/Riyadh Asia/Seoul Asia/Shanghai Asia/Singapore Asia/Taipei Asia/Tehran Asia/Tokyo Australia/Adelaide Australia/Brisbane Australia/Perth Australia/Sydney Europe/Amsterdam Europe/Athens Europe/Berlin Europe/Brussels Europe/Bucharest Europe/Dublin Europe/Helsinki Europe/Istanbul Europe/Lisbon Europe/London Europe/Madrid Europe/Moscow Europe/Oslo Europe/Paris Europe/Rome Europe/Stockholm Europe/Vienna Europe/Warsaw Europe/Zurich Pacific/Auckland ";
try { var z = Intl.DateTimeFormat().resolvedOptions().timeZone; if (z === "Asia/Calcutta") z = "Asia/Kolkata"; if (TZS.indexOf(" " + z + " ") >= 0) myTz = z; } catch (e) {}

/* ---- saved choices ---- */
var S = {tf: "15", st: "1", ind: ["ma20"], draw: false};
try {
  var o = JSON.parse(localStorage.getItem(KEY) || "{}");
  if (["1", "5", "15", "30", "60", "240", "D"].indexOf(o.tf) >= 0) S.tf = o.tf;
  if (["1", "8", "2"].indexOf(o.st) >= 0) S.st = o.st;
  if (Array.isArray(o.ind)) S.ind = o.ind.filter(function (i) { return STUDY.hasOwnProperty(i); });
  S.draw = !!o.draw;
} catch (e) {}
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

/* ---- TradingView widgets ---- */
function widget(box, name, cfg) {
  var c = document.createElement("div"), i = document.createElement("div"), s = document.createElement("script");
  var css = name === "symbol-info" ? "width:100%" : "height:100%;width:100%";      /* the price panel sets its own height */
  c.className = "tradingview-widget-container"; c.style.cssText = css;
  i.className = "tradingview-widget-container__widget"; i.style.cssText = css;
  s.src = "https://s3.tradingview.com/external-embedding/embed-widget-" + name + ".js"; s.async = true; s.type = "text/javascript";
  s.textContent = JSON.stringify(cfg);
  c.appendChild(i); c.appendChild(s);
  Array.prototype.slice.call(box.children).forEach(function (e) { if (!e.matches(".lx-load,.lx-guard")) box.removeChild(e); });
  box.appendChild(c);
}
/* our own candle colours: gold up, silver-blue down. Only TradingView's tv.js loader takes them, so the chart uses it;
   if tv.js cannot load, the plain embed (standard colours) is shown instead. */
var UP = "#f0c24e", DN = "#7d95ba", TV = null;
var COLORS = {"mainSeriesProperties.lineStyle.colorType": "solid", "mainSeriesProperties.lineStyle.color": UP};
["candleStyle", "haStyle"].forEach(function (k) {
  ["upColor", "borderUpColor", "wickUpColor"].forEach(function (n) { COLORS["mainSeriesProperties." + k + "." + n] = UP; });
  ["downColor", "borderDownColor", "wickDownColor"].forEach(function (n) { COLORS["mainSeriesProperties." + k + "." + n] = DN; });
});
function tvjs() {
  if (!TV) TV = new Promise(function (ok, no) {
    var s = document.createElement("script"); s.src = "https://s3.tradingview.com/tv.js"; s.async = true;
    s.onload = function () { window.TradingView && window.TradingView.widget ? ok() : no(); }; s.onerror = no;
    document.head.appendChild(s);
  });
  return TV;
}
var drawNo = 0;
function chart() {
  var box = $("#lv-chart"), n = ++drawNo;
  var cfg = {autosize: true, symbol: SYM, interval: S.tf, timezone: myTz, theme: "dark", style: S.st, locale: TVL,
    backgroundColor: "#0a0d13", gridColor: "rgba(227,187,85,0.07)", hide_top_toolbar: true, hide_side_toolbar: !S.draw, hide_legend: false,
    hide_volume: true, allow_symbol_change: false, save_image: true, withdateranges: false, calendar: false, details: false,
    studies: S.ind.map(function (k) { return STUDY[k]; }), support_host: "https://www.tradingview.com"};
  tvjs().then(function () {
    if (n !== drawNo) return;                                   /* a newer click already draws its own chart */
    Array.prototype.slice.call(box.children).forEach(function (e) { if (!e.matches(".lx-load,.lx-guard")) box.removeChild(e); });
    var d = document.createElement("div"); d.id = "lv-tv" + n; d.style.cssText = "height:100%;width:100%"; box.appendChild(d);
    cfg.container_id = d.id; cfg.useWidgetHost = true; cfg.overrides = COLORS;
    new window.TradingView.widget(cfg);
  }).catch(function () { if (n === drawNo) widget(box, "advanced-chart", cfg); });
}
function meter() {
  put("tm", tfName());
  var box = $('[data-widget="technical-analysis"]'); if (!box.getAttribute("data-on")) return;
  widget(box, "technical-analysis", {interval: {"1": "1m", "5": "5m", "15": "15m", "30": "30m", "60": "1h", "240": "4h", D: "1D"}[S.tf], width: "100%", height: "100%",
    isTransparent: true, symbol: SYM, showIntervalTabs: false, displayMode: "single", locale: TVL, colorTheme: "dark"});
}
function load(box) {
  if (box.getAttribute("data-on")) return; box.setAttribute("data-on", "1");
  var n = box.getAttribute("data-widget");
  if (n === "symbol-info") widget.apply(null, window.innerWidth < 700 ? [box, "single-quote", {symbol: SYM, width: "100%", locale: TVL, colorTheme: "dark", isTransparent: true}] : [box, n, {symbol: SYM, width: "100%", locale: TVL, colorTheme: "dark", isTransparent: true}]);
  else meter();
}

/* ---- buttons ---- */
function paint() {
  $$("[data-tf]").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-tf") === S.tf); });
  $$("[data-st]").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-st") === S.st); });
  $$("[data-in]").forEach(function (b) { b.setAttribute("aria-pressed", S.ind.indexOf(b.getAttribute("data-in")) >= 0); });
  $("[data-draw]").setAttribute("aria-pressed", S.draw); slide();
}
/* the gold highlight behind the chosen timeframe and chart type */
function slide() {
  $$(".lx-seg").forEach(function (g) {
    var b = g.querySelector("[aria-pressed=true]"), t = g.querySelector(".lx-thumb"); if (!b || !b.offsetWidth) return;
    if (!t) { t = document.createElement("i"); t.className = "lx-thumb"; t.setAttribute("aria-hidden", "true"); g.insertBefore(t, g.firstChild); g.classList.add("has-thumb"); }
    t.style.width = b.offsetWidth + "px"; t.style.transform = "translateX(" + b.offsetLeft + "px)";
  });
}
window.addEventListener("resize", slide);
/* The chart sleeps behind a clear cover, so the mouse wheel and a finger scroll the page. A click or tap wakes it.
   It goes back to sleep when the mouse leaves the chart panel, or when the page is scrolled or touched elsewhere. */
var cbox = $("#lv-chart"), term = cbox.closest(".lx-term"), guard = $(".lx-guard"), awake = false, wokeY = 0;
function big() { return !!document.fullscreenElement || term.classList.contains("lx-max"); }
function inChart(a) { return a && a.tagName === "IFRAME" && cbox.contains(a); }
function wake(on) {
  on = on || big(); if (on === awake) return;
  awake = on; wokeY = window.scrollY; cbox.classList.toggle("on", on);
  var f = cbox.querySelector("iframe"); if (on) { if (f) f.focus({preventScroll: true}); } else if (inChart(document.activeElement)) document.activeElement.blur();
}
guard.addEventListener("click", function () { wake(true); });
term.addEventListener("pointerleave", function (e) { if (e.pointerType !== "touch") wake(false); });
document.addEventListener("pointerdown", function (e) { if (!term.contains(e.target)) wake(false); });
window.addEventListener("scroll", function () { if (awake && Math.abs(window.scrollY - wokeY) > 90) wake(false); }, {passive: true});
document.addEventListener("fullscreenchange", function () { wake(big()); });
new MutationObserver(function () { wake(big()); }).observe(term, {attributes: true, attributeFilter: ["class"]});
window.addEventListener("blur", function () { setTimeout(function () { if (!awake && inChart(document.activeElement)) document.activeElement.blur(); }, 0); });
if (document.fonts && document.fonts.ready) document.fonts.ready.then(slide);
/* soft light that follows the mouse over the small panels */
if (window.matchMedia("(hover:hover)").matches) $$(".lx-tile,.lx-box").forEach(function (c) {
  var g = document.createElement("i"); g.className = "lx-glow"; g.setAttribute("aria-hidden", "true"); c.appendChild(g);
  c.addEventListener("pointermove", function (e) { var r = c.getBoundingClientRect(); g.style.setProperty("--mx", e.clientX - r.left + "px"); g.style.setProperty("--my", e.clientY - r.top + "px"); });
});
/* one moving average at a time: TradingView draws them all in the same colour */
function toggle(k) {
  var had = S.ind.indexOf(k) >= 0;
  S.ind = S.ind.filter(function (i) { return i !== k && !(/^ma\d/.test(k) && /^ma\d/.test(i)); });
  if (!had) S.ind.push(k);
}
var wait; function redraw() { save(); paint(); tick(); clearTimeout(wait); wait = setTimeout(chart, 250); }
root.addEventListener("click", function (e) {
  var b = e.target.closest("button"), k; if (!b) return;
  if (b.hasAttribute("data-tf")) { k = b.getAttribute("data-tf"); if (S.tf !== k) { S.tf = k; redraw(); meter(); } }
  else if (b.hasAttribute("data-st")) { k = b.getAttribute("data-st"); if (S.st !== k) { S.st = k; redraw(); } }
  else if (b.hasAttribute("data-in")) { toggle(b.getAttribute("data-in")); redraw(); }
  else if (b.hasAttribute("data-draw")) { S.draw = !S.draw; redraw(); }
  else if (b.hasAttribute("data-lv-fs")) full();
});
function full() {
  var t = $("#lx-term");
  if (document.fullscreenElement) document.exitFullscreen();
  else if (t.requestFullscreen) t.requestFullscreen();
  else { t.classList.toggle("lx-max"); document.documentElement.classList.toggle("lx-lock", t.classList.contains("lx-max")); }   /* iPhone */
}

/* ---- time ---- */
var fmts = {};
function parts(ms, tz) {
  var f = fmts[tz] || (fmts[tz] = new Intl.DateTimeFormat("en-GB", {timeZone: tz, year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", hourCycle: "h23"})), r = {};
  f.formatToParts(new Date(ms)).forEach(function (p) { r[p.type] = +p.value; }); return r;
}
/* The moment when the clock in tz shows this date and hour. Days may overflow. */
function at(tz, y, m, d, h) {
  var want = Date.UTC(y, m - 1, d, h), t = want, i, p;
  for (i = 0; i < 3; i++) { p = parts(t, tz); t += want - Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute); }
  return t;
}
/* No trading: weekends, New Year's Day and (where kept) Christmas Day. Same rule as the home page clock. */
function off(d, xmas) { var w = d.getUTCDay(), m = d.getUTCMonth() + 1, n = d.getUTCDate(); return w === 0 || w === 6 || (m === 1 && n === 1) || (xmas && m === 12 && n === 25); }
/* Gold trading day that is open now or opens next: [18:00 New York the evening before, 17:00]. */
function goldDay(now) {
  var p = parts(now, NY);
  for (var i = 0; i < 12; i++) {
    if (off(new Date(Date.UTC(p.year, p.month - 1, p.day + i)), 1)) continue;
    var c = at(NY, p.year, p.month, p.day + i, 17); if (c > now) return [at(NY, p.year, p.month, p.day + i - 1, 18), c];
  }
}
var CITY = {sydney: ["Australia/Sydney", 1], tokyo: ["Asia/Tokyo", 0], london: ["Europe/London", 1], newyork: [NY, 1]};
function windows(tz, xmas, from, to) {      /* 08:00 to 17:00 local time, on trading days, touching from..to */
  var p = parts(from, tz), out = [];
  for (var i = -1; i < 9; i++) {
    var d = new Date(Date.UTC(p.year, p.month - 1, p.day + i)); if (off(d, xmas)) continue;
    var a = at(tz, p.year, p.month, p.day + i, 8), b = at(tz, p.year, p.month, p.day + i, 17);
    if (b > from && a < to) out.push([a, b]);
  }
  return out;
}
function p2(n) { return ("0" + n).slice(-2); }
function left(ms) { var m = Math.ceil(ms / MIN); return m < 60 ? m + "m" : m < 1440 ? Math.floor(m / 60) + "h " + p2(m % 60) + "m" : Math.floor(m / 1440) + "d " + Math.floor(m % 1440 / 60) + "h"; }
function secs(ms) { var s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600); return (h ? h + ":" + p2(Math.floor(s % 3600 / 60)) : Math.floor(s / 60)) + ":" + p2(s % 60); }
/* The candle open now: [start, end]. 4H candles start at 18:00 New York; the last one of the day is cut at 17:00. */
function candle(now, tf, g) {
  if (tf === "D") return g;
  var len = +tf * MIN, z0 = tf === "240" ? g[0] : 0, s = z0 + Math.floor((now - z0) / len) * len;
  return [s, Math.min(s + len, g[1])];
}

var last = null, news = null, names = {}; $$("[data-city]").forEach(function (r) { names[r.getAttribute("data-city")] = r.querySelector(".n").textContent; });
function tick() {
  var now = Date.now(), g = goldDay(now), open = now >= g[0];
  root.classList.toggle("is-open", open); root.classList.toggle("is-closed", !open);
  put("mk", open ? W.open : W.closed); put("mk2", (open ? W.closes : W.opens) + " " + left((open ? g[1] : g[0]) - now));
  ring("mk", open ? (now - g[0]) / (g[1] - g[0]) : 0);
  var ct = V.cd.closest(".lx-tile"), c = open && candle(now, S.tf, g);
  ct.classList.toggle("warm", !!c && c[1] - now <= Math.min(MIN, (c[1] - c[0]) / 6));
  if (c && last && last[0] === S.tf && c[0] > last[1]) { ct.classList.add("fresh"); setTimeout(function () { ct.classList.remove("fresh"); }, 1000); }
  last = c ? [S.tf, c[0]] : null;
  if (open) { put("cd", secs(c[1] - now)); ring("cd", (now - c[0]) / (c[1] - c[0])); put("cd2", tfName() + " " + W.cndl); }
  else { put("cd", "--"); ring("cd", 0); put("cd2", W.closed); }
  if (news) {
    var n = news.filter(function (e) { return e.at > now; })[0];
    V.nw.closest(".lx-tile").classList.toggle("soon", !!n && n.at - now <= 60 * MIN);
    if (n) {
      put("nw", left(n.at - now)); ring("nw", 1 - (n.at - now) / (14 * DAY));
      put("nw2", n.t + " \u00b7 " + new Intl.DateTimeFormat(LOC, {weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23"}).format(new Date(n.at)));
    } else { put("nw", "--"); put("nw2", W.nonews); ring("nw", 0); }
  }
  put("clk", W.your + " " + new Intl.DateTimeFormat("en-GB", {hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23"}).format(new Date(now)));
}
/* the next six red-news releases */
function coming() {
  var ul = $("[data-list]"), now = Date.now(); if (!news) return; ul.textContent = "";
  news.filter(function (e) { return e.at > now; }).slice(0, 6).forEach(function (e) {
    var li = document.createElement("li"), d = new Date(e.at);
    [["d", new Intl.DateTimeFormat(LOC, {day: "2-digit"}).format(d)], ["m", new Intl.DateTimeFormat(LOC, {month: "short"}).format(d)], ["t", e.t],
     ["h", new Intl.DateTimeFormat(LOC, {weekday: "long"}).format(d) + " \u00b7 " + new Intl.DateTimeFormat("en-GB", {hour: "2-digit", minute: "2-digit", hourCycle: "h23"}).format(d)], ["c", left(e.at - now)]]
      .forEach(function (x) { var s = document.createElement("span"); s.className = x[0]; s.textContent = x[1]; li.appendChild(s); });
    ul.appendChild(li);
  });
  if (!ul.children.length) { var n = document.createElement("li"); n.textContent = W.nonews; ul.appendChild(n); }
}
/* 24-hour strip, midnight to midnight on the visitor's own clock */
function strip() {
  var now = Date.now(), d0 = new Date(now), d1; d0.setHours(0, 0, 0, 0); d1 = new Date(d0); d1.setDate(d1.getDate() + 1);
  var a = d0.getTime(), b = d1.getTime(), on = [], up = null;
  Object.keys(CITY).forEach(function (k) {
    var row = $('[data-city="' + k + '"]'), t = row.querySelector(".t"), all = windows(CITY[k][0], CITY[k][1], a, b + 7 * DAY);
    var cur = all.filter(function (w) { return now >= w[0] && now < w[1]; })[0], nx = all.filter(function (w) { return w[0] > now; })[0];
    t.textContent = "";
    all.forEach(function (w) {
      if (w[0] >= b) return;
      var i = document.createElement("i"), l = Math.max(w[0], a), r = Math.min(w[1], b);
      i.style.insetInlineStart = ((l - a) / (b - a) * 100).toFixed(3) + "%"; i.style.width = ((r - l) / (b - a) * 100).toFixed(3) + "%";
      i.className = w === cur ? "on" : w[1] <= now ? "past" : ""; t.appendChild(i);
    });
    row.classList.toggle("on", !!cur);
    row.querySelector(".x").textContent = cur ? W.closes + " " + left(cur[1] - now) : nx ? W.opens + " " + left(nx[0] - now) : "";
    if (cur) on.push([k, cur]); if (nx && (!up || nx[0] < up[1])) up = [k, nx[0]];
  });
  put("ss", on.length ? on.map(function (x) { return names[x[0]]; }).join(" + ") : W.none);
  put("ss2", up ? names[up[0]] + ": " + W.opens.toLowerCase() + " " + left(up[1] - now) : "");
  if (on.length) { var e = on.reduce(function (m, x) { return x[1][1] < m[1][1] ? x : m; }); ring("ss", (now - e[1][0]) / (e[1][1] - e[1][0])); } else ring("ss", 0);
  root.style.setProperty("--now", ((now - a) / (b - a)).toFixed(5));
}
for (var i = 0; i <= 24; i += 3) { var h = document.createElement("span"); h.textContent = p2(i % 24); h.style.insetInlineStart = (i / 24 * 100) + "%"; $("[data-hrs]").appendChild(h); }

fetch(root.getAttribute("data-news")).then(function (r) { return r.json(); }).then(function (d) {
  news = d.events.map(function (e) { return {at: new Date(e.u).getTime(), t: e.t}; }).sort(function (a, b) { return a.at - b.at; }); tick(); coming();
}).catch(function () { put("nw2", W.nonews); });

paint(); tick(); strip(); chart(); put("tm", tfName());
setInterval(function () { if (!document.hidden) tick(); }, 1000); setInterval(function () { strip(); coming(); }, 20000);
document.addEventListener("visibilitychange", function () { if (!document.hidden) { tick(); strip(); } });
var boxes = $$("[data-widget]");
if ("IntersectionObserver" in window) {
  var ob = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { ob.unobserve(e.target); load(e.target); } }); }, {rootMargin: "300px"});
  boxes.forEach(function (b) { ob.observe(b); });
} else boxes.forEach(load);
})();
