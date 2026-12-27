/* Header LIVE pill: green "LIVE" while the gold market is open; grey "CLOSED" on weekends, during the
   daily 17:00-18:00 New York break, on Christmas Day and New Year's Day. Spot gold: Sun 18:00 - Fri 17:00 New York. */
(function () {
  var pills = document.querySelectorAll(".lc-on");
  if (!pills.length) return;
  function tick() {
    var o = {};
    new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", weekday: "short", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", hour12: false })
      .formatToParts(new Date()).forEach(function (x) { o[x.type] = x.value; });
    var w = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(o.weekday), m = (+o.hour % 24) * 60 + (+o.minute);
    var hol = (o.month === "12" && o.day === "25") || (o.month === "1" && o.day === "1");
    var open = !hol && (w === 0 ? m >= 1080 : w === 5 ? m < 1020 : w === 6 ? false : (m < 1020 || m >= 1080));
    [].forEach.call(pills, function (e) {
      e.classList.toggle("off", !open);
      var b = e.querySelector("b"); if (b) b.textContent = open ? "LIVE" : "CLOSED";
      if (e.parentNode) e.parentNode.title = open ? "Gold market open: live" : "Gold market closed now: reopens at 6 PM New York time";
    });
  }
  tick(); setInterval(tick, 30000);
})();
