/* Gold Strategy Lab: copyright year range. First published 2026.
   From 1 January (Manila time) the footer shows 2026-<this year> by itself. */
(function () {
  var y = new Date(Date.now() + 8 * 3600 * 1000).getUTCFullYear();
  if (y <= 2026) return;
  var t = "2026\u2013" + y, el = document.querySelectorAll(".cy");
  for (var i = 0; i < el.length; i++) el[i].textContent = t;
})();
