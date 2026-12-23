/* Gold Strategy Lab AI Repair Studio. Code is sent to api.goldstrategyinspector.com for each scan or repair, checked
   in memory and not stored. Rule-based fixes (no AI). Applying fixes is checked against the plan on the server. */
(function () {
  var root = document.getElementById("rs");
  if (!root) return;
  var API = root.getAttribute("data-api"), SITE = root.getAttribute("data-site");
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };
  var CERT = { confirmed: "Confirmed", potential: "Potential", unsupported: "Not analysed", info: "Info" };
  var EXTS = [".pine", ".txt", ".py", ".java", ".mq5", ".mq4", ".mqh", ".js", ".mjs", ".cjs"];
  var S = { file: null, code: "", name: "", scan: null, rep: null, pick: {}, skip: {}, tab: "fx", me: null, hist: [] };

  var PL = (document.documentElement.lang || "en").slice(0, 2), PRE = PL === "en" ? "" : "/" + PL;
  function loginUrl() { return API + "/auth/login?next=" + encodeURIComponent(SITE + PRE + "/repair.html"); }
  function msg(text, kind) {
    var m = $("rs-msg");
    if (!text) { m.hidden = true; return; }
    m.className = "ia-msg" + (kind ? " " + kind : ""); m.innerHTML = text; m.hidden = false;
  }
  function tx(s) { return esc(s).replace(/`([^`]+)`/g, "<code>$1</code>"); } /* `name` in messages -> code */
  function badge(c) { return '<span class="ia-b ia-' + esc(c) + '">' + esc(CERT[c] || c) + "</span>"; }
  function lvl(l) { return '<span class="rs-lv rs-' + esc(l) + '">' + (l === "quick" ? "Quick fix" : "Advanced") + "</span>"; }
  function lockCard(what) {
    var plan = (S.scan && S.scan.apply_plan) || "Plus";
    var play = document.documentElement.classList.contains("gsl-play"); /* Google Play app: no plan names (Play payments policy) */
    return '<div class="ia-lock"><b>' + (play ? "🔒 Available to members:" : "🔒 Included in the " + esc(plan) + " plan:") + "</b> " + esc(what) + ".<p>" +
      (S.me && S.me.signed_in ? "Your plan: " + esc(S.me.plan_label) + ". " : "Already a member? <a href=\"" + loginUrl() + "\">Sign in</a>. ") +
      '<a href="pricing.html">See plans</a></p></div>';
  }

  function who() {
    fetch(API + "/me", { credentials: "include" }).then(function (r) { return r.json(); }).then(function (j) {
      S.me = j;
      $("rs-who").innerHTML = j.signed_in
        ? '<span class="ia-chip">' + esc(j.email) + " · <b>" + esc(j.plan_label) + "</b></span>"
        : '<a class="btn ghost ia-sign" href="' + loginUrl() + '">Sign in with Google</a>';
    }).catch(function () { $("rs-who").innerHTML = ""; });
  }

  /* ---------- input ---------- */
  function okType(n) { n = n.toLowerCase(); return EXTS.some(function (k) { return n.slice(-k.length) === k; }); }
  function setFile(f) {
    if (!f) return;
    if (!okType(f.name)) { msg("Not added: " + esc(f.name) + ". Use " + EXTS.join(", ") + " files.", "bad"); return; }
    if (f.size > 1000000) { msg(esc(f.name) + " is larger than 1 MB.", "bad"); return; }
    S.file = f; msg(""); chip();
  }
  function chip() {
    $("rs-list").innerHTML = S.file ? '<span class="ia-file">' + esc(S.file.name) + " <small>" + Math.max(1, Math.round(S.file.size / 1024)) +
      ' KB</small><button type="button" id="rs-x" aria-label="Remove ' + esc(S.file.name) + '">×</button></span>' : "";
    $("rs-run").disabled = !S.file && !$("rs-paste-txt").value.trim();
  }
  function form(extra) {
    var fd = new FormData();
    if (S.blob) fd.append("file", S.blob, S.name); /* the original bytes: keeps any file encoding readable */
    else { fd.append("code", S.code); fd.append("name", S.name); }
    fd.append("lang", $("rs-lang").value);
    fd.append("ui", PL);   /* server text (fixes, findings) in the page language */
    Object.keys(extra || {}).forEach(function (k) { fd.append(k, extra[k]); });
    return fd;
  }
  function post(path, fd) {
    var ctl = new AbortController(), t = setTimeout(function () { ctl.abort(); }, 90000);
    return fetch(API + path, { method: "POST", body: fd, credentials: "include", signal: ctl.signal }).then(function (r) {
      clearTimeout(t);
      if (r.ok) return r.json();
      return r.json().then(function (j) { throw new Error(j.detail || j.error || ("Error " + r.status)); },
        function () { throw new Error(r.status === 413 ? "File too large." : "AI Repair Studio could not answer (error " + r.status + "). Please try again."); });
    }, function (e) { clearTimeout(t); throw new Error(e.name === "AbortError" ? "It took too long. Please try again." : "Could not reach AI Repair Studio. Check your connection and try again."); });
  }

  /* ---------- scan ---------- */
  function scan(fromCode, label) {
    var paste = $("rs-paste-txt").value;
    var go = function (code, name, blob) {
      S.code = code; S.name = name; S.blob = blob || null;
      var b = $("rs-run"); b.disabled = true; b.textContent = "Scanning…";
      msg('<span class="ia-spin"></span> Checking your code. This usually takes a few seconds.');
      return post("/repair/scan", form()).then(function (j) {
        S.scan = j; S.rep = null; S.pick = {};
        j.fixes.forEach(function (f) { S.pick[f.fix_id] = f.level === "quick"; });
        S.tab = "fx"; msg(label || ""); render(); $("rs-res").hidden = false;
        $("rs-res").scrollIntoView({ behavior: "smooth", block: "start" });
      }).catch(function (e) { msg(esc(e.message), "bad"); }).then(function () { b.disabled = false; b.textContent = "Scan code"; chip(); });
    };
    if (fromCode != null) return go(fromCode, S.name);
    if (paste.trim()) return go(paste, "pasted_code.txt");
    if (S.file) return go("", S.file.name, S.file);
    msg("Add a file or paste your code first.", "bad");
  }

  /* ---------- apply ---------- */
  /* update = true: same fixes again, with the single changes the customer unticked in "Review each change" left out */
  function skipList() { return Object.keys(S.skip).filter(function (k) { return S.skip[k]; }); }
  function apply(update) {
    var ids = update ? S.repIds : Object.keys(S.pick).filter(function (k) { return S.pick[k]; });
    if (!ids || !ids.length) { msg("Tick at least one fix to apply.", "bad"); return; }
    if (!update) S.skip = {};
    var b = $(update ? "rs-upd" : "rs-apply"); if (b) { b.disabled = true; b.textContent = update ? "Updating…" : "Applying…"; }
    post("/repair/apply", form({ fixes: JSON.stringify(ids), skip: JSON.stringify(skipList()) })).then(function (j) {
      S.rep = j; S.repIds = ids; S.skip = {};
      (j.skipped_changes || []).forEach(function (k) { S.skip[k] = true; });
      S.hist.unshift({ t: new Date(), name: j.repaired_name, code: j.code, fixes: j.applied.map(function (a) { return a.title; }), state: j.verification.state });
      S.tab = "vf"; msg(update ? "Repaired file updated." : ""); render();
      $("rs-res").scrollIntoView({ behavior: "smooth", block: "start" });
    }).catch(function (e) { msg(esc(e.message), "bad"); render(); });
  }
  function changed() {   /* do the ticks differ from the repair shown? */
    var now = {}; (S.rep.skipped_changes || []).forEach(function (k) { now[k] = true; });
    return skipList().sort().join() !== Object.keys(now).sort().join();
  }
  function download(name, code) {
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([code], { type: "text/plain" })); a.download = name;
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  /* branded PDF of the current repair: the server runs the same repair again and builds the report, nothing is stored */
  function report(b) {
    if (!S.rep || !S.repIds) return;
    var label = b.textContent; b.disabled = true; b.textContent = "Building the PDF…";
    var ctl = new AbortController(), t = setTimeout(function () { ctl.abort(); }, 90000);
    fetch(API + "/repair/report", { method: "POST", body: form({ fixes: JSON.stringify(S.repIds), skip: JSON.stringify(S.rep.skipped_changes || []) }), credentials: "include", signal: ctl.signal })
      .then(function (r) {
        clearTimeout(t);
        if (!r.ok) return r.json().then(function (j) { throw new Error(j.detail || ("Error " + r.status)); }, function () { throw new Error("The report could not be built (error " + r.status + "). Please try again."); });
        var cd = r.headers.get("Content-Disposition") || "", m = /filename="([^"]+)"/.exec(cd);
        return r.blob().then(function (bl) {
          var a = document.createElement("a"); a.href = URL.createObjectURL(bl); a.download = m ? m[1] : "GSL_Repair_Report.pdf";
          document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
          msg("Repair report downloaded.");
        });
      })
      .catch(function (e) { msg(esc(e.name === "AbortError" ? "It took too long. Please try again." : e.message), "bad"); })
      .then(function () { b.disabled = false; b.textContent = label; });
  }

  /* ---------- render ---------- */
  var STATE = { verified: ["ok", "Verified by re-inspection"], partial: ["warn", "Partially verified"], unverified: ["bad", "Not verified"] };
  function exampleBox(x) {
    return '<div class="rs-ex"><div class="rs-ln">line ' + x.line + '</div><pre class="rs-del">' + esc(x.before) + '</pre><pre class="rs-add">' + esc(x.after) + "</pre></div>";
  }
  function tabFixes() {
    var j = S.scan, h = "";
    h += '<p class="ia-meta">' + esc(j.name) + " · " + esc(j.language_label) + " · " + j.lines + " lines</p>";
    if (!j.fixes.length) {
      h += '<p class="ia-empty">No automatic fixes for this code. ' + (j.needs_you.length ? 'See <a href="#" data-go="nd">Needs your decision</a> for the problems that need you.' : "Nothing serious was found.") + "</p>";
      return h;
    }
    h += "<p>Tick the fixes you want. <b>Quick fixes</b> repair code without changing what the script does. <b>Advanced</b> fixes change behaviour on purpose (for example removing look-ahead), so they are off until you tick them.</p>";
    h += j.fixes.map(function (f) {
      return '<div class="rs-fix"><label class="rs-pick"><input type="checkbox" data-fix="' + esc(f.fix_id) + '"' + (S.pick[f.fix_id] ? " checked" : "") + "> <b>" + tx(f.title) + "</b></label> " + lvl(f.level) +
        ' <small class="ia-meta">' + f.changes + " change" + (f.changes === 1 ? "" : "s") + " · " + esc(f.rule_ids.join(", ")) + "</small>" +
        '<p class="rs-why">' + tx(f.why) + '</p><p class="rs-se"><b>What changes:</b> ' + tx(f.side_effects) + "</p>" +
        (f.examples && f.examples[0] ? '<details class="ia-more"><summary>Preview the change</summary>' + exampleBox(f.examples[0]) + (f.changes > 1 ? '<p class="ia-meta">+ ' + (f.changes - 1) + " more in the full repair.</p>" : "") + "</details>" : "") + "</div>";
    }).join("");
    h += j.can_apply ? '<div class="ia-go"><button class="btn" id="rs-apply" type="button">Apply selected fixes</button><span>You get the full repaired file, a line-by-line comparison and a re-check.</span></div>'
      : lockCard("applying the fixes, the full code comparison, the re-check and the repaired file download");
    return h;
  }
  function tabNeeds() {
    var n = S.scan.needs_you;
    if (!n.length) return '<p class="ia-empty">Nothing here: every serious problem found has an automatic fix, or there were none.</p>';
    return "<p>These need a decision from you, because fixing them changes the trading logic (entries, exits, stops or sizing). Nothing here is changed automatically.</p>" +
      n.map(function (f) { return '<div class="rs-fix">' + badge(f.certainty) + " <b>" + esc(f.rule_id) + "</b>" + (f.line ? " line " + f.line : "") + "<p>" + tx(f.message) + "</p>" +
        (f.snippet ? '<pre class="rs-code">' + esc(f.snippet) + "</pre>" : "") + '<p class="rs-se"><b>How to fix:</b> ' + tx(f.guidance) + "</p></div>"; }).join("");
  }
  function tabAll() {
    var fs = S.scan.findings;
    return '<p class="ia-meta">' + fs.length + " findings</p>" + fs.map(function (f) {
      return '<div class="ia-f">' + badge(f.certainty) + " <b>" + esc(f.rule_id) + "</b>" + (f.line ? ' <small class="ia-meta">line ' + f.line + "</small>" : "") + "<p>" + tx(f.message) + "</p>" + (f.recommendation ? '<p class="ia-meta">' + tx(f.recommendation) + "</p>" : "") + "</div>";
    }).join("");
  }
  function tabDiff() {
    if (!S.rep) return S.scan.can_apply ? '<p class="ia-empty">Apply fixes in the <a href="#" data-go="fx">Fixes</a> tab to see the full comparison.</p>' : lockCard("the full line-by-line comparison of original and repaired code");
    var d = S.rep.diff;
    var h = '<p class="ia-meta">' + d.removed + " line(s) changed or removed · " + d.added + " line(s) changed or added</p>";
    h += d.hunks.map(function (rows) {
      return '<div class="rs-diff"><table>' + rows.map(function (r) {
        return '<tr class="rs-' + r.op + '"><td class="n">' + (r.a || "") + '</td><td class="c">' + esc(r.at) + '</td><td class="n">' + (r.b || "") + '</td><td class="c">' + esc(r.bt) + "</td></tr>";
      }).join("") + "</table>" + '<div class="rs-uni">' + rows.map(function (r) {
        var o = "";
        if (r.op === "eq") o += '<pre class="rs-eqline"><i>' + r.b + "</i>" + esc(r.bt) + "</pre>";
        if (r.op === "chg" || r.op === "del") o += '<pre class="rs-del"><i>' + r.a + "</i>" + esc(r.at) + "</pre>";
        if (r.op === "chg" || r.op === "add") o += '<pre class="rs-add"><i>' + r.b + "</i>" + esc(r.bt) + "</pre>";
        return o;
      }).join("") + "</div></div>";
    }).join("");
    return h;
  }
  function tabVerify() {
    if (!S.rep) return S.scan.can_apply ? '<p class="ia-empty">Apply fixes in the <a href="#" data-go="fx">Fixes</a> tab, then the repaired code is checked again here.</p>' : lockCard("the re-check of the repaired code");
    var v = S.rep.verification, st = STATE[v.state];
    var h = '<div class="rs-state ' + st[0] + '"><b>' + st[1] + "</b><p>" + esc(v.text) + '</p><p class="ia-meta">' + esc(v.note) + "</p></div>";
    h += "<h4>Review each change</h4><p>Untick any change you don't want, then press Update repaired file. Changes that only work together are kept or undone as one.</p>";
    h += S.rep.applied.concat(S.rep.undone || []).map(function (a) {
      var items = a.items || [], off = items.filter(function (i) { return S.skip[i.id]; }).length;
      return '<div class="rs-fix rs-rev"><b>' + tx(a.title) + "</b> " + lvl(a.level) + ' <small class="ia-meta">' + (items.length - off) + " / " + items.length + "</small>" +
        (off === items.length ? ' <span class="rs-undone">Undone</span>' : "") +
        '<details class="ia-more"' + (items.length <= 4 ? " open" : "") + "><summary>" + items.length + " change" + (items.length === 1 ? "" : "s") + "</summary>" +
        items.map(function (i) {
          return '<label class="rs-keep' + (S.skip[i.id] ? " off" : "") + '"><input type="checkbox" data-chg="' + esc(i.id) + '"' + (S.skip[i.id] ? "" : " checked") + ">" +
            exampleBox(i) + "</label>";
        }).join("") + "</details></div>";
    }).join("");
    h += '<div class="ia-go"><button class="btn" type="button" id="rs-upd">Update repaired file</button></div>';
    if (S.rep.skipped.length) h += '<p class="ia-warn">Skipped because they overlap another fix: ' + esc(S.rep.skipped.join(", ")) + ". Scan the repaired code again to apply them.</p>";
    h += "<h4>Before and after</h4>" + '<div class="ia-tw"><table class="ia-tb"><tr><th>Rule</th><th class="r">Before</th><th class="r">After</th><th>Result</th></tr>' +
      v.rows.map(function (r) {
        var lab = { fixed: "Fixed", reduced: "Fewer", "new": "New", note: "New note (safe pattern)", same: "Unchanged" }[r.status];
        return "<tr><td>" + esc(r.rule_id) + (r.targeted ? " <small>(targeted)</small>" : "") + '</td><td class="r">' + r.before + '</td><td class="r">' + r.after + '</td><td class="rs-r-' + r.status + '">' + lab + "</td></tr>";
      }).join("") + "</table></div>";
    h += '<div class="ia-go"><button class="btn" type="button" data-dl="cur">Download ' + esc(S.rep.repaired_name) + '</button><button class="btn ghost" type="button" id="rs-pdf">Download repair report (PDF)</button><button class="btn ghost" type="button" id="rs-again">Scan the repaired code again</button></div>';
    return h;
  }
  function tabHist() {
    if (!S.hist.length) return '<p class="ia-empty">Each repair you apply in this visit is listed here, so you can go back to any version. Nothing is stored on our server: the list clears when you close the page.</p>';
    return "<p>Versions from this visit (kept only in your browser).</p>" + '<div class="ia-tw"><table class="ia-tb"><tr><th>Time</th><th>File</th><th>Fixes</th><th>Check</th><th></th></tr>' +
      S.hist.map(function (x, i) {
        return "<tr><td>" + x.t.toLocaleTimeString() + "</td><td>" + esc(x.name) + "</td><td>" + esc(x.fixes.join(", ")) + "</td><td>" + esc(STATE[x.state][1]) + '</td><td><button class="btn ghost rs-sm" type="button" data-dl="' + i + '">Download</button></td></tr>';
      }).join("") + "</table></div>";
  }
  function render() {
    if (!S.scan) return;
    var tabs = $("rs-tabs").querySelectorAll("button");
    Array.prototype.forEach.call(tabs, function (b) { b.classList.toggle("on", b.getAttribute("data-t") === S.tab); });
    $("rs-tabs").querySelector('[data-t="fx"] small').textContent = S.scan.fixes.length || "";
    $("rs-tabs").querySelector('[data-t="nd"] small').textContent = S.scan.needs_you.length || "";
    var p = $("rs-panel");
    p.innerHTML = { fx: tabFixes, nd: tabNeeds, al: tabAll, df: tabDiff, vf: tabVerify, hs: tabHist }[S.tab]();
  }

  /* ---------- events ---------- */
  var z = $("rs-drop"), inp = z.querySelector("input");
  inp.addEventListener("change", function () { setFile(inp.files[0]); inp.value = ""; });
  ["dragenter", "dragover"].forEach(function (e) { z.addEventListener(e, function (ev) { ev.preventDefault(); z.classList.add("on"); }); });
  ["dragleave", "drop"].forEach(function (e) { z.addEventListener(e, function (ev) { ev.preventDefault(); z.classList.remove("on"); }); });
  z.addEventListener("drop", function (ev) { if (ev.dataTransfer && ev.dataTransfer.files[0]) setFile(ev.dataTransfer.files[0]); });
  $("rs-paste-txt").addEventListener("input", chip);
  $("rs-run").addEventListener("click", function () { scan(); });
  root.addEventListener("click", function (ev) {
    var t = ev.target.closest("button,a,input");
    if (!t) return;
    if (t.id === "rs-x") { S.file = null; chip(); return; }
    if (t.hasAttribute("data-t")) { S.tab = t.getAttribute("data-t"); render(); return; }
    if (t.hasAttribute("data-go")) { ev.preventDefault(); S.tab = t.getAttribute("data-go"); render(); return; }
    if (t.hasAttribute("data-fix")) { S.pick[t.getAttribute("data-fix")] = t.checked; return; }
    if (t.id === "rs-apply") { apply(); return; }
    if (t.hasAttribute("data-chg")) { S.skip[t.getAttribute("data-chg")] = !t.checked; var lb = t.closest(".rs-keep"); if (lb) lb.classList.toggle("off", !t.checked); return; }
    if (t.id === "rs-upd") { if (!S.rep || !changed()) { msg("Nothing changed: tick or untick a change first."); return; } apply(true); return; }
    if (t.id === "rs-pdf") { report(t); return; }
    if (t.id === "rs-again" && S.rep) { S.name = S.rep.repaired_name; scan(S.rep.code, "Scanned the repaired version."); return; }
    if (t.hasAttribute("data-dl")) {
      var k = t.getAttribute("data-dl");
      if (k === "cur" && S.rep) download(S.rep.repaired_name, S.rep.code);
      else if (S.hist[+k]) download(S.hist[+k].name, S.hist[+k].code);
    }
  });
  who(); chip();
  /* handoff from AI Inspector Studio: the script arrives in this tab (sessionStorage) and is scanned straight away */
  (function () {
    var h = null;
    try { h = JSON.parse(sessionStorage.getItem("gsl_handoff") || "null"); sessionStorage.removeItem("gsl_handoff"); } catch (e) {}
    if (!h || !h.code || Date.now() - (h.t || 0) > 30 * 60000) return;
    $("rs-lang").value = "pine"; S.name = h.name || "script.pine";
    scan(h.code, "Loaded from AI Inspector Studio: <b>" + esc(S.name) + "</b>. Tick the fixes you want, then apply them.");
  })();
})();
