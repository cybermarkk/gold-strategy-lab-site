
# ---- Real flags (own SVG drawings) used as session bars and next to city names ----
import math as _m, urllib.parse as _u
def _star(cx,cy,r,pts,fill="#fff",inner=None):
    inner=inner or r*(0.382 if pts==5 else 0.45)
    p=[]
    for i in range(pts*2):
        rr=r if i%2==0 else inner; ang=-_m.pi/2+i*_m.pi/pts
        p.append("%.2f,%.2f"%(cx+rr*_m.cos(ang),cy+rr*_m.sin(ang)))
    return '<polygon points="%s" fill="%s"/>'%(" ".join(p),fill)
_UK='<rect width="60" height="30" fill="#012169"/><path d="M0 0L60 30M60 0L0 30" stroke="#fff" stroke-width="6"/><path d="M0 0L60 30M60 0L0 30" stroke="#C8102E" stroke-width="2"/><path d="M30 0v30M0 15h60" stroke="#fff" stroke-width="10"/><path d="M30 0v30M0 15h60" stroke="#C8102E" stroke-width="6"/>'
_US_STRIPES="".join('<rect y="%.3f" width="38" height="%.3f" fill="#B22234"/>'%(i*2*20/13,20/13) for i in range(7))
_US_STARS="".join('<circle cx="%.2f" cy="%.2f" r=".55" fill="#fff"/>'%((1.3+j*2.4)+(0 if r%2==0 else 1.2),1.1+r*1.07) for r in range(9) for j in range(6 if r%2==0 else 5))
_FLAGS={
 "uk":("0 0 60 30",_UK),
 "au":("0 0 60 30",'<rect width="60" height="30" fill="#00247D"/><svg x="0" y="0" width="30" height="15" viewBox="0 0 60 30">'+_UK+'</svg>'+_star(15,22.5,5,7,inner=2.4)+_star(45,5,2.2,5)+_star(45,25,2.2,5)+_star(37,15,2.2,5)+_star(53,12,2.2,5)+_star(48,19,1.4,5)),
 "jp":("0 0 30 20",'<rect width="30" height="20" fill="#fff"/><circle cx="15" cy="10" r="6" fill="#BC002D"/>'),
 "us":("0 0 38 20",'<rect width="38" height="20" fill="#fff"/>'+_US_STRIPES+'<rect width="15.2" height="%.3f" fill="#3C3B6E"/>'%(20*7/13)+_US_STARS),
}
def _uri(vb,inner,par="xMidYMid slice"):
    svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="%s" preserveAspectRatio="%s">%s</svg>'%(vb,par,inner)
    return 'url("data:image/svg+xml,%s")'%_u.quote(svg,safe="/:= ")
_vars=":root{"+"".join("--f-%s:%s;--b-%s:%s;"%(k,_uri(vb,inner),k,_uri(vb,inner,"none")) for k,(vb,inner) in _FLAGS.items())+"}\n"
_css="\n/* flags */\n"+_vars+"".join(".f-%s{background-image:var(--f-%s)}\n"%(k,k) for k in _FLAGS)
_css+=""".flag{display:inline-block;width:26px;height:17px;border-radius:3px;background-size:cover;background-position:center;box-shadow:0 0 0 1px rgba(255,255,255,.25),0 2px 6px rgba(0,0,0,.5);flex:none}
.ss-row .seg,.ss-row .seg2{border:1px solid rgba(255,255,255,.35)!important;opacity:.45;filter:saturate(.8)}
.ss-row.open .seg,.ss-row.open .seg2{opacity:1;filter:none;box-shadow:0 0 16px -2px rgba(255,255,255,.35)}
.ss-row.c-au .seg,.ss-row.c-au .seg2{background:var(--f-au) no-repeat center/100% 100%}.ss-row.c-jp .seg,.ss-row.c-jp .seg2{background:var(--f-jp) no-repeat center/100% 100%}.ss-row.c-uk .seg,.ss-row.c-uk .seg2{background:var(--f-uk) no-repeat center/100% 100%}.ss-row.c-us .seg,.ss-row.c-us .seg2{background:var(--f-us) no-repeat center/100% 100%}
@media(min-width:900px){.ss{max-width:860px;margin-left:auto;margin-right:auto;padding:18px 22px 12px}.ss-axisrow,.ss-row{grid-template-columns:170px 1fr 150px;gap:0 16px}.ss-row{padding:8px 0}.ss-track{height:20px}.ss-clock span{font-size:22px}}
"""
_base=open("assets/style.css",encoding="utf8").read()
_i=_base.find("\n/* flags */")
if _i>=0: _base=_base[:_i]
open("assets/style.css","w",encoding="utf8").write(_base+_css)
