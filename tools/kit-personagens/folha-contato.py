import sys,json,os
from PIL import Image, ImageDraw
pasta,pref,saida=sys.argv[1:4]; filtro=sys.argv[4] if len(sys.argv)>4 else None
R=json.load(open(f'{pasta}/{pref}.json'))
if filtro: R=[r for r in R if r['linha'] in [int(x) for x in filtro.split(',')]]
cols=12; cw,ch=120,140
W=Image.new('RGB',(cols*cw,((len(R)+cols-1)//cols)*(ch+14)),(255,0,255)); d=ImageDraw.Draw(W)
for i,r in enumerate(R):
  im=Image.open(f"{pasta}/{r['id']}.png"); s=min((cw-6)/im.width,(ch-6)/im.height,1.5); im=im.resize((max(1,int(im.width*s)),max(1,int(im.height*s))),Image.NEAREST)
  x=(i%cols)*cw; y=(i//cols)*(ch+14); W.paste(im,(x+(cw-im.width)//2,y+(ch-im.height)//2),im)
  d.rectangle([x,y+ch,x+cw,y+ch+13],fill=(0,0,0)); d.text((x+3,y+ch),r['id'].split('_',1)[1],fill=(255,255,0))
W.save(saida)
