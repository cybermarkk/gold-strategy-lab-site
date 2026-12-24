/* Google Play version: Google's payments policy does not allow selling our digital plans inside a Play app with
   another payment system. When the site is opened from the Play app (Trusted Web Activity: start URL ?source=play,
   or the android-app:// referrer of our Play apps: AI Inspector Studio
   com.goldstrategyinspector.app, AI Repair Studio com.goldstrategyinspector.repair), every buy button, price list and checkout is hidden for that app session.
   The website in a normal browser is not affected. sessionStorage is per tab, so Chrome tabs stay normal. */
(function () {
  try {
    var q = new URLSearchParams(location.search), r = document.referrer || "";
    if (q.get("source") === "play" || /^android-app:\/\/com\.goldstrategyinspector\./.test(r)) sessionStorage.setItem("gsl_play", "1");
    if (sessionStorage.getItem("gsl_play") !== "1") return;
    var d = document.documentElement; d.classList.add("gsl-play");
    /* App mode: inside the Play apps the site looks and works like a phone app (app bar on top, tabs at the bottom,
       no website menu, ribbon, side tabs, footer or tap sparkle). Which app it is comes from the referrer or the start page. */
    var who = sessionStorage.getItem("gsl_app");
    if (!who) { who = /\.repair/.test(r) || /\/repair\.html$/.test(location.pathname) ? "repair" : "inspect"; sessionStorage.setItem("gsl_app", who); }
    d.classList.add("gsl-app"); d.setAttribute("data-app", who);
    var tabs = who === "repair"
      ? [["repair", "Repair", "/repair.html"], ["inspect", "Inspect", "/audit.html"], ["tools", "Tools", "/gold-calculators.html"], ["news", "News", "/market-news.html"], ["me", "Account", "/account.html"]]
      : [["inspect", "Inspect", "/audit.html"], ["repair", "Repair", "/repair.html"], ["tools", "Tools", "/gold-calculators.html"], ["news", "News", "/market-news.html"], ["me", "Account", "/account.html"]];
    var ic = { inspect: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>', repair: '<path d="M14.5 5.5a4 4 0 0 0-5 5L4 16l4 4 5.5-5.5a4 4 0 0 0 5-5l-2.5 2.5-2.5-.5-.5-2.5z"/>',
      tools: '<rect x="5" y="3.5" width="14" height="17" rx="2.5"/><path d="M8.5 7.5h7M8.5 12h1.5m3 0h2.5M8.5 16h1.5m3 0h2.5"/>', news: '<path d="M4 5.5h13v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M17 9.5h3v9a2 2 0 0 1-2 2M7.5 9h6M7.5 12.5h6M7.5 16h4"/>',
      me: '<circle cx="12" cy="8.5" r="4"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>' };
    var here = location.pathname.replace(/^\/[a-z]{2}\//, "/");
    function build() {
      if (document.querySelector(".app-nav")) return;
      var name = who === "repair" ? "AI Repair" : "AI Inspect", cur = tabs.filter(function (t) { return here === t[2]; })[0];
      var bar = document.createElement("div"); bar.className = "app-bar";
      bar.innerHTML = (cur && cur[2] === tabs[0][2] ? "" : '<button type="button" class="app-back" aria-label="Back">&#8249;</button>') +
        '<img src="/assets/brand-mark.png" alt="" width="28" height="28"><b>' + name + '</b><span>' + (cur ? cur[1] : "Gold Strategy Lab") + "</span>";
      var nav = document.createElement("nav"); nav.className = "app-nav"; nav.setAttribute("aria-label", name);
      nav.innerHTML = tabs.map(function (t) { return '<a href="' + t[2] + '"' + (cur === t ? ' class="on" aria-current="page"' : "") + '><svg viewBox="0 0 24 24" aria-hidden="true">' + ic[t[0]] + "</svg><span>" + t[1] + "</span></a>"; }).join("");
      document.body.insertBefore(bar, document.body.firstChild); document.body.appendChild(nav);
      var bk = bar.querySelector(".app-back"); if (bk) bk.addEventListener("click", function () { if (history.length > 1) history.back(); else location.href = tabs[0][2]; });
    }
    if (document.body) build(); else document.addEventListener("DOMContentLoaded", build);
    var p = location.pathname, lang = (p.match(/^\/([a-z]{2})\//) || [])[1];
    if (/\/pricing\.html$/.test(p)) { location.replace(lang ? "/" + lang + "/" : "/"); return; }
    if (/\/account\.html$/.test(p) && (q.has("buy") || q.has("offer"))) location.replace(p);
  } catch (e) {}
})();
