/* Website assistant widget. Sends the conversation to our own chat API; no keys here. */
(function () {
  var s = document.currentScript, API = s && s.getAttribute("data-api");
  if (!API) return;
  var hist = [], busy = false;
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; }
  var btn = el("button", "cb-fab"); btn.type = "button"; btn.setAttribute("aria-label", "Open chat assistant");
  btn.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1.1-4.3A8 8 0 1 1 21 12z"/><path d="M8.5 11h7M8.5 14h4.5"/></svg><span>Ask us</span>';
  var box = el("div", "cb-box"); box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "Gold Strategy Lab assistant"); box.hidden = true;
  var head = el("div", "cb-head"), ttl = el("div", "cb-ttl"); ttl.innerHTML = "<b>Gold Strategy Lab</b><small>AI assistant</small>";
  var x = el("button", "cb-x", "\u00d7"); x.type = "button"; x.setAttribute("aria-label", "Close chat");
  head.appendChild(ttl); head.appendChild(x);
  var log = el("div", "cb-log"); log.setAttribute("aria-live", "polite");
  var sug = el("div", "cb-sug");
  var form = el("form", "cb-form"), inp = el("input"); inp.type = "text"; inp.maxLength = 600; inp.placeholder = "Ask about the inspector, scripts, pricing..."; inp.setAttribute("aria-label", "Your question");
  var send = el("button", "cb-send", "Send"); send.type = "submit"; form.appendChild(inp); form.appendChild(send);
  var note = el("div", "cb-note", "AI assistant. It can make mistakes and gives no trading advice. Never share passwords or keys.");
  [head, log, sug, form, note].forEach(function (n) { box.appendChild(n); });
  function add(role, text) { var m = el("div", "cb-m " + role, text); log.appendChild(m); log.scrollTop = log.scrollHeight; return m; }
  function open() { box.hidden = false; btn.classList.add("on"); if (!log.children.length) { add("bot", "Hi! I can answer questions about the Gold Strategy Lab inspector, our TradingView scripts, pricing and how the audit works."); ["What does the inspector check?", "Is it free?", "How do I audit my script?"].forEach(function (q) { var c = el("button", "cb-chip", q); c.type = "button"; c.onclick = function () { ask(q); }; sug.appendChild(c); }); } inp.focus(); }
  function close() { box.hidden = true; btn.classList.remove("on"); btn.focus(); }
  btn.onclick = function () { box.hidden ? open() : close(); }; x.onclick = close;
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !box.hidden) close(); });
  function ask(q) {
    q = (q || "").trim(); if (!q || busy) return;
    busy = true; send.disabled = true; sug.style.display = "none"; inp.value = "";
    add("me", q); hist.push({role: "user", content: q}); hist = hist.slice(-12);
    var wait = add("bot typing", "Thinking...");
    var ctl = new AbortController(), to = setTimeout(function () { ctl.abort(); }, 60000);
    fetch(API.replace(/\/$/, "") + "/chat", {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify({messages: hist}), signal: ctl.signal})
      .then(function (r) { return r.json().then(function (j) { return {ok: r.ok, j: j}; }); })
      .then(function (o) { var a = (o.j && (o.j.answer || o.j.error)) || "Sorry, something went wrong."; wait.className = "cb-m bot"; wait.textContent = a; if (o.j && o.j.answer) hist.push({role: "assistant", content: a}); })
      .catch(function () { wait.className = "cb-m bot"; wait.textContent = "The assistant is offline right now. Please use the Contact page."; })
      .then(function () { clearTimeout(to); busy = false; send.disabled = false; log.scrollTop = log.scrollHeight; inp.focus(); });
  }
  form.onsubmit = function (e) { e.preventDefault(); ask(inp.value); };
  document.body.appendChild(btn); document.body.appendChild(box);
})();
