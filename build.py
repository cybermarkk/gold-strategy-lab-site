import os
# Header LIVE pill: green LIVE while the gold market is open, grey CLOSED on weekends, the daily break and holidays
LC_JS = '<script src="/assets/live-pill.js" defer></script><script src="/assets/owner-bell.js" defer></script>'
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),"public"))
SITE="https://www.goldstrategyinspector.com"
PAGES=[]
LOGO='''<svg viewBox="0 0 240 181" aria-hidden="true"><image href="/assets/brand-mark.png" width="240" height="181"/></svg>'''
NAV=[("index.html","Home"),("features.html","Features"),("how-it-works.html","How it works"),("scripts.html","Scripts"),("gs-apps.html","GS Apps"),("pricing.html","Pricing"),("insights.html","Blog"),("contact.html","Contact")]
SOCIALS=[("TradingView","https://www.tradingview.com/u/markdemillionairex/"),("Telegram","https://t.me/markdemillionairex"),("YouTube","https://www.youtube.com/@markdemillionairex"),("Instagram","https://www.instagram.com/markdemillionairex"),("Facebook","https://facebook.com/markdemillionairex"),("X","https://x.com/markdemillion"),("TikTok","https://www.tiktok.com/@markdemillionairex")]
# Official brand marks (Simple Icons, CC0), inline SVG so the strict CSP is untouched. fill = brand colour on the dark site.
ICONS={"telegram": "M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z", "tradingview": "M15.8654 8.2789c0 1.3541-1.0978 2.4519-2.452 2.4519-1.354 0-2.4519-1.0978-2.4519-2.452 0-1.354 1.0978-2.4518 2.452-2.4518 1.3541 0 2.4519 1.0977 2.4519 2.4519zM9.75 6H0v4.9038h4.8462v7.2692H9.75Zm8.5962 0H24l-5.1058 12.173h-5.6538z", "youtube": "M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z", "instagram": "M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077", "facebook": "M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z", "x": "M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z", "tiktok": "M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"}
ICON_FILL={"Telegram":"#26a5e4","TradingView":"#ffffff","YouTube":"#ff0000","Instagram":"url(#igg)","Facebook":"#1877f2","X":"#ffffff","TikTok":"#ffffff"}
IG_DEFS='<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="igg" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#feda75"/><stop offset=".3" stop-color="#fa7e1e"/><stop offset=".55" stop-color="#d62976"/><stop offset=".8" stop-color="#962fbf"/><stop offset="1" stop-color="#4f5bd5"/></linearGradient></defs></svg>'
def _icon(n): return '<svg class="ico" viewBox="0 0 24 24" width="22" height="22" role="img" aria-label="%s" fill="%s"><path d="%s"/></svg>' % (n,ICON_FILL[n],ICONS[n.lower()])
SOCIAL_HTML=IG_DEFS+"".join('<a class="chip" href="%s" target="_blank" rel="noopener noreferrer">%s%s</a>' % (u,_icon(n),n) for n,u in SOCIALS)

# Live markets strip (TradingView free ticker tape: green up / red down) and the market-sessions card.
import datetime as _dt_cy
_Y_CY=(_dt_cy.datetime.utcnow()+_dt_cy.timedelta(hours=8)).year
_CY='2026' if _Y_CY<=2026 else '2026&ndash;%d'%_Y_CY   # shown in the footer
_CYA='2026' if _Y_CY<=2026 else '2026-%d'%_Y_CY        # hidden copyright tags
import json as _json
_TAPE=[("OANDA:XAUUSD","XAUUSD"),("CAPITALCOM:US500","SPX"),("CAPITALCOM:US100","NDX"),("CAPITALCOM:DXY","DXY"),("CAPITALCOM:VIX","VIX"),
       ("OANDA:XAGUSD","XAGUSD"),("OANDA:EURUSD","EURUSD"),("BITSTAMP:BTCUSD","BTCUSD"),("TVC:US10Y","US10Y")]
# "compact" = price and change on ONE line, so it fits the fixed 50px strip (the old "adaptive" two-line layout was clipped).
_cfg=_json.dumps({"symbols":[{"proName":p,"title":t} for p,t in _TAPE],"showSymbolLogo":False,"isTransparent":True,"displayMode":"compact","colorTheme":"dark","locale":"en"})
RIBBON=('<div class="ribbon" aria-label="Live markets"><div class="tradingview-widget-container"><div class="tradingview-widget-container__widget"></div>'
 '<script type="text/javascript" src="https://s3.tradingview.com/external-embedding/embed-widget-ticker-tape.js" async>'+_cfg+'</script></div></div>')
_TC_FOMC=[m for m in _json.load(open("assets/newsimpact.json",encoding="utf8"))["markets"] if m["name"]=="Gold"][0]["stats"]["FOMC"]["post_x"]
TOOLS_CARD=('<aside class="tc" aria-label="Trader tools"><div class="tc-h"><b>Trader tools</b><span>Free &middot; in your browser</span></div>'
 '<a class="tc-i" href="market-news.html"><span class="tc-k"><span class="tc-live"></span>Market news live</span><span class="tc-v">Actual results as they are released, plus live gold and forex headlines.</span><span class="tc-go">Open market news &rarr;</span></a>'
 f'<a class="tc-i" href="news-impact.html"><span class="tc-k">News Impact Radar</span><span class="tc-v">On FOMC days gold moved <b>&times;{_TC_FOMC:.1f}</b> its normal hour.</span><span class="tc-go">See before and after &rarr;</span></a>'
 '<a class="tc-i" href="gold-calculators.html#calendar" data-open-tools="calendar"><span class="tc-k"><span class="rc-dot"></span>Next red-news day</span><span class="tc-v" data-rc-next>Red-news calendar</span><span class="tc-go">Open calendar &rarr;</span></a>'
 '<a class="tc-i" href="gold-calculators.html#lot" data-open-tools="lot"><span class="tc-k">Gold lot calculator (USD)</span><span class="tc-v">Example: $1,000 &middot; 1% risk &middot; $5 stop = <b>0.02 lots</b></span><span class="tc-go">Size your trade &rarr;</span></a>'
 '<a class="tc-i" href="gold-calculators.html#cost" data-open-tools="cost"><span class="tc-k">Trading cost calculator</span><span class="tc-v">Forex, metals, indices, crypto, oil. EURUSD 1 lot &middot; 1.2 pips &middot; $7 = <b>$19 a trade</b></span><span class="tc-go">Check your costs &rarr;</span></a>'
 '<a class="tc-i" href="gold-calculators.html#compound" data-open-tools="compound"><span class="tc-k">Compound interest</span><span class="tc-v">Example: $1,000 at 10% a year for 5 years = <b>$1,645</b></span><span class="tc-go">Run your numbers &rarr;</span></a>'
 '</aside>')
SESSIONS_CARD=('<section class="sess"><div class="wrap sess-row"><div class="ss ms" id="ms"><div class="ms-top"><div><div class="ms-ttl">Market sessions</div><div class="ms-sub">Live open and close times, worked out on your device</div></div>'
 '<button type="button" class="ms-zone" aria-expanded="false"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18"/></svg><span>Times in UTC</span></button>'
 '<div class="ms-pick" hidden><input type="search" placeholder="Search your country" aria-label="Search your country" autocomplete="off"><ul></ul></div></div>'
 '<div class="ms-main"><div class="ms-dial"><svg viewBox="0 0 400 400" role="img"></svg><div class="ms-mid"></div></div><ul class="ms-cities"></ul></div><ul class="ms-kz"></ul>'
 '<div class="ms-note">Sessions are weekdays 8 am to 5 pm in each city, with summer time followed. Killzones are the common windows in New York time: 8 pm to midnight, 2 to 5 am and 7 to 10 am. Only Christmas Day and New Year\'s Day count as holidays here, and your broker\'s hours can differ. A guide, not an exchange feed. Index quotes in the ribbon come from a CFD feed and can differ slightly from the cash index. Not advice.</div></div>'+TOOLS_CARD+'</div></section>'
 '<script src="assets/sessions.js" defer></script>')


# Footer "Markets & tools": original marks (Forex Factory's own 80px mark, Binance via Simple Icons, TradingView).
BINANCE_PATH="M16.624 13.9202l2.7175 2.7154-7.353 7.353-7.353-7.352 2.7175-2.7164 4.6355 4.6595 4.6356-4.6595zm4.6366-4.6366L24 12l-2.7154 2.7164L18.5682 12l2.6924-2.7164zm-9.272.001l2.7163 2.6914-2.7164 2.7174v-.001L9.2721 12l2.7164-2.7154zm-9.2722-.001L5.4088 12l-2.6914 2.6924L0 12l2.7164-2.7164zM11.9885.0115l7.353 7.329-2.7174 2.7154-4.6356-4.6356-4.6355 4.6595-2.7174-2.7154 7.353-7.353z"
def _svgi(path,fill): return '<svg class="ico" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="%s"><path d="%s"/></svg>' % (fill,path)
FF_IMG='<img class="ico" src="assets/forexfactory.png" width="22" height="22" alt="" style="border-radius:4px">'
MARKET_LINKS="".join('<a class="chip" href="%s" target="_blank" rel="noopener noreferrer">%s%s</a>' % (u,ic,t) for u,ic,t in [
 ("https://www.forexfactory.com/calendar",FF_IMG,"Forex Factory calendar"),
 ("https://www.forexfactory.com/news",FF_IMG,"Forex Factory news"),
 ("https://www.binance.com",_svgi(BINANCE_PATH,"#f0b90b"),"Binance"),
 ("https://www.exness.com",'<img class="ico" src="assets/exness.png" width="22" height="22" alt="" style="border-radius:50%">',"Exness"),
 ("https://quotex.com",'<img class="ico" src="assets/quotex.png" width="22" height="22" alt="" style="border-radius:5px">',"Quotex"),
])


# Own line icons (gold) for the tool and benefit cards.
_IC={
 "code":'<path d="M9 8l-4 4 4 4M15 8l4 4-4 4M13.5 6l-3 12"/>',
 "shield":'<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/>',
 "flow":'<rect x="3" y="4" width="6" height="5" rx="1"/><rect x="15" y="4" width="6" height="5" rx="1"/><rect x="9" y="15" width="6" height="5" rx="1"/><path d="M6 9v2a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V9M12 13v2"/>',
 "bars":'<path d="M3 20h18"/><rect x="5" y="11" width="3" height="9"/><rect x="10.5" y="5" width="3" height="15"/><rect x="16" y="13" width="3" height="7"/>',
 "gold":'<path d="M2.5 19l2-6h7l2 6zM10.5 19l2-6h7l2 6z"/><path d="M6.5 13l1.5-5h6l1.5 5"/>',
 "compare":'<path d="M8 3v14M16 7v14"/><path d="M5 14l3 3 3-3M13 10l3-3 3 3"/>',
 "report":'<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
 "sliders":'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
 "badge":'<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>',
 "repeat":'<path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 4v5h-5"/>',
 "globe":'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3.2 3 3.2 15 0 18M12 3c-3.2 3-3.2 15 0 18"/>',
}
_CARD_ICON={"Honest by design":"badge","Reproducible":"repeat","Any market":"globe","Pine Inspector":"code","Integrity analyzer":"shield",
 "Strategy logic audit":"flow","Strategy logic auditor":"flow","Performance analyzer":"bars","XAUUSD advanced analysis":"gold",
 "Compare and report":"compare","Version comparison":"compare","Audit reports":"report","Market profile":"sliders"}
def _ico(k): return '<div class="cico"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#e3bb55" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+_IC[k]+'</svg></div>'
def add_card_icons(html):
    import re
    def rep(m):
        t=re.sub(r"^\d+\.\s*","",m.group(1))
        return '<div class="card">'+_ico(_CARD_ICON[t])+'<h3>'+m.group(1)+'</h3>' if t in _CARD_ICON else m.group(0)
    return re.sub(r'<div class="card"><h3>([^<]+)</h3>',rep,html)

# Public (non-secret) site settings. Fill these in after creating the accounts; while empty NOTHING is added to the pages.
CF_ANALYTICS_TOKEN="05d2106a775f4c1fb5f5c6c7dc54931b"   # Cloudflare Web Analytics site token: visitor counts, countries, pages, referrers. No cookies.
CLARITY_ID="zxm7x55xy0"   # Microsoft Clarity project ID (session replays + heatmaps). Empty = Clarity is off everywhere.
GSC_VERIFY=""           # Google Search Console "HTML tag" verification code (the content="..." value only).
import re as _re
assert _re.fullmatch(r"[a-z0-9]*",CLARITY_ID) and _re.fullmatch(r"[A-Za-z0-9_-]*",CF_ANALYTICS_TOKEN) and _re.fullmatch(r"[A-Za-z0-9_-]*",GSC_VERIFY)
_GSC_META=f'<meta name="google-site-verification" content="{GSC_VERIFY}">' if GSC_VERIFY else ''
# Android tester offer. ONE switch: set TESTER_PROMO = False (then build) to remove it from the sign-up box and the pop-up.
TESTER_PROMO = True
TESTER_PROMO_TEXT = "Launch offer: the first 12 testers get 1 month of Plus free (Google account and Android phone needed)."
TESTER_PROMO_TERMS = ("Open to anyone with a Google account and an Android phone. Your personal code arrives by e-mail as soon as "
                      "you sign up. Redeem it on your account page: Plus runs for 30 days from that day, then your account returns "
                      "to Free by itself. One code per person, nothing to pay. It is a thank-you for testing, never for ratings or reviews.")
_GSC_META += (f'<meta name="gsl-clarity" content="{CLARITY_ID}">' if CLARITY_ID else '')
_GSC_META += (f'<meta name="gsl-tester-promo" content="{TESTER_PROMO_TEXT}">' if TESTER_PROMO else '')
_CLARITY=('<script src="assets/clarity.js" defer></script>' if CLARITY_ID else '')
_CF_BEACON=(f'<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon=\'{{"token": "{CF_ANALYTICS_TOKEN}"}}\'></script>'
            if CF_ANALYTICS_TOKEN else '')
ANALYTICS_NOTE=('<h2>Visitor statistics</h2><p>We use Cloudflare Web Analytics to count visits, pages, countries and referring sites. '
                'It sets no cookies and does not track you across other websites or build advertising profiles.</p>'
                '<p>We also use Google Analytics (through Google Tag Manager) to understand which pages and tools are used. It may set cookies and sends anonymised usage data to Google. We do not use it for advertising and we do not send it your uploaded files. To opt out, block the script in your browser or install the Google Analytics opt-out add-on.</p>'
                + ('<p>We also use Microsoft Clarity to see, without knowing who you are, how visitors move through the site: clicks, scrolling and the order of pages, shown as heatmaps and replays. Everything you type, and all text on the inspector, repair and account pages, is hidden from these recordings, and your code and files are never recorded. Clarity may set cookies. See Microsoft&rsquo;s privacy statement at privacy.microsoft.com.</p>' if CLARITY_ID else '')) if CF_ANALYTICS_TOKEN else ''

import json as _json
_JSONLD='<script type="application/ld+json">'+_json.dumps({"@context":"https://schema.org","@graph":[
 {"@type":"Organization","@id":SITE+"/#org","name":"Gold Strategy Lab","alternateName":"Gold Strategy Lab™","url":SITE+"/","logo":{"@type":"ImageObject","url":SITE+"/assets/logo-round-512.png","width":512,"height":512},"image":SITE+"/assets/og.jpg","slogan":"Gold Trading Technology & Research","description":"Gold (XAU/USD) trading technology and research: gold strategies and indicators, live gold signals, AI script inspection and repair, market tools and trader apps.","sameAs":[u for _,u in SOCIALS]},
 {"@type":"WebSite","@id":SITE+"/#site","url":SITE+"/","name":"Gold Strategy Lab","alternateName":"Gold Strategy Lab™ | Gold Trading Technology & Research","publisher":{"@id":SITE+"/#org"}},
 {"@type":"SoftwareApplication","name":"Gold Strategy Lab Inspector","applicationCategory":"FinanceApplication","operatingSystem":"Web","url":SITE+"/inspector.html",
  "description":"AI inspection of TradingView Pine Script strategies: repainting and look-ahead checks, strategy logic review and backtest statistics.",
  "offers":{"@type":"Offer","price":"0","priceCurrency":"USD"}}]})+'</script>'

TOOLS_PANEL=('<button id="tt-open" class="tt-tab" type="button" aria-controls="tt" aria-expanded="false">Trader tools</button>'
 '<div id="tt-shade" class="tt-shade" hidden></div>'
 '<aside id="tt" class="tt" hidden aria-label="Trader tools"><div class="tt-h"><b>Trader tools</b><button class="tt-x" type="button" aria-label="Close trader tools">&times;</button></div>'
 '<p class="tt-sub">Quick tools for gold traders. They run in your browser and send nothing anywhere. Not advice.</p>'
 '<details data-sec="news"><summary>Market news live</summary><div class="tt-news"><p>Live economic calendar with actual results, and the latest gold and forex headlines.</p><a class="btn" href="market-news.html">Open market news live</a></div></details>'
 '<details data-sec="radar"><summary>News Impact Radar</summary><div class="tt-news"><p>How gold, forex, Bitcoin and the indices moved in the hour before and after past high-impact US news.</p><a class="btn" href="news-impact.html">Open News Impact Radar</a></div></details>'
 '<details open data-sec="calendar"><summary>Red-news calendar</summary><div class="rc" data-src="assets/rednews.json" aria-label="High-impact US news calendar for gold">Loading calendar...</div></details>'
 '<details data-sec="lot"><summary>Gold lot calculator (USD)</summary><div class="calc" data-k="lot"></div></details>'
 '<details data-sec="cost"><summary>Trading cost calculator (all markets)</summary><div class="calc" data-k="cost"></div></details>'
 '<details data-sec="compound"><summary>Compound interest calculator</summary><div class="calc" data-k="compound"></div></details>'
 '<a class="tt-full" href="gold-calculators.html">Open the full page &rarr;</a></aside>')

import html
# "GSL Spotlight" tab (left edge, mirroring Trader tools on the right). Plays the YouTube Short inside the panel
# (plays count as YouTube views). To change the video, put the new Short's ID here; empty string hides the tab.
# The site's CSP header in Render allows frame-src https://www.youtube-nocookie.com for this.
# Videos from the owner's channel (@MarkdeMillionaireX), newest first: (YouTube ID, label shown in the picker).
# The first one loads when the panel opens. Labels for the dated videos are the channel's own titles.
# The list lives in ../spotlight.txt ("ID | label" per line, top plays first); the Spotlight Manager app edits it.
def _tour_list():
    out = []
    with open(os.path.join("..", "spotlight.txt"), encoding="utf-8-sig") as f:
        for ln in f:
            ln = ln.strip()
            if not ln or ln.startswith("#"):
                continue
            v, _, t = ln.rpartition("|") if "|" in ln else (ln, "", "")
            if v.strip():
                out.append((v.strip(), t.strip() or v.strip()))
    return out
import re as _re_sp, urllib.parse as _up_sp
def _clip(src):
    """What a Spotlight line points at: (kind, play URL, page to open, site name, YouTube ID or "").
    kind: yt (YouTube), file (a video copied into assets/clips), video (a direct .mp4/.webm link), embed (Vimeo, TikTok,
    Facebook, Instagram, Dailymotion player page) or link (any other page, shown in a frame)."""
    m = _re_sp.fullmatch(r"[\w-]{11}", src) or _re_sp.search(r"(?:youtube\.com/(?:shorts/|watch\?v=|embed/|live/)|youtu\.be/)([\w-]{11})", src)
    if m:
        v = m.group(1) if m.groups() else m.group(0)
        return ("yt", "https://www.youtube-nocookie.com/embed/" + v + "?rel=0&playsinline=1&modestbranding=1", "https://www.youtube.com/shorts/" + v, "YouTube", v)
    if src.startswith("clips/"):
        return ("file", "/assets/" + src, "/assets/" + src, "Video", "")
    if _re_sp.search(r"\.(mp4|webm|m4v|mov|ogv)(\?|#|$)", src, _re_sp.I):
        return ("video", src, src, "Video", "")
    m = _re_sp.search(r"vimeo\.com/(?:video/)?(\d+)", src)
    if m: return ("embed", "https://player.vimeo.com/video/" + m.group(1), src, "Vimeo", "")
    m = _re_sp.search(r"tiktok\.com/.*/video/(\d+)", src)
    if m: return ("embed", "https://www.tiktok.com/embed/v2/" + m.group(1), src, "TikTok", "")
    m = _re_sp.search(r"instagram\.com/(?:reel|p|tv)/([\w-]+)", src)
    if m: return ("embed", "https://www.instagram.com/reel/" + m.group(1) + "/embed", src, "Instagram", "")
    if _re_sp.search(r"(facebook\.com|fb\.watch)/", src):
        return ("embed", "https://www.facebook.com/plugins/video.php?href=" + _up_sp.quote(src, safe="") + "&show_text=false", src, "Facebook", "")
    m = _re_sp.search(r"dailymotion\.com/video/([\w]+)", src)
    if m: return ("embed", "https://www.dailymotion.com/embed/video/" + m.group(1), src, "Dailymotion", "")
    host = _up_sp.urlparse(src).netloc.replace("www.", "") or "Link"
    return ("link", src, src, host, "")
TOUR_VIDEOS=_tour_list()
def _yt_title(vid, fallback):
    """The video's current YouTube title, exactly as YouTube shows it (a rename in YouTube Studio shows up on the next build).
    The label above is used only if YouTube cannot be reached."""
    import json as _j, re as _r, urllib.request as _u
    try:
        with _u.urlopen("https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=" + vid, timeout=10) as r:
            t = _j.load(r).get("title", "")
    except Exception:
        return fallback
    t = t.strip()
    if not t:
        return fallback
    return t[:100]
TOUR_VIDEOS=[(v, _yt_title(_clip(v)[4], t) if _clip(v)[0] == "yt" else t) for v, t in TOUR_VIDEOS]
def _yt_thumb(vid):
    """Save the Short's vertical (9:16) cover from YouTube as assets/yt/<id>.jpg, 270x480, so the panel shows
    thumbnails from our own site (no request to YouTube until a visitor presses play). Keeps the old file if YouTube is unreachable."""
    import io as _io, urllib.request as _u
    from PIL import Image as _I
    os.makedirs("assets/yt", exist_ok=True); out = f"assets/yt/{vid}.jpg"
    for name, crop in (("oar2.jpg", False), ("hqdefault.jpg", True)):
        try:
            with _u.urlopen(f"https://i.ytimg.com/vi/{vid}/{name}", timeout=10) as r:
                im = _I.open(_io.BytesIO(r.read())).convert("RGB")
        except Exception:
            continue
        if crop or abs(im.width / im.height - 9 / 16) > .02:
            w = int(im.height * 9 / 16); x = (im.width - w) // 2; im = im.crop((max(0, x), 0, max(0, x) + w, im.height))
        im.resize((270, 480), _I.LANCZOS).save(out, quality=82, optimize=True)
        break
    return os.path.isfile(out)
TOUR_VIDEOS=[(v, t) for v, t in TOUR_VIDEOS if _clip(v)[0] != "yt" or _yt_thumb(_clip(v)[4])]
TOUR_YT="on" if TOUR_VIDEOS else ""
# The same list as a file the page reads at load time, so GSL NEXUS (Media tab) can change clips without a rebuild.
import json as _js_sp
with open(os.path.join("assets", "spotlight.json"), "w", encoding="utf-8") as _f_sp:
    _js_sp.dump({"items": [dict(zip(("kind", "play", "page", "site", "yt"), _clip(v)), src=v, t=t) for v, t in TOUR_VIDEOS]}, _f_sp, ensure_ascii=False, indent=1)
_YT_EMBED="https://www.youtube-nocookie.com/embed/{}?rel=0&amp;playsinline=1&amp;modestbranding=1"
WATCH_PANEL=("" if not TOUR_YT else
 '<button id="wt-open" class="tt-tab wt-tab" type="button" aria-controls="wt" aria-expanded="false">GSL Spotlight</button>'
 '<div id="wt-shade" class="tt-shade" hidden></div>'
 '<aside id="wt" class="tt wt" hidden aria-label="GSL Spotlight"><div class="tt-h"><b>GSL Spotlight</b><button class="tt-x" type="button" aria-label="Close GSL Spotlight">&times;</button></div>'
 '<p class="tt-sub">Videos from Gold Strategy Lab. Tap one to play it.</p>'
 '<ol class="wt-grid wt-rows">' + ''.join(
   (lambda c: f'<li><a class="wt-card" href="{html.escape(c[2])}" data-kind="{c[0]}" data-src="{html.escape(c[1])}" data-site="{html.escape(c[3])}" target="_blank" rel="noopener" aria-label="Play: {html.escape(t)}">'
   f'<span class="wt-no" aria-hidden="true">{i}</span>'
   + (f'<span class="wt-th"><img src="assets/yt/{c[4]}.jpg" width="270" height="480" alt="" loading="lazy"><span class="wt-pl" aria-hidden="true"></span></span>' if c[0] == "yt"
      else f'<span class="wt-th wt-gen" aria-hidden="true"><i>{html.escape(c[3][:9])}</i><span class="wt-pl"></span></span>')
   + f'<span class="wt-t">{html.escape(t)}</span><span class="wt-go" aria-hidden="true">&#9654;</span></a></li>')(_clip(v)) for i, (v, t) in enumerate(TOUR_VIDEOS, 1)) + '</ol>'
 + '<ul class="wt-list"><li>Repainting and look-ahead checks</li><li>Clearly labelled findings</li><li>Verifiable reports</li><li>Free trader tools</li></ul>'
 '<a class="wt-btn" href="/audit.html">Audit your strategy free &rarr;</a></aside>'
 '<div class="wt-pop" id="wt-pop" role="dialog" aria-modal="true" aria-label="GSL Spotlight video" hidden><div class="wt-box">'
 '<div class="wt-ph"><b>GSL Spotlight</b><span class="wt-pt"></span><button class="wt-px" type="button" aria-label="Close video">&times;</button></div>'
 '<div class="wt-scr"><iframe title="GSL Spotlight: Gold Strategy Lab video" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe><video controls playsinline preload="metadata" hidden></video></div>'
 '<div class="wt-pf"><button type="button" class="wt-pb" data-d="-1" aria-label="Previous video">&#9198;</button><span class="wt-pn"></span><button type="button" class="wt-pb" data-d="1" aria-label="Next video">&#9197;</button><a class="wt-ext" href="#" target="_blank" rel="noopener" hidden></a></div>'
 '</div></div>')

# "Owner" tab (left edge, under GSL Spotlight). Visible to everyone, but it only links to the app's private page,
# which checks the owner's Google sign-in. No private data is ever placed in this public website.
_LOCK='<svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true" style="vertical-align:-2px"><rect x="5" y="11" width="14" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.2"/></svg>'
OWNER_PANEL=('<button id="ow-open" class="tt-tab ow-tab" type="button" aria-controls="ow" aria-expanded="false">'+_LOCK+' GSL NEXUS</button>'
 '<div id="ow-shade" class="tt-shade" hidden></div>'
 '<aside id="ow" class="tt wt ow" hidden aria-label="GSL NEXUS - Admin Portal"><div class="tt-h"><b>'+_LOCK+' GSL NEXUS - Admin Portal</b><button class="tt-x" type="button" aria-label="Close GSL NEXUS">&times;</button></div>'
 '<p class="tt-sub">Private. Traffic, engagement, members, payments and critical site issues for the site owner only.</p>'
 '<div class="ow-lock">'+_LOCK.replace('width="13" height="13"','width="44" height="44"')+'<b>Admin access only</b>'
 '<span>The portal opens only after signing in with the owner\'s Google account. Everyone else sees &ldquo;No access&rdquo; and no data.</span></div>'
 '<a class="wt-btn" href="/nexus.html">Open GSL NEXUS &rarr;</a></aside>')
def page(fn,title,desc,body,on=None):
    nav="".join(f'<a href="{"/" if h=="index.html" else h}"{" class=on" if h.lstrip("/")==fn else ""}>{t}</a>' for h,t in NAV)
    html=f'''<!DOCTYPE html><!-- (c) {_CYA} Gold Strategy Lab. All rights reserved. Original design, text, graphics and code by Gold Strategy Lab, goldstrategyinspector.com. Copying or imitating this site is not permitted. --><html lang="en"><head><meta charset="utf-8"><meta name="copyright" content="(c) {_CYA} Gold Strategy Lab. All rights reserved."><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title><meta name="description" content="{desc}">
<link rel="canonical" href="{SITE}/{'' if fn=='index.html' else fn}">
<meta property="og:title" content="{title}"><meta property="og:description" content="{desc}"><meta property="og:type" content="website"><meta property="og:site_name" content="Gold Strategy Lab"><meta property="og:url" content="{SITE}/{'' if fn=='index.html' else fn}"><meta property="og:image" content="{SITE}/assets/og.jpg"><meta property="og:image:secure_url" content="{SITE}/assets/og.jpg"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Gold Strategy Lab™: Gold Trading Technology &amp; Research"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="{SITE}/assets/og.jpg"><meta name="theme-color" content="#0f141c"><link rel="apple-touch-icon" href="/apple-touch-icon.png?v=3"><link rel="icon" href="/favicon.ico?v=4" sizes="any"><link rel="icon" type="image/png" sizes="48x48" href="/favicon-48.png?v=4"><link rel="icon" type="image/png" sizes="96x96" href="/favicon-96.png?v=4"><link rel="icon" type="image/png" sizes="192x192" href="/favicon-192.png?v=4"><link rel="manifest" href="/manifest.json"><meta name="apple-mobile-web-app-title" content="GS Lab">

{_GSC_META}{_JSONLD if fn=="index.html" else ""}<script src="assets/play.js"></script><link rel="stylesheet" href="assets/style.css"></head><body>
<header class="site"><div class="wrap"><a class="live-tab lc{" on" if fn=="live.html" else ""}" href="live.html" aria-label="LIVE gold chart"><span class="lc-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4.5 13.5l5-5 3.5 3 6-6.2"/><path d="M15.5 5.2h3.6v3.6"/><rect x="4" y="17" width="3" height="3.5" rx=".7"/><rect x="9" y="15" width="3" height="5.5" rx=".7"/><rect x="14" y="13" width="3" height="7.5" rx=".7"/></svg></span><span class="lc-sep" aria-hidden="true"></span><span class="lt-t">Live Chart</span><span class="lc-on" aria-hidden="true"><i></i><b>LIVE</b></span>{LC_JS}</a><a class="brand" href="/">{LOGO}<span>GOLD STRATEGY LAB<sup style="font-size:.5em;margin-left:2px">&trade;</sup><small>Trading Technology &amp; Research</small></span></a>
<nav class="main">{nav}<a class="btn ghost login-b" href="/account.html">Log in</a><a class="btn ins-b" href="launch.html"><svg class="ins-ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="11" r="6"/><path d="M14.5 15.5 20 21"/><path d="M7.4 11.6 9.2 9.6l1.6 2.2 1.8-2.6" stroke-width="1.8"/><path d="M19 2.2v3.6M17.2 4h3.6" stroke-width="1.9"/></svg>Inspector</a></nav></div>
<details class="mnav"><summary aria-label="Menu"><span></span></summary><div class="mnav-list">{nav}<a class="mnav-login" href="/account.html">Log in</a><a class="mnav-app" href="app.html">Get the app</a></div></details>
{RIBBON}</header><script src="assets/holiday.js"></script>
{SESSIONS_CARD if fn=='index.html' else ''}
{body}
<footer class="site"><div class="wrap"><div class="cols">
<div><a class="brand" href="/">{LOGO}<span>GOLD STRATEGY LAB<sup style="font-size:.5em;margin-left:2px">&trade;</sup><small>Trading Technology &amp; Research</small></span></a><p style="max-width:340px">Gold trading technology and research: gold strategies and indicators, live gold signals, AI script inspection and repair, market tools and trader apps.</p></div>
<div class="fl"><b style="color:#e8ecf4">Product</b><a href="features.html">Features</a><a href="how-it-works.html">How it works</a><a href="scripts.html">Scripts</a><a href="pricing.html">Pricing</a><a href="insights.html">Insights (articles)</a><a href="pine-script-repainting.html">Repainting guide</a><a href="gold-calculators.html">Gold calculators</a><a href="/audit.html">Open the inspector</a><a href="/repair.html">AI Repair Studio</a><a href="gs-apps.html">GS Apps</a><a href="app.html">Get the app</a></div>
<div class="fl"><b style="color:#e8ecf4">Follow</b>{SOCIAL_HTML}</div>
<div class="fl"><b style="color:#e8ecf4">Markets &amp; tools</b><a href="market-news.html">Market news live</a><a href="news-impact.html">News Impact Radar</a>{MARKET_LINKS}</div>
<div class="fl"><b style="color:#e8ecf4">Legal</b><a href="trust.html">Trust &amp; transparency</a><a href="terms.html">Terms of use</a><a href="privacy.html">Privacy</a><a href="disclaimer.html">Risk disclaimer</a><a href="contact.html">Contact</a></div></div>
<div class="bot">
<div class="disc dz-wrap"><div class="dz-grid"><div class="dz dz-adv"><b class="dz-h"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16.5v.01"/></svg>Not financial advice</b><p>Gold Strategy Lab&trade; is not a broker or a licensed investment adviser. Our trading signals, strategies, research and tools are for education and information only. They are not personal financial advice and do not promise any result.</p></div><div class="dz dz-risk"><b class="dz-h"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17v.01"/></svg>Risk of loss</b><p>Trading involves substantial risk of loss. Backtest results are historical and do not show that a strategy is or will be profitable.</p></div><div class="dz dz-link"><b class="dz-h"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>Third-party links</b><p>Links to third-party sites (Forex Factory, Binance, brokers) are for convenience only, are not endorsements, and carry no affiliate arrangement.</p></div><div class="dz dz-tm"><b class="dz-h"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8 10h4M10 10v5M13.5 15v-5l1.75 2.5L17 10v5"/></svg>Trademarks</b><p>Not affiliated with or endorsed by TradingView, Inc.; TradingView and Pine Script are trademarks of their owner.</p></div></div><div class="dz-foot"><span>&copy; <span class="cy">{_CY}</span> <b>Gold Strategy Lab&trade;</b>. All rights reserved. The Gold Strategy Lab name, logo, design, text and graphics may not be copied or imitated.</span><a href="disclaimer.html">Read the full risk disclaimer &rarr;</a></div></div></div></div></footer>
<div class="pwa-tip" id="pwa-tip" role="dialog" aria-modal="true" aria-label="Install app" hidden><div class="pwa-card"><img src="/icon-192.png" alt="" width="64" height="64"><b>Install Gold Strategy Lab</b><p data-os="ios">On iPhone or iPad: in Safari, tap the Share button, then choose Add to Home Screen.</p><p data-os="android" hidden>On Android: open the site in Chrome, tap the ⋮ menu, then choose Install app or Add to Home screen.</p><p data-os="web" hidden>On a computer: open the site in Chrome or Edge and click the install icon at the right of the address bar.</p><p data-os="done" hidden>The app is already installed on this device.</p><button type="button" class="btn" data-pwa-close>OK</button></div></div>
{"" if fn=="gold-calculators.html" else TOOLS_PANEL}{WATCH_PANEL}{OWNER_PANEL}{'<script src="assets/scripts-filter.js" defer></script>' if fn=="scripts.html" else ""}{'<script src="assets/live.js" defer></script>' if fn=="live.html" else ""}{'<script src="assets/contact.js" defer></script>' if fn=="contact.html" else ""}<script src="assets/calendar.js" defer></script><script src="assets/tools.js" defer></script><script src="assets/music.js" defer></script><script src="assets/chat.js" defer></script><script src="assets/tester-invite.js" defer></script><script src="assets/sparkle.js" defer></script><script src="assets/gtm.js" defer></script>{_CLARITY}<script src="assets/pwa.js" defer></script><script src="assets/cyear.js" defer></script>{_CF_BEACON}</body></html>'''
    html=add_card_icons(html)
    open(fn,"w",encoding="utf8").write(html)
    PAGES.append(fn)

page("index.html","Gold Strategy Lab™ | Gold Trading Technology & Research","Gold Strategy Lab™ builds gold (XAU/USD) trading technology: gold strategies and indicators, live gold signals, AI script inspection and repair, market tools and trader apps.",f'''
<section class="hero"><div class="wrap"><div class="cols"><div>
<div class="eyebrow">Gold Trading Technology &amp; Research</div>
<h1>Trading technology built for <em>gold</em> traders.</h1>
<p class="lead">Gold Strategy Lab&trade; builds and tests gold (XAU/USD) trading tools: gold strategies and indicators, live gold signals, AI script inspection and repair, market tools and trader apps.</p>
<div class="cta"><a class="btn" href="scripts.html">Explore our strategies</a><a class="btn ghost" href="/audit.html">Audit your strategy</a><a class="btn ghost" href="gs-apps.html">Get our apps</a></div>
<p class="note">Every tool here is a Gold Strategy Lab&trade; product. Start free: no sign-up needed for a free script audit. <a href="trust.html">How we handle your files</a>.</p></div>
<div class="panel gp" aria-label="Gold Strategy Lab products"><div class="bar"><span class="dot"></span><span class="dot"></span><span class="dot"></span>&nbsp;Gold Strategy Lab&trade;<b>Our products</b></div><div class="body"><a class="row gp-row" href="scripts.html"><div class="id">01</div><div><div class="t"><span class="tag t-gsl">Strategies</span>Strategies and indicators for gold</div><div class="m">AM Pro Q1 &middot; AM Pro &middot; AM Lite &middot; k-NN 5 Day &middot; XAUUSD SEZ</div><div class="gp-go">See the strategies &rarr;</div></div></a><a class="row gp-row" href="https://t.me/+PXSPa7eeyeU1Y2Zl" target="_blank" rel="noopener noreferrer"><div class="id">02</div><div><div class="t"><span class="tag t-gsl">Signals</span>Live gold buy/sell signals</div><div class="m">Free Telegram channel and VIP, Monday to Friday</div><div class="gp-go">Join on Telegram &rarr;</div></div></a><a class="row gp-row" href="/audit.html"><div class="id">03</div><div><div class="t"><span class="tag t-gsl">AI Inspector</span>AI script inspection and repair</div><div class="m">Audit a Pine Script strategy, then fix it in the Repair Studio</div><div class="gp-go">Audit a script &rarr;</div></div></a><a class="row gp-row" href="gs-apps.html"><div class="id">04</div><div><div class="t"><span class="tag t-gsl">Apps &amp; tools</span>Trader apps and market tools</div><div class="m">Market sessions, news radar, gold calculators and phone apps</div><div class="gp-go">Get our apps &rarr;</div></div></a></div><div class="foot">Every product is built and tested by Gold Strategy Lab&trade;</div></div></div></div></section>
<section class="alt"><div class="wrap"><div class="grid g3">
<div class="card"><h3>Honest by design</h3><p>Findings are labelled <span class="tag t-conf">Confirmed</span> or <span class="tag t-pot">Potential</span> so you can tell a proven defect from a warning. Unsupported features are listed, never silently skipped.</p></div>
<div class="card"><h3>Reproducible</h3><p>The same file always gives the same result. Each report carries the file hash, the ruleset version and a manifest, so you can trace any number back to its source.</p></div>
<div class="card"><h3>Any market</h3><p>Forex, metals, indices, stocks, crypto, futures. The engine makes no market assumptions; you set instrument, sessions, costs and contract details.</p></div></div></div></section>
<section><div class="wrap"><h2>What you get</h2><p class="lead" style="margin-bottom:30px">Seven tools in one place, built for traders and for people who sell or share strategies.</p>
<div class="grid g3">
<div class="card"><h3>Pine Inspector</h3><p>Version, declaration and syntax checks, unused inputs, version-specific pitfalls and unsupported constructs.</p></div>
<div class="card"><h3>Integrity analyzer</h3><p>Look-ahead and repainting risks in <code>request.security</code>, realtime-only logic, negative offsets and more.</p></div>
<div class="card"><h3>Strategy logic audit</h3><p>Position sizing, order and exit handling, alert wording and risk controls reviewed against your code.</p></div>
<div class="card"><h3>Performance analyzer</h3><p>Load a TradingView trade export: win rate, profit factor, drawdown, monthly results, costs and slippage you control.</p></div>
<div class="card"><h3>XAUUSD advanced analysis</h3><p>Session, timeframe and engine breakdowns for gold. Only applied to gold, never assumed for other markets.</p></div>
<div class="card"><h3>Compare and report</h3><p>Compare two versions side by side and export a PDF or Excel audit report.</p></div></div>
<p style="margin-top:28px"><a class="btn ghost" href="features.html">All features</a></p></div></section>
<section class="alt"><div class="wrap"><div class="banner"><b>Backtests are not proof.</b> The inspector reports what happened in historical data and what your code does. It never claims a strategy is or will be profitable, and it is not a replacement for the TradingView compiler or for forward testing.</div></div></section>
<section><div class="wrap" style="text-align:center"><h2>Audit your first script in a few minutes</h2><p class="lead" style="margin:0 auto 26px">No account, no installation. Open it in your browser.</p><a class="btn" href="/audit.html">Open the inspector</a></div></section>
<section class="alt app-strip" id="app"><div class="wrap"><div class="as-in">
<img class="as-ic" src="/icon-192.png" width="64" height="64" alt="">
<div class="as-t"><b>Get the free app</b><span>Install Gold Strategy Lab on your phone or computer. No store, no account, nothing to pay.</span><a class="as-more" href="app.html">How to install</a></div>
<div class="as-list">
<a class="as-i app-get" href="#" data-os="ios"><img class="as-qr" src="assets/qr-iphone.svg" width="96" height="96" alt="QR code: open Gold Strategy Lab on iPhone" loading="lazy"><span>iPhone &amp; iPad</span></a>
<a class="as-i app-get" href="#" data-os="android"><img class="as-qr" src="assets/qr-android.svg" width="96" height="96" alt="QR code: open Gold Strategy Lab on Android" loading="lazy"><span>Android</span></a>
<a class="as-i app-get" href="#" data-os="web"><img class="as-qr" src="assets/qr-web.svg" width="96" height="96" alt="QR code: open the Gold Strategy Lab website" loading="lazy"><span>Our website</span></a>
</div></div></div></section>''')

page("app.html","Get the free app | Gold Strategy Lab","Install Gold Strategy Lab on iPhone, iPad, Android, Windows or Mac. Free, straight from our website: no store and no account needed.",f'''
<section class="app-page ac-sec" id="app"><div class="wrap" style="text-align:center">
<div class="eyebrow">Free app</div><h1>Take Gold Strategy Lab with you</h1>
<p class="lead" style="margin:0 auto 26px;max-width:620px">Scan a code with your phone camera, or tap a button on your phone. It installs straight from our website, so there is nothing to pay and no account needed.</p>
<div class="ac-tabs" role="tablist"><button type="button" class="on" role="tab" aria-selected="true" data-actab="pv"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>Preview</button><button type="button" role="tab" aria-selected="false" data-actab="qr"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3h6v6H3zM15 3h6v6h-6zM3 15h6v6H3zM15 15h2v2h-2zM19 19h2v2h-2zM15 19h2M19 15h2"/></svg>QR code</button></div>
<div class="ac-pane" data-acpane="pv"><div class="ac-phone"><div class="ac-screen">
<div class="ac-status"><span>9:41</span><span class="ac-island"></span><span class="ac-sig"><i></i><i></i><i></i></span></div>
<div class="ac-band"></div><img class="ac-icon" src="/icon-192.png" width="104" height="104" alt="">
<b class="ac-name">Gold Strategy Lab</b><span class="ac-by">Gold Strategy Lab&trade;</span>
<p class="ac-desc">Audit and repair your trading scripts, test strategies and follow gold live, all in one app.</p>
<a class="ac-more" href="features.html">Learn more</a>
<a class="ac-btn app-get" href="#" data-os="ios"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="3"/><path d="M10 4.6h4"/></svg><span><small>Add to Home Screen on</small><b>iPhone &amp; iPad</b></span></a>
<a class="ac-btn app-get" href="#" data-os="android"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5.5" y="2" width="13" height="20" rx="2.5"/><circle cx="12" cy="4.8" r=".9"/><path d="M9.5 19h5"/></svg><span><small>Install the app on</small><b>Android</b></span></a>
<a class="ac-btn app-get" href="#" data-os="web"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5c3 3.2 3 15.8 0 19M12 2.5c-3 3.2-3 15.8 0 19"/></svg><span><small>Install straight from</small><b>Our website</b></span></a>
</div></div></div>
<div class="ac-pane" data-acpane="qr" hidden><div class="ac-qrs">
<figure class="ac-qr"><img src="assets/qr-iphone.svg" width="150" height="150" alt="QR code: open Gold Strategy Lab on iPhone" loading="lazy"><figcaption>iPhone &amp; iPad</figcaption></figure>
<figure class="ac-qr"><img src="assets/qr-android.svg" width="150" height="150" alt="QR code: open Gold Strategy Lab on Android" loading="lazy"><figcaption>Android</figcaption></figure>
<figure class="ac-qr"><img src="assets/qr-web.svg" width="150" height="150" alt="QR code: open the Gold Strategy Lab website" loading="lazy"><figcaption>Our website</figcaption></figure>
</div><p class="app-note">Point your phone camera at a code, then tap the link that appears.</p></div>
<p class="app-note">Coming later to the App Store and Google Play.</p></div></section>
<section class="alt"><div class="wrap"><h2>How to install</h2><div class="grid g3" style="margin-top:20px">
<div class="card"><h3>iPhone &amp; iPad</h3><p>Open the site in Safari, tap the Share button, then choose Add to Home Screen.</p></div>
<div class="card"><h3>Android</h3><p>Open the site in Chrome, tap the &#8942; menu, then choose Install app or Add to Home screen.</p></div>
<div class="card"><h3>Windows and Mac</h3><p>In Chrome or Edge, click the install icon at the right of the address bar. On Windows, open the app, right-click its taskbar icon and choose Pin to taskbar.</p></div>
</div><p class="app-note" style="margin-top:18px">The app is the full website in its own window, with your gold icon. It updates itself, so you always have the latest version.</p></div></section>
<section id="testers"><div class="wrap"><div class="card tst-card">
<div class="eyebrow">Android testers wanted</div><h2>Help us launch on Google Play</h2>
<p class="tst-lead">AI Inspector Studio and AI Repair Studio are coming to Google Play. Before launch, Google asks for a group of real testers. Join with the Google account on your Android phone, keep the app installed for 14 days and tell us what you think.</p>
{f'<p class="tst-promo"><b>{TESTER_PROMO_TEXT}</b> <span>{TESTER_PROMO_TERMS}</span></p>' if TESTER_PROMO else ''}<ul class="tst-list"><li>Early access to both apps on Google Play</li><li>We e-mail you the join link once the test is open</li><li>Free: no payment and no subscription</li></ul>
<form class="tst-form" novalidate>
<label><span>Google account e-mail (the one on your Android phone)</span><input type="email" name="email" required autocomplete="email" placeholder="you@gmail.com"></label>
<label><span>Name (optional)</span><input type="text" name="name" autocomplete="name" maxlength="80"></label>
<label><span>Which app?</span><select name="app"><option value="both">Both apps</option><option value="inspector">AI Inspector Studio</option><option value="repair">AI Repair Studio</option></select></label>
<input class="tst-hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
<button type="submit" class="btn">Become a tester</button>
<p class="tst-msg" aria-live="polite"></p>
</form>
<div class="tst-safe"><h3><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 2.5 4 5.5v6c0 5 3.4 8.8 8 10 4.6-1.2 8-5 8-10v-6z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="m8.5 12 2.4 2.4 4.6-4.8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>Your safety comes first</h3>
<ul>
<li><b>Only your e-mail address.</b> We never ask for passwords, verification codes, bank or card details.</li>
<li><b>Installed only through Google Play.</b> The join link opens on play.google.com, and Google checks every app before testers can install it. We never send app files or download links.</li>
<li><b>Used only for this test.</b> Your e-mail is used to add you to the test and send the join link. It is never shared or sold, and you can leave the test at any time. <a href="privacy.html">Privacy policy</a></li>
<li><b>Questions?</b> Write to <a href="mailto:support@goldstrategyinspector.com">support@goldstrategyinspector.com</a>. Messages from us only come from this address.</li>
</ul></div>
</div></div></section>
<script src="assets/testers.js" defer></script>''')


# ---------------- GS Apps: every app and tool in one place. One entry per app; change "state", links and QR here when an app goes public. ----------------
def _ga_btn(label,href,ghost=False,os=None):
    return f'<a class="btn{" ghost" if ghost else ""}{" app-get" if os else ""}" href="{href}"{f' data-os="{os}"' if os else ""}>{label}</a>'
_GA_I={"dev":'<path d="M4 5h16v14H4z"/><circle cx="12" cy="10.5" r="2.6"/><path d="M7.5 17c.8-2.2 2.5-3.3 4.5-3.3s3.7 1.1 4.5 3.3"/>',
 "cat":'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5h6v2M3 12h18"/>',
 "age":'<path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/><path d="M8.5 12l2.4 2.4 4.6-4.8"/>',
 "dev2":'<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>'}
def _ga_slides(name,slides):
    items="".join(f'<button type="button" class="ga-slide" data-i="{i}"><img src="assets/apps/{f}?v=2" width="720" height="1280" alt="{name}: picture {i+1}" loading="lazy"></button>' for i,f in enumerate(slides))
    return (f'<div class="ga-shots"><button type="button" class="ga-nav prev" aria-label="Previous picture"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>'
            f'<div class="ga-track">{items}</div><button type="button" class="ga-nav next" aria-label="Next picture"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button></div>')
def _ga_app(ident,icon,name,sub,get,cap,extra,qr,qcap,info,slides):
    glabel,ghref,gos=get
    gbtn=f'<a class="ga-get{" app-get" if gos else ""}" href="{ghref}"{f' data-os="{gos}"' if gos else ""}>{glabel}</a>' if ghref else f'<span class="ga-get off">{glabel}</span>'
    qrb=(f'<details class="ga-qrb"><summary>Scan QR code</summary><figure><img src="assets/{qr}" width="150" height="150" alt="QR code: {name}" loading="lazy"><figcaption>{qcap}</figcaption></figure></details>' if qr else '')
    links="".join(f'<a href="{h}">{t}</a>' for t,h in extra)
    irow="".join(f'<div><svg viewBox="0 0 24 24" aria-hidden="true">{_GA_I[k]}</svg><span>{v}</span></div>' for k,v in info)
    return (f'<article class="ga-app" id="{ident}"><div class="ga-head"><img class="ga-icon" src="{icon}" width="120" height="120" alt="">'
            f'<div class="ga-name"><h3>{name}</h3><p>{sub}</p></div>'
            f'<div class="ga-act">{gbtn}<span class="ga-cap">{cap}</span>{links}{qrb}</div></div>'
            f'<div class="ga-info">{irow}</div>'+_ga_slides(name,slides)+'</article>')
_GA_APPS=[
 ("gold-strategy-lab","/icon-192.png","Gold Strategy Lab","Script audits, live gold chart &amp; tools",("Get","#","web"),"Free web app",[("How to install","app.html")],"qr-web.svg","Scan to open and install",
  [("dev","Gold Strategy Lab&trade;"),("cat","Finance"),("dev2","iPhone &middot; Android &middot; PC")],[f"gsl-{i}.webp" for i in range(1,4)]),
 ("ai-inspector","assets/app-icon-inspector.png","AI Inspector Studio","Pine Script error &amp; risk checks",("Open","/audit.html",None),"Android: in testing",[("Join the Android test","app.html?a=i#testers")],"qr-inspector.svg","Scan to join the Android test",
  [("dev","Gold Strategy Lab&trade;"),("cat","Tools"),("age","Rated Everyone")],[f"inspect-{i}.webp" for i in range(1,4)]),
 ("ai-repair","assets/app-icon-repair.png","AI Repair Studio","Fix trading code, step by step",("Open","/repair.html",None),"Android: in testing",[("Join the Android test","app.html?a=r#testers")],"qr-repair.svg","Scan to join the Android test",
  [("dev","Gold Strategy Lab&trade;"),("cat","Tools"),("age","Rated Everyone")],[f"repair-{i}.webp" for i in range(1,4)]),
 ("trader-tools","assets/app-icon-trader-tools-v2.png","Trader Tools","Gold BUY &amp; SELL signals",("Soon",None,None),"Coming to Android",[],None,"",
  [("dev","Gold Strategy Lab&trade;"),("cat","Finance"),("dev2","Android")],[f"trader-{i}.webp" for i in range(1,4)]),
]
_GA_TOOLS=[("live.html","LIVE gold chart","XAUUSD live, with market sessions."),("news-impact.html","News Impact Radar","How big news has moved gold and forex."),
 ("market-news.html","Market news live","Economic calendar and gold headlines."),("gold-calculators.html","Gold calculators","Lot size and risk for XAUUSD."),
 ("scripts.html","TradingView scripts","Our gold strategies and indicators."),("insights.html","Guides","Pine Script and backtesting, explained simply.")]
_GA_ICON={"live.html":'<path d="M3 17l5-6 4 3 8-9"/><path d="M15 5h5v5"/>',"news-impact.html":'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><path d="M12 12l6-6"/>',
 "market-news.html":'<rect x="3" y="5" width="18" height="15" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',"gold-calculators.html":'<rect x="5" y="2.5" width="14" height="19" rx="2.5"/><path d="M8.5 7h7M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16.5h.01M12 16.5h.01M15.5 16.5h.01"/>',
 "scripts.html":'<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 4l-3 16"/>',"insights.html":'<path d="M4 5.5C7 4 10 4.500 12 6.500c2-2 5-2.500 8-1V19c-3-1.500-6-1-8 1-2-2-5-2.500-8-1zM12 6.500V20"/>'}
page("gs-apps.html","GS Apps: all apps and tools | Gold Strategy Lab","Every app and tool by Gold Strategy Lab in one place. Scan a QR code or tap a button to install or open it.",
  '<section class="ga"><div class="wrap"><div class="ga-hero"><div class="eyebrow">GS Apps</div><h1>All our apps and tools in one place</h1>'
  '<p class="lead">Scan a code with your phone camera, or tap a button to open or install.</p></div>'
  '<div class="ga-grid">'+"".join(_ga_app(*x) for x in _GA_APPS)+'</div></div></section>'
  '<section class="alt ga-t"><div class="wrap"><h2>Free tools on our website</h2><p class="lead">Nothing to install. They open in your browser.</p><div class="ga-tools">'
  +"".join(f'<a class="ga-tool" href="{h}"><svg viewBox="0 0 24 24" aria-hidden="true">{_GA_ICON[h]}</svg><span><b>{t}</b><span>{d}</span></span></a>' for h,t,d in _GA_TOOLS)+'</div>'
  '<p class="app-note">Install our apps only from this website or, once listed, from Google Play. We never send app files by e-mail or message.</p></div></section>'
  '<div class="ga-lb" hidden><button type="button" class="ga-lb-x" aria-label="Close">&times;</button><button type="button" class="ga-nav prev" aria-label="Previous picture"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><img alt=""><button type="button" class="ga-nav next" aria-label="Next picture"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button></div>'
  '<script src="assets/ga-slides.js" defer></script>')

page("features.html","Features | Gold Strategy Lab","Pine Inspector, integrity analyzer, strategy audit, performance analyzer, XAUUSD module, comparison and PDF/Excel reports.",f'''
<section class="hero" style="padding-bottom:30px"><div class="wrap"><div class="eyebrow">Features</div><h1>Everything needed to audit a Pine strategy</h1>
<p class="lead">Each tool shows its evidence and its limits. Nothing is guessed, and nothing is changed in your code.</p></div></section>
<section><div class="wrap"><div class="grid g2">
<div class="card"><h3>1. Pine Inspector</h3><p>Reads Pine Script v5 and v6 indicators, strategies and libraries. Checks version and declaration, bracket balance, deprecated or invalid names, unused inputs and unsupported constructs. Comments and strings are ignored so line numbers stay exact.</p></div>
<div class="card"><h3>2. Integrity analyzer</h3><p>Flags look-ahead and repainting risks: <code>request.security</code> with and without offsets, <code>lookahead_on</code> misuse, realtime-only logic in trading code, <code>timenow</code>, negative plot offsets and unconfirmed pivots. <a href="pine-script-repainting.html">Read the repainting guide</a>. Safe patterns are reported as information, not as problems.</p></div>
<div class="card"><h3>3. Strategy logic auditor</h3><p>Reviews how orders, exits, sizing and alerts are built. Dynamic alert text and once-per-bar-close alerts are understood, so you get fewer false alarms.</p></div>
<div class="card"><h3>4. Performance analyzer</h3><p>Loads the TradingView "List of trades" export or a simple CSV/Excel file. Net profit, win rate, profit factor, average trade, drawdown on closed trades and monthly results. A minimum of 30 trades is required before a performance rating is given.</p></div>
<div class="card"><h3>5. XAUUSD advanced analysis</h3><p>For gold only: results by session (Asia, London, New York), timeframe and entry engine, plus market exposure. Other markets get no gold assumptions.</p></div>
<div class="card"><h3>6. Version comparison</h3><p>Compare two script versions or two result sets and see what changed in findings and in statistics.</p></div>
<div class="card"><h3>7. Audit reports</h3><p>Download a PDF or Excel report with the file hash, ruleset version, every finding with its line, certainty and recommendation, and a manifest for reproducibility.</p></div>
<div class="card"><h3>8. AI Repair Studio</h3><p>Scans Pine Script, Python, Java, MQL5/MQL4 and JavaScript code, previews every fix, applies only the fixes you choose and checks the repaired code again. Trading logic is never changed unless you tick that fix. Fixes are rule-based for now. <a href="/repair.html">Open AI Repair Studio</a></p></div>
<div class="card"><h3>Market profile</h3><p>Set asset class, symbol, exchange, timeframe, sessions, tick size, point value, commission and slippage. Costs default to zero so nothing is hidden.</p></div></div></div></section>
<section class="alt"><div class="wrap"><h2>How findings are labelled</h2><div class="grid g2" style="margin-top:20px">
<div class="card"><p><span class="tag t-conf">Confirmed</span> A defect the code itself proves, such as a look-ahead call with no offset.</p></div>
<div class="card"><p><span class="tag t-pot">Potential</span> A pattern that is risky depending on context. Review it, it may be fine.</p></div>
<div class="card"><p><span class="tag t-info">Info</span> A safe pattern or a note. No action needed.</p></div>
<div class="card"><p><span class="tag t-uns">Unsupported</span> A feature the inspector cannot analyse. It is listed so you know what was not checked.</p></div></div></div></section>
<section><div class="wrap" style="text-align:center"><a class="btn" href="/audit.html">Open the inspector</a></div></section>''')

page("how-it-works.html","How it works | Gold Strategy Lab","Upload, inspect, review and export. How the Gold Strategy Lab inspector audits Pine Script and trade results.",f'''
<section class="hero" style="padding-bottom:30px"><div class="wrap"><div class="eyebrow">How it works</div><h1>From upload to audit report in four steps</h1></div></section>
<section><div class="wrap"><div class="steps" style="max-width:760px">
<div class="step"><div><h3>Upload your strategy code</h3><p style="color:var(--mute);margin:0">Add one or more strategy files: Pine Script, MQL5/MQL4, Python, C# (cTrader, NinjaTrader), JavaScript/TypeScript, Java, EasyLanguage, thinkScript, AFL, or any other language for a basic check. They are analysed as they are and never edited.</p></div></div>
<div class="step"><div><h3>Review the findings</h3><p style="color:var(--mute);margin:0">Each finding has a rule id, line number, certainty level and a recommendation. Integrity and logic ratings are rule-based, so you can see exactly why a score is what it is.</p></div></div>
<div class="step"><div><h3>Add your trade export</h3><p style="color:var(--mute);margin:0">Export "List of trades" from TradingView's Strategy Tester and upload it. Choose your market profile and costs.</p></div></div>
<div class="step"><div><h3>Download the report</h3><p style="color:var(--mute);margin:0">Get a PDF or Excel audit with a file hash and manifest, so anyone can reproduce your result.</p></div></div></div></div></section>
<section class="alt"><div class="wrap"><h2>Our rules</h2><ul class="tick"><li>Your source code is never modified.</li><li>Confirmed errors are kept apart from potential problems.</li><li>We never claim a strategy is profitable from a historical backtest.</li><li>Missing data is reported as missing, never made up.</li><li>Unsupported Pine features are listed, not ignored.</li><li>We do not publish scripts or place trades for you.</li></ul></div></section>
<section><div class="wrap"><h2>Limits you should know</h2><p class="lead">Static analysis reads code; it does not run it. It cannot replace the TradingView compiler or forward testing. Drawdown is measured on closed trades, so it is usually lower than TradingView's intrabar figure.</p><p style="margin-top:26px"><a class="btn" href="/audit.html">Try it now</a></p></div></section>''')

def _tier(name,tag,price,per,cta,href,items,hot=None,ghost=False,lead_in=None):
    badge=f'<span class="pr-badge">{hot}</span>' if hot else ""
    li="".join(f"<li>{x}</li>" for x in items)
    inc=f'<p class="pr-inc">{lead_in}</p>' if lead_in else '<p class="pr-inc">Includes</p>'
    return (f'<article class="pr-tier{" pr-hot" if hot else ""}">{badge}<header><h3>{name}</h3><p class="pr-tag">{tag}</p></header>'
            f'<div class="pr-price"><span class="pr-amt">{price}</span>{f"<span class=pr-per>{per}</span>" if per else ""}</div>'
            f'<a class="btn{" ghost" if ghost else ""} pr-cta" href="{href}">{cta}</a>{inc}<ul class="pr-list">{li}</ul></article>')

def _offer(name,price,per,text,href,hot=None,cta="Order and pay"):
    badge=f'<span class="pr-badge">{hot}</span>' if hot else ""
    return (f'<article class="pr-tier pr-offer{" pr-hot" if hot else ""}">{badge}<header><h3>{name}</h3></header>'
            f'<div class="pr-price"><span class="pr-amt">{price}</span>{f"<span class=pr-per>{per}</span>" if per else ""}</div>'
            f'<p class="pr-desc">{text}</p><a class="btn pr-cta" href="{href}">{cta}</a></article>')

_Y='<span class="pr-y" role="img" aria-label="Included"></span>'
_N='<span class="pr-n" role="img" aria-label="Not included"></span>'
_CMP=[("Pine code audit",1,1,1),("Integrity and strategy checks",1,1,1),("Performance metrics",1,1,1),("Calculators and watchlist",1,1,1),
      ("Strategy Health Score",0,1,1),("Backtest reliability checks",0,1,1),("Plain-language explanations",0,1,1),("PDF and Excel reports",0,1,1),
      ("AI Repair Studio scan and fix preview",1,1,1),("Apply AI Repair Studio fixes and download",0,1,1),("Version comparison",0,0,1),("Score-history dashboard",0,0,1)]
_CMP_ROWS="".join(f'<tr><th scope="row">{f}</th><td>{_Y if a else _N}</td><td>{_Y if b else _N}</td><td>{_Y if c else _N}</td></tr>' for f,a,b,c in _CMP)

page("pricing.html","Pricing | Gold Strategy Lab","Inspector plans, one-off inspection reports and expert Pine Script services from Gold Strategy Lab.",f'''
<section class="hero pr-hero"><div class="wrap"><div class="eyebrow">Pricing</div><h1>Plans and pricing</h1><p class="lead">Monthly plans for the Inspector app, one-off strategy reports, and expert Pine Script work done by a person. All prices are in US dollars.</p>
<nav class="pr-jump" aria-label="Pricing sections"><a href="#plans">Inspector plans</a><a href="#reports">Inspection reports</a><a href="#services">Expert services</a><a href="#payment">Payment methods</a></nav></div></section>

<section id="plans" class="pr-sec"><div class="wrap"><div class="pr-head"><div><span class="pr-step">01</span><h2>Inspector plans</h2></div><p>Billed monthly. Cancel any time.</p></div>
<div class="pr-grid">
{_tier("Free","Audit your code at no cost","$0","","Open the inspector","/audit.html",["Pine code audit","Integrity and strategy checks","Performance metrics","AI Repair Studio scan and fix preview","Calculators and watchlist"],ghost=True)}
{_tier("Plus","Reports and deeper checks","$19","/ month","Subscribe to Plus","/account.html?buy=plus",["Strategy Health Score","Backtest reliability checks","Plain-language explanations","PDF and Excel reports","Apply AI Repair Studio fixes and download"],hot="Recommended",lead_in="Everything in Free, plus")}
{_tier("Premium","Track every version","$49","/ month","Subscribe to Premium","/account.html?buy=premium",["Version comparison","Score-history dashboard"],lead_in="Everything in Plus, plus")}
</div>
<p class="pr-note">Each button opens your account page with the payment options for that plan. Sign in with Google first so the payment is linked to your account.</p>
<details class="pr-cmp"><summary>Compare all plan features</summary><div class="pr-tbl"><table><thead><tr><th scope="col">Feature</th><th scope="col">Free</th><th scope="col">Plus</th><th scope="col">Premium</th></tr></thead><tbody>{_CMP_ROWS}</tbody></table></div></details>
</div></section>

<section id="reports" class="pr-sec alt"><div class="wrap"><div class="pr-head"><div><span class="pr-step">02</span><h2>Inspection reports</h2></div><p>One-off. A report on one strategy, delivered as a branded PDF.</p></div>
<div class="pr-grid">
{_offer("Basic Strategy Inspection","$29","one-off","Pine code inspection: integrity, repainting and strategy-logic findings with plain-language explanations.","/account.html?buy=insp-basic")}
{_offer("Professional Strategy Audit","$79","one-off","Everything in Basic, plus the Strategy Health Score, backtest reliability checks, performance analysis of your trade export and the branded PDF report.","/account.html?buy=insp-pro",hot="Recommended")}
{_offer("Advanced Strategy Audit","$149","one-off","Everything in Professional, plus advanced overfitting analysis, two-version comparison, deeper performance assessment and detailed improvement recommendations.","/account.html?buy=insp-adv")}
</div></div></section>

<section id="services" class="pr-sec"><div class="wrap"><div class="pr-head"><div><span class="pr-step">03</span><h2>Expert services</h2></div><p>Work done by a person, with 12+ years of experience: Pine Script development, strategy audits and custom indicators. Ordered and paid directly with Gold Strategy Lab, separate from the Inspector plans.</p></div>
<div class="pr-grid">
{_offer("Starter Review","$125","/ 1 day","Basic Pine Script review, simple indicator development or minor code modifications.","/account.html?buy=svc-starter")}
{_offer("Advance Solution","$225","/ 3 days","Advanced indicator development, strategy modifications or detailed technical auditing.","/account.html?buy=svc-advance")}
{_offer("Complete Solution","$375","/ 5 days","Custom strategy development, comprehensive technical auditing and a detailed PDF report.","/account.html?buy=svc-complete")}
</div>
<div class="pr-bar"><div><b>Hourly projects</b><span>$185 / hour for long-term or flexible projects.</span></div><a class="btn ghost" href="contact.html">Contact us</a></div>
</div></section>

<section id="payment" class="pr-sec alt"><div class="wrap"><div class="pr-head"><div><span class="pr-step">04</span><h2>Payment methods</h2></div><p>You pay on the provider's own secure page. We never see or store your card or wallet details.</p></div>
<div class="pr-pay">
<div class="pr-pm"><div class="pr-logos"><img src="assets/pay/paypal.svg" alt="PayPal" height="22"><img src="assets/pay/visa.svg" alt="Visa" height="16"><img src="assets/pay/mastercard.svg" alt="Mastercard" height="24"></div>
<div class="pr-pm-t"><h3>PayPal, Visa and Mastercard</h3><p>Pay with your PayPal balance or a Visa or Mastercard card through PayPal. Renews monthly until you cancel it in PayPal.</p></div>
<div class="pr-chips"><span>Renews monthly</span><span>Cancel any time</span></div></div>
<div class="pr-pm"><div class="pr-logos"><img src="assets/pay/binance.svg" alt="Binance Pay" height="24"><b>Binance Pay</b></div>
<div class="pr-pm-t"><h3>USDT with Binance Pay</h3><p>Pay one month in USDT with Binance Pay. It does not renew by itself, and crypto payments cannot be reversed.</p></div>
<div class="pr-chips"><span>One month</span><span>Cannot be reversed</span></div></div>
<div class="pr-pm"><div class="pr-logos"><img src="assets/pay/gcash.svg" alt="GCash" height="22"></div>
<div class="pr-pm-t"><h3>GCash (Philippines)</h3><p>Scan the QR in GCash and send the peso equivalent of the plan price. Then send the receipt to <a href="contact.html">us</a> with the email you log in with, and we activate your plan by hand. Each payment adds one month.</p>
<details class="pr-qr"><summary>Show the GCash QR code</summary><img src="assets/pay/gcash-qr.png" alt="GCash QR code" width="220" height="227" loading="lazy"></details></div>
<div class="pr-chips"><span>One month</span><span>Activated by hand</span></div></div>
</div>
<p class="pr-note">Other payment methods are not offered at the moment.</p></div></section>

<section class="pr-sec pr-end"><div class="wrap"><p>Results are historical statistics and static analysis. They are not financial advice and do not promise profits. See the <a href="disclaimer.html">risk disclaimer</a>.</p></div></section>''')


page("inspector.html","Try the inspector | Gold Strategy Lab","Audit your TradingView Pine Script in the browser: upload, review the findings and download a report. Free to start.",f'''
<section class="hero" style="padding-bottom:30px"><div class="wrap"><div class="eyebrow">The inspector</div><h1>Audit your Pine Script in minutes</h1>
<p class="lead">Upload an indicator or strategy, see confirmed errors and potential problems with line numbers, add your trade export, and download a report. It runs in your browser and never edits your code.</p>
<div class="cta"><a class="btn" id="launch" href="/audit.html">Launch the inspector</a><a class="btn ghost" href="pricing.html">See plans and payment options</a></div>
<p style="margin-top:14px;color:var(--mute)">Before you upload, see <a href="trust.html">how your files are handled</a>. Results come back in a few seconds.</p></div></section>
<section><div class="wrap"><h2>How it works</h2><div class="steps" style="max-width:760px">
<div class="step"><div><h3>1. Upload your strategy code</h3><p style="color:var(--mute);margin:0">Add one or more strategy files: Pine Script, MQL5/MQL4, Python, C# (cTrader, NinjaTrader), JavaScript/TypeScript, Java, EasyLanguage, thinkScript, AFL, or any other language for a basic check. They are analysed as they are.</p></div></div>
<div class="step"><div><h3>2. Review the findings</h3><p style="color:var(--mute);margin:0">Each finding has a rule id, line number, certainty level and a recommendation.</p></div></div>
<div class="step"><div><h3>3. Add your trade export and download the report</h3><p style="color:var(--mute);margin:0">Upload the TradingView "List of trades", then get a PDF or Excel report.</p></div></div></div></div></section>
<section class="alt"><div class="wrap"><h2>Pick your plan</h2><p class="lead">Start free. Upgrade when you want the Health Score, reliability checks and reports.</p>
<div class="grid g3" style="margin-top:22px">
<div class="card"><h3>Free</h3><div class="price">$0</div><ul class="tick"><li>Pine code audit</li><li>Integrity and strategy checks</li><li>Performance metrics</li></ul><p style="margin-top:16px"><a class="btn ghost" href="/audit.html">Start free</a></p></div>
<div class="card" style="border-color:var(--gold)"><h3>Plus</h3><div class="price">$19<small> / month</small></div><ul class="tick"><li>Everything in Free</li><li>Strategy Health Score</li><li>Reliability checks and PDF/Excel reports</li></ul><p style="margin-top:16px"><a class="btn" href="/account.html?buy=plus">Subscribe to Plus</a></p></div>
<div class="card"><h3>Premium</h3><div class="price">$49<small> / month</small></div><ul class="tick"><li>Everything in Plus</li><li>Version comparison</li><li>Score-history dashboard</li></ul><p style="margin-top:16px"><a class="btn" href="/account.html?buy=premium">Subscribe to Premium</a></p></div></div>
<p style="margin-top:18px;color:var(--mute)">PayPal, Visa, Mastercard, Binance Pay and GCash are accepted. Results are historical statistics and static analysis, not financial advice. See the <a href="disclaimer.html">risk disclaimer</a>.</p></div></section>''')

LEGAL_DESC={"Risk disclaimer": "Gold Strategy Lab is software, not financial advice. Backtests and statistics do not prove a strategy will be profitable, and trading carries a high risk of loss.", "Terms of use": "The terms for using the Gold Strategy Lab inspector: the service, your files, acceptable use, no advice or warranty, plans and payments, and intellectual property.", "Privacy notice": "What Gold Strategy Lab does with your uploaded files, member account, payments and chat messages, what we never do, and how visitor statistics are collected."}
def legal(fn,title,body,upd="20 December 2026",note="Plain-language draft; it should be reviewed by a qualified lawyer."):
    body=body.replace("__ANALYTICS_NOTE__",ANALYTICS_NOTE)
    page(fn,f"{title} | Gold Strategy Lab",LEGAL_DESC.get(title,title),f'<section style="padding-top:56px"><div class="wrap doc"><h1 style="font-size:38px">{title}</h1><p class="draft" style="color:var(--mute)">Last updated: {upd}. {note}</p>{body}</div></section>')
LEGAL_DESC["Delete your account"]="How to delete your Gold Strategy Lab account and data, for the website and the AI Inspector Studio and AI Repair Studio apps: steps, what is deleted and what is kept."
legal("delete-account.html","Delete your account",'''<p>This page explains how to delete your <b>Gold Strategy Lab</b> account and its data. It applies to the website goldstrategyinspector.com and to our apps <b>AI Inspector Studio</b> and <b>AI Repair Studio</b>, which share one account.</p>
<h2>Delete it yourself (takes a minute)</h2><ol><li>Open <a href="/account.html">My account</a> on goldstrategyinspector.com, or open My account from the menu in the app.</li><li>Sign in with the same Google account you use with us.</li><li>Open <b>Delete my account data</b> at the bottom of the page.</li><li>Type <b>DELETE</b> to confirm and press the delete button.</li></ol><p>Your data is deleted straight away. This cannot be undone.</p>
<h2>Or ask us</h2><p>Email <a href="mailto:support@goldstrategyinspector.com?subject=Delete%20my%20account">support@goldstrategyinspector.com</a> from the email address of your account with the subject &ldquo;Delete my account&rdquo;. We delete it within 30 days and confirm by email.</p>
<h2>What is deleted</h2><ul><li>Your member record (email address and name)</li><li>Your plan and the payment records we hold</li><li>All saved audit summaries (file names, file hashes and findings lists) and your watchlist</li></ul><p>We never store your source code, so there is no code to delete.</p>
<h2>What is kept</h2><ul><li>PayPal keeps its own record of any payment you made, under PayPal&rsquo;s rules. Deleting your account does <b>not</b> cancel a PayPal subscription: cancel it in PayPal first.</li><li>Anonymous visitor statistics, which are not linked to your account.</li></ul>
<h2>Only some of your data?</h2><p>You can delete single saved audits in My account at any time without deleting your account.</p>''',upd="23 December 2026")
# ---- Trader Tools app: Google Play needs both addresses. Keep the file names. ----
LEGAL_DESC["Trader Tools privacy policy"]="What the Trader Tools gold signals app by Gold Strategy Lab collects, why, who receives it, how long it is kept and how to delete it."
legal("trader-tools-privacy.html","Trader Tools privacy policy",'''<p>This policy covers <b>Trader Tools</b>, the gold signals app for Android made by <b>Gold Strategy Lab</b>. Our website and our other apps have <a href="privacy.html">their own privacy notice</a>.</p>
<h2>In short</h2><ul><li>We collect only what is needed to sign you in and open your plan.</li><li>There are no ads and no advertising trackers in the app.</li><li>We do not sell your data.</li><li>You can delete your account in the app at any time.</li></ul>
<h2>What we collect and why</h2><ul><li><b>Your Google account details:</b> email address, name and Google account ID. We use them to create your account and recognise you when you sign in. We never receive your Google password.</li><li><b>Sign-in records:</b> when you created your account, when you last signed in, and a scrambled (hashed) copy of your sign-in code. We use them to keep you signed in safely.</li><li><b>Subscription details:</b> the purchase code from Google Play, the plan, its status and its end date. We use them to open the plan you paid for. We never see your card or bank details.</li><li><b>Phone alerts, only if you turn them on:</b> the address Google gives your phone for messages, the charts and quiet hours you choose, and the time difference of your phone. We use them to send you the alerts you asked for.</li><li><b>Technical data:</b> like every online service, our server receives your IP address and the time of each request. We use this to run and protect the service.</li><li><b>Messages you send us:</b> if you email support, we keep the email to answer you.</li></ul><p>The app does not ask for your location, contacts, photos, camera, microphone or files. It does not connect to your broker or trading account.</p>
<h2>What stays on your phone</h2><p>The app saves your sign-in, your chart filter and the latest signals on your phone, so it opens quickly and also works without internet. The sign-in is encrypted. Signing out removes your sign-in and the saved signals. Uninstalling the app removes everything it saved.</p>
<h2>Who receives data</h2><ul><li><b>Google</b> handles sign-in and all payments, under <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Google&rsquo;s privacy policy</a>. When you buy a plan, we send Google Play a scrambled code for your account, not your email address, so the purchase can be matched to you.</li><li><b>Google</b> also delivers the phone alerts, through its Firebase service. An alert contains the signal, not your name or email address.</li><li><b>Our hosting provider</b> stores the data and runs the server for us.</li><li><b>Authorities,</b> only if the law requires it.</li></ul><p>Nobody else receives your data. These companies may store it in other countries than yours.</p>
<h2>How long we keep it</h2><ul><li>Your account and subscription details: until you delete your account.</li><li>Your sign-in: it ends after 60 days without use, or when you sign out.</li><li>Your phone&rsquo;s address for alerts: until you turn alerts off, sign out or delete your account.</li><li>Backup copies and technical logs: up to 30 days.</li></ul>
<h2>How we protect it</h2><p>Data travels between the app and our server over an encrypted connection. Our server checks every sign-in and every purchase with Google.</p>
<h2>Your choices</h2><ul><li><b>Delete your account:</b> in the app, or by email. See <a href="trader-tools-delete-account.html">how to delete your Trader Tools account</a>.</li><li><b>See, correct or get a copy of your data:</b> email us from the address of your account. We answer within 30 days.</li><li><b>Complain:</b> you can also contact the data protection authority in your country.</li></ul><p>If your country&rsquo;s law asks for a legal reason: we use your account and subscription details to provide the service you asked for, and technical data to keep it safe.</p>
<h2>Age</h2><p>Trader Tools is for people aged 18 or older. We do not knowingly collect data from children. If you think a child has signed in, tell us and we will delete the account.</p>
<h2>Changes</h2><p>If the app starts to collect something new, we update this page first and change the date at the top.</p>
<h2>Contact</h2><p>Gold Strategy Lab, <a href="mailto:support@goldstrategyinspector.com?subject=Trader%20Tools%20privacy">support@goldstrategyinspector.com</a></p>''',upd="25 December 2026",note="App: Trader Tools by Gold Strategy Lab.")
LEGAL_DESC["Delete your Trader Tools account"]="How to delete your account in the Trader Tools app by Gold Strategy Lab: the steps, what is deleted, what is kept, and how to cancel your subscription."
legal("trader-tools-delete-account.html","Delete your Trader Tools account",'''<p>This page is for <b>Trader Tools</b>, the gold signals app by <b>Gold Strategy Lab</b>. For our website, AI Inspector Studio and AI Repair Studio, see <a href="delete-account.html">delete your account</a>.</p>
<div class="banner" style="margin:18px 0"><b>Do you have a paid plan?</b> Cancel it in <a href="https://play.google.com/store/account/subscriptions" target="_blank" rel="noopener noreferrer">Google Play subscriptions</a> first. Deleting your account does not cancel the subscription, and Google Play would keep charging you.</div>
<h2>Delete it in the app</h2><ol><li>Open Trader Tools and tap <b>More</b>, then <b>Profile</b>.</li><li>Tap <b>Delete account</b> at the bottom.</li><li>Tap <b>Delete account</b> again to confirm.</li></ol><p>Your account is deleted straight away. This cannot be undone.</p>
<h2>Without the app</h2><p>Email <a href="mailto:support@goldstrategyinspector.com?subject=Delete%20my%20Trader%20Tools%20account">support@goldstrategyinspector.com</a> from the email address of your account, with the subject &ldquo;Delete my Trader Tools account&rdquo;. We delete it within 30 days and confirm by email. You do not need to install the app again.</p>
<h2>What is deleted</h2><ul><li>Your email address, name and Google account ID</li><li>Your sign-ins on all phones</li><li>The subscription details we hold</li></ul>
<h2>What is kept</h2><ul><li>Backup copies and technical logs, for up to 30 days. After that they are deleted too.</li><li>Google keeps its own record of your payments, under Google&rsquo;s rules.</li><li>If you emailed us, that email stays in our mailbox until you ask us to delete it.</li></ul>
<h2>Only some of your data?</h2><p>You can ask us to delete part of your data without closing your account. Email us at the same address and tell us what to remove.</p>
<p>More about your data: <a href="trader-tools-privacy.html">Trader Tools privacy policy</a>.</p>''',upd="25 December 2026",note="App: Trader Tools by Gold Strategy Lab.")
legal("disclaimer.html","Risk disclaimer",'''<h2>Not financial advice</h2><p>Gold Strategy Lab&trade; provides trading software, TradingView strategies, market research and live gold trading signals (in our Telegram channels and on our Facebook page). All of it is for education and information only. It is not investment, tax or legal advice, and it is not a recommendation for your personal situation. We are not a broker or a licensed adviser, and every trade you place is your own decision.</p>
<h2>About our signals</h2><p>A signal shows an entry, stop loss and take profit from our own analysis. Signals can arrive late, be wrong or hit their stop loss, and prices at your broker can differ from ours. Past signal results do not show future results. Use your own risk management and never risk money you cannot afford to lose.</p>
<h2>Past results</h2><p>Backtest and historical statistics do not show that a strategy is or will be profitable. Real results differ because of slippage, costs, liquidity, changing markets and mistakes in data or code.</p>
<h2>Risk of loss</h2><p>Trading leveraged products such as gold, forex, futures and crypto carries a high risk of loss, and you can lose more than you expect. Only trade money you can afford to lose and seek independent advice if unsure.</p>
<h2>Tool limits</h2><p>The inspector uses static rules and may miss problems or report ones that are not real. It does not replace the TradingView compiler, your own testing or forward testing. You are responsible for any decision you make.</p>
<h2>No affiliation</h2><p>Gold Strategy Lab is independent and is not affiliated with, endorsed by or sponsored by TradingView, Inc.</p>''',upd="28 December 2026")
legal("terms.html","Terms of use",'''<h2>1. The service</h2><p>Gold Strategy Lab offers a web tool to inspect Pine Script files and trade exports. It is offered as a free plan and as paid monthly plans. All plans are provided as is, with no guarantee of availability or accuracy.</p>
<h2>2. Your files</h2><p>You keep all rights to what you upload. Only upload files you have the right to use. We analyse them to produce your results and never change them. Please do not upload anything you are not allowed to share.</p>
<h2>3. Acceptable use</h2><p>Do not attack, overload or reverse-engineer the service, try to access other users' data, or use it for anything unlawful.</p>
<h2>4. No advice, no warranty</h2><p>Results are informational only; see the <a href="disclaimer.html">risk disclaimer</a>. To the extent allowed by law, we are not liable for losses arising from use of the service or from trading decisions.</p>
<h2>5. Plans, payments and changes</h2><p>The Free plan costs nothing. Plus ($19/month) and Premium ($49/month) are paid monthly plans; see the <a href="pricing.html">pricing page</a> for what each includes and how to pay. PayPal and card subscriptions renew monthly until you cancel them in PayPal. A Binance Pay or GCash payment covers one month and does not renew by itself; crypto payments cannot be reversed. We may change or stop the service, its plans and prices, and these terms. We will give notice on this site before a price change applies to you.</p>
<h2>6. Intellectual property</h2><p>The Gold Strategy Lab name and logo, the website and app design, layout, colours and look, and all text, graphics, guides, reports, videos and software on this site belong to Gold Strategy Lab and are protected by copyright and trademark law. You may link to us and quote short passages with credit. You may not copy, reproduce, scrape or republish our content or code, use automated tools or AI training crawlers to collect it, frame or mirror our pages, or create a site, app or brand designed to imitate or be mistaken for Gold Strategy Lab. We act on copies, including through takedown notices to hosts and search engines.</p>
<h2>7. Fake sites and impersonation</h2><p>Our only website is goldstrategyinspector.com and its app at app.goldstrategyinspector.com. We never ask for passwords, and payments are only made on the provider's own page linked from these sites. If you see a site, account or message pretending to be us, please tell us through the <a href="contact.html">contact page</a>.</p>
<h2>8. Contact</h2><p>See the <a href="contact.html">contact page</a> for how to reach us about questions, orders and payments.</p>''',upd="21 December 2026")
legal("privacy.html","Privacy notice",'''<h2>What we handle</h2><p>When you upload a Pine Script or trade file, it is processed in memory on our server to produce your results. In the current setup the server does not store uploaded files and does not keep a copy after your session ends.</p><h2>Member accounts</h2><p>If you sign up, sign-in is handled by Google (OpenID Connect); we never receive or store your password. We store your email address, your watchlist, and the audit summaries you choose to save (file name, file hash and the findings list, never your source code). You can delete individual saved audits, or all your data, from the &ldquo;My account&rdquo; tab at any time (see <a href="delete-account.html">how to delete your account</a>).</p><h2>Optional AI assistant</h2><p>If the &ldquo;Ask the Inspector&rdquo; assistant is switched on, the findings (rule ids, line numbers, messages) and summary statistics of your audit, plus your question, are sent to an AI provider (Anthropic) to write the answer. Your Pine source lines are not sent. If the assistant is off, nothing is sent.</p>
<h2>Chat assistant</h2><p>The "Ask us" chat on this website is a simple quick-answers bot. It runs entirely in your browser and matches your question to answers written from our own pages. It is not an AI, and what you type is not sent to us or to anyone else, and is not stored. Please still avoid typing passwords, API keys or other private details.</p>
<h2>Payments and orders</h2><p>Card, PayPal and Binance Pay payments are made on the provider's own page: we never see or store your card or wallet details. For each order we record your login email, what you bought, the amount, the payment provider and its status, so we can deliver it. If you pay by GCash, we keep the receipt you send us for the same purpose. We never ask for passwords.</p>
<h2>What we do not do</h2><p>We do not sell your data and this website does not use advertising cookies.</p>__ANALYTICS_NOTE__
<h2>Technical data</h2><p>Our hosting providers (Render for the application and Cloudflare for the domain and DNS) may process technical data such as IP addresses and request logs to run and secure the service, under their own policies.</p>
<h2>Downloads</h2><p>Reports you download are generated for you and are not kept by us.</p>
<h2>Future changes</h2><p>If we add accounts, saved history or payments, this notice will be updated first and will explain what is collected and why.</p>''')
print(sorted(os.listdir(".")))

# ---------------- Scripts page ----------------
SCRIPTS=[
("Strategy","AM Pro Q1 · XAUUSD 5M–4H Strategy [Gold Strategy Lab™]","Our most advanced gold (XAUUSD) strategy, for the 15M, 30M, 1H and 4H charts, with 5M available. It runs 20 different entry strategies from one shared account, and every trade has its own stop loss and take profit. Invite-only, for paid subscribers.","https://www.tradingview.com/script/A50E8CX8-AM-Pro-Q1-XAUUSD-5M-4H-Advanced-Strategy-Gold-Strategy-Lab-TM/"),
("Strategy","AM Pro · XAUUSD 20-Engine Strategy [Gold Strategy Lab™]","A gold (XAUUSD) strategy that runs up to 20 entry models side by side from one shared account. Signals are checked against the daily trend, trades are sized from a fixed percentage risk, and exits aim at validated price levels. Invite-only.","https://www.tradingview.com/script/QaJ7finy-Aurum-Matrix-20-XAUUSD-20-Engine-Strategy-Vol2-0/"),
("Strategy","AM Lite · XAUUSD 5-Engine Strategy [Gold Strategy Lab™]","A ready-to-use gold (XAUUSD) strategy for the 15M and 1H charts. It runs five selected entry models on each timeframe from one shared account, with fixed risk per trade. Nothing to set up: add it to a 15M or 1H XAUUSD chart. Free and public.","https://www.tradingview.com/script/4PEh6RT0-Aurum-Matrix-20-XAUUSD-20-Engine-Strategy/"),
("Strategy","k-NN 5 Day Strategy [Gold Strategy Lab™]","A multi-session gold strategy with a separate plan for each weekday, Smart Money Concepts and market-structure analysis, and an adaptive k-nearest-neighbours score. Built mainly for the 1H chart, with 15M and 30M support.","https://www.tradingview.com/script/0Ckswz6w-XAUUSD-Adaptive-Machine-Learning-5-Day-Strategy-k-NN-v2-6/"),
("Strategy","XAUUSD SEZ Strategy [Gold Strategy Lab™]","A multi-layer testing framework for gold with six independent entry models, from displacement candles to liquidity sweeps, plus a Market Trap Detector that marks ten kinds of trap on the chart.","https://www.tradingview.com/script/jhbWUHWS-XAUUSD-Smart-Entry-Zones-Strategy/"),
("Indicator","Karat Liquidity Map [Gold Strategy Lab™]","A liquidity map for gold. It draws the levels where stop orders tend to gather, ranks them by importance, and marks when price sweeps one and closes back. A context tool, not a signal.","https://www.tradingview.com/script/tkSPCnye-Karat-Liquidity-Map/"),
("Indicator","79Au Gold Heat Clock","A 24-hour volatility clock for XAUUSD. It turns gold's hourly history on your own chart into colour-coded tiles showing how far, and in which direction, gold usually moves each hour.","https://www.tradingview.com/script/VygeHS5g-79Au-Gold-Heat-Clock/"),
("Indicator","XAUUSD Smart Entry Zones","A charting tool for gold combining Smart Money and ICT concepts: fair value gaps, displacement, market structure, liquidity sweeps and volatility-based trade management.","https://www.tradingview.com/script/hAjSoH8j-XAUUSD-SMART-ENTRY-ZONES/")]
_THUMB={"A50E8CX8":1798180980,"tkSPCnye":1797504929,"QaJ7finy":1797605300,"jhbWUHWS":1797248425,"0Ckswz6w":1797247024,"4PEh6RT0":1797605125,"VygeHS5g":1796660954,"hAjSoH8j":1797343011}
_TAGS={"A50E8CX8":"multi","QaJ7finy":"multi","4PEh6RT0":"multi","0Ckswz6w":"ml structure","jhbWUHWS":"liquidity structure","tkSPCnye":"liquidity","VygeHS5g":"volatility","hAjSoH8j":"liquidity structure"}
_INVITE={"A50E8CX8","QaJ7finy","jhbWUHWS","VygeHS5g","hAjSoH8j"}  # invite-only on TradingView (checked 29 Dec 2026); the others are free to use
_PRICE={}  # price tag of an invite-only script, set by the owner only, for example {"A50E8CX8":"$00 / month"}; empty = the tag says "Invite-only"
_FILTERS=[("all","All"),("free","Free to use"),("invite","Invite-only"),("strategy","Strategies"),("indicator","Indicators"),("ml","Machine learning"),("liquidity","Liquidity"),("structure","Market structure"),("multi","Multi-engine"),("volatility","Volatility")]
def _card(t,n,d,u):
    cls="t-pot" if t=="Strategy" else "t-info"
    sid=u.split("/script/")[1].split("-")[0]
    img='<img src="https://s3.tradingview.com/%s/%s_mid.webp?v=%d" alt="%s chart preview" loading="lazy" decoding="async" referrerpolicy="no-referrer" width="640" height="360">'%(sid[0].lower(),sid,_THUMB[sid],n.replace('"',"&quot;"))
    tags=t.lower()+" "+_TAGS.get(sid,"")+(" invite" if sid in _INVITE else " free")
    price='<span class="sc-price%s"><b>%s</b></span>'%(("",_PRICE.get(sid,"Invite-only")) if sid in _INVITE else (" free","Free to use"))
    inv=sid in _INVITE  # invite-only: ask us on our own contact page; free: opens where it is published
    u='contact.html' if inv else u+'" target="_blank" rel="noopener noreferrer'
    return ('<a class="sc" data-tags="'+tags+'" href="%s"><div class="sc-img">%s<span class="sc-tag %s">%s</span>'+price+'</div>'
            '<div class="sc-body"><h3>%s</h3><p>%s</p><div class="sc-foot"><span>by markdemillionairex</span><b>'+("Ask for access" if inv else "Open it free")+' &rarr;</b></div></div></a>') % (u,img,"st" if t=="Strategy" else "in",t,n,d)
_strat="".join(_card(*s) for s in SCRIPTS if s[0]=="Strategy")
_ind="".join(_card(*s) for s in SCRIPTS if s[0]=="Indicator")
_fbar='<div class="sc-filter" role="toolbar" aria-label="Filter scripts">'+"".join('<button type="button" data-f="%s"%s>%s</button>'%(k,' aria-pressed="true"' if k=="all" else ' aria-pressed="false"',v) for k,v in _FILTERS)+'</div>' 
_body=('<section class="hero" style="padding-bottom:30px"><div class="wrap"><div class="eyebrow">Made by Gold Strategy Lab&trade;</div><h1>Strategies and indicators for <em>gold</em></h1>'
 '<p class="lead">Built by Gold Strategy Lab&trade;. The inspector is how we check our own work.</p>'
 '<div class="cta"><a class="btn" href="#access">How to get access</a></div></div></section>'
 '<section><div class="wrap"><h2>All scripts</h2><div class="rule"></div>'+_fbar+'<div class="sc-grid" id="scgrid">'+_strat+_ind+'</div><p class="sc-empty" hidden>No scripts in this group yet.</p></div></section>'
 '<section class="alt" id="access"><div class="wrap"><h2>How to get access</h2><div class="rule"></div><div class="steps sc-steps">'
 '<div class="step"><div><h3>Pick a script</h3><p>A green tag means free: open it and use it straight away. A gold tag means invite-only.</p></div></div>'
 '<div class="step"><div><h3>Send us a message</h3><p>Use our contact page. Tell us which script you want and your TradingView username.</p></div></div>'
 '<div class="step"><div><h3>Find it on your chart</h3><p>After we add you, it is on your chart under Indicators, then Invite-only scripts.</p></div></div></div>'
 '<div class="cta"><a class="btn" href="contact.html">Ask for access</a></div></div></section>'
 '<section><div class="wrap"><div class="banner"><b>Read this first.</b> These scripts are analysis tools for education and information only. They are not personal financial advice and do not promise any result. Backtest results are historical and do not show that a strategy is or will be profitable. Trading carries a high risk of loss. Scripts run on TradingView and are not affiliated with or endorsed by it. See the <a href="disclaimer.html">risk disclaimer</a>.</div></div></section>')
page("scripts.html","Scripts | Gold Strategy Lab™","Gold strategies and indicators by Gold Strategy Lab™: AM Pro Q1, AM Pro, AM Lite, k-NN 5 Day Strategy, XAUUSD SEZ Strategy, Karat Liquidity Map and Gold Heat Clock.",_body)

_CI={"mail":'<path d="M3 6h18v12H3z"/><path d="m3 7 9 6 9-6"/>',
     "chat":'<path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.2A8 8 0 1 1 20 12z"/>',
     "send":'<path d="M21 3 10 14"/><path d="M21 3 14 21l-4-7-7-4z"/>',
     "chart":'<path d="M3 3v18h18"/><path d="m7 15 4-5 3 3 5-7"/>'}
def _cicon(k): return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+_CI[k]+'</svg>'
_MAIL="&#109;&#97;&#114;&#107;&#100;&#101;&#109;&#105;&#108;&#108;&#105;&#111;&#110;&#97;&#105;&#114;&#101;&#120;&#64;&#103;&#109;&#97;&#105;&#108;&#46;&#99;&#111;&#109;"
_WA="&#104;&#116;&#116;&#112;&#115;&#58;&#47;&#47;&#119;&#97;&#46;&#109;&#101;&#47;&#54;&#51;&#57;&#50;&#48;&#53;&#52;&#54;&#52;&#55;&#49;&#53;"
def _ch(icon,name,use,text,href,cta,ext=True):
    t=' target="_blank" rel="noopener noreferrer"' if ext else ""
    return (f'<a class="ct-ch" href="{href}"{t}><span class="ct-ic">{_cicon(icon)}</span><span class="ct-tx"><span class="ct-use">{use}</span>'
            f'<b>{name}</b><span class="ct-d">{text}</span></span><span class="ct-go">{cta}</span></a>')

_SUP="&#115;&#117;&#112;&#112;&#111;&#114;&#116;&#64;&#103;&#111;&#108;&#100;&#115;&#116;&#114;&#97;&#116;&#101;&#103;&#121;&#105;&#110;&#115;&#112;&#101;&#99;&#116;&#111;&#114;&#46;&#99;&#111;&#109;"
def _cx_ch(icon,name,use,val,href,ext=True):
    t=' target="_blank" rel="noopener noreferrer"' if ext else ""
    return (f'<a class="cx-ch" href="{href}"{t}><span class="cx-ic">{_cicon(icon)}</span><span class="cx-chx"><b>{name}</b><small>{use}</small>'
            f'<span class="cx-v">{val}</span></span><span class="cx-ar" aria-hidden="true">&rarr;</span></a>')
_CX_TICK='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>'
page("contact.html","Contact | Gold Strategy Lab","Contact Gold Strategy Lab: questions about the inspector and audit reports, orders and payments, or our TradingView scripts.",f'''
<section class="hero pr-hero cx-hero"><div class="wrap"><div class="eyebrow">Contact</div><h1>Talk to <span class="cx-gold">Gold Strategy Lab<sup class="cx-tm">&trade;</sup></span></h1>
<p class="lead">Trading Technology &amp; Research. Questions about the inspector, an audit report, an order or our TradingView scripts: send us a message or use one of our official channels.</p>
<ul class="cx-facts"><li>{_CX_TICK}Official channels only</li><li>{_CX_TICK}Secure checkout: PayPal, cards, Binance Pay, GCash</li><li>{_CX_TICK}Gold (XAU/USD) specialists</li></ul></div></section>
<section class="pr-sec cx-sec"><div class="wrap"><div class="cx-grid">
<div class="cx-card cx-form-card"><div class="cx-ch-h"><span class="pr-step">01</span><h2>Send us a message</h2><p>It goes straight to our support team, and we reply to the e-mail you enter.</p></div>
<form id="cx-form" class="cx-form" novalidate autocomplete="on">
<div class="cx-row"><label><span>Your name</span><input name="name" type="text" maxlength="80" autocomplete="name" placeholder="Your name"></label>
<label><span>E-mail <em>*</em></span><input name="email" type="email" maxlength="254" autocomplete="email" required placeholder="you@example.com"></label></div>
<label><span>Topic</span><select name="topic"><option>Inspector and audit reports</option><option>Orders and payments</option><option>TradingView scripts</option><option>Business and partnerships</option><option>Something else</option></select></label>
<label><span>Message <em>*</em></span><textarea name="message" rows="6" maxlength="2000" required placeholder="How can we help? For an audit, include the rule id (for example INT003)."></textarea></label>
<label class="cx-hp" aria-hidden="true">Website<input name="website" type="text" tabindex="-1" autocomplete="off"></label>
<div class="cx-send"><button class="btn" type="submit">Send message</button><small>Please never send passwords, API keys or card numbers.</small></div>
<p class="cx-out" role="status" hidden></p></form></div>
<aside class="cx-side">
<div class="cx-card"><div class="cx-ch-h"><span class="pr-step">02</span><h2>Official channels</h2></div>
<div class="cx-chs">
{_cx_ch("mail","E-mail","Support, orders and business",_SUP,"mailto:"+_SUP,ext=False)}
{_cx_ch("send","Telegram","Usually the fastest reply","Message us",SOCIALS[1][1])}
{_cx_ch("chat","WhatsApp","Questions and feedback","Chat with us",_WA)}
{_cx_ch("chart","TradingView","Our scripts and profile","Open profile",SOCIALS[0][1])}
</div></div>
<div class="cx-card cx-orders"><h3>Orders and payments</h3><p>Paid for a plan, a report or a service? Send us:</p>
<ol class="cx-steps"><li><b>Your login e-mail</b><span>So we can find your account.</span></li><li><b>What you bought</b><span>The plan, report or service, and any notes.</span></li>
<li><b>Your files or receipt</b><span>The Pine file or trade export. Paid with GCash? Add the receipt screenshot.</span></li></ol></div>
</aside></div></div></section>
<section class="pr-sec alt cx-faq-sec"><div class="wrap"><div class="pr-head"><div><span class="pr-step">03</span><h2>Before you write</h2></div><p>Quick answers to the questions we get most.</p></div>
<div class="cx-faq">
<details><summary>I paid with GCash. How is my plan activated?</summary><p>Send the receipt screenshot with the e-mail you log in with. We check it and activate your plan by hand; each payment adds one month.</p></details>
<details><summary>Do I need to share my full source code for an audit question?</summary><p>No. Describe the problem and the rule id from your report (for example INT003). That is usually enough for us to help.</p></details>
<details><summary>Do you give trading or investment advice?</summary><p>No. Gold Strategy Lab builds and audits trading tools. Nothing we send is financial advice, and trading involves a substantial risk of loss.</p></details>
<details><summary>How do I know a message really comes from you?</summary><p>Our only website is goldstrategyinspector.com. We never ask for passwords, and payments are only made on the provider's own page linked from our site. If something looks like an imitation, tell us through this page.</p></details>
</div></div></section>
<section class="pr-sec"><div class="wrap"><div class="pr-head"><div><span class="pr-step">04</span><h2>Follow Gold Strategy Lab</h2></div><p>News, videos and script updates. Send a direct message or leave a comment.</p></div>
<div class="ct-soc">{SOCIAL_HTML}</div></div></section>''')


# ---------------- Guides ----------------
from urllib.parse import quote as _q
_SH_ICO={"fb":'<path d="M14 8h3V4h-3c-2.8 0-4.5 1.8-4.5 4.6V11H7v4h2.5v9h4v-9h3l.5-4h-3.5V8.8c0-.5.3-.8.5-.8z"/>',
 "x":'<path d="M17.8 3h3.1l-6.8 7.8 8 10.2h-6.3l-4.9-6.4L5.3 21H2.2l7.3-8.3L1.8 3h6.4l4.4 5.8L17.8 3zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5z"/>',
 "in":'<path d="M4.9 8.5h3.6V20H4.9zM6.7 3a2.1 2.1 0 1 1 0 4.2 2.1 2.1 0 0 1 0-4.2zM10.6 8.5h3.4v1.6h.1c.5-.9 1.6-1.9 3.4-1.9 3.6 0 4.3 2.4 4.3 5.5V20h-3.6v-5.6c0-1.3 0-3-1.9-3s-2.1 1.4-2.1 2.9V20h-3.6z"/>',
 "wa":'<path d="M12 2.2a9.8 9.8 0 0 0-8.4 14.9L2.2 21.8l4.8-1.3A9.8 9.8 0 1 0 12 2.2zm0 17.8a8 8 0 0 1-4.1-1.1l-.3-.2-2.9.8.8-2.8-.2-.3A8 8 0 1 1 12 20zm4.4-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8 1c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6.5-.1 1.4-.6 1.6-1.1.2-.6.2-1 .1-1.1l-.5-.3z"/>',
 "tg":'<path d="M21.5 3.6 2.9 10.8c-1.3.5-1.2 1.2-.2 1.5l4.8 1.5 1.8 5.6c.2.6.4.8.9.8.4 0 .6-.2.9-.4l2.3-2.2 4.7 3.5c.9.5 1.5.2 1.7-.8l3.1-14.6c.3-1.3-.5-1.9-1.4-1.5zM8.7 13.4l9.7-6.1c.5-.3.9-.1.5.2l-8 7.3-.3 3.4-1.9-4.8z"/>',
 "rd":'<path d="M22 12.1a2.2 2.2 0 0 0-3.7-1.5 10.7 10.7 0 0 0-5.7-1.8l1-4.6 3.2.7a1.6 1.6 0 1 0 .2-1l-3.6-.8a.5.5 0 0 0-.6.4l-1.1 5.3a10.8 10.8 0 0 0-5.8 1.8 2.2 2.2 0 1 0-2.4 3.6 4.3 4.3 0 0 0 0 .7c0 3.4 4 6.2 8.9 6.2s8.9-2.8 8.9-6.2a4.3 4.3 0 0 0 0-.7 2.2 2.2 0 0 0 1.2-2zM7.3 13.7a1.6 1.6 0 1 1 1.6 1.6 1.6 1.6 0 0 1-1.6-1.6zm8.9 4.2a5.8 5.8 0 0 1-4.2 1.3 5.8 5.8 0 0 1-4.2-1.3.4.4 0 0 1 .6-.6 4.9 4.9 0 0 0 3.6 1 4.9 4.9 0 0 0 3.6-1 .4.4 0 1 1 .6.6zm-.3-2.6a1.6 1.6 0 1 1 1.6-1.6 1.6 1.6 0 0 1-1.6 1.6z"/>',
 "ln":'<path d="M10.6 13.4a1 1 0 0 0 1.4 0l4-4a3 3 0 0 0-4.2-4.2L10.4 6.6a1 1 0 0 0 1.4 1.4l1.4-1.4a1 1 0 0 1 1.4 1.4l-4 4a1 1 0 0 0 0 1.4zm2.8-2.8a1 1 0 0 0-1.4 0l-4 4a3 3 0 0 0 4.2 4.2l1.4-1.4a1 1 0 0 0-1.4-1.4l-1.4 1.4a1 1 0 0 1-1.4-1.4l4-4a1 1 0 0 0 0-1.4z"/>'}
def _share(fn,title):
    u=_q(SITE+"/"+fn,safe=""); t=_q(title,safe="")
    L=[("fb","Facebook","https://www.facebook.com/sharer/sharer.php?u="+u),
       ("x","X","https://twitter.com/intent/tweet?url="+u+"&amp;text="+t),
       ("in","LinkedIn","https://www.linkedin.com/sharing/share-offsite/?url="+u),
       ("wa","WhatsApp","https://wa.me/?text="+t+"%20"+u),
       ("tg","Telegram","https://t.me/share/url?url="+u+"&amp;text="+t),
       ("rd","Reddit","https://www.reddit.com/submit?url="+u+"&amp;title="+t)]
    ico=lambda k:'<svg viewBox="0 0 24 24" aria-hidden="true">'+_SH_ICO[k]+'</svg>'
    return ('<div class="share" role="group" aria-label="Share this article"><span class="share-l">Share</span>'
      +"".join(f'<a class="sh sh-{k}" href="{h}" target="_blank" rel="noopener nofollow" title="Share on {n}" aria-label="Share on {n}">{ico(k)}</a>' for k,n,h in L)
      +f'<button type="button" class="sh sh-ln" data-copy="{SITE}/{fn}" title="Copy link" aria-label="Copy link">{ico("ln")}</button>'
      +'<span class="share-ok" hidden>Link copied</span></div>')
_G_TITLE="How to check if a Pine Script repaints (and fix it)"
_G_DESC="Find out if a TradingView indicator or strategy repaints: 4 quick tests, the 7 most common causes in Pine Script v5/v6 and the code fixes for each."
_G_LD='<script type="application/ld+json">'+_json.dumps({"@context":"https://schema.org","@type":"Article","headline":_G_TITLE,"description":_G_DESC,
  "datePublished":"2026-12-21","dateModified":"2026-12-21","author":{"@type":"Organization","name":"Gold Strategy Lab","url":SITE+"/"},
  "publisher":{"@id":SITE+"/#org"},"image":SITE+"/assets/og.png","mainEntityOfPage":SITE+"/pine-script-repainting.html"})+'</script>'
page("pine-script-repainting.html",_G_TITLE+" | Gold Strategy Lab",_G_DESC,
  '<section style="padding-top:56px"><div class="wrap doc guide"><div class="eyebrow">Guide</div><h1 style="font-size:38px">'+_G_TITLE+'</h1>'
  +'<p class="draft" style="color:var(--mute)">Gold Strategy Lab &middot; 21 December 2026 &middot; 8 min read</p>'
  +_share("pine-script-repainting.html",_G_TITLE)
  +open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"content","pine-script-repainting.html"),encoding="utf8").read()
  +_share("pine-script-repainting.html",_G_TITLE)+'</div></section>'+_G_LD)

# ---------------- Insights (articles) ----------------
_INSIGHTS=[
  ("convert-pine-script-v4-to-v5.html","Convert Pine Script v4 to v5: the changes that break old scripts",
   "Why old TradingView scripts stop compiling and how to convert Pine Script v4 to v5 (and v6): study(), ta., request.security, input.int, transp, iff and when=.","2026-12-23","8 min read","Pine Script"),
  ("tradingview-alerts-alertcondition.html","How to add alerts to a TradingView indicator: alertcondition() vs alert()",
   "Add alerts to a Pine Script indicator: alertcondition() vs alert(), placeholders, once per bar close, alerts that vanish, strategy alerts and webhooks for bots.","2026-12-23","7 min read","Pine Script"),
  ("mql-expert-advisor-mistakes.html","MQL4 and MQL5 Expert Advisor mistakes: 7 checks before you trade live",
   "7 coding mistakes that make MetaTrader Expert Advisors lose money live: unchecked OrderSend, no stop, price ==, bar 0 signals, Sleep(), MQL5 handles, strict mode.","2026-12-23","8 min read","MetaTrader"),
  ("pine-script-lookahead-bias.html","Lookahead bias in Pine Script: how to spot it and fix it",
   "How lookahead bias gets into TradingView Pine Script strategies (request.security, pivots, same-bar fills, plot offsets), how to spot it fast and the fixes.","2026-12-22","9 min read","Pine Script"),
  ("tradingview-backtest-misleading.html","Why your TradingView backtest may be misleading: 8 assumptions to check",
   "Commission, slippage, spread, intrabar fills, limit orders, Heikin Ashi, compounding and over-fitting: 8 assumptions that make TradingView backtests look too good.","2026-12-22","9 min read","Backtesting"),
  ("profit-factor-strategy-quality.html","Why profit factor alone cannot judge a trading strategy",
   "Profit factor is gross profit divided by gross loss. Five ways it misleads (sample size, outliers, drawdown, costs, over-fitting) and what to read next to it.","2026-12-22","7 min read","Strategy metrics"),
]
_ALL_ART=[("pine-script-repainting.html",_G_TITLE,_G_DESC,"2026-12-21","8 min read","Pine Script")]+_INSIGHTS
def _more(cur):
    return ('<div class="ins-more"><b>More from Insights</b>'+"".join(f'<a href="{f}">{t}</a>' for f,t,*_ in _ALL_ART if f!=cur)
            +'<a href="insights.html">All articles &rarr;</a></div>')
for _f,_t,_d,_dt,_rt,_cat in _INSIGHTS:
    _ld='<script type="application/ld+json">'+_json.dumps({"@context":"https://schema.org","@type":"Article","headline":_t,"description":_d,
      "datePublished":_dt,"dateModified":_dt,"author":{"@type":"Organization","name":"Gold Strategy Lab","url":SITE+"/"},
      "publisher":{"@id":SITE+"/#org"},"image":SITE+"/assets/og.png","mainEntityOfPage":SITE+"/"+_f})+'</script>'
    _dd=__import__("datetime").date.fromisoformat(_dt).strftime("%d %B %Y").lstrip("0")
    page(_f,_t+" | Gold Strategy Lab",_d,
      '<section style="padding-top:56px"><div class="wrap doc guide"><div class="eyebrow"><a href="insights.html" style="color:inherit">Insights</a> &middot; '+_cat+'</div><h1 style="font-size:38px">'+_t+'</h1>'
      +'<p class="draft" style="color:var(--mute)">Gold Strategy Lab &middot; '+_dd+' &middot; '+_rt+'</p>'+_share(_f,_t)
      +open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"content","insights",_f),encoding="utf8").read()
      +_share(_f,_t)+_more(_f)+'</div></section>'+_ld)
page("insights.html","Insights: Pine Script, backtesting and strategy auditing | Gold Strategy Lab",
  "Practical guides on TradingView Pine Script, repainting, lookahead bias, backtest reliability and strategy metrics from the Gold Strategy Lab inspector team.",
  '<section style="padding-top:56px"><div class="wrap"><div class="eyebrow">Insights</div><h1 style="font-size:38px">Pine Script, backtesting and strategy auditing</h1>'
  '<p class="lead" style="max-width:720px">Practical, code-level guides for TradingView traders and developers: what makes a backtest unreliable, how to find it, and how to fix it.</p>'
  '<div class="ins-grid">'+"".join(
    f'<a class="card ins-card" href="{f}"><span class="ins-cat">{c}</span><h2>{t}</h2><p>{d}</p><small>{__import__("datetime").date.fromisoformat(dt).strftime("%d %b %Y").lstrip("0")} &middot; {rt}</small></a>'
    for f,t,d,dt,rt,c in sorted(_ALL_ART,key=lambda x:x[3],reverse=True))+'</div></div></section>')

# ---------------- Trust & transparency ----------------
page("trust.html","Trust and transparency | Gold Strategy Lab","What the Gold Strategy Lab inspector does with your Pine Script files, what it checks and cannot check, how findings are labelled and how reports can be verified.",
  '<section style="padding-top:56px"><div class="wrap doc guide"><div class="eyebrow">Trust</div><h1 style="font-size:38px">Trust and transparency</h1>'
  +open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"content","trust.html"),encoding="utf8").read()+'</div></section>')

# ---------------- Gold calculators page ----------------
page("gold-calculators.html","XAUUSD Lot Size Calculator and News Calendar | Gold Strategy Lab",
  "Free XAUUSD lot size calculator: lots from account risk and stop distance, profit per price move, compound interest and the high-impact US news calendar.",
  '<section style="padding-top:56px"><div class="wrap"><div class="eyebrow">Trader tools</div><h1 style="font-size:38px">Gold calculators and red-news calendar</h1>'
  '<p class="lead">Size an XAUUSD position from your risk, see what a price move is worth, add up spread, commission, slippage and swap on any market (forex, metals, indices, crypto, energy, stocks), check compound growth, and know which days carry high-impact US news. Everything runs in your browser and nothing is sent anywhere.</p>'
  '<div class="tools-grid">'
  '<div class="card" id="lot"><h2 style="font-size:24px">Gold lot size calculator (USD)</h2><div class="calc" data-k="lot"></div></div>'
  '<div class="card" id="calendar"><h2 style="font-size:24px">Red-news calendar</h2><div class="rc rc-big" data-src="assets/rednews.json" aria-label="High-impact US news calendar for gold">Loading calendar...</div></div>'
  '<div class="card" id="cost"><h2 style="font-size:24px">Trading cost calculator (all markets)</h2><div class="calc" data-k="cost"></div></div>'
 '<div class="card" id="compound"><h2 style="font-size:24px">Compound interest calculator</h2><div class="calc" data-k="compound"></div></div>'
  '</div>'
  '<div class="banner" style="margin-top:26px"><b>How the lot size is worked out.</b> Amount at risk = balance &times; risk %. Lots = amount at risk &divide; (stop distance in USD per ounce &times; ounces per lot). Contract sizes, minimum lots and margin differ between brokers, so check yours before you trade. These are calculators, not advice or signals.</div>'
  '<p style="margin-top:22px"><a class="btn" href="/audit.html">Audit your strategy</a></p></div></section>')


# ---------------- Market news live (Trader tools) ----------------
# Live economic calendar and gold headlines come from TradingView widgets (allowed by the site CSP: s3.tradingview.com
# scripts, tradingview-widget.com frames). The "next high-impact US news" card reuses assets/rednews.json (official dates).
_NW_CAL=_json.dumps({"colorTheme":"dark","isTransparent":True,"width":"100%","height":"100%","locale":"en","importanceFilter":"0,1",
                     "countryFilter":"us,eu,gb,jp,ch,au,ca,nz,cn"})
_NW_GOLD=_json.dumps({"feedMode":"symbol","symbol":"OANDA:XAUUSD","isTransparent":True,"displayMode":"regular","width":"100%","height":"100%","colorTheme":"dark","locale":"en"})
_NW_FX=_json.dumps({"feedMode":"market","market":"forex","isTransparent":True,"displayMode":"regular","width":"100%","height":"100%","colorTheme":"dark","locale":"en"})
def _tvw(js,cfg,label):
    return ('<div class="tradingview-widget-container nw-w" aria-label="'+label+'"><div class="tradingview-widget-container__widget"></div>'
            '<script type="text/javascript" src="https://s3.tradingview.com/external-embedding/'+js+'" async>'+cfg+'</script></div>')
page("market-news.html","Market news live: economic calendar and gold headlines | Gold Strategy Lab",
  "Live economic calendar with forecast, previous and actual results, the latest gold (XAUUSD) and forex headlines, and the next high-impact US news for gold traders.",
  '<section class="hero pr-hero"><div class="wrap"><div class="eyebrow">Trader tools</div><h1>Market news live</h1>'
  '<p class="lead">The economic calendar with actual results as they are released, the latest gold and forex headlines, and the next high-impact US news. All in one place.</p>'
  '<nav class="pr-jump" aria-label="Market news sections"><a href="#calendar">Economic calendar</a><a href="#headlines">Headlines</a><a href="#rules">Trading around news</a></nav></div></section>'
  '<section id="calendar" class="pr-sec nw-sec"><div class="wrap"><div class="pr-head"><div><span class="pr-step">01</span><h2>Economic calendar</h2></div>'
  '<p>High and medium impact releases for the major currencies, with forecast, previous and actual values. Actual figures appear as soon as they are published.</p></div>'
  '<div class="nw-grid"><div class="nw-card nw-cal">'+_tvw("embed-widget-events.js",_NW_CAL,"Economic calendar")+'</div>'
  '<aside class="nw-side"><div class="pr-tier nw-next"><span class="ct-use">Next high-impact US news</span><h3>Red-news days for gold</h3>'
  '<div class="rc" data-src="assets/rednews.json" aria-label="High-impact US news calendar for gold">Loading calendar...</div>'
  '<p class="nw-src">Dates from the official BLS, Federal Reserve and BEA schedules.</p></div>'
  '<div class="pr-tier"><span class="ct-use">For gold traders</span><h3>Which news moves gold</h3>'
  '<p class="pr-desc">US data moves gold the most: NFP, CPI, FOMC decisions, PCE and GDP. A result stronger than the forecast usually lifts the US dollar and weighs on gold, and a weaker one tends to do the opposite. Not always, so wait for the market to show its hand.</p></div></aside></div></div></section>'
  '<section id="headlines" class="pr-sec alt nw-sec"><div class="wrap"><div class="pr-head"><div><span class="pr-step">02</span><h2>Headlines</h2></div>'
  '<p>The latest news stories, updated live. Headlines are in English.</p></div>'
  '<div class="nw-hl"><div class="nw-card"><h3 class="nw-t">Gold (XAUUSD)</h3>'+_tvw("embed-widget-timeline.js",_NW_GOLD,"Gold headlines")+'</div>'
  '<div class="nw-card"><h3 class="nw-t">Forex</h3>'+_tvw("embed-widget-timeline.js",_NW_FX,"Forex headlines")+'</div></div></div></section>'
  '<section id="rules" class="pr-sec nw-sec"><div class="wrap"><div class="pr-head"><div><span class="pr-step">03</span><h2>Trading around news</h2></div>'
  '<p>Simple habits that protect your account when high-impact news is due.</p></div>'
  '<div class="pr-grid">'
  '<article class="pr-tier"><h3>Stay out of the first minutes</h3><p class="pr-desc">Avoid opening new trades in the 15 minutes before and after a high-impact release. Prices can jump several dollars in seconds.</p></article>'
  '<article class="pr-tier"><h3>Check your stops</h3><p class="pr-desc">Spreads widen around the release and can trigger a stop before price really gets there. Make sure each open trade has a stop you can live with.</p></article>'
  '<article class="pr-tier"><h3>Do not chase the spike</h3><p class="pr-desc">The first move after news often reverses as liquidity is taken. Let the candle close and look for a clear structure before you act.</p></article>'
  '</div></div></section>'
  '<section class="pr-sec pr-end"><div class="wrap"><div class="ct-warn"><b>About this data.</b> The calendar and headlines come from TradingView, and red-news dates from official US schedules. They can be late or wrong. This page is for information only and is not trading or investment advice. Trading carries a high risk of loss.</div></div></section>')

# ---------------- News Impact Radar (Trader tools) ----------------
# Numbers come from assets/newsimpact.json, written by gold_research/news_impact/measure.py (hourly market data,
# official BLS / Federal Reserve / BEA release dates). Rendered at build time so every language gets the same figures.
_NI=_json.load(open("assets/newsimpact.json",encoding="utf8"))
_NI_EV=[("nfp","NFP","Non-Farm Payrolls (NFP)","Jobs report"),("cpi","CPI","US CPI","Inflation"),
        ("fomc","FOMC","FOMC rate decision","Interest rates"),("pce","PCE","Core PCE","Inflation")]
def _ni_heat(x): return "hot" if x>=3 else ("warm" if x>=1.5 else "calm")
def _ni_mon(iso): return iso[5:7]+"/"+iso[:4]
def _ni_card(rank,m,s):
    w=lambda x: f'{min(x/6,1)*100:.0f}%'
    return (f'<article class="ir-c ir-{_ni_heat(s["post_x"])}"><header><span class="ir-rank">{rank:02d}</span><div><b>{m["name"]}</b><span class="ir-grp">{m["group"]}</span></div>'
            f'<span class="ir-x">&times;{s["post_x"]:.1f}</span></header>'
            f'<div class="ir-row"><span class="ir-l">Before</span><span class="ir-bar"><i style="width:{w(s["pre_x"])}"></i></span><span class="ir-v">&times;{s["pre_x"]:.1f}</span></div>'
            f'<div class="ir-row ir-after"><span class="ir-l">After</span><span class="ir-bar"><i style="width:{w(s["post_x"])}"></i></span><span class="ir-v">&times;{s["post_x"]:.1f}</span></div>'
            f'<dl><div><dt>Typical move</dt><dd>&plusmn;{s["post_abs_move"]:.2f}%</dd></div><div><dt>Typical range</dt><dd>{s["post_range"]:.2f}%</dd></div>'
            f'<div><dt>Closed higher</dt><dd>{s["up_pct"]}%</dd></div><div><dt>Largest move</dt><dd>{s["max_move"]:+.2f}%</dd></div></dl>'
            f'<p class="ir-n"><span>Releases measured</span> <b>{s["n"]}</b> &middot; {_ni_mon(m["from"])} &ndash; {_ni_mon(m["to"])}</p></article>')
def _ni_panel(code,key):
    rows=[(m,m["stats"][key]) for m in _NI["markets"] if key in m["stats"]]
    top=max(rows,key=lambda r:r[1]["post_x"])
    return (f'<div class="ir-p ir-p-{code}"><div class="ir-sum"><span class="ct-use">Most affected</span><b>{top[0]["name"]}</b>'
            f'<span class="ir-sum-x">&times;{top[1]["post_x"]:.1f}</span><span class="ir-sum-t">its normal hourly range in the release hour</span></div>'
            f'<div class="ir-grid">'+"".join(_ni_card(i+1,m,s) for i,(m,s) in enumerate(rows))+'</div></div>')
_NI_TABS=("".join(f'<input type="radio" name="ir-ev" id="ir-{c}" class="ir-in"{" checked" if i==0 else ""}>' for i,(c,_,_,_) in enumerate(_NI_EV))
  +'<div class="ir-tabs" role="tablist">'+"".join(f'<label for="ir-{c}"><b>{k}</b><span>{t}</span></label>' for c,k,_,t in _NI_EV)+'</div>'
  +'<div class="ir-panels">'+"".join(_ni_panel(c,k) for c,k,_,_ in _NI_EV)+'</div>')
_NI_SC=[("Gold","down","up"),("EUR/USD","down","up"),("GBP/USD","down","up"),("USD/JPY","up","down"),("US Dollar Index","up","down"),
        ("Bitcoin","down","up"),("S&P 500 and Nasdaq 100","down","up"),("Crude oil","mixed","mixed")]
_NI_ARW={"up":'<span class="ir-up">Tends to rise</span>',"down":'<span class="ir-dn">Tends to fall</span>',"mixed":'<span class="ir-mx">Mixed</span>'}
_NI_SCROWS="".join(f'<tr><th scope="row">{n}</th><td>{_NI_ARW[a]}</td><td>{_NI_ARW[b]}</td></tr>' for n,a,b in _NI_SC)
page("news-impact.html","News Impact Radar for gold and forex | Gold Strategy Lab",
  "How gold, forex, Bitcoin, the S&P 500, Nasdaq 100 and oil moved in the hour before and after past NFP, CPI, FOMC and PCE releases, on real market data.",
  '<section class="hero pr-hero"><div class="wrap"><div class="eyebrow">Trader tools</div><h1>News Impact Radar</h1>'
  '<p class="lead">How much gold, forex, Bitcoin and the US indices move around high-impact US news. Measured on real prices from every NFP, CPI, FOMC and PCE release of the last two years: the hour before and the hour the news lands.</p>'
  '<div class="ir-next" data-ir-next hidden><span class="ct-use">Next high-impact US news</span><b data-ir-t></b><span data-ir-w></span><span class="ir-cd" data-ir-cd></span>'
  '<span hidden data-lbl="in">in</span><span hidden data-lbl="d">d</span><span hidden data-lbl="h">h</span><span hidden data-lbl="m">m</span><span hidden data-lbl="now">Releasing now</span></div>'
  '<nav class="pr-jump" aria-label="News Impact Radar sections"><a href="#radar">Before and after</a><a href="#scenarios">Beat or miss</a><a href="#live">Live results</a><a href="#method">How it is measured</a></nav></div></section>'
  '<section id="radar" class="pr-sec"><div class="wrap"><div class="pr-head"><div><span class="pr-step">01</span><h2>Before and after</h2></div>'
  '<p>Pick a release. Each market shows how big its moves were in the hour before and in the hour the news came out, compared with the same hour on a normal day (&times;1.0 = normal). Gold first, then forex, Bitcoin, the indices and oil.</p></div>'
  +_NI_TABS+
  '<div class="ir-key"><span class="ir-k calm">Calm: under &times;1.5</span><span class="ir-k warm">Elevated: &times;1.5 to &times;3</span><span class="ir-k hot">High: &times;3 and above</span></div></div></section>'
  '<section id="scenarios" class="pr-sec alt"><div class="wrap"><div class="pr-head"><div><span class="pr-step">02</span><h2>Beat or miss</h2></div>'
  '<p>The usual first reaction when the result comes in above or below the forecast. These are common tendencies, not predictions: markets often do the opposite when a surprise was already priced in.</p></div>'
  '<div class="ir-sc"><div class="pr-tbl"><table><thead><tr><th scope="col">Market</th><th scope="col">Stronger jobs, hotter inflation or a hawkish Fed</th><th scope="col">Weaker jobs, cooler inflation or a dovish Fed</th></tr></thead><tbody>'+_NI_SCROWS+'</tbody></table></div></div>'
  '<p class="pr-note">Hotter US data usually lifts the dollar and yields, which weighs on gold, the euro, the pound, Bitcoin and stocks. Oil reacts more to growth and supply news than to these releases.</p></div></section>'
  '<section id="live" class="pr-sec nw-sec"><div class="wrap"><div class="pr-head"><div><span class="pr-step">03</span><h2>Live results</h2></div>'
  '<p>The actual figure appears here within minutes of the release, next to the forecast and the previous value. Compare it with the forecast and check the Beat or miss table above.</p></div>'
  '<div class="nw-card nw-cal ir-live">'+_tvw("embed-widget-events.js",_json.dumps({"colorTheme":"dark","isTransparent":True,"width":"100%","height":"100%","locale":"en","importanceFilter":"1","countryFilter":"us"}),"Live US economic calendar")+'</div></div></section>'
  '<section id="method" class="pr-sec alt"><div class="wrap"><div class="pr-head"><div><span class="pr-step">04</span><h2>How it is measured</h2></div><p>Plain rules, so you can check every number.</p></div>'
  '<div class="pr-grid">'
  '<article class="pr-tier"><h3>Real release dates</h3><p class="pr-desc">NFP and CPI dates from the BLS archive, FOMC decisions from the Federal Reserve calendar, PCE from the BEA schedule. Nothing is estimated.</p></article>'
  '<article class="pr-tier"><h3>Hourly prices</h3><p class="pr-desc">Hourly candles for each market over the last two years. The After figure is the candle the release lands in; Before is the candle just before it. Indices use their futures, which trade when the news comes out.</p></article>'
  '<article class="pr-tier"><h3>Compared with normal</h3><p class="pr-desc">Each range is compared with the same hour on weekdays without a release. &times;3 means the market moved three times more than usual in that hour.</p></article>'
  '</div><p class="pr-note"><span>Updated</span> '+_NI["generated"]+'</p></div></section>'
  '<section class="pr-sec pr-end"><div class="wrap"><div class="ct-warn"><b>Not a forecast.</b> These are historical statistics of past releases. They do not say which way the next release will move any market, and past behaviour can change. This page is for information only and is not trading or investment advice. Trading carries a high risk of loss.</div></div></section>'
  '<script src="assets/radar.js" defer></script>')

# ---------------- ACCOUNT page (stage 1 of the move off Streamlit): sign-in through api.goldstrategyinspector.com ----------------
API="https://api.goldstrategyinspector.com"
page("account.html","Your account | Gold Strategy Lab","Sign in to your Gold Strategy Lab account: your plan, payments and saved audits.",f'''<section class="acc"><div class="wrap" id="acc" data-api="{API}" data-site="{SITE}">
<span class="eyebrow">Members</span><h1>Your <em>account</em></h1>
<p class="acc-msg" id="acc-msg" hidden></p>
<div class="acc-card">
<div class="acc-wait" id="acc-wait"><i></i><span>Checking your sign-in…</span></div>
<div id="acc-out" hidden><p>Sign in with your Google account to subscribe, order reports and keep your saved audits. Signing in for the first time creates your free account.</p>
<a class="btn acc-g" id="acc-login" href="{API}/auth/login?next={SITE}/account.html"><svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.6-.4-3.9z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"/></svg>Sign in with Google</a>
<small>We only receive your name and email from Google. No password is stored.</small></div>
<div id="acc-in" hidden><dl class="acc-dl"><dt>Signed in as</dt><dd id="acc-email"></dd><dt>Plan</dt><dd><b id="acc-plan"></b></dd><dt>Billing</dt><dd id="acc-sub">…</dd></dl>
<p id="acc-admin" class="acc-admin" hidden>🔒 Owner account · <a href="/nexus.html">Open GSL NEXUS</a> · <a href="/account.html?buy=test-5">$5 PayPal test</a></p>
<div class="acc-act"><a class="btn" href="/audit.html">Open the inspector</a><button class="btn ghost" id="acc-logout" type="button">Sign out</button><button class="btn ghost" id="acc-logout-all" type="button" title="Signs you out on every phone, tablet and computer, including this one">Sign out everywhere</button></div><form class="acc-promo" id="acc-promo" novalidate><label for="acc-promo-in">Have a promo code?</label><div class="acc-promo-row"><input id="acc-promo-in" name="code" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="20" placeholder="GSL-XXXXXXXX"><button class="btn ghost" type="submit">Redeem</button></div><p class="acc-promo-msg" aria-live="polite"></p></form></div>
</div>
<div class="acc-buy" id="acc-buy" hidden></div>
<div class="acc-sec" id="acc-shop"></div>
<div class="acc-sec" id="acc-mine"></div>
</div></section><script src="assets/account.js" defer></script><script src="assets/promo.js" defer></script>''')
PAGES.remove("account.html")  # English only for now: kept out of the sitemap and translations
_a=open("account.html",encoding="utf8").read().replace('<meta name="viewport"','<meta name="robots" content="noindex"><meta name="viewport"',1)
open("account.html","w",encoding="utf8").write(_a)

# ---------------- GSL NEXUS page (owner only; data comes from the API after it checks the owner's sign-in) ----------------
_NX_PER=lambda k,d:'<div class="nx-per" data-k="'+k+'">'+"".join(f'<button type="button" data-d="{x}"{" class=on" if x==d else ""}>Last {x} days</button>' for x in (7,28,90))+'</div>'
page("nexus.html","GSL NEXUS - Admin Portal | Gold Strategy Lab","Private owner dashboard.",f'''<section class="nx" id="nx" data-api="{API}"><div class="wrap">
<div class="nx-top"><div><span class="eyebrow">Private</span><h1>{_LOCK.replace('width="13" height="13"','width="30" height="30"')} GSL NEXUS <em>Admin Portal</em></h1><p class="nx-who" id="nx-who"></p></div>
<button class="btn ghost" id="nx-refresh" type="button" hidden>Refresh now</button></div>
<div class="nx-gate" id="nx-gate"><div class="acc-wait"><i></i><span>Checking your sign-in…</span></div></div>
<div id="nx-body" hidden>
<div class="nx-app"><nav class="nx-nav" id="nx-nav" aria-label="NEXUS sections"><p class="nx-grp">Business</p><button type="button" data-tab="overview" class=on><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg><span>Overview</span></button><button type="button" data-tab="mail"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg><span>Mail</span><b class="nx-badge" id="nx-mail-n" hidden></b></button><button type="button" data-tab="analytics"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 5-6"/></svg><span>Analytics</span></button><button type="button" data-tab="sales"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12V8H6a2 2 0 0 1 0-4h12v4"/><path d="M4 6v12a2 2 0 0 0 2 2h14v-4"/><circle cx="17" cy="14" r="1.5"/></svg><span>Sales</span></button><button type="button" data-tab="trader"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="m9 13 2-2.5 2 1.5 2.5-3.5M11 18.5h2"/></svg><span>Trader Tools</span><b class="nx-badge amber" id="nx-trader-n" hidden></b></button><p class="nx-grp">System</p><button type="button" data-tab="health"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h4l2-5 4 10 2-5h6"/></svg><span>Site Health</span><b class="nx-badge" id="nx-health-n" hidden></b></button><button type="button" data-tab="tools"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/></svg><span>Owner tools</span></button><button type="button" data-tab="media"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m10 9 5 3-5 3z"/></svg><span>Media</span></button><p class="nx-grp">Personal</p><button type="button" data-tab="family"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="7" r="3"/><circle cx="17" cy="8.5" r="2.3"/><path d="M2.5 20c0-3.3 2.5-6 5.5-6s5.5 2.7 5.5 6M13.5 20c.3-2.6 1.8-4.6 3.5-4.6s3.4 2 3.5 4.6"/></svg><span>Family</span><b class="nx-badge" id="nx-fam-n" hidden></b></button><button type="button" data-tab="subs"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="m9.5 15 2 2 3.5-3.5"/></svg><span>Subscriptions</span><b class="nx-badge amber" id="nx-subs-n" hidden></b></button><button type="button" data-tab="horoscope"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/><path d="M17 3v3M15.5 4.5h3"/></svg><span>Horoscope</span></button><button type="button" data-tab="fit"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/></svg><span>Exercise</span></button><div class="nx-navf"><svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg> Owner only · secure sign-in</div></nav><div class="nx-main">
<div class="nx-pane" data-pane="overview"><div class="nx-ph"><h2>Overview</h2><span>Members, plans and revenue at a glance</span></div>
<div class="nx-sec"><h2>Business</h2><div id="nx-biz"><p class="nx-load">Loading…</p></div></div>
</div>
<div class="nx-pane" data-pane="mail" hidden><div class="nx-ph"><h2>Mail</h2><span>admin@ and support@ in one inbox</span></div>
<div class="nx-sec" id="nx-inbox-sec"><div class="nx-h"><h2>Inbox <small>admin@ and support@goldstrategyinspector.com</small></h2><div class="nx-ibtabs" id="nx-ibtabs"><button type="button" class="on" data-box="">All</button><button type="button" data-box="support">Support</button><button type="button" data-box="admin">Admin</button><button type="button" id="nx-ib-new">New message</button><button type="button" id="nx-ib-ref" aria-label="Refresh inbox">↻</button></div></div>
<div class="nx-ib"><div class="nx-iblist" id="nx-iblist"><p class="nx-load">Loading…</p></div><div class="nx-ibread" id="nx-ibread"><p class="nx-ibhint">Choose a message to read it here.</p></div></div></div>
</div>
<div class="nx-pane" data-pane="analytics" hidden><div class="nx-ph"><h2>Analytics</h2><span>Visitors, traffic sources and Google search</span></div>
<div class="nx-sec"><div class="nx-h"><h2>Traffic <small>Google Analytics</small></h2>{_NX_PER("ga",7)}</div><div id="nx-ga"><p class="nx-load">Loading…</p></div></div>
<div class="nx-sec"><div class="nx-h"><h2>Google search <small>Search Console</small></h2>{_NX_PER("sc",28)}</div><div id="nx-sc"><p class="nx-load">Loading…</p></div></div>
<div class="nx-sec"><h2>Google connection</h2><div id="nx-google"><p class="nx-load">Loading…</p></div></div>
</div>
<div class="nx-pane" data-pane="sales" hidden><div class="nx-ph"><h2>Sales</h2><span>Custom offers and private payment links</span></div>
<div class="nx-sec"><h2>Custom offers <small>like a Fiverr custom offer</small></h2><div class="nx-tools"><form id="nx-offer" class="nx-grant" autocomplete="off"><b>Make a custom offer</b><small>Set your own price for this job. The client opens a private link, signs in with this email, can add your extras and a tip, and pays by PayPal, card or Binance.</small>
<label>Client's sign-in email<input name="email" type="email" required placeholder="client@gmail.com"></label>
<label>What you will deliver (title)<input name="title" required minlength="3" maxlength="120" placeholder="Custom gold strategy with alerts"></label>
<label>Details <textarea name="details" rows="4" maxlength="2000" placeholder="Scope, what is included, revisions…"></textarea></label>
<div class="nx-row"><label>Price (USD)<input name="price" type="number" min="1" step="0.01" required></label><label>Delivery (days)<input name="days" type="number" min="0" max="365" value="3"></label></div>
<div id="nx-ex"></div><button class="btn ghost" type="button" id="nx-ex-add">+ Add an optional extra</button>
<label class="nx-chk"><input type="checkbox" name="tips" checked> Let the client add a tip</label><label class="nx-chk"><input type="checkbox" name="send" checked> E-mail the offer link to the client (when e-mail is set up)</label>
<button class="btn" type="submit">Create offer</button><div class="nx-out" id="nx-offer-out" hidden></div></form>
<div class="nx-grant"><b>Your offers</b><small>Newest first. Copy a link to send it by chat, or cancel an unpaid offer.</small><div id="nx-offers"><p class="nx-load">Loading…</p></div></div></div></div>
</div>
<div class="nx-pane" data-pane="trader" hidden><div class="nx-ph"><h2>Trader Tools</h2><span>Operating costs, renewals and maintenance</span></div>
<div class="nx-sec nxt"><div id="nx-trader"><p class="nx-load">Loading…</p></div></div>
</div>
<div class="nx-pane" data-pane="health" hidden><div class="nx-ph"><h2>Site Health</h2><span>Live checks of the site, API, payments and e-mail</span></div>
<div class="nx-sec"><h2>Critical issues <small>site, API, payments and e-mail checks</small></h2><div id="nx-checks" class="nx-checks"><p class="nx-load">Loading…</p></div></div>
</div>
<div class="nx-pane" data-pane="tools" hidden><div class="nx-ph"><h2>Owner tools</h2><span>Phone notifications, plan activation and test alerts</span></div>
<div class="nx-sec pn-sec"><h2>Phone notifications <small>mail, payments, renewals, site health, horoscope</small></h2><div id="nx-push"><p class="nx-load">Loading…</p></div></div>
<div class="nx-sec bk-sec"><h2>Database backup <small>members, payments, mail, family, subscriptions</small></h2><div id="nx-backup"><p class="nx-load">Loading…</p></div></div>
<div class="nx-sec"><h2>Owner tools</h2><div class="nx-tools"><form id="nx-grant" class="nx-grant" autocomplete="off"><b>Activate a plan by hand</b><small>After you have checked a GCash receipt. Each month adds 30 days.</small>
<label>Member's sign-in email<input name="email" type="email" required placeholder="member@gmail.com"></label><div class="nx-row"><label>Plan<select name="plan"><option value="plus">Plus</option><option value="premium">Premium</option></select></label><label>Months<input name="months" type="number" min="1" max="12" value="1"></label></div><label class="nx-free"><input name="free" type="checkbox"> Free access (no payment, no receipt, e.g. the Google Play reviewer account)</label>
<button class="btn" type="submit">Activate plan</button><p class="nx-out" id="nx-grant-out" hidden></p></form>
<div class="nx-grant"><b>Telegram order alerts</b><small>Sends a test message to your order-alert bot.</small><button class="btn ghost" type="button" id="nx-tg">Send test alert</button><p class="nx-out" id="nx-tg-out" hidden></p></div>
<div class="nx-grant"><b>Receipt e-mails</b><small>Sends a sample branded receipt to your owner e-mail through Resend.</small><button class="btn ghost" type="button" id="nx-em">Send test e-mail</button><p class="nx-out" id="nx-em-out" hidden></p></div></div></div>
</div>
<div class="nx-pane" data-pane="media" hidden><div class="nx-ph"><h2>Media</h2><span>GSL Spotlight videos and music player songs: upload, remove, reorder, publish</span></div><div id="nx-media"></div></div>
<div class="nx-pane" data-pane="family" hidden><div class="nx-ph"><h2>Family</h2><span>Birthdays, document renewals and family dates</span></div>
<div class="nx-sec fm-sec"><div id="nx-fam"><p class="nx-load">Loading…</p></div></div>
</div>
<div class="nx-pane" data-pane="subs" hidden><div class="nx-ph"><h2>Subscriptions</h2><span>Your renewals and reminder timing</span></div>
<div class="nx-sec sb-sec"><div class="nx-h"><h2>Subscriptions</h2></div><div id="nx-subs"><p class="nx-load">Loading…</p></div></div>
</div>
<div class="nx-pane" data-pane="horoscope" hidden><div class="nx-ph"><h2>Horoscope</h2><span>Your daily reading from the real sky</span></div>
<div class="nx-sec hz-sec"><div class="nx-h"><h2>Daily Horoscope <small>real sky data, calculated on our server</small></h2><div class="nx-per" id="nx-horo-day"><button type="button" data-o="-1">&#9664; Yesterday</button><button type="button" data-o="0" class=on>Today</button><button type="button" data-o="1">Tomorrow &#9654;</button></div></div><div id="nx-horo"><p class="nx-load">Loading…</p></div></div>
</div>
<div class="nx-pane" data-pane="fit" hidden><div class="nx-ph"><h2>Exercise</h2><span>Free-hand workouts, muscle map, body stats, plans and progress</span></div>
<div class="nx-sec fx-sec"><div id="nx-fit"><p class="nx-load">Loading…</p></div></div>
<div class="nx-sec tc-sec" hidden><div class="nx-h"><h2>Daily Tai Chi <small>animated guide · follow it like a mirror</small></h2></div><div id="nx-tc"><p class="nx-load">Loading…</p></div></div>
</div>
</div></div>
</div></div></section><script src="assets/nexus.js" defer></script><script src="assets/nexus-trader.js" defer></script><script src="assets/taichi.js" defer></script><script src="assets/exercise.js" defer></script><script src="assets/nexus-media.js" defer></script><script src="assets/nexus-backup.js" defer></script>''')
PAGES.remove("nexus.html")  # private: never in the sitemap or translations
_a=open("nexus.html",encoding="utf8").read().replace('<meta name="viewport"','<meta name="robots" content="noindex,nofollow"><meta name="viewport"',1)
open("nexus.html","w",encoding="utf8").write(_a)

# ---------------- INSPECTOR app page (stage 2 of the move off Streamlit): checks run on api.goldstrategyinspector.com ----------------
_IA_OPT=lambda xs,d:"".join(f'<option{" selected" if x==d else ""}>{x}</option>' for x in xs)
_IA_AC=["Forex","Precious metals","Stock indices","Stocks / ETFs","Cryptocurrency","Futures","Commodities"]
_IA_TF=["1M","5M","15M","30M","1H","2H","4H","1D","1W"]
page("audit.html","AI Inspector Studio | Gold Strategy Lab","Inspect your TradingView Pine Script: confirmed errors, repainting and look-ahead checks, strategy logic, performance statistics and reports.",f'''<section class="ia" id="ia" data-api="{API}" data-site="{SITE}"><div class="wrap">
<div class="ia-top"><div><div class="app-name g-ins"><span class="st-ic" aria-hidden="true"></span><div><b>AI Inspector Studio</b><small>Inspect. Diagnose. Understand.</small></div></div><h1>Inspect your <em>Pine Script</em></h1>
<p class="lead">Add your script and, if you have it, the TradingView trade export. You get every confirmed error and potential problem with its line number, repainting checks, strategy logic and performance statistics. Your code is never changed. Checks are rule-based for now: the same script always gets the same result.</p></div><div id="ia-who" class="ia-who"></div></div>
<div class="ia-card">
<div class="ia-steps">
<div><h3><span>1</span> Strategy code</h3><label class="ia-drop" id="ia-pine-drop"><input type="file" accept=".pine,.mq5,.mq4,.mqh,.py,.pyw,.cs,.js,.mjs,.cjs,.ts,.mts,.java,.el,.tos,.thinkscript,.afl,.c,.h,.cpp,.cc,.hpp,.go,.rs,.kt,.kts,.swift,.scala,.dart,.php,.efs,.sol,.rb,.r,.jl,.pl,.sh,.ps1,.lua,.sql,.m,.vb,.bas,.pas,.f90,.ex,.exs,.hs,.clj,.nim,.txt" multiple><b>Drop strategy files here (Pine, MQL, Python, C#, JS/TS, Java, EasyLanguage, thinkScript, AFL and more)</b><small>or click to choose · up to 5 files</small></label>
<details class="ia-paste" id="ia-paste"><summary>…or paste your code</summary><textarea id="ia-paste-txt" rows="9" spellcheck="false" placeholder="//@version=6&#10;strategy(&quot;My strategy&quot;)&#10;…"></textarea></details>
<details class="ia-paste" id="ia-cn"><summary>…add TradingView's compiler messages <small>optional, recorded in the report</small></summary><textarea id="ia-cn-txt" rows="5" spellcheck="false" placeholder="Paste the errors or warnings from the Pine Editor console, exactly as shown"></textarea></details>
<div class="ia-files" id="ia-pine-list"></div></div>
<div><h3><span>2</span> Trade export <small>optional</small></h3><label class="ia-drop" id="ia-trades-drop"><input type="file" accept=".csv,.xlsx,.xls" multiple><b>Drop the "List of trades" export</b><small>CSV or Excel · TradingView → Strategy Tester → List of trades → Export</small></label>
<div class="ia-files" id="ia-trades-list"></div></div></div>
<div class="ia-go"><button class="btn" id="ia-run" type="button" disabled>Inspect now</button><span>Files are checked in memory and not stored. <a href="trust.html">How your files are handled</a></span></div>
<p class="ia-msg" id="ia-msg" hidden></p></div>
<div id="ia-res" hidden><div class="ia-tabs" id="ia-tabs" role="tablist">
<button type="button" role="tab" data-t="ov" class="on">Overview</button><button type="button" role="tab" data-t="fi">Findings <small></small></button><button type="button" role="tab" data-t="rp">Repainting</button><button type="button" role="tab" data-t="sl">Strategy logic</button><button type="button" role="tab" data-t="pf">Performance</button><button type="button" role="tab" data-t="cm">Compare</button><button type="button" role="tab" data-t="gd">Gold (XAUUSD)</button><button type="button" role="tab" data-t="ak">Ask</button><button type="button" role="tab" data-t="re">Report &amp; download</button></div>
<div class="ia-card ia-panel" id="ia-panel" role="tabpanel"></div></div>
</div></section><script src="assets/ui-i18n.js"></script><script src="assets/audit.js" defer></script>''')

# ---------------- Launch page: every studio with its name, tagline and its own Launch button ----------------
_STUDIOS=[("AI Inspector Studio","Inspect. Diagnose. Understand.","Comprehensive Pine Script analysis to identify coding errors, repainting risks, logic weaknesses and potential performance issues before you trade it.",
           ["Confirmed errors with precise line references","Repainting and look-ahead bias detection","Strategy logic and risk assessment","Backtest analytics and detailed PDF reports"],
           "Pine Script (TradingView)","/audit.html","Launch AI Inspector Studio","g-ins","Detailed PDF inspection report"),
          ("AI Repair Studio","Repair. Verify. Optimize.","Review, preview and apply code corrections with complete control. Verify every repair while preserving your original trading logic.",
           ["Preview corrections before applying","Selective fixes with your approval","Post-repair code verification","Original trading logic preserved"],
           "Pine Script, Python, Java, MQL5/MQL4, JavaScript","/repair.html","Launch AI Repair Studio","g-rep","")]
def _core():
    # decorative emblem (style guide: gold circuit board): hexagon badge with magnifier + wrench, straight circuit traces
    tr=[("M150 150H96L78 132H20",(20,132)),("M150 168H70L52 186H8",(8,186)),("M150 186H112L96 202H40",(40,202)),
        ("M250 150H304L322 132H380",(380,132)),("M250 168H330L348 186H392",(392,186)),("M250 186H288L304 202H360",(360,202)),
        ("M182 106V60L166 44V12",(166,12)),("M218 106V70L234 54V22",(234,22)),("M200 236V270L184 286",(184,286)),("M216 232V262L232 278",(232,278))]
    paths="".join(f'<path class="st-tr" d="{d}"/>' for d,_ in tr)
    ends="".join(f'<rect x="{x-3}" y="{y-3}" width="6" height="6" rx="1"/>' for _,(x,y) in tr)
    return ('<svg class="st-core" viewBox="0 0 400 300" aria-hidden="true">'
      '<defs><linearGradient id="cg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1bd"/><stop offset=".45" stop-color="#e6b73c"/><stop offset="1" stop-color="#8a5f16"/></linearGradient></defs>'
      f'<g fill="none" stroke="#e3bb55" stroke-width="1.4" stroke-opacity=".7" stroke-linejoin="round">{paths}</g>'
      f'<g fill="#f3d27a">{ends}</g>'
      '<path d="M200 96 258 129.5V196.5L200 230 142 196.5V129.5Z" fill="#10161f" stroke="#e3bb55" stroke-opacity=".45" stroke-width="1.2"/>'
      '<path d="M200 108 248 135.7V191.3L200 219 152 191.3V135.7Z" fill="url(#cg)"/>'
      '<g fill="none" stroke="#1c1302" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">'
      '<circle cx="195" cy="158" r="18"/><path d="M208 171 222 185" stroke-width="6"/></g>'
      '<path class="st-shine" d="M200 108 248 135.7V191.3L200 219 152 191.3V135.7Z" fill="none" stroke="#fff4c2" stroke-width="1.5"/></svg>')
_CORE=_core()
# circuit traces from the core down to the two cards (hidden on phones)
_WIRE=('<svg viewBox="0 0 1000 60" preserveAspectRatio="none"><g fill="none" stroke="#e3bb55" stroke-width="1.2" stroke-opacity=".55">'
       '<path class="st-tr" d="M500 0V22H250V60"/><path class="st-tr" d="M500 0V22H750V60"/><path d="M500 22H130V40" stroke-opacity=".25"/><path d="M500 22H870V40" stroke-opacity=".25"/></g>'
       '<g fill="#f3d27a"><circle cx="500" cy="22" r="3.5"/><circle cx="250" cy="22" r="2.5"/><circle cx="750" cy="22" r="2.5"/><circle cx="130" cy="40" r="2"/><circle cx="870" cy="40" r="2"/></g></svg>')
def _studio(n,tag,lead,pts,langs,href,btn,cls,badge):
    return (f'<article class="st-card {cls}"><div class="st-head"><span class="st-ic" aria-hidden="true"></span><div><h2>{n}</h2><p class="st-tag">{tag}</p></div></div>'
            +(f'<span class="st-badge">{badge}</span>' if badge else '')+
            f'<p class="st-lead">{lead}</p><ul class="tick">'+"".join(f"<li>{x}</li>" for x in pts)+'</ul>'
            f'<p class="st-langs"><b>Languages</b> {langs}</p><a class="btn" href="{href}">{btn} &rarr;</a></article>')
page("launch.html","Launch: AI Inspector Studio and AI Repair Studio | Gold Strategy Lab","Choose your studio: AI Inspector Studio finds errors and risks in Pine Script; AI Repair Studio previews, applies and verifies fixes.",
  '<section class="studios"><div class="wrap"><div class="st-hero st-hero-1"><div class="st-hero-t"><div class="eyebrow">Gold Strategy Lab studios</div><h1>Inspect. Diagnose. Repair. Improve.</h1>'
  '<p class="lead">Two studios that work together. Start with AI Inspector Studio to find the problems, then fix them in AI Repair Studio.</p></div>'
  +'</div><div class="st-wire" aria-hidden="true">'+_WIRE+'</div>'
  '<div class="st-grid">'+"".join(_studio(*x) for x in _STUDIOS)+'</div>'
  '<div class="st-flow"><b>One workflow. Two powerful studios.</b><p class="st-steps"><span>Inspect</span><i></i><span>Diagnose</span><i></i><span>Repair</span><i></i><span>Verify</span></p></div>'
  '<div class="st-priv"><b>Privacy first</b><p>Your source code is processed in memory and never stored.</p>'
  '<p>Both studios currently use rule-based checks and corrections: the same code always gets the same result. <a href="pricing.html">See plans</a></p></div>'
  '</div></section>')

# ---------------- Repair Studio: rule-based scan + repair for Pine, Python, Java, MQL5/MQL4, JavaScript ----------------
page("repair.html","AI Repair Studio: fix Pine Script, Python, Java, MQL5 and JavaScript code | Gold Strategy Lab","Scan trading code, preview each fix, apply the ones you choose and re-check the result. Pine Script, Python, Java, MQL5/MQL4 and JavaScript.",f'''<section class="ia rs" id="rs" data-api="{API}" data-site="{SITE}"><div class="wrap">
<div class="ia-top"><div><div class="app-name g-rep"><span class="st-ic" aria-hidden="true"></span><div><b>AI Repair Studio</b><small>Repair. Verify. Optimize.</small></div></div><h1>Repair your <em>trading code</em></h1>
<p class="lead">Pine Script, Python, Java, MQL5/MQL4 and JavaScript. Find the problems, preview every fix, apply only the ones you choose, then see the repaired code checked again. Your entries, exits, stops and position sizing are never changed unless you tick that fix. Fixes are rule-based for now: the same code always gets the same fixes.</p></div><div id="rs-who" class="ia-who"></div></div>
<div class="ia-card">
<div class="rs-in"><div><h3 class="rs-h"><span>1</span> Your code</h3><label class="ia-drop" id="rs-drop"><input type="file" accept=".pine,.txt,.py,.java,.mq5,.mq4,.mqh,.js,.mjs,.cjs"><b>Drop one file here</b><small>or click to choose · .pine .py .java .mq5 .mq4 .js · up to 1 MB</small></label>
<details class="ia-paste"><summary>…or paste your code</summary><textarea id="rs-paste-txt" rows="9" spellcheck="false" placeholder="Paste Pine Script, Python, Java, MQL or JavaScript code"></textarea></details>
<div class="ia-files" id="rs-list"></div></div>
<div><h3 class="rs-h"><span>2</span> Language</h3><select id="rs-lang" class="rs-sel"><option value="auto">Detect automatically</option><option value="pine">Pine Script (TradingView)</option><option value="python">Python</option><option value="java">Java</option><option value="mql">MQL5 / MQL4 (MetaTrader)</option><option value="javascript">JavaScript / Node.js</option></select>
<ul class="rs-how"><li><b>Scan</b>: every problem with its line number</li><li><b>Preview</b>: see each fix before it is made</li><li><b>Apply</b>: only the fixes you tick</li><li><b>Verify</b>: the repaired code is checked again</li></ul></div></div>
<div class="ia-go"><button class="btn" id="rs-run" type="button" disabled>Scan code</button><span>Code is checked in memory, never run and never stored. <a href="trust.html">How your files are handled</a></span></div>
<p class="ia-msg" id="rs-msg" hidden></p></div>
<div id="rs-res" hidden><div class="ia-tabs" id="rs-tabs" role="tablist">
<button type="button" role="tab" data-t="fx" class="on">Fixes <small></small></button><button type="button" role="tab" data-t="nd">Needs your decision <small></small></button><button type="button" role="tab" data-t="al">All findings</button><button type="button" role="tab" data-t="df">Code comparison</button><button type="button" role="tab" data-t="vf">Verification</button><button type="button" role="tab" data-t="hs">Repair history</button></div>
<div class="ia-card ia-panel" id="rs-panel" role="tabpanel"></div></div>
<p class="ia-meta rs-foot">Rule-based repairs: the same code always gets the same fixes. Static checks cannot replace compiling and testing: compile the repaired script in TradingView, MetaEditor or your IDE before trading with it.</p>
</div></section><script src="assets/ui-i18n.js"></script><script src="assets/repair.js" defer></script>''')

# ---------------- LIVE page: live gold chart + market open/closed countdown ----------------
_LV_STRATS=[("AM Pro Q1","https://www.tradingview.com/script/A50E8CX8-AM-Pro-Q1-XAUUSD-5M-4H-Advanced-Strategy-Gold-Strategy-Lab-TM/"),
            ("AM Pro","https://www.tradingview.com/script/QaJ7finy-Aurum-Matrix-20-XAUUSD-20-Engine-Strategy-Vol2-0/"),
            ("k-NN 5 Day Strategy","https://www.tradingview.com/script/0Ckswz6w-XAUUSD-Adaptive-Machine-Learning-5-Day-Strategy-k-NN-v2-6/"),
            ("XAUUSD SEZ Strategy","https://www.tradingview.com/script/jhbWUHWS-XAUUSD-Smart-Entry-Zones-Strategy/")]
def _lx_ring(k): return f'<svg class="lx-ring" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="20"/><circle class="v" data-ring="{k}" cx="24" cy="24" r="20" pathLength="100"/></svg>'
def _lx_btns(group,items,multi=False): return "".join(f'<button type="button" data-{group}="{v}" aria-pressed="false"{" translate=no" if multi else ""}>{n}</button>' for v,n in items)
_LX_CITIES=[("sydney","Sydney"),("tokyo","Tokyo"),("london","London"),("newyork","New York")]
page("live.html","LIVE gold chart (XAUUSD) | Gold Strategy Lab",
  "Live XAUUSD gold chart with timeframes, indicators and drawing tools, plus candle countdown, market sessions and the next red-news event.",
  '<section class="lv lx" id="lx" data-news="/assets/rednews.json"><div class="lx-wrap">'
  '<div class="lx-head"><div class="lx-ttl"><div class="eyebrow">Live gold market</div><h1>XAUUSD live chart</h1>'
  '<p>Real-time gold candles. Pick a timeframe, switch indicators on or off, and draw on the chart.</p></div>'
  '<div class="lx-price lx-dk"><div class="lx-w" data-widget="symbol-info"></div></div></div>'
  '<div class="lx-tiles lx-dk">'
  '<div class="lx-tile" data-live-status>'+_lx_ring("mk")+'<div><span class="k">Gold market</span><b class="v" data-v="mk">--</b><span class="s" data-v="mk2"></span></div></div>'
  '<div class="lx-tile">'+_lx_ring("cd")+'<div><span class="k">Candle closes in</span><b class="v num" data-v="cd">--</b><span class="s" data-v="cd2"></span></div></div>'
  '<div class="lx-tile">'+_lx_ring("ss")+'<div><span class="k">Session now</span><b class="v" data-v="ss">--</b><span class="s" data-v="ss2"></span></div></div>'
  '<div class="lx-tile red">'+_lx_ring("nw")+'<div><span class="k">Next red news</span><b class="v num" data-v="nw">--</b><span class="s" data-v="nw2"></span></div></div>'
  '</div>'
  '<div class="lx-term lx-dk" id="lx-term">'
  '<div class="lx-bar">'
  '<div class="lx-g lx-seg" role="group" aria-label="Timeframe">'+_lx_btns("tf",[("1","1m"),("5","5m"),("15","15m"),("30","30m"),("60","1H"),("240","4H"),("D","1D")])+'</div>'
  '<div class="lx-g lx-seg" role="group" aria-label="Chart type">'+_lx_btns("st",[("1","Candles"),("8","Heikin Ashi"),("2","Line")])+'</div>'
  '<div class="lx-g lx-chips" role="group" aria-label="Indicators"><span class="lx-l">Indicators</span>'+_lx_btns("in",[("ma20","MA 20"),("ma50","MA 50"),("ma200","MA 200"),("bb","BB 20"),("rsi","RSI 14"),("macd","MACD")],True)+'</div>'
  '<div class="lx-g lx-act"><button type="button" data-draw aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l4-1L19 8l-3-3L5 16z"/><path d="M14 7l3 3"/></svg><span>Draw</span></button>'
  '<button type="button" data-lv-fs aria-label="Full screen"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button></div>'
  '</div>'
  '<div class="lx-chart" id="lv-chart"><div class="lx-load" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div><button type="button" class="lx-guard"><span>Click or tap the chart to use it</span></button></div>'
  '<div class="lx-sess" aria-label="Market sessions"><div class="lx-sh"><span class="lx-l">Market sessions</span><span class="lx-clk" data-v="clk"></span></div><div class="lx-hrs" data-hrs aria-hidden="true"></div>'
  +"".join(f'<div class="lx-row" data-city="{k}"><span class="n">{n}</span><span class="t"></span><span class="x"></span></div>' for k,n in _LX_CITIES)+
  '<div class="lx-now" data-now aria-hidden="true"></div></div>'
  '</div>'
  '<div class="lx-two">'
  '<div class="lx-box lx-dk"><div class="lx-bh"><h2>Technical meter</h2><span data-v="tm"></span></div><div class="lx-w" data-widget="technical-analysis" style="height:400px"></div><p>TradingView&rsquo;s own reading of common indicators for the timeframe above. It is not a signal from us.</p></div>'
  '<div class="lx-box lx-dk"><div class="lx-bh"><h2>Coming up: red news</h2><span>USD</span></div><ul class="lx-news" data-list></ul><p>High-impact US releases for gold, from the official BLS, BEA and Federal Reserve schedules. Shown in your own time.</p></div>'
  '</div>'
  '<div class="lv-grid">'
  '<div class="card lv-c"><h2>Trade on Exness</h2><p>Exness does not allow its trading terminal to be shown inside other websites, for your account&rsquo;s security. It opens in a new tab, where you log in on Exness itself.</p>'
  '<a class="btn" href="https://my.exness.com/webtrading/" target="_blank" rel="noopener">Open the Exness terminal &#8599;</a></div>'
  '<div class="card lv-c"><h2>Our strategies on the chart</h2><p>See every strategy and indicator we build for gold, with pictures.</p>'
  '<div class="lv-links"><a class="btn" href="scripts.html">See our strategies and indicators</a></div></div>'
  '</div>'
  '<p class="lv-note">Spot gold trades Sunday 18:00 to Friday 17:00 New York time, with a daily one-hour break at 17:00. The chart is a TradingView OANDA feed and can differ slightly from your broker&rsquo;s price. For information only: not advice and not a signal service.</p>'
  '<div hidden id="lx-words"><i data-k="open">Market open</i><i data-k="closed">Market closed</i><i data-k="closes">Closes in</i><i data-k="opens">Opens in</i><i data-k="cndl">candle</i><i data-k="none">No session open</i><i data-k="your">Your time</i><i data-k="son">Open</i><i data-k="soff">Closed</i><i data-k="nonews">No date set yet</i></div>'
  '</div></section>')

# robots.txt and sitemap.xml (generated from the pages built above)
_AI_TRAIN=["GPTBot","CCBot","Google-Extended","ClaudeBot","anthropic-ai","Bytespider","Applebot-Extended","meta-externalagent","Diffbot","omgili","cohere-ai","img2dataset"]
open("robots.txt","w",encoding="utf8").write("".join(f"User-agent: {b}\nDisallow: /\n\n" for b in _AI_TRAIN)+"User-agent: *\nAllow: /\n\nSitemap: "+SITE+"/sitemap.xml\n")
import sys as _sys; _sys.path.insert(0, os.path.dirname(os.getcwd()))
import i18n as _i18n
_LANG_URLS=_i18n.build(SITE, PAGES)  # every page in fr, tl, ar, ur, hi, bn under /<code>/; strings in i18n/*.json
_urls="".join("<url><loc>%s/%s</loc><lastmod>%s</lastmod></url>" % (SITE, "" if p=="index.html" else p, __import__("datetime").date.today().isoformat()) for p in PAGES)
_urls+="".join("<url><loc>%s</loc><lastmod>%s</lastmod></url>" % (u, __import__("datetime").date.today().isoformat()) for u in _LANG_URLS)
open("sitemap.xml","w",encoding="utf8").write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+_urls+'</urlset>\n')

# ---- Signature background: dotted world map + dense gold/cream chart with smart-money annotations, on black ----
import random as _r
def _candles():
    rnd=_r.Random(5); W,H=2400,1100; n=150; step=W/n; w=step*.58
    land=open("../worldmap.path",encoding="utf8").read()
    # price path shaped like a swing structure: base, break up, peak, sell-off, bounce, drift lower
    wp=[(0,.62),(.10,.55),(.16,.66),(.30,.78),(.34,.64),(.47,.40),(.52,.50),(.60,.30),(.66,.18),(.72,.34),(.78,.30),(.84,.56),(.88,.66),(.93,.72),(1,.80)]
    def base(i):
        t=i/(n-1)
        for k in range(len(wp)-1):
            if wp[k][0]<=t<=wp[k+1][0]:
                f=(t-wp[k][0])/(wp[k+1][0]-wp[k][0]); return (wp[k][1]*(1-f)+wp[k+1][1]*f)
        return wp[-1][1]
    top,bot=H*.30,H*.92
    def Y(v): return top+(bot-top)*v
    out=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %d %d" preserveAspectRatio="xMidYMax slice">'%(W,H),
         '<defs><pattern id="dots" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="7" cy="7" r="2.6" fill="#9fb4cc"/></pattern>'
         '<linearGradient id="mf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".0"/><stop offset=".35" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity=".9"/></linearGradient>'
         '<mask id="mm"><rect width="%d" height="%d" fill="url(#mf)"/></mask></defs>'%(W,H)]
    # world map (dots) behind everything, faint
    out.append('<g mask="url(#mm)" opacity=".55"><path d="%s" fill="url(#dots)"/></g>'%land)
    # grid like a trading terminal
    for gx in range(0,W+1,200): out.append('<line x1="%d" y1="0" x2="%d" y2="%d" stroke="#c9a24a" stroke-opacity=".10"/>'%(gx,gx,H))
    for gy in range(0,H+1,110): out.append('<line x1="0" y1="%d" x2="%d" y2="%d" stroke="#c9a24a" stroke-opacity=".10"/>'%(gy,W,gy))
    # candles
    cs=[]; prev=Y(base(0))
    for i in range(n):
        tgt=Y(base(i)); o=prev; c=o+(tgt-o)*.5+rnd_g(rnd,H*.016)
        body=abs(c-o); hi=min(o,c)-rnd.random()*H*.025-body*.1; lo=max(o,c)+rnd.random()*H*.025+body*.1
        cs.append((i*step+step/2,o,c,hi,lo)); prev=c+rnd_g(rnd,H*.003)
    for x,o,c,hi,lo in cs:
        up=c<o; col="#f6edd3" if up else "#a98a4c"
        out.append('<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="%s" stroke-width="2"/>'%(x,hi,x,lo,col))
        out.append('<rect x="%.1f" y="%.1f" width="%.1f" height="%.1f" fill="%s"/>'%(x-w/2,min(o,c),w,max(abs(o-c),3),col))
    # swing pivots -> annotations
    piv=[]
    for i in range(6,n-6):
        hi=cs[i][3]; lo=cs[i][4]
        if all(hi<=cs[j][3] for j in range(i-6,i+7)): piv.append((i,"H",hi))
        if all(lo>=cs[j][4] for j in range(i-6,i+7)): piv.append((i,"L",lo))
    labels=["BOS","BUY SIDE LIQUIDITY","CHOCH","$$","BOS","CHOCH","BUY SIDE LIQUIDITY","BOS"]
    g='#e3bb55'; k=0; last=-99
    for i,kind,y in piv:
        if i-last<10 or k>=len(labels): continue
        last=i; x=cs[i][0]; L=min(22*step,W-x-20)
        if kind=="H":
            out.append('<path d="M%.0f %.0f l-8 -14 h16z" fill="%s" fill-opacity=".9"/>'%(x,y-22,g))
            out.append('<line x1="%.0f" y1="%.0f" x2="%.0f" y2="%.0f" stroke="%s" stroke-opacity=".75" stroke-width="1.6"/>'%(x,y-4,x+L,y-4,g))
            out.append('<text x="%.0f" y="%.0f" fill="%s" fill-opacity=".85" font-size="15" font-family="Segoe UI,Arial,sans-serif" letter-spacing="1">%s</text>'%(x+L*.25,y-12,g,labels[k]))
        else:
            out.append('<path d="M%.0f %.0f l-8 14 h16z" fill="%s" fill-opacity=".9"/>'%(x,y+22,g))
            out.append('<line x1="%.0f" y1="%.0f" x2="%.0f" y2="%.0f" stroke="%s" stroke-opacity=".75" stroke-width="1.6"/>'%(x,y+6,x+L,y+6,g))
            out.append('<text x="%.0f" y="%.0f" fill="%s" fill-opacity=".85" font-size="15" font-family="Segoe UI,Arial,sans-serif" letter-spacing="1">%s</text>'%(x+L*.25,y+24,g,labels[k]))
        k+=1
    # fair value gap box on the sell-off
    i0=int(n*.80); x0=cs[i0][0]; y0=cs[i0][1]; 
    out.append('<rect x="%.0f" y="%.0f" width="%.0f" height="%.0f" fill="%s" fill-opacity=".14" stroke="%s" stroke-opacity=".35"/>'%(x0,y0-H*.05,step*13,H*.07,g,g))
    out.append('<text x="%.0f" y="%.0f" fill="%s" fill-opacity=".85" font-size="15" font-family="Segoe UI,Arial,sans-serif" letter-spacing="1">FV-GAP</text>'%(x0+step*9,y0-H*.065,g))
    # two thin curved arrows
    xa=cs[int(n*.44)][0]; ya=Y(.18)
    out.append('<path d="M%.0f %.0f q%.0f -%.0f %.0f %.0f" fill="none" stroke="%s" stroke-opacity=".7" stroke-width="1.6"/>'%(xa,ya,step*9,H*.10,step*18,H*.05,g))
    xb=cs[int(n*.22)][0]; yb=Y(1.02)
    out.append('<path d="M%.0f %.0f q%.0f -%.0f %.0f -%.0f" fill="none" stroke="%s" stroke-opacity=".7" stroke-width="1.6"/>'%(xb,yb,step*20,H*.03,step*22,H*.30,g))
    out.append('</svg>'); return "".join(out)
def rnd_g(r,sd): return r.gauss(0,sd)
open("assets/candles.svg","w",encoding="utf8").write(_candles())

exec(open('../flags_block.py',encoding='utf8').read())
exec(open("../rednews_gen.py",encoding="utf8").read())

# ---- RIBBON GUARD: fail the build if someone forces the watchlist back into a clipped box -------------------
import re as _re_guard
_css=open("assets/style.css",encoding="utf8").read()
for _m in _re_guard.finditer(r"[^{}]*\.ribbon[^{}]*\{([^}]*)\}",_css):
    assert not _re_guard.search(r"(^|;)\s*(max-)?height\s*:|overflow(-y)?\s*:\s*hidden",_m.group(1)),"RIBBON GUARD: do not force height/overflow on .ribbon (it clips TradingView's widget): "+_m.group(0)[:120]
assert '"displayMode": "compact"' in RIBBON and len(_TAPE)>=8,"RIBBON GUARD: ribbon must stay compact with 8+ symbols"
