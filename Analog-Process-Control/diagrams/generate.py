from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
import json
P=Path(__file__).resolve().parent
D=json.loads((P/'ladder_networks.json').read_text())
def F(n,b=False):return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans'+('-Bold' if b else '')+'.ttf',n)
def ctext(d,text,xy,font,fill='#19394d'):
 d.text(xy,text,font=font,fill=fill,anchor='mm')
for name,definition in D.items():
 nets=definition['networks']
 for i in range(0,len(nets),5):
  ns=nets[i:i+5];im=Image.new('RGB',(1800,105+len(ns)*144),'white');d=ImageDraw.Draw(im)
  d.rectangle((0,0,1799,79),fill='#173a50');d.text((38,21),definition['title']+f' | Networks {i+1}–{i+len(ns)}',font=F(32,True),fill='white')
  d.line((65,100,65,im.height-16),fill='#23435a',width=5);d.line((1735,100,1735,im.height-16),fill='#23435a',width=5)
  for j,n in enumerate(ns):
   y=130+j*144;d.text((88,y-27),n['id']+'  '+n['label'],font=F(24,True),fill='#173a50')
   yy=y+65;d.line((65,yy,1735,yy),fill='#547a8e',width=4)
   w=220;conditions=n['when']
   for k,c in enumerate(conditions):
    x=110+k*237;d.rounded_rectangle((x,yy-26,x+w,yy+26),7,fill='#edf4f5',outline='#6a8c99',width=2)
    token={'eq':'=','ge':'≥','le':'≤','lt':'<'}[c['op']]
    if isinstance(c['val'],bool):txt=c['tag'] if c['val'] else 'NOT '+c['tag']
    else:txt=f"{c['tag']} {token} {c['val']}"
    ctext(d,txt,(x+w/2,yy),F(23,True))
   x=1370
   if n['action']=='SCALE':
    v=n['value'];d.rounded_rectangle((x-112,yy-44,1690,yy+44),9,fill='#e0f4e9',outline='#267452',width=3)
    ctext(d,'SCALE → '+n['target'],(1475,yy-18),F(23,True))
    ctext(d,f"{v['inMin']}..{v['inMax']} → {v['outMin']}..{v['outMax']}",(1475,yy+16),F(22))
   else:
    symbol={'COIL':'( )','SET':'(S)','RESET':'(R)'}[n['action']]
    d.rounded_rectangle((x,yy-28,1690,yy+28),7,fill='#e0f4e9',outline='#267452',width=3)
    ctext(d,symbol+'  '+n['target'],(1530,yy),F(25,True))
  im.save(P/f'{name}_{i//5+1}.png')
im=Image.new('RGB',(1800,540),'white');d=ImageDraw.Draw(im)
d.rectangle((0,0,1800,85),fill='#173a50');d.text((38,24),'Industrial signal pathway | block diagram',font=F(32,True),fill='white')
blocks=[('PROCESS','Temperature / level / pressure'),('TRANSMITTER','0–10 V or 4–20 mA'),('INPUT MODULE','Conditioning + A/D'),('PLC CPU','Scaling + threshold logic'),('OUTPUT MODULE','Digital relay / analog D/A')]
for j,(a,b) in enumerate(blocks):
 x=26+j*355;y=150;d.rounded_rectangle((x,y,x+325,y+146),14,fill='#eef5f7',outline='#6b8995',width=3);ctext(d,a,(x+162,y+42),F(26,True));ctext(d,b,(x+162,y+94),F(20))
 if j<4:
  d.line((x+325,y+73,x+355,y+73),fill='#267452',width=5);d.polygon([(x+355,y+73),(x+340,y+63),(x+340,y+83)],fill='#267452')
d.rounded_rectangle((1330,355,1771,466),14,fill='#e0f4e9',outline='#267452',width=3);ctext(d,'ACTUATOR / INDICATOR',(1550,389),F(23,True));ctext(d,'Fan, pump, valve, lamp',(1550,430),F(21));d.line((1550,296,1550,355),fill='#267452',width=5)
d.line((1330,410,170,410,170,296),fill='#547a8e',width=4);d.polygon([(170,296),(160,316),(180,316)],fill='#547a8e');d.text((480,424),'Physical process response / sensor feedback (conceptual)',font=F(23),fill='#466578')
im.save(P/'signal_block.png')
