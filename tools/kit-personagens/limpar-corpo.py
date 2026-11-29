# Limpa um corpo de gabarito: tira as marcações coloridas (preenche com os vizinhos do próprio corpo),
# tira o brilho de fundo semitransparente e fica só com o corpo (maior pedaço opaco).
import sys
from PIL import Image
import numpy as np
from collections import deque
def marcas(sub, extra):
  r,g,b=[sub[...,i].astype(int) for i in range(3)]
  mx=np.maximum(np.maximum(r,g),b); mn=np.minimum(np.minimum(r,g),b); sat=(mx-mn)/np.maximum(mx,1)
  m=((r>150)&(b>120)&(g<120)&(sat>0.35))|((b>150)&(g>140)&(r<120)&(sat>0.35))|((b>150)&(r<110)&(sat>0.4))
  # marcação semitransparente por cima da pele/roupa escura: pele nunca tem azul > verde nem verde > vermelho
  m|=((b>g+10)&(b>60))|((g>r+10)&(g>60))
  if 'amarelo' in extra: m|=(r>200)&(g>170)&(b<90)&(sat>0.6)
  if 'verde' in extra: m|=(g>150)&(r<150)&(b<120)&(sat>0.45)
  if 'laranja' in extra: m|=(r>220)&(g>90)&(g<190)&(b<60)&(sat>0.8)
  if 'vermelho' in extra: m|=(r>200)&(g<70)&(b<80)&(sat>0.75)
  return m
def preencher(sub, m, corpo):
  sub=sub.astype(float); falta=m&corpo; H,W=falta.shape
  for _ in range(40):
    if not falta.any(): break
    ys,xs=np.nonzero(falta); novo=[]
    for y,x in zip(ys,xs):
      ac=[];
      for dy in (-1,0,1):
        for dx in (-1,0,1):
          u,v=y+dy,x+dx
          if 0<=u<H and 0<=v<W and not falta[u,v] and corpo[u,v]: ac.append(sub[u,v,:3])
      if len(ac)>=3: novo.append((y,x,np.median(ac,axis=0)))
    for y,x,c in novo: sub[y,x,:3]=c; falta[y,x]=False
  return sub.astype(np.uint8)
def maior(m):
  H,W=m.shape; lab=np.zeros((H,W),np.int32); n=0; best=(0,0)
  for y0,x0 in zip(*np.nonzero(m)):
    if lab[y0,x0]: continue
    n+=1; q=deque([(y0,x0)]); lab[y0,x0]=n; c=0
    while q:
      y,x=q.popleft(); c+=1
      for dy,dx in ((1,0),(-1,0),(0,1),(0,-1)):
        u,v=y+dy,x+dx
        if 0<=u<H and 0<=v<W and m[u,v] and not lab[u,v]: lab[u,v]=n; q.append((u,v))
    if c>best[0]: best=(c,n)
  return lab==best[1]
def tapar_buracos(m):
  H,W=m.shape; fora=np.zeros_like(m); q=deque()
  for y in range(H):
    for x in (0,W-1):
      if not m[y,x]: fora[y,x]=1; q.append((y,x))
  for x in range(W):
    for y in (0,H-1):
      if not m[y,x] and not fora[y,x]: fora[y,x]=1; q.append((y,x))
  while q:
    y,x=q.popleft()
    for dy,dx in ((1,0),(-1,0),(0,1),(0,-1)):
      u,v=y+dy,x+dx
      if 0<=u<H and 0<=v<W and not m[u,v] and not fora[u,v]: fora[u,v]=1; q.append((u,v))
  return ~fora
f,box,saida=sys.argv[1],[int(v) for v in sys.argv[2].split(',')],sys.argv[3]; extra=sys.argv[4] if len(sys.argv)>4 else ''
a=np.array(Image.open(f).convert('RGBA')); x1,y1,x2,y2=box; sub=a[y1:y2,x1:x2].copy()
m=marcas(sub,extra)
opaco=(sub[...,3]>200)
# abre a máscara (tira linhas finas que prendem as etiquetas ao corpo), pega o maior pedaço e volta
def erode(x,n):
  for _ in range(n): x=x&np.roll(x,1,0)&np.roll(x,-1,0)&np.roll(x,1,1)&np.roll(x,-1,1)
  return x
def dilate(x,n):
  for _ in range(n): x=x|np.roll(x,1,0)|np.roll(x,-1,0)|np.roll(x,1,1)|np.roll(x,-1,1)
  return x
nucleo=maior(erode(opaco,3))
corpo=tapar_buracos(dilate(nucleo,3)&opaco)
sub=preencher(sub,m,corpo)
out=np.zeros_like(sub); out[corpo]=sub[corpo]; out[...,3]=np.where(corpo,255,0)
ys,xs=np.nonzero(corpo); out=out[ys.min():ys.max()+1, xs.min():xs.max()+1]
Image.fromarray(out).save(saida); print(saida,out.shape)
