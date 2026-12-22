/* Music player (header, top right). Visitors play their OWN audio files: the files are kept in this browser
   (IndexedDB) so the playlist survives page changes, and are never uploaded or sent anywhere. */
(function () {
  var strip = document.querySelector(".mp-s");
  if (!strip || !window.indexedDB) { if (strip) strip.hidden = true; return; }
  var K = "gsl-music", st = {};
  try { st = JSON.parse(sessionStorage.getItem(K) || "{}"); } catch (e) {}
  var S = { list: [], i: st.i || 0, rep: st.rep || 0, shuf: !!st.shuf, vol: st.vol == null ? 0.8 : st.vol, mute: false };
  var au = new Audio(); au.preload = "metadata"; au.volume = S.vol;
  var ctx, an, data, url;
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
  var svg = function (k) { return '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + I[k] + "</svg>"; };
  var fmt = function (s) { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ":" + ("0" + s % 60).slice(-2); };

  I.menu = '<path d="M4 7h16"/><path d="M4 12h10"/><path d="M4 17h7"/><circle cx="18" cy="16" r="2.5" fill="currentColor"/><path d="M20.5 16V8"/>';
  var sv = function (k, z) { return svg(k).replace('width="18" height="18"', 'width="' + (z || 14) + '" height="' + (z || 14) + '"'); };
  strip.innerHTML = '<button type="button" class="mp-b" data-a="prev" aria-label="Previous">' + sv("prev") + '</button>' +
    '<button type="button" class="mp-b mp-play" data-a="play" aria-label="Play">' + sv("play") + '</button>' +
    '<button type="button" class="mp-b" data-a="next" aria-label="Next">' + sv("next") + '</button>' +
    '<button type="button" class="mp-info" data-a="menu" aria-label="Open playlist and volume" aria-expanded="false"><span class="mp-eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span>' +
    '<span class="mp-txt"><b class="mp-ti">Play your music</b><i class="mp-bar"><b></b></i></span></button>';
  var box = document.createElement("div");
  box.className = "mp"; box.hidden = true; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "Music player");
  box.innerHTML =
    '<div class="mp-hd"><canvas class="mp-cv" width="240" height="96" aria-hidden="true"></canvas><div class="mp-now"><b class="mp-ti2">No music yet</b><span class="mp-ar">Add songs from your phone or computer</span></div></div>' +
    '<div class="mp-pr"><span class="mp-c">0:00</span><input class="mp-seek" type="range" min="0" max="1000" value="0" aria-label="Position"><span class="mp-d">0:00</span></div>' +
    '<div class="mp-ctl"><button type="button" class="mp-b" data-a="prev" aria-label="Previous">' + sv("prev", 16) + '</button><button type="button" class="mp-b mp-play2" data-a="play" aria-label="Play">' + sv("play", 18) + '</button><button type="button" class="mp-b" data-a="next" aria-label="Next">' + sv("next", 16) + '</button></div>' +
    '<div class="mp-row"><button type="button" class="mp-b" data-a="rep" aria-label="Repeat">' + sv("rep", 15) + '<i class="mp-one">1</i></button><button type="button" class="mp-b" data-a="shuf" aria-label="Shuffle">' + sv("shuf", 15) + '</button>' +
    '<button type="button" class="mp-b" data-a="mute" aria-label="Mute">' + sv("vol", 15) + '</button><input class="mp-v" type="range" min="0" max="100" aria-label="Volume"></div>' +
    '<div class="mp-foot"><label class="mp-add"><input type="file" accept="audio/*,video/mp4,.mp3,.mp4,.m4a,.aac,.ogg,.wav,.flac" multiple hidden>+ Add music</label>' +
    '<button type="button" class="mp-clr" data-a="clear">Remove all</button></div><ol class="mp-list"></ol>' +
    '<small class="mp-note">Your music stays on this device. Nothing is uploaded.</small>';
  document.body.appendChild(box);
  /* phones: the header row has no free room, so the strip moves to the top of the MENU list (nothing gets bigger) */
  var home = strip.parentNode, mlist = document.querySelector(".mnav-list"), mq = window.matchMedia("(max-width:700px)");
  function place() { if (mq.matches && mlist) { if (strip.parentNode !== mlist) mlist.insertBefore(strip, mlist.firstChild); } else if (strip.parentNode !== home) home.insertBefore(strip, home.firstChild); }
  place(); if (mq.addEventListener) mq.addEventListener("change", place); else if (mq.addListener) mq.addListener(place);
  var q = function (s) { return box.querySelector(s) || strip.querySelector(s); };
  var cv = box.querySelector(".mp-cv"), g = cv.getContext("2d"), seek = box.querySelector(".mp-seek"), vol = box.querySelector(".mp-v");
  vol.value = Math.round(S.vol * 100);

  /* ---------- storage ---------- */
  function db(cb) {
    var r = indexedDB.open(K, 1);
    r.onupgradeneeded = function () { r.result.createObjectStore("t", { keyPath: "id" }); };
    r.onsuccess = function () { cb(r.result); };
    r.onerror = function () { cb(null); };
  }
  function tx(mode, fn, done) { db(function (d) { if (!d) return done && done(); var t = d.transaction("t", mode); fn(t.objectStore("t")); t.oncomplete = function () { d.close(); if (done) done(); }; t.onerror = t.oncomplete; }); }
  function save() { try { sessionStorage.setItem(K, JSON.stringify({ i: S.i, t: au.currentTime || 0, playing: !au.paused, rep: S.rep, shuf: S.shuf, vol: S.vol })); } catch (e) {} }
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
  function setTrack(i, t, go) {
    if (!S.list.length) { au.removeAttribute("src"); paint(); return; }
    S.i = (i + S.list.length) % S.list.length;
    if (url) URL.revokeObjectURL(url);
    url = URL.createObjectURL(S.list[S.i].blob); au.src = url;
    if (t) au.addEventListener("loadedmetadata", function f() { au.removeEventListener("loadedmetadata", f); try { au.currentTime = t; } catch (e) {} });
    if (go) play();
    paint(); save();
  }
  function play() {
    if (!S.list.length) { q(".mp-add input").click(); return; }
    if (!au.src) setTrack(S.i);
    try {
      if (!ctx && (window.AudioContext || window.webkitAudioContext)) {
        ctx = new (window.AudioContext || window.webkitAudioContext)(); an = ctx.createAnalyser(); an.fftSize = 64;
        ctx.createMediaElementSource(au).connect(an); an.connect(ctx.destination); data = new Uint8Array(an.frequencyBinCount);
      }
      if (ctx && ctx.state === "suspended") ctx.resume();
    } catch (e) {}
    var p = au.play(); if (p && p.catch) p.catch(function () { paint(); });
  }
  function nextIdx(d) {
    if (S.shuf && S.list.length > 1) { var j; do { j = Math.floor(Math.random() * S.list.length); } while (j === S.i); return j; }
    return S.i + d;
  }
  function add(files) {
    var base = Date.now(), n = 0, list = [].filter.call(files, function (f) { return /^audio\//.test(f.type) || f.type === "video/mp4" || /\.(mp3|mp4|m4a|aac|ogg|wav|flac)$/i.test(f.name); });
    if (!list.length) return;
    var first = S.list.length;
    tx("readwrite", function (o) { list.forEach(function (f) { var x = { id: base + n++, name: f.name, blob: f }; o.put(x); S.list.push(x); }); },
      function () { if (!au.src || first === 0) setTrack(first, 0, true); else paint(); });
  }
  function remove(k) {
    var x = S.list[k]; if (!x) return;
    S.list.splice(k, 1); tx("readwrite", function (o) { o.delete(x.id); });
    if (k === S.i) { au.pause(); setTrack(Math.min(k, S.list.length - 1)); } else { if (k < S.i) S.i--; paint(); save(); }
  }

  /* ---------- drawing ---------- */
  function paint() {
    var x = S.list[S.i], m = x ? meta(x.name) : null, pz = au.paused;
    strip.querySelector(".mp-ti").textContent = m ? m.t + (m.a !== "Your music" ? " · " + m.a : "") : "Play your music";
    q(".mp-ti2").textContent = m ? m.t : "No music yet"; q(".mp-ar").textContent = m ? m.a : "Add songs from your phone or computer";
    var pb = strip.querySelector(".mp-play"); pb.innerHTML = sv(pz ? "play" : "pause"); pb.setAttribute("aria-label", pz ? "Play" : "Pause");
    var p2 = box.querySelector(".mp-play2"); p2.innerHTML = sv(pz ? "play" : "pause", 18); p2.setAttribute("aria-label", pz ? "Play" : "Pause");
    strip.classList.toggle("mini", pz);
    q('[data-a="rep"]').classList.toggle("on", !!S.rep); q(".mp-one").hidden = S.rep !== 2;
    q('[data-a="shuf"]').classList.toggle("on", S.shuf);
    q('[data-a="mute"]').innerHTML = sv(au.muted || !S.vol ? "mute" : "vol", 15);
    q(".mp-list").innerHTML = S.list.map(function (t, k) {
      var mm = meta(t.name);
      return '<li class="' + (k === S.i ? "on" : "") + '"><button type="button" data-p="' + k + '">' + esc(mm.t) + " <small>" + esc(mm.a) + '</small></button><button type="button" class="mp-rm" data-r="' + k + '" aria-label="Remove">×</button></li>';
    }).join("");
    q(".mp-clr").hidden = !S.list.length;
    strip.classList.toggle("on", !pz); box.classList.toggle("on", !pz);
    time();
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function time() {
    var d = au.duration || 0;
    q(".mp-c").textContent = fmt(au.currentTime); q(".mp-d").textContent = fmt(d);
    if (!seek.matches(":active")) seek.value = d ? Math.round(au.currentTime / d * 1000) : 0;
    strip.querySelector(".mp-bar b").style.width = (d ? au.currentTime / d * 100 : 0) + "%";
    seek.style.setProperty("--p", (seek.value / 10) + "%");
    vol.style.setProperty("--p", vol.value + "%");
  }
  var tick = 0, sm = [];
  function draw() {
    requestAnimationFrame(draw);
    if (box.hidden) return;
    var W = cv.width, H = cv.height, n = 32, bw = W / n;
    g.clearRect(0, 0, W, H);
    if (an && !au.paused) an.getByteFrequencyData(data);
    tick += 0.03;
    var gr = g.createLinearGradient(0, H, 0, 0); gr.addColorStop(0, "#5c0b10"); gr.addColorStop(0.55, "#e5484d"); gr.addColorStop(1, "#ffb3b5");
    g.fillStyle = gr;
    var base = H * 0.78;
    for (var k = 0; k < n; k++) {
      var v = an && !au.paused ? data[Math.min(data.length - 1, Math.floor(k * data.length / n))] / 255 : 0.07 + 0.05 * Math.sin(tick + k * 0.6);
      sm[k] = sm[k] == null ? v : sm[k] + (v - sm[k]) * 0.35; v = sm[k];
      var h = Math.max(5, v * base * 0.95), x = k * bw + 2, w = bw - 4, r = Math.min(w / 2, 4);
      g.globalAlpha = 0.45 + 0.55 * v;
      g.beginPath(); g.moveTo(x, base); g.lineTo(x, base - h + r); g.quadraticCurveTo(x, base - h, x + r, base - h); g.lineTo(x + w - r, base - h);
      g.quadraticCurveTo(x + w, base - h, x + w, base - h + r); g.lineTo(x + w, base); g.closePath(); g.fill();
      g.globalAlpha = 0.16 * (0.4 + v); g.fillRect(x, base + 3, w, Math.min(H - base - 3, h * 0.35));
    }
    g.globalAlpha = 1;
  }

  /* ---------- events ---------- */
  var mb = strip.querySelector(".mp-info");
  var idle;
  function arm() { clearTimeout(idle); if (!box.hidden) idle = setTimeout(function () { if (box.matches(":hover")) arm(); else open(false); }, 5000); }
  ["pointerdown", "pointermove", "input", "keydown", "wheel"].forEach(function (k) { box.addEventListener(k, arm, { passive: true }); });
  function open(on) {
    box.hidden = !on; if (on) arm(); else clearTimeout(idle); mb.setAttribute("aria-expanded", on ? "true" : "false");
    if (on) { var r = strip.getBoundingClientRect(); box.style.top = Math.round(r.bottom + 8) + "px"; box.style.right = Math.max(8, Math.round(innerWidth - r.right)) + "px"; }
  }
  document.addEventListener("click", function (e) { if (!box.hidden && !box.contains(e.target) && !strip.contains(e.target)) open(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !box.hidden) open(false); });
  window.addEventListener("resize", function () { if (!box.hidden) open(true); });
  function act(e) {
    var t = e.target.closest("button"); if (!t) return;
    var a = t.getAttribute("data-a");
    if (t.hasAttribute("data-p")) { setTrack(+t.getAttribute("data-p"), 0, true); return; }
    if (t.hasAttribute("data-r")) { remove(+t.getAttribute("data-r")); return; }
    if (a === "menu") { e.stopPropagation(); open(box.hidden); }
    else if (a === "play") { if (!S.list.length) { open(true); q(".mp-add input").click(); } else if (au.paused) play(); else au.pause(); }
    else if (a === "next") { if (S.list.length) setTrack(nextIdx(1), 0, true); }
    else if (a === "prev") { if (!S.list.length) return; if (au.currentTime > 3) au.currentTime = 0; else setTrack(nextIdx(-1), 0, true); }
    else if (a === "rep") { S.rep = (S.rep + 1) % 3; paint(); save(); }
    else if (a === "shuf") { S.shuf = !S.shuf; paint(); save(); }
    else if (a === "mute") { au.muted = !au.muted; paint(); }
    else if (a === "clear") { if (confirm("Remove all songs from this player? (Your own files are not touched.)")) { au.pause(); S.list = []; tx("readwrite", function (o) { o.clear(); }); setTrack(0); } }
  }
  box.addEventListener("click", act); strip.addEventListener("click", act);
  q(".mp-add input").addEventListener("change", function () { add(this.files); this.value = ""; });
  seek.addEventListener("input", function () { if (au.duration) au.currentTime = seek.value / 1000 * au.duration; time(); });
  vol.addEventListener("input", function () { S.vol = vol.value / 100; au.volume = S.vol; au.muted = false; paint(); save(); });
  au.addEventListener("timeupdate", time);
  au.addEventListener("play", paint); au.addEventListener("pause", function () { paint(); save(); });
  au.addEventListener("ended", function () {
    if (S.rep === 2) { au.currentTime = 0; play(); return; }
    if (!S.shuf && S.i === S.list.length - 1 && !S.rep) { paint(); return; }
    setTrack(nextIdx(1), 0, true);
  });
  window.addEventListener("pagehide", save);
  setInterval(function () { if (!au.paused) save(); }, 2000);

  load(function () {
    if (S.list.length) {
      setTrack(Math.min(S.i, S.list.length - 1), st.t || 0, false);
      if (st.playing) play(); // browsers may block this until the visitor clicks; the play button then works as normal
    }
    paint(); draw();
  });
})();
