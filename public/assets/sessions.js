/* Market sessions: 24-hour dial, city cards, killzones. Runs in the browser, fetches no data. Same rules as the Trader Tools app. */
(function () {
"use strict";
var root = document.getElementById("ms"); if (!root) return;
var NY = "America/New_York", LDN = "Europe/London", MIN = 60000, KEY = "gsl_sessions_zone";
var CITIES = [["Sydney", "Australia/Sydney", "au", 1], ["Tokyo", "Asia/Tokyo", "jp", 0], ["London", LDN, "uk", 1], ["New York", NY, "us", 1]];
var ZONES = [["Argentina","","America/Argentina/Buenos_Aires"],["Australia","Adelaide","Australia/Adelaide"],["Australia","Brisbane","Australia/Brisbane"],["Australia","Perth","Australia/Perth"],["Australia","Sydney, Melbourne","Australia/Sydney"],["Austria","","Europe/Vienna"],["Bahrain","","Asia/Bahrain"],["Bangladesh","","Asia/Dhaka"],["Belgium","","Europe/Brussels"],["Brazil","Manaus","America/Manaus"],["Brazil","Sao Paulo, Rio","America/Sao_Paulo"],["Canada","Calgary, Edmonton","America/Edmonton"],["Canada","Halifax","America/Halifax"],["Canada","Toronto, Montreal","America/Toronto"],["Canada","Vancouver","America/Vancouver"],["Canada","Winnipeg","America/Winnipeg"],["Chile","","America/Santiago"],["China","","Asia/Shanghai"],["Colombia","","America/Bogota"],["Czechia","","Europe/Prague"],["Denmark","","Europe/Copenhagen"],["Egypt","","Africa/Cairo"],["Finland","","Europe/Helsinki"],["France","","Europe/Paris"],["Germany","","Europe/Berlin"],["Ghana","","Africa/Accra"],["Greece","","Europe/Athens"],["Hong Kong","","Asia/Hong_Kong"],["India","","Asia/Kolkata"],["Indonesia","Bali, Makassar","Asia/Makassar"],["Indonesia","Jakarta","Asia/Jakarta"],["Indonesia","Jayapura","Asia/Jayapura"],["Iraq","","Asia/Baghdad"],["Ireland","","Europe/Dublin"],["Israel","","Asia/Jerusalem"],["Italy","","Europe/Rome"],["Japan","","Asia/Tokyo"],["Jordan","","Asia/Amman"],["Kenya","","Africa/Nairobi"],["Kuwait","","Asia/Kuwait"],["Lebanon","","Asia/Beirut"],["Malaysia","","Asia/Kuala_Lumpur"],["Mexico","Mexico City","America/Mexico_City"],["Mexico","Tijuana","America/Tijuana"],["Morocco","","Africa/Casablanca"],["Nepal","","Asia/Kathmandu"],["Netherlands","","Europe/Amsterdam"],["New Zealand","","Pacific/Auckland"],["Nigeria","","Africa/Lagos"],["Norway","","Europe/Oslo"],["Oman","","Asia/Muscat"],["Pakistan","","Asia/Karachi"],["Peru","","America/Lima"],["Philippines","","Asia/Manila"],["Poland","","Europe/Warsaw"],["Portugal","","Europe/Lisbon"],["Qatar","","Asia/Qatar"],["Romania","","Europe/Bucharest"],["Russia","Moscow","Europe/Moscow"],["Russia","Novosibirsk","Asia/Novosibirsk"],["Russia","Vladivostok","Asia/Vladivostok"],["Russia","Yekaterinburg","Asia/Yekaterinburg"],["Saudi Arabia","","Asia/Riyadh"],["Singapore","","Asia/Singapore"],["South Africa","","Africa/Johannesburg"],["South Korea","","Asia/Seoul"],["Spain","","Europe/Madrid"],["Sri Lanka","","Asia/Colombo"],["Sweden","","Europe/Stockholm"],["Switzerland","","Europe/Zurich"],["Taiwan","","Asia/Taipei"],["Tanzania","","Africa/Dar_es_Salaam"],["Thailand","","Asia/Bangkok"],["Turkey","","Europe/Istanbul"],["Ukraine","","Europe/Kyiv"],["United Arab Emirates","Dubai, Abu Dhabi","Asia/Dubai"],["United Kingdom","","Europe/London"],["United States","Alaska","America/Anchorage"],["United States","Chicago, Dallas","America/Chicago"],["United States","Denver","America/Denver"],["United States","Hawaii","Pacific/Honolulu"],["United States","Los Angeles","America/Los_Angeles"],["United States","New York, Miami","America/New_York"],["United States","Phoenix","America/Phoenix"],["Uzbekistan","","Asia/Tashkent"],["Vietnam","","Asia/Ho_Chi_Minh"]];
var fmts = {};
function parts(ms, tz) {
  var f = fmts[tz] || (fmts[tz] = new Intl.DateTimeFormat("en-GB", {timeZone: tz, year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", hourCycle: "h23"})), o = {};
  f.formatToParts(new Date(ms)).forEach(function (p) { o[p.type] = +p.value; });
  return o;
}
/* The moment when the clock in tz shows this date and hour. Days may overflow (day 0, day 32). */
function at(tz, y, m, d, h) {
  var want = Date.UTC(y, m - 1, d, h), t = want, i, p;
  for (i = 0; i < 3; i++) { p = parts(t, tz); t += want - Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute); }
  return t;
}
/* First window that has not ended. Weekends, New Year's Day and (where kept) Christmas Day are skipped. */
function next(now, tz, xmas, make) {
  var p = parts(now, tz);
  for (var i = 0; i < 12; i++) {
    var d = new Date(Date.UTC(p.year, p.month - 1, p.day + i)), w = d.getUTCDay(), m = d.getUTCMonth() + 1, n = d.getUTCDate();
    if (w === 0 || w === 6 || (m === 1 && n === 1) || (xmas && m === 12 && n === 25)) continue;
    var r = make(d.getUTCFullYear(), m, n);
    if (r[1] > now) return r;
  }
}
function session(now, c) { return next(now, c[1], c[3], function (y, m, d) { return [at(c[1], y, m, d, 8), at(c[1], y, m, d, 17)]; }); }
function ny(now, dayShift, from, to) { return next(now, NY, 1, function (y, m, d) { return [at(NY, y, m, d + dayShift, from), at(NY, y, m, d, to)]; }); }
function busiest(now) { return next(now, NY, 1, function (y, m, d) { return [Math.max(at(NY, y, m, d, 8), at(LDN, y, m, d, 8)), Math.min(at(NY, y, m, d, 17), at(LDN, y, m, d, 17))]; }); }
function holiday(now, c) { var p = parts(now, c[1]), w = new Date(Date.UTC(p.year, p.month - 1, p.day)).getUTCDay(); return w > 0 && w < 6 && ((p.month === 1 && p.day === 1) || (c[3] && p.month === 12 && p.day === 25)); }
function on(w, now) { return now >= w[0] && now < w[1]; }
function left(ms) {
  var m = Math.ceil(ms / MIN);
  return m < 60 ? m + "m" : m < 1440 ? Math.floor(m / 60) + "h " + ("0" + m % 60).slice(-2) + "m" : Math.floor(m / 1440) + "d " + Math.floor(m % 1440 / 60) + "h";
}
function known(z) { return z === "UTC" || z === "local" || ZONES.some(function (x) { return x[2] === z; }); }
var zone = "UTC";
try { var saved = localStorage.getItem(KEY); if (saved && known(saved)) zone = saved; } catch (e) {}
function tzOpt(tz) { return tz === "local" ? {} : {timeZone: tz}; }
function clock(ms, tz) {
  var o = tzOpt(tz || zone); o.hour = zone === "UTC" ? "2-digit" : "numeric"; o.minute = "2-digit"; if (zone === "UTC") o.hourCycle = "h23";
  return new Intl.DateTimeFormat(zone === "UTC" ? "en-GB" : undefined, o).format(new Date(ms));
}
function day(ms, tz) { var o = tzOpt(tz || zone); o.weekday = "short"; return new Intl.DateTimeFormat("en-GB", o).format(new Date(ms)); }
function label() { if (zone === "UTC") return "UTC"; if (zone === "local") return "Device time"; return ZONES.filter(function (x) { return x[2] === zone; })[0][0]; }
function span(w, now) { return (day(w[0]) === day(now) && w[0] - now < 864e5 ? "" : day(w[0]) + ", ") + clock(w[0]) + " - " + clock(w[1]); }

function esc(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
function star(x, y, r, n) { var p = []; for (var i = 0; i < n * 2; i++) { var a = -Math.PI / 2 + i * Math.PI / n, d = i % 2 ? r * .45 : r; p.push((x + d * Math.cos(a)).toFixed(1) + "," + (y + d * Math.sin(a)).toFixed(1)); } return '<polygon fill="#fff" points="' + p.join(" ") + '"/>'; }
var UNION = '<path fill="#012169" d="M0 0h100v100H0z"/><path stroke="#fff" stroke-width="20" d="M0 0l100 100M100 0L0 100"/><path class="ms-ruk" stroke="#C8102E" stroke-width="7" d="M0 0l100 100M100 0L0 100"/><path stroke="#fff" stroke-width="32" d="M50 0v100M0 50h100"/><path class="ms-ruk" stroke="#C8102E" stroke-width="18" d="M50 0v100M0 50h100"/>';
function stripes() { var s = '<path fill="#fff" d="M0 0h100v100H0z"/>', i, j; for (i = 0; i < 13; i += 2) s += '<rect y="' + (i * 100 / 13).toFixed(2) + '" width="100" height="7.7" class="ms-rus" fill="#B22234"/>'; s += '<path fill="#3C3B6E" d="M0 0h54v53.8H0z"/>'; for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) s += star(11 + j * 12.5 + (i % 2 ? 5 : 0), 9 + i * 12, 4.6, 5); return s; }
var ART = {uk: UNION, jp: '<path fill="#fff" d="M0 0h100v100H0z"/><circle cx="50" cy="50" r="27" class="ms-rjp" fill="#BC002D"/>', us: stripes(),
  au: '<path fill="#012169" d="M0 0h100v100H0z"/><svg x="4" y="8" width="46" height="46" viewBox="0 0 100 100">' + UNION + "</svg>" + star(28, 73, 12, 7) + star(72, 22, 7, 7) + star(88, 43, 7, 7) + star(58, 47, 7, 7) + star(72, 82, 8, 7) + star(79, 57, 4, 5)};
function flag(c, x, y, size) { return '<svg x="' + x + '" y="' + y + '" width="' + size + '" height="' + size + '" viewBox="0 0 100 100"><g clip-path="url(#ms-round)">' + ART[c] + '</g><circle cx="50" cy="50" r="48" fill="none" stroke="#C39A45" stroke-width="4"/></svg>'; }

function angle(ms) { var tz = zone === "local" ? undefined : zone, p; if (tz) p = parts(ms, tz); else { var d = new Date(ms); p = {hour: d.getHours(), minute: d.getMinutes()}; } return -Math.PI / 2 + (p.hour + p.minute / 60) / 12 * Math.PI; }
function pt(r, a) { return (200 + r * Math.cos(a)).toFixed(2) + " " + (200 + r * Math.sin(a)).toFixed(2); }
function dial(now) {
  var s = "", h, a;
  for (h = 0; h < 24; h++) {
    a = -Math.PI / 2 + h / 12 * Math.PI;
    if (h % 3 === 0) { var q = pt(188, a).split(" "); s += '<text x="' + q[0] + '" y="' + q[1] + '" class="' + (h % 6 ? "ms-h" : "ms-h ms-h6") + '">' + ("0" + h).slice(-2) + "</text>"; }
    else s += '<path class="ms-tick" d="M' + pt(184, a) + "L" + pt(190, a) + '"/>';
  }
  CITIES.forEach(function (c, i) {
    var w = session(now, c), r = 166 - i * 22.5, from = angle(w[0]), to = from + (w[1] - w[0]) / 864e5 * 2 * Math.PI, f = pt(r, from).split(" ");
    s += '<circle class="ms-ring" cx="200" cy="200" r="' + r + '"/><path class="ms-arc' + (on(w, now) ? " on" : "") + '" d="M' + pt(r, from) + "A" + r + " " + r + " 0 " + (to - from > Math.PI ? 1 : 0) + " 1 " + pt(r, to) + '"/>' + flag(c[2], f[0] - 11, f[1] - 11, 22);
  });
  a = angle(now);
  return s + '<path class="ms-hand" d="M' + pt(82, a) + "L" + pt(177, a) + '"/><circle cx="' + pt(177, a).split(" ")[0] + '" cy="' + pt(177, a).split(" ")[1] + '" r="4.5" fill="#fff"/>';
}
function pill(yes, text) { return '<b class="ms-pill' + (yes ? " on" : "") + '">' + text + "</b>"; }
function when(w, now, a, b) { return on(w, now) ? a + left(w[1] - now) : b + left(w[0] - now); }
function q(s) { return root.querySelector(s); }

function draw(now) {
  var gold = ny(now, -1, 18, 17), busy = busiest(now), g = on(gold, now), b = on(busy, now);
  var open = CITIES.filter(function (c) { return on(session(now, c), now); }).map(function (c) { return c[0]; });
  q(".ms-dial svg").innerHTML = '<defs><clipPath id="ms-round"><circle cx="50" cy="50" r="49"/></clipPath></defs>' + dial(now);
  q(".ms-dial svg").setAttribute("aria-label", "24-hour dial. Open now: " + (open.length ? open.join(" and ") : "no session"));
  q(".ms-mid").innerHTML = "<strong>" + clock(now) + "</strong><span>" + esc(label()) + "</span>" + pill(g, g ? "GOLD OPEN" : "GOLD CLOSED") + "<span>" + when(gold, now, "closes in ", "opens in ") + "</span>";
  q(".ms-zone span").textContent = "Times in " + label();
  q(".ms-cities").innerHTML = CITIES.map(function (c) {
    var w = session(now, c), o = on(w, now), pc = o ? (now - w[0]) / (w[1] - w[0]) * 100 : 0;
    return '<li class="ms-city' + (o ? " on" : "") + '"><div class="ms-row"><svg class="ms-flag" viewBox="0 0 100 100" aria-hidden="true">' + flag(c[2], 0, 0, 100) + '</svg><div class="ms-n"><b>' + c[0] + "</b><span>" + day(now, c[1]) + " " + clock(now, c[1]) + ' local</span></div><div class="ms-s">' + pill(o, o ? "OPEN" : holiday(now, c) ? "HOLIDAY" : "CLOSED") + "<em>" + when(w, now, "closes in ", "opens in ") + '</em></div></div><div class="ms-bar"><i style="width:' + pc.toFixed(1) + '%"></i></div><small>' + span(w, now) + " " + esc(label()) + "</small></li>";
  }).join("");
  var kz = [["Asian killzone", ny(now, -1, 20, 0)], ["London killzone", ny(now, 0, 2, 5)], ["New York killzone", ny(now, 0, 7, 10)]];
  q(".ms-kz").innerHTML = [["Busiest hours: London + New York", busy]].concat(kz).map(function (k) {
    var o = on(k[1], now); return '<li class="' + (o ? "on" : "") + '"><b>' + k[0] + "</b><span>" + span(k[1], now) + "</span><em>" + (o ? left(k[1][1] - now) + " left" : "in " + left(k[1][0] - now)) + "</em></li>";
  }).join("");
}

/* Country choice */
var btn = q(".ms-zone"), box = q(".ms-pick"), input = box.querySelector("input"), list = box.querySelector("ul");
function fill() {
  var t = input.value.trim().toLowerCase(), rows = [];
  if (!t) rows = [["Universal time", "UTC", "UTC"], ["Device time", "The clock on this device", "local"]];
  rows = rows.concat(ZONES.filter(function (z) { return (z[0] + " " + z[1]).toLowerCase().indexOf(t) >= 0; }));
  list.innerHTML = rows.map(function (z) { return '<li><button type="button" data-z="' + z[2] + '"' + (z[2] === zone ? ' aria-current="true"' : "") + "><b>" + esc(z[0]) + "</b><span>" + esc(z[1]) + "</span></button></li>"; }).join("") || "<li><p>No country found. Choose Device time instead.</p></li>";
}
function show(yes) { box.hidden = !yes; btn.setAttribute("aria-expanded", yes ? "true" : "false"); if (yes) { input.value = ""; fill(); list.scrollTop = 0; input.focus({preventScroll: true}); } }
btn.addEventListener("click", function () { show(box.hidden); });
input.addEventListener("input", fill);
list.addEventListener("click", function (e) {
  var b = e.target.closest("button"); if (!b) return;
  zone = b.getAttribute("data-z"); try { localStorage.setItem(KEY, zone); } catch (x) {}
  show(false); btn.focus({preventScroll: true}); draw(Date.now());
});
document.addEventListener("click", function (e) { if (!box.hidden && !e.target.closest(".ms-top")) show(false); });
root.addEventListener("keydown", function (e) { if (e.key === "Escape" && !box.hidden) { show(false); btn.focus({preventScroll: true}); } });

var last = -1;
function tick() { var now = Date.now(), m = Math.floor(now / MIN); if (m !== last) { last = m; draw(now); } }
tick(); setInterval(tick, 1000);
})();
