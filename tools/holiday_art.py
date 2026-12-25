"""Draws the holiday garlands used by public/assets/holiday.js (original artwork). Run: python tools/holiday_art.py"""
import math, os, random
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "assets", "holiday")
os.makedirs(OUT, exist_ok=True)
W, H = 240, 46                                  # one seamless tile: two swags of 120px
def wire(x): return 5 + 13 * math.sin(math.pi * (x % 120) / 120)
def svg(name, body, defs=""):
    open(os.path.join(OUT, name), "w", encoding="utf8", newline="\n").write(
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}"><defs>{defs}</defs>{body}</svg>\n')
def path(f): return "M" + " ".join(f"{x} {f(x):.1f}" for x in range(-6, W + 7, 3))
def wrap(x, draw):                              # repeat what crosses the tile edge, so the seam is invisible
    return "".join(draw(x + d) for d in (-W, 0, W) if -14 < x + d < W + 14)

# Christmas: pine garland
random.seed(25); n = {c: "" for c in ("#0c4a2b", "#14693d", "#2a9158")}
for c, reach in (("#0c4a2b", 9.5), ("#14693d", 8), ("#2a9158", 6)):
    for i in range(0, W, 2):
        for s in (-1, 1):
            a = s * random.uniform(.5, 1.5); L = reach * random.uniform(.7, 1.1); y = wire(i)
            n[c] += wrap(i, lambda x: f"M{x} {y:.1f}l{math.cos(a)*L*.8:.1f} {math.sin(a)*L*.8:.1f}")
pine = "".join(f'<path d="{d}" stroke="{c}" stroke-width="1.5" stroke-linecap="round" fill="none"/>' for c, d in n.items())
bow = ('<g transform="translate(%d 7)"><path d="M0 0C-5-8-13-7-12 0s8 6 12 0zM0 0C5-8 13-7 12 0S4 6 0 0z" fill="#d62839"/>'
       '<path d="M-1 1l-6 13 4-1 2 3 2-14zM1 1l6 13-4-1-2 3-2-14z" fill="#a4161a"/><circle r="3" fill="#f04a56"/></g>')
svg("xmas.svg", pine + wrap(0, lambda x: bow % x) + bow % 120)

# New Year: gold beads with tinsel
gold = '<linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1c4"/><stop offset=".5" stop-color="#e9b949"/><stop offset="1" stop-color="#9a6f1c"/></linearGradient>'
b = f'<path d="{path(wire)}" stroke="#9a6f1c" stroke-width="1" fill="none"/>'
for i in range(0, W, 6): b += wrap(i, lambda x: f'<circle cx="{x}" cy="{wire(x):.1f}" r="2.3" fill="url(#g)"/>')
def star(x, y, r): return "M" + "L".join(f"{x+(r if k%2==0 else r*.42)*math.sin(k*math.pi/5):.1f} {y-(r if k%2==0 else r*.42)*math.cos(k*math.pi/5):.1f}" for k in range(10)) + "Z"
for s in (0, 120): b += wrap(s, lambda x: f'<path d="{star(x, 9, 8)}" fill="url(#g)"/>')
svg("newyear.svg", b, gold)

# Lights: two sets that take turns to glow
def lights(name, spots, cols):
    d = "".join(f'<radialGradient id="l{i}"><stop offset="0" stop-color="{c}" stop-opacity=".75"/><stop offset="1" stop-color="{c}" stop-opacity="0"/></radialGradient>' for i, c in enumerate(cols)); s = ""
    for k, x in enumerate(spots):
        i = k % len(cols); y = wire(x)
        s += (f'<circle cx="{x}" cy="{y+12:.1f}" r="11" fill="url(#l{i})"/><rect x="{x-1.8}" y="{y+3:.1f}" width="3.6" height="4" rx="1" fill="#c9a23f"/>'
              f'<path d="M{x} {y+18:.1f}c-6-5-4.500-11 0-11s6 6 0 11z" fill="{cols[i]}"/><ellipse cx="{x-1.3}" cy="{y+10.5:.1f}" rx=".9" ry="1.800" fill="#fff" opacity=".8"/>')
    svg(name, s, d)
A, B = (20, 70, 140, 190), (45, 100, 165, 220)
lights("xmas-a.svg", A, ("#ff4d4d", "#ffd24d")); lights("xmas-b.svg", B, ("#4dc3ff", "#5be37d"))
lights("newyear-a.svg", A, ("#ffd76a", "#ffffff")); lights("newyear-b.svg", B, ("#ffffff", "#ffb52e"))
