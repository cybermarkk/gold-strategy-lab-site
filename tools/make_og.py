# Generates public/assets/og.png (1200x630 social share image). Run once: python tools/make_og.py
from PIL import Image, ImageDraw, ImageFont
import os
W,H=1200,630
im=Image.new("RGB",(W,H),(15,20,28)); d=ImageDraw.Draw(im)
for y in range(H):  # subtle vertical gradient
    c=int(15+14*y/H); d.line([(0,y),(W,y)],fill=(c,c+5,c+13))
F=lambda n,s: ImageFont.truetype(os.path.join("C:/Windows/Fonts",n),s)
gold=(230,183,60)
# logo mark
d.polygon([(90,120),(150,120),(176,200),(64,200)],fill=gold)
d.rectangle([108,142,116,172],fill=(26,18,4)); d.rectangle([128,150,136,172],fill=(26,18,4))
d.text((200,128),"GOLD STRATEGY LAB",font=F("arialbd.ttf",44),fill=gold)
d.text((90,260),"Know what's inside your",font=F("arialbd.ttf",68),fill=(240,243,248))
d.text((90,340),"trading strategy.",font=F("arialbd.ttf",68),fill=(240,243,248))
d.text((90,455),"Independent Pine Script audits, repainting checks",font=F("arial.ttf",34),fill=(170,180,196))
d.text((90,500),"and backtest reliability reports.",font=F("arial.ttf",34),fill=(170,180,196))
d.rectangle([0,H-10,W,H],fill=gold)
d.text((90,570),"goldstrategyinspector.com",font=F("arial.ttf",28),fill=gold)
im.save("public/assets/og.png",optimize=True)
