/* GSL NEXUS > Media: manage the GSL Spotlight clips and the music player's built-in songs from any device.
   Everything goes through api.goldstrategyinspector.com (owner sign-in checked there), which saves the change into the
   website's GitHub repo; the site updates itself about a minute after Publish. Nothing private is in this file. */
(function () {
  var nx = document.getElementById("nx"), box = document.getElementById("nx-media");
  if (!nx || !box) return;
  var API = nx.getAttribute("data-api"), started = false;
  var D = { spotlight: [], music: [], blobs: [], dirty: false, lim: { clip_mb: 50, song_mb: 25 } };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function ico(d) { return '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + d + "</svg>"; }
  var UP = ico('<path d="m6 15 6-6 6 6"/>'), DN = ico('<path d="m6 9 6 6 6-6"/>'), DEL = ico('<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>');
  function ytId(s) { var m = /^[\w-]{11}$/.exec(s) || /(?:youtube\.com\/(?:shorts\/|watch\?v=|embed\/|live\/)|youtu\.be\/)([\w-]{11})/.exec(s); return m ? (m[1] || m[0]) : ""; }
  function kindOf(s) { return ytId(s) ? "YouTube" : s.indexOf("clips/") === 0 ? "Your video" : (/^https?:\/\/(?:www\.)?([^\/]+)/.exec(s) || [, "Link"])[1]; }

  function api(path, opt) {
    opt = opt || {}; opt.credentials = "include";
    return fetch(API + path, opt).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j._s = r.status; return j; }); }, function () { return { _s: 0, detail: "No connection." }; });
  }
  function say(t, ok) { var o = box.querySelector(".md-out"); o.textContent = t; o.className = "md-out " + (ok ? "nx-up" : ok === false ? "nx-down" : ""); o.hidden = !t; }
  function dirty() { D.dirty = true; var b = box.querySelector(".md-pub"); if (b) { b.disabled = false; b.classList.add("on"); } say("Not published yet: press Publish to put your changes on the website.", null); }

  function load() {
    box.innerHTML = '<p class="nx-empty">Loading…</p>';
    api("/nexus/media").then(function (j) {
      if (j._s === 401 || j._s === 403) { box.innerHTML = '<p class="nx-banner bad">Sign in again to manage media.</p>'; return; }
      if (!j.configured) {
        box.innerHTML = '<div class="nx-banner warn"><b>One step left: the GitHub key.</b> Media changes are saved into your website\'s GitHub repo. ' +
          'Add the key on Render (gsl-api → Environment) as <code>GSL_SITE_GITHUB_TOKEN</code>, then come back here.</div>';
        return;
      }
      D.spotlight = j.spotlight || []; D.music = j.music || []; D.blobs = []; D.dirty = false; if (j.limits) D.lim = j.limits;
      draw();
    });
  }

  function row(list, i, main, sub) {
    var n = list.length;
    return '<li class="md-row" data-i="' + i + '"><span class="md-no">' + (i + 1) + "</span>" + main +
      '<span class="md-act"><button type="button" data-a="up" aria-label="Move up"' + (i ? "" : " disabled") + ">" + UP + '</button>' +
      '<button type="button" data-a="dn" aria-label="Move down"' + (i < n - 1 ? "" : " disabled") + ">" + DN + '</button>' +
      '<button type="button" data-a="rm" class="md-rm" aria-label="Remove"' + (n > 1 ? "" : ' disabled title="Keep at least one"') + ">" + DEL + "</button></span>" + (sub || "") + "</li>";
  }
  function draw() {
    var sp = D.spotlight.map(function (c, i) {
      var y = ytId(c.src), th = y ? '<img src="/assets/yt/' + esc(y) + '.jpg" alt="" loading="lazy" onerror="this.style.visibility=\'hidden\'">' : '<i>' + esc(kindOf(c.src).slice(0, 8)) + "</i>";
      return row(D.spotlight, i, '<span class="md-th">' + th + '</span><span class="md-main"><input class="md-t" data-l="spotlight" data-f="t" value="' + esc(c.t) + '" placeholder="Title (YouTube title if empty)" aria-label="Clip title"><small>' + esc(kindOf(c.src)) + (c._new ? " · new" : "") + "</small></span>");
    }).join("");
    var mu = D.music.map(function (s, i) {
      return row(D.music, i, '<span class="md-th md-note">♪</span><span class="md-main"><input class="md-t" data-l="music" data-f="t" value="' + esc(s.t) + '" placeholder="Song title" aria-label="Song title">' +
        '<input class="md-a" data-l="music" data-f="a" value="' + esc(s.a) + '" placeholder="Language" aria-label="Language"><small>' + esc(s.f) + (s._new ? " · new" : "") + "</small></span>");
    }).join("");
    box.innerHTML =
      '<div class="md-grid">' +
      '<section class="nx-sec md-card" data-l="spotlight"><div class="md-h"><h3>GSL Spotlight videos</h3><span>' + D.spotlight.length + ' clips · top plays first</span></div>' +
      '<div class="md-add"><input class="md-link" placeholder="Paste a YouTube, Vimeo, TikTok, Facebook or .mp4 link" aria-label="Video link"><button type="button" class="btn ghost md-addl">Add link</button>' +
      '<label class="btn ghost md-up md-upv">Upload video<input type="file" accept="video/*" hidden></label></div>' +
      '<small class="md-hint">Uploaded videos: up to ' + D.lim.clip_mb + ' MB (about 10–30 seconds of phone video). After you choose one, the iPhone may take a minute to prepare it. ' +
      '<b>Long videos:</b> put them on YouTube (Shorts) and use Add link: they play best on every phone and count as YouTube views.</small>' +
      '<ol class="md-list">' + sp + "</ol></section>" +
      '<section class="nx-sec md-card" data-l="music"><div class="md-h"><h3>Music player songs</h3><span>' + D.music.length + ' built-in songs</span></div>' +
      '<div class="md-add"><label class="btn ghost md-up">Upload MP3<input type="file" accept="audio/mpeg,.mp3" hidden></label></div>' +
      '<small class="md-hint">MP3 up to ' + D.lim.song_mb + ' MB. Set the title and language visitors see.</small>' +
      '<ol class="md-list">' + mu + "</ol></section></div>" +
      '<div class="md-bar"><div class="md-prog" hidden><i></i><span></span></div><p class="md-out" hidden></p>' +
      '<button type="button" class="btn md-pub"' + (D.dirty ? "" : " disabled") + '>Publish to website</button>' +
      '<button type="button" class="btn ghost md-undo"' + (D.dirty ? "" : " hidden") + '>Undo changes</button></div>';
    if (D.dirty) dirty();
    else if (D.note) { say(D.note, true); D.note = ""; }
  }

  function move(list, i, d) { var j = i + d; if (j < 0 || j >= list.length) return; var t = list[i]; list[i] = list[j]; list[j] = t; dirty(); draw(); }
  box.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    var sec = b.closest(".md-card"), li = b.closest(".md-row"), L = sec ? D[sec.getAttribute("data-l")] : null;
    if (li && L) {
      var i = +li.getAttribute("data-i"), a = b.getAttribute("data-a");
      if (a === "up") move(L, i, -1); else if (a === "dn") move(L, i, 1);
      else if (a === "rm" && L.length > 1 && confirm('Remove "' + (L[i].t || L[i].src || L[i].f) + '"? It goes off the website when you press Publish.')) { L.splice(i, 1); dirty(); draw(); }
      return;
    }
    if (b.classList.contains("md-addl")) {
      var inp = sec.querySelector(".md-link"), v = inp.value.trim();
      if (!v) return;
      var y = ytId(v);
      if (!y && !/^https:\/\/\S+$/.test(v)) { say("Paste a full link that starts with https://", false); return; }
      D.spotlight.unshift({ src: y || v, t: "", _new: 1 }); dirty(); draw(); return;
    }
    if (b.classList.contains("md-undo")) { if (confirm("Undo all changes since the last Publish?")) load(); return; }
    if (b.classList.contains("md-pub")) publish(b);
  });
  box.addEventListener("input", function (e) {
    var t = e.target, l = t.getAttribute("data-l"); if (!l) return;
    var li = t.closest(".md-row"); D[l][+li.getAttribute("data-i")][t.getAttribute("data-f")] = t.value; if (!D.dirty) dirty();
  });
  var waitT = 0;
  box.addEventListener("click", function (e) {
    if (!e.target.closest(".md-upv")) return;
    say("Choose your video. After you pick it, the phone prepares it (this can take a minute for longer videos) and then the upload starts here.", null);
    clearTimeout(waitT);
    waitT = setTimeout(function () {
      var o = box.querySelector(".md-out"), pr = box.querySelector(".md-prog");
      if (o && /^Choose your video/.test(o.textContent) && pr && pr.hidden)
        say("Still waiting for the phone. If nothing happens, the video may be too long: try a shorter clip, or put it on YouTube and use Add link.", false);
    }, 90000);
  }, true);
  box.addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target.classList.contains("md-link")) { e.preventDefault(); box.querySelector(".md-addl").click(); } });
  box.addEventListener("change", function (e) {
    var t = e.target; if (t.type !== "file" || !t.files[0]) return;
    clearTimeout(waitT);
    var f = t.files[0], music = t.closest(".md-card").getAttribute("data-l") === "music", lim = (music ? D.lim.song_mb : D.lim.clip_mb) * 1048576;
    t.value = "";
    if (f.size > lim) {
      say("This " + (music ? "song" : "video") + " is " + (f.size / 1048576).toFixed(0) + " MB; the limit is " + lim / 1048576 + " MB." +
        (music ? "" : " Try a shorter clip, or upload it to YouTube and paste the link with Add link."), false); return;
    }
    upload(f, music);
  });

  function upload(f, music) {
    var pr = box.querySelector(".md-prog"), bar = pr.querySelector("i"), lab = pr.querySelector("span");
    pr.hidden = false; bar.style.width = "0"; lab.textContent = "Uploading " + f.name + "…"; say("", null);
    var x = new XMLHttpRequest();
    x.open("POST", API + "/nexus/media/upload?kind=" + (music ? "music" : "clip") + "&name=" + encodeURIComponent(f.name));
    x.withCredentials = true; x.setRequestHeader("Content-Type", "application/octet-stream");
    x.upload.onprogress = function (ev) { if (ev.lengthComputable) { var p = Math.round(ev.loaded / ev.total * 100); bar.style.width = p + "%"; lab.textContent = "Uploading " + f.name + " · " + p + "%" + (p === 100 ? " · saving…" : ""); } };
    x.onload = function () {
      var j = {}; try { j = JSON.parse(x.responseText); } catch (e) {}
      pr.hidden = true;
      if (x.status !== 200 || !j.ok) { say((j.detail || "Upload failed.") + "", false); return; }
      D.blobs = D.blobs.filter(function (b) { return b.path !== j.path; }); D.blobs.push({ path: j.path, sha: j.sha });
      if (music) {
        var base = f.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim();
        D.music = D.music.filter(function (s) { return s.f !== j.file; }); D.music.push({ f: j.file, t: base, a: "", _new: 1 });
      } else {
        D.spotlight = D.spotlight.filter(function (c) { return c.src !== "clips/" + j.file; }); D.spotlight.unshift({ src: "clips/" + j.file, t: f.name.replace(/\.[^.]+$/, ""), _new: 1 });
      }
      dirty(); draw(); say("Uploaded " + j.file + " (" + j.mb + " MB). Check the title, then press Publish.", null);
    };
    x.timeout = 300000;
    x.onerror = function () { pr.hidden = true; say("Upload failed (connection). Check your internet and try again, or use a shorter clip.", false); };
    x.ontimeout = function () { pr.hidden = true; say("The upload took too long. Try a shorter clip, or put the video on YouTube and use Add link.", false); };
    x.send(f);
  }

  function publish(b) {
    if (!confirm("Publish these changes to the website now? Visitors see them in about a minute.")) return;
    b.disabled = true; say("Publishing…", null);
    api("/nexus/media/publish", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ spotlight: D.spotlight.map(function (c) { return { src: c.src, t: c.t }; }), music: D.music.map(function (s) { return { f: s.f, t: s.t, a: s.a }; }), blobs: D.blobs }) })
      .then(function (j) {
        if (!j.ok) { b.disabled = false; say(j.detail || "Could not publish just now.", false); return; }
        D.dirty = false;
        D.note = j.changed ? "Published: " + j.clips + " clips, " + j.songs + " songs" + (j.removed ? ", " + j.removed + " old file(s) removed" : "") + ". The website updates in about a minute." : "Nothing had changed.";
        load();
      });
  }

  window.addEventListener("beforeunload", function (e) { if (D.dirty) { e.preventDefault(); e.returnValue = ""; } });
  document.addEventListener("nx-owner", function () { if (!started) { started = true; load(); } });
})();
