/* Market sessions card: runs in the browser, fetches no data. */
(function(){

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
function sessionOpen(ms, tz) {
  var l = localParts(ms, tz), mins = l.h * 60 + l.m + l.s / 60;
  return l.wd !== "Sat" && l.wd !== "Sun" && mins >= OPEN_MIN && mins < CLOSE_MIN;
}
function nextChange(ms, tz) {
  var cur = sessionOpen(ms, tz), t = ms;
  for (var i = 0; i < 2100; i++) { t += 300000; if (sessionOpen(t, tz) !== cur) return {open: cur, at: t}; }
  return {open: cur, at: null};
}
function hm(msLeft) {
  var m = Math.max(0, Math.round(msLeft / 60000)), h = Math.floor(m / 60);
  return h + "h " + ("0" + (m % 60)).slice(-2) + "m";
}


function killzone(ms, range) {
  var a = range.split("-"), s = +a[0], e = +a[1];
  var ny = localParts(ms, "America/New_York"), u = new Date(ms);
  var off = ((ny.h - u.getUTCHours()) + 48) % 24; if (off > 12) off -= 24;      /* New York offset from UTC */
  var sh = ((s - off + 8) % 24 + 24) % 24, eh = ((e - off + 8) % 24 + 24) % 24;  /* to PHT (UTC+8) */
  var nyh = ny.h + ny.m / 60, on = ny.wd !== "Sat" && ny.wd !== "Sun" && nyh >= s && nyh < e;
  function p(h) { return ("0" + h).slice(-2) + ":00"; }
  return {pht: p(sh) + "-" + p(eh), active: on};
}
var nextCache = {};
function pad(n) { return ("0" + n).slice(-2); }
function tick() {
  var now = Date.now(), d = new Date(now);
  document.getElementById("utc").firstChild.nodeValue =
    pad(d.getUTCHours()) + ":" + pad(d.getUTCMinutes()) + ":" + pad(d.getUTCSeconds());
  document.getElementById("utcd").textContent = "UTC \u00b7 " + d.toISOString().slice(0, 10);
  document.querySelectorAll(".ss-c").forEach(function (el) {
    var tz = el.getAttribute("data-tz"), open = sessionOpen(now, tz), nc = nextCache[tz];
    if (!nc || nc.open !== open || (nc.at && nc.at < now)) nc = nextCache[tz] = nextChange(now, tz);
    var l = localParts(now, tz);
    el.classList.toggle("open", open); el.classList.toggle("closed", !open);
    el.querySelector(".st").textContent = (open ? "Open" : "Closed") + (nc.at ? " \u00b7 " + (open ? "closes in " : "opens in ") + hm(nc.at - now) : "");
    var kz = el.getAttribute("data-kz");
    if (kz) { var k = killzone(now, kz); el.querySelector(".kz span").textContent = k.pht + " PHT" + (k.active ? " \u00b7 ACTIVE" : ""); el.classList.toggle("kzon", k.active); }
    el.querySelector(".lt").textContent = "Local " + l.wd + " " + pad(l.h) + ":" + pad(l.m);
  });
}
tick(); setInterval(tick, 1000);

})();
