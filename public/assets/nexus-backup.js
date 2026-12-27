/* GSL NEXUS > Owner tools > Database backup. The server e-mails a backup to the owner every night at 2 AM (Manila);
   here the owner can see the last one, download a backup now, or e-mail one now. Owner sign-in is checked by the API. */
(function () {
  var nx = document.getElementById("nx"), box = document.getElementById("nx-backup");
  if (!nx || !box) return;
  var API = nx.getAttribute("data-api"), started = false;
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function when(t) { var d = new Date(t * 1000); return d.toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }); }
  function out(t, ok) { var o = box.querySelector(".nx-out"); o.textContent = t; o.className = "nx-out " + (ok ? "nx-up" : "nx-down"); o.hidden = !t; }
  function load() {
    fetch(API + "/nexus/backup/status", { credentials: "include" }).then(function (r) { return r.json(); }).then(function (j) {
      var l = j.last, age = l ? (Date.now() / 1000 - l.t) / 3600 : 999;
      var rows = l && l.counts ? Object.keys(l.counts).map(function (k) { return k + " " + l.counts[k]; }).join(" · ") : "";
      box.innerHTML =
        '<p class="bk-st ' + (age < 30 ? "ok" : "warn") + '">' + (l ? "Last backup e-mailed <b>" + esc(when(l.t)) + "</b> · " + esc(l.mb) + " MB" : "No backup e-mailed yet. The first one goes tonight at 2 AM.") + "</p>" +
        (rows ? '<small class="bk-rows">Rows: ' + esc(rows) + "</small>" : "") +
        '<small class="bk-note">Every night at 2 AM (Manila) a backup goes to ' + esc(j.to || "the owner e-mail") + (j.email_ready ? "" : " <b>(e-mail is not set up on the server)</b>") +
        ". Keep those e-mails; they hold private data. The Google connection and phone-device keys are left out on purpose.</small>" +
        '<div class="bk-btns"><button type="button" class="btn ghost" data-a="dl">Download backup now</button><button type="button" class="btn ghost" data-a="em">E-mail a backup now</button></div><p class="nx-out" hidden></p>';
    }).catch(function () { box.innerHTML = '<p class="nx-banner bad">Could not load this section. Try Refresh.</p>'; });
  }
  box.addEventListener("click", function (e) {
    var b = e.target.closest("button[data-a]"); if (!b) return;
    b.disabled = true;
    if (b.getAttribute("data-a") === "dl") {
      out("Preparing the backup…", true);
      fetch(API + "/nexus/backup/download", { credentials: "include" }).then(function (r) {
        if (!r.ok) throw 0;
        var cd = r.headers.get("Content-Disposition") || "", m = /filename="([^"]+)"/.exec(cd);
        return r.blob().then(function (bl) { var a = document.createElement("a"); a.href = URL.createObjectURL(bl); a.download = m ? m[1] : "gsl-backup.json.gz"; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 2000); out("Downloaded " + a.download + " (" + (bl.size / 1048576).toFixed(2) + " MB). Keep it somewhere private.", true); });
      }).catch(function () { out("Could not download the backup just now.", false); }).then(function () { b.disabled = false; });
    } else {
      out("Sending…", true);
      fetch(API + "/nexus/backup/email", { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: "{}" })
        .then(function (r) { return r.json().then(function (j) { return [r.ok, j]; }); })
        .then(function (x) { out(x[0] ? x[1].text + " Check your Gmail." : (x[1].detail || "Could not send just now."), x[0]); b.disabled = false; if (x[0]) setTimeout(load, 1500); })
        .catch(function () { out("Could not send just now.", false); b.disabled = false; });
    }
  });
  document.addEventListener("nx-owner", function () { if (!started) { started = true; load(); } });
})();
