/* GSL NEXUS - Admin Portal. All data comes from api.goldstrategyinspector.com, which checks the owner's sign-in.
   Nothing private is stored in this file or on the static site. */
(function () {
  var root = document.getElementById("nx");
  if (!root) return;
  var API = root.getAttribute("data-api");
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };
  var num = function (v) { return Math.round(Number(v) || 0).toLocaleString("en-US"); };
  var state = { ga: 7, sc: 28, trend: "activeUsers", fresh: 0 };

  function get(path) {
    var ctl = new AbortController();
    var t = setTimeout(function () { ctl.abort(); }, 30000);
    return fetch(API + path, { credentials: "include", signal: ctl.signal }).then(function (r) {
      clearTimeout(t);
      return r.json().then(function (j) { j._status = r.status; return j; }, function () { return { _status: r.status }; });
    });
  }

  function delta(now, before) {
    now = Number(now) || 0; before = Number(before) || 0;
    if (!before) return now ? '<span class="nx-up">+' + num(now) + " (new)</span>" : '<span class="nx-flat">no change</span>';
    var p = Math.round((now - before) / before * 100);
    return '<span class="' + (p > 0 ? "nx-up" : p < 0 ? "nx-down" : "nx-flat") + '">' + (p > 0 ? "↑ +" : p < 0 ? "↓ " : "") + p + "%</span>";
  }
  function tile(label, value, sub) {
    return '<div class="nx-t"><span>' + esc(label) + "</span><b>" + value + "</b>" + (sub ? "<small>" + sub + "</small>" : "") + "</div>";
  }
  function table(head, rows, opts) {
    opts = opts || {};
    if (!rows || !rows.length) return '<div class="nx-card">' + (opts.title ? '<h3 class="nx-cap">' + esc(opts.title) + "</h3>" : "") + '<p class="nx-empty">' + esc(opts.empty || "Nothing yet.") + "</p></div>";
    var h = "<tr>" + head.map(function (c, i) { return "<th" + (i ? ' class="r"' : "") + ">" + esc(c) + "</th>"; }).join("") + "</tr>";
    var b = rows.map(function (r) {
      return "<tr>" + r.map(function (c, i) { return "<td" + (i ? ' class="r"' : "") + ">" + (i && typeof c !== "string" ? num(c) : esc(c)) + "</td>"; }).join("") + "</tr>";
    }).join("");
    // title and table stay together in one box, so side-by-side grids put them in the same column
    return '<div class="nx-card">' + (opts.title ? '<h3 class="nx-cap">' + esc(opts.title) + "</h3>" : "") + '<div class="nx-tw"><table class="nx-tb">' + h + b + "</table></div></div>";
  }
  var ISO3 = {are:"United Arab Emirates",arg:"Argentina",aus:"Australia",aut:"Austria",bel:"Belgium",bgd:"Bangladesh",bra:"Brazil",can:"Canada",che:"Switzerland",chn:"China",col:"Colombia",cze:"Czechia",deu:"Germany",dnk:"Denmark",egy:"Egypt",esp:"Spain",fin:"Finland",fra:"France",gbr:"United Kingdom",gha:"Ghana",grc:"Greece",hkg:"Hong Kong",idn:"Indonesia",ind:"India",irl:"Ireland",irn:"Iran",irq:"Iraq",isr:"Israel",ita:"Italy",jpn:"Japan",jor:"Jordan",ken:"Kenya",kor:"South Korea",kwt:"Kuwait",lka:"Sri Lanka",ltu:"Lithuania",mar:"Morocco",mex:"Mexico",mys:"Malaysia",nga:"Nigeria",nld:"Netherlands",nor:"Norway",npl:"Nepal",nzl:"New Zealand",omn:"Oman",pak:"Pakistan",per:"Peru",phl:"Philippines",pol:"Poland",prt:"Portugal",qat:"Qatar",rou:"Romania",rus:"Russia",sau:"Saudi Arabia",sgp:"Singapore",swe:"Sweden",tha:"Thailand",tur:"Turkey",twn:"Taiwan",tza:"Tanzania",ukr:"Ukraine",usa:"United States",vnm:"Vietnam",zaf:"South Africa",ury:"Uruguay",chl:"Chile",ven:"Venezuela",khm:"Cambodia",mmr:"Myanmar",bhr:"Bahrain",lbn:"Lebanon",dza:"Algeria",tun:"Tunisia",uga:"Uganda",zmb:"Zambia",zwe:"Zimbabwe",eth:"Ethiopia",hun:"Hungary",svk:"Slovakia",svn:"Slovenia",hrv:"Croatia",srb:"Serbia",bgr:"Bulgaria",lva:"Latvia",est:"Estonia",kaz:"Kazakhstan",uzb:"Uzbekistan",aze:"Azerbaijan",geo:"Georgia",arm:"Armenia",cyp:"Cyprus",mlt:"Malta",lux:"Luxembourg",isl:"Iceland"};
  function md(d) { var x = new Date(d + "T00:00:00Z"); return x.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }); }
  function addDays(d, n) { var x = new Date(d + "T00:00:00Z"); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); }

  /* simple SVG line chart: series = [{name, color, dash, values}] */
  function lineChart(labels, series) {
    var W = 720, H = 220, L = 8, R = 44, T = 12, B = 26, n = labels.length;
    var max = 0;
    series.forEach(function (s) { s.values.forEach(function (v) { if (v > max) max = v; }); });
    var step = max <= 4 ? 1 : Math.ceil(max / 4 / Math.pow(10, Math.floor(Math.log10(max / 4)))) * Math.pow(10, Math.floor(Math.log10(max / 4)));
    var top = Math.max(step * 4, 4);
    var x = function (i) { return L + (n < 2 ? 0 : i * (W - L - R) / (n - 1)); };
    var y = function (v) { return T + (H - T - B) * (1 - v / top); };
    var g = "";
    for (var k = 0; k <= 4; k++) {
      var v = top / 4 * k, yy = y(v);
      g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + yy + '" y2="' + yy + '" class="nx-grid"/><text x="' + (W - R + 6) + '" y="' + (yy + 4) + '" class="nx-ax">' + num(v) + "</text>";
    }
    var every = Math.max(1, Math.ceil(n / 7));
    labels.forEach(function (lb, i) { if (i % every === 0 || i === n - 1) g += '<text x="' + x(i) + '" y="' + (H - 6) + '" class="nx-ax" text-anchor="' + (i === 0 ? "start" : i === n - 1 ? "end" : "middle") + '">' + esc(lb) + "</text>"; });
    series.forEach(function (s) {
      var d = s.values.map(function (v, i) { return (i ? "L" : "M") + x(i).toFixed(1) + " " + y(v).toFixed(1); }).join(" ");
      g += '<path d="' + d + '" fill="none" stroke="' + s.color + '" stroke-width="2.4"' + (s.dash ? ' stroke-dasharray="5 5"' : "") + ' stroke-linejoin="round"/>';
    });
    var leg = series.map(function (s) { return '<span><i style="background:' + s.color + (s.dash ? ";opacity:.6" : "") + '"></i>' + esc(s.name) + "</span>"; }).join("");
    return '<svg class="nx-svg" viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="none" role="img" aria-label="Trend chart">' + g + '</svg><div class="nx-leg">' + leg + "</div>";
  }
  function barChart(pairs) {
    if (!pairs.length) return "";
    var max = Math.max.apply(null, pairs.map(function (p) { return p[1]; }).concat([1]));
    return '<div class="nx-bars">' + pairs.map(function (p) {
      return '<div title="' + esc(p[0]) + ": " + p[1] + '"><i style="height:' + Math.max(3, p[1] / max * 100) + '%"></i><span>' + esc(md(p[0])) + "</span></div>";
    }).join("") + "</div>";
  }

  /* ---------------- sections ---------------- */
  function loadSummary() {
    return get("/nexus/summary?fresh=" + state.fresh).then(function (j) {
      var icon = { red: "🔴", amber: "🟠", ok: "🟢" };
      var reds = j.checks.filter(function (c) { return c.level === "red"; }).length;
      var ambers = j.checks.filter(function (c) { return c.level === "amber"; }).length;
      var hb = $("nx-health-n"); hb.hidden = !(reds + ambers); hb.textContent = reds + ambers; hb.classList.toggle("amber", !reds);
      $("nx-checks").innerHTML = '<p class="nx-banner ' + (reds ? "bad" : ambers ? "warn" : "ok") + '">' +
        (reds || ambers ? reds + " critical and " + ambers + " to fix soon." : "All checks pass. Nothing needs fixing right now.") + "</p>" +
        "<ul>" + j.checks.map(function (c) { return "<li>" + icon[c.level] + " <b>" + esc(c.area) + ":</b> " + esc(c.msg) + "</li>"; }).join("") + "</ul>";
      var s = j.stats || {};
      $("nx-biz").innerHTML = s.members == null ? '<p class="nx-empty">Business numbers are unavailable while the database is unreachable.</p>' :
        '<div class="nx-tiles">' + tile("Members", num(s.members), "+" + num(s.members_7d) + " this week") + tile("Plus subscribers", num(s.plus)) +
        tile("Premium subscribers", num(s.premium)) + tile("Paid orders (30 days)", num(s.payments_30d)) + tile("New members (30 days)", num(s.members_30d)) +
        tile("Saved audits", num(s.audits), "+" + num(s.audits_7d) + " this week") + tile("Plans ending in 3 days", num(s.expiring_3d)) + "</div>" +
        (j.signups.length ? '<h3 class="nx-cap">New members per day (last 30 days)</h3>' + barChart(j.signups) : "") +
        table(["Order", "Email", "Item", "Paid with", "Amount", "Status", "Date"], j.orders.map(function (o) {
          return [o.ref, o.email, o.plan, o.provider, o.amount, o.status, (o.created_at || "").slice(0, 16)];
        }), { title: "Latest orders", empty: "No orders yet." });
      var g = j.google;
      var box = $("nx-google");
      if (!g.configured) box.innerHTML = '<p class="nx-empty">Google sign-in is not set up on the API server.</p>';
      else if (g.connected) {
        box.innerHTML = '<p>🟢 Connected with your Google account (read-only) since ' + esc(new Date(g.since * 1000).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" })) +
          ". Analytics: <b>" + (g.analytics ? "yes" : "NOT allowed") + "</b>, Search Console: <b>" + (g.search ? "yes" : "NOT allowed") + "</b>.</p>" +
          '<button class="btn ghost" type="button" id="nx-disc">Disconnect Google</button>';
        $("nx-disc").onclick = function () {
          if (!confirm("Disconnect Google Analytics and Search Console from GSL NEXUS?")) return;
          fetch(API + "/nexus/google/disconnect", { method: "POST", credentials: "include" }).then(function () { location.reload(); });
        };
      } else {
        box.innerHTML = "<p>Connect once with the owner Google account to read Google Analytics and Search Console. Google asks for <b>read-only</b> access.</p>" +
          '<a class="btn" href="' + API + '/nexus/google/connect">Connect Google Analytics &amp; Search Console</a>';
      }
    });
  }

  function renderGa(g) {
    var el = $("nx-ga");
    if (!g.ready) { el.innerHTML = '<p class="nx-empty">Google Analytics is not connected yet: ' + esc(g.why) + ".</p>"; return; }
    if (g.error) { el.innerHTML = '<p class="nx-banner bad">Could not read Google Analytics: ' + esc(g.error) + "</p>"; return; }
    var n = g.totals.now, b = g.totals.before, d = g.days;
    var labels = g.trend.activeUsers.now.map(function (_, i) { return md(addDays(g.from, i)); });
    var names = { activeUsers: "Active users", screenPageViews: "Views", eventCount: "Event count" };
    var srcTot = g.sources_named.reduce(function (a, r) { return a + r[2]; }, 0) || 1;
    el.innerHTML =
      '<p class="nx-dates">' + md(g.from) + " – " + md(g.to) + " &nbsp;vs.&nbsp; " + md(addDays(g.from, -d)) + " – " + md(addDays(g.to, -d)) + " <small>(full days, same as the Google Analytics app)</small></p>" +
      '<div class="nx-tiles nx-3">' + ["activeUsers", "screenPageViews", "eventCount"].map(function (k) {
        return '<button type="button" class="nx-t nx-tb-k' + (state.trend === k ? " on" : "") + '" data-k="' + k + '"><span>' + names[k] + "</span><b>" + num(n[k]) + "</b><small>" + delta(n[k], b[k]) + "</small></button>";
      }).join("") + "</div>" +
      '<h3 class="nx-cap">Trend of ' + names[state.trend] + "</h3>" +
      lineChart(labels, [{ name: "Current period", color: "#4c8dff", values: g.trend[state.trend].now }].concat(
        g.trend[state.trend].before.some(function (v) { return +v > 0; })      // no earlier data yet: leave out the flat 0 line
          ? [{ name: "Previous period", color: "#8a94a6", dash: true, values: g.trend[state.trend].before }] : [])) +
      '<div class="nx-rt"><b><i class="nx-dot"></i>Realtime</b><span>Active users in the last 30 minutes</span><strong>' + (g.live == null ? "–" : num(g.live)) + "</strong>" +
      (g.live_countries.length ? "<ul>" + g.live_countries.map(function (c) { return "<li>" + esc(c[0]) + "<b>" + num(c[1]) + "</b></li>"; }).join("") + "</ul>" : "") + "</div>" +
      '<div class="nx-card nx-wide"><h3 class="nx-cap">Where visitors come from</h3>' + (g.sources_named.length ? '<div class="nx-tw"><table class="nx-tb nx-src"><tr><th>Source</th><th class="r">Visitors</th><th class="r">Visits</th><th>Share of visits</th></tr>' +
        g.sources_named.map(function (r) { var p = Math.round(r[2] / srcTot * 100); return "<tr><td>" + esc(r[0]) + '</td><td class="r">' + num(r[1]) + '</td><td class="r">' + num(r[2]) + '</td><td><span class="nx-share"><i style="width:' + p + '%"></i></span>' + p + "%</td></tr>"; }).join("") +
        "</table></div>" : '<p class="nx-empty">No visits in this period yet.</p>') + "</div>" +
      '<div class="nx-2">' + table(["Page", "Views", "Visitors"], g.pages.map(function (r) { return [r[0], +r[1], +r[2]]; }), { title: "Most viewed pages" }) +
      table(["Country", "Visitors"], g.countries.map(function (r) { return [r[0], +r[1]]; }), { title: "Countries" }) + "</div>" +
      "<details class=nx-more><summary>More: visits, new users, engagement, devices, channels, events</summary>" +
      '<div class="nx-tiles">' + tile("Visits (sessions)", num(n.sessions), delta(n.sessions, b.sessions)) + tile("New users", num(n.newUsers), delta(n.newUsers, b.newUsers)) +
      tile("Engaged visits", Math.round(n.engagementRate * 100) + "%") + tile("Avg. visit length", Math.round(n.averageSessionDuration) + " s") + "</div>" +
      '<div class="nx-3c">' + table(["Device", "Visitors"], g.devices.map(function (r) { return [r[0], +r[1]]; })) +
      table(["Channel", "Visitors", "Visits"], g.channels.map(function (r) { return [r[0], +r[1], +r[2]]; })) +
      table(["Event", "Count"], g.events.map(function (r) { return [r[0], +r[1]]; })) + "</div></details>";
    [].forEach.call(el.querySelectorAll(".nx-tb-k"), function (bt) {
      bt.onclick = function () { state.trend = bt.getAttribute("data-k"); renderGa(g); };
    });
  }
  function loadGa() {
    $("nx-ga").classList.add("nx-busy");
    return get("/nexus/traffic?days=" + state.ga + "&fresh=" + state.fresh).then(function (g) { $("nx-ga").classList.remove("nx-busy"); renderGa(g); });
  }

  function loadSc() {
    var el = $("nx-sc");
    el.classList.add("nx-busy");
    return get("/nexus/search?days=" + state.sc + "&fresh=" + state.fresh).then(function (sc) {
      el.classList.remove("nx-busy");
      if (!sc.ready) { el.innerHTML = '<p class="nx-empty">Search Console is not connected yet: ' + esc(sc.why) + ".</p>"; return; }
      if (sc.error) { el.innerHTML = '<p class="nx-banner bad">Could not read Search Console: ' + esc(sc.error) + "</p>"; return; }
      var n = sc.now, b = sc.before;
      var cols = ["Clicks", "Times shown", "Click rate %", "Position"];
      // busiest first (times shown, then clicks), country codes as names
      var rows = function (a) { return a.slice().sort(function (x, y) { return (+y[2]) - (+x[2]) || (+y[1]) - (+x[1]); }).map(function (r) { return [r[0], +r[1], +r[2], String(r[3]), String(r[4])]; }); };
      var cty = function (a) { return rows(a).map(function (r) { r[0] = ISO3[String(r[0]).toLowerCase()] || String(r[0]).toUpperCase(); return r; }); };
      el.innerHTML = '<p class="nx-dates">' + md(sc.from) + " – " + md(sc.to) + " <small>(Google shows search data about 3 days late)</small></p>" +
        '<div class="nx-tiles">' + tile("Clicks from Google", num(n.clicks), delta(n.clicks, b.clicks)) + tile("Times shown in results", num(n.impressions), delta(n.impressions, b.impressions)) +
        tile("Click rate", (n.ctr * 100).toFixed(1) + "%") + tile("Average position", n.position ? n.position.toFixed(1) : "–") + "</div>" +
        (sc.daily.length ? '<h3 class="nx-cap">Clicks and times shown per day</h3>' + lineChart(sc.daily.map(function (r) { return md(r[0]); }),
          [{ name: "Clicks", color: "#e3bb55", values: sc.daily.map(function (r) { return +r[1]; }) },
           { name: "Times shown", color: "#4c8dff", values: sc.daily.map(function (r) { return +r[2]; }) }]) : "") +
        table(["Search term"].concat(cols), rows(sc.queries), { title: "What people searched on Google", empty: "No search terms yet. New sites usually need a few weeks before Google shows them in results." }) +
        '<div class="nx-2 nx-1w">' + table(["Page"].concat(cols), rows(sc.pages).map(function (r) { r[0] = String(r[0]).replace(/^https?:\/\/[^\/]+/, "") || "/"; return r; }), { title: "Pages" }) + table(["Country"].concat(cols), cty(sc.countries), { title: "Countries" }) + "</div>";
    });
  }


  // ── Tabs: Overview, Mail, Analytics, Sales, Owner tools, Horoscope, Tai Chi (remembered in the address #tab) ──
  var nav = $("nx-nav");
  function showTab(t) {
    if (t === "taichi") t = "fit";
    var ok = false;
    [].forEach.call(document.querySelectorAll(".nx-pane"), function (p) { var on = p.getAttribute("data-pane") === t; p.hidden = !on; ok = ok || on; });
    if (!ok) return showTab("overview");
    [].forEach.call(nav.children, function (b) {
      var on = b.getAttribute("data-tab") === t; b.classList.toggle("on", on);
      if (on && nav.scrollWidth > nav.clientWidth) nav.scrollTo({ left: b.offsetLeft - 8, behavior: "smooth" });
    });
    if (location.hash.slice(1) !== t && !(t === "fit" && location.hash === "#taichi")) history.replaceState(null, "", "#" + t);
    document.dispatchEvent(new CustomEvent("nx-tab", { detail: t }));
  }
  nav.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) { showTab(b.getAttribute("data-tab")); window.scrollTo({ top: $("nx").offsetTop - 10, behavior: "smooth" }); } });
  window.addEventListener("hashchange", function () { showTab(location.hash.slice(1)); });
  if (location.hash.length > 1) showTab(location.hash.slice(1));
  // unread mail count on the Mail tab
  new MutationObserver(function () {
    var n = document.querySelectorAll("#nx-iblist .nx-ibrow.un").length, b = $("nx-mail-n");
    b.hidden = !n; b.textContent = n > 99 ? "99+" : n;
  }).observe($("nx-iblist"), { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });

  function fail(id) { return function () { $(id).innerHTML = '<p class="nx-banner bad">Could not load this section. Try Refresh.</p>'; }; }

  // ── Daily Horoscope (owner only: the API checks the sign-in; nothing personal is in this file) ──
  var horoOff = 0, horoWho = "me";
  function ord(n) { return n + (n % 100 > 10 && n % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th"); }
  function sq(n, c) { var o = ""; for (var i = 0; i < 5; i++) o += i < n ? c : "⬜"; return o; }
  function loadHoro() {
    var d = new Date(); d.setDate(d.getDate() + horoOff);
    var day = d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
    $("nx-horo").innerHTML = '<p class="nx-load">Reading the sky…</p>';
    var q = []; if (horoOff) q.push("day=" + day); if (horoWho !== "me") q.push("who=" + encodeURIComponent(horoWho));
    return get("/nexus/horoscope" + (q.length ? "?" + q.join("&") : "")).then(function (h) {
      if (h._status !== 200 || !h.planets) throw 0;
      var b = h.bars, t = h.tarot, m = h.moon;
      var tr = h.transits.slice(0, 6).map(function (x) {
        return '<li class="' + (x.good > 0 ? "g" : x.good < 0 ? "c" : "n") + '"><b>' + esc(x.t) + " " + esc(x.aspect) + " natal " + esc(x.n) +
          "</b> <small>orb " + x.orb + "° · " + esc(x.tone) + "</small><span>" + esc(x.text.split(": ").slice(1).join(": ")) + "</span></li>";
      }).join("") || '<li class="n">No close transits today: a quiet, steady day.</li>';
      var pl = h.planets.map(function (p) {
        return "<tr><td>" + esc(p.glyph + " " + p.body) + "</td><td>" + esc(p.sign_glyph + " " + p.pos) + (p.retro ? ' <em class="hz-rx">℞</em>' : "") +
          '</td><td class="r">' + p.house + '</td><td class="hz-th">' + esc(p.theme) + "</td></tr>";
      }).join("");
      var nt = h.natal.map(function (p) { return "<span>" + esc(p.glyph + " " + p.body + " " + p.sign_glyph + " " + p.pos) + " · H" + p.house + "</span>"; }).join("");
      var me = !h.who || h.who === "me", nm = h.name || "";
      var who = (h.people || []).length > 1 ? '<div class="nx-per hz-who" id="hz-who" role="group" aria-label="Whose horoscope">' + h.people.map(function (p) {
        return '<button type="button" data-w="' + esc(p.id) + '"' + (p.id === (h.who || "me") ? ' class="on"' : "") + ">" + esc(p.id === "me" ? "Me" : p.name) + "</button>"; }).join("") + "</div>" : "";
      $("nx-horo").innerHTML = who + (h.born ? ageCard(h.age_from || h.born, me ? "" : nm, h.zodiac_year) : "") +
        '<div class="hz-top"><div><b class="hz-t">🌙✨ ' + esc(((h.sun_sign || "Cancer") + " " + (h.sun_glyph || "♋")).toUpperCase()) + " DAILY" + (me ? "" : " · " + esc(nm.toUpperCase())) + ' ✨🌙</b><span>' + esc(h.header) + "</span><span>📅 " + esc(h.pretty) + "</span></div>" +
        '<div class="hz-rate"><span>Day rating</span><b>' + "⭐".repeat(h.rating) + "</b></div></div>" +
        '<div class="hz-grid"><div class="hz-card"><h3>🪐 Sky today</h3><p>' + esc(m.phase) + " Moon in <b>" + esc(m.sign) + "</b>, your " + ord(m.house) + " house · " + m.illum + "% lit" +
        (m.change ? " · moves " + esc(m.change) + " today" : "") + "</p>" + (h.ingress.length ? "<p>🔄 " + esc(h.ingress.join(", ")) + "</p>" : "") +
        '<ul class="hz-tr">' + tr + "</ul></div>" +
        '<div class="hz-card"><h3>📊 Today\'s energy</h3><div class="hz-bars">' +
        "<span>💼 Career</span><b>" + sq(b.career, "🟩") + "</b><span>💰 Money</span><b>" + sq(b.money, "🟨") + "</b>" +
        "<span>❤️ Love</span><b>" + sq(b.love, "🟥") + "</b><span>🌿 Health</span><b>" + sq(b.health, "🟦") + "</b></div>" +
        '<h3>🔮 Overall</h3><p>' + esc(h.overall) + "</p></div>" +
        '<div class="hz-card"><h3>💼 Work &amp; money</h3><p>✅ ' + esc(h.work_do) + "</p><p>🚫 " + esc(h.work_avoid) + "</p>" +
        "<h3>❤️ Love &amp; family</h3><p>💞 " + esc(h.love) + "</p><h3>🌿 Health</h3><p>🧘 " + esc(h.health) + "</p>" +
        "<h3>" + esc(h.tip_title || "🐉 Fire Dragon tip") + "</h3><p>" + (me ? "🔥 " : "🌟 ") + esc(h.dragon) + "</p></div>" +
        '<div class="hz-card hz-tarot"><h3>🃏 Tarot card of the day</h3><p class="hz-card-n">' + esc(t.icon + " " + t.name) + " <small>(" + (t.upright ? "Upright ⬆️" : "Reversed 🔄") + ")</small></p>" +
        "<p>🔑 Keyword: <b>" + esc(t.keyword) + "</b></p><p>💬 " + esc(t.meaning) + "</p>" +
        '<div class="hz-lucky"><span>🍀 Lucky number <b>' + h.lucky.number + "</b></span><span>🎨 Lucky colour <b>" + esc(h.lucky.colour + " " + h.lucky.colour_icon) + "</b></span>" +
        "<span>⏰ Best time <b>" + esc(h.best_time) + "</b></span></div><small>Lucky number and colour come from the card.</small></div></div>" +
        '<details class="hz-more"><summary>Planet positions today</summary><div class="nx-tw"><table class="nx-tb"><tr><th>Planet</th><th>Position</th><th class="r">House</th><th>Area of life</th></tr>' + pl + "</table></div></details>" +
        '<details class="hz-more"><summary>' + (me ? "Your birth chart" : esc(nm) + "\u2019s birth chart") + '</summary><div class="hz-natal">' + nt + "</div></details>" +
        '<p class="hz-note">' + esc(h.method) + " ✨ Your daily inspiration ✨</p>";
      ageCalc();
      var wb = $("hz-who"); if (wb) wb.onclick = function (e) { var bt = e.target.closest("button"); if (!bt || bt.dataset.w === horoWho) return; horoWho = bt.dataset.w; loadHoro(); };
    });
  }
  $("nx-horo-day").addEventListener("click", function (e) {
    var bt = e.target.closest("button"); if (!bt) return;
    [].forEach.call(this.children, function (c) { c.classList.toggle("on", c === bt); });
    horoOff = +bt.getAttribute("data-o");
    loadHoro().catch(fail("nx-horo"));
  });

  // ── Subscriptions (owner only: dates and amounts come from the API) ──
  function loadSubs() {
    return get("/nexus/subscriptions").then(function (j) {
      if (j._status !== 200 || !j.items) throw 0;
      var soon = j.items.filter(function (x) { return x.days <= 3; }).length, bd = $("nx-subs-n");
      bd.hidden = !soon; bd.textContent = soon;
      var money = function (v) { return v == null ? "—" : "$" + Number(v).toFixed(2); };
      var nextOne = j.items[0];
      var head = '<div class="nx-tiles nx-3">' +
        tile("Next renewal", esc(nextOne.name), esc(nextOne.next_pretty) + " · " + (nextOne.days === 0 ? "today" : nextOne.days === 1 ? "tomorrow" : "in " + nextOne.days + " days")) +
        tile("Active subscriptions", j.items.length, "all on auto-renew") +
        tile("Known cost per month", money(j.monthly_known), "yearly plans spread over 12 months") + "</div>";
      var cards = j.items.map(function (x) {
        var pct = Math.max(3, Math.min(100, Math.round((1 - x.days / x.period) * 100)));
        var cls = x.days <= 1 ? "now" : x.days <= 7 ? "soon" : "ok";
        var when = x.days === 0 ? "Renews today" : x.days === 1 ? "Renews tomorrow" : "Renews in " + x.days + " days";
        return '<div class="sb-card ' + cls + '"><div class="sb-top"><span class="sb-ic">' + x.icon + '</span><div><b>' + esc(x.name) + "</b><small>" + esc(x.plan) + "</small></div>" +
          '<span class="sb-amt">' + money(x.amount) + "<small>" + esc(x.billing) + "</small></span></div>" +
          '<div class="sb-when"><b>' + when + "</b><span>" + esc(x.next_pretty) + "</span></div>" +
          '<div class="sb-bar"><i style="width:' + pct + '%"></i></div>' +
          '<ul class="sb-meta"><li>🔔 Reminder: ' + esc(x.reminder) + " (" + esc(x.remind_on) + ")</li><li>💳 " + esc(x.pay) + (x.auto ? " · auto-renew on" : "") + "</li>" +
          "<li>⚙️ " + (x.manage ? '<a href="' + esc(x.manage) + '" target="_blank" rel="noopener">' + esc(x.manage_txt) + "</a>" : esc(x.manage_txt)) + "</li></ul></div>";
      }).join("");
      $("nx-subs").innerHTML = head + '<div class="sb-grid">' + cards + '</div><p class="hz-note">' + esc(j.note) + "</p>";
    });
  }

  // ── Phone notifications (Web Push to the owner's own devices) ──
  function pst(path, body) {
    return fetch(API + path, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body || {}) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j._status = r.status; return j; }); });
  }
  function b64key(k) {
    var p = "=".repeat((4 - k.length % 4) % 4), raw = atob((k + p).replace(/-/g, "+").replace(/_/g, "/")), a = new Uint8Array(raw.length);
    for (var i = 0; i < raw.length; i++) a[i] = raw.charCodeAt(i);
    return a;
  }
  function device() {
    var u = navigator.userAgent;
    var os = /iPhone|iPad/.test(u) ? "iPhone/iPad" : /Android/.test(u) ? "Android" : /Windows/.test(u) ? "Windows" : /Mac/.test(u) ? "Mac" : "Device";
    var app = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone ? "app" : "browser";
    return os + " · " + app;
  }
  function loadPush() {
    var box = $("nx-push");
    var ios = /iPhone|iPad/.test(navigator.userAgent), standalone = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone;
    var can = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
    return get("/nexus/push/status").then(function (st) {
      if (st._status !== 200) throw 0;
      var swReady = can ? Promise.race([navigator.serviceWorker.getRegistration().then(function (r) { return r || navigator.serviceWorker.register("/sw.js"); }).catch(function () { return null; }),
        new Promise(function (res) { setTimeout(function () { res(null); }, 4000); })]) : Promise.resolve(null);
      return swReady.then(function (r) { return r && r.pushManager ? r.pushManager.getSubscription().catch(function () { return null; }) : null; }).then(function (sub) {
        var on = !!sub, perm = can ? Notification.permission : "unsupported";
        var h = '<div class="pn-grid"><div class="pn-state ' + (on ? "on" : "off") + '"><span class="pn-dot"></span><div><b>' +
          (on ? "On for this device" : "Off on this device") + "</b><small>" + esc(device()) + " · " + st.devices + " device" + (st.devices === 1 ? "" : "s") + " switched on</small></div></div>";
        if (!st.configured) h += '<p class="nx-banner warn">The server key is not set yet. Add VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY to gsl-api on Render.</p>';
        else if (!can) h += '<p class="nx-banner warn">' + (ios && !standalone ? "On iPhone: tap Share → Add to Home Screen, open Gold Strategy Lab from the Home Screen, then switch notifications on here." : "This browser cannot show notifications.") + "</p>";
        else if (perm === "denied") h += '<p class="nx-banner bad">Notifications are blocked for this site. Allow them in the browser or phone settings, then reload.</p>';
        h += '<div class="pn-btns">' + (st.configured && can && perm !== "denied" ? (on ? '<button class="btn ghost" type="button" id="pn-off">Turn off on this device</button>' :
          '<button class="btn" type="button" id="pn-on">🔔 Turn on notifications on this device</button>') : "") +
          (st.configured && st.devices ? '<button class="btn ghost" type="button" id="pn-test">Send a test</button>' : "") + '</div><p class="nx-out" id="pn-out" hidden></p>' +
          '<ul class="pn-list"><li>📩 New e-mail to admin@ or support@</li><li>💰 Payments, orders and custom offers paid</li><li>💳 Subscription renewing tomorrow (9 AM)</li>' +
          '<li>🔴 New critical Site Health problem</li><li>🌙 Daily horoscope (7 AM)</li></ul></div>';
        box.innerHTML = h;
        var o = function (t, ok) { var e = $("pn-out"); e.textContent = t; e.className = "nx-out " + (ok ? "nx-up" : "nx-down"); e.hidden = false; };
        if ($("pn-on")) $("pn-on").onclick = function () {
          this.disabled = true;
          Notification.requestPermission().then(function (p) {
            if (p !== "granted") throw new Error("Permission was not given.");
            return navigator.serviceWorker.register("/sw.js").then(function () { return navigator.serviceWorker.ready; }).then(function (r) { return r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64key(st.key) }); });
          }).then(function (s) { return pst("/nexus/push/subscribe", { subscription: s.toJSON(), device: device() }); })
            .then(function (j) { if (j._status !== 200) throw new Error(j.detail || "The server did not save it."); return pst("/nexus/push/test"); })
            .then(function () { loadPush(); }).catch(function (e) { o(e.message || "Could not switch on.", false); loadPush(); });
        };
        if ($("pn-off")) $("pn-off").onclick = function () {
          sub.unsubscribe().then(function () { return pst("/nexus/push/unsubscribe", { endpoint: sub.endpoint }); }).then(function () { loadPush(); });
        };
        if ($("pn-test")) $("pn-test").onclick = function () {
          pst("/nexus/push/test").then(function (j) { o(j._status === 200 && j.ok ? "Sent to " + j.sent + " device(s). It should appear in a few seconds." : (j.detail || "Nothing was delivered."), j.ok); });
        };
      });
    });
  }

  // ── Age calculator (Horoscope tab) ──
  var ageTimer = null;
  function ageParts(from, to) {
    var y = to.getFullYear() - from.getFullYear(), m = to.getMonth() - from.getMonth(), d = to.getDate() - from.getDate();
    if (d < 0) { m--; d += new Date(to.getFullYear(), to.getMonth(), 0).getDate(); }
    if (m < 0) { y--; m += 12; }
    return { y: y, m: m, d: d };
  }
  function nextBday(b, now) {
    var n = new Date(now.getFullYear(), b.getMonth(), b.getDate(), b.getHours(), b.getMinutes());
    if (n <= now) n.setFullYear(n.getFullYear() + 1);
    return n;
  }
  var SIGNS = [[1, 20, "Capricorn ♑"], [2, 19, "Aquarius ♒"], [3, 20, "Pisces ♓"], [4, 20, "Aries ♈"], [5, 21, "Taurus ♉"], [6, 21, "Gemini ♊"], [7, 22, "Cancer ♋"], [8, 23, "Leo ♌"], [9, 23, "Virgo ♍"], [10, 23, "Libra ♎"], [11, 22, "Scorpio ♏"], [12, 22, "Sagittarius ♐"], [12, 31, "Capricorn ♑"]];
  var CN = ["Monkey 🐒", "Rooster 🐓", "Dog 🐕", "Pig 🐖", "Rat 🐀", "Ox 🐂", "Tiger 🐅", "Rabbit 🐇", "Dragon 🐉", "Snake 🐍", "Horse 🐎", "Goat 🐐"];
  function sunSign(dt) { var mo = dt.getMonth() + 1, da = dt.getDate(); for (var i = 0; i < SIGNS.length; i++) if (mo < SIGNS[i][0] || (mo === SIGNS[i][0] && da < SIGNS[i][1])) return SIGNS[i][2]; return "Capricorn ♑"; }
  function ageCard(bornIso, name, zy) {
    var born = new Date(bornIso);
    function tick() {
      var el = $("ag-live"); if (!el) { clearInterval(ageTimer); return; }
      var now = new Date(), p = ageParts(born, now), ms = now - born, nb = nextBday(born, now), left = nb - now;
      var dl = Math.floor(left / 864e5), hl = Math.floor(left / 36e5) % 24, ml = Math.floor(left / 6e4) % 60, sl = Math.floor(left / 1e3) % 60;
      el.innerHTML = '<div class="ag-big"><b>' + p.y + "</b><span>years</span><b>" + p.m + "</b><span>months</span><b>" + p.d + "</b><span>days</span></div>" +
        '<div class="ag-stats"><span>⏳ <b>' + Math.floor(ms / 864e5).toLocaleString() + "</b> days lived</span><span>🗓️ <b>" + Math.floor(ms / 6048e5).toLocaleString() + "</b> weeks</span>" +
        "<span>⏰ <b>" + Math.floor(ms / 36e5).toLocaleString() + "</b> hours</span><span>💓 ~<b>" + Math.round(ms / 6e4 * 72 / 1e6).toLocaleString() + "M</b> heartbeats</span></div>" +
        '<div class="ag-next">🎂 Next birthday: <b>' + nb.toLocaleDateString("en-US", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) + "</b> · turning <b>" + (p.y + 1) + "</b>" +
        '<span class="ag-cd">' + dl + "d " + ("0" + hl).slice(-2) + "h " + ("0" + ml).slice(-2) + "m " + ("0" + sl).slice(-2) + "s</span></div>";
    }
    clearInterval(ageTimer); ageTimer = setInterval(tick, 1000); setTimeout(tick, 0);
    var iso = function (d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); };
    return '<div class="hz-card ag-card"><div class="ag-h"><h3>🎂 ' + (name ? esc(name) + "\u2019s age, live" : "Your age, live") + '</h3><small>Born ' + born.toLocaleDateString("en-US", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) +
      " · " + sunSign(born) + " · " + (zy ? esc(zy) : "Fire " + CN[born.getFullYear() % 12]) + "</small></div><div id=\"ag-live\"></div>" +
      '<details class="ag-calc"><summary>🧮 Age calculator (any date)</summary><div class="ag-row"><label>Date of birth<input type="date" id="ag-b" value="' + iso(born) + '"></label>' +
      '<label>Age on<input type="date" id="ag-t" value="' + iso(new Date()) + '"></label></div><p class="ag-res" id="ag-res"></p></details></div>';
  }
  function ageCalc() {
    var b = $("ag-b"), t = $("ag-t"), r = $("ag-res"); if (!b) return;
    function run() {
      if (!b.value || !t.value) { r.textContent = ""; return; }
      var B = new Date(b.value + "T00:00:00"), T = new Date(t.value + "T00:00:00");
      if (T < B) { r.textContent = "The second date must be after the date of birth."; return; }
      var p = ageParts(B, T), days = Math.round((T - B) / 864e5), nb = nextBday(B, T);
      r.innerHTML = "<b>" + p.y + " years, " + p.m + " months, " + p.d + " days</b><br>" + days.toLocaleString() + " days · " + Math.floor(days / 7).toLocaleString() + " weeks · " +
        (p.y * 12 + p.m).toLocaleString() + " months<br>Born on a " + B.toLocaleDateString("en-US", { weekday: "long" }) + " · " + sunSign(B) + " · " + CN[B.getFullYear() % 12] +
        "<br>Next birthday in " + Math.ceil((nb - T) / 864e5) + " days (turning " + (p.y + 1) + ")";
    }
    b.oninput = t.oninput = run; run();
  }

  // ── Family reminders (owner only: birthdays, document renewals, family dates) ──
  var FAM = null, famEdit = null;
  var FK = { birthday: ["🎂", "Birthday"], anniversary: ["💍", "Anniversary"], document: ["🛂", "Document"], event: ["📅", "Event"] };
  function famSave(items) {
    return fetch(API + "/nexus/family", { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ items: items }) })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.detail || "Could not save."); return j; }); });
  }
  function famWhen(x) {
    if (x.when.length === 5) { var d = new Date(2000, +x.when.slice(0, 2) - 1, +x.when.slice(3)); return "Every year · " + d.toLocaleDateString("en-US", { day: "numeric", month: "long" }); }
    if (x.when.length === 7) return "Once · " + new Date(+x.when.slice(0, 4), +x.when.slice(5) - 1, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" });
    return "Once · " + new Date(x.when + "T00:00:00").toLocaleDateString("en-US", { day: "numeric", month: "long", year: "numeric" });
  }
  function loadFamily() {
    return get("/nexus/family").then(function (j) { if (j._status !== 200 || !j.items) throw 0; FAM = j; drawFamily(); });
  }
  function drawFamily(msg) {
    var j = FAM, box = $("nx-fam");
    var soon = j.items.filter(function (x) { return x.days <= 7; }).length, bd = $("nx-fam-n"); bd.hidden = !soon; bd.textContent = soon;
    var bdays = j.items.filter(function (x) { return x.kind === "birthday"; }), docs = j.items.filter(function (x) { return x.kind === "document"; });
    var first = j.items[0];
    function card(x) {
      var k = FK[x.kind] || FK.event, d = x.days, cls = d === 0 ? "now" : d <= 7 ? "soon" : d <= 30 ? "near" : "";
      var left = d === 0 ? (x.month_only ? "This month" : "Today 🎉") : x.month_only && d < 31 ? "Next month" : d === 1 ? "Tomorrow" : d + " days";
      return '<div class="fm-card ' + cls + '"><div class="fm-ic">' + k[0] + '</div><div class="fm-b"><b>' + esc(x.who || x.title) + "</b><span>" + esc(x.kind === "birthday" ? "Birthday" + (x.turning ? " · turns " + x.turning : "") : x.title) +
        "</span><small>" + esc(x.next_pretty) + (x.note ? " · " + esc(x.note) : "") + '</small></div><div class="fm-left"><b>' + left + "</b>" + (d > 0 && !x.month_only ? "<small>to go</small>" : "") + "</div></div>";
    }
    var h = '<div class="nx-tiles">' + tile("Next up", first ? (first.days === 0 ? "Today" : first.days + " days") : "—", first ? esc((first.kind === "birthday" ? "Birthday" : first.title) + " · " + first.who) : "") +
      tile("This month", j.items.filter(function (x) { return x.days <= 30; }).length, "dates in the next 30 days") +
      tile("Birthdays", bdays.length, "people") + tile("Documents", docs.length, "renewals and expiry dates") + "</div>" +
      (msg ? '<p class="nx-banner ' + (msg[1] ? "ok" : "bad") + '">' + esc(msg[0]) + "</p>" : "") +
      '<p class="fm-note">🔔 Phone notification 7 days before and on the day (8 AM). Document numbers are never stored here.</p>' +
      '<div class="fm-grid">' + j.items.map(card).join("") + "</div>" +
      '<div class="fm-tools"><button type="button" class="btn" id="fm-add">＋ Add a reminder</button><button type="button" class="btn ghost" id="fm-man">✎ Edit list</button></div><div id="fm-form"></div>' +
      (j.past.length ? '<details class="fm-past"><summary>Past dates (' + j.past.length + ")</summary><ul>" + j.past.map(function (x) { return "<li>" + esc(x.title) + " · " + esc(x.who) + " · " + esc(famWhen(x)) + "</li>"; }).join("") + "</ul></details>" : "");
    box.innerHTML = h;
    $("fm-add").onclick = function () { famForm(null); };
    $("fm-man").onclick = famManage;
  }
  function famForm(x) {
    var f = $("fm-form"), yearly = !x || x.when.length === 5, v = x ? x.when : "";
    var dv = yearly ? (v ? "2000-" + v : "") : (v.length === 7 ? v + "-01" : v);
    f.innerHTML = '<div class="fm-form"><h4>' + (x ? "Edit reminder" : "New reminder") + '</h4><div class="fm-row">' +
      '<label>Type<select id="fm-k">' + Object.keys(FK).map(function (k) { return '<option value="' + k + '"' + ((x ? x.kind : "birthday") === k ? " selected" : "") + ">" + FK[k][0] + " " + FK[k][1] + "</option>"; }).join("") + "</select></label>" +
      '<label>Who<input id="fm-w" maxlength="120" placeholder="e.g. Aunt Rosa" value="' + esc(x ? x.who : "") + '"></label>' +
      '<label>What<input id="fm-t" maxlength="120" placeholder="e.g. Birthday, Passport expires" value="' + esc(x ? x.title : "Birthday") + '"></label></div><div class="fm-row">' +
      '<label>Date<input type="date" id="fm-d" value="' + dv + '"></label>' +
      '<label>Repeats<select id="fm-y"><option value="1"' + (yearly ? " selected" : "") + '>Every year</option><option value="0"' + (yearly ? "" : " selected") + ">Once</option></select></label>" +
      '<label>Birth year (optional)<input id="fm-b" inputmode="numeric" maxlength="4" placeholder="e.g. 1985" value="' + (x && x.born ? x.born : "") + '"></label></div>' +
      '<label>Note (optional)<input id="fm-n" maxlength="120" placeholder="e.g. call in the evening, gift idea" value="' + esc(x ? x.note : "") + '"></label>' +
      '<div class="fm-btns"><button type="button" class="btn" id="fm-s">Save</button><button type="button" class="btn ghost" id="fm-c">Cancel</button></div></div>';
    $("fm-c").onclick = function () { f.innerHTML = ""; };
    $("fm-s").onclick = function () {
      var d = $("fm-d").value; if (!d) { alert("Pick a date."); return; }
      var y = $("fm-y").value === "1", item = { id: x ? x.id : "u" + Date.now().toString(36), kind: $("fm-k").value, who: $("fm-w").value.trim(), title: $("fm-t").value.trim() || "Reminder",
        when: y ? d.slice(5) : d, born: $("fm-b").value.trim() || null, note: $("fm-n").value.trim() };
      var all = FAM.all.filter(function (q) { return !x || q.id !== x.id; }).concat([item]);
      this.disabled = true;
      famSave(all).then(function (j) { FAM = j; drawFamily(["Saved.", 1]); }, function (e) { FAM && drawFamily([e.message, 0]); });
    };
    f.scrollIntoView({ behavior: "smooth", block: "center" });
  }
  function famManage() {
    var f = $("fm-form");
    f.innerHTML = '<div class="fm-form"><h4>All reminders (' + FAM.all.length + ')</h4><table class="nx-t fm-t"><tr><th></th><th>Who</th><th>What</th><th>When</th><th></th></tr>' +
      FAM.all.map(function (x) { return "<tr><td>" + (FK[x.kind] || FK.event)[0] + "</td><td>" + esc(x.who) + "</td><td>" + esc(x.title) + "</td><td>" + esc(famWhen(x)) + '</td><td class="fm-act"><button type="button" class="fx-x" data-fe="' + esc(x.id) + '" title="Edit">✎</button><button type="button" class="fx-x" data-fd="' + esc(x.id) + '" title="Delete">✕</button></td></tr>'; }).join("") +
      '</table><div class="fm-btns"><button type="button" class="btn ghost" id="fm-c">Close</button></div></div>';
    $("fm-c").onclick = function () { f.innerHTML = ""; };
    f.querySelectorAll("[data-fe]").forEach(function (b) { b.onclick = function () { famForm(FAM.all.filter(function (q) { return q.id === b.getAttribute("data-fe"); })[0]); }; });
    f.querySelectorAll("[data-fd]").forEach(function (b) {
      b.onclick = function () {
        var x = FAM.all.filter(function (q) { return q.id === b.getAttribute("data-fd"); })[0];
        if (!confirm("Delete this reminder?\n\n" + x.who + " · " + x.title)) return;
        famSave(FAM.all.filter(function (q) { return q.id !== x.id; })).then(function (j) { FAM = j; drawFamily(["Deleted.", 1]); famManage(); }, function (e) { drawFamily([e.message, 0]); });
      };
    });
  }
  function loadAll() {
    loadFamily().catch(fail("nx-fam"));
    loadPush().catch(fail("nx-push"));
    loadSubs().catch(fail("nx-subs"));
    loadHoro().catch(fail("nx-horo"));
    loadSummary().catch(fail("nx-checks"));
    loadGa().catch(fail("nx-ga"));
    loadSc().catch(fail("nx-sc"));
  }

  [].forEach.call(document.querySelectorAll(".nx-per"), function (box) {
    box.addEventListener("click", function (e) {
      var bt = e.target.closest("button"); if (!bt) return;
      [].forEach.call(box.children, function (c) { c.classList.toggle("on", c === bt); });
      state[box.getAttribute("data-k")] = +bt.getAttribute("data-d");
      state.fresh = 0;
      (box.getAttribute("data-k") === "ga" ? loadGa() : loadSc()).catch(fail(box.getAttribute("data-k") === "ga" ? "nx-ga" : "nx-sc"));
    });
  });
  $("nx-refresh").onclick = function () { state.fresh = 1; loadAll(); state.fresh = 0; };

  var gq = new URLSearchParams(location.search).get("google");
  var gmsg = { connected: "Google connected. Traffic and Google search now read with your own read-only access.",
               cancelled: "Google connection was cancelled. Nothing was changed.", expired: "That connection link expired. Click Connect again.",
               failed: "Google did not accept the connection. Click Connect again.", signin: "Sign in first, then click Connect." };
  if (gq) history.replaceState(null, "", location.pathname);

  get("/me").then(function (me) {
    var gate = $("nx-gate");
    if (!me.signed_in) {
      gate.innerHTML = '<div class="acc-card"><p>Private. Only the site owner can open this page. Sign in with the owner Google account.</p>' +
        '<a class="btn acc-g" href="' + API + "/auth/login?next=" + encodeURIComponent(location.origin + location.pathname) + '">Sign in with Google</a></div>';
      return;
    }
    if (!me.admin) { gate.innerHTML = '<div class="acc-card"><p class="acc-msg">No access. This page is for the site owner only.</p></div>'; return; }
    gate.hidden = true;
    $("nx-who").textContent = "Signed in as " + me.email + ". Visible only to the owner. Numbers refresh every 5 minutes.";
    $("nx-refresh").hidden = false;
    $("nx-body").hidden = false;
    if (gq && gmsg[gq]) $("nx-checks").insertAdjacentHTML("beforebegin", '<p class="nx-banner ' + (gq === "connected" ? "ok" : "warn") + '">' + gmsg[gq] + "</p>");
    loadAll();
    try { localStorage.setItem("gsl-owner", "1"); } catch (e) {}
    document.dispatchEvent(new Event("nx-owner"));
  }).catch(function () {
    $("nx-gate").innerHTML = '<div class="acc-card"><p class="acc-msg">The NEXUS service is not reachable right now. Please try again in a minute.</p></div>';
  });
})();

/* GSL NEXUS owner tools: manual plan activation (GCash) and Telegram test. The API checks the owner's sign-in. */
(function () {
  var root = document.getElementById("nx"), f = document.getElementById("nx-grant");
  if (!root || !f) return;
  var API = root.getAttribute("data-api");
  function out(id, text, ok) { var o = document.getElementById(id); o.textContent = text; o.className = "nx-out " + (ok ? "nx-up" : "nx-down"); o.hidden = false; }
  function post(path, body) {
    return fetch(API + path, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body || {}) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j._s = r.status; return j; }); }, function () { return { _s: 0 }; });
  }
  f.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var b = f.querySelector("button"), email = f.email.value.trim();
    var free = f.free && f.free.checked;
    if (!confirm((free ? "Give FREE " : "Activate ") + f.plan.options[f.plan.selectedIndex].text + " for " + email + " for " + f.months.value + " month(s)?" + (free ? " No payment is recorded and no receipt is sent." : ""))) return;
    b.disabled = true;
    post("/nexus/grant", { email: email, plan: f.plan.value, months: +f.months.value || 1, free: !!free }).then(function (j) {
      b.disabled = false;
      out("nx-grant-out", j.ok ? j.text : (j.detail || "Could not activate just now."), j.ok);
      if (j.ok) { f.email.value = ""; if (f.free) f.free.checked = false; }
    });
  });
  document.getElementById("nx-tg").addEventListener("click", function (ev) {
    var b = ev.currentTarget; b.disabled = true;
    post("/nexus/telegram-test").then(function (j) { b.disabled = false; out("nx-tg-out", j.text || j.detail || "No answer.", !!j.ok); });
  });
  document.getElementById("nx-em").addEventListener("click", function (ev) {
    var b = ev.currentTarget; b.disabled = true;
    post("/nexus/email-test").then(function (j) { b.disabled = false; out("nx-em-out", j.text || j.detail || "No answer.", !!j.ok); });
  });
})();

/* GSL NEXUS custom offers: owner sets the price, extras and tip option; the API stores the offer and works out every total. */
(function () {
  var root = document.getElementById("nx"), f = document.getElementById("nx-offer");
  if (!root || !f) return;
  var API = root.getAttribute("data-api");
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };
  function req(path, body) {
    var o = { method: body ? "POST" : "GET", credentials: "include" };
    if (body) { o.headers = { "Content-Type": "application/json" }; o.body = JSON.stringify(body); }
    return fetch(API + path, o).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j._s = r.status; return j; }); }, function () { return { _s: 0 }; });
  }
  var exBox = document.getElementById("nx-ex");
  function addExtra() {
    if (exBox.children.length >= 8) return;
    var d = document.createElement("div"); d.className = "nx-row nx-exr";
    d.innerHTML = '<label>Extra<input data-k="name" maxlength="100" placeholder="Source code / Express delivery"></label><label>Price (USD)<input data-k="usd" type="number" min="1" step="0.01"></label>' +
      '<label>+ days<input data-k="days" type="number" min="0" max="365" value="0"></label><button type="button" class="nx-exdel" aria-label="Remove extra">×</button>';
    exBox.appendChild(d);
  }
  document.getElementById("nx-ex-add").addEventListener("click", addExtra);
  exBox.addEventListener("click", function (ev) { if (ev.target.classList.contains("nx-exdel")) ev.target.parentNode.remove(); });
  function copy(t, b) { (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { b.textContent = "Copied"; setTimeout(function () { b.textContent = "Copy link"; }, 1500); }, function () { prompt("Copy this link:", t); }); }
  function list() {
    req("/nexus/offers").then(function (j) {
      var box = document.getElementById("nx-offers");
      if (j._s !== 200) { box.innerHTML = '<p class="nx-down">' + esc(j.detail || "Could not load offers.") + "</p>"; return; }
      if (!j.offers.length) { box.innerHTML = "<p>No offers yet.</p>"; return; }
      box.innerHTML = '<ul class="nx-ofl">' + j.offers.map(function (o) {
        var st = { open: "Waiting for payment", paid: "Paid", cancelled: "Cancelled" }[o.status] || o.status;
        return '<li><div><b>' + esc(o.title) + '</b><span>' + esc(o.email) + " · $" + (+o.price).toFixed(2) + (o.extras.length ? " · " + o.extras.length + " extra" + (o.extras.length > 1 ? "s" : "") : "") +
          " · " + esc(String(o.created_at).slice(0, 10)) + '</span></div><em class="nx-st-' + esc(o.status) + '">' + esc(st) + "</em>" +
          (o.status === "open" ? '<button class="btn ghost" type="button" data-copy="' + esc(o.link) + '">Copy link</button><button class="btn ghost" type="button" data-cancel="' + esc(o.id) + '">Cancel</button>' : "") + "</li>";
      }).join("") + "</ul>";
    });
  }
  document.getElementById("nx-offers").addEventListener("click", function (ev) {
    var b = ev.target.closest("button"); if (!b) return;
    if (b.hasAttribute("data-copy")) return copy(b.getAttribute("data-copy"), b);
    if (b.hasAttribute("data-cancel") && confirm("Cancel this offer? The client will no longer be able to pay it.")) {
      b.disabled = true; req("/nexus/offers/" + b.getAttribute("data-cancel") + "/cancel", {}).then(function (j) { if (!j.ok) alert(j.detail || "Could not cancel."); list(); });
    }
  });
  f.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var extras = Array.prototype.map.call(exBox.querySelectorAll(".nx-exr"), function (r) {
      return { name: r.querySelector('[data-k="name"]').value.trim(), usd: +r.querySelector('[data-k="usd"]').value, days: +r.querySelector('[data-k="days"]').value || 0 };
    }).filter(function (x) { return x.name; });
    var body = { email: f.email.value.trim(), title: f.title.value.trim(), details: f.details.value.trim(), price: +f.price.value, days: +f.days.value || 0,
      extras: extras, tips: f.tips.checked, send: f.send.checked };
    if (!confirm("Create an offer of $" + body.price.toFixed(2) + " for " + body.email + "?")) return;
    var b = f.querySelector('button[type="submit"]'), out = document.getElementById("nx-offer-out"); b.disabled = true;
    req("/nexus/offers", body).then(function (j) {
      b.disabled = false; out.hidden = false; out.className = "nx-out " + (j.ok ? "nx-up" : "nx-down");
      if (!j.ok) { out.textContent = j.detail || "Could not create the offer."; return; }
      out.innerHTML = "Offer created" + (j.emailed ? " and e-mailed to the client." : ". Send the client this link:") +
        '<input readonly class="nx-link" value="' + esc(j.link) + '"><button class="btn ghost" type="button" id="nx-cp">Copy link</button>';
      document.getElementById("nx-cp").addEventListener("click", function (e) { copy(j.link, e.currentTarget); });
      f.reset(); exBox.innerHTML = ""; list();
    });
  });
  var tries = 0, t = setInterval(function () { if (!document.getElementById("nx-body").hidden || ++tries > 40) { clearInterval(t); if (tries <= 40) list(); } }, 500);
})();

/* GSL NEXUS inbox: mail to admin@ / support@ (copied here by the Cloudflare Email Worker). Read, reply (sent from that
   address through Resend), mark unread, delete. Owner only: the API checks the sign-in. Message text is always escaped. */
(function () {
  var root = document.getElementById("nx"), list = document.getElementById("nx-iblist");
  if (!root || !list) return;
  var API = root.getAttribute("data-api"), view = document.getElementById("nx-ibread"), box = "", cur = null;
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };
  function req(path, body) {
    var o = { method: body ? "POST" : "GET", credentials: "include" };
    if (body) { o.headers = { "Content-Type": "application/json" }; o.body = JSON.stringify(body); }
    return fetch(API + path, o).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j._s = r.status; return j; }); }, function () { return { _s: 0 }; });
  }
  function when(t) { var d = new Date(String(t).replace(" ", "T") + "Z"); return isNaN(d) ? t : d.toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }); }
  function load() {
    req("/nexus/inbox" + (box ? "?box=" + box : "")).then(function (j) {
      if (j._s !== 200) { list.innerHTML = '<p class="nx-down">' + esc(j.detail || "Could not load the inbox.") + "</p>"; return; }
      var head = j.configured ? "" : '<p class="nx-ibwarn">Not connected yet: INBOUND_SECRET is not set on gsl-api. Mail still arrives in Gmail.</p>';
      var unread = j.mail.filter(function (m) { return !m.is_read; }).length;
      var h2 = document.querySelector("#nx-inbox-sec h2"); if (h2) h2.firstChild.nodeValue = "Inbox" + (unread ? " (" + unread + ") " : " ");
      list.innerHTML = head + (j.mail.length ? j.mail.map(function (m) {
        return '<button type="button" class="nx-ibrow' + (m.is_read ? "" : " un") + (cur === m.id ? " sel" : "") + '" data-id="' + esc(m.id) + '"><span class="nx-ibtop"><b>' + esc(m.sender_name || m.sender) +
          "</b><em>" + esc(when(m.received_at)) + '</em></span><span class="nx-ibsub">' + (m.replied_at ? "↩ " : "") + esc(m.subject) + '</span><span class="nx-ibpre"><i class="nx-ibbox">' + esc(m.mailbox) + "@</i> " +
          esc(m.preview) + (m.files ? " 📎" + m.files : "") + "</span></button>"; }).join("") : '<p class="nx-ibhint">No messages yet.</p>');
    });
  }
  function open(id) {
    cur = id; view.innerHTML = '<p class="nx-load">Loading…</p>';
    req("/nexus/inbox/" + encodeURIComponent(id)).then(function (m) {
      if (m._s !== 200) { view.innerHTML = '<p class="nx-down">' + esc(m.detail || "Could not open this message.") + "</p>"; return; }
      view.innerHTML = '<div class="nx-ibhead"><h3>' + esc(m.subject) + '</h3><p><b>' + esc(m.sender_name || "") + "</b> &lt;" + esc(m.sender) + "&gt; → " + esc(m.mailbox) + "@goldstrategyinspector.com · " + esc(when(m.received_at)) + " " +
        (m.replied_at ? '<span class="nx-ibrep">Replied</span>' : "") + "</p>" + (m.attachments.length ? '<p class="nx-ibfiles">📎 ' + m.attachments.map(esc).join(", ") + " <small>(open the original in Gmail to download)</small></p>" : "") +
        '</div><div class="nx-ibbody">' + esc(m.body || "(no text)") + '</div><div class="nx-ibreply"><textarea id="nx-ibtext" rows="6" placeholder="Write your reply. It is sent from ' + esc(m.mailbox) + '@goldstrategyinspector.com"></textarea>' +
        '<div class="nx-ibbtns"><button class="btn" type="button" id="nx-ibsend">Send reply</button><button class="btn ghost" type="button" id="nx-ibun">Mark unread</button><button class="btn ghost" type="button" id="nx-ibdel">Delete</button></div><p class="nx-out" id="nx-ibout" hidden></p></div>';
      load();
    });
  }
  function compose() {   /* new e-mail to one address; the API sends it from the chosen mailbox */
    cur = null; list.querySelectorAll(".sel").forEach(function (x) { x.classList.remove("sel"); });
    view.innerHTML = '<div class="nx-ibhead"><h3>New message</h3></div><form class="nx-ibreply nx-ibnew" id="nx-ibnf" autocomplete="off">' +
      '<label>From<select name="mailbox"><option value="support">support@goldstrategyinspector.com</option><option value="admin">admin@goldstrategyinspector.com</option></select></label>' +
      '<label>To (one address)<input name="to" type="email" required maxlength="200"></label><label>Subject<input name="subject" required maxlength="300"></label>' +
      '<label>Message<textarea name="text" rows="10" required></textarea></label><div class="nx-ibbtns"><button class="btn" type="submit">Send message</button></div><p class="nx-out" id="nx-ibnout" hidden></p></form>';
    var f = document.getElementById("nx-ibnf"); f.to.focus();
    f.addEventListener("submit", function (ev) {
      ev.preventDefault(); var b = f.querySelector("button"), out = document.getElementById("nx-ibnout"); if (b.disabled) return;
      b.disabled = true;
      req("/nexus/compose", { mailbox: f.mailbox.value, to: f.to.value.trim(), subject: f.subject.value.trim(), text: f.text.value.trim() }).then(function (j) {
        b.disabled = false; out.hidden = false; out.className = "nx-out " + (j.ok ? "nx-up" : "nx-down");
        out.textContent = j.text || j.detail || "No answer. Check with the client before sending again, it may have gone out.";
        if (j.ok) f.to.value = "";   /* subject and text stay, so the same note can go to the next person */
      });
    });
  }
  list.addEventListener("click", function (ev) { var b = ev.target.closest("[data-id]"); if (b) open(b.getAttribute("data-id")); });
  view.addEventListener("click", function (ev) {
    var b = ev.target.closest("button"); if (!b || !cur) return;
    var out = document.getElementById("nx-ibout");
    if (b.id === "nx-ibsend") {
      var t = document.getElementById("nx-ibtext").value.trim(); if (!t) return;
      b.disabled = true; req("/nexus/inbox/" + encodeURIComponent(cur) + "/reply", { text: t }).then(function (j) {
        b.disabled = false; out.hidden = false; out.className = "nx-out " + (j.ok ? "nx-up" : "nx-down"); out.textContent = j.text || j.detail || "No answer.";
        if (j.ok) { document.getElementById("nx-ibtext").value = ""; load(); }
      });
    } else if (b.id === "nx-ibun") {
      req("/nexus/inbox/" + encodeURIComponent(cur) + "/unread", {}).then(function () { cur = null; view.innerHTML = '<p class="nx-ibhint">Marked unread.</p>'; load(); });
    } else if (b.id === "nx-ibdel" && confirm("Delete this message from the NEXUS inbox? The copy in Gmail stays.")) {
      req("/nexus/inbox/" + encodeURIComponent(cur) + "/delete", {}).then(function () { cur = null; view.innerHTML = '<p class="nx-ibhint">Deleted.</p>'; load(); });
    }
  });
  document.getElementById("nx-ibtabs").addEventListener("click", function (ev) {
    var b = ev.target.closest("button"); if (!b) return;
    if (b.id === "nx-ib-new") { compose(); return; }
    if (b.id !== "nx-ib-ref") { box = b.getAttribute("data-box"); this.querySelectorAll("[data-box]").forEach(function (x) { x.classList.toggle("on", x === b); }); }
    load();
  });
  var tries = 0, t = setInterval(function () { if (!document.getElementById("nx-body").hidden || ++tries > 40) { clearInterval(t); if (tries <= 40) { load(); setInterval(load, 60000); } } }, 500);
})();
