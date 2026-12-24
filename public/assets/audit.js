/* Gold Strategy Lab Inspector (main-site version). Files are sent to api.goldstrategyinspector.com for each check,
   analysed in memory and not stored. Plan limits are checked on the server from the signed-in session. */
(function () {
  var root = document.getElementById("ia");
  if (!root) return;
  var API = root.getAttribute("data-api"), SITE = root.getAttribute("data-site");
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };
  var LANGS = [["en", "English"], ["fr", "Français"], ["es", "Español"], ["ar", "العربية"], ["pt", "Português"], ["bn", "বাংলা"],
    ["tl", "Tagalog"], ["hi", "हिन्दी"], ["ur", "اردو"], ["id", "Bahasa Indonesia"], ["tr", "Türkçe"], ["ru", "Русский"]];
  var REPAIRABLE = { pine: 1, python: 1, java: 1, mql: 1, javascript: 1 };  /* languages AI Repair Studio can fix */
  var CERT = { confirmed: "Confirmed", potential: "Potential", unsupported: "Not analysed", info: "Info" };
  var S = { pine: [], trades: [], src: {}, res: null, me: null, filt: { confirmed: 1, potential: 1, unsupported: 1, info: 0 }, tab: "ov" };

  function n2(v, d) {
    if (v == null || v === "" || isNaN(v)) return "n/a";
    return Number(v).toLocaleString("en-US", { minimumFractionDigits: d == null ? 2 : d, maximumFractionDigits: d == null ? 2 : d });
  }
  function pct(v) { return v == null ? "n/a" : n2(v, 1) + "%"; }
  function tile(label, value, sub, cls) {
    return '<div class="ia-t' + (cls ? " " + cls : "") + '"><span>' + esc(label) + "</span><b>" + value + "</b>" + (sub ? "<small>" + sub + "</small>" : "") + "</div>";
  }
  function table(head, rows, right) {
    if (!rows || !rows.length) return '<p class="ia-empty">Nothing to show.</p>';
    right = right || [];
    return '<div class="ia-tw"><table class="ia-tb"><tr>' + head.map(function (h, i) { return "<th" + (right.indexOf(i) >= 0 ? ' class="r"' : "") + ">" + esc(h) + "</th>"; }).join("") +
      "</tr>" + rows.map(function (r) { return "<tr>" + r.map(function (c, i) { return "<td" + (right.indexOf(i) >= 0 ? ' class="r"' : "") + ">" + c + "</td>"; }).join("") + "</tr>"; }).join("") + "</table></div>";
  }
  function msg(text, kind) {
    var m = $("ia-msg");
    if (!text) { m.hidden = true; return; }
    m.className = "ia-msg" + (kind ? " " + kind : ""); m.innerHTML = text; m.hidden = false;
  }
  function lockCard(plan, what) {
    var play = document.documentElement.classList.contains("gsl-play"); /* Google Play app: no plan names (Play payments policy) */
    return '<div class="ia-lock"><b>' + (play ? "🔒 Available to members:" : "🔒 Included in the " + esc(plan) + " plan:") + "</b> " + esc(what) + ".<p>" +
      (S.me && S.me.signed_in ? "Your plan: " + esc(S.me.plan_label) + ". " : "Already a member? <a href=\"" + loginUrl() + "\">Sign in</a>. ") +
      '<a href="pricing.html">See plans</a></p></div>';
  }
  var PL = (document.documentElement.lang || "en").slice(0, 2), PRE = PL === "en" ? "" : "/" + PL; /* page language and its folder */
  function loginUrl() { return API + "/auth/login?next=" + encodeURIComponent(SITE + PRE + "/audit.html"); }

  /* ---------- account chip ---------- */
  function who() {
    fetch(API + "/me", { credentials: "include" }).then(function (r) { return r.json(); }).then(function (j) {
      S.me = j;
      $("ia-who").innerHTML = j.signed_in
        ? '<span class="ia-chip">' + esc(j.email) + " · <b>" + esc(j.plan_label) + "</b></span>"
        : '<a class="btn ghost ia-sign" href="' + loginUrl() + '">Sign in with Google</a>';
    }).catch(function () { $("ia-who").innerHTML = ""; });
  }

  /* ---------- files ---------- */
  function okType(f, kinds) { var n = f.name.toLowerCase(); return kinds.some(function (k) { return n.slice(-k.length) === k; }); }
  function addFiles(list, kind) {
    var kinds = kind === "pine" ? [".pine", ".mq5", ".mq4", ".mqh", ".py", ".pyw", ".cs", ".js", ".mjs", ".cjs", ".ts", ".mts", ".java", ".el", ".tos", ".thinkscript", ".afl", ".c", ".h", ".cpp", ".cc", ".hpp", ".go", ".rs", ".kt", ".kts", ".swift", ".scala", ".dart", ".php", ".efs", ".sol", ".rb", ".r", ".jl", ".pl", ".sh", ".ps1", ".lua", ".sql", ".m", ".vb", ".bas", ".pas", ".f90", ".ex", ".exs", ".hs", ".clj", ".nim", ".txt"] : [".csv", ".xlsx", ".xls"], max = 5, bad = [];
    Array.prototype.forEach.call(list, function (f) {
      if (!okType(f, kinds)) { bad.push(f.name); return; }
      var arr = S[kind];
      arr = arr.filter(function (x) { return x.name !== f.name; });
      if (arr.length >= max) { bad.push(f.name + " (max " + max + ")"); return; }
      arr.push(f); S[kind] = arr;
      if (kind === "pine") f.text().then(function (t) { S.src[f.name] = t.split(/\r?\n/); });
    });
    if (bad.length) msg("Not added: " + esc(bad.join(", ")) + ". Use " + kinds.join(", ") + " files.", "bad"); else msg("");
    chips();
  }
  function chips() {
    ["pine", "trades"].forEach(function (k) {
      $("ia-" + k + "-list").innerHTML = S[k].map(function (f, i) {
        return '<span class="ia-file">' + esc(f.name) + ' <small>' + Math.max(1, Math.round(f.size / 1024)) + ' KB</small><button type="button" data-k="' + k + '" data-i="' + i + '" aria-label="Remove ' + esc(f.name) + '">×</button></span>';
      }).join("");
    });
    $("ia-run").disabled = !S.pine.length && !S.trades.length && !$("ia-paste-txt").value.trim();
  }
  function drop(id, kind) {
    var z = $(id), inp = z.querySelector("input");
    inp.addEventListener("change", function () { addFiles(inp.files, kind); inp.value = ""; });
    ["dragenter", "dragover"].forEach(function (e) { z.addEventListener(e, function (ev) { ev.preventDefault(); z.classList.add("on"); }); });
    ["dragleave", "drop"].forEach(function (e) { z.addEventListener(e, function (ev) { ev.preventDefault(); z.classList.remove("on"); }); });
    z.addEventListener("drop", function (ev) { if (ev.dataTransfer) addFiles(ev.dataTransfer.files, kind); });
  }
  function profile() { return "{}"; } /* market and cost settings now live in Trader tools (trading cost calculator) */
  function form(extra) {
    var fd = new FormData();
    S.pine.forEach(function (f) { fd.append("pine", f, f.name); });
    S.trades.forEach(function (f) { fd.append("trades", f, f.name); });
    fd.append("profile", profile());
    fd.append("ui", PL);   /* server text (findings, explanations) in the page language */
    var cn = $("ia-cn-txt").value.trim();
    if (cn) fd.append("notes", JSON.stringify({ "TradingView compiler output": cn }));
    Object.keys(extra || {}).forEach(function (k) { fd.append(k, extra[k]); });
    return fd;
  }
  function post(path, fd, blob) {
    var ctl = new AbortController(), t = setTimeout(function () { ctl.abort(); }, 90000);
    return fetch(API + path, { method: "POST", body: fd, credentials: "include", signal: ctl.signal }).then(function (r) {
      clearTimeout(t);
      if (r.ok) return blob ? r.blob().then(function (b) { return { blob: b, cd: r.headers.get("content-disposition") || "" }; }) : r.json();
      return r.json().then(function (j) { throw new Error(j.detail || j.error || ("Error " + r.status)); },
        function () { throw new Error(r.status === 413 ? "File too large." : "The inspector could not answer (error " + r.status + "). Please try again."); });
    }, function (e) { clearTimeout(t); throw new Error(e.name === "AbortError" ? "The check took too long. Please try again." : "Could not reach the inspector. Check your connection and try again."); });
  }

  /* ---------- run ---------- */
  function run() {
    var paste = $("ia-paste-txt").value;
    if (paste.trim()) {
      var pf = new File([paste], "pasted-script.txt", { type: "text/plain" });
      S.pine = S.pine.filter(function (x) { return x.name !== pf.name; }); S.pine.push(pf); S.src[pf.name] = paste.split(/\r?\n/);
      $("ia-paste-txt").value = ""; $("ia-paste").open = false; chips();
    }
    if (!S.pine.length && !S.trades.length) { msg("Add a strategy file (or paste code) or a trade export first.", "bad"); return; }
    var b = $("ia-run"); b.disabled = true; b.textContent = "Inspecting…";
    msg('<span class="ia-spin"></span> Checking your files. This usually takes a few seconds.');
    post("/inspect/run", form()).then(function (j) {
      S.res = j; S.cmp = S.gold = null; S.chat = []; msg(""); render(); $("ia-res").hidden = false;
      $("ia-res").scrollIntoView({ behavior: "smooth", block: "start" });
    }).catch(function (e) { msg(esc(e.message), "bad"); }).then(function () { b.disabled = false; b.textContent = "Inspect now"; chips(); });
  }

  /* ---------- rendering ---------- */
  function badge(c) { return '<span class="ia-b ia-' + esc(c) + '">' + esc(CERT[c] || c) + "</span>"; }
  function codeAround(file, line) {
    var L = S.src[file]; if (!L || !line) return "";
    var a = Math.max(1, line - 3), z = Math.min(L.length, line + 3), out = [];
    for (var i = a; i <= z; i++) out.push('<span class="' + (i === line ? "hl" : "") + '"><i>' + i + "</i>" + esc(L[i - 1]) + "</span>");
    return '<pre class="ia-code">' + out.join("\n") + "</pre>";
  }
  function findingList(fs, empty) {
    fs = fs.filter(function (f) { return S.filt[f.certainty]; });
    if (!fs.length) return '<p class="ia-empty">' + esc(empty || "No findings for the selected filters.") + "</p>";
    return '<ul class="ia-fl">' + fs.map(function (f) {
      return '<li class="sev-' + esc(f.severity) + '"><details><summary>' + badge(f.certainty) + '<span class="ia-rule">' + esc(f.rule_id) + "</span>" +
        '<span class="ia-ln">' + (f.line ? "line " + f.line : "whole script") + (S.res.scripts.length > 1 ? " · " + esc(f.file) : "") + "</span>" +
        '<span class="ia-m">' + esc(f.message) + "</span></summary>" +
        (codeAround(f.file, f.line) || (f.snippet ? '<pre class="ia-code"><span class="hl">' + esc(f.snippet) + "</span></pre>" : "")) +
        (f.recommendation ? '<p class="ia-fix"><b>How to fix:</b> ' + esc(f.recommendation) + "</p>" : "") +
        '<p class="ia-meta">Category: ' + esc(f.category) + " · Severity: " + esc(f.severity) + "</p></details></li>";
    }).join("") + "</ul>";
  }
  function filters(all) {
    return '<div class="ia-filt">' + Object.keys(CERT).map(function (c) {
      var n = all.filter(function (f) { return f.certainty === c; }).length;
      return '<button type="button" data-c="' + c + '" class="' + (S.filt[c] ? "on" : "") + '">' + esc(CERT[c]) + " <small>" + n + "</small></button>";
    }).join("") + "</div>";
  }
  function ov() {
    var j = S.res, rp = j.report, h = "";
    if (rp.health) {
      var hs = rp.health;
      h += '<div class="ia-score"><div class="ia-ring" style="--v:' + (hs.overall || 0) + '"><b>' + (hs.overall == null ? "n/a" : hs.overall) + "</b><small>/100</small></div><div><span class=\"ia-cap\">Strategy Health Score</span><h3>" + esc(hs.verdict) +
        "</h3><p>Based on " + hs.assessed + " of " + hs.total + " categories" + (hs.not_assessed.length ? ". Not assessed: " + esc(hs.not_assessed.join(", ")) + " (never counted as a pass)" : "") + "." +
        (hs.capped ? " Capped at 59 because a confirmed critical error exists." : "") + "</p></div></div>";
    } else h += lockCard(rp.locked, "the Strategy Health Score");
    h += '<div class="ia-tiles">' + ["integrity", "performance", "risk"].map(function (k) {
      var r = rp.ratings[k]; return tile(k.charAt(0).toUpperCase() + k.slice(1) + " rating", esc(r.grade) + (r.score != null ? " <small>" + r.score + "</small>" : ""), esc(r.note || ""), "g-" + String(r.grade).charAt(0));
    }).join("") + tile("Critical errors", rp.critical, "confirmed", rp.critical ? "bad" : "") + tile("Warnings", rp.warnings, "to review", rp.warnings ? "warn" : "") + "</div>";
    j.scripts.forEach(function (s) {
      h += '<div class="ia-sc"><h3>' + esc(s.name) + '</h3><p class="ia-meta">' + (s.language && s.language !== "pine" ? esc(s.type || s.language) : "Pine v" + esc(s.pine_version || "?") + " · " + esc(s.type || "no declaration")) + " · " + s.lines + " lines</p>" +
        '<div class="ia-tiles ia-4">' + tile("Confirmed", s.counts.confirmed, "errors found", s.counts.confirmed ? "bad" : "ok") + tile("Potential", s.counts.potential, "need review", s.counts.potential ? "warn" : "") +
        tile("Not analysed", s.counts.unsupported, "outside the rules") + tile("Info", s.counts.info, "notes") + "</div>" +
        (S.src[s.name] && REPAIRABLE[s.language || "pine"] ? '<p class="ia-fixit"><button type="button" class="btn" data-fix="' + esc(s.name) + '">Fix ' + (j.scripts.length > 1 ? esc(s.name) : "this script") + ' in AI Repair Studio →</button> <span class="ia-meta">Opens AI Repair Studio with this script already loaded. No upload again.</span></p>' : "") + "</div>";
    });
    if (j.trade_errors.length) h += '<div class="ia-warn">' + j.trade_errors.map(esc).join("<br>") + "</div>";
    if (!j.scripts.length) h += '<p class="ia-empty">No strategy code added: only the trade statistics were checked.</p>';
    h += '<p class="ia-next"><b>Next step →</b> ' + (j.scripts.length ? 'Open <a href="#" data-go="fi">Findings</a> to see each problem with its line number. ' + (!REPAIRABLE[j.scripts[0].language || "pine"] ? "" : 'Want them fixed? <a href="#" data-fix="' + esc(j.scripts[0].name) + '">Fix in AI Repair Studio</a>.') : 'Open <a href="#" data-go="pf">Performance</a>.') + "</p>";
    return h + '<p class="ia-disc">' + esc(rp.disclaimer) + "</p>";
  }
  function fi() {
    var all = [].concat.apply([], S.res.scripts.map(function (s) { return s.findings; }));
    if (!S.res.scripts.length) return '<p class="ia-empty">Add a strategy code file to see code findings.</p>';
    return "<p class=\"ia-lead\">Every finding has a certainty level. <b>Confirmed</b> is a definite rule match; <b>Potential</b> needs a human look. Click a finding to see the code and the fix.</p>" + filters(all) + findingList(all);
  }
  function rp() {
    var all = [].concat.apply([], S.res.scripts.map(function (s) { return s.findings.filter(function (f) { return f.category === "integrity"; }); }));
    if (!S.res.scripts.length) return '<p class="ia-empty">Add a strategy code file to check repainting.</p>';
    return '<p class="ia-lead">Look-ahead bias, <code>request.security()</code> use, future-data references and signals on unconfirmed bars: things that make history look better than live trading.</p>' + filters(all) + findingList(all, "No repainting or look-ahead findings for the selected filters.");
  }
  function sl() {
    if (!S.res.scripts.length) return '<p class="ia-empty">Add a strategy code file to review its strategy logic.</p>';
    return S.res.scripts.map(function (s) {
      var st = s.strategy, h = '<div class="ia-sc"><h3>' + esc(s.name) + "</h3>";
      if (!st.is_strategy) h += '<p class="ia-meta">Indicator or library: strategy checks do not apply. Alert checks are shown below.</p>';
      else {
        var c = st.counts;
        h += '<div class="ia-tiles ia-4">' + tile("Entries", c.entry) + tile("Exits", c.exit) + tile("Closes", c.close) + tile("Inputs", c.inputs) + "</div>";
        h += '<h4>Risk-control checklist</h4>' + table(["Control", "Found", "Weight", "What counts"], st.risk.map(function (r) {
          return [esc(r.control), r.present ? '<span class="ia-yes">✓ yes</span>' : '<span class="ia-no">✗ no</span>', r.weight, esc(r.basis)];
        }), [2]);
        h += "<h4>Declaration settings</h4>" + table(["Setting", "Value"], Object.keys(st.declaration).map(function (k) { return [esc(k === "_title" ? "title" : k), "<code>" + esc(st.declaration[k]) + "</code>"]; }));
        h += "<h4>Orders found</h4>" + table(["Kind", "Line", "Id", "Direction", "Code"], st.orders.map(function (o) {
          return [esc(o.kind), o.line, esc(o.id), esc(o.direction), "<code>" + esc(o.snippet) + "</code>"]; }), [1]);
      }
      var fs = s.findings.filter(function (f) { return f.category === "strategy" || f.category === "alerts"; });
      return h + "<h4>Strategy and alert findings</h4>" + findingList(fs, "No strategy or alert findings for the selected filters.") + "</div>";
    }).join("");
  }
  function lineChart(pts) {
    if (!pts || pts.length < 2) return "";
    var W = 900, H = 240, P = 44, ys = pts.map(function (p) { return p[1]; }), lo = Math.min.apply(null, ys), hi = Math.max.apply(null, ys);
    if (hi === lo) { hi += 1; lo -= 1; }
    var x = function (i) { return P + i * (W - P - 10) / (pts.length - 1); }, y = function (v) { return 10 + (H - 40) * (1 - (v - lo) / (hi - lo)); };
    var d = pts.map(function (p, i) { return (i ? "L" : "M") + x(i).toFixed(1) + " " + y(p[1]).toFixed(1); }).join(" ");
    var grid = [0, .5, 1].map(function (f) { var v = lo + (hi - lo) * f; return '<line class="ia-gl" x1="' + P + '" x2="' + (W - 10) + '" y1="' + y(v) + '" y2="' + y(v) + '"/><text class="ia-ax" x="' + (P - 6) + '" y="' + (y(v) + 4) + '" text-anchor="end">' + Math.round(v).toLocaleString("en-US") + "</text>"; }).join("");
    return '<svg class="ia-svg" viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="none" role="img" aria-label="Equity curve">' + grid +
      '<path d="' + d + " L" + x(pts.length - 1) + " " + (H - 30) + " L" + P + " " + (H - 30) + ' Z" fill="rgba(227,187,85,.10)"/><path d="' + d + '" fill="none" stroke="#e3bb55" stroke-width="2" vector-effect="non-scaling-stroke"/>' +
      '<text class="ia-ax" x="' + P + '" y="' + (H - 10) + '">' + esc(pts[0][0].slice(0, 10)) + '</text><text class="ia-ax" x="' + (W - 10) + '" y="' + (H - 10) + '" text-anchor="end">' + esc(pts[pts.length - 1][0].slice(0, 10)) + "</text></svg>";
  }
  function bars(rows) {
    if (!rows || !rows.length) return "";
    var W = 900, H = 200, P = 10, mx = Math.max.apply(null, rows.map(function (r) { return Math.abs(r.net_pnl) || 0; })) || 1, bw = (W - 2 * P) / rows.length, mid = H / 2;
    return '<svg class="ia-svg ia-bars" viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="none" role="img" aria-label="Monthly net result"><line class="ia-gl" x1="0" x2="' + W + '" y1="' + mid + '" y2="' + mid + '"/>' + rows.map(function (r, i) {
      var v = r.net_pnl || 0, h = Math.abs(v) / mx * (mid - 8);
      return '<rect x="' + (P + i * bw + bw * .15).toFixed(1) + '" width="' + (bw * .7).toFixed(1) + '" y="' + (v >= 0 ? mid - h : mid).toFixed(1) + '" height="' + Math.max(1, h).toFixed(1) + '" fill="' + (v >= 0 ? "#62d6ac" : "#ff7a6b") + '"><title>' + esc(r.month) + ": " + n2(v) + " (" + r.trades + " trades)</title></rect>";
    }).join("") + "</svg>";
  }
  function grp(rows, key) {
    var L = { engine: "Engine (entry signal)", session: "Session", direction: "Direction", timeframe: "Timeframe", k: "Group" };
    return table([L[key] || key, "Trades", "Win rate", "Net P&L", "Profit factor", "Expectancy", "Max drawdown"],
      (rows || []).map(function (r) { return [esc(r[key]), r.trades, pct(r.win_rate_pct), n2(r.net_pnl), n2(r.profit_factor), n2(r.expectancy), n2(r.max_drawdown_abs)]; }), [1, 2, 3, 4, 5, 6]);
  }
  function pf() {
    var p = S.res.performance;
    if (!p) return '<div class="ia-empty"><p>No trade export added.</p><p>In TradingView open <b>Strategy Tester → List of trades → Export</b>, then add that CSV or Excel file in step 2 and run the check again.</p></div>' +
      (S.res.trade_errors.length ? '<div class="ia-warn">' + S.res.trade_errors.map(esc).join("<br>") + "</div>" : "");
    var m = p.metrics, h = "";
    h += '<p class="ia-lead">' + esc(p.files.map(function (f) { return f.name + " (" + f.trades + " trades)"; }).join(", ")) + ". Sample: <b>" + esc(m.reliability) + "</b>. Basis: " + esc(m.basis) + ".</p>";
    p.files.forEach(function (f) { f.warnings.forEach(function (w) { h += '<div class="ia-warn">' + esc(f.name + ": " + w) + "</div>"; }); });
    h += '<p class="ia-meta">Results use the P&amp;L in your export. To see what spread, commission and slippage add per trade, use the <a href="gold-calculators.html#cost">trading cost calculator</a> in Trader tools.</p>';
    p.cost_notes.forEach(function (c) { h += '<p class="ia-meta">' + esc(c) + "</p>"; });
    h += '<div class="ia-tiles">' + tile("Trades", m.trades) + tile("Win rate", pct(m.win_rate_pct)) + tile("Profit factor", n2(m.profit_factor), "", m.profit_factor >= 1 ? "ok" : "bad") +
      tile("Expectancy / trade", n2(m.expectancy), "95%: " + n2(m.expectancy_ci95_low, 1) + " … " + n2(m.expectancy_ci95_high, 1)) + tile("Net P&L", n2(m.net_pnl), "", m.net_pnl >= 0 ? "ok" : "bad") +
      tile("Avg win", n2(m.avg_win)) + tile("Avg loss", n2(m.avg_loss)) + tile("Max drawdown", n2(m.max_drawdown_abs), m.max_drawdown_pct != null ? pct(m.max_drawdown_pct) : "closed trades") +
      tile("Longest losing streak", m.max_losing_streak) + tile("Avg trade length", n2(m.avg_trade_hours, 1) + " h") + "</div>";
    h += '<h4>Equity curve <small>closed trades</small></h4>' + lineChart(p.curve);
    h += "<h4>Monthly net result</h4>" + bars(p.monthly) + '<details class="ia-more"><summary>Monthly table</summary>' + table(["Month", "Trades", "Net P&L", "Win rate"], (p.monthly || []).map(function (r) { return [esc(r.month), r.trades, n2(r.net_pnl), pct(r.win_rate_pct)]; }), [1, 2, 3]) + "</details>";
    h += "<h4>By engine</h4>" + grp(p.by_engine, "engine") + "<h4>By session <small>entry time</small></h4>" + grp(p.by_session, "session") + "<h4>By direction</h4>" + grp(p.by_direction, "direction");
    var e = p.exposure || {};
    h += "<h4>Exposure</h4>" + table(["Measure", "Value"], [["Most positions open at once", e.max_concurrent_positions], ["Most net long / short", (e.max_net_long || 0) + " / " + (e.max_net_short || 0)],
      ["Time in the market", pct(e.time_in_market_pct)], ["Average open positions", n2(e.avg_concurrent_positions)], ["Period", esc(String(e.span_start || "").slice(0, 10) + " → " + String(e.span_end || "").slice(0, 10))]], [1]);
    return h + '<p class="ia-disc">Historical statistics from your export, not a prediction. Drawdown is measured on closed trades, so it is usually lower than TradingView\'s intrabar figure.</p>';
  }
  function rpt() {
    var j = S.res, r = j.report, h = "";
    if (r.health) {
      var hs = r.health;
      h += "<h4>Strategy Health Score: " + (hs.overall == null ? "n/a" : hs.overall + "/100") + " · " + esc(hs.verdict) + "</h4>" +
        table(["Category", "Weight", "Score", "Basis"], hs.categories.map(function (c) { return [esc(c.label), c.weight, c.score == null ? "n/a" : c.score, esc(c.note)]; }), [1, 2]) +
        '<details class="ia-more"><summary>How the score is calculated</summary><ul>' + hs.method.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul></details>";
      var rl = r.reliability;
      h += "<h4>Backtest reliability " + (rl.score != null ? "<small>" + rl.score + "/100 (" + esc(rl.grade) + ")</small>" : "<small>not assessed</small>") + "</h4><p class=\"ia-meta\">" + esc(rl.note) + "</p>" +
        (rl.factors.length ? table(["Check", "Result"], rl.factors.map(function (f) { return [esc(f[0]), esc(f[1])]; })) : "") +
        rl.flags.map(function (f) { return '<div class="ia-warn">' + esc(f) + "</div>"; }).join("") + rl.context.map(function (c) { return '<p class="ia-meta">' + esc(c) + "</p>"; }).join("");
      if (r.explanations.length) h += "<h4>Plain-language explanations <small>" + r.explanations.length + " rules triggered</small></h4>" + '<ul class="ia-ex">' + r.explanations.map(function (x) {
        return "<li><details><summary>" + badge(x.certainty) + '<span class="ia-rule">' + esc(x.rule_id) + "</span> " + esc(x.name) + ' <span class="ia-ln">' + (x.lines.length ? "line " + x.lines.slice(0, 8).join(", ") : "whole script") + "</span></summary>" +
          "<p><b>What it means:</b> " + esc(x.means) + "</p><p><b>Why it matters:</b> " + esc(x.matters) + "</p><p><b>How to fix:</b> " + esc(x.fix) + "</p></details></li>"; }).join("") + "</ul>";
    } else h += lockCard(r.locked, "the Health Score, backtest reliability checks and plain-language explanations");
    h += "<h4>Ratings: how they were computed</h4>" + ["integrity", "performance", "risk"].map(function (k) {
      var x = r.ratings[k]; return '<details class="ia-more"><summary>' + k.charAt(0).toUpperCase() + k.slice(1) + ": " + esc(x.grade) + (x.score != null ? " (" + x.score + ")" : "") + "</summary>" +
        (x.factors && x.factors.length ? table(["Factor", "Value"], x.factors.map(function (f) { return Array.isArray(f) ? [esc(f[0]), esc(f[1])] : [esc(f.factor || f.label || JSON.stringify(f)), esc(f.value == null ? "" : f.value)]; })) : '<p class="ia-meta">' + esc(x.note) + "</p>") + "</details>";
    }).join("");
    h += '<h4>Download</h4><div class="ia-dl">';
    if (j.can_export) {
      h += '<label>Report language <select id="ia-lang">' + LANGS.map(function (l) { return '<option value="' + l[0] + '"' + (l[0] === defLang() ? " selected" : "") + ">" + esc(l[1]) + "</option>"; }).join("") + "</select></label>" +
        '<button class="btn" type="button" data-dl="pdf">Download PDF report</button><button class="btn ghost" type="button" data-dl="xlsx">Download Excel report</button>';
    } else h += lockCard(j.export_plan, "PDF and Excel report downloads, in 12 languages");
    h += "</div>";
    if (j.scripts.length) h += j.can_save ? '<p><button class="btn ghost" type="button" id="ia-save">Save this audit to my history</button> <span class="ia-meta">Saves the findings summary, never your code.</span></p>'
      : '<p class="ia-meta"><a href="' + loginUrl() + '">Sign in</a> to save audits to your history.</p>';
    h += '<p class="ia-meta">Report ID: <code>' + esc(r.report_id) + "</code> · ruleset " + esc(j.manifest.ruleset_version) + '</p><details class="ia-more"><summary>Reproducibility manifest</summary><pre class="ia-code">' + esc(JSON.stringify(j.manifest, null, 2)) + "</pre></details>";
    return h + '<p class="ia-disc">' + esc(r.disclaimer) + "</p>";
  }
  function defLang() {
    var m = (document.referrer || "").match(/goldstrategyinspector\.com\/([a-z]{2})\//), codes = LANGS.map(function (l) { return l[0]; });
    var q = new URLSearchParams(location.search).get("lang");
    if (q && codes.indexOf(q) >= 0) return q;
    if (PL !== "en" && codes.indexOf(PL) >= 0) return PL;
    if (m && codes.indexOf(m[1]) >= 0) return m[1];
    return "en";
  }

  /* ---------- Compare, Gold (XAUUSD), Ask the Inspector ---------- */
  function fileOpts(id, sel) {
    return '<select id="' + id + '">' + S.pine.map(function (f, i) { return '<option value="' + i + '"' + (i === sel ? " selected" : "") + ">" + esc(f.name) + "</option>"; }).join("") + "</select>";
  }
  function mrows(rows) {
    return table(["Set", "Trades", "Win rate", "Net P&L", "Profit factor", "Expectancy", "Max drawdown", "Δ Net P&L", "Δ Profit factor"],
      rows.map(function (r) { return [esc(r.label), r.trades, pct(r.win_rate_pct), n2(r.net_pnl), n2(r.profit_factor), n2(r.expectancy), n2(r.max_drawdown_abs), n2(r["Δ net_pnl"]), n2(r["Δ profit_factor"])]; }), [1, 2, 3, 4, 5, 6, 7, 8]);
  }
  function rowsTable(rows) {
    if (!rows || !rows.length) return "";
    var k = Object.keys(rows[0]);
    return table(k, rows.map(function (r) { return k.map(function (x) { return esc(r[x]); }); }));
  }
  function cmpFindings(fs) {
    return fs.length ? table(["Rule", "Certainty", "Line", "Message"], fs.map(function (f) { return [esc(f.rule_id), badge(f.certainty), f.line || "", esc(f.message)]; })) : '<p class="ia-meta">None.</p>';
  }
  function cm() {
    var h = '<p class="ia-lead">Compare two versions of the same script (add both in step 1), or two trade exports, or the engines inside one export.</p>';
    if (S.pine.length >= 2) h += '<div class="ia-row"><label>A (original) ' + fileOpts("ia-ca", 0) + '</label><label>B (changed) ' + fileOpts("ia-cb", 1) + "</label></div>";
    else h += '<p class="ia-meta">Add a second Pine file in step 1 to compare two script versions.</p>';
    h += '<p><button class="btn" type="button" id="ia-cmp-go">Compare</button></p>';
    var c = S.cmp;
    if (!c) return h;
    if (c.error) return h + '<div class="ia-warn">' + esc(c.error) + "</div>";
    (c.trade_errors || []).forEach(function (e) { h += '<div class="ia-warn">' + esc(e) + "</div>"; });
    var p = c.pine;
    if (p) {
      h += "<h4>" + esc(p.a) + " → " + esc(p.b) + "</h4><p>" + (p.identical ? "The two files are identical." : "The files differ.") + " Orders: A " + p.counts.A.entries + " entries / " + p.counts.A.exits + " exits, B " + p.counts.B.entries + " / " + p.counts.B.exits + ".</p>";
      if (p.score) {
        var v = p.score;
        h += '<div class="ia-tiles">' + tile("Health A", v.overall_A == null ? "n/a" : v.overall_A) + tile("Health B", v.overall_B == null ? "n/a" : v.overall_B) + tile("Change, same categories", v.delta == null ? "n/a" : (v.delta > 0 ? "+" : "") + v.delta, "", v.delta > 0 ? "ok" : v.delta < 0 ? "bad" : "") + "</div>" +
          "<ul>" + v.verdict_lines.map(function (l) { return "<li>" + esc(l) + "</li>"; }).join("") + "</ul>" + rowsTable(v.health_rows);
        [["Fixed in B", "fixed"], ["New in B", "new"], ["More hits in B", "more"], ["Fewer hits in B", "fewer"]].forEach(function (x) { if (v[x[1]] && v[x[1]].length) h += "<h4>" + x[0] + "</h4>" + rowsTable(v[x[1]]); });
      } else h += lockCard(c.score_plan, "the Health Score comparison between two versions (what was fixed, what is new)");
      h += "<h4>Declaration / risk settings changed</h4>" + (p.declaration_changes.length ? rowsTable(p.declaration_changes) : '<p class="ia-meta">None.</p>') +
        "<h4>Inputs changed</h4>" + (p.input_changes.length ? rowsTable(p.input_changes) : '<p class="ia-meta">None.</p>') +
        "<h4>Findings only in A <small>gone in B</small></h4>" + cmpFindings(p.only_a) + "<h4>Findings only in B <small>new in B</small></h4>" + cmpFindings(p.only_b) +
        '<details class="ia-more"><summary>Line-by-line differences</summary><pre class="ia-code ia-diff">' + (p.diff.length ? p.diff.map(function (l) {
          var k = l.charAt(0) === "+" && l.slice(0, 3) !== "+++" ? "add" : l.charAt(0) === "-" && l.slice(0, 3) !== "---" ? "del" : l.slice(0, 2) === "@@" ? "hunk" : "";
          return '<span class="' + k + '">' + esc(l) + "</span>"; }).join("\n") : "(no differences)") + (p.diff_cut ? "\n… (cut short)" : "") + "</pre></details>";
    }
    if (c.trades) h += "<h4>" + (c.trades.mode === "files" ? "Trade exports side by side" : "Engines in " + esc(c.trades.file)) + ' <small>first row is the baseline</small></h4>' + mrows(c.trades.rows) +
      '<p class="ia-disc">Historical statistics, not a prediction.</p>';
    return h;
  }
  var GTF = ["5M", "15M", "30M", "1H", "2H", "4H"];
  function guessTf(n) { var m = n.toUpperCase().match(/(?:^|[_\s-])(5M|15M|30M|1H|2H|4H)(?:[_\s.-]|$)/); return m ? m[1] : ""; }
  function gd() {
    var h = '<p class="ia-lead">Optional, for <b>gold (XAUUSD)</b> trade exports only: results by timeframe, by Asia / London / New York session and by engine, and all files together as one portfolio.</p>';
    if (!S.trades.length) return h + '<div class="ia-empty"><p>Add your XAUUSD "List of trades" export(s) in step 2. You can add one file per timeframe.</p></div>';
    S.gtf = S.gtf || {};
    h += '<div class="ia-row">' + S.trades.map(function (f, i) {
      var cur = S.gtf[f.name] != null ? S.gtf[f.name] : guessTf(f.name);
      return "<label>" + esc(f.name) + ' <select data-gtf="' + i + '"><option value="">(skip)</option>' + GTF.map(function (t) { return "<option" + (t === cur ? " selected" : "") + ">" + t + "</option>"; }).join("") + "</select></label>";
    }).join("") + '</div><p><button class="btn" type="button" id="ia-gold-go">Analyse gold trades</button></p>';
    var g = S.gold;
    if (!g) return h;
    if (g.error) return h + '<div class="ia-warn">' + esc(g.error) + "</div>";
    (g.trade_errors || []).forEach(function (e) { h += '<div class="ia-warn">' + esc(e) + "</div>"; });
    var pm = g.portfolio_metrics || {}, ex = g.portfolio_exposure || {};
    h += "<h4>All timeframes together</h4>" + '<div class="ia-tiles">' + tile("Trades", pm.trades) + tile("Win rate", pct(pm.win_rate_pct)) + tile("Profit factor", n2(pm.profit_factor), "", pm.profit_factor >= 1 ? "ok" : "bad") +
      tile("Net P&L", n2(pm.net_pnl), "", pm.net_pnl >= 0 ? "ok" : "bad") + tile("Max drawdown", n2(pm.max_drawdown_abs)) + tile("Most positions at once", ex.max_concurrent_positions) + "</div>";
    h += "<h4>By timeframe</h4>" + grp(g.timeframes, "timeframe") + "<h4>By session <small>" + esc((g.sessions_def || []).map(function (x) { return x.name + " " + x.start + "–" + x.end; }).join(" · ")) + " UTC</small></h4>" + grp(g.sessions, "session") +
      "<h4>By engine</h4>" + grp(g.engines, "engine") + '<details class="ia-more"><summary>Engine × timeframe</summary>' + grp(g.engine_by_timeframe, "k") + "</details>" +
      '<details class="ia-more"><summary>Engine × session</summary>' + grp(g.engine_by_session, "k") + "</details>";
    (g.notes || []).forEach(function (n) { h += '<p class="ia-meta">' + esc(n) + "</p>"; });
    return h + '<p class="ia-disc">Historical statistics from your exports, not a prediction. Session hours are common UTC approximations, not official exchange hours.</p>';
  }
  function ak() {
    var st = S.askst;
    if (!st) { fetch(API + "/ask/status").then(function (r) { return r.json(); }).then(function (j) { S.askst = j; if (S.tab === "ak") render(); }, function () { S.askst = { enabled: false }; }); return '<p class="ia-meta"><span class="ia-spin"></span> Loading…</p>'; }
    if (!st.enabled) return '<div class="ia-empty"><p><b>Ask the Inspector is switched off right now.</b></p><p>Every finding in the <a href="#" data-go="fi">Findings</a> tab already shows its line number, the code and how to fix it.</p></div>';
    S.chat = S.chat || [];
    var h = '<p class="ia-lead">Ask about this audit in plain words. Answers come only from the findings and statistics above, never from your code: code lines are not sent. The findings and numbers are sent to an AI service to write the answer. Not trading advice.</p>' +
      '<div class="ia-row"><label>Explain it for a <select id="ia-lv">' + st.levels.map(function (l) { return "<option" + (l === (S.lv || "Trader") ? " selected" : "") + ">" + esc(l) + "</option>"; }).join("") + "</select></label>" +
      '<label>Mode <select id="ia-md">' + st.modes.map(function (m) { return "<option" + (m === (S.md || "Explain") ? " selected" : "") + ">" + esc(m) + "</option>"; }).join("") + "</select></label></div>";
    h += '<div class="ia-chat">' + S.chat.map(function (m) { return '<div class="ia-q ia-' + m.role + '">' + esc(m.content).replace(/\n/g, "<br>") + "</div>"; }).join("") + "</div>";
    h += '<div class="ia-ask"><textarea id="ia-q" rows="3" maxlength="' + st.max_chars + '" placeholder="e.g. Which finding should I fix first, and why?"></textarea><button class="btn" type="button" id="ia-ask-go">Ask</button></div>' +
      '<p class="ia-meta">' + (S.left != null ? S.left + " questions left for now · " : "Up to " + st.limit + " questions every few hours · ") + "max " + st.max_chars + " characters.</p>";
    return h;
  }
  function doCompare(b) {
    var fd = form({ a: ($("ia-ca") || {}).value || 0, b: ($("ia-cb") || {}).value || 1 });
    b.disabled = true; b.textContent = "Comparing…";
    post("/inspect/compare", fd).then(function (j) { S.cmp = j; }, function (e) { S.cmp = { error: e.message }; }).then(render);
  }
  function doGold(b) {
    var m = {}; [].forEach.call(document.querySelectorAll("[data-gtf]"), function (x) { var f = S.trades[+x.getAttribute("data-gtf")]; S.gtf[f.name] = x.value; if (x.value) m[f.name] = x.value; });
    var fd = new FormData(); S.trades.forEach(function (f) { fd.append("trades", f, f.name); }); fd.append("tfs", JSON.stringify(m));
    b.disabled = true; b.textContent = "Analysing…";
    post("/inspect/gold", fd).then(function (j) { S.gold = j; }, function (e) { S.gold = { error: e.message }; }).then(render);
  }
  function doAsk(b) {
    var q = $("ia-q").value.trim(); if (!q) return;
    S.lv = $("ia-lv").value; S.md = $("ia-md").value;
    var fd = new FormData(); S.pine.forEach(function (f) { fd.append("pine", f, f.name); }); S.trades.forEach(function (f) { fd.append("trades", f, f.name); });
    fd.append("question", q); fd.append("history", JSON.stringify(S.chat)); fd.append("mode", S.md); fd.append("level", S.lv);
    b.disabled = true; b.textContent = "Thinking…";
    post("/ask", fd).then(function (j) { S.chat.push({ role: "user", content: j.question }, { role: "assistant", content: j.answer }); S.left = j.left; },
      function (e) { S.chat.push({ role: "user", content: q }, { role: "assistant", content: e.message }); }).then(render);
  }
  var TABS = { ov: ov, fi: fi, rp: rp, sl: sl, pf: pf, cm: cm, gd: gd, ak: ak, re: rpt };
  /* hand the script to AI Repair Studio: kept in this tab only (sessionStorage), never uploaded twice or stored on a server */
  function handoff(name) {
    var L = S.src[name];
    if (!L) { location.href = PRE + "/repair.html"; return; }
    try { sessionStorage.setItem("gsl_handoff", JSON.stringify({ name: name, code: L.join("\n"), t: Date.now() })); } catch (e) {}
    location.href = PRE + "/repair.html?from=inspector";
  }
  function render() {
    var j = S.res, n = 0;
    j.scripts.forEach(function (s) { n += s.counts.confirmed + s.counts.potential; });
    $("ia-tabs").querySelector('[data-t="fi"] small').textContent = n || "";
    [].forEach.call($("ia-tabs").querySelectorAll("button"), function (b) { b.classList.toggle("on", b.getAttribute("data-t") === S.tab); b.setAttribute("aria-selected", b.getAttribute("data-t") === S.tab); });
    $("ia-panel").innerHTML = TABS[S.tab]();
  }

  /* ---------- events ---------- */
  drop("ia-pine-drop", "pine"); drop("ia-trades-drop", "trades");
  root.addEventListener("click", function (ev) {
    var t = ev.target.closest("button,a"); if (!t) return;
    if (t.matches(".ia-file button")) { S[t.getAttribute("data-k")].splice(+t.getAttribute("data-i"), 1); chips(); return; }
    if (t.id === "ia-run") { run(); return; }
    if (t.hasAttribute("data-fix")) { ev.preventDefault(); handoff(t.getAttribute("data-fix")); return; }
    if (t.matches("#ia-tabs button")) { S.tab = t.getAttribute("data-t"); render(); return; }
    if (t.hasAttribute("data-go")) { ev.preventDefault(); S.tab = t.getAttribute("data-go"); render(); $("ia-res").scrollIntoView({ behavior: "smooth" }); return; }
    if (t.matches(".ia-filt button")) { var c = t.getAttribute("data-c"); S.filt[c] = S.filt[c] ? 0 : 1; render(); return; }
    if (t.hasAttribute("data-dl")) {
      var fmt = t.getAttribute("data-dl"), lg = ($("ia-lang") || {}).value || "en", old = t.textContent;
      t.disabled = true; t.textContent = "Preparing…";
      post("/inspect/report", form({ fmt: fmt, lang: lg }), true).then(function (o) {
        var name = (o.cd.match(/filename="([^"]+)"/) || [])[1] || ("strategy_inspector_report." + fmt), a = document.createElement("a");
        a.href = URL.createObjectURL(o.blob); a.download = name; document.body.appendChild(a); a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
      }).catch(function (e) { alert((window.GSL_T || String)(e.message)); }).then(function () { t.disabled = false; t.textContent = old; });
      return;
    }
    if (t.id === "ia-cmp-go") { doCompare(t); return; }
    if (t.id === "ia-gold-go") { doGold(t); return; }
    if (t.id === "ia-ask-go") { doAsk(t); return; }
    if (t.id === "ia-save") {
      t.disabled = true; t.textContent = "Saving…";
      var fd = new FormData(); S.pine.forEach(function (f) { fd.append("pine", f, f.name); }); fd.append("profile", profile());
      post("/inspect/save", fd).then(function (j) { t.textContent = "✓ Saved " + j.saved.length + " audit" + (j.saved.length > 1 ? "s" : ""); })
        .catch(function (e) { t.disabled = false; t.textContent = "Save this audit to my history"; alert((window.GSL_T || String)(e.message)); });
    }
  });
  $("ia-paste").addEventListener("toggle", function () { if ($("ia-paste").open) $("ia-paste-txt").focus(); chips(); });
  $("ia-paste-txt").addEventListener("input", chips);
  who(); chips();
})();
