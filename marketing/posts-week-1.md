# Ready-to-paste posts: week 1

Three articles are live on the site:

- https://www.goldstrategyinspector.com/pine-script-lookahead-bias.html
- https://www.goldstrategyinspector.com/tradingview-backtest-misleading.html
- https://www.goldstrategyinspector.com/profit-factor-strategy-quality.html
- (hub) https://www.goldstrategyinspector.com/insights.html

Suggested order: one article per week on each platform, not all at once.

---

## Medium (all 3 articles)

Don't paste these by hand. Use Medium's import tool, which copies the article and sets the link back to your site automatically, so Google treats your site as the original:

1. medium.com → your profile picture → **Stories** → **Import a story**.
2. Paste the article link (one of the three above) → **Import** → check the formatting → **Publish**.
3. Tags: `TradingView`, `Pine Script`, `Algorithmic Trading`, `Backtesting`, `Trading`.

---

## Dev.to (all 3 articles)

Dev.to can also point back to your site:

1. dev.to → **Create Post**.
2. Paste the article text (copy it from the page on your site).
3. Click the **⚙ (post options)** icon next to Publish → **Canonical URL** → paste the article link on your site.
4. Tags (max 4): `tradingview`, `pinescript`, `trading`, `programming`.

Best first article for Dev.to: **Lookahead bias in Pine Script** (it has the most code).

---

## LinkedIn

### Post 1: lookahead bias

> Most "too good to be true" TradingView backtests have the same problem: lookahead bias.
>
> The strategy uses information on a historical bar that it could not have known at that moment. The usual culprit is one line:
>
> request.security(syminfo.tickerid, "D", close, lookahead = barmerge.lookahead_on)
>
> Without a [1] offset, every intraday bar sees that day's final close, including the bars at 01:00. The backtest is trading with tomorrow's newspaper.
>
> The fix is tiny: ask for close[1]. The backtest usually gets worse, and that is the point: the fixed result is the one you can compare with live trading.
>
> I wrote up the four most common causes (HTF data, back-dated pivots, same-bar fills, negative plot offsets) and how to spot them in five minutes:
> https://www.goldstrategyinspector.com/pine-script-lookahead-bias.html
>
> #TradingView #PineScript #AlgorithmicTrading #Backtesting

### Post 2: misleading backtests

> A TradingView backtest is a simulation, and its assumptions decide the result more often than the code does.
>
> Eight to check before trusting the numbers:
> 1. No commission and no slippage (the default for a new strategy)
> 2. No spread on forex, gold and CFDs
> 3. Guessing the price path inside each bar
> 4. Limit orders that fill on a touch
> 5. Filling at the signal bar's close
> 6. Heikin Ashi prices instead of real ones
> 7. Compounding into position sizes no market could absorb
> 8. Too few trades after too much optimisation
>
> Each one with the strategy() setting that fixes it:
> https://www.goldstrategyinspector.com/tradingview-backtest-misleading.html
>
> #TradingView #Backtesting #QuantTrading

### Post 3: profit factor

> Strategy A: profit factor 3.2 on 18 trades.
> Strategy B: profit factor 1.45 on 640 trades.
>
> Most people pick A. B is the far more informative result.
>
> Profit factor is just gross profit divided by gross loss. It doesn't know how many trades produced it, how deep the drawdown went, or whether three lucky trades did all the work.
>
> Quick test: remove the three best trades and recalculate. If the result turns negative, the "edge" was a few events.
>
> Five ways profit factor misleads, and the numbers to read next to it:
> https://www.goldstrategyinspector.com/profit-factor-strategy-quality.html
>
> #Trading #AlgorithmicTrading #RiskManagement

---

## Reddit

**Important:** r/algotrading and r/TradingView remove posts that look like advertising. Read each subreddit's rules first. The posts below teach in the post itself, and the link is optional, at the end. Post one per week at most, and reply to comments.

### r/TradingView: lookahead bias

**Title:** PSA: the one-line request.security mistake that makes backtests look amazing

> If your strategy reads higher-timeframe data like this:
>
> ```
> dailyClose = request.security(syminfo.tickerid, "D", close, lookahead = barmerge.lookahead_on)
> ```
>
> it has lookahead bias. On historical bars, every intraday bar sees that day's *final* close, including the first bar of the day. Live, that information doesn't exist yet, so the edge disappears.
>
> The standard fix is to request the last completed bar:
>
> ```
> dailyClose = request.security(syminfo.tickerid, "D", close[1], lookahead = barmerge.lookahead_on)
> ```
>
> `lookahead_on` + `[1]` gives the same value on historical and live bars.
>
> Other things worth searching your code for: `ta.pivothigh`/`ta.pivotlow` used at the pivot bar (they're only confirmed N bars later), `plot(..., offset = -x)`, and `process_orders_on_close = true`.
>
> Quick test without reading code: Bar Replay a few weeks back, step forward, note the trades, then compare with the normal chart. Trades that only exist on the normal chart = lookahead.
>
> (I wrote a longer version with examples here if useful: https://www.goldstrategyinspector.com/pine-script-lookahead-bias.html)

### r/algotrading: profit factor

**Title:** Profit factor without sample size and outlier checks tells you almost nothing (worked example)

> Example from a strategy with 120 trades: gross profit $24k, gross loss $12k → PF 2.0.
>
> Its three best trades made $9k together. Without them: $15k / $12k → PF 1.25. Still positive, but a very different system.
>
> Checks I now run next to PF every time:
> - number of trades (100+ before trusting stats)
> - result without the top 3 trades
> - share of gross profit from the best 10% of trades (well over 50% = dependent on outliers)
> - max drawdown + recovery factor
> - average trade vs round-trip costs
> - PF per year, and on a period not used for optimisation
>
> Curious what others use as a minimum bar before taking a backtest seriously?

---

## X (Twitter) threads

### Thread 1: lookahead bias

1. Your TradingView backtest might be trading with tomorrow's newspaper. 🧵 Lookahead bias, the most common reason "perfect" strategies fail live:
2. The usual culprit: `request.security(..., close, lookahead = barmerge.lookahead_on)` with no [1]. Every intraday bar sees the day's FINAL close, even at 01:00.
3. Fix: request `close[1]`. Same value on history and live. Your backtest gets worse, and that's the honest number.
4. Also check: pivots used at the pivot bar (only confirmed N bars later), negative plot offsets, `process_orders_on_close = true`.
5. 5-minute test: Bar Replay → step forward → compare with the normal chart. Trades that only exist on the normal chart = lookahead.
6. Full guide with code: https://www.goldstrategyinspector.com/pine-script-lookahead-bias.html

### Thread 2: misleading backtests

1. 8 TradingView backtest assumptions that make results look better than live trading 🧵
2. No commission + no slippage. It's the default for a new strategy. Set your real costs.
3. No spread. Gold, forex and CFD data is one price. You buy the ask and sell the bid.
4. Intrabar guessing. If stop and target are both inside one bar, the tester assumes the order. Turn on the bar magnifier.
5. Limit orders that fill on a touch. Use backtest_fill_limits_assumption.
6. process_orders_on_close, Heikin Ashi prices, compounding into impossible sizes, 30-trade samples.
7. Settings for each: https://www.goldstrategyinspector.com/tradingview-backtest-misleading.html

### Single post: profit factor

> PF 3.2 on 18 trades vs PF 1.45 on 640 trades. Which is the better strategy? Remove the 3 best trades and recalculate before you answer. https://www.goldstrategyinspector.com/profit-factor-strategy-quality.html

---

## Next (when you're ready)

- Product Hunt / AlternativeTo / SaaSHub listing text and screenshots: ask and I'll prepare them.
- Guest-article pitch emails: ask and I'll draft them.
- More articles from the list: Pine Script mistakes, auditing a strategy before going live, drawdown, walk-forward testing.
