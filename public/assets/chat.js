/* Website quick-answers widget. Free FAQ bot: runs entirely in the browser, no server, no AI, no keys.
   Answers are written from our own pages. Nothing the visitor types leaves the page. */
(function () {
  var TV = "https://www.tradingview.com/u/markdemillionairex/";
  // Each entry: k = keyword phrases, a = answer, l = optional links [label, href]
  var KB = [
    {k: ["repair", "fix my code", "fix my script", "fix code", "repair studio", "python", "java", "mql", "mql4", "mql5", "metatrader", "javascript", "expert advisor", "correct my code"],
     a: "AI Repair Studio scans Pine Script, Python, Java, MQL5/MQL4 and JavaScript code. Every problem is shown with its line number and a preview of the fix. Free: scan and preview. Plus and Premium: apply the fixes you choose, see a line-by-line comparison, get the repaired code checked again and download it. Your trading logic (entries, exits, stops, sizing) is never changed unless you tick that fix. Fixes are rule-based for now.",
     l: [["Open AI Repair Studio", "/repair.html"], ["See plans", "pricing.html"]]},
    {k: ["what does the inspector", "what does it check", "what do you check", "what is the inspector", "what is this", "what is gold strategy lab", "what do you do", "what is it", "inspector", "tools", "features", "audit lab", "what can it do"],
     a: "The inspector audits TradingView Pine Script (v5 and v6) and trade exports. It checks the code for look-ahead and repainting risks, reviews strategy logic (orders, exits, sizing, alerts), analyses your trade statistics, compares two versions and produces a PDF or Excel report. Every finding is tied to a line and a rule, and your code is never modified.",
     l: [["All features", "features.html"], ["Open the inspector", "/audit.html"]]},
    {k: ["free", "cost", "price", "pricing", "how much", "pay", "paid", "plan", "subscription", "fee", "charge", "money", "beta", "premium"],
     a: "There is a free plan: Pine code audit, integrity and strategy checks and performance metrics, with no sign-up needed. Plus ($19/month) adds the Strategy Health Score, reliability checks and PDF/Excel reports. Premium ($49/month) adds version comparison and a score-history dashboard. One-off audit reports and expert services are also available. Pay with PayPal, Visa, Mastercard, Binance Pay or GCash.",
     l: [["Pricing", "pricing.html"]]},
    {k: ["how do i audit", "how to audit", "how do i use", "how to use", "get started", "start", "upload", "steps", "how it works", "how does it work", "tutorial", "guide", "first script", "run"],
     a: "1) Open the inspector in your browser (no account or install). 2) Upload your .pine or .txt Pine Script. 3) Review the findings: each has a rule id, line number, certainty level and recommendation. 4) Optionally upload your TradingView \u201cList of trades\u201d export and set your market profile and costs. 5) Download the PDF or Excel report.",
     l: [["How it works", "how-it-works.html"], ["Open the inspector", "/audit.html"]]},
    {k: ["repaint", "repainting", "look-ahead", "lookahead", "look ahead", "request.security", "integrity", "future leak", "offset", "realtime", "pivot"],
     a: "The integrity analyzer flags look-ahead and repainting risks: request.security with and without offsets, lookahead_on misuse, realtime-only logic in trading code, timenow, negative plot offsets and unconfirmed pivots. Safe patterns are reported as information, not as problems.",
     l: [["Features", "features.html"]]},
    {k: ["trade export", "list of trades", "performance", "drawdown", "win rate", "profit factor", "csv", "excel file", "statistics", "stats", "backtest results", "net profit", "monthly"],
     a: "Export \u201cList of trades\u201d from TradingView\u2019s Strategy Tester and upload it (a simple CSV/Excel file also works). You get net profit, win rate, profit factor, average trade, drawdown on closed trades and monthly results, with costs and slippage you control. At least 30 trades are needed before a performance rating is given. Drawdown is measured on closed trades, so it is usually lower than TradingView\u2019s intrabar figure.",
     l: [["How it works", "how-it-works.html"]]},
    {k: ["xauusd", "gold analysis", "session", "sessions", "london", "new york", "asia", "killzone", "gold only", "other markets", "forex", "crypto", "stocks", "market"],
     a: "The XAUUSD analysis shows results by session (Asia, London, New York), timeframe and entry engine, plus market exposure. It is applied to gold only. Other markets (forex, indices, stocks, crypto, futures) are supported with no gold assumptions: you set the instrument, sessions, costs and contract details.",
     l: [["Features", "features.html"]]},
    {k: ["report", "pdf", "download", "export report", "manifest", "hash", "sha", "reproducible", "reproduce"],
     a: "You can download a PDF or Excel audit report. It carries the file SHA-256 hash, the ruleset version, every finding with its line, certainty and recommendation, and a manifest, so anyone can reproduce your result.",
     l: [["How it works", "how-it-works.html"]]},
    {k: ["compare", "comparison", "two versions", "version comparison", "side by side", "diff"],
     a: "Version comparison lets you load two script versions or two result sets and see what changed in the findings and in the statistics.",
     l: [["Features", "features.html"]]},
    {k: ["scripts", "script", "strategies", "indicators", "published", "tradingview", "what do you sell", "products", "your strategies", "gold strategy", "list of scripts"],
     a: "We publish seven gold-focused tools on TradingView. Strategies: Aurum Matrix 20 (Vol2.0 and the original), XAUUSD Adaptive Machine Learning 5 Day Strategy k-NN v2.6 and XAUUSD Smart Entry Zones Strategy. Indicators: Karat Liquidity Map, 79Au Gold Heat Clock and XAUUSD Smart Entry Zones. They are analysis tools, not advice or signals.",
     l: [["Scripts page", "scripts.html"], ["TradingView profile", TV]]},
    {k: ["aurum", "matrix", "20 engine", "20-engine", "vol2", "invite", "invite-only", "access"],
     a: "Aurum Matrix 20 is a gold (XAUUSD) strategy that runs up to 20 entry models side by side from one account. Signals are checked against the daily trend, trades are sized from a fixed percentage risk, and exits aim at validated levels. The Vol2.0 version is invite-only on TradingView; the original has a stop loss and a 2R target on every trade.",
     l: [["Scripts page", "scripts.html"], ["Contact", "contact.html"]]},
    {k: ["knn", "k-nn", "nearest", "machine learning", "5 day", "weekday", "adaptive"],
     a: "XAUUSD Adaptive Machine Learning 5 Day Strategy k-NN v2.6 is a multi-session gold strategy with a separate plan for each weekday, Smart Money Concepts and market-structure analysis, and an adaptive k-nearest-neighbours score. It is built mainly for the 1H chart, with 15M and 30M support.",
     l: [["Scripts page", "scripts.html"]]},
    {k: ["smart entry", "entry zones", "market trap", "trap", "layers", "displacement", "liquidity sweep"],
     a: "XAUUSD Smart Entry Zones comes as a strategy and an indicator. The strategy is a multi-layer testing framework for gold with six independent entry models, plus a Market Trap Detector that marks ten kinds of trap. The indicator combines Smart Money and ICT concepts: fair value gaps, displacement, market structure, liquidity sweeps and volatility-based trade management.",
     l: [["Scripts page", "scripts.html"]]},
    {k: ["karat", "liquidity map", "liquidity", "stop orders", "levels"],
     a: "Karat Liquidity Map draws the levels where stop orders tend to gather on gold, ranks them by importance and marks when price sweeps one and closes back. It is a context tool, not a signal.",
     l: [["Scripts page", "scripts.html"]]},
    {k: ["heat clock", "79au", "volatility clock", "hourly", "hour", "24-hour", "heat"],
     a: "79Au Gold Heat Clock is a 24-hour volatility clock for XAUUSD. It turns gold\u2019s hourly history on your own chart into colour-coded tiles showing how far, and in which direction, gold usually moves each hour.",
     l: [["Scripts page", "scripts.html"]]},
    {k: ["privacy", "private", "safe", "secure", "security", "stored", "store", "my code", "source code", "data", "files", "uploaded", "delete", "gdpr", "cookies", "tracking"],
     a: "Uploaded files are processed in memory to produce your results and are not stored; your source code is never modified. The website uses no advertising or tracking cookies. This chat runs in your browser and sends nothing anywhere. Please don\u2019t upload anything you aren\u2019t allowed to share.",
     l: [["Privacy notice", "privacy.html"]]},
    {k: ["account", "sign up", "signup", "sign in", "login", "log in", "register", "google", "password", "watchlist"],
     a: "No account is needed to use the inspector. Optional member accounts (sign-in with Google) can save audit summaries and a watchlist. We never receive your password, and you can delete saved data from the \u201cMy account\u201d tab.",
     l: [["Privacy notice", "privacy.html"], ["Open the inspector", "/audit.html"]]},
    {k: ["pine", "pine script", "v5", "v6", "version 5", "version 6", "library", "libraries", ".pine", "txt", "supported"],
     a: "The inspector reads Pine Script v5 and v6 indicators, strategies and libraries from .pine or .txt files. It checks version and declaration, bracket balance, deprecated or invalid names, unused inputs and unsupported constructs. Unsupported features are listed, never silently skipped.",
     l: [["Features", "features.html"]]},
    {k: ["confirmed", "potential", "unsupported", "info", "labels", "labelled", "labeled", "certainty", "false positive", "false alarm", "findings", "rule id"],
     a: "Findings are labelled so you can tell a proven defect from a warning. Confirmed: a defect the code itself proves. Potential: risky depending on context, so review it. Info: a safe pattern or note. Unsupported: a feature the inspector cannot analyse, listed so you know what was not checked.",
     l: [["Features", "features.html"]]},
    {k: ["accurate", "accuracy", "limits", "limitation", "compiler", "replace", "reliable", "wrong", "mistake", "miss"],
     a: "The inspector uses static rules: it reads code but does not run it. It may miss problems or flag ones that aren\u2019t real, and it does not replace the TradingView compiler, your own testing or forward testing.",
     l: [["How it works", "how-it-works.html"]]},
    {k: ["profitable", "profit", "will it make", "make money", "win", "buy", "sell", "signal", "signals", "should i", "best strategy", "advice", "recommend", "invest", "guarantee", "financial advice", "which one"],
     a: "Sorry, I can\u2019t give trading or investment advice, signals or profit promises. Backtests are historical and don\u2019t show a strategy is or will be profitable, and trading carries a high risk of loss. I can explain what our tools do and how the audit works.",
     l: [["Risk disclaimer", "disclaimer.html"]]},
    {k: ["contact", "support", "help", "email", "whatsapp", "telegram", "message", "reach", "bug", "report a bug", "feedback", "talk to", "human", "person", "owner", "who made", "who are you", "who built", "founder", "author"],
     a: "You can reach us through the Contact page (email, WhatsApp and social channels), or message us on TradingView. For a bug, tell us which tool you used and what you expected.",
     l: [["Contact", "contact.html"], ["TradingView profile", TV]]},
    {k: ["affiliated", "affiliation", "endorsed", "official", "tradingview inc", "broker", "regulated", "company"],
     a: "Gold Strategy Lab is independent. It is not affiliated with, endorsed by or sponsored by TradingView, Inc., and it is not a broker or an adviser.",
     l: [["Risk disclaimer", "disclaimer.html"]]},
    {k: ["hello", "hi", "hey", "good morning", "good evening", "thanks", "thank you", "ok", "okay", "great", "cool"],
     a: "Hi! Ask me about the inspector, our TradingView scripts, pricing or how the audit works.", l: []}
  ];
  // Google Play app: no prices or buy links in answers (Play payments policy), see assets/play.js
  if (document.documentElement.classList.contains("gsl-play")) KB.forEach(function (e) {
    if (e.k.indexOf("pricing") >= 0) { e.a = "Plans cannot be bought in this app. If you already have a plan, sign in with the same Google account to use it."; e.l = [["My account", "account.html"]]; }
    e.l = (e.l || []).filter(function (x) { return x[1].indexOf("pricing") < 0; });
  });
  function norm(t) { return (" " + t.toLowerCase().replace(/[^a-z0-9.+\-\s]/g, " ").replace(/\s+/g, " ") + " "); }
  function best(q) {
    var t = norm(q), words = t.trim().split(" "), top = null, ts = 0;
    KB.forEach(function (e) {
      var s = 0;
      e.k.forEach(function (p) {
        if (p.indexOf(" ") > -1 || p.length > 5) { if (t.indexOf(p) > -1) s += p.length + 4; }
        else if (words.indexOf(p) > -1) s += p.length + 2;
      });
      if (s > ts) { ts = s; top = e; }
    });
    return ts >= 4 ? top : null;
  }
  var NO = "I\u2019m a quick-answers bot, so I may not have this one. Try one of these, or use the Contact page for a person.";
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; }
  var busy = false;
  var btn = el("button", "cb-fab"); btn.type = "button"; btn.setAttribute("aria-label", "Open quick answers");
  var MARK = '<img src="/assets/mark.svg" alt="" width="22" height="19">';
  btn.innerHTML = '<i class="cb-fab-mk">' + MARK + '</i><span>Ask us</span>' +
    '<svg class="cb-fab-x" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  var box = el("div", "cb-box"); box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "Gold Strategy Lab quick answers"); box.hidden = true;
  var head = el("div", "cb-head"), ttl = el("div", "cb-ttl");
  ttl.innerHTML = '<span class="cb-logo">' + MARK.replace('22" height="19"', '30" height="25"') + '</span>' +
    '<span class="cb-brand"><b>GOLD STRATEGY LAB<sup>\u2122</sup></b><small><i class="cb-dot"></i>Quick answers \u00b7 instant replies</small></span>';
  var x = el("button", "cb-x"); x.type = "button"; x.setAttribute("aria-label", "Close chat");
  x.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  head.appendChild(ttl); head.appendChild(x);
  var log = el("div", "cb-log"); log.setAttribute("aria-live", "polite");
  var sug = el("div", "cb-sug");
  var form = el("form", "cb-form"), inp = el("input"); inp.type = "text"; inp.maxLength = 300; inp.placeholder = "Ask about the inspector, scripts, pricing..."; inp.setAttribute("aria-label", "Your question");
  var send = el("button", "cb-send"); send.type = "submit"; send.setAttribute("aria-label", "Send");
  send.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg>'; form.appendChild(inp); form.appendChild(send);
  var note = el("div", "cb-note");
  note.innerHTML = '<span>Automatic answers from our website. Not an AI, no trading advice. Nothing you type leaves this page unless you press \u201cSend to our team\u201d.</span>' +
    '<span class="cb-human">Need a person? <button type="button" class="cb-ask-team">Ask our team</button> \u00b7 ' +
    '<a href="mailto:support@goldstrategyinspector.com">E-mail</a> \u00b7 ' +
    '<a href="https://wa.me/639205464715" target="_blank" rel="noopener noreferrer">WhatsApp</a></span>';
  [head, log, sug, form, note].forEach(function (n) { box.appendChild(n); });
  function add(role, text, links) {
    var cls = role.replace(/\bbot\b/, "is-bot").replace(/\bme\b/, "is-me");
    var row = el("div", "cb-row " + cls), m = el("div", "cb-m " + cls, text);
    if (/bot/.test(role)) { var av = el("span", "cb-av"); av.innerHTML = MARK.replace('22" height="19"', '16" height="14"'); row.appendChild(av); }
    if (/typing/.test(role)) m.innerHTML = '<i></i><i></i><i></i>';
    row.appendChild(m);
    if (links && links.length) { var r = el("div", "cb-links"); links.forEach(function (l) { var a = el("a", "cb-l", l[0] + " \u2192"); a.href = l[1]; if (/^https?:/.test(l[1])) { a.target = "_blank"; a.rel = "noopener noreferrer"; } r.appendChild(a); }); m.appendChild(r); }
    log.appendChild(row); log.scrollTop = log.scrollHeight; return row;
  }
  var CHIPS = ["What does the inspector check?", "Is it free?", "How do I audit my script?", "Which scripts do you have?"];
  function chips(list) { sug.innerHTML = '<div class="cb-sug-h">Popular questions</div>'; sug.style.display = ""; list.forEach(function (q) { var c = el("button", "cb-chip", q); c.type = "button"; c.onclick = function () { ask(q); }; sug.appendChild(c); }); }
  function open() { box.hidden = false; btn.classList.add("on"); if (!log.children.length) { add("bot", "Hi! I can answer questions about the Gold Strategy Lab inspector, our TradingView scripts, pricing and how the audit works."); chips(CHIPS); } inp.focus(); }
  function close() { box.hidden = true; btn.classList.remove("on"); btn.focus(); }
  btn.onclick = function () { box.hidden ? open() : close(); }; x.onclick = close;
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !box.hidden) close(); });
  function ask(q) {
    q = (q || "").trim(); if (!q || busy) return;
    busy = true; send.disabled = true; sug.style.display = "none"; inp.value = "";
    add("me", q);
    var wait = add("bot typing", "");
    setTimeout(function () {
      var e = best(q); wait.remove();
      if (e) add("bot", e.a, e.l); else { var r = add("bot", NO_TEAM); handBtn(r, q); chips(CHIPS); }
      busy = false; send.disabled = false; inp.focus();
    }, 350);
  }
  form.onsubmit = function (e) { e.preventDefault(); ask(inp.value); };

  /* ---- handoff: a question the bot can't answer goes to the team (GSL NEXUS inbox, reply from support@) ---- */
  var API = "https://api.goldstrategyinspector.com", NO_TEAM = "I don\u2019t have a ready answer for that one. Our team can answer it personally: send it to us and we\u2019ll reply by e-mail.";
  function handBtn(row, q) {
    var b = el("button", "cb-hand", "Send this question to our team \u2192"); b.type = "button";
    b.onclick = function () { b.remove(); teamForm(q); };
    row.querySelector(".cb-m").appendChild(b);
  }
  function teamForm(q) {
    if (log.querySelector(".cb-team")) { log.querySelector(".cb-team textarea").focus(); return; }
    sug.style.display = "none";
    var card = el("form", "cb-team");
    card.innerHTML = '<div class="cb-team-h">Ask our team</div>' +
      '<label>Your question<textarea maxlength="2000" rows="3" required></textarea></label>' +
      '<label>Your e-mail <em>(we reply here)</em><input type="email" maxlength="254" required placeholder="you@example.com" autocomplete="email"></label>' +
      '<label>Name <em>(optional)</em><input type="text" maxlength="80" autocomplete="name"></label>' +
      '<input class="cb-hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      '<div class="cb-team-row"><button type="submit" class="cb-team-go">Send to our team</button><button type="button" class="cb-team-no">Cancel</button></div>' +
      '<div class="cb-team-msg" aria-live="polite"></div>';
    var ta = card.querySelector("textarea"), f = card.querySelectorAll("input"), go = card.querySelector(".cb-team-go"), msg = card.querySelector(".cb-team-msg");
    ta.value = q || "";
    card.querySelector(".cb-team-no").onclick = function () { card.remove(); chips(CHIPS); };
    card.onsubmit = function (ev) {
      ev.preventDefault(); if (go.disabled) return;
      go.disabled = true; go.textContent = "Sending\u2026"; msg.textContent = "";
      fetch(API + "/help/ask", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: ta.value, email: f[0].value, name: f[1].value, website: f[2].value, page: location.pathname }) })
        .then(function (r) { return r.json().then(function (j) { return [r.ok, j]; }); })
        .then(function (x) {
          if (!x[0]) throw new Error((x[1] && x[1].detail) || "Something went wrong.");
          var mail = f[0].value; card.remove();
          add("bot", "Thank you! Your question is with our team. We\u2019ll reply to " + mail + " from support@goldstrategyinspector.com, usually within 24 hours.");
          chips(CHIPS);
        })
        .catch(function (err) { go.disabled = false; go.textContent = "Send to our team"; msg.textContent = (err && err.message) || "Could not send. Please e-mail support@goldstrategyinspector.com."; });
    };
    log.appendChild(card); log.scrollTop = log.scrollHeight; (ta.value ? f[0] : ta).focus();
  }
  note.querySelector(".cb-ask-team").onclick = function () { teamForm(""); };
  document.body.appendChild(btn); document.body.appendChild(box);
})();
