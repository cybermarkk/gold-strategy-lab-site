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
    var p = location.pathname, lang = (p.match(/^\/([a-z]{2})\//) || [])[1];
    if (/\/pricing\.html$/.test(p)) { location.replace(lang ? "/" + lang + "/" : "/"); return; }
    if (/\/account\.html$/.test(p) && (q.has("buy") || q.has("offer"))) location.replace(p);
  } catch (e) {}
})();
