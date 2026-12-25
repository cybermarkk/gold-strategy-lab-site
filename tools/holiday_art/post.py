import sys,os,numpy as np;from PIL import Image,ImageFilter
S,O=sys.argv[1],sys.argv[2];os.makedirs(O,exist_ok=True)
for p,o in(("xmas","xmas"),("ny","newyear")):
    for k,w in(("garland",2400),("tree",760),("gifts",900)):
        for s in("","-glowa","-glowb"):
            f=f"{S}/{k}-{p}{s}.png"
            if not os.path.exists(f):continue
            im=Image.open(f).convert("RGBA");h=round(im.height*w/im.width);im=im.convert("RGBa").resize((w if not s else w//2,h if not s else h//2),Image.LANCZOS).convert("RGBA")
            im.save(f"{O}/{o}-{k}{s.replace('glow','')}.webp",quality=84 if not s else 60,method=6,alpha_quality=90)
    # banner: soft out-of-focus lights over a dark night, with a snow drift the tree and gifts stand on
    rng=np.random.default_rng(8 if p=="xmas" else 21);W,H=2560,560;yy,xx=np.mgrid[0:H,0:W].astype(np.float32);X=xx/W;Y=yy/H
    lo,mid=((26,6,10),(92,14,22)) if p=="xmas" else ((7,10,24),(30,40,84))
    g=np.exp(-(((X-.5)/.42)**2+((Y-.45)/.75)**2))[...,None];im=np.array(lo,np.float32)*(1-g)+np.array(mid,np.float32)*g
    cols=[(255,196,92),(255,226,160),(255,140,60)]+([(214,40,48),(60,170,90)] if p=="xmas" else [(150,180,255),(255,255,255)])
    for i in range(120):
        r=float(rng.uniform(10,62));cx,cy=rng.uniform(0,W),rng.uniform(-30,H*.86);a=float(rng.uniform(.04,.24))*(1.25 if abs(cx/W-.5)>.24 else .55)
        x0,x1,y0,y1=int(max(0,cx-r-4)),int(min(W,cx+r+4)),int(max(0,cy-r-4)),int(min(H,cy+r+4))
        if x1<=x0 or y1<=y0:continue
        d=np.hypot(xx[y0:y1,x0:x1]-cx,yy[y0:y1,x0:x1]-cy)/r;m=np.clip((1-d)*r/3,0,1)*(.62+.5*np.clip(d,0,1)**5)
        im[y0:y1,x0:x1]+=np.array(cols[rng.integers(len(cols))],np.float32)*(m*a)[...,None]
    for amp,base,sh in((20,.865,.62),(15,.915,.84)):
        top=base*H+amp*np.sin(X*9+amp)+amp*.5*np.sin(X*23+1);m=np.clip((yy-top)/2.5,0,1);dep=np.clip((yy-top)/80,0,1);n=rng.normal(0,3.5,(H,W))
        sn=np.stack([232*sh-dep*70+n,238*sh-dep*62+n,(250 if p=="xmas" else 262)*sh-dep*42+n],-1);im=im*(1-m[...,None])+sn*m[...,None]
    im+=rng.normal(0,1.2,(H,W,1));Image.fromarray(np.clip(im,0,255).astype("uint8")).save(f"{O}/{o}-bg.webp",quality=82,method=6)
