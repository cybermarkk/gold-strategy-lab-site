/* Market sessions timeline: runs in the browser, fetches no data. */
(function () {
var OPEN_MIN = 480, CLOSE_MIN = 1020, FMT = {};
function fmtFor(tz) {
  if (!FMT[tz]) FMT[tz] = new Intl.DateTimeFormat("en-GB", {timeZone: tz, weekday: "short", hour: "2-digit",
    minute: "2-digit", second: "2-digit", hourCycle: "h23"});
  return FMT[tz];
}
function localParts(ms, tz) {
  var p = fmtFor(tz).formatToParts(new Date(ms)), o = {};
  p.forEach(function (x) { o[x.type] = x.value; });
  return {wd: o.weekday, h: +o.hour, m: +o.minute, s: +o.second};
}
function inHours(ms, tz) { var l = localParts(ms, tz), m = l.h * 60 + l.m + l.s / 60; return m >= OPEN_MIN && m < CLOSE_MIN; }
function sessionOpen(ms, tz) { var l = localParts(ms, tz); return l.wd !== "Sat" && l.wd !== "Sun" && inHours(ms, tz); }
function nextChange(ms, tz) {
  var cur = sessionOpen(ms, tz), t = ms;
  for (var i = 0; i < 2100; i++) { t += 300000; if (sessionOpen(t, tz) !== cur) return {open: cur, at: t}; }
  return {open: cur, at: null};
}
function hm(msLeft) { var m = Math.max(0, Math.round(msLeft / 60000)), h = Math.floor(m / 60); return h + "h " + ("0" + (m % 60)).slice(-2) + "m"; }
function pad(n) { return ("0" + n).slice(-2); }
function nyOffset(ms) {                       /* New York hours from UTC (-5 or -4) */
  var ny = localParts(ms, "America/New_York"), u = new Date(ms), off = ((ny.h - u.getUTCHours()) + 48) % 24;
  return off > 12 ? off - 24 : off;
}
function killzone(ms, range) {
  var a = range.split("-"), s = +a[0], e = +a[1], off = nyOffset(ms), ny = localParts(ms, "America/New_York");
  var sh = ((s - off + 8) % 24 + 24) % 24, eh = ((e - off + 8) % 24 + 24) % 24, nyh = ny.h + ny.m / 60;
  return {pht: pad(sh) + ":00-" + pad(eh) + ":00", active: ny.wd !== "Sat" && ny.wd !== "Sun" && nyh >= s && nyh < e,
          u0: ((s - off) % 24 + 24) % 24, u1: ((e - off) % 24 + 24) % 24 || 24};
}
function segs(a, b, e1, e2) {                 /* draw [a,b) hours of a 24h track, splitting at midnight */
  function set(el, x, y) { if (x === null) { el.style.display = "none"; return; } el.style.display = "block"; el.style.left = (x / 24 * 100) + "%"; el.style.width = ((y - x) / 24 * 100) + "%"; }
  if (b > a) { set(e1, a, b); set(e2, null); } else { set(e1, a, 24); set(e2, 0, b); }
}
function utcRuns(ms, tz) {                    /* UTC hour ranges of today's open hours for this city (weekday hours), 1 or 2 runs */
  var n = new Date(ms), d0 = Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate()), runs = [], st = null;
  for (var i = 0; i <= 288; i++) {
    var on = i < 288 && inHours(d0 + i * 300000, tz);
    if (on && st === null) st = i; else if (!on && st !== null) { runs.push([st / 12, i / 12]); st = null; }
  }
  return runs;
}
var nextCache = {};
function tick() {
  var now = Date.now(), d = new Date(now);
  document.getElementById("utc").firstChild.nodeValue = pad(d.getUTCHours()) + ":" + pad(d.getUTCMinutes()) + ":" + pad(d.getUTCSeconds());
  document.getElementById("utcd").textContent = "UTC \u00b7 " + d.toISOString().slice(0, 10);
  var pct = ((d.getUTCHours() * 60 + d.getUTCMinutes()) / 1440 * 100) + "%";
  document.querySelectorAll(".ss-row").forEach(function (el) {
    var tz = el.getAttribute("data-tz"), open = sessionOpen(now, tz), nc = nextCache[tz];
    if (!nc || nc.open !== open || (nc.at && nc.at < now)) nc = nextCache[tz] = nextChange(now, tz);
    var l = localParts(now, tz);
    el.classList.toggle("open", open); el.classList.toggle("closed", !open);
    el.querySelector(".pill").textContent = open ? "OPEN" : "CLOSED";
    el.querySelector(".st").textContent = nc.at ? (open ? "closes in " : "opens in ") + hm(nc.at - now) : "";
    el.querySelector(".lt").textContent = "Local " + l.wd + " " + pad(l.h) + ":" + pad(l.m);
    var runs = utcRuns(now, tz), s = el.querySelectorAll(".ss-track em");
    [0, 1].forEach(function (q) { var r = runs[q], e = s[q];
      if (r) { e.style.display = "block"; e.style.left = (r[0] / 24 * 100) + "%"; e.style.width = ((r[1] - r[0]) / 24 * 100) + "%"; } else e.style.display = "none"; });
    var k = killzone(now, el.getAttribute("data-kz"));
    segs(k.u0, k.u1, s[2], s[3]);
    el.querySelector(".ss-kz span").textContent = k.pht + " PHT" + (k.active ? " \u00b7 ACTIVE" : "");
    el.classList.toggle("kzon", k.active);
    el.querySelector(".nowm").style.left = pct;
  });
}
tick(); setInterval(tick, 1000);
})();
