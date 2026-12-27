/* GSL NEXUS - Exercise studio (owner only: starts only after NEXUS confirms the owner's sign-in).
   Exercise library: free-exercise-db (public domain, github.com/yuhonas/free-exercise-db) - 873 exercises, photos copied to assets/fx,
   photos of the start and end position shown one after the other.
   Your profile, plan and log are saved to your own owner-only NEXUS storage (same on phone and PC),
   with a copy in this browser. */
(function () {
  var root = document.getElementById("nx-fit");
  if (!root) return;
  var API = (document.getElementById("nx") || document.body).getAttribute("data-api") || "";
  var IMG = "assets/fx/";  // photos hosted on this site (resized copies of the public-domain originals)
  var LS = "gsl-fit-data", started = false, EX = [], BYID = {}, D, saveT = null;
  document.addEventListener("nx-owner", function () { if (!started) { started = true; init(); } });

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function cap(s) { return String(s).replace(/\b\w/g, function (c) { return c.toUpperCase(); }); }
  function today() { var d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function r1(x) { return Math.round(x * 10) / 10; }

  // ── Data (profile, plan, logs) ──
  function blank() {
    return { v: 1, profile: { sex: "male", age: "", height: "", weight: "", units: "metric", activity: 1.375, goal: "maintain", level: 0,
      days: 3, minutes: 45, equip: ["Bodyweight"], taichi: false, neck: "", waist: "", hip: "", target: "" },
      plan: null, custom: [], weights: [], log: [], fav: [] };
  }
  function save() {
    D.saved = Date.now();
    try { localStorage.setItem(LS, JSON.stringify(D)); } catch (e) {}
    clearTimeout(saveT);
    saveT = setTimeout(function () {
      fetch(API + "/nexus/fit", { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify(D) }).catch(function () {});
    }, 800);
  }
  function load() {
    var local = null;
    try { local = JSON.parse(localStorage.getItem(LS) || "null"); } catch (e) {}
    return fetch(API + "/nexus/fit", { credentials: "include" }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
      .then(function (srv) {
        var s = srv && srv.data, best = s && (!local || (s.saved || 0) >= (local.saved || 0)) ? s : local;
        D = Object.assign(blank(), best || {});
        D.profile = Object.assign(blank().profile, D.profile || {});
      });
  }

  // ── Body maths ──
  function calc() {
    var p = D.profile, h = +p.height, w = +p.weight, a = +p.age, male = p.sex === "male";
    if (!(h > 90 && w > 25 && a > 10)) return null;
    var m = h / 100, bmi = w / (m * m);
    var bmr = 10 * w + 6.25 * h - 5 * a + (male ? 5 : -161), tdee = bmr * +p.activity;
    var adj = p.goal === "lose" ? -500 : p.goal === "gain" ? 300 : 0;
    var kcal = Math.max(male ? 1500 : 1200, Math.round((tdee + adj) / 10) * 10);
    var protein = Math.round(w * (p.goal === "maintain" ? 1.4 : 1.8)), fat = Math.round(kcal * 0.25 / 9);
    var carbs = Math.max(0, Math.round((kcal - protein * 4 - fat * 9) / 4));
    var bf = 1.2 * bmi + 0.23 * a - 10.8 * (male ? 1 : 0) - 5.4, bfNavy = null, nk = +p.neck, wa = +p.waist, hp = +p.hip;
    if (male && wa > nk && nk > 0) bfNavy = 495 / (1.0324 - 0.19077 * Math.log10(wa - nk) + 0.15456 * Math.log10(h)) - 450;
    if (!male && wa > 0 && hp > 0 && nk > 0 && wa + hp > nk) bfNavy = 495 / (1.29579 - 0.35004 * Math.log10(wa + hp - nk) + 0.221 * Math.log10(h)) - 450;
    var inch = h / 2.54, devine = (male ? 50 : 45.5) + 2.3 * Math.max(0, inch - 60);
    var hrmax = Math.round(208 - 0.7 * a);
    var cat = bmi < 18.5 ? ["Underweight", "warn"] : bmi < 25 ? ["Healthy", "ok"] : bmi < 30 ? ["Overweight", "warn"] : ["Obese", "bad"];
    return { bmi: bmi, cat: cat, bmr: bmr, tdee: tdee, kcal: kcal, protein: protein, fat: fat, carbs: carbs, bf: bf, bfNavy: bfNavy,
      lo: 18.5 * m * m, hi: 24.9 * m * m, devine: devine, water: w * 0.035, hrmax: hrmax, lean: w * (1 - (bfNavy || bf) / 100) };
  }
  function kgOut(kg) { return D.profile.units === "imperial" ? r1(kg * 2.20462) + " lb" : r1(kg) + " kg"; }

  // ── Muscle map (original drawing) ──
  var MUSCLES = { chest: "Chest", shoulders: "Shoulders", biceps: "Biceps", triceps: "Triceps", forearms: "Forearms", abdominals: "Abs",
    quadriceps: "Quads", hamstrings: "Hamstrings", glutes: "Glutes", calves: "Calves", lats: "Lats", "middle back": "Middle back",
    "lower back": "Lower back", traps: "Traps", neck: "Neck", adductors: "Adductors", abductors: "Abductors" };
  function body(view, sex, sel, sec, small) {
    var f = sex === "female", S = f ? 40 : 47, W = f ? 25 : 30, H = f ? 39 : 33, LX = f ? 20 : 19;
    var c = 100, out = [];
    function mir(fn) { out.push(fn(1)); out.push(fn(-1)); }
    function X(s, d) { return c - s * d; }
    function cls(m) { return "fx-m" + (sel && sel.indexOf(m) > -1 ? " on" : sec && sec.indexOf(m) > -1 ? " sec" : ""); }
    function el(m, s, x, y, rx, ry, rot) {
      return '<ellipse class="' + cls(m) + '" data-m="' + m + '" cx="' + X(s, x) + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '"' +
        (rot ? ' transform="rotate(' + (rot * s) + " " + X(s, x) + " " + y + ')"' : "") + "><title>" + MUSCLES[m] + "</title></ellipse>";
    }
    function pth(m, d) { return '<path class="' + cls(m) + '" data-m="' + m + '" d="' + d + '"><title>' + MUSCLES[m] + "</title></path>"; }
    // silhouette
    var sil = '<g class="fx-sil">' + '<ellipse cx="100" cy="34" rx="17" ry="21"/>' + (f ? '<path d="M83 30 Q84 8 100 8 Q117 8 118 30 Q122 52 113 60 L87 60 Q78 52 83 30Z" class="fx-hair"/>' : "") +
      '<rect x="91" y="50" width="18" height="20" rx="6"/>' +
      '<path d="M' + (c - S) + ' 78 Q' + (c - S + 2) + ' 70 ' + (c - 18) + ' 68 L' + (c + 18) + ' 68 Q' + (c + S - 2) + ' 70 ' + (c + S) + ' 78 L' + (c + S - 9) + ' 104 Q' + (c + W + 2) + ' 150 ' + (c + W) + ' 192 Q' + (c + H + 2) + ' 214 ' + (c + H) + ' 236 L' + (c - H) + ' 236 Q' + (c - H - 2) + ' 214 ' + (c - W) + ' 192 Q' + (c - W - 2) + ' 150 ' + (c - S + 9) + ' 104Z"/>';
    [1, -1].forEach(function (s) {
      sil += '<path d="M' + X(s, S - 4) + ' 74 L' + X(s, S + 9) + ' 92 L' + X(s, S + 14) + ' 160 L' + X(s, S + 18) + ' 230 L' + X(s, S + 8) + ' 232 L' + X(s, S + 1) + ' 164 L' + X(s, S - 8) + ' 106Z" stroke-linejoin="round"/>' +
        '<ellipse cx="' + X(s, S + 13) + '" cy="243" rx="7" ry="11"/>' +
        '<path d="M' + X(s, 3) + ' 230 L' + X(s, H + 1) + ' 228 Q' + X(s, LX + 17) + ' 290 ' + X(s, LX + 11) + ' 322 Q' + X(s, LX + 13) + ' 360 ' + X(s, LX + 7) + ' 398 L' + X(s, LX - 3) + ' 398 Q' + X(s, LX - 6) + ' 360 ' + X(s, LX - 8) + ' 322 Q' + X(s, 6) + ' 290 ' + X(s, 3) + ' 230Z"/>' +
        '<ellipse cx="' + X(s, LX + 4) + '" cy="405" rx="10" ry="6"/>';
    });
    sil += "</g>";
    if (view === "front") {
      out.push('<rect class="' + cls("neck") + '" data-m="neck" x="93" y="54" width="14" height="14" rx="5"><title>Neck</title></rect>');
      mir(function (s) { return pth("traps", "M" + X(s, 9) + " 66 L" + X(s, 24) + " 70 L" + X(s, 12) + " 74Z"); });
      mir(function (s) { return el("shoulders", s, S - 6, 86, 11, 15, 20); });
      mir(function (s) { return pth("chest", "M" + X(s, 2) + " 80 Q" + X(s, S - 14) + " 76 " + X(s, S - 11) + " 88 Q" + X(s, S - 10) + " " + (f ? 112 : 108) + " " + X(s, 20) + " " + (f ? 120 : 116) + " Q" + X(s, 6) + " " + (f ? 122 : 118) + " " + X(s, 2) + " 112Z"); });
      mir(function (s) { return el("biceps", s, S + 4, 124, 7, 21, -8); });
      mir(function (s) { return el("forearms", s, S + 12, 194, 6, 25, -4); });
      out.push('<rect class="' + cls("abdominals") + '" data-m="abdominals" x="' + (c - 14) + '" y="' + (f ? 126 : 122) + '" width="28" height="' + (f ? 76 : 80) + '" rx="10"><title>Abs</title></rect>');
      mir(function (s) { return el("abdominals", s, W - 6, 168, 5, 22, 6); });
      mir(function (s) { return el("abductors", s, H - 5, 236, 6, 12, 0); });
      mir(function (s) { return el("quadriceps", s, LX + 3, 276, 13, 38, 6); });
      mir(function (s) { return el("adductors", s, 9, 254, 5, 18, 10); });
      mir(function (s) { return el("calves", s, LX + 4, 354, 6, 22, 0); });
    } else {
      out.push('<rect class="' + cls("neck") + '" data-m="neck" x="93" y="52" width="14" height="14" rx="5"><title>Neck</title></rect>');
      out.push(pth("traps", "M100 62 L" + (c + 26) + " 74 L" + (c + 12) + " 92 L100 142 L" + (c - 12) + " 92 L" + (c - 26) + " 74Z"));
      mir(function (s) { return el("shoulders", s, S - 6, 86, 11, 15, 20); });
      mir(function (s) { return el("middle back", s, 15, 112, 8, 17, 0); });
      mir(function (s) { return pth("lats", "M" + X(s, S - 10) + " 100 Q" + X(s, W + 4) + " 150 " + X(s, W - 2) + " 178 L" + X(s, 12) + " 162 Q" + X(s, 22) + " 128 " + X(s, 25) + " 98Z"); });
      mir(function (s) { return el("lower back", s, 7, 180, 6, 17, 0); });
      mir(function (s) { return el("triceps", s, S + 4, 124, 7, 22, -8); });
      mir(function (s) { return el("forearms", s, S + 12, 194, 6, 25, -4); });
      mir(function (s) { return el("glutes", s, 15, 226, f ? 18 : 16, 17, 0); });
      mir(function (s) { return el("hamstrings", s, LX + 2, 284, 12, 32, 4); });
      mir(function (s) { return el("adductors", s, 8, 260, 4, 16, 8); });
      mir(function (s) { return el("calves", s, LX + 4, 352, 9, 25, 0); });
    }
    return '<svg class="fx-body' + (small ? " sm" : "") + '" viewBox="0 0 200 416" role="img" aria-label="' + view + ' muscles">' + sil + out.join("") + "</svg>";
  }

  // ── State ──
  var V = { sub: "explore", muscle: "", equip: "Bodyweight", level: "", q: "", shown: 24, cat: "strength", sel: null, play: null };
  var SUBS = [["explore", "🔎 Explore"], ["body", "🧍 My body"], ["plan", "📋 My plan"], ["log", "📈 Progress"], ["taichi", "☯️ Tai Chi"]];

  function init() {
    root.innerHTML = '<p class="nx-load">Loading the exercise library…</p>';
    Promise.all([fetch("assets/exercises.json").then(function (r) { return r.json(); }), load()]).then(function (a) {
      EX = a[0]; EX.forEach(function (x) { BYID[x.i] = x; });
      if (location.hash === "#taichi") V.sub = "taichi";
      draw();
    }).catch(function () { root.innerHTML = '<p class="nx-banner bad">Could not load the exercise library. Try Refresh.</p>'; });
  }

  function draw() {
    var tc = document.querySelector(".tc-sec");
    var h = '<div class="fx-tabs" role="tablist">' + SUBS.map(function (s) { return '<button type="button" data-sub="' + s[0] + '"' + (V.sub === s[0] ? ' class="on"' : "") + ">" + s[1] + "</button>"; }).join("") + "</div><div id=\"fx-view\"></div>";
    root.innerHTML = h;
    if (tc) tc.hidden = V.sub !== "taichi";
    document.dispatchEvent(new CustomEvent("nx-tab", { detail: V.sub === "taichi" ? "taichi" : "fit" }));
    ({ explore: vExplore, body: vBody, plan: vPlan, log: vLog, taichi: function () { $("fx-view").innerHTML = ""; } })[V.sub]();
  }
  root.addEventListener("click", function (e) {
    var b = e.target.closest("[data-sub]"); if (b && root.contains(b)) { V.sub = b.getAttribute("data-sub"); V.sel = null; draw(); return; }
  });

  function filtered() {
    var q = V.q.toLowerCase();
    return EX.filter(function (x) {
      return (!V.muscle || x.p.indexOf(V.muscle) > -1) && (!V.equip || x.e === V.equip) && (V.level === "" || x.l === +V.level) &&
        (!V.cat || (V.cat === "strength" ? ["strength", "powerlifting", "olympic weightlifting", "strongman"].indexOf(x.c) > -1 : x.c === V.cat)) &&
        (!q || x.n.toLowerCase().indexOf(q) > -1);
    });
  }
  root.addEventListener("error", function (e) { if (e.target.tagName === "IMG") { e.target.style.visibility = "hidden"; var p = e.target.parentNode; if (p && !p.querySelector(".fx-nopic")) p.insertAdjacentHTML("beforeend", '<span class="fx-nopic">No photo</span>'); } }, true);
  function thumb(x, big) {
    return '<div class="fx-pic' + (big ? " big" : "") + '"><img loading="lazy" alt="" src="' + IMG + x.i + '_0.jpg"><img loading="lazy" alt="' + esc(x.n) + '" class="b" src="' + IMG + x.i + '_1.jpg"></div>';
  }
  var LV = ["Beginner", "Intermediate", "Expert"];

  // ── Explore ──
  function vExplore() {
    if (V.sel) return vDetail(BYID[V.sel]);
    var p = D.profile, list = filtered(), eqs = ["Bodyweight", "Dumbbell", "Barbell", "Kettlebell", "Cable", "Machine", "Bands", "EZ bar", "Medicine ball", "Exercise ball", "Foam roller", "Other"];
    var h = '<div class="fx-explore"><div class="fx-mapcol"><div class="fx-maps">' + body("front", p.sex, V.muscle ? [V.muscle] : []) + body("back", p.sex, V.muscle ? [V.muscle] : []) + "</div>" +
      '<div class="fx-sex"><button type="button" data-sex="male"' + (p.sex === "male" ? ' class="on"' : "") + '>♂ Male</button><button type="button" data-sex="female"' + (p.sex === "female" ? ' class="on"' : "") + ">♀ Female</button></div>" +
      '<p class="fx-hint">' + (V.muscle ? "Showing <b>" + MUSCLES[V.muscle] + '</b> · <a href="#" id="fx-clr">show all</a>' : "Tap a muscle to see its exercises") + "</p></div>" +
      '<div class="fx-listcol"><div class="fx-filters"><input type="search" id="fx-q" placeholder="Search 873 exercises…" value="' + esc(V.q) + '">' +
      '<select id="fx-mu"><option value="">All muscles</option>' + Object.keys(MUSCLES).map(function (m) { return "<option value=\"" + m + '"' + (V.muscle === m ? " selected" : "") + ">" + MUSCLES[m] + "</option>"; }).join("") + "</select>" +
      '<select id="fx-eq"><option value="">All equipment</option><option value="Bodyweight"' + (V.equip === "Bodyweight" ? " selected" : "") + '>Bodyweight / free hand</option>' + eqs.filter(function (q) { return q !== "Bodyweight"; }).map(function (q) { return "<option" + (V.equip === q ? " selected" : "") + ">" + q + "</option>"; }).join("") + "</select>" +
      '<select id="fx-lv"><option value="">All levels</option>' + LV.map(function (l, i) { return '<option value="' + i + '"' + (V.level === String(i) ? " selected" : "") + ">" + l + "</option>"; }).join("") + "</select>" +
      '<select id="fx-ct">' + [["strength", "Strength"], ["stretching", "Stretching"], ["plyometrics", "Plyometrics"], ["cardio", "Cardio"], ["", "All types"]].map(function (c) { return '<option value="' + c[0] + '"' + (V.cat === c[0] ? " selected" : "") + ">" + c[1] + "</option>"; }).join("") + "</select></div>" +
      '<p class="fx-count">' + list.length + " exercise" + (list.length === 1 ? "" : "s") + "</p><div class=\"fx-grid\">" +
      list.slice(0, V.shown).map(function (x) {
        return '<button type="button" class="fx-card" data-ex="' + x.i + '">' + thumb(x) + '<div class="fx-cb"><b>' + esc(x.n) + "</b><small>" + esc(x.p.map(function (m) { return MUSCLES[m] || cap(m); }).join(", ")) + " · " + x.e + '</small><span class="fx-lv l' + x.l + '">' + LV[x.l] + "</span></div></button>";
      }).join("") + "</div>" + (list.length > V.shown ? '<button type="button" class="btn ghost fx-more" id="fx-more">Show more (' + (list.length - V.shown) + " left)</button>" : "") + "</div></div>";
    $("fx-view").innerHTML = h;
    var view = $("fx-view");
    view.querySelectorAll(".fx-maps .fx-m").forEach(function (m) { m.addEventListener("click", function () { var k = m.getAttribute("data-m"); V.muscle = V.muscle === k ? "" : k; V.shown = 24; vExplore(); }); });
    view.querySelectorAll("[data-sex]").forEach(function (b) { b.onclick = function () { D.profile.sex = b.getAttribute("data-sex"); save(); vExplore(); }; });
    if ($("fx-clr")) $("fx-clr").onclick = function (e) { e.preventDefault(); V.muscle = ""; vExplore(); };
    var qT; $("fx-q").oninput = function () { var v = this.value; clearTimeout(qT); qT = setTimeout(function () { V.q = v; V.shown = 24; vExplore(); var i = $("fx-q"); i.focus(); i.setSelectionRange(v.length, v.length); }, 250); };
    $("fx-mu").onchange = function () { V.muscle = this.value; V.shown = 24; vExplore(); };
    $("fx-eq").onchange = function () { V.equip = this.value; V.shown = 24; vExplore(); };
    $("fx-lv").onchange = function () { V.level = this.value; V.shown = 24; vExplore(); };
    $("fx-ct").onchange = function () { V.cat = this.value; V.shown = 24; vExplore(); };
    if ($("fx-more")) $("fx-more").onclick = function () { V.shown += 24; vExplore(); };
    view.querySelectorAll("[data-ex]").forEach(function (b) { b.onclick = function () { V.sel = b.getAttribute("data-ex"); vExplore(); root.scrollIntoView({ behavior: "smooth", block: "start" }); }; });
  }

  function dose(x) {
    var p = D.profile, lvl = +p.level;
    if (x.c === "stretching") return { sets: 2, reps: "30 s hold", rest: 20 };
    if (/^Plank$|Side Bridge|Isometric/.test(x.n)) return { sets: +p.level ? 3 : 2, reps: (+p.level ? "45" : "30") + " s hold", rest: 30 };
    if (x.c === "cardio") return { sets: 1, reps: "10–20 min", rest: 0 };
    if (x.c === "plyometrics") return { sets: lvl ? 3 : 2, reps: "8", rest: 75 };
    var g = p.goal === "gain" ? { sets: 4, reps: "8–10", rest: 90 } : p.goal === "lose" ? { sets: 3, reps: "12–15", rest: 45 } : { sets: 3, reps: "10–12", rest: 60 };
    if (lvl === 0) g.sets = Math.min(g.sets, 3) - (p.goal === "gain" ? 0 : 1) || 2;
    if (+p.age >= 50 && p.goal === "gain") g.reps = "10–12";
    return g;
  }
  function vDetail(x) {
    if (!x) { V.sel = null; return vExplore(); }
    var d = dose(x), fav = D.fav.indexOf(x.i) > -1;
    $("fx-view").innerHTML = '<div class="fx-detail"><button type="button" class="fx-back" id="fx-back">← Back to exercises</button>' +
      '<div class="fx-dgrid"><div>' + thumb(x, true) + '<p class="fx-cap">Start and end position, shown one after the other</p></div><div><h3>' + esc(x.n) + "</h3>" +
      '<div class="fx-tags"><span class="fx-lv l' + x.l + '">' + LV[x.l] + "</span><span>" + x.e + "</span><span>" + cap(x.c) + "</span>" + (x.m ? "<span>" + cap(x.m) + "</span>" : "") + (x.f ? "<span>" + cap(x.f) + "</span>" : "") + "</div>" +
      '<div class="fx-dmap">' + body("front", D.profile.sex, x.p, x.s, 1) + body("back", D.profile.sex, x.p, x.s, 1) +
      '<div class="fx-leg"><p><i class="p"></i>Main: ' + esc(x.p.map(function (m) { return MUSCLES[m] || cap(m); }).join(", ")) + "</p>" + (x.s.length ? '<p><i class="s"></i>Also works: ' + esc(x.s.map(function (m) { return MUSCLES[m] || cap(m); }).join(", ")) + "</p>" : "") +
      '<div class="fx-dose"><b>' + d.sets + " × " + d.reps + "</b><small>" + (d.rest ? "rest " + d.rest + " s · " : "") + "for your goal: " + ({ lose: "lose fat", maintain: "stay fit", gain: "build muscle" })[D.profile.goal] + "</small></div></div></div>" +
      '<div class="fx-acts"><button type="button" class="btn" id="fx-add">＋ Add to my plan</button><button type="button" class="btn ghost" id="fx-fav">' + (fav ? "★ Saved" : "☆ Save") + "</button></div></div></div>" +
      '<h4>How to do it</h4><ol class="fx-steps">' + x.t.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ol>" +
      '<p class="fx-src">Exercise data and photos: free-exercise-db (public domain). Stop if anything hurts, and check with your doctor before starting a new programme.</p></div>';
    $("fx-back").onclick = function () { V.sel = null; vExplore(); };
    $("fx-fav").onclick = function () { var i = D.fav.indexOf(x.i); if (i > -1) D.fav.splice(i, 1); else D.fav.push(x.i); save(); vDetail(x); };
    $("fx-add").onclick = function () {
      if (!D.custom.some(function (c) { return c.i === x.i; })) D.custom.push({ i: x.i, sets: d.sets, reps: d.reps, rest: d.rest });
      save(); this.textContent = "✓ Added to My plan → Extra"; this.disabled = true;
    };
  }

  // ── My body ──
  function vBody() {
    var p = D.profile, imp = p.units === "imperial";
    function num(id, label, val, unit, step) { return '<label>' + label + '<span class="fx-in"><input type="number" inputmode="decimal" id="' + id + '" step="' + (step || "any") + '" value="' + (val === "" || val == null ? "" : val) + '">' + (unit ? "<i>" + unit + "</i>" : "") + "</span></label>"; }
    var hv = p.height ? (imp ? r1(p.height / 2.54) : p.height) : "", wv = p.weight ? (imp ? r1(p.weight * 2.20462) : p.weight) : "";
    var tv = p.target ? (imp ? r1(p.target * 2.20462) : p.target) : "";
    function cm(v) { return v ? (imp ? r1(v / 2.54) : v) : ""; }
    var eqAll = ["Bodyweight", "Pull-up bar", "Bands", "Dumbbell", "Kettlebell", "Barbell", "Cable", "Machine", "EZ bar", "Medicine ball", "Exercise ball"];
    $("fx-view").innerHTML = '<div class="fx-bodyv"><div class="fx-form"><h3>Your details</h3>' +
      '<div class="fx-seg" id="fx-sex"><button type="button" data-v="male"' + (p.sex === "male" ? ' class="on"' : "") + '>♂ Male</button><button type="button" data-v="female"' + (p.sex === "female" ? ' class="on"' : "") + ">♀ Female</button></div>" +
      '<div class="fx-seg" id="fx-units"><button type="button" data-v="metric"' + (!imp ? ' class="on"' : "") + '>kg · cm</button><button type="button" data-v="imperial"' + (imp ? ' class="on"' : "") + ">lb · in</button></div>" +
      '<div class="fx-row">' + num("fb-age", "Age", p.age, "yrs", 1) + num("fb-h", "Height", hv, imp ? "in" : "cm") + num("fb-w", "Weight", wv, imp ? "lb" : "kg") + num("fb-t", "Goal weight", tv, imp ? "lb" : "kg") + "</div>" +
      '<label>Activity<select id="fb-act">' + [[1.2, "Desk job, little exercise"], [1.375, "Light: 1–3 workouts a week"], [1.55, "Moderate: 3–5 a week"], [1.725, "Hard: 6–7 a week"], [1.9, "Very hard / physical job"]].map(function (a) { return '<option value="' + a[0] + '"' + (+p.activity === a[0] ? " selected" : "") + ">" + a[1] + "</option>"; }).join("") + "</select></label>" +
      '<div class="fx-row"><label>Goal<select id="fb-goal">' + [["lose", "Lose fat"], ["maintain", "Stay fit and healthy"], ["gain", "Build muscle"]].map(function (g) { return '<option value="' + g[0] + '"' + (p.goal === g[0] ? " selected" : "") + ">" + g[1] + "</option>"; }).join("") + "</select></label>" +
      '<label>Experience<select id="fb-lvl">' + LV.map(function (l, i) { return '<option value="' + i + '"' + (+p.level === i ? " selected" : "") + ">" + l + "</option>"; }).join("") + "</select></label>" +
      '<label>Workouts a week<select id="fb-days">' + [2, 3, 4, 5, 6].map(function (n) { return "<option" + (+p.days === n ? " selected" : "") + ">" + n + "</option>"; }).join("") + "</select></label>" +
      '<label>Minutes each<select id="fb-min">' + [20, 30, 45, 60, 75].map(function (n) { return "<option" + (+p.minutes === n ? " selected" : "") + ">" + n + "</option>"; }).join("") + "</select></label></div>" +
      '<label class="fx-chk"><input type="checkbox" id="fb-tc"' + (p.taichi ? " checked" : "") + '> ☯️ Add optional Tai Chi on rest days</label>' +
      '<p class="fx-lab">Equipment you have <small>(Bodyweight only = free-hand workouts, nothing needed)</small></p><div class="fx-chips" id="fb-eq">' + eqAll.map(function (q) { return '<button type="button" data-v="' + q + '"' + (p.equip.indexOf(q) > -1 ? ' class="on"' : "") + ">" + q + "</button>"; }).join("") + "</div>" +
      '<details class="fx-more2"' + (p.waist ? " open" : "") + '><summary>📏 Tape measurements (more accurate body fat)</summary><div class="fx-row">' + num("fb-neck", "Neck", cm(p.neck), imp ? "in" : "cm") + num("fb-waist", "Waist (at navel)", cm(p.waist), imp ? "in" : "cm") + (p.sex === "female" ? num("fb-hip", "Hips", cm(p.hip), imp ? "in" : "cm") : "") + "</div></details>" +
      '<button type="button" class="btn" id="fb-save">Save my details</button><span class="fx-saved" id="fb-ok"></span></div><div class="fx-res" id="fx-res"></div></div>';
    function seg(id, key) { $(id).querySelectorAll("button").forEach(function (b) { b.onclick = function () { read(); p[key] = b.getAttribute("data-v"); save(); vBody(); }; }); }
    seg("fx-sex", "sex"); seg("fx-units", "units");
    $("fb-eq").querySelectorAll("button").forEach(function (b) { b.onclick = function () { b.classList.toggle("on"); }; });
    function rd(id, f) { var e = $(id); if (!e) return undefined; var v = parseFloat(e.value); return isNaN(v) ? "" : r1(v * f); }
    function read() {
      var L = imp ? 2.54 : 1, K = imp ? 1 / 2.20462 : 1;
      p.age = rd("fb-age", 1); p.height = rd("fb-h", L); var nw = rd("fb-w", K); p.target = rd("fb-t", K);
      p.activity = +$("fb-act").value; p.goal = $("fb-goal").value; p.level = +$("fb-lvl").value; p.days = +$("fb-days").value; p.minutes = +$("fb-min").value;
      p.neck = rd("fb-neck", L); p.waist = rd("fb-waist", L); if ($("fb-hip")) p.hip = rd("fb-hip", L);
      p.taichi = $("fb-tc").checked;
      p.equip = [].map.call($("fb-eq").querySelectorAll("button.on"), function (b) { return b.getAttribute("data-v"); });
      if (nw && nw !== p.weight) { p.weight = nw; logWeight(nw); }
    }
    ["fb-age", "fb-h", "fb-w", "fb-t", "fb-neck", "fb-waist", "fb-hip", "fb-act", "fb-goal"].forEach(function (id) { if ($(id)) $(id).addEventListener("input", function () { read(); results(); }); });
    $("fb-save").onclick = function () { read(); save(); $("fb-ok").textContent = "✓ Saved — on all your devices"; results(); };
    results();
  }
  function logWeight(kg) {
    var t = today(); D.weights = D.weights.filter(function (w) { return w.d !== t; }); D.weights.push({ d: t, kg: kg });
    D.weights.sort(function (a, b) { return a.d < b.d ? -1 : 1; }); D.weights = D.weights.slice(-400);
  }
  function results() {
    var c = calc(), box = $("fx-res"), p = D.profile;
    if (!c) { box.innerHTML = '<div class="fx-empty">Enter your <b>age, height and weight</b> to see your BMI, calories, macros, body fat, ideal weight and heart-rate zones.</div>'; return; }
    var bmiPos = Math.max(0, Math.min(100, (c.bmi - 15) / 25 * 100));
    var zones = [["Warm-up", .5, .6, "#5aa9e6"], ["Fat burn", .6, .7, "#62d6ac"], ["Cardio", .7, .8, "#e3bb55"], ["Hard", .8, .9, "#f0904a"], ["Max", .9, 1, "#ff7a6b"]];
    var togo = p.target ? p.weight - p.target : 0, weeks = togo && p.goal !== "maintain" ? Math.abs(togo) / (p.goal === "lose" ? 0.5 : 0.25) : 0;
    box.innerHTML = '<div class="fx-tiles">' +
      '<div class="fx-tile"><small>BMI</small><b>' + r1(c.bmi) + '</b><span class="' + c.cat[1] + '">' + c.cat[0] + '</span><div class="fx-bmi"><i style="left:' + bmiPos + '%"></i></div></div>' +
      '<div class="fx-tile"><small>Body fat (estimate)</small><b>' + r1(c.bfNavy || c.bf) + '%</b><span>' + (c.bfNavy ? "tape method" : "from BMI · add tape for better") + "</span></div>" +
      '<div class="fx-tile"><small>Daily calories for your goal</small><b>' + c.kcal.toLocaleString() + '</b><span>burn ≈ ' + Math.round(c.tdee).toLocaleString() + " · base " + Math.round(c.bmr).toLocaleString() + "</span></div>" +
      '<div class="fx-tile"><small>Healthy weight</small><b>' + kgOut(c.lo).replace(/ .*/, "") + "–" + kgOut(c.hi) + "</b><span>ideal ≈ " + kgOut(c.devine) + "</span></div></div>" +
      '<div class="fx-card2"><h4>Daily food targets</h4><div class="fx-macros">' +
      [["Protein", c.protein, "#62d6ac", 4], ["Carbs", c.carbs, "#e3bb55", 4], ["Fat", c.fat, "#c79bff", 9]].map(function (m) { var pc = Math.round(m[1] * m[3] / c.kcal * 100); return '<div><span style="--c:' + m[2] + '"><b>' + m[1] + " g</b>" + m[0] + "</span><i><em style=\"width:" + pc + "%;background:" + m[2] + '"></em></i><small>' + pc + "%</small></div>"; }).join("") +
      '</div><p class="fx-sm">💧 Water: about <b>' + r1(c.water) + " L</b> a day · 🥩 Lean mass ≈ " + kgOut(c.lean) + (weeks ? " · 🎯 Goal weight in about <b>" + Math.ceil(weeks) + " weeks</b> at a safe pace" : "") + "</p></div>" +
      '<div class="fx-card2"><h4>Heart-rate zones <small>max ≈ ' + c.hrmax + " bpm</small></h4><div class=\"fx-zones\">" +
      zones.map(function (z) { return '<div style="--c:' + z[3] + '"><b>' + Math.round(c.hrmax * z[1]) + "–" + Math.round(c.hrmax * z[2]) + "</b><small>" + z[0] + "</small></div>"; }).join("") + "</div></div>" +
      '<p class="fx-src">Formulas: Mifflin-St Jeor (calories), Deurenberg / US Navy (body fat), Devine (ideal weight), Tanaka (max heart rate). Estimates only — not medical advice.</p>';
  }

  // ── My plan ──
  var SPLIT = {
    2: [["Full body A", ["quadriceps", "chest", "middle back", "shoulders", "hamstrings", "abdominals"]], ["Full body B", ["glutes", "lats", "chest", "biceps", "triceps", "calves", "lower back"]]],
    3: [["Full body A", ["quadriceps", "chest", "middle back", "shoulders", "abdominals"]], ["Full body B", ["hamstrings", "lats", "chest", "triceps", "calves"]], ["Full body C", ["glutes", "shoulders", "middle back", "biceps", "abdominals", "lower back"]]],
    4: [["Upper A", ["chest", "middle back", "shoulders", "biceps", "triceps"]], ["Lower A", ["quadriceps", "hamstrings", "glutes", "calves", "abdominals"]], ["Upper B", ["lats", "chest", "shoulders", "triceps", "biceps"]], ["Lower B", ["glutes", "quadriceps", "hamstrings", "lower back", "abdominals"]]],
    5: [["Push", ["chest", "shoulders", "triceps", "chest"]], ["Pull", ["lats", "middle back", "biceps", "traps"]], ["Legs", ["quadriceps", "hamstrings", "glutes", "calves"]], ["Upper", ["chest", "lats", "shoulders", "biceps", "triceps"]], ["Lower + core", ["glutes", "quadriceps", "abdominals", "lower back"]]],
    6: [["Push A", ["chest", "shoulders", "triceps", "chest"]], ["Pull A", ["lats", "middle back", "biceps", "traps"]], ["Legs A", ["quadriceps", "hamstrings", "calves", "abdominals"]], ["Push B", ["shoulders", "chest", "triceps"]], ["Pull B", ["middle back", "lats", "biceps", "forearms"]], ["Legs B", ["glutes", "hamstrings", "quadriceps", "lower back"]]]
  };
  var WD = { 2: [1, 4], 3: [1, 3, 5], 4: [1, 2, 4, 5], 5: [1, 2, 3, 5, 6], 6: [1, 2, 3, 4, 5, 6] }, DN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  // Hand-picked free-hand (no equipment) moves for bodyweight plans; "lats" needs a pull-up bar.
  var FREE = {"quadriceps": ["Bodyweight_Squat", "Bodyweight_Walking_Lunge", "Crossover_Reverse_Lunge", "Freehand_Jump_Squat", "Mountain_Climbers"], "chest": ["Pushups", "Incline_Push-Up", "Push-Up_Wide", "Decline_Push-Up", "Push_Up_to_Side_Plank", "Clock_Push-Up"], "glutes": ["Butt_Lift_Bridge", "Single_Leg_Glute_Bridge", "Glute_Kickback", "Step-up_with_Knee_Raise"], "hamstrings": ["Single_Leg_Glute_Bridge", "Floor_Glute-Ham_Raise", "Natural_Glute_Ham_Raise"], "lower back": ["Superman", "Hyperextensions_With_No_Hyperextension_Bench", "Pelvic_Tilt_Into_Bridge"], "triceps": ["Bench_Dips", "Body_Tricep_Press", "Incline_Push-Up_Close-Grip", "Push-Ups_-_Close_Triceps_Position"], "shoulders": ["Push_Up_to_Side_Plank", "Plank", "Handstand_Push-Ups"], "abdominals": ["Plank", "Dead_Bug", "Crunches", "Side_Bridge", "Air_Bike", "Flutter_Kicks", "Cross-Body_Crunch", "Mountain_Climbers"], "lats": ["Pullups", "Chin-Up", "Scapular_Pull-Up"]};
  var SPLIT_FREE = {
    A: ["quadriceps", "chest", "glutes", "abdominals", "lower back", "triceps", "abdominals"],
    B: ["quadriceps", "chest", "hamstrings", "abdominals", "shoulders", "glutes", "abdominals"],
    U: ["chest", "triceps", "shoulders", "lower back", "chest", "abdominals", "lats"],
    L: ["quadriceps", "glutes", "hamstrings", "quadriceps", "abdominals", "glutes", "abdominals"] };
  var FREE_DAYS = { 2: [["Full body A", "A"], ["Full body B", "B"]], 3: [["Full body A", "A"], ["Full body B", "B"], ["Full body A", "A"]],
    4: [["Upper body", "U"], ["Lower body", "L"], ["Full body A", "A"], ["Full body B", "B"]],
    5: [["Upper body", "U"], ["Lower body", "L"], ["Full body A", "A"], ["Upper body", "U"], ["Lower body", "L"]],
    6: [["Upper body", "U"], ["Lower body", "L"], ["Full body A", "A"], ["Upper body", "U"], ["Lower body", "L"], ["Full body B", "B"]] };
  function freeOnly() { return D.profile.equip.filter(function (q) { return q !== "Bodyweight" && q !== "Pull-up bar"; }).length === 0; }
  function rng(seed) { return function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }; }
  function makePlan(seed) {
    var p = D.profile, n = +p.days, R = rng(seed || Date.now() % 100000), used = {};
    var perEx = { 20: 3, 30: 4, 45: 5, 60: 6, 75: 7 }[p.minutes] || 5;
    var pool = EX.filter(function (x) { return x.l <= +p.level && (p.equip.indexOf(x.e) > -1 || x.e === "Bodyweight") && ["strength", "powerlifting"].indexOf(x.c) > -1; });
    var str = EX.filter(function (x) { return x.c === "stretching" && (x.e === "Bodyweight" || p.equip.indexOf(x.e) > -1); });
    function pick(m, list) {
      var c = list.filter(function (x) { return x.p.indexOf(m) > -1 && !used[x.i]; });
      if (!c.length) return null;
      c.sort(function (a, b) { return (b.m === "compound") - (a.m === "compound"); });
      var top = c.slice(0, Math.max(4, Math.ceil(c.length / 3))), x = top[Math.floor(R() * top.length)]; used[x.i] = 1; return x;
    }
    if (freeOnly()) {
      var bar = p.equip.indexOf("Pull-up bar") > -1;
      var fdays = FREE_DAYS[n].map(function (s, k) {
        var items = [], seen = {}, slots = SPLIT_FREE[s[1]].filter(function (m) { return m !== "lats" || bar; }).slice(0, perEx);
        slots.forEach(function (m) {
          var c = FREE[m].map(function (i) { return BYID[i]; }).filter(function (x) { return x && !seen[x.i] && (x.l <= +p.level || x.l === 0) && (m !== "lats" || bar); });
          var easy = c.filter(function (x) { return x.l <= +p.level; }); c = easy.length ? easy : c;
          if (!c.length) return;
          var x = c[Math.floor(R() * Math.min(c.length, 3 + (k % 2)))]; seen[x.i] = 1; var d = dose(x); items.push({ i: x.i, sets: d.sets, reps: d.reps, rest: d.rest });
        });
        var st = pick(s[1] === "U" ? "chest" : "hamstrings", str) || pick("quadriceps", str); if (st) items.push({ i: st.i, sets: 1, reps: "30 s hold", rest: 15 });
        return { name: s[0], wd: WD[n][k], items: items };
      });
      D.plan = { made: today(), days: fdays, free: true, for: [p.goal, p.level, n, p.minutes, p.equip.join()].join("|") };
      return save();
    }
    var days = SPLIT[n].map(function (s, k) {
      var items = [], slots = s[1].slice();
      while (slots.length < perEx) slots.push(s[1][slots.length % s[1].length]);
      slots.slice(0, perEx).forEach(function (m) { var x = pick(m, pool); if (x) { var d = dose(x); items.push({ i: x.i, sets: d.sets, reps: d.reps, rest: d.rest }); } });
      var st = pick(s[1][0], str) || pick("hamstrings", str); if (st) items.push({ i: st.i, sets: 1, reps: "30 s hold", rest: 15 });
      return { name: s[0], wd: WD[n][k], items: items };
    });
    D.plan = { made: today(), days: days, for: [p.goal, p.level, n, p.minutes, p.equip.join()].join("|") };
    save();
  }
  function vPlan() {
    var p = D.profile, box = $("fx-view");
    if (!D.plan) {
      box.innerHTML = '<div class="fx-empty big"><h3>Your personal workout plan</h3><p>Free-hand workouts (no equipment) unless you add equipment in My body. Built from your goal (<b>' + ({ lose: "lose fat", maintain: "stay fit", gain: "build muscle" })[p.goal] + "</b>), level (<b>" + LV[+p.level] + "</b>), <b>" + p.days + " days</b> a week, <b>" + p.minutes + " minutes</b> and your equipment (<b>" + esc(p.equip.join(", ")) + '</b>). Change these in <a href="#" data-goto="body">My body</a>.</p><button type="button" class="btn" id="fp-make">✨ Make my plan</button></div>' + extraHtml();
      $("fp-make").onclick = function () { makePlan(); vPlan(); };
      wireExtra(); wireGoto(); return;
    }
    var wd = new Date().getDay(), stale = D.plan.for !== [p.goal, p.level, p.days, p.minutes, p.equip.join()].join("|");
    var h = (stale ? '<p class="nx-banner warn">Your details changed since this plan was made. <a href="#" id="fp-re">Make a new plan</a></p>' : "") +
      '<div class="fx-week">' + [1, 2, 3, 4, 5, 6, 0].map(function (d) { var day = D.plan.days.filter(function (x) { return x.wd === d; })[0]; return '<div class="' + (d === wd ? "now " : "") + (day ? "w" : "r") + '"><small>' + DN[d] + "</small><b>" + (day ? esc(day.name) : "Rest") + "</b>" + (!day && p.taichi ? '<a href="#" class="fx-tcl" data-goto="taichi">☯️ Tai Chi (optional)</a>' : "") + "</div>"; }).join("") + "</div>" +
      D.plan.days.map(function (day, k) {
        var mins = Math.round(day.items.reduce(function (t, it) { return t + it.sets * (0.75 + (it.rest || 0) / 60); }, 0) + 5);
        return '<div class="fx-day' + (day.wd === wd ? " today" : "") + '"><div class="fx-dh"><h4>' + (day.wd === wd ? '<span class="fx-tod">TODAY</span>' : "") + esc(day.name) + " <small>" + DN[day.wd] + " · " + day.items.length + " exercises · ≈" + mins + ' min</small></h4><button type="button" class="btn" data-start="' + k + '">▶ Start</button></div>' +
          '<ol class="fx-items">' + day.items.map(function (it, j) { var x = BYID[it.i]; if (!x) return ""; return '<li>' + thumb(x) + '<div><a href="#" data-open="' + x.i + '">' + esc(x.n) + "</a><small>" + esc(x.p.map(function (m) { return MUSCLES[m] || m; }).join(", ")) + '</small></div><span class="fx-sr">' + it.sets + " × " + esc(it.reps) + '</span><button type="button" class="fx-x" title="Swap for another" data-swap="' + k + "," + j + '">⟳</button></li>'; }).join("") + "</ol></div>";
      }).join("") + '<div class="fx-acts"><button type="button" class="btn ghost" id="fp-new">✨ New plan (different exercises)</button></div>' + extraHtml();
    box.innerHTML = h;
    box.querySelectorAll("[data-start]").forEach(function (b) { b.onclick = function () { startPlayer(D.plan.days[+b.getAttribute("data-start")]); }; });
    box.querySelectorAll("[data-swap]").forEach(function (b) {
      b.onclick = function () {
        var a = b.getAttribute("data-swap").split(","), day = D.plan.days[+a[0]], it = day.items[+a[1]], x = BYID[it.i], p = D.profile;
        var have = {}; day.items.forEach(function (q) { have[q.i] = 1; });
        var c = EX.filter(function (y) { return !have[y.i] && y.c === x.c && y.p[0] === x.p[0] && y.l <= Math.max(+p.level, x.l) && (p.equip.indexOf(y.e) > -1 || y.e === "Bodyweight"); });
        if (!c.length) return;
        var y = c[Math.floor(Math.random() * c.length)], d = dose(y); day.items[+a[1]] = { i: y.i, sets: it.sets || d.sets, reps: d.reps, rest: d.rest }; save(); vPlan();
      };
    });
    if ($("fp-new")) $("fp-new").onclick = function () { makePlan(); vPlan(); };
    if ($("fp-re")) $("fp-re").onclick = function (e) { e.preventDefault(); makePlan(); vPlan(); };
    wireExtra(); wireGoto();
    box.querySelectorAll("[data-open]").forEach(function (a) { a.onclick = function (e) { e.preventDefault(); V.sub = "explore"; V.sel = a.getAttribute("data-open"); draw(); }; });
  }
  function extraHtml() {
    if (!D.custom.length) return '<p class="fx-sm">Tip: in Explore, open any exercise and tap <b>Add to my plan</b> to build your own extra workout.</p>';
    return '<div class="fx-day"><div class="fx-dh"><h4>Extra (your picks) <small>' + D.custom.length + ' exercises</small></h4><button type="button" class="btn" id="fp-xs">▶ Start</button></div><ol class="fx-items">' +
      D.custom.map(function (it, j) { var x = BYID[it.i]; if (!x) return ""; return "<li>" + thumb(x) + '<div><a href="#" data-open="' + x.i + '">' + esc(x.n) + "</a><small>" + esc(x.e) + '</small></div><span class="fx-sr">' + it.sets + " × " + esc(it.reps) + '</span><button type="button" class="fx-x" title="Remove" data-rm="' + j + '">✕</button></li>'; }).join("") + "</ol></div>";
  }
  function wireExtra() {
    var box = $("fx-view");
    box.querySelectorAll("[data-rm]").forEach(function (b) { b.onclick = function () { D.custom.splice(+b.getAttribute("data-rm"), 1); save(); vPlan(); }; });
    if ($("fp-xs")) $("fp-xs").onclick = function () { startPlayer({ name: "Extra (your picks)", items: D.custom }); };
  }
  function wireGoto() { $("fx-view").querySelectorAll("[data-goto]").forEach(function (a) { a.onclick = function (e) { e.preventDefault(); V.sub = a.getAttribute("data-goto"); draw(); }; }); }

  // ── Workout player ──
  var ac = null;
  function beep(f, len) { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); var o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f || 880; g.gain.value = 0.15; o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + (len || 0.15)); } catch (e) {} }
  function startPlayer(day) {
    if (!day.items.length) return;
    var P = { day: day, k: 0, set: 1, rest: 0, t0: Date.now(), timer: null, done: 0 };
    var ov = document.createElement("div"); ov.className = "fx-player"; document.body.appendChild(ov);
    function close() { clearInterval(P.timer); ov.remove(); document.body.style.overflow = ""; }
    document.body.style.overflow = "hidden";
    function finish() {
      clearInterval(P.timer);
      var mins = Math.max(1, Math.round((Date.now() - P.t0) / 60000)), kg = +D.profile.weight || 75, kcal = Math.round(5 * kg * mins / 60);
      D.log.push({ d: today(), name: day.name, ex: P.k + (P.set > 1 ? 1 : 0), sets: P.done, min: mins, kcal: kcal }); D.log = D.log.slice(-500); save();
      ov.innerHTML = '<div class="fx-pbox fx-fin"><div class="fx-big">🏆</div><h3>Workout done!</h3><p>' + esc(day.name) + " · " + mins + " min · " + P.done + " sets · ≈" + kcal + ' kcal</p><p class="fx-sm">Streak: <b>' + streak() + ' days</b></p><button type="button" class="btn" id="fx-pc">Close</button></div>';
      $("fx-pc").onclick = function () { close(); if (V.sub === "log" || V.sub === "plan") draw(); };
      beep(660, .2); setTimeout(function () { beep(990, .3); }, 220);
    }
    function render() {
      var it = day.items[P.k], x = BYID[it.i], nx = day.items[P.k + 1], nxx = nx && BYID[nx.i];
      var resting = P.rest > 0, time = /s hold|min/.test(it.reps);
      ov.innerHTML = '<div class="fx-pbox"><div class="fx-ptop"><span>' + esc(day.name) + " · exercise " + (P.k + 1) + " of " + day.items.length + '</span><button type="button" class="fx-pclose" id="fx-pq" title="Stop">✕</button></div>' +
        '<div class="fx-prog"><i style="width:' + (P.k / day.items.length * 100) + '%"></i></div>' +
        (resting ? '<div class="fx-rest"><small>REST</small><b id="fx-rt">' + P.rest + '</b><p>Next: ' + (P.set > 1 ? "set " + P.set + " of " + esc(x.n) : nxx ? esc(nxx.n) : "") + '</p><div class="fx-pb"><button type="button" class="btn ghost" id="fx-p15">+15 s</button><button type="button" class="btn" id="fx-skip">Skip rest ▶</button></div></div>' :
          thumb(x, true) + "<h3>" + esc(x.n) + '</h3><div class="fx-pset"><b>Set ' + P.set + " of " + it.sets + "</b><span>" + esc(it.reps) + (time ? "" : " reps") + '</span></div><details class="fx-ptips"><summary>How to do it</summary><ol>' + x.t.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + '</ol></details>' +
          '<div class="fx-pb"><button type="button" class="btn ghost" id="fx-pskip">Skip exercise</button><button type="button" class="btn" id="fx-pdone">✓ Set done</button></div>') + "</div>";
      $("fx-pq").onclick = function () { if (P.done && confirm("Save this workout to your progress?")) finish(); else close(); };
      if (resting) {
        $("fx-p15").onclick = function () { P.rest += 15; $("fx-rt").textContent = P.rest; };
        $("fx-skip").onclick = function () { P.rest = 0; clearInterval(P.timer); render(); };
      } else {
        $("fx-pskip").onclick = function () { P.k++; P.set = 1; if (P.k >= day.items.length) finish(); else render(); };
        $("fx-pdone").onclick = function () {
          P.done++; beep(880);
          var rest = it.rest || 0;
          if (P.set < it.sets) P.set++; else { P.k++; P.set = 1; if (P.k >= day.items.length) return finish(); rest = Math.max(rest, 30); }
          if (rest) { P.rest = rest; render(); clearInterval(P.timer); P.timer = setInterval(function () { P.rest--; var e = $("fx-rt"); if (e) e.textContent = P.rest; if (P.rest <= 3 && P.rest > 0) beep(600, .08); if (P.rest <= 0) { clearInterval(P.timer); beep(1000, .25); render(); } }, 1000); }
          else render();
        };
      }
    }
    render();
  }

  // ── Progress ──
  function streak() {
    var days = {}; D.log.forEach(function (l) { days[l.d] = 1; });
    var n = 0, d = new Date(); if (!days[today()]) d.setDate(d.getDate() - 1);
    for (;;) { var k = d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); if (!days[k]) break; n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function vLog() {
    var box = $("fx-view"), w = D.weights, wk = new Date(Date.now() - 7 * 864e5), wkey = wk.toISOString().slice(0, 10);
    var thisWeek = D.log.filter(function (l) { return l.d > wkey; }), month = D.log.filter(function (l) { return l.d > new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10); });
    var chart = "";
    if (w.length > 1) {
      var xs = w.slice(-60), ks = xs.map(function (a) { return a.kg; }).concat(D.profile.target ? [+D.profile.target] : []), mn = Math.min.apply(null, ks) - 1, mx = Math.max.apply(null, ks) + 1;
      var pts = xs.map(function (a, i) { return [20 + i * (560 / Math.max(1, xs.length - 1)), 150 - (a.kg - mn) / (mx - mn) * 130]; });
      chart = '<svg viewBox="0 0 600 170" class="fx-chart"><polyline fill="none" stroke="#e3bb55" stroke-width="2.5" points="' + pts.map(function (p) { return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" ") + '"/>' +
        pts.map(function (p, i) { return '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="3.5" fill="#f2d98f"><title>' + xs[i].d + ": " + kgOut(xs[i].kg) + "</title></circle>"; }).join("") +
        '<text x="20" y="166" class="fx-ax">' + xs[0].d + '</text><text x="580" y="166" text-anchor="end" class="fx-ax">' + xs[xs.length - 1].d + "</text>" +
        (D.profile.target ? '<text x="584" y="' + (146 - (D.profile.target - mn) / (mx - mn) * 130).toFixed(1) + '" text-anchor="end" class="fx-ax" fill="#62d6ac">goal ' + kgOut(+D.profile.target) + '</text><line x1="20" x2="580" y1="' + (150 - (D.profile.target - mn) / (mx - mn) * 130).toFixed(1) + '" y2="' + (150 - (D.profile.target - mn) / (mx - mn) * 130).toFixed(1) + '" stroke="#62d6ac" stroke-dasharray="5 5"/>' : "") + "</svg>";
    }
    var imp = D.profile.units === "imperial";
    box.innerHTML = '<div class="fx-tiles"><div class="fx-tile"><small>Streak</small><b>' + streak() + '</b><span>days in a row</span></div><div class="fx-tile"><small>This week</small><b>' + thisWeek.length + "</b><span>of " + D.profile.days + ' planned</span></div><div class="fx-tile"><small>Last 30 days</small><b>' + month.reduce(function (t, l) { return t + l.min; }, 0) + '</b><span>minutes · ≈' + month.reduce(function (t, l) { return t + l.kcal; }, 0).toLocaleString() + ' kcal</span></div><div class="fx-tile"><small>Weight</small><b>' + (w.length ? kgOut(w[w.length - 1].kg) : "—") + "</b><span>" + (w.length > 1 ? ((w[w.length - 1].kg - w[0].kg) >= 0 ? "+" : "") + kgOut(w[w.length - 1].kg - w[0].kg) + " since " + w[0].d : "log your weight below") + "</span></div></div>" +
      '<div class="fx-card2"><h4>Weight</h4><div class="fx-wadd"><input type="number" step="0.1" inputmode="decimal" id="fl-w" placeholder="Today\'s weight (' + (imp ? "lb" : "kg") + ')"><button type="button" class="btn" id="fl-add">Log</button></div>' + (chart || '<p class="fx-sm">Log your weight a few times to see the chart.</p>') + "</div>" +
      '<div class="fx-card2"><h4>Workout history</h4>' + (D.log.length ? '<table class="nx-t fx-hist"><tr><th>Date</th><th>Workout</th><th>Sets</th><th>Time</th><th>kcal</th></tr>' + D.log.slice(-30).reverse().map(function (l) { return "<tr><td>" + l.d + "</td><td>" + esc(l.name) + "</td><td>" + l.sets + "</td><td>" + l.min + " min</td><td>" + l.kcal + "</td></tr>"; }).join("") + "</table>" : '<p class="fx-sm">Finish a workout from My plan and it shows here.</p>') + "</div>";
    $("fl-add").onclick = function () { var v = parseFloat($("fl-w").value); if (!(v > 20)) return; var kg = imp ? v / 2.20462 : v; kg = r1(kg); D.profile.weight = kg; logWeight(kg); save(); vLog(); };
  }
})();
