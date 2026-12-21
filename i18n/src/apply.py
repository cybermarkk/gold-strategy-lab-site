"""Turn i18n/src/<code>.idx.json (keyed by position in i18n/en.json) into i18n/<code>.json keyed by the English text."""
import json, os, sys
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.dirname(here)
# Frozen numbering: the *.idx.json keys index this list (the English strings as of 21 Dec 2026), never the live en.json.
en = json.load(open(os.path.join(here, "en.idx.json"), encoding="utf-8"))
for code in sys.argv[1:]:
    idx = json.load(open(os.path.join(here, f"{code}.idx.json"), encoding="utf-8"))
    p = os.path.join(root, f"{code}.json")
    out = json.load(open(p, encoding="utf-8")) if os.path.isfile(p) else {}
    out.update({en[int(k)]: v for k, v in idx.items()})
    ex = os.path.join(here, f"{code}.extra.json")  # strings added after the numbering was frozen, keyed by English
    if os.path.isfile(ex):
        out.update(json.load(open(ex, encoding="utf-8")))
    json.dump(out, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    print(code, len(out))
