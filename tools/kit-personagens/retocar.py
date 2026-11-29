# Retoque: troca pixels finos bem mais saturados (ou de outro matiz) que a vizinhança pela mediana local.
import sys
from PIL import Image, ImageFilter
import numpy as np, colorsys
f,saida=sys.argv[1],sys.argv[2]; rosto=[int(v) for v in sys.argv[3].split(',')]  # x1,y1,x2,y2 a proteger (olhos/boca)
im=Image.open(f); a=np.array(im).astype(float)
for passo in range(2):
  M=np.array(Image.fromarray(a.astype(np.uint8)).convert('RGB').filter(ImageFilter.MedianFilter(7))).astype(float)
  def hsv(x):
    r,g,b=x[...,0]/255,x[...,1]/255,x[...,2]/255; mx=np.maximum(np.maximum(r,g),b); mn=np.minimum(np.minimum(r,g),b)
    s=np.where(mx>0,(mx-mn)/np.maximum(mx,1e-6),0); return s,mx
  sp,vp=hsv(a); sm,vm=hsv(M)
  dif=np.abs(a[...,:3]-M).sum(-1)
  m=(dif>45)&(((sp>sm+0.14)&(vp>0.35))|((a[...,2]>a[...,1]+6)&(M[...,2]<M[...,1]))|((a[...,1]>a[...,0]+6)&(M[...,1]<M[...,0])))&(a[...,3]>0)
  x1,y1,x2,y2=rosto; prot=np.zeros_like(m); prot[y1:y2,x1:x2]=True
  m&=~prot
  a[m,:3]=M[m]
  print('passo',passo,'trocados',int(m.sum()))
Image.fromarray(a.astype(np.uint8)).save(saida)
