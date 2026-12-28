/* Gold Strategy Lab holiday look. It switches itself on and off by the visitor's own calendar, every year:
     Christmas  15 to 26 December      New Year  27 December to 7 January, with a live countdown to midnight until 1 January
   A page left open at midnight changes over by itself. Preview any day: ?holiday=christmas, ?holiday=newyear, ?holiday=off
   It only adds a layer on top: the page background, price ribbon and side tabs are not changed.
   Loaded right after the header so nothing on the page jumps. Styles: style_extra.css, artwork: rendered in 3D by tools/holiday_art */
(function () {
  var d = document.documentElement, header = document.querySelector("header.site");
  if (!header || d.classList.contains("gsl-app") || window.__gslHoliday) return; window.__gslHoliday = 1;
  var T = { /* [Merry Christmas, Happy New Year, from, Close] */
    en: ["Merry Christmas", "Happy New Year", "from Gold Strategy Lab", "Close"],
    fr: ["Joyeux Noël", "Bonne année", "de la part de Gold Strategy Lab", "Fermer"],
    es: ["Feliz Navidad", "Feliz Año Nuevo", "de parte de Gold Strategy Lab", "Cerrar"],
    ar: ["عيد ميلاد مجيد", "سنة جديدة سعيدة", "من Gold Strategy Lab", "إغلاق"],
    pt: ["Feliz Natal", "Feliz Ano Novo", "da Gold Strategy Lab", "Fechar"],
    bn: ["শুভ বড়দিন", "শুভ নববর্ষ", "Gold Strategy Lab-এর পক্ষ থেকে", "বন্ধ করুন"],
    tl: ["Maligayang Pasko", "Manigong Bagong Taon", "mula sa Gold Strategy Lab", "Isara"],
    hi: ["क्रिसमस की शुभकामनाएँ", "नव वर्ष की शुभकामनाएँ", "Gold Strategy Lab की ओर से", "बंद करें"],
    ur: ["کرسمس مبارک", "نیا سال مبارک", "Gold Strategy Lab کی جانب سے", "بند کریں"],
    id: ["Selamat Natal", "Selamat Tahun Baru", "dari Gold Strategy Lab", "Tutup"],
    tr: ["Mutlu Noeller", "Mutlu Yıllar", "Gold Strategy Lab'dan", "Kapat"],
    ru: ["С Рождеством", "С Новым годом", "от Gold Strategy Lab", "Закрыть"]
  };
  var C = { /* countdown: [days, hours, minutes, seconds] */
    en: ["Days", "Hours", "Minutes", "Seconds"], fr: ["Jours", "Heures", "Minutes", "Secondes"], es: ["Días", "Horas", "Minutos", "Segundos"],
    ar: ["أيام", "ساعات", "دقائق", "ثوانٍ"], pt: ["Dias", "Horas", "Minutos", "Segundos"], bn: ["দিন", "ঘণ্টা", "মিনিট", "সেকেন্ড"],
    tl: ["Araw", "Oras", "Minuto", "Segundo"], hi: ["दिन", "घंटे", "मिनट", "सेकंड"], ur: ["دن", "گھنٹے", "منٹ", "سیکنڈ"],
    id: ["Hari", "Jam", "Menit", "Detik"], tr: ["Gün", "Saat", "Dakika", "Saniye"], ru: ["Дней", "Часов", "Минут", "Секунд"]
  };
  var lg = (d.lang || "en").slice(0, 2), t = T[lg] || T.en, cl = C[lg] || C.en, cdT = 0;
  var force = (/[?&]holiday=(christmas|newyear|off)\b/.exec(location.search) || [])[1];
  var still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var now = "", strip, garland, cv, cx, raf = 0, bits = [], sparks = [], last = 0, shows = 0, nextShow = 0, W, H;

  function season() {
    if (force) return force === "off" ? "" : force;
    var n = new Date(), m = n.getMonth(), day = n.getDate();
    return m === 11 && day >= 15 && day <= 26 ? "christmas" : (m === 11 && day >= 27) || (m === 0 && day <= 7) ? "newyear" : "";
  }
  function el(tag, cls, text) { var e = document.createElement(tag); e.className = cls; if (text) e.textContent = text; return e; }
  function stop() { cancelAnimationFrame(raf); raf = 0; if (cv) { cv.remove(); cv = null; } bits = []; sparks = []; }
  function clear() { stop(); clearInterval(cdT); cdT = 0; if (strip) strip.remove(); strip = garland = null; d.removeAttribute("data-holiday"); }

  function show(s) {
    clear(); now = s; if (!s) return;
    d.setAttribute("data-holiday", s);
    var n = new Date(), y = n.getFullYear() + (n.getMonth() === 11 ? 1 : 0), key = "gsl-holiday-closed", id = s + y;
    var small = false; try { small = !force && localStorage.getItem(key) === id; } catch (e) {}   /* closed before: garland only */
    strip = el("div", "hol-s" + (small ? " hol-min" : ""));
    /* home page: the banner sits below the main headline (#hol-slot), other pages: under the header */
    var slot = document.getElementById("hol-slot");
    if (slot) slot.appendChild(strip);
    else if (document.readyState === "loading") { strip.style.display = "none"; header.insertAdjacentElement("afterend", strip);
      document.addEventListener("DOMContentLoaded", function () { var sl = document.getElementById("hol-slot"), st = strip; if (!st) return; if (sl) sl.appendChild(st); st.style.display = ""; }); }
    else header.insertAdjacentElement("afterend", strip);
    garland = el("div", "hol-g"); garland.setAttribute("aria-hidden", "true");
    garland.appendChild(el("i", "hol-a")); garland.appendChild(el("i", "hol-b")); strip.appendChild(garland);
    if (small) return;
    ["hol-tree", "hol-gifts"].forEach(function (c) { var e = el("div", c); e.setAttribute("aria-hidden", "true"); if (c === "hol-tree") { e.appendChild(el("i", "hol-a")); e.appendChild(el("i", "hol-b")); } strip.appendChild(e); });
    var p = el("p", ""); p.appendChild(el("b", "", s === "christmas" ? t[0] : t[1] + " " + y)); p.appendChild(el("span", "", t[2]));
    var x = el("button", "", "×"); x.type = "button"; x.setAttribute("aria-label", t[3]);
    x.addEventListener("click", function () { strip.classList.add("hol-min"); strip.querySelectorAll("p,button,.hol-tree,.hol-gifts").forEach(function (e) { e.remove(); }); stop(); try { localStorage.setItem(key, id); } catch (e) {} });
    strip.appendChild(p); strip.appendChild(x);
    var goal = new Date(y, 0, 1);                                   /* midnight on 1 January, on the visitor's own clock */
    if (s === "newyear" && goal - new Date() > 0) {
      var cd = el("div", "hol-cd"); cd.setAttribute("role", "timer"); var nums = [];
      cl.forEach(function (lbl) { var c = el("span", ""), v = el("strong", "", "00"); c.appendChild(v); c.appendChild(el("small", "", lbl)); cd.appendChild(c); nums.push(v); });
      p.insertBefore(cd, p.lastChild); strip.classList.add("hol-cdon");
      var tickCd = function () {
        var left = Math.max(0, Math.floor((goal - new Date()) / 1000));
        [Math.floor(left / 86400), Math.floor(left / 3600) % 24, Math.floor(left / 60) % 60, left % 60].forEach(function (n, i) { nums[i].textContent = (n < 10 ? "0" : "") + n; });
        if (!left) { clearInterval(cdT); cdT = 0; cd.remove(); strip.classList.remove("hol-cdon"); shows = 0; nextShow = 0; }   /* midnight: fireworks again */
      };
      tickCd(); cdT = setInterval(tickCd, 1000);
    }
    if (!still) start();
  }

  /* falling snow (Christmas) or gold confetti with a few fireworks (New Year) */
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function size() { if (!cv) return; var r = Math.min(2, window.devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * r; cv.height = H * r; cx.setTransform(r, 0, 0, r, 0, 0); }
  function bit(top) { return { x: rnd(0, W), y: top ? -10 : rnd(-H, H), r: rnd(1, 3.2), v: rnd(16, 44), w: rnd(6, 22), p: rnd(0, 6.3), a: rnd(.35, .85), c: ["#ffe9ad", "#e9b949", "#ffffff"][Math.random() * 3 | 0] }; }
  function start() {
    cv = document.createElement("canvas"); cv.className = "hol-c"; cv.setAttribute("aria-hidden", "true"); cx = cv.getContext("2d");
    (document.body || d).appendChild(cv); size();
    var n = Math.round(Math.min(60, Math.max(18, W / 24)) * (now === "newyear" ? .6 : 1));
    for (var i = 0; i < n; i++) bits.push(bit());
    shows = 0; nextShow = 0; last = 0; raf = requestAnimationFrame(tick);
  }
  function burst() {
    var x = rnd(W * .12, W * .88), y = rnd(H * .16, H * .42), c = ["#ffd76a", "#ffffff", "#ffb52e", "#8fd3ff"][Math.random() * 4 | 0], n = W < 700 ? 34 : 54;
    for (var i = 0; i < n; i++) { var a = 6.283 * i / n, v = rnd(70, 190); sparks.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 1, c: c }); }
  }
  function tick(ms) {
    raf = requestAnimationFrame(tick);
    if (ms - last < 30) return;                                   /* about 30 frames a second is plenty */
    var dt = Math.min(.06, (ms - last) / 1000 || .03), light = d.getAttribute("data-theme") === "light"; last = ms;
    cx.clearRect(0, 0, W, H);
    bits.forEach(function (b, i) {
      b.y += b.v * dt; b.p += dt; if (b.y > H + 12) { bits[i] = bit(true); return; }
      var x = b.x + Math.sin(b.p) * b.w; cx.globalAlpha = b.a;
      if (now === "christmas") { cx.fillStyle = light ? "#5f3f22" : "#ffffff"; if (b.r > 2.5) { var q = b.r * 1.9, g = cx.createRadialGradient(x, b.y, 0, x, b.y, q); g.addColorStop(0, light ? "rgba(95,63,34,.9)" : "rgba(255,255,255,.9)"); g.addColorStop(1, light ? "rgba(95,63,34,0)" : "rgba(255,255,255,0)"); cx.fillStyle = g; cx.beginPath(); cx.arc(x, b.y, q, 0, 6.283); cx.fill(); } else { cx.beginPath(); cx.arc(x, b.y, b.r * .8, 0, 6.283); cx.fill(); } }
      else { cx.save(); cx.translate(x, b.y); cx.rotate(b.p * 1.6); cx.fillStyle = light && b.c === "#ffffff" ? "#5f3f22" : b.c; cx.fillRect(-b.r, -b.r * .5 * Math.abs(Math.cos(b.p * 2)) - .4, b.r * 2, b.r * Math.abs(Math.cos(b.p * 2)) + .8); cx.restore(); }
    });
    if (now === "newyear" && shows < 9 && ms > nextShow) { if (nextShow) { burst(); shows++; } nextShow = ms + rnd(450, 1100); }
    sparks = sparks.filter(function (s) {
      s.x += s.vx * dt; s.y += s.vy * dt; s.vx *= .965; s.vy = s.vy * .965 + 42 * dt; s.l -= dt * .75; if (s.l <= 0) return false;
      cx.globalAlpha = s.l; cx.fillStyle = light && s.c === "#ffffff" ? "#5f3f22" : s.c; cx.beginPath(); cx.arc(s.x, s.y, 1.7, 0, 6.283); cx.fill(); return true;
    });
    cx.globalAlpha = 1;
  }
  addEventListener("resize", size);
  function check() { var s = season(); if (s !== now) show(s); }
  check(); setInterval(check, 30000);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) check(); });
})();
