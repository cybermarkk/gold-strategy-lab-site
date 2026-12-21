"""Turn i18n/src/<code>.idx.json (keyed by position in i18n/en.json) into i18n/<code>.json keyed by the English text."""
import json, os, sys
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.dirname(here)
en = list(json.load(open(os.path.join(root, "en.json"), encoding="utf-8")))
for code in sys.argv[1:]:
    idx = json.load(open(os.path.join(here, f"{code}.idx.json"), encoding="utf-8"))
    p = os.path.join(root, f"{code}.json")
    out = json.load(open(p, encoding="utf-8")) if os.path.isfile(p) else {}
    out.update({en[int(k)]: v for k, v in idx.items()})
    json.dump(out, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    print(code, len(out))
