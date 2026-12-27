/* GSL NEXUS - Daily Tai Chi guide (owner only: it starts only after NEXUS confirms the owner's sign-in).
   An animated figure shows each move; follow it like a mirror (move the hand on the same side of the screen).
   Progress (days practised) is kept only in this browser. Nothing is sent anywhere. */
(function () {
  var box = document.getElementById("nx-tc");
  if (!box) return;
  var started = false;
  document.addEventListener("nx-owner", function () { if (!started) { started = true; init(); } });
  document.addEventListener("nx-tab", function (e) { if (e.detail !== "taichi" && started && !S.session) { S.play = false; ui(); } });

  // ── Figure size (SVG units) ──
  var GROUND = 318, THIGH = 72, SHIN = 70, TORSO = 88, UPPER = 52, FORE = 50, HIPW = 15, SHW = 27;

  // P(hip x, hip y, left foot x, y, right foot x, y, left hand x, y, right hand x, y, turn)  "left" = left side of the screen
  function P(hx, hy, lx, ly, rx, ry, ax, ay, bx, by, turn) {
    return { h: [hx, hy], l: [lx, ly], r: [rx, ry], a: [ax, ay], b: [bx, by], t: turn || 0 };
  }
  var IN = "Breathe in", OUT = "Breathe out", NAT = "Breathe naturally";

  var MOVES = [
    { id: "open", name: "Opening", sub: "Commencing form", mins: 1,
      why: "Settles the breath and wakes up the legs and shoulders.", loop: 3,
      k: [
        [P(150, 178, 140, 318, 160, 318, 124, 192, 176, 192), "Stand tall, feet together, arms relaxed by your sides.", NAT, 3],
        [P(157, 179, 136, 306, 160, 318, 124, 193, 176, 193), "Shift your weight to the right and lift the left heel.", NAT, 2.5],
        [P(150, 178, 122, 318, 178, 318, 124, 192, 176, 192), "Step out to shoulder width, toes forward.", NAT, 2.5],
        [P(150, 176, 122, 318, 178, 318, 128, 100, 172, 100), "Let both arms float up in front to shoulder height.", IN, 4],
        [P(150, 194, 122, 318, 178, 318, 128, 182, 172, 182), "Sink the knees softly and press the palms down to the hips.", OUT, 4]
      ] },
    { id: "cloud", name: "Wave Hands Like Clouds", sub: "Yun Shou", mins: 2,
      why: "Loosens the waist and spine, and trains smooth weight shifting.", loop: 0,
      k: [
        [P(136, 186, 112, 318, 188, 318, 114, 118, 150, 202, -0.5), "Weight on the left: left hand up at face height, right hand low.", IN, 4],
        [P(164, 186, 112, 318, 188, 318, 150, 202, 186, 118, 0.5), "Turn from the waist to the right; the hands swap like rolling clouds.", OUT, 4]
      ] },
    { id: "horse", name: "Part the Wild Horse's Mane", sub: "Ye Ma Fen Zong", mins: 2,
      why: "Builds leg strength and balance while opening the chest.", loop: 0,
      k: [
        [P(160, 188, 132, 310, 176, 318, 170, 196, 178, 128, 0.2), "Weight right; hold a ball in front of the chest, right hand on top.", IN, 3.5],
        [P(158, 190, 104, 318, 176, 318, 168, 196, 178, 130, 0.1), "Step out to the left, heel first.", NAT, 2.5],
        [P(132, 188, 104, 318, 176, 318, 86, 132, 184, 204, -0.4), "Shift forward left: left hand opens up and out, right hand presses down.", OUT, 4],
        [P(140, 188, 104, 318, 170, 310, 122, 128, 130, 196, -0.2), "Weight left; hold the ball again, left hand on top.", IN, 3.5],
        [P(142, 190, 104, 318, 196, 318, 122, 130, 132, 196, -0.1), "Step out to the right, heel first.", NAT, 2.5],
        [P(168, 188, 104, 318, 196, 318, 116, 204, 214, 132, 0.4), "Shift forward right: right hand opens up and out, left hand presses down.", OUT, 4],
        [P(150, 182, 128, 318, 172, 318, 126, 194, 174, 194), "Bring the feet back to centre.", NAT, 3]
      ] },
    { id: "crane", name: "White Crane Spreads Its Wings", sub: "Bai He Liang Chi", mins: 1.5,
      why: "Stretches the sides of the body and calms the mind.", loop: 0,
      k: [
        [P(160, 188, 134, 314, 176, 318, 150, 186, 170, 140, 0.1), "Weight on the right; hands come together in front of the chest.", IN, 3.5],
        [P(160, 180, 134, 314, 176, 318, 116, 204, 196, 72, 0.2), "Right hand rises above the head, left hand presses down by the hip.", OUT, 4.5]
      ] },
    { id: "brush", name: "Brush Knee and Push", sub: "Lou Xi Ao Bu", mins: 2,
      why: "Coordinates arms and legs and strengthens the thighs.", loop: 0,
      k: [
        [P(160, 188, 134, 312, 176, 318, 140, 152, 196, 132, 0.3), "Weight right; right hand by the ear, left hand in front of the chest.", IN, 3.5],
        [P(158, 190, 104, 318, 176, 318, 138, 156, 194, 132, 0.2), "Step out to the left, heel first.", NAT, 2.5],
        [P(132, 188, 104, 318, 176, 318, 96, 226, 150, 118, -0.3), "Shift forward: the left hand brushes past the knee, the right palm pushes forward.", OUT, 4],
        [P(150, 182, 128, 318, 172, 318, 126, 192, 174, 192), "Return to centre and relax the arms.", NAT, 3]
      ] },
    { id: "rooster", name: "Golden Rooster Stands on One Leg", sub: "Jin Ji Du Li", mins: 1.5,
      why: "Balance training: steadies the ankles, knees and focus.", loop: 0,
      k: [
        [P(160, 182, 128, 318, 172, 318, 126, 194, 176, 194), "Shift your weight onto the right leg.", NAT, 3],
        [P(163, 176, 140, 262, 172, 318, 132, 118, 186, 200, 0.1), "Lift the left knee; the left hand rises above it, the right presses down.", IN, 4],
        [P(160, 182, 128, 318, 172, 318, 126, 194, 176, 194), "Lower the foot slowly.", OUT, 3],
        [P(140, 182, 128, 318, 172, 318, 124, 194, 174, 194), "Shift your weight onto the left leg.", NAT, 3],
        [P(137, 176, 128, 318, 160, 262, 114, 200, 168, 118, -0.1), "Lift the right knee; the right hand rises above it, the left presses down.", IN, 4],
        [P(140, 182, 128, 318, 172, 318, 124, 194, 174, 194), "Lower the foot slowly.", OUT, 3]
      ] },
    { id: "push", name: "Push", sub: "An", mins: 1.5,
      why: "Teaches power from the legs, with relaxed shoulders.", loop: 1,
      k: [
        [P(150, 182, 122, 318, 178, 318, 134, 140, 166, 140), "Hands in front of the chest, palms forward, elbows down.", NAT, 3],
        [P(150, 196, 122, 318, 178, 318, 130, 170, 170, 170), "Sit back into the legs; the hands draw in and down.", IN, 4],
        [P(150, 180, 122, 318, 178, 318, 130, 112, 170, 112), "Push forward from the legs, not the arms.", OUT, 4]
      ] },
    { id: "close", name: "Closing", sub: "Shou Shi", mins: 1,
      why: "Gathers the energy and brings the body back to stillness.", loop: -1,
      k: [
        [P(150, 180, 122, 318, 178, 318, 128, 100, 172, 100), "Let both arms rise to shoulder height.", IN, 4],
        [P(150, 182, 122, 318, 178, 318, 158, 140, 142, 140), "Cross the wrists in front of the chest.", NAT, 3],
        [P(150, 186, 122, 318, 178, 318, 124, 192, 176, 192), "Lower the hands slowly to the sides.", OUT, 4],
        [P(150, 178, 140, 318, 160, 318, 124, 192, 176, 192), "Bring the left foot in. Stand still and breathe for a moment.", NAT, 4]
      ] }
  ];

  // ── Maths ──
  function lerp(a, b, t) { return a + (b - a) * t; }
  function lp(p, q, t) { return [lerp(p[0], q[0], t), lerp(p[1], q[1], t)]; }
  function ease(t) { return 0.5 - 0.5 * Math.cos(Math.PI * t); }
  function mix(A, B, t) { return { h: lp(A.h, B.h, t), l: lp(A.l, B.l, t), r: lp(A.r, B.r, t), a: lp(A.a, B.a, t), b: lp(A.b, B.b, t), t: lerp(A.t, B.t, t) }; }
  // Two-bone joint. Seen from the front most bending goes toward the viewer, so only part (k) of the
  // sideways bend is shown: k=1 full side bend, small k = bend mostly toward you.
  function ik(A, T, l1, l2, side, k, up) {
    var dx = T[0] - A[0], dy = T[1] - A[1], d = Math.hypot(dx, dy) || 1;
    var dd = Math.max(Math.abs(l1 - l2) + 1, Math.min(l1 + l2 - 0.5, d));
    var along = (l1 * l1 - l2 * l2 + dd * dd) / (2 * dd), off = Math.sqrt(Math.max(0, l1 * l1 - along * along));
    var ux = dx / d, uy = dy / d, px = -uy, py = ux;
    if (px * side + (up ? -py : py) * 0.25 < 0) { px = -px; py = -py; }
    var j = [A[0] + ux * along * (d / dd) + px * off * k, A[1] + uy * along * (d / dd) + py * off * k];
    return [j, T];
  }

  // ── State ──
  var S = { m: 0, k: 0, t: 0, play: false, speed: 1, last: 0, trail: [[], []], session: false, sLeft: 0 };
  var el = {};

  function figure(p) {
    var sw = SHW * (1 - Math.abs(p.t) * 0.3), hw = HIPW * (1 - Math.abs(p.t) * 0.25);
    var hip = p.h, sh = [hip[0] + p.t * 4, hip[1] - TORSO];
    var hl = [hip[0] - hw, hip[1] + 2], hr = [hip[0] + hw, hip[1] + 2];
    var sl = [sh[0] - sw, sh[1] + 4], sr = [sh[0] + sw, sh[1] + 4];
    var L = ik(hl, p.l, THIGH, SHIN, -1, 0.35), R = ik(hr, p.r, THIGH, SHIN, 1, 0.35);
    var A = ik(sl, p.a, UPPER, FORE, -1, 0.75, true), B = ik(sr, p.b, UPPER, FORE, 1, 0.75, true);
    var head = [sh[0] + p.t * 6, sh[1] - 30];
    var f = function (n) { return n.toFixed(1); };
    // tapered limb: a filled shape from width w1 at a to w2 at b, with an outline for contrast
    function limb(a, b, w1, w2, fill) {
      var dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
      var pts = [[a[0] + nx * w1, a[1] + ny * w1], [b[0] + nx * w2, b[1] + ny * w2], [b[0] - nx * w2, b[1] - ny * w2], [a[0] - nx * w1, a[1] - ny * w1]];
      var path = "M" + pts.map(function (q) { return f(q[0]) + " " + f(q[1]); }).join(" L") + "Z";
      return '<path d="' + path + '" fill="' + fill + '" stroke="#3b2a08" stroke-width="2.2" stroke-linejoin="round"/>' +
        '<circle cx="' + f(a[0]) + '" cy="' + f(a[1]) + '" r="' + w1 + '" fill="' + fill + '"/><circle cx="' + f(b[0]) + '" cy="' + f(b[1]) + '" r="' + w2 + '" fill="' + fill + '"/>';
    }
    function ell(c, rx, ry, rot, fill) { return '<ellipse cx="' + f(c[0]) + '" cy="' + f(c[1]) + '" rx="' + rx + '" ry="' + ry + '" transform="rotate(' + f(rot) + " " + f(c[0]) + " " + f(c[1]) + ')" fill="' + fill + '" stroke="#3b2a08" stroke-width="2"/>'; }
    var far = "url(#tcG2)", near = "url(#tcG)", cloth = "url(#tcB)";
    var o = '<ellipse cx="' + f(hip[0]) + '" cy="' + (GROUND + 5) + '" rx="64" ry="7" fill="rgba(0,0,0,.4)"/>';
    // legs (trousers) and shoes
    o += limb(hl, L[0], 10, 8, far) + limb(L[0], L[1], 8, 6, far) + ell([L[1][0] - 6, L[1][1] + 1], 11, 5, 0, "#3a2a0c");
    o += limb(hr, R[0], 10, 8, near) + limb(R[0], R[1], 8, 6, near) + ell([R[1][0] + 6, R[1][1] + 1], 11, 5, 0, "#3a2a0c");
    // tunic: shoulders, waist, hips
    var wl = [hip[0] - hw - 3 + p.t * 2, hip[1] - 38], wr = [hip[0] + hw + 3 + p.t * 2, hip[1] - 38];
    o += '<path d="M' + f(sl[0]) + " " + f(sl[1] - 2) + " Q" + f(sh[0]) + " " + f(sh[1] - 8) + " " + f(sr[0]) + " " + f(sr[1] - 2) +
      " L" + f(wr[0]) + " " + f(wr[1]) + " L" + f(hr[0] + 5) + " " + f(hr[1] + 10) + " Q" + f(hip[0]) + " " + f(hip[1] + 16) + " " + f(hl[0] - 5) + " " + f(hl[1] + 10) +
      " L" + f(wl[0]) + " " + f(wl[1]) + ' Z" fill="' + cloth + '" stroke="#3b2a08" stroke-width="2.4" stroke-linejoin="round"/>';
    o += '<path d="M' + f(wl[0] + 1) + " " + f(wl[1] + 2) + " L" + f(wr[0] - 1) + " " + f(wr[1] + 2) + '" stroke="#f3d27a" stroke-width="3" stroke-linecap="round"/>';
    o += '<path d="M' + f(sh[0]) + " " + f(sh[1] - 4) + " L" + f(sh[0] + p.t * 3) + " " + f(wl[1]) + '" stroke="#f3d27a" stroke-opacity=".55" stroke-width="1.6"/>';
    // neck and head
    o += limb([sh[0], sh[1]], [head[0], head[1] + 12], 6, 6, near);
    o += '<circle cx="' + f(head[0]) + '" cy="' + f(head[1]) + '" r="16" fill="url(#tcS)" stroke="#3b2a08" stroke-width="2.2"/>';
    o += '<path d="M' + f(head[0] - 15) + " " + f(head[1] - 3) + " Q" + f(head[0]) + " " + f(head[1] - 24) + " " + f(head[0] + 15) + " " + f(head[1] - 3) + '" fill="#2a1e08" opacity=".85"/>';
    o += '<circle cx="' + f(head[0]) + '" cy="' + f(head[1] - 17) + '" r="5" fill="#2a1e08"/>';
    // arms (sleeves) with hands; the far arm first
    o += limb(sl, A[0], 8, 6.5, far) + limb(A[0], A[1], 6.5, 5, far) + '<circle cx="' + f(A[1][0]) + '" cy="' + f(A[1][1]) + '" r="7" fill="url(#tcS)" stroke="#3b2a08" stroke-width="2"/>';
    o += limb(sr, B[0], 8, 6.5, near) + limb(B[0], B[1], 6.5, 5, near) + '<circle cx="' + f(B[1][0]) + '" cy="' + f(B[1][1]) + '" r="7" fill="url(#tcS)" stroke="#3b2a08" stroke-width="2"/>';
    return { svg: o, hands: [A[1], B[1]], chest: [sh[0], sh[1] + 30] };
  }

  function curPose() {
    var mv = MOVES[S.m], k = mv.k, a = k[S.k][0], b = k[(S.k + 1) % k.length][0];
    if (S.k === k.length - 1) b = k[mv.loop >= 0 ? mv.loop : S.k][0];
    return mix(a, b, ease(Math.min(1, S.t)));
  }

  function draw() {
    var mv = MOVES[S.m], kf = mv.k[S.k], f = figure(curPose());
    for (var i = 0; i < 2; i++) { S.trail[i].push(f.hands[i]); if (S.trail[i].length > 40) S.trail[i].shift(); }
    var tr = S.trail.map(function (pts) {
      return pts.length > 1 ? '<polyline points="' + pts.map(function (q) { return q[0].toFixed(1) + "," + q[1].toFixed(1); }).join(" ") + '" fill="none" stroke="#ffd866" stroke-opacity=".28" stroke-width="3" stroke-linecap="round" stroke-dasharray="2 5"/>' : "";
    }).join("");
    var br = kf[2], ph = Math.min(1, S.t), rr = br === IN ? 22 + 16 * ease(ph) : br === OUT ? 38 - 16 * ease(ph) : 28;
    el.fig.innerHTML = '<circle cx="' + f.chest[0].toFixed(1) + '" cy="' + f.chest[1].toFixed(1) + '" r="' + rr.toFixed(1) + '" fill="url(#tcR)"/>' + tr + f.svg;
    el.breath.textContent = (br === IN ? "🌬️ " : br === OUT ? "💨 " : "🫁 ") + br;
    el.breath.className = "tc-breath " + (br === IN ? "in" : br === OUT ? "out" : "nat");
  }

  function frame(ts) {
    if (!S.last) S.last = ts;
    var dt = Math.min(0.1, (ts - S.last) / 1000); S.last = ts;
    if (S.play) {
      var mv = MOVES[S.m];
      S.t += dt * S.speed / mv.k[S.k][3];
      if (S.t >= 1) {
        S.t = 0;
        if (S.k < mv.k.length - 1) S.k++;
        else if (mv.loop >= 0) S.k = mv.loop;
        else if (!S.session) { S.play = false; S.t = 1; }
        steps();
      }
      if (S.session) {
        S.sLeft -= dt * S.speed;
        if (S.sLeft <= 0) {
          if (S.m < MOVES.length - 1) { pick(S.m + 1, true); }
          else { S.session = false; S.play = false; done(); }
        }
        el.timer.textContent = "⏱ " + mmss(S.sLeft) + " left on this move · " + mmss(totalLeft()) + " in the session";
      }
      ui();
    }
    draw();
    requestAnimationFrame(frame);
  }
  function mmss(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ":" + ("0" + s % 60).slice(-2); }
  function totalLeft() { var t = S.sLeft; for (var i = S.m + 1; i < MOVES.length; i++) t += MOVES[i].mins * 60; return t; }

  function pick(i, keepPlay) {
    S.m = i; S.k = 0; S.t = 0; S.trail = [[], []];
    S.sLeft = MOVES[i].mins * 60;
    if (!keepPlay) S.play = false;
    render();
  }

  // ── Progress kept in this browser only ──
  function today() { var d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function days() { try { return JSON.parse(localStorage.getItem("gsl-taichi-days") || "[]"); } catch (e) { return []; } }
  function done() {
    var d = days(); if (d.indexOf(today()) < 0) { d.push(today()); d = d.slice(-400); try { localStorage.setItem("gsl-taichi-days", JSON.stringify(d)); } catch (e) {} }
    el.timer.textContent = "✅ Session complete. Well done!";
    streak();
  }
  function streak() {
    var d = days(), n = 0, x = new Date();
    if (d.indexOf(today()) < 0) x.setDate(x.getDate() - 1);
    for (;;) {
      var k = x.getFullYear() + "-" + ("0" + (x.getMonth() + 1)).slice(-2) + "-" + ("0" + x.getDate()).slice(-2);
      if (d.indexOf(k) < 0) break; n++; x.setDate(x.getDate() - 1);
    }
    el.streak.innerHTML = "🔥 Streak <b>" + n + "</b> day" + (n === 1 ? "" : "s") + " · Total <b>" + d.length + "</b> · Today " + (d.indexOf(today()) >= 0 ? "✅ done" : "not yet");
  }

  function steps() {
    var mv = MOVES[S.m];
    el.steps.innerHTML = mv.k.map(function (k, i) {
      return '<li class="' + (i === S.k ? "on" : "") + '"><span>' + (i + 1) + "</span>" + k[1] + ' <em>' + k[2] + "</em></li>";
    }).join("");
  }
  function ui() {
    el.play.textContent = S.play ? "⏸ Pause" : "▶ Play";
    el.sess.textContent = S.session ? "⏹ Stop session" : "🧘 Start today's session (" + MOVES.reduce(function (a, m) { return a + m.mins; }, 0) + " min)";
    [].forEach.call(el.list.children, function (b, i) { b.classList.toggle("on", i === S.m); });
  }
  function render() {
    var mv = MOVES[S.m];
    el.title.innerHTML = (S.m + 1) + ". " + mv.name + " <small>" + mv.sub + " · about " + mv.mins + " min</small>";
    el.why.textContent = mv.why;
    if (!S.session) el.timer.textContent = "";
    steps(); ui();
  }

  function init() {
    box.innerHTML =
      '<div class="tc-wrap"><div class="tc-stage"><svg viewBox="0 0 300 340" role="img" aria-label="Animated Tai Chi figure">' +
      '<defs><linearGradient id="tcG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset=".5" stop-color="#e2b54a"/><stop offset="1" stop-color="#a87a1c"/></linearGradient>' +
      '<linearGradient id="tcG2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9b65e"/><stop offset="1" stop-color="#7d5a14"/></linearGradient>' +
      '<linearGradient id="tcB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a8781e"/><stop offset=".55" stop-color="#7a5513"/><stop offset="1" stop-color="#4e360b"/></linearGradient>' +
      '<radialGradient id="tcS" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#ffe9c4"/><stop offset="1" stop-color="#d9a066"/></radialGradient><radialGradient id="tcR"><stop offset="0" stop-color="#9fd8ff" stop-opacity=".45"/><stop offset="1" stop-color="#9fd8ff" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="tcF" cx=".5" cy=".35" r=".8"><stop offset="0" stop-color="#2a2414"/><stop offset="1" stop-color="#0c0b08"/></radialGradient></defs>' +
      '<rect width="300" height="340" rx="16" fill="url(#tcF)"/><line x1="14" y1="' + (GROUND + 4) + '" x2="286" y2="' + (GROUND + 4) + '" stroke="#5a4a22" stroke-width="2"/>' +
      '<text x="150" y="28" text-anchor="middle" fill="#8a7440" font-size="10" letter-spacing="2">FOLLOW LIKE A MIRROR</text>' +
      '<g id="tc-fig"></g></svg><div class="tc-breath" id="tc-breath"></div></div>' +
      '<div class="tc-side"><div class="tc-list" id="tc-list">' + MOVES.map(function (m, i) { return '<button type="button">' + (i + 1) + ". " + m.name + "</button>"; }).join("") + "</div>" +
      '<h3 class="tc-title" id="tc-title"></h3><p class="tc-why" id="tc-why"></p><ol class="tc-steps" id="tc-steps"></ol>' +
      '<div class="tc-ctl"><button type="button" class="btn ghost" id="tc-prev">◀ Back</button><button type="button" class="btn" id="tc-play">▶ Play</button>' +
      '<button type="button" class="btn ghost" id="tc-next">Next ▶</button><label>Speed <select id="tc-speed"><option value="0.5">Slow</option><option value="1" selected>Normal</option><option value="1.5">Fast</option></select></label></div>' +
      '<button type="button" class="btn tc-sess" id="tc-sess"></button><p class="tc-timer" id="tc-timer"></p><p class="tc-streak" id="tc-streak"></p>' +
      '<p class="tc-note">Move slowly, keep the knees soft and never past the toes, and breathe through the nose. Stop if anything hurts; ask your doctor first if you have a health condition.</p></div></div>';
    ["fig", "breath", "list", "title", "why", "steps", "prev", "play", "next", "speed", "sess", "timer", "streak"].forEach(function (k) { el[k] = document.getElementById("tc-" + k); });
    el.list.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; S.session = false; pick([].indexOf.call(el.list.children, b)); S.play = true; ui(); });
    el.play.onclick = function () { S.play = !S.play; ui(); };
    el.prev.onclick = function () { S.session = false; pick((S.m + MOVES.length - 1) % MOVES.length); };
    el.next.onclick = function () { S.session = false; pick((S.m + 1) % MOVES.length); };
    el.speed.onchange = function () { S.speed = +this.value; };
    el.sess.onclick = function () {
      if (S.session) { S.session = false; S.play = false; render(); return; }
      S.session = true; pick(0, true); S.play = true; ui();
    };
    pick(0); streak();
    requestAnimationFrame(frame);
  }
})();
