/* Gold Strategy Lab click sparkle: a small burst of gold particles where the visitor clicks or taps.
   The soft "tap" sound (Web Audio, no sound file) is kept but switched OFF: the owner chose to keep only the
   light/dark button in the header, so there is no sound toggle. Set soundOn = true to turn it on for everyone.
   Respects "reduce motion". */
(function () {
  if (window.__gslSpark || document.documentElement.classList.contains("gsl-app")) return; window.__gslSpark = 1; /* no tap sparkle inside the phone apps */
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var soundOn = false;

  var cv = document.createElement("canvas"), cx = cv.getContext("2d"), dpr = 1, parts = [], rings = [], raf = 0;
  cv.setAttribute("aria-hidden", "true");
  cv.style.cssText = "position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:2147483000";
  function size() { dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; }
  size(); addEventListener("resize", size);
  var COLS = ["#FFF1C4", "#F2D98F", "#E9B949", "#D4A33A", "#B8861F"];

  function burst(x, y) {
    var n = 16 + (Math.random() * 6 | 0);
    for (var i = 0; i < n; i++) {
      var a = (Math.PI * 2 * i) / n + Math.random() * 0.4, v = 2.2 + Math.random() * 3.2;
      parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.2, life: 1, d: 0.018 + Math.random() * 0.014,
                   s: 2 + Math.random() * 3.2, r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.3,
                   c: COLS[(Math.random() * COLS.length) | 0], star: Math.random() < 0.45 });
    }
    rings.push({ x: x, y: y, r: 4, life: 1 });
    if (!raf) raf = requestAnimationFrame(tick);
  }
  function star(x, y, s, r) {   // 4-point sparkle
    cx.save(); cx.translate(x, y); cx.rotate(r); cx.beginPath();
    for (var i = 0; i < 8; i++) { var rad = i % 2 ? s * 0.32 : s * 1.6, a = (Math.PI / 4) * i; cx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad); }
    cx.closePath(); cx.fill(); cx.restore();
  }
  function tick() {
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, innerWidth, innerHeight);
    cx.globalCompositeOperation = "lighter";
    rings = rings.filter(function (g) {
      g.r += 3.2; g.life -= 0.05; if (g.life <= 0) return false;
      cx.globalAlpha = g.life * 0.55; cx.strokeStyle = "#F2D98F"; cx.lineWidth = 1.6;
      cx.beginPath(); cx.arc(g.x, g.y, g.r, 0, Math.PI * 2); cx.stroke(); return true;
    });
    parts = parts.filter(function (p) {
      p.vy += 0.09; p.vx *= 0.975; p.vy *= 0.975; p.x += p.vx; p.y += p.vy; p.r += p.vr; p.life -= p.d;
      if (p.life <= 0) return false;
      cx.globalAlpha = Math.min(1, p.life * 1.4); cx.fillStyle = p.c;
      cx.shadowColor = "#E9B949"; cx.shadowBlur = 8;
      if (p.star) star(p.x, p.y, p.s, p.r); else { cx.beginPath(); cx.arc(p.x, p.y, p.s * 0.55, 0, Math.PI * 2); cx.fill(); }
      return true;
    });
    cx.shadowBlur = 0; cx.globalAlpha = 1; cx.globalCompositeOperation = "source-over";
    raf = parts.length || rings.length ? requestAnimationFrame(tick) : 0;
    if (!raf) cx.clearRect(0, 0, innerWidth, innerHeight);
  }

  var ac = null, last = 0;
  function ting() {
    var now = Date.now(); if (now - last < 40) return; last = now;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      var t = ac.currentTime;                         // "premium UI tap": tiny filtered click + faint tick (owner's pick)
      var nb = ac.createBuffer(1, Math.max(1, ac.sampleRate * 0.018 | 0), ac.sampleRate), d = nb.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      var n = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
      n.buffer = nb; f.type = "bandpass"; f.frequency.value = 3200; f.Q.value = 1.4;
      n.connect(f); f.connect(g); g.connect(ac.destination);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.06, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.021);
      n.start(t); n.stop(t + 0.06);
      var o = ac.createOscillator(), og = ac.createGain(); o.type = "sine"; o.frequency.value = 1800;
      o.connect(og); og.connect(ac.destination);
      og.gain.setValueAtTime(0.0001, t); og.gain.exponentialRampToValueAtTime(0.015, t + 0.001); og.gain.exponentialRampToValueAtTime(0.0001, t + 0.021);
      o.start(t); o.stop(t + 0.05);
    } catch (e) {}
  }

  addEventListener("pointerdown", function (e) {
    if (e.button > 0) return;
    if (!reduce) burst(e.clientX, e.clientY);
    if (soundOn) ting();
  }, { passive: true });

  function mount() {
    document.body.appendChild(cv);
  }
  if (document.body) mount(); else document.addEventListener("DOMContentLoaded", mount);
})();
