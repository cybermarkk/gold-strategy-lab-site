# Ready-to-paste posts: week 2

Three new articles are live on the site:

- https://www.goldstrategyinspector.com/convert-pine-script-v4-to-v5.html
- https://www.goldstrategyinspector.com/tradingview-alerts-alertcondition.html
- https://www.goldstrategyinspector.com/mql-expert-advisor-mistakes.html

Suggested order: one article per platform per few days, not all at once. Week 1 posts (posts-week-1.md) go first if you have not posted them yet.

---

## Medium (all 3)

Use **Stories → Import a story** and paste the article link, as in week 1. It keeps your site as the original for Google.
Tags: `TradingView`, `Pine Script`, `MetaTrader`, `Algorithmic Trading`, `Trading`.

## Dev.to (best fit: the v4 to v5 and MQL articles, they have the most code)

Create Post → paste the article text → ⚙ post options → **Canonical URL** = the article link.
Tags: v4 to v5: `pinescript`, `tradingview`, `programming`, `tutorial`. MQL: `mql5`, `trading`, `programming`, `cpp`.

---

## LinkedIn

### Post 1: Pine Script v4 to v5
Old TradingView script suddenly full of red errors?

It was almost certainly written for Pine v4. The 8 changes that break it:
1. study() became indicator()
2. sma(), rsi(), crossover() moved into ta.
3. security() became request.security()
4. input(type=...) became input.int(), input.float()...
5. transp= moved into color.new()
6. iff() was removed: use ? :
7. tostring, period, tickerid were renamed
8. Your own functions can clash with the new built-in names

A pure conversion gives the same trades. If your backtest changes, something other than a rename changed.

Full guide with code for each: https://www.goldstrategyinspector.com/convert-pine-script-v4-to-v5.html

#TradingView #PineScript #AlgoTrading

### Post 2: alerts
"The alert fired, but there is no arrow on my chart."

That is a signal that was true for a moment on the live candle and gone by the close. Two fixes: create the alert with "Once Per Bar Close", or build the condition with barstate.isconfirmed.

I wrote up alertcondition() vs alert(), placeholders, strategy alerts and webhook messages for bots:
https://www.goldstrategyinspector.com/tradingview-alerts-alertcondition.html

#TradingView #PineScript #TradingAlerts

### Post 3: MQL Expert Advisors
An EA can pass the Strategy Tester and still lose money live because of coding mistakes, not the idea.

7 checks before you go live:
1. Check every OrderSend / trade.Buy result
2. Never send an order without a stop
3. Don't compare prices with ==
4. Read signals from closed bars (bar 1, not bar 0)
5. No Sleep() in OnTick()
6. MQL5: create indicator handles once, in OnInit()
7. MQL4: use #property strict

Code for each: https://www.goldstrategyinspector.com/mql-expert-advisor-mistakes.html

#MetaTrader #MQL5 #MQL4 #AlgoTrading

---

## Reddit

Reddit removes self-promotion. Post to teach; the link goes at the end, once.

### r/TradingView or r/pinescript: v4 to v5
**Title:** Converting old Pine v4 scripts to v5: the 8 changes that break them (with code)

**Body:**
I keep seeing "my old script won't compile" posts, so here is the short list of what changed from v4 to v5:

1. `study()` → `indicator()`
2. `sma()`, `rsi()`, `crossover()` etc. → `ta.sma()`, `ta.rsi()`, `ta.crossover()`. Careful: if the script defines its own `sma()`, leave those calls alone.
3. `security()` → `request.security()`
4. `input(14, type=input.integer)` → `input.int(14)`
5. `transp=50` → `color=color.new(color.red, 50)`
6. `iff(a, b, c)` → `a ? b : c`
7. `tostring` → `str.tostring`, `period` → `timeframe.period`
8. For v6: `when=` is gone from strategy.entry/exit; use an `if` block. Bools can't be `na`.

Tip: note your Strategy Tester numbers before converting. A pure conversion gives identical trades, so any difference means something else changed.

While you're in there, `x == na` never works in any version: use `na(x)`.

I wrote it up with before/after code here if useful: https://www.goldstrategyinspector.com/convert-pine-script-v4-to-v5.html

### r/algotrading or r/Forex: MQL EAs
**Title:** 7 MQL4/MQL5 coding mistakes that only cost money live (not in the tester)

**Body:**
Things I see again and again in Expert Advisors:

1. **OrderSend result not checked.** Brokers reject orders (requote, margin, invalid stops). MQL4: ticket < 0 → print GetLastError(). MQL5: `if(!trade.Buy(...))` → print `trade.ResultRetcode()`.
2. **Orders with SL = 0.** One gap and the loss has no limit.
3. **Comparing prices with ==.** Doubles almost never match exactly. Use `MathAbs(a - b) < _Point / 2`.
4. **Signals from bar 0.** It is still forming; the signal can appear and vanish. Use bar 1 and act once per new bar.
5. **Sleep() in OnTick().** The EA is frozen, ticks are missed, and the tester doesn't show the cost.
6. **MQL5: iMA()/iRSI() called in OnTick().** Creates a new handle every tick. Create once in OnInit(), CopyBuffer() in OnTick(), IndicatorRelease() in OnDeinit().
7. **MQL4 without #property strict.** The old compiler mode hides mistakes.

Code examples for each: https://www.goldstrategyinspector.com/mql-expert-advisor-mistakes.html

---

## X (Twitter)

1. Old Pine Script won't compile? It's v4 code on v5. study()→indicator(), sma()→ta.sma(), security()→request.security(), transp→color.new(). Full list with code: https://www.goldstrategyinspector.com/convert-pine-script-v4-to-v5.html #PineScript #TradingView
2. "The alert fired but the arrow is gone." The signal was true mid-candle, then vanished. Fix: Once Per Bar Close, or barstate.isconfirmed in the condition. Guide: https://www.goldstrategyinspector.com/tradingview-alerts-alertcondition.html #TradingView
3. Your EA's biggest live risk might be one unchecked OrderSend(). 7 MQL4/MQL5 checks before going live: https://www.goldstrategyinspector.com/mql-expert-advisor-mistakes.html #MQL5 #MetaTrader #AlgoTrading

---

## Facebook groups (trading / TradingView / MT4 groups)

Use the LinkedIn text without the hashtags. Many groups only allow links in the comments: post the text, then put the link as the first comment. Check each group's rules first.
