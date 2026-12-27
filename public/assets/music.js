/* Music player (header, top right).
   Three sources:
   - Built-in: 8 original songs made for this site (assets/music/).
   - Online: live internet radio from the public radio-browser.info directory, audio only, in the page's language.
   - My music: the visitor's OWN files, kept in this browser (IndexedDB), never uploaded or sent anywhere. */
(function () {
  var strip = document.querySelector(".mp-s");
  if (!strip) return;
  var K = "gsl-music", st = {};
  try { st = JSON.parse(sessionStorage.getItem(K) || "{}"); } catch (e) {}
  var BUILT = [
    { f: "01-gody-letyat.mp3", t: "Годы летят", a: "Russian" },
    { f: "02-minuit-a-paris.mp3", t: "Minuit à Paris", a: "French" },
    { f: "03-a-fathers-dream.mp3", t: "A Father's Dream", a: "English" },
    { f: "04-amar-bangladesh.mp3", t: "আমার বাংলাদেশ", a: "Bengali" },
    { f: "05-amar-bangladesh-vol-1-2.mp3", t: "আমার বাংলাদেশ vol 1.2", a: "Bengali" },
    { f: "06-toote-hue-khwaab.mp3", t: "टूटे हुए ख़्वाब", a: "Hindi" },
    { f: "07-leh-sebtni.mp3", t: "ليه سبتني؟", a: "Arabic" },
    { f: "08-brishtir-ronge-prithibi.mp3", t: "বৃষ্টির রঙে পৃথিবী", a: "Bengali" }
  ];
  /* the built-in list is refreshed from assets/music.json (changed from GSL NEXUS > Media); the list above is the fallback */
  fetch("/assets/music.json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
    if (!j || !j.items || !j.items.length) return;
    var cur = BUILT[S.bi] && BUILT[S.bi].f;
    BUILT.length = 0; j.items.forEach(function (x) { if (x && x.f) BUILT.push({ f: x.f, t: x.t || x.f, a: x.a || "" }); });
    var k = BUILT.map(function (x) { return x.f; }).indexOf(cur); S.bi = k < 0 ? 0 : k;
    try { paint(); } catch (e) {}
  }).catch(function () {});
  var S = { src: st.src || "b", tab: st.tab || st.src || "b", i: st.i || 0, bi: st.bi || 0, rep: st.rep == null ? 1 : st.rep, shuf: !!st.shuf,
    vol: st.vol == null ? 0.8 : st.vol, list: [], st: st.st || null, rl: [], ri: -1, lang: null, tag: st.tag || "" };
  var au = new Audio(); au.preload = "metadata"; au.volume = S.vol;
  /* radio: first tried with CORS so the real equalizer can read it (rc); stations that refuse fall back to a plain element (rp) that plays without analysis */
  var rc = new Audio(), rp = new Audio(), ra = rc, rcSrc;
  rc.crossOrigin = "anonymous"; [rc, rp].forEach(function (x) { x.preload = "none"; x.volume = S.vol; });
  var ctx, an, data, url;
  /* the visitor's own 1-5 star rating for every song, kept in this browser only */
  var RK = "gsl-music-stars", R = {};
  try { R = JSON.parse(localStorage.getItem(RK) || "{}"); } catch (e) {}
  function rkey(src, k) { return src === "b" ? "b:" + BUILT[k].f : src === "m" && S.list[k] ? "m:" + S.list[k].name : ""; }
  function stars(key) {
    if (!key) return "";
    var v = R[key] || 0, h = '<span class="mp-st" role="group" aria-label="Your rating">';
    for (var n = 1; n <= 5; n++) h += '<button type="button" class="' + (n <= v ? "on" : "") + '" data-star="' + n + '" data-k="' + esc(key) + '" aria-label="' + n + (n > 1 ? " stars" : " star") + '" aria-pressed="' + (n <= v) + '">★</button>';
    return h + "</span>";
  }
  function rate(key, n) { if (R[key] === n) delete R[key]; else R[key] = n; try { localStorage.setItem(RK, JSON.stringify(R)); } catch (e) {} paint(); }
  var I = {
    rep: '<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 013-3h15"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 01-3 3H3"/>',
    prev: '<path d="M6 5v14"/><path d="M19 5L9 12l10 7z" fill="currentColor"/>',
    next: '<path d="M18 5v14"/><path d="M5 5l10 7-10 7z" fill="currentColor"/>',
    play: '<path d="M7 4l13 8-13 8z" fill="currentColor" stroke="none"/>',
    pause: '<rect x="6" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none"/><rect x="14" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none"/>',
    shuf: '<path d="M16 3h5v5"/><path d="M4 20L21 3"/><path d="M21 16v5h-5"/><path d="M15 15l6 6"/><path d="M4 4l5 5"/>',
    vol: '<path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16 9a4 4 0 010 6"/><path d="M19 6a8 8 0 010 12"/>',
    mute: '<path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M17 9l5 6"/><path d="M22 9l-5 6"/>'
  };
  var sv = function (k, z) { z = z || 14; return '<svg viewBox="0 0 24 24" width="' + z + '" height="' + z + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + I[k] + "</svg>"; };
  var fmt = function (s) { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ":" + ("0" + s % 60).slice(-2); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };

  /* site language -> radio-browser language */
  var LANGS = [["english", "English"], ["french", "Français"], ["spanish", "Español"], ["arabic", "العربية"], ["portuguese", "Português"], ["bengali", "বাংলা"],
    ["tagalog", "Tagalog"], ["hindi", "हिन्दी"], ["urdu", "اردو"], ["indonesian", "Bahasa Indonesia"], ["turkish", "Türkçe"], ["russian", "Русский"], ["", "Any language"]];
  var CODE = { en: "english", fr: "french", es: "spanish", ar: "arabic", pt: "portuguese", bn: "bengali", tl: "tagalog", fil: "tagalog", hi: "hindi", ur: "urdu", id: "indonesian", tr: "turkish", ru: "russian" };
  if (S.lang == null) S.lang = CODE[(document.documentElement.lang || "en").toLowerCase().split("-")[0]] || "english";
  var TAGS = [["", "Top"], ["pop", "Pop"], ["dance", "Dance"], ["chillout", "Chill"], ["jazz", "Jazz"], ["rock", "Rock"], ["classical", "Classical"], ["news", "News"]];
  var API = ["https://fi1.api.radio-browser.info", "https://de2.api.radio-browser.info", "https://de1.api.radio-browser.info", "https://nl1.api.radio-browser.info", "https://at1.api.radio-browser.info"];

  /* manual sound tuner: 8 real filters on the music (built-in, your own songs, and radio that allows it) */
  var FQ = [60, 150, 400, 1000, 2400, 6000, 10000, 15000];
  var PRE = [["Flat", [0, 0, 0, 0, 0, 0, 0, 0]], ["Bass", [7, 5, 2, 0, 0, 0, 0, 0]], ["Vocal", [-2, -1, 1, 4, 4, 2, 0, -1]], ["Treble", [0, 0, 0, 0, 2, 4, 6, 6]], ["Club", [6, 4, 0, -1, 1, 3, 4, 3]], ["Soft", [2, 1, 0, -1, -2, -3, -3, -4]]];
  var EK = "gsl-music-eq", EQG = [0, 0, 0, 0, 0, 0, 0, 0], flt = [], MK = "gsl-music-eq-manual", MAN = null, VK = "gsl-music-look", VS = "smooth";
  var LOOKS = [["smooth", "Smooth"], ["led", "LED"], ["mirror", "Mirror"], ["wave", "Wave"], ["dots", "Dots"]];
  try { MAN = JSON.parse(localStorage.getItem(MK) || "null"); VS = localStorage.getItem(VK) || "smooth"; } catch (e) {}
  try { var eqs = JSON.parse(localStorage.getItem(EK) || "null"); if (eqs && eqs.length === 8) EQG = eqs.map(Number); } catch (e) {}
  strip.innerHTML = '<button type="button" class="mp-b" data-a="prev" aria-label="Previous">' + sv("prev") + '</button>' +
    '<button type="button" class="mp-b mp-play" data-a="play" aria-label="Play">' + sv("play") + '</button>' +
    '<button type="button" class="mp-b" data-a="next" aria-label="Next">' + sv("next") + '</button>' +
    '<button type="button" class="mp-info" data-a="menu" aria-label="Open music player" aria-expanded="false"><span class="mp-note">MP3</span>' +
    '<span class="mp-txt"><b class="mp-ti">Play music</b><i class="mp-bar"><b></b></i></span></button>';
  var box = document.createElement("div");
  box.className = "mp"; box.hidden = true; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "Music player");
  box.innerHTML =
    '<div class="mp-top"><span class="mp-brand">GSL Sound</span><span class="mp-sub">Studio player</span></div>' +
    '<div class="mp-hd"><canvas class="mp-orb" width="160" height="160" aria-hidden="true"></canvas><div class="mp-now"><b class="mp-ti2">Play music</b><span class="mp-ar">Built-in, online radio or your own</span><span class="mp-rate"></span></div></div>' +
    '<div class="mp-eqw"><canvas class="mp-cv" width="600" height="150" aria-hidden="true"></canvas><div class="mp-hz" aria-hidden="true"><span>60</span><span>250</span><span>1k</span><span>4k</span><span>14k Hz</span></div><button type="button" class="mp-tb" data-a="tune" aria-expanded="false">Tune</button></div>' +
    '<div class="mp-tune" hidden><div class="mp-vs"><span>Look</span>' + LOOKS.map(function (l) { return '<button type="button" data-vs="' + l[0] + '">' + l[1] + "</button>"; }).join("") + '</div>' +
    '<div class="mp-pre">' + PRE.map(function (p) { return '<button type="button" data-pre="' + p[0] + '">' + p[0] + "</button>"; }).join("") + '<button type="button" data-pre="Manual" title="Your own slider settings">Manual</button></div>' +
    '<div class="mp-eqs">' + FQ.map(function (f, k) { return '<label><output>0</output><input type="range" min="-12" max="12" step="1" value="0" data-eq="' + k + '" aria-label="' + (f < 1000 ? f : f / 1000 + "k") + ' Hz"><span>' + (f < 1000 ? f : f / 1000 + "k") + "</span></label>"; }).join("") + '</div>' +
    '<small class="mp-tn">Move any slider to make your own Manual setting. Saved on this device.</small></div>' +
    '<div class="mp-pr"><span class="mp-c">0:00</span><input class="mp-seek" type="range" min="0" max="1000" value="0" aria-label="Position"><span class="mp-d">0:00</span></div>' +
    '<div class="mp-live" hidden><i></i> LIVE radio</div>' +
    '<div class="mp-ctl"><button type="button" class="mp-b" data-a="prev" aria-label="Previous">' + sv("prev", 16) + '</button><button type="button" class="mp-b mp-play2" data-a="play" aria-label="Play">' + sv("play", 18) + '</button><button type="button" class="mp-b" data-a="next" aria-label="Next">' + sv("next", 16) + '</button></div>' +
    '<div class="mp-row"><button type="button" class="mp-b" data-a="rep" aria-label="Repeat">' + sv("rep", 15) + '<i class="mp-one">1</i></button><button type="button" class="mp-b" data-a="shuf" aria-label="Shuffle">' + sv("shuf", 15) + '</button>' +
    '<button type="button" class="mp-b" data-a="mute" aria-label="Mute">' + sv("vol", 15) + '</button><input class="mp-v" type="range" min="0" max="100" aria-label="Volume"></div>' +
    '<div class="mp-tabs" role="tablist"><button type="button" data-t="b" role="tab">Built-in</button><button type="button" data-t="r" role="tab">Online</button><button type="button" data-t="m" role="tab">My music</button></div>' +
    '<div class="mp-pn" data-p="b"><ol class="mp-list mp-bl"></ol><small class="mp-note">Original songs made for Gold Strategy Lab.</small></div>' +
    '<div class="mp-pn" data-p="r"><select class="mp-lang" aria-label="Radio language">' + LANGS.map(function (l) { return '<option value="' + l[0] + '">' + l[1] + "</option>"; }).join("") + '</select>' +
    '<div class="mp-tags">' + TAGS.map(function (g) { return '<button type="button" data-g="' + g[0] + '">' + g[1] + "</button>"; }).join("") + '</div>' +
    '<ol class="mp-list mp-rl"></ol><small class="mp-note">Live public radio stations, sound only (directory: radio-browser.info).</small></div>' +
    '<div class="mp-pn" data-p="m"><div class="mp-foot"><label class="mp-add"><input type="file" accept="audio/*,video/mp4,.mp3,.mp4,.m4a,.aac,.ogg,.wav,.flac" multiple hidden>+ Add music</label>' +
    '<button type="button" class="mp-clr" data-a="clear">Remove all</button></div><ol class="mp-list mp-ml"></ol>' +
    '<small class="mp-note">MP3 or MP4 (sound only). Your music stays on this device. Nothing is uploaded.</small></div>';
  document.body.appendChild(box);
  /* phones: the header row has no free room, so the strip moves to the top of the MENU list (nothing gets bigger) */
  var home = strip.parentNode, mlist = document.querySelector(".mnav-list"), mq = window.matchMedia("(max-width:700px)");
  function place() { if (mq.matches && mlist) { if (strip.parentNode !== mlist) mlist.insertBefore(strip, mlist.firstChild); } else if (strip.parentNode !== home) home.insertBefore(strip, home.firstChild); }
  place(); if (mq.addEventListener) mq.addEventListener("change", place); else if (mq.addListener) mq.addListener(place);
  var Q = function (s) { return box.querySelector(s); };
  var orb = Q(".mp-orb"), og = orb.getContext("2d"), logo = new Image(); logo.src = "/assets/brand-mark.png";
  var cv = Q(".mp-cv"), g = cv.getContext("2d"), seek = Q(".mp-seek"), vol = Q(".mp-v"), lang = Q(".mp-lang");
  vol.value = Math.round(S.vol * 100); lang.value = S.lang;

  /* ---------- storage (own files) ---------- */
  function db(cb) {
    if (!window.indexedDB) return cb(null);
    var r = indexedDB.open(K, 1);
    r.onupgradeneeded = function () { r.result.createObjectStore("t", { keyPath: "id" }); };
    r.onsuccess = function () { cb(r.result); };
    r.onerror = function () { cb(null); };
  }
  function tx(mode, fn, done) { db(function (d) { if (!d) return done && done(); var t = d.transaction("t", mode); fn(t.objectStore("t")); t.oncomplete = function () { d.close(); if (done) done(); }; t.onerror = t.oncomplete; }); }
  function playing() { return S.src === "r" ? !ra.paused : !au.paused; }
  function save() {
    try { sessionStorage.setItem(K, JSON.stringify({ src: S.src, tab: S.tab, i: S.i, bi: S.bi, t: au.currentTime || 0, playing: playing(), rep: S.rep, shuf: S.shuf, vol: S.vol, st: S.st, tag: S.tag })); } catch (e) {}
  }
  function load(cb) {
    db(function (d) {
      if (!d) return cb();
      var r = d.transaction("t").objectStore("t").getAll();
      r.onsuccess = function () { S.list = (r.result || []).sort(function (a, b) { return a.id - b.id; }); d.close(); cb(); };
      r.onerror = function () { d.close(); cb(); };
    });
  }

  /* ---------- tracks ---------- */
  function meta(n) {
    var b = n.replace(/\.[a-z0-9]{2,4}$/i, "").replace(/_/g, " ").trim(), p = b.split(/\s+-\s+/);
    return p.length > 1 ? { t: p.slice(1).join(" - "), a: p[0] } : { t: b, a: "Your music" };
  }
  function len() { return S.src === "b" ? BUILT.length : S.src === "m" ? S.list.length : S.rl.length; }
  function idx() { return S.src === "b" ? S.bi : S.i; }
  function load_src(i, t, go) {
    if (S.src === "b") {
      S.bi = (i + BUILT.length) % BUILT.length; au.src = "/assets/music/" + BUILT[S.bi].f;
    } else {
      if (!S.list.length) { au.removeAttribute("src"); paint(); return; }
      S.i = (i + S.list.length) % S.list.length;
      if (url) URL.revokeObjectURL(url);
      url = URL.createObjectURL(S.list[S.i].blob); au.src = url;
    }
    if (t) au.addEventListener("loadedmetadata", function f() { au.removeEventListener("loadedmetadata", f); try { au.currentTime = t; } catch (e) {} });
    if (go) play();
    paint(); save();
  }
  function setTrack(src, i, t, go) { rc.pause(); rp.pause(); S.src = src; load_src(i, t, go); }
  function analyser() {
    if (!ctx && !gest()) return;
    try {
      if (!ctx && (window.AudioContext || window.webkitAudioContext)) {
        ctx = new (window.AudioContext || window.webkitAudioContext)(); an = ctx.createAnalyser(); an.fftSize = 2048; an.smoothingTimeConstant = 0.72; an.minDecibels = -95; an.maxDecibels = -22;
        flt = FQ.map(function (f, k) { var b = ctx.createBiquadFilter(); b.type = k === 0 ? "lowshelf" : k === FQ.length - 1 ? "highshelf" : "peaking"; b.frequency.value = f; b.Q.value = 1.1; b.gain.value = EQG[k]; return b; });
        for (var fk = 0; fk < flt.length - 1; fk++) flt[fk].connect(flt[fk + 1]);
        flt[flt.length - 1].connect(an); an.connect(ctx.destination); data = new Uint8Array(an.frequencyBinCount);
        ctx.createMediaElementSource(au).connect(flt[0]);
        rcSrc = ctx.createMediaElementSource(rc); rcSrc.connect(flt[0]);
      }
      if (ctx && ctx.state === "suspended") ctx.resume();
    } catch (e) {}
  }
  var gest = function () { var u = navigator.userActivation; return !u || u.isActive; };
  /* the browser keeps the sound engine asleep until the visitor taps; never start (or resume after a page change) into a sleeping engine, or the song would play silently */
  ["pointerdown", "keydown", "touchend"].forEach(function (k) { document.addEventListener(k, function () { if (ctx && ctx.state === "suspended") ctx.resume(); else if (!ctx && !au.paused) analyser(); }, { capture: true, passive: true }); });
  function play() {
    if (ctx && ctx.state !== "running" && !gest()) { paint(); return; }
    if (S.src === "r") { if (S.st) radio(S.st); else { S.tab = "r"; open(true); paint(); } return; }
    if (S.src === "m" && !S.list.length) S.src = "b";
    if (!au.getAttribute("src")) load_src(idx());
    rc.pause(); rp.pause(); analyser();
    var p = au.play(); if (p && p.catch) p.catch(function () { paint(); });
  }
  function pause() { au.pause(); rc.pause(); rp.pause(); conn = false; clearTimeout(wd); paint(); }
  function nextIdx(d) {
    var n = len();
    if (S.src !== "r" && S.shuf && n > 1) { var j; do { j = Math.floor(Math.random() * n); } while (j === idx()); return j; }
    return (S.src === "r" ? S.ri : idx()) + d;
  }
  function step(d) {
    if (S.src === "r") { if (S.rl.length) { S.ri = (nextIdx(d) + S.rl.length) % S.rl.length; radio(S.rl[S.ri]); } return; }
    if (d < 0 && au.currentTime > 3) { au.currentTime = 0; return; }
    load_src(nextIdx(d), 0, true);
  }
  function add(files) {
    var base = Date.now(), n = 0, list = [].filter.call(files, function (f) { return /^audio\//.test(f.type) || f.type === "video/mp4" || /\.(mp3|mp4|m4a|aac|ogg|wav|flac)$/i.test(f.name); });
    if (!list.length) return;
    var first = S.list.length;
    list.forEach(function (f) { S.list.push({ id: base + n++, name: f.name, blob: f }); });
    tx("readwrite", function (o) { S.list.slice(first).forEach(function (x) { o.put(x); }); });
    setTrack("m", first, 0, true);
  }
  function remove(k) {
    var x = S.list[k]; if (!x) return;
    S.list.splice(k, 1); tx("readwrite", function (o) { o.delete(x.id); });
    if (S.src === "m" && k === S.i) { au.pause(); if (S.list.length) load_src(Math.min(k, S.list.length - 1)); else { S.src = "b"; load_src(S.bi); } }
    else { if (k < S.i) S.i--; paint(); save(); }
  }

  /* ---------- online radio ---------- */
  var rq = 0, conn = false;
  function fetchStations() {
    var my = ++rq, ol = Q(".mp-rl");
    ol.innerHTML = '<li class="mp-msg">Loading stations…</li>';
    var qs = function (lng) { return "/json/stations/search?hidebroken=true&is_https=true&order=clickcount&reverse=true&limit=60" + (lng ? "&language=" + encodeURIComponent(lng) : "") + (S.tag ? "&tag=" + encodeURIComponent(S.tag) : ""); };
    function get(path, k, cb) {
      if (k >= API.length) return cb(null);
      var c = window.AbortController ? new AbortController() : null, to = setTimeout(function () { if (c) c.abort(); }, 6000);
      fetch(API[k] + path, c ? { signal: c.signal } : {}).then(function (r) { clearTimeout(to); if (!r.ok) throw 0; return r.json(); })
        .then(function (j) { cb(j); }, function () { clearTimeout(to); get(path, k + 1, cb); });
    }
    function ok(j) {
      var seen = {};
      return (j || []).filter(function (s) {
        var u = s.url_resolved || "", key = (s.name || "").trim().toLowerCase();
        if (!/^https:/.test(u) || s.ssl_error || s.hls === 1 || /\.m3u8|\.pls|\.m3u(\?|$)/i.test(u) || !key || seen[key]) return false;
        if (s.codec && !/mp3|aac|ogg|opus/i.test(s.codec)) return false;
        seen[key] = 1; return true;
      }).slice(0, 40).map(function (s) { return { n: s.name.trim().slice(0, 60), u: s.url_resolved, c: s.countrycode || "", b: s.bitrate || 0 }; });
    }
    get(qs(S.lang), 0, function (j) {
      if (my !== rq) return;
      var l = ok(j), wide = false;
      var done = function (failed) {
        if (my !== rq) return;
        S.rl = l; S.ri = S.st ? l.map(function (x) { return x.u; }).indexOf(S.st.u) : -1;
        if (failed && !l.length) { ol.innerHTML = '<li class="mp-msg">The radio directory is not answering right now. Please try again in a moment.</li>'; return; }
        ol.innerHTML = (wide && l.length ? '<li class="mp-msg">No stations for this choice in this language, showing worldwide.</li>' : "") +
          (l.length ? l.map(function (s, k) {
            return '<li class="' + (S.st && S.st.u === s.u ? "on" : "") + '"><button type="button" data-s="' + k + '">' + esc(s.n) + " <small>" + esc(s.c) + (s.b ? " · " + s.b + " kbps" : "") + "</small></button></li>";
          }).join("") : '<li class="mp-msg">No stations found.</li>');
      };
      if (!l.length && S.lang && j) { wide = true; get(qs(""), 0, function (j2) { l = ok(j2); done(!j2); }); } else done(!j);
    });
  }
  var rTry = 0, wd;
  function radio(s, auto, plain) {
    S.st = s; S.src = "r"; au.pause();
    if (!auto) rTry = 0;
    analyser();
    var nx = plain || !rcSrc ? rp : rc;
    if (nx !== ra) ra.pause();
    (nx === rc ? rp : rc).pause();
    ra = nx;
    if (ra.getAttribute("src") !== s.u) ra.src = s.u;
    conn = true;
    clearTimeout(wd); wd = setTimeout(function () { if (conn && S.src === "r" && S.st === s) fail(); }, 8000); // dead stream: move on
    var p = ra.play(); if (p && p.catch) p.catch(function (e) { if (e && e.name === "NotAllowedError") { conn = false; paint(); } });
    paint(); save();
  }
  function fail() {
    if (S.src !== "r" || !S.st) return;
    clearTimeout(wd); conn = false; ra.pause();
    if (S.rl.length > 1 && rTry++ < 5) {
      paint(); Q(".mp-ar").textContent = "Station off air, trying the next one…";
      setTimeout(function () { S.ri = (S.ri + 1 + S.rl.length) % S.rl.length; radio(S.rl[S.ri], true); }, 700);
    } else { paint(); Q(".mp-ar").textContent = "This station is off air. Pick another one."; }
  }
  rc.addEventListener("error", function () { if (ra === rc && S.src === "r" && S.st) radio(S.st, true, true); }); // no CORS: play it without the equalizer
  rp.addEventListener("error", function () { if (ra === rp) fail(); });
  [rc, rp].forEach(function (x) { x.addEventListener("playing", function () { if (x === ra) { clearTimeout(wd); rTry = 0; conn = false; paint(); } }); });

  /* ---------- drawing ---------- */
  function cur() {
    if (S.src === "r") return S.st ? { t: S.st.n, a: (conn ? "Connecting…" : "Live radio") + (S.st.c ? " · " + S.st.c : "") } : null;
    if (S.src === "b") { var b = BUILT[S.bi]; return { t: b.t, a: b.a + " · Built-in" }; }
    var x = S.list[S.i]; return x ? meta(x.name) : null;
  }
  function paint() {
    var m = cur(), on = playing(), live = S.src === "r";
    strip.querySelector(".mp-ti").textContent = m ? m.t : "Play music";
    Q(".mp-ti2").textContent = m ? m.t : "Play music";
    Q(".mp-ar").textContent = m ? m.a : "Built-in, online radio or your own";
    Q(".mp-rate").innerHTML = live ? "" : stars(rkey(S.src, idx()));
    [strip.querySelector(".mp-play"), Q(".mp-play2")].forEach(function (b, k) { b.innerHTML = sv(on ? "pause" : "play", k ? 18 : 14); b.setAttribute("aria-label", on ? "Pause" : "Play"); });
    strip.classList.toggle("mini", !on); strip.classList.toggle("on", on); box.classList.toggle("on", on);
    Q(".mp-pr").hidden = live; Q(".mp-live").hidden = !live;
    Q('[data-a="rep"]').classList.toggle("on", !!S.rep); Q(".mp-one").hidden = S.rep !== 2;
    Q('[data-a="shuf"]').classList.toggle("on", S.shuf);
    Q('[data-a="rep"]').disabled = Q('[data-a="shuf"]').disabled = live;
    Q('[data-a="mute"]').innerHTML = sv(au.muted || !S.vol ? "mute" : "vol", 15);
    Q(".mp-bl").innerHTML = BUILT.map(function (t, k) {
      return '<li class="' + (S.src === "b" && k === S.bi ? "on" : "") + '"><button type="button" data-b="' + k + '"><bdi>' + esc(t.t) + "</bdi> <small>" + esc(t.a) + "</small></button>" + stars(rkey("b", k)) + "</li>";
    }).join("");
    Q(".mp-ml").innerHTML = S.list.length ? S.list.map(function (t, k) {
      var mm = meta(t.name);
      return '<li class="' + (S.src === "m" && k === S.i ? "on" : "") + '"><button type="button" data-p="' + k + '">' + esc(mm.t) + " <small>" + esc(mm.a) + '</small></button>' + stars(rkey("m", k)) + '<button type="button" class="mp-rm" data-r="' + k + '" aria-label="Remove">×</button></li>';
    }).join("") : '<li class="mp-msg">No songs yet. Add MP3 or MP4 files from your phone or computer.</li>';
    Q(".mp-clr").hidden = !S.list.length;
    [].forEach.call(box.querySelectorAll(".mp-rl [data-s]"), function (b) { var s = S.rl[+b.getAttribute("data-s")]; b.parentNode.classList.toggle("on", live && !!s && !!S.st && s.u === S.st.u); });
    [].forEach.call(box.querySelectorAll(".mp-tabs [data-t]"), function (b) { var o = b.getAttribute("data-t") === S.tab; b.classList.toggle("on", o); b.setAttribute("aria-selected", o); });
    [].forEach.call(box.querySelectorAll(".mp-pn"), function (p) { p.hidden = p.getAttribute("data-p") !== S.tab; });
    [].forEach.call(box.querySelectorAll(".mp-tags [data-g]"), function (b) { b.classList.toggle("on", b.getAttribute("data-g") === S.tag); });
    time();
  }
  function time() {
    var d = au.duration || 0, live = S.src === "r";
    Q(".mp-c").textContent = fmt(au.currentTime); Q(".mp-d").textContent = fmt(d);
    if (!seek.matches(":active")) seek.value = d ? Math.round(au.currentTime / d * 1000) : 0;
    strip.querySelector(".mp-bar b").style.width = live ? (playing() ? "100%" : "0") : (d ? au.currentTime / d * 100 : 0) + "%";
    seek.style.setProperty("--p", (seek.value / 10) + "%");
    vol.style.setProperty("--p", vol.value + "%");
  }
  var tick = 0, sm = [], pk = [], ob = [], bands = null, sbars = document.querySelectorAll(".mp-eq i");
  /* 32 log-spaced bands from 40 Hz to 14 kHz, so every bar follows its own part of the music (bass left, treble right) */
  function level(n) {
    if (!bands) { bands = []; var ny = ctx.sampleRate / 2, N = data.length; for (var k = 0; k <= n; k++) bands.push(Math.max(1, Math.round(40 * Math.pow(14000 / 40, k / n) / ny * N))); }
    an.getByteFrequencyData(data);
    var out = [];
    for (var k = 0; k < n; k++) {
      var a = bands[k], b = Math.max(a + 1, bands[k + 1]), m = 0;
      for (var j = a; j < b && j < data.length; j++) m = Math.max(m, data[j]);
      out.push(Math.min(1, Math.pow(m / 255, 1.5) * (1 + 1.1 * k / n)));
    }
    return out;
  }
  function draw() {
    requestAnimationFrame(draw);
    var real = an && data && (S.src !== "r" ? !au.paused : ra === rc && !rc.paused), rest = S.src === "r" && !ra.paused && !real, lv = real ? level(32) : null;
    /* header bars: driven by the same sound (4 groups: bass, low-mid, high-mid, treble) */
    if (!real && strip.classList.contains("live")) for (var q0 = 0; q0 < sbars.length; q0++) sbars[q0].style.height = "";
    strip.classList.toggle("live", !!real);
    if (real) for (var q = 0; q < sbars.length; q++) {
      var z = 0; for (var u = q * 8; u < q * 8 + 8; u++) z = Math.max(z, lv[u]);
      sbars[q].style.height = Math.round(3 + 12 * z) + "px";
    }
    if (box.hidden) return;
    /* sound emblem: the GSL mark inside a gold ring of 64 rays that pulse with the music (bass at the top, mirrored) */
    var OW = orb.width, oc = OW / 2, r0 = OW * 0.33;
    og.clearRect(0, 0, OW, OW);
    var glow = og.createRadialGradient(oc, oc, r0 * 0.5, oc, oc, oc);
    var avg = 0; if (real) { for (var a1 = 0; a1 < 8; a1++) avg += lv[a1]; avg /= 8; }
    glow.addColorStop(0, "rgba(255,215,106," + (0.10 + 0.25 * avg) + ")"); glow.addColorStop(1, "rgba(255,215,106,0)");
    og.fillStyle = glow; og.beginPath(); og.arc(oc, oc, oc, 0, 6.2832); og.fill();
    og.lineCap = "round"; og.lineWidth = OW / 70;
    for (var a2 = 0; a2 < 64; a2++) {
      var bi2 = a2 < 32 ? a2 : 63 - a2, vv = real ? lv[bi2] : 0.10 + 0.06 * Math.sin(tick * 1.5 + a2 * 0.4);
      ob[a2] = ob[a2] == null ? vv : ob[a2] + (vv - ob[a2]) * (vv > ob[a2] ? 0.6 : 0.2); vv = ob[a2];
      var an2 = a2 / 64 * 6.2832 - 1.5708, len2 = OW * (0.03 + 0.14 * vv);
      og.strokeStyle = "rgba(255," + Math.round(200 + 40 * vv) + "," + Math.round(90 + 80 * vv) + "," + (0.45 + 0.55 * vv) + ")";
      og.beginPath(); og.moveTo(oc + Math.cos(an2) * r0, oc + Math.sin(an2) * r0); og.lineTo(oc + Math.cos(an2) * (r0 + len2), oc + Math.sin(an2) * (r0 + len2)); og.stroke();
    }
    og.lineWidth = OW / 90; og.strokeStyle = "rgba(255,215,106,.75)"; og.beginPath(); og.arc(oc, oc, r0 - OW * 0.03, 0, 6.2832); og.stroke();
    if (logo.complete && logo.naturalWidth) { var lw = r0 * 1.32, lh = lw * logo.naturalHeight / logo.naturalWidth, sc = 1 + 0.06 * avg; og.save(); og.translate(oc, oc); og.scale(sc, sc); og.drawImage(logo, -lw / 2, -lh / 2, lw, lh); og.restore(); }
    /* the visitor picks the look (Tune > Look): smooth bars, LED blocks, mirror bars, a sound wave or dot lights; all green with red peaks */
    var W = cv.width, H = cv.height, n = 32, bw = W / n, vals = [];
    g.clearRect(0, 0, W, H);
    tick += 0.04;
    for (var k = 0; k < n; k++) {
      var v = real ? lv[k] : rest ? 0.05 : 0.05 + 0.04 * Math.max(0, Math.sin(tick - k * 0.35));
      sm[k] = sm[k] == null ? v : sm[k] + (v - sm[k]) * (v > sm[k] ? 0.6 : 0.2); vals.push(sm[k]);
    }
    var gr = g.createLinearGradient(0, 0, 0, H * 0.8); gr.addColorStop(0, "#ff7a7a"); gr.addColorStop(0.22, "#ef4444"); gr.addColorStop(0.42, "#34d399"); gr.addColorStop(1, "#067a55");
    if (VS === "led") {
      var SEG = 14, gap = 4, sh = (H - gap * (SEG - 1)) / SEG;
      for (var k = 0; k < n; k++) {
        var lit = Math.round(vals[k] * SEG); pk[k] = Math.max(lit, (pk[k] || 0) - 0.12); var tp = Math.min(SEG - 1, Math.round(pk[k]));
        for (var q2 = 0; q2 < SEG; q2++) { var f = q2 / (SEG - 1); g.fillStyle = q2 < lit ? (f < 0.4 ? "#0f9f6e" : f < 0.68 ? "#34d399" : f < 0.84 ? "#ef4444" : "#ff6b6b") : real && q2 === tp && tp > 0 ? "#ffd1d1" : "rgba(52,211,153,.07)"; g.fillRect(k * bw + 3, H - (q2 + 1) * sh - q2 * gap, bw - 6, sh); }
      }
    } else if (VS === "mirror") {
      var mid = H / 2, mg = g.createLinearGradient(0, 0, 0, H); mg.addColorStop(0, "#ef4444"); mg.addColorStop(0.3, "#34d399"); mg.addColorStop(0.5, "#10b981"); mg.addColorStop(0.7, "#34d399"); mg.addColorStop(1, "#ef4444");
      g.fillStyle = mg;
      for (var k = 0; k < n; k++) { var w = bw * 0.6, x = k * bw + (bw - w) / 2, h = Math.max(w / 2, vals[k] * mid * 0.94); g.beginPath(); if (g.roundRect) g.roundRect(x, mid - h, w, h * 2, w / 2); else g.rect(x, mid - h, w, h * 2); g.fill(); }
    } else if (VS === "wave") {
      var wg = g.createLinearGradient(0, 0, 0, H); wg.addColorStop(0, "#ef4444"); wg.addColorStop(0.35, "#34d399"); wg.addColorStop(0.65, "#34d399"); wg.addColorStop(1, "#ef4444");
      g.lineWidth = 5; g.lineJoin = "round"; g.strokeStyle = wg; g.shadowColor = "#34d399"; g.shadowBlur = 12;
      for (var ln = 0; ln < 2; ln++) {
        g.globalAlpha = ln ? 0.35 : 1; g.beginPath();
        for (var x = 0; x <= W; x += 4) { var kk = x / W * (n - 1), a0 = Math.floor(kk), fr = kk - a0, vv = vals[a0] * (1 - fr) + (vals[Math.min(n - 1, a0 + 1)] || 0) * fr, y = H / 2 + Math.sin(x / 9 + tick * (ln ? -3 : 4)) * vv * H * 0.44; if (x) g.lineTo(x, y); else g.moveTo(x, y); }
        g.stroke();
      }
      g.shadowBlur = 0;
    } else if (VS === "dots") {
      var ROWS = 8, rr = Math.min(bw, H / ROWS) / 2 - 1.5;
      for (var k = 0; k < n; k++) { var lit2 = Math.round(vals[k] * ROWS); for (var q3 = 0; q3 < ROWS; q3++) { var on2 = q3 < lit2; g.fillStyle = on2 ? (q3 / (ROWS - 1) < 0.62 ? "#34d399" : "#ef4444") : "rgba(52,211,153,.08)"; g.shadowColor = g.fillStyle; g.shadowBlur = on2 ? 6 : 0; g.beginPath(); g.arc(k * bw + bw / 2, H - (q3 + 0.5) * H / ROWS, rr, 0, 6.2832); g.fill(); } }
      g.shadowBlur = 0;
    } else {
      var base = H * 0.8;
      for (var k = 0; k < n; k++) {
        var w = bw * 0.62, x = k * bw + (bw - w) / 2, h = Math.max(w, vals[k] * base * 0.97), top = base - h;
        g.fillStyle = gr; g.beginPath(); if (g.roundRect) g.roundRect(x, top, w, h, [w / 2, w / 2, 2, 2]); else g.rect(x, top, w, h); g.fill();
        g.globalAlpha = 0.16; g.fillRect(x, base + 4, w, Math.min(H - base - 4, h * 0.28)); g.globalAlpha = 1;
      }
    }
    g.globalAlpha = 1;
  }

  /* ---------- events ---------- */
  var mb = strip.querySelector(".mp-info"), idle;
  function arm() { clearTimeout(idle); if (!box.hidden) idle = setTimeout(function () { if (box.matches(":hover") || document.activeElement === lang) arm(); else open(false); }, 5000); }
  ["pointerdown", "pointermove", "input", "keydown", "wheel", "scroll", "change"].forEach(function (k) { box.addEventListener(k, arm, { passive: true, capture: true }); });
  function open(on) {
    box.hidden = !on; if (on) arm(); else clearTimeout(idle); mb.setAttribute("aria-expanded", on ? "true" : "false");
    if (on) {
      var r = strip.getBoundingClientRect(); box.style.top = Math.round(r.bottom + 8) + "px"; var rt = Math.max(8, Math.round(innerWidth - r.right)), tc = document.querySelector("aside.tc"), cr = tc && tc.offsetParent ? tc.getBoundingClientRect() : null;
      // keep the Trader tools card clear: open just to its left when it is beside the header and there is room
      if (cr && cr.width && cr.top < innerHeight && cr.left - 12 - box.offsetWidth >= 8 && innerWidth - rt > cr.left) rt = Math.round(innerWidth - cr.left + 12);
      var top = Math.round(r.bottom + 8), wr = 0, rb = document.querySelector(".ribbon");
      // best spot: the empty space right of the page content, below the price ribbon, so no card is covered
      [].forEach.call(document.querySelectorAll("body > section .wrap, body > div .wrap"), function (w) { var b = w.getBoundingClientRect(); if (b.width > 300 && b.bottom > 0 && b.top < innerHeight) wr = Math.max(wr, b.right); });
      var side = 64; // keep clear of the side tabs on the screen edge
      if (wr && innerWidth - side - wr >= box.offsetWidth + 24) {
        rt = Math.round(side + (innerWidth - side - wr - box.offsetWidth) / 2);
      }
      /* user's ask (24 Dec): always open just below the header and price ribbon, never over them */
      [].forEach.call(document.querySelectorAll("header.site, .ribbon"), function (el) { var b = el.getBoundingClientRect(); if (b.height) top = Math.round(Math.max(top, b.bottom + 12)); });
      box.style.maxHeight = "calc(100vh - " + (top + 12) + "px)";
      box.style.top = top + "px";
      box.style.right = rt + "px";
      if (S.tab === "r" && !S.rl.length) fetchStations();
    }
  }
  document.addEventListener("click", function (e) { if (!box.hidden && !box.contains(e.target) && !strip.contains(e.target)) open(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !box.hidden) open(false); });
  window.addEventListener("resize", function () { if (!box.hidden) open(true); });
  function eqSet(k, v, quiet) {
    EQG[k] = v; if (flt[k]) flt[k].gain.setTargetAtTime(v, ctx.currentTime, 0.03);
    var inp = box.querySelector('[data-eq="' + k + '"]'); if (inp) { inp.value = v; inp.previousSibling.textContent = (v > 0 ? "+" : "") + v; inp.style.setProperty("--p", ((v + 12) / 24 * 100) + "%"); }
    if (!quiet) { try { localStorage.setItem(EK, JSON.stringify(EQG)); } catch (e) {} }
    var name = ""; PRE.forEach(function (p) { if (p[1].join() === EQG.join()) name = p[0]; }); if (!name && MAN && MAN.join() === EQG.join()) name = "Manual";
    [].forEach.call(box.querySelectorAll("[data-pre]"), function (b) { b.classList.toggle("on", b.getAttribute("data-pre") === name); });
  }
  function act(e) {
    var t = e.target.closest("button"); if (!t) return;
    var a = t.getAttribute("data-a");
    if (t.hasAttribute("data-pre")) { var pn = t.getAttribute("data-pre"), pz = pn === "Manual" ? MAN || EQG.slice() : PRE.filter(function (p) { return p[0] === pn; })[0][1]; if (pn === "Manual" && !MAN) { MAN = pz; try { localStorage.setItem(MK, JSON.stringify(MAN)); } catch (e) {} } pz.forEach(function (v, k) { eqSet(k, v, k < 7); }); return; }
    if (t.hasAttribute("data-vs")) { VS = t.getAttribute("data-vs"); try { localStorage.setItem(VK, VS); } catch (e) {} looks(); return; }
    if (a === "tune") { var tp = Q(".mp-tune"); tp.hidden = !tp.hidden; t.setAttribute("aria-expanded", !tp.hidden); t.classList.toggle("on", !tp.hidden); return; }
    if (t.hasAttribute("data-star")) { e.stopPropagation(); rate(t.getAttribute("data-k"), +t.getAttribute("data-star")); return; }
    if (t.hasAttribute("data-t")) { S.tab = t.getAttribute("data-t"); paint(); save(); if (S.tab === "r" && !S.rl.length) fetchStations(); return; }
    if (t.hasAttribute("data-g")) { S.tag = t.getAttribute("data-g"); paint(); save(); fetchStations(); return; }
    if (t.hasAttribute("data-b")) { setTrack("b", +t.getAttribute("data-b"), 0, true); return; }
    if (t.hasAttribute("data-p")) { setTrack("m", +t.getAttribute("data-p"), 0, true); return; }
    if (t.hasAttribute("data-r")) { remove(+t.getAttribute("data-r")); return; }
    if (t.hasAttribute("data-s")) { S.ri = +t.getAttribute("data-s"); radio(S.rl[S.ri]); return; }
    if (a === "menu") { e.stopPropagation(); open(box.hidden); }
    else if (a === "play") { if (playing()) pause(); else play(); }
    else if (a === "next") step(1);
    else if (a === "prev") step(-1);
    else if (a === "rep") { S.rep = (S.rep + 1) % 3; paint(); save(); }
    else if (a === "shuf") { S.shuf = !S.shuf; paint(); save(); }
    else if (a === "mute") { au.muted = rc.muted = rp.muted = !au.muted; paint(); }
    else if (a === "clear") { if (confirm("Remove all your songs from this player? (Your own files are not touched.)")) { S.list = []; tx("readwrite", function (o) { o.clear(); }); if (S.src === "m") { au.pause(); S.src = "b"; load_src(S.bi); } paint(); save(); } }
  }
  box.addEventListener("click", act); strip.addEventListener("click", act);
  Q(".mp-add input").addEventListener("change", function () { add(this.files); this.value = ""; });
  box.addEventListener("input", function (e) { var k = e.target.getAttribute && e.target.getAttribute("data-eq"); if (k != null) { EQG[+k] = +e.target.value; MAN = EQG.slice(); try { localStorage.setItem(MK, JSON.stringify(MAN)); } catch (x) {} eqSet(+k, +e.target.value); } });
  function looks() { [].forEach.call(box.querySelectorAll("[data-vs]"), function (b) { b.classList.toggle("on", b.getAttribute("data-vs") === VS); }); sm = []; pk = []; }
  looks();
  EQG.forEach(function (v, k) { eqSet(k, v, true); });
  lang.addEventListener("change", function () { S.lang = lang.value; save(); fetchStations(); });
  seek.addEventListener("input", function () { if (au.duration) au.currentTime = seek.value / 1000 * au.duration; time(); });
  vol.addEventListener("input", function () { S.vol = vol.value / 100; au.volume = rc.volume = rp.volume = S.vol; au.muted = rc.muted = rp.muted = false; paint(); save(); });
  au.addEventListener("timeupdate", time);
  [au, rc, rp].forEach(function (x) { x.addEventListener("play", paint); x.addEventListener("pause", function () { paint(); save(); }); });
  au.addEventListener("ended", function () {
    if (S.rep === 2) { au.currentTime = 0; play(); return; }
    if (!S.shuf && idx() === len() - 1 && !S.rep) { paint(); return; }
    load_src(nextIdx(1), 0, true);
  });
  window.addEventListener("pagehide", save);
  setInterval(function () { if (playing()) save(); }, 2000);

  load(function () {
    if (S.src === "m" && !S.list.length) S.src = "b";
    if (S.src === "r") { if (S.st && st.playing) radio(S.st); }
    else { load_src(idx(), st.t || 0, false); if (st.playing) play(); } // browsers may block auto-resume until a click; the play button then works as normal
    paint(); draw();
  });
})();
