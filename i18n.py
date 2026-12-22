"""Site languages. English pages are built as usual; this module then writes a copy of every page for each other
language into public/<code>/, swapping each piece of visible text (and titles, descriptions, alt and aria labels)
for its translation from i18n/<code>.json. Anything without a translation stays in English, so a missing line never
breaks a page. Arabic and Urdu pages are marked right-to-left.

Workflow: build.py writes i18n/en.json (every translatable string on the site). Translate the new strings into each
i18n/<code>.json ({"English text": "translation"}), then build again.
"""
from __future__ import annotations

import html as _h
import json
import os
import re

LANGS = [  # code, name shown in the menu, direction
    ("en", "English", "ltr"), ("fr", "Français", "ltr"), ("es", "Español", "ltr"), ("ar", "العربية", "rtl"),
    ("pt", "Português", "ltr"), ("bn", "বাংলা", "ltr"), ("tl", "Tagalog", "ltr"), ("hi", "हिन्दी", "ltr"),
    ("ur", "اردو", "rtl"), ("id", "Bahasa Indonesia", "ltr"), ("tr", "Türkçe", "ltr"), ("ru", "Русский", "ltr"),
]
I18N_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "i18n")
# Brand and product names stay in English in every language.
KEEP = {"GOLD STRATEGY LAB", "Gold Strategy Lab", "Inspector", "GSL Spotlight", "GSL NEXUS", "GSL NEXUS - Admin Portal",
        "XAUUSD", "TradingView", "Pine Script", "Telegram", "YouTube", "Instagram", "Facebook", "X", "TikTok",
        "Forex Factory", "Binance", "PayPal", "GCash", "Exness", "Quotex"}

_SKIP_BLOCKS = re.compile(r"(<script\b.*?</script>|<style\b.*?</style>|<svg\b.*?</svg>|<pre\b.*?</pre>|<code\b.*?</code>|<!--.*?-->)", re.S | re.I)
_TEXT = re.compile(r">([^<]+)<")
_ATTR = re.compile(r'\b(title|alt|aria-label|placeholder)="([^"]*)"')
_META = re.compile(r'(<meta (?:name="description"|property="og:title"|property="og:description"|property="og:image:alt") content=")([^"]*)(")')
_WORD = re.compile(r"[A-Za-z]{2}")


def _norm(s: str) -> str:
    return " ".join(s.split())


def _wanted(s: str) -> bool:
    s = _norm(_h.unescape(s))
    return bool(s) and bool(_WORD.search(s)) and s not in KEEP and not s.startswith(("http", "www.")) and "@" not in s


def _key(raw: str) -> str:
    return _norm(_h.unescape(raw))


def strings(page_html: str) -> list[str]:
    out = []
    for i, part in enumerate(_SKIP_BLOCKS.split(page_html)):
        if i % 2:
            continue
        part = ">" + part + "<"  # text that touches a skipped block (e.g. inline <code>) is still found
        out += [_key(m) for m in _TEXT.findall(part) if _wanted(m)]
        out += [_key(v) for _, v in _ATTR.findall(part) if _wanted(v)]
        out += [_key(m.group(2)) for m in _META.finditer(part) if _wanted(m.group(2))]
    return out


def _sub_text(raw: str, d: dict) -> str:
    if not _wanted(raw):
        return raw
    t = d.get(_key(raw))
    if t is None:
        return raw
    lead = raw[:len(raw) - len(raw.lstrip())]
    trail = raw[len(raw.rstrip()):]
    return lead + _h.escape(t, quote=False) + trail


def translate(page_html: str, d: dict) -> str:
    parts = _SKIP_BLOCKS.split(page_html)
    for i in range(0, len(parts), 2):
        p = ">" + parts[i] + "<"
        p = _TEXT.sub(lambda m: ">" + _sub_text(m.group(1), d) + "<", p)
        p = _ATTR.sub(lambda m: f'{m.group(1)}="{_h.escape(d.get(_key(m.group(2)), _h.unescape(m.group(2))))}"'
                      if _wanted(m.group(2)) and d.get(_key(m.group(2))) else m.group(0), p)
        p = _META.sub(lambda m: m.group(1) + (_h.escape(d[_key(m.group(2))]) if _wanted(m.group(2)) and d.get(_key(m.group(2))) else m.group(2)) + m.group(3), p)
        parts[i] = p[1:-1]
    return "".join(parts)


def url(site: str, code: str, fn: str) -> str:
    return f"{site}/{'' if code == 'en' else code + '/'}{'' if fn == 'index.html' else fn}"


def switcher(code: str, fn: str) -> str:
    cur = dict((c, n) for c, n, _ in LANGS)[code]
    items = "".join(
        f'<a href="/{"" if c == "en" else c + "/"}{"" if fn == "index.html" else fn}" hreflang="{c}" lang="{c}"'
        f'{" aria-current=page class=on" if c == code else ""}>{n}</a>' for c, n, _ in LANGS)
    tl = THEME_LABEL.get(code, THEME_LABEL["en"])
    return (f'<div class="hdr-x"><div class="mp-s" role="group" aria-label="Music player"></div>'
            f'<button type="button" class="theme-t" aria-label="{tl}" title="{tl}" aria-pressed="false"></button>'
            f'<details class="lang"><summary aria-label="Language: {cur}"><span class="lang-g" aria-hidden="true"></span>'
            f'{code.upper()}</summary><div class="lang-list">{items}</div></details></div>')


THEME_LABEL = {"en": "Light / dark mode", "fr": "Mode clair / sombre", "tl": "Light / dark mode", "ar": "الوضع الفاتح / الداكن",
               "ur": "لائٹ / ڈارک موڈ", "hi": "लाइट / डार्क मोड", "bn": "লাইট / ডার্ক মোড",
               "es": "Modo claro / oscuro", "pt": "Modo claro / escuro", "id": "Mode terang / gelap", "tr": "Açık / koyu mod", "ru": "Светлая / тёмная тема"}


def alternates(site: str, fn: str) -> str:
    return "".join(f'<link rel="alternate" hreflang="{c}" href="{url(site, c, fn)}">' for c, _, _ in LANGS) + \
        f'<link rel="alternate" hreflang="x-default" href="{url(site, "en", fn)}">'


def load(code: str) -> dict:
    p = os.path.join(I18N_DIR, f"{code}.json")
    if not os.path.isfile(p):
        return {}
    with open(p, encoding="utf-8") as f:
        return {_norm(k): v for k, v in json.load(f).items() if v is not None}  # "" = drop the word in this language


def load_ui(code: str) -> dict:
    p = os.path.join(I18N_DIR, f"ui-{code}.json")
    if not os.path.isfile(p):
        return {}
    with open(p, encoding="utf-8") as f:
        return {k: v for k, v in json.load(f).items() if v}


def build(site: str, pages: list[str]) -> list[str]:
    """Run from public/ after the English pages exist. Adds the switcher and hreflang links to the English pages and
    writes every translated page. Returns the extra URLs for the sitemap."""
    os.makedirs(I18N_DIR, exist_ok=True)
    seen: list[str] = []
    for fn in pages:
        with open(fn, encoding="utf-8") as f:
            src = f.read()
        for s in strings(src):
            if s not in seen:
                seen.append(s)
        with open(fn, "w", encoding="utf-8") as f:
            f.write(_decorate(src, site, "en", "ltr", fn))
    with open(os.path.join(I18N_DIR, "en.json"), "w", encoding="utf-8") as f:
        json.dump({s: s for s in seen}, f, ensure_ascii=False, indent=0)
    extra = []
    ui_words: dict = {}
    for code, _, direction in LANGS[1:]:
        d = load(code)
        os.makedirs(code, exist_ok=True)
        for fn in pages:
            with open(fn, encoding="utf-8") as f:
                en = f.read()
            # start from the English page without its English-only decorations, then translate and redecorate
            out = translate(_undecorate(en), d)
            out = out.replace('href="assets/', 'href="../assets/').replace('src="assets/', 'src="../assets/').replace('data-src="../assets/', 'data-src="/assets/')
            out = re.sub(r'href="/"', f'href="/{code}/"', out)
            # the two studios exist in every language: keep the visitor in theirs
            out = re.sub(r'href="/(audit|repair)\.html', lambda m: f'href="/{code}/{m.group(1)}.html', out)
            # word list for the text that the studio scripts write into the page (assets/ui-i18n.js). It is a file of its
            # own, not an inline script: the site's Content-Security-Policy only runs scripts from our own domain.
            if 'src="../assets/ui-i18n.js"' in out:
                words = {**{k: _h.unescape(d[k]) for k in strings(en) if d.get(k)}, **load_ui(code)}
                ui_words.setdefault(code, {}).update(words)
                out = out.replace('<script src="../assets/ui-i18n.js">', f'<script src="../assets/ui-{code}.js"></script><script src="../assets/ui-i18n.js">', 1)
            # article share buttons share this language's page
            out = out.replace("%2Fwww.goldstrategyinspector.com%2F", f"%2Fwww.goldstrategyinspector.com%2F{code}%2F").replace(f'data-copy="{site}/', f'data-copy="{site}/{code}/')
            # links into the inspector app carry the page language (the app uses it for the PDF report language)
            out = re.sub(r'href="(https://app\.goldstrategyinspector\.com[^"#]*)"',
                         lambda m: f'href="{m.group(1)}{"&amp;" if "?" in m.group(1) else "?"}lang={code}"', out)
            with open(os.path.join(code, fn), "w", encoding="utf-8") as f:
                f.write(_decorate(out, site, code, direction, fn))
            extra.append(url(site, code, fn))
        if code in ui_words:
            with open(os.path.join("assets", f"ui-{code}.js"), "w", encoding="utf-8") as f:
                f.write("window.GSL_UI=" + json.dumps(ui_words[code], ensure_ascii=False) + ";\n")
        missing = sum(1 for s in seen if s not in d)
        print(f"i18n {code}: {len(seen) - missing}/{len(seen)} strings translated")
    return extra


_DECOR = re.compile(r'<!--i18n-->.*?<!--/i18n-->', re.S)


def _undecorate(s: str) -> str:
    return _DECOR.sub("", s)


def _decorate(s: str, site: str, code: str, direction: str, fn: str) -> str:
    s = _undecorate(s)
    # Translated pages are already in the visitor's chosen language: stop Chrome/Google auto-translating them back.
    nt = '' if code == "en" else ' translate="no"'
    s = re.sub(r'<html lang="[^"]*"( dir="[^"]*")?( translate="no")?>', f'<html lang="{code}" dir="{direction}"{nt}>', s, count=1)
    s = re.sub(r'<link rel="canonical" href="[^"]*">', f'<link rel="canonical" href="{url(site, code, fn)}">', s, count=1)
    s = re.sub(r'<meta property="og:url" content="[^"]*">', f'<meta property="og:url" content="{url(site, code, fn)}">', s, count=1)
    s = s.replace("</head>", f'<!--i18n-->{alternates(site, fn)}{"" if code == "en" else '<meta name="google" content="notranslate">'}<script src="/assets/theme.js"></script><!--/i18n--></head>', 1)
    s = s.replace('</nav></div>', f'</nav><!--i18n-->{switcher(code, fn)}<!--/i18n--></div>', 1)
    return s
