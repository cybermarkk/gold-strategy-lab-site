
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
.sc-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:22px;margin-top:6px}
.sc{display:flex;flex-direction:column;background:linear-gradient(180deg,#141b27,#10161f);border:1px solid var(--line2);border-radius:14px;overflow:hidden;text-decoration:none;color:inherit;transition:transform .18s,border-color .18s,box-shadow .18s}
.sc:hover{transform:translateY(-3px);border-color:#c9a24a99;box-shadow:0 16px 40px rgba(0,0,0,.45)}
.sc-img{position:relative;aspect-ratio:16/9;background:#0b1018;overflow:hidden}
.sc-img img{display:block;width:100%;height:100%;object-fit:cover}
.sc-tag{position:absolute;right:10px;top:10px;font:700 11px/1 system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;padding:6px 9px;border-radius:6px;color:#0b1018}
.sc-tag.in{background:#7fe3b0}.sc-tag.st{background:#e6c36a}
.sc-body{padding:16px 18px 16px;display:flex;flex-direction:column;gap:8px;flex:1}
.sc-body h3{margin:0;font-size:18px;line-height:1.3;color:var(--text)}
.sc-body p{margin:0;font-size:14px;line-height:1.55;color:var(--mute);display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.sc-foot{margin-top:auto;padding-top:10px;display:flex;justify-content:space-between;gap:10px;font-size:12.5px;color:var(--mute)}
.sc-foot b{color:var(--gold);font-weight:600}
@media(max-width:700px){.sc-grid{grid-template-columns:1fr}}
.paylogos{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:16px}
.paylogos img{background:#fff;padding:7px 12px;border-radius:8px;width:auto;box-sizing:content-box}
@media(min-width:901px) and (max-width:1040px){nav.main{gap:14px}nav.main a{white-space:nowrap;font-size:14px}}
.guide h3{margin-top:28px;font-size:19px}
.guide pre{background:#0b1017;border:1px solid var(--line);border-radius:10px;padding:14px 16px;overflow-x:auto;font-size:13.5px;line-height:1.55}
.guide pre code{color:#e6eaf1;white-space:pre}
.guide .toc{display:flex;flex-direction:column;gap:6px;background:rgba(24,32,44,.6);border:1px solid var(--line);border-left:3px solid var(--gold);border-radius:12px;padding:16px 20px;margin:22px 0}
.guide .toc b{color:#e8ecf4}
.guide ol li,.guide ul li{margin:6px 0}
.sc-filter{display:flex;flex-wrap:wrap;gap:8px;margin:4px 0 22px}
.sc-filter button{font:600 13px/1 system-ui,sans-serif;padding:9px 14px;border-radius:999px;border:1px solid var(--line2);background:#141b27;color:var(--mute);cursor:pointer}
.sc-filter button:hover{border-color:var(--gold3);color:var(--text)}
.sc-filter button[aria-pressed="true"]{background:var(--gold);border-color:var(--gold);color:#1a1204}
.sc[hidden]{display:none}
.sc-empty{color:var(--mute)}
.hero .cta{flex-wrap:wrap}
.rc-line{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;font-size:13.5px;color:var(--text);max-width:300px;flex:0 0 auto}
.rc-line a{color:var(--text);text-decoration:none}.rc-line a:hover{color:var(--gold2)}
.rc-line .rc-more{color:var(--gold2);font-weight:600;font-size:13px}
.rc-dot{width:12px;height:12px;border-radius:50%;background:rgba(255,74,74,.25);border:2px solid #ff4a4a;flex:0 0 auto}
.tt-tab{position:fixed;right:0;top:50%;transform:translateY(-50%);z-index:60;writing-mode:vertical-rl;padding:16px 9px;border:1px solid var(--gold3);border-right:0;border-radius:10px 0 0 10px;background:linear-gradient(180deg,#f2d98f,#c9a24a);color:#1a1204;font:700 13px/1 system-ui,sans-serif;letter-spacing:.06em;cursor:pointer;box-shadow:0 6px 24px rgba(0,0,0,.45)}
.tt-tab:hover{filter:brightness(1.07)}
.tt-shade{position:fixed;inset:0;z-index:70;background:rgba(5,8,12,.55);opacity:0;transition:opacity .2s}
.tt-shade.on{opacity:1}
.tt{position:fixed;top:0;right:0;bottom:0;z-index:80;width:min(400px,100vw);overflow-y:auto;background:#0f151e;border-left:1px solid var(--line2);box-shadow:-16px 0 40px rgba(0,0,0,.5);padding:16px 18px 28px;transform:translateX(100%);transition:transform .22s ease}
.tt.on{transform:none}
.tt-h{display:flex;justify-content:space-between;align-items:center}
.tt-h b{font-size:18px;color:var(--text)}
.tt-x{background:#18202c;border:1px solid var(--line2);color:var(--text);border-radius:8px;width:34px;height:34px;font-size:22px;line-height:1;cursor:pointer}
.tt-sub{font-size:12.5px;color:var(--mute);margin:6px 0 12px}
.tt details{border:1px solid var(--line);border-radius:12px;margin:10px 0;background:#121a25}
.tt summary{cursor:pointer;padding:12px 14px;font-weight:700;color:var(--gold2);list-style-position:inside}
.tt details>div{padding:0 14px 14px}
.tt .rc{width:100%;border:0;padding:0;background:transparent}
.tt-full{display:inline-block;margin-top:8px;color:var(--gold2);font-weight:600;text-decoration:none}
.tt-tab.wt-tab{right:auto;left:0;border:1px solid var(--gold3);border-left:0;border-radius:0 10px 10px 0}.tt.wt{right:auto;left:0;border-left:0;border-right:1px solid var(--line2);box-shadow:16px 0 40px rgba(0,0,0,.5);transform:translateX(-100%)}.tt.wt.on{transform:none}.tt-tab.ow-tab{right:auto;left:0;top:calc(50% + 88px);transform:none;border:1px solid var(--gold3);border-left:0;border-radius:0 10px 10px 0;background:#121a25;color:var(--gold2);padding:12px 8px;font-size:12px;animation:none;box-shadow:0 6px 18px rgba(0,0,0,.4)}.tt-tab.ow-tab svg{transform:rotate(90deg)}.ow-lock{display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;padding:26px 16px;margin:6px 0 16px;border:1px dashed var(--gold3);border-radius:12px;color:var(--gold2)}.ow-lock b{color:var(--text);font-size:16px}.ow-lock span{color:var(--mute);font-size:13.5px;line-height:1.5}@media(max-width:700px){.tt-tab.ow-tab{top:262px;padding:8px 10px;font-size:12px}.tt-tab.ow-tab svg{transform:none}}.wt-video{position:relative;width:100%;max-width:calc(34vh*9/16);transition:max-width .35s ease;margin-bottom:14px!important;margin:0 auto;aspect-ratio:9/16;border-radius:12px;overflow:hidden;border:1px solid var(--line);background:#0a0e14}.wt-video iframe{position:absolute;inset:0;width:100%;height:100%;border:0}.wt-video.big{max-width:calc(72vh*9/16)}.wt-video[hidden]{display:none}.hdr-x{display:flex;align-items:center;gap:8px;margin-left:10px;flex:0 0 auto}details.lang{position:relative;flex:0 0 auto}.theme-t{width:34px;height:31px;border-radius:999px;border:1px solid var(--line2);background:transparent;color:var(--gold2);cursor:pointer;font-size:15px;line-height:1;padding:0}.theme-t:hover{border-color:var(--gold3)}.theme-t:before{content:"\2600"}html[data-theme=light] .theme-t:before{content:"\263E"}html[data-theme=light]{filter:invert(1) hue-rotate(180deg)}html[data-theme=light] :is(img,video,iframe,canvas,.brand svg,.wt-th){filter:invert(1) hue-rotate(180deg)}details.lang summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:6px;padding:7px 10px;border:1px solid var(--line2);border-radius:999px;color:var(--gold2);font:700 12px/1 system-ui,sans-serif;letter-spacing:.05em}details.lang summary::-webkit-details-marker{display:none}details.lang summary:hover{border-color:var(--gold3)}.lang-g{width:14px;height:14px;border:1.6px solid currentColor;border-radius:50%;position:relative;display:inline-block}.lang-g:before{content:"";position:absolute;inset:0 3px;border:1.4px solid currentColor;border-radius:50%}.lang-g:after{content:"";position:absolute;left:-1px;right:-1px;top:5px;border-top:1.4px solid currentColor}.lang-list{position:absolute;right:0;top:calc(100% + 6px);z-index:90;min-width:150px;display:grid;padding:6px;background:#0f151e;border:1px solid var(--line2);border-radius:12px;box-shadow:0 12px 30px rgba(0,0,0,.5)}.lang-list a{padding:9px 12px;border-radius:8px;color:var(--text);text-decoration:none;font-size:14px}.lang-list a:hover{background:#1b2231}.lang-list a.on{color:var(--gold2);background:#1b2231}[dir=rtl] .lang-list{right:auto;left:0}@media(max-width:700px){header.site{position:sticky}.hdr-x{position:absolute;right:14px;top:77px;margin:0;z-index:5}[dir=rtl] .hdr-x{right:auto;left:14px;margin:0}}[dir=rtl] .hdr-x{margin-left:0;margin-right:10px}.wt-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:4px 0 16px}.wt-card{display:flex;flex-direction:column;gap:6px;padding:0;border:0;background:none;color:var(--text);text-align:left;cursor:pointer;font:600 12px/1.3 system-ui,sans-serif}.wt-th{position:relative;display:block;aspect-ratio:9/16;border-radius:10px;overflow:hidden;border:1px solid var(--line);background:#0a0e14;transition:border-color .2s,transform .2s}.wt-th img{width:100%;max-width:100%;height:100%;object-fit:cover;display:block}.wt-card:hover .wt-th{border-color:var(--gold3);transform:translateY(-2px)}.wt-card.on .wt-th{border-color:var(--gold2);box-shadow:0 0 0 2px rgba(243,207,115,.35)}.wt-pl{position:absolute;left:50%;top:50%;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;background:rgba(0,0,0,.55);border:1.5px solid rgba(255,255,255,.75)}.wt-pl:after{content:"";position:absolute;left:13px;top:10px;border-style:solid;border-width:7px 0 7px 11px;border-color:transparent transparent transparent #fff}.wt-t{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}@media(max-width:700px){.wt-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.wt-card{font-size:13px}.wt-pl{width:42px;height:42px;margin:-21px 0 0 -21px}.wt-pl:after{left:16px;top:12px;border-width:9px 0 9px 14px}.tt-tab{transition:transform .3s ease,opacity .3s ease}body.tabs-off .tt-tab{transform:translateX(115%)!important;opacity:0;pointer-events:none}body.tabs-off .tt-tab.wt-tab,body.tabs-off .tt-tab.ow-tab{transform:translateX(-115%)!important}}.wt-pick-h{margin:14px 0 6px;font-size:12.5px;font-weight:700;color:var(--gold2);letter-spacing:.04em;text-transform:uppercase}.wt-pick{display:grid;gap:6px}.wt-v{display:flex;align-items:center;gap:10px;width:100%;text-align:left;padding:9px 10px;border-radius:10px;border:1px solid var(--line);background:#121a25;color:var(--text);font:600 13.5px/1.3 system-ui,sans-serif;cursor:pointer;min-height:44px}.wt-v:hover{border-color:var(--gold3)}.wt-v.on{border-color:var(--gold2);background:#1b2231}.wt-n{flex:0 0 26px;height:26px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:#222a38;color:var(--gold2);font-size:12px}.wt-v.on .wt-n{background:linear-gradient(180deg,#f2d98f,#c9a24a);color:#1a1204}.wt-cover{position:relative;display:flex;flex-direction:column;justify-content:space-between;aspect-ratio:16/9;padding:14px 16px;border-radius:12px;border:1px solid var(--line);background:linear-gradient(160deg,#121a25,#0a0e14);text-decoration:none;color:var(--text);overflow:hidden}.tt a.wt-cover,.tt a.wt-cover *{text-decoration:none!important}.wt-brand{font-weight:700;font-size:13px;color:var(--gold2)}.wt-title{font-weight:800;font-size:22px;line-height:1.05;max-width:70%}.wt-title em{font-style:normal;color:#f08a5d}.wt-play{position:absolute;right:16px;top:50%;transform:translateY(-50%);width:52px;height:52px;border-radius:50%;background:linear-gradient(180deg,#f2d98f,#c9a24a);color:#1a1204;display:flex;align-items:center;justify-content:center;font-size:20px;padding-left:4px;box-sizing:border-box}.wt-url{align-self:flex-start;font-size:11.5px;font-weight:700;color:#1a1204;background:var(--gold2);padding:4px 8px;border-radius:6px}.wt-list{margin:14px 0;padding-left:18px;color:var(--text);font-size:14px;line-height:1.7}.wt-btn{display:block;text-align:center;padding:12px;border-radius:10px;background:linear-gradient(180deg,#f2d98f,#c9a24a);color:#1a1204;font-weight:700;text-decoration:none;margin-bottom:6px}
.calc h4{margin:14px 0 4px;font-size:14px;color:var(--text)}
.cnote{font-size:12.5px;color:var(--mute);margin:4px 0 8px;line-height:1.5}
.cf{display:flex;flex-direction:column;gap:3px;margin:8px 0}
.cf label{font-size:13px;color:var(--text)}
.cf input,.cf select{background:#0b1017;border:1px solid var(--line2);color:var(--text);border-radius:8px;padding:8px 10px;font-size:14px}
.cf input:focus,.cf select:focus{outline:2px solid var(--gold3);border-color:var(--gold3)}
.cf small{font-size:11.5px;color:var(--mute)}
.co{display:flex;justify-content:space-between;gap:10px;padding:6px 0;border-top:1px solid var(--line);font-size:13.5px}
.co span{color:var(--mute)}.co b{color:var(--gold2);text-align:right}
.ctbl{width:100%;border-collapse:collapse;margin-top:10px;font-size:12.5px}
.ctbl th,.ctbl td{padding:4px 6px;border-bottom:1px solid var(--line);text-align:right}
.ctbl th:first-child,.ctbl td:first-child{text-align:left}
.tools-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:22px;margin-top:22px;align-items:start}
.rc.rc-big{width:100%;border:0;padding:0;background:transparent}
.rc.rc-big .rc-c,.rc.rc-big .rc-e{width:32px;height:32px}
@media(max-width:1000px){.tools-grid{grid-template-columns:1fr}}
@media(max-width:700px){.tt-tab{top:218px;bottom:auto;transform:none;writing-mode:horizontal-tb;padding:10px 12px;font-size:12px}.rc-line{max-width:none}}
.sess-row{display:flex;gap:22px;align-items:stretch;max-width:1240px}
.sess-row .ss{flex:1 1 auto;min-width:0;margin:0}
.tc{flex:0 0 300px;display:flex;flex-direction:column;gap:10px;border:1.5px solid var(--gold);border-radius:16px;padding:16px;background:linear-gradient(180deg,#1a1f27,#11161e);box-shadow:0 0 0 4px rgba(227,187,85,.08),0 20px 50px rgba(0,0,0,.35)}
.tc-h{display:flex;justify-content:space-between;align-items:baseline;gap:8px}
.tc-h b{font-size:19px;color:var(--gold2);letter-spacing:.01em}
.tc-h span{font-size:11.5px;color:var(--mute)}
.tc-i{display:flex;flex-direction:column;gap:4px;padding:12px 13px;border:1px solid var(--line2);border-radius:12px;background:#121a25;text-decoration:none;color:var(--text);transition:border-color .15s,transform .15s}
.tc-i:hover,.tc-i:focus-visible{border-color:var(--gold);transform:translateY(-2px)}
.tc-k{display:flex;align-items:center;gap:7px;font-weight:700;font-size:14px;color:var(--text)}
.tc-v{font-size:13px;line-height:1.45;color:var(--mute)}.tc-v b{color:var(--gold2)}
.tc-go{font-size:13px;font-weight:700;color:var(--gold)}
.tc-live{width:9px;height:9px;border-radius:50%;background:#ff5a4e;box-shadow:0 0 0 3px rgba(255,90,78,.22);flex:0 0 auto}
@media(min-width:1101px){.tc{contain:size;overflow-y:auto;scrollbar-width:thin;scrollbar-color:var(--gold3) transparent}.tc-h{position:sticky;top:-16px;z-index:1;margin:-16px -16px 0;padding:16px 16px 8px;background:#1a1f27}.tc-i{flex:0 0 auto}}
@media(max-width:1100px){.sess-row{flex-direction:column}.tc{flex:none;display:grid;grid-template-columns:repeat(3,1fr)}.tc-h{grid-column:1/-1}}
@media(max-width:700px){.tc{grid-template-columns:1fr}}
@media(min-width:701px){.tt-tab{padding:20px 11px;font-size:14.5px;letter-spacing:.08em;box-shadow:0 0 0 3px rgba(227,187,85,.25),0 8px 28px rgba(0,0,0,.5);animation:ttglow 2.6s ease-in-out 3}}
@keyframes ttglow{50%{box-shadow:0 0 0 7px rgba(227,187,85,.18),0 8px 28px rgba(0,0,0,.5)}}
@media(prefers-reduced-motion:reduce){.tt-tab{animation:none}}
.live-tab{display:inline-flex;align-items:center;gap:7px;padding:6px 13px;border-radius:999px;background:#d92d2d;color:#fff;font:800 13px/1 system-ui,sans-serif;letter-spacing:.1em;white-space:nowrap;box-shadow:none;border:1px solid #ff6b6b;-webkit-font-smoothing:antialiased;flex:0 0 auto;margin-right:14px}@media(max-width:1300px){nav.main a:not(.btn){display:none}.mnav{display:block}}header.site>.wrap{max-width:1400px}@media(min-width:1301px){nav.main{gap:20px}}@media(min-width:1301px) and (max-width:1359px){nav.main{gap:16px}header.site .live-tab{margin-right:10px;padding:6px 10px}}@media(max-width:370px){header.site .wrap{padding:0 10px}header.site .brand{font-size:11px;letter-spacing:.06em;gap:6px}header.site .brand svg{width:34px;height:29px}nav.main .btn{padding:7px 9px;font-size:11.5px}.hdr-x{gap:5px;right:10px}[dir=rtl] .hdr-x{left:10px}.theme-t{width:30px}details.lang summary{padding:7px 8px}header.site .live-tab{padding:5px 9px;font-size:12px;left:-24px}}nav.main a.login-b{padding:9px 16px;margin-right:-4px;background:transparent;color:var(--gold);-webkit-text-fill-color:var(--gold);border:1px solid var(--gold);box-shadow:none}nav.main a.login-b:hover{background:rgba(212,175,55,.12)}.mnav-list a.mnav-login{color:var(--gold);font-weight:700}@media(max-width:960px){nav.main a.login-b{display:none}}.lv-grid>*{min-width:0}.lv-bar .btn,.lv-links .btn{white-space:normal;text-align:center;max-width:100%}.lv-top>*{min-width:0;max-width:100%}.lv-status{flex-wrap:wrap}.lv-c .btn{white-space:normal;text-align:center}@media(max-width:340px){header.site .brand sup{display:none}header.site .brand span{font-size:10.5px}header.site .wrap{gap:6px}header.site .brand{letter-spacing:.02em;gap:5px}header.site .brand svg{width:30px;height:26px}nav.main .btn{padding:7px 7px;font-size:11px;letter-spacing:0}}html[lang=tl] nav.main{gap:14px}@media(min-width:1201px) and (max-width:1359px){nav.main a{font-size:14.5px}html[lang=tl] nav.main{gap:10px}html[lang=ru] nav.main{gap:9px}html[lang=ru] nav.main a{font-size:13.5px}html[lang=ru] nav.main a.btn{padding-left:12px;padding-right:12px}}nav.main a,.btn{white-space:nowrap}.live-tab:hover{text-decoration:none;background:#ee3a3a}.live-tab.on{outline:2px solid #fff3}.live-tab>i{flex:0 0 auto;width:8px;height:8px;transform:scale(1.3);border-radius:50%;background:radial-gradient(circle at 35% 35%,#f2fff5 0 15%,#5bff98 38%,#22e66b 100%);box-shadow:0 0 0 1px rgba(0,0,0,.35),0 0 5px 1px #45ff8c,0 0 11px 3px rgba(69,255,140,.6);animation:lvb 1.4s ease-in-out infinite}@keyframes lvb{50%{transform:scale(1.1);background:radial-gradient(circle at 35% 35%,#7fe6a0 0 15%,#1fb457 45%,#127a3a 100%);box-shadow:0 0 0 1px rgba(0,0,0,.35),0 0 2px #1fb457}}@media(min-width:1660px){header.site .live-tab{position:absolute;left:22px;top:20px;margin:0}}[dir=rtl] header.site .live-tab{margin:0 0 0 14px}@media(min-width:1660px){[dir=rtl] header.site .live-tab{left:auto;right:22px;margin:0}}@media(max-width:700px){header.site .live-tab{position:absolute;left:0;right:0;width:max-content;margin:0 auto;top:79px;z-index:5;padding:5px 8px;font-size:10px;letter-spacing:.02em;gap:4px}[dir=rtl] header.site .live-tab{margin:0 auto}}.lv{padding:34px 0 40px}.lv-top{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap;margin-bottom:16px}.lv h1{font-size:34px;margin:4px 0 0}.lv-status{display:flex;align-items:center;gap:10px;padding:9px 14px;border:1px solid var(--line2);border-radius:999px;background:#0f151e;font-size:14px}.lv-pill{font:800 12px/1 system-ui,sans-serif;letter-spacing:.1em;text-transform:uppercase;padding:6px 10px;border-radius:999px;background:#2a3344;color:var(--mute)}.lv-status.open .lv-pill{background:#123a2c;color:var(--ok)}.lv-status.closed .lv-pill{background:#3a1717;color:var(--bad)}.lv-txt{color:var(--text)}.lv-bar{display:flex;flex-wrap:wrap;gap:10px;margin:0 0 12px}.lv-chart:fullscreen{border-radius:0;border:0}.lv-chart.lv-max{position:fixed;inset:0;z-index:9999;height:auto;border-radius:0}.lv-chart{height:calc(100vh - 230px);min-height:480px;border:1px solid var(--line2);border-radius:14px;overflow:hidden;background:#0b1018}.lv-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:18px}.lv-c h2{font-size:22px;margin:0 0 6px}.lv-c p{color:var(--mute);margin:0 0 14px}.lv-links{display:flex;flex-wrap:wrap;gap:8px}.lv-links .btn{font-size:13px;padding:9px 12px}.lv-note{color:var(--mute);font-size:13px;margin-top:16px}@media(max-width:700px){.lv-grid{grid-template-columns:1fr}.lv-chart{height:calc(100svh - 190px);min-height:420px}.lv-bar .btn{flex:1 1 auto;text-align:center}.lv h1{font-size:28px}}.mnav summary span:after{content:none}.mnav summary:after{content:attr(aria-label)}
"""
_base=open("assets/style.css",encoding="utf8").read()
_i=_base.find("\n/* flags */")
if _i>=0: _base=_base[:_i]
_extra=open("../style_extra.css",encoding="utf8").read() if os.path.isfile("../style_extra.css") else ""
open("assets/style.css","w",encoding="utf8").write(_base+_css+("\n"+_extra if _extra else ""))
