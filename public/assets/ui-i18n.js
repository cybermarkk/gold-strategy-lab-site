/* Translates the text that the studio scripts (audit.js, repair.js) write into the page, on translated pages only.
   window.GSL_UI is this language's word list, keyed by the English text (whitespace collapsed). Numbers are matched
   as {n}, so "3 fixes" and "12 fixes" share one entry. Code, file names and the server's own messages are left as
   they are. On English pages there is no list and this does nothing. */
(function () {
  var D = window.GSL_UI, P = [];
  if (!D) return;
  var NUM = /\d+(?:[.,]\d+)*/g;
  Object.keys(D).forEach(function (k) {   /* entries with {x}: free text such as a plan or file name */
    if (k.indexOf("{x}") < 0) return;
    var parts = k.split("{x}").map(function (p) { return p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\\\{n\\\}/g, "(\\d+(?:[.,]\\d+)*)"); });
    P.push([new RegExp("^" + parts.join("(.+?)") + "$"), D[k], k]);
  });
  var SKIP = { SCRIPT: 1, STYLE: 1, PRE: 1, CODE: 1, TEXTAREA: 1, KBD: 1 };
  function look(t) {
    if (D.hasOwnProperty(t)) return D[t];
    var nums = t.match(NUM);
    if (nums) {
      var k = t.replace(NUM, "{n}");
      if (D.hasOwnProperty(k)) { var i = 0; return D[k].replace(/\{n\}/g, function () { return nums[i++]; }); }
    }
    for (var j = 0; j < P.length; j++) {
      var m = t.match(P[j][0]);
      if (m) {
        var order = (P[j][2].match(/\{[xn]\}/g) || []), xs = [], ns = [];
        order.forEach(function (o, q) { (o === "{x}" ? xs : ns).push(m[q + 1]); });
        var a = 0, b = 0;
        return P[j][1].replace(/\{x\}/g, function () { return xs[a++]; }).replace(/\{n\}/g, function () { return ns[b++]; });
      }
    }
    return null;
  }
  function text(s) {
    var t = s.replace(/\s+/g, " ").trim();
    if (!t || !/[A-Za-z]{2}/.test(t)) return null;
    var v = look(t);
    if (v == null) return null;
    var lead = s.match(/^\s*/)[0], tail = s.match(/\s*$/)[0];
    if (/^[,.:;!?،۔।]/.test(v)) lead = "";   /* "Avanzada: …", not "Avanzada : …" */
    return lead + v + tail;
  }
  function skipped(el) {
    for (; el && el.nodeType === 1; el = el.parentNode) if (SKIP[el.tagName] || el.hasAttribute("data-no-tr")) return true;
    return false;
  }
  var ATTRS = ["placeholder", "title", "aria-label"];
  function run(node) {
    if (node.nodeType === 3) {
      if (node.parentNode && !skipped(node.parentNode)) { var v = text(node.nodeValue); if (v != null && v !== node.nodeValue) node.nodeValue = v; }
      return;
    }
    if (node.nodeType !== 1 || skipped(node)) return;
    ATTRS.forEach(function (a) { var o = node.getAttribute(a); if (o) { var v = text(o); if (v != null && v !== o) node.setAttribute(a, v); } });
    for (var c = node.firstChild; c; c = c.nextSibling) run(c);
  }
  function watch(root) {
    run(root);
    new MutationObserver(function (list) {
      list.forEach(function (m) {
        if (m.type === "characterData") run(m.target);
        else if (m.type === "attributes") run(m.target);
        else m.addedNodes.forEach(run);
      });
    }).observe(root, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }
  /* alert()/confirm() texts from the studio scripts */
  window.GSL_T = function (s) { var v = text(String(s)); return v == null ? s : v; };
  function start() { ["ia", "rs"].forEach(function (id) { var r = document.getElementById(id); if (r) watch(r); }); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
