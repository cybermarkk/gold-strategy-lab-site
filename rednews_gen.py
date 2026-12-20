# Generates assets/rednews.json (runs inside public/ via build.py). Real release dates only, from official schedules:
#   BLS  (Employment Situation, CPI)  https://www.bls.gov/schedule/news_release/   08:30 US Eastern
#   Federal Reserve (FOMC decisions)  https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm   14:00 US Eastern, 2nd meeting day
#   BEA (Personal Income and Outlays incl. Core PCE; GDP advance estimates)  https://apps.bea.gov/API/signup/release_dates.json
# Read on 20 Dec 2026. To refresh: re-read those pages, edit the lists below, rebuild. Never invent a date.
import json, datetime as dt
from zoneinfo import ZoneInfo
ET = ZoneInfo("America/New_York")
def et(d, hm):
    y, m, dd = map(int, d.split("-")); h, mi = map(int, hm.split(":"))
    return dt.datetime(y, m, dd, h, mi, tzinfo=ET).astimezone(dt.timezone.utc).strftime("%Y-%m-%dT%H:%MZ")
NFP = ["2026-12-04","2027-01-08","2027-02-05","2027-03-05","2027-04-02","2027-05-07","2027-06-04","2027-07-02","2027-08-06"]
CPI = ["2026-12-10","2027-01-13","2027-02-11","2027-03-10","2027-04-13","2027-05-12","2027-06-10","2027-07-14","2027-08-11"]
FOMC = ["2026-12-09","2027-01-27","2027-03-17","2027-04-28","2027-06-09","2027-07-28"]
PCE_UTC = ["2026-12-23T13:30","2027-01-28T13:30","2027-02-25T13:30","2027-03-31T12:30","2027-04-29T12:30","2027-05-27T12:30","2027-06-25T12:30","2027-07-29T12:30","2027-08-25T12:30"]
GDP_ADV_UTC = ["2027-01-28T13:30","2027-04-29T12:30","2027-07-29T12:30"]
ev = []
for d in NFP: ev.append({"d": d, "u": et(d, "08:30"), "t": "Non-Farm Payrolls (NFP)", "s": "BLS"})
for d in CPI: ev.append({"d": d, "u": et(d, "08:30"), "t": "US CPI (inflation)", "s": "BLS"})
for d in FOMC: ev.append({"d": d, "u": et(d, "14:00"), "t": "FOMC interest rate decision", "s": "Federal Reserve"})
for u in PCE_UTC: ev.append({"d": u[:10], "u": u + "Z", "t": "Core PCE price index (Personal Income and Outlays)", "s": "BEA"})
for u in GDP_ADV_UTC: ev.append({"d": u[:10], "u": u + "Z", "t": "US GDP, advance estimate", "s": "BEA"})
ev.sort(key=lambda e: e["u"])
json.dump({"updated": "2026-12-20", "from": "2026-12", "to": "2027-08", "events": ev}, open("assets/rednews.json", "w"), separators=(",", ":"))
