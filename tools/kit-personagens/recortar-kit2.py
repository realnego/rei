# Recorte v2: linhas por faixas (com divisões manuais quando duas linhas se encostam), colunas por
# vãos; trechos largos demais são divididos no ponto mais fino. Alpha limpo: opaco por dentro.
import sys, json
from PIL import Image
import numpy as np
def faixas(p, lim, minlen):
  out=[];on=False
  for i,v in enumerate(p):
    if v>lim and not on: on=True;s=i
    if v<=lim and on:
      on=False
      if i-s>=minlen: out.append([s,i])
  if on: out.append([s,len(p)])
  return out
def dividir(prof, s, e, n):
  if n<=1: return [[s,e]]
  cortes=[s]; w=(e-s)/n
  for k in range(1,n):
    alvo=int(s+w*k); j=int(w*0.25)
    seg=prof[alvo-j:alvo+j]; cortes.append(alvo-j+int(np.argmin(seg)))
  cortes.append(e); return [[cortes[i],cortes[i+1]] for i in range(n)]
f,pref,saida,cfg=sys.argv[1],sys.argv[2],sys.argv[3],json.loads(sys.argv[4])
a=np.array(Image.open(f).convert('RGBA')); A=a[...,3]
linhas=faixas((A>60).sum(1),3,20)
for y in sorted(cfg.get('cortes_y',[]),reverse=True):  # divide faixas que se encostam
  for i,(s,e) in enumerate(linhas):
    if s<y<e: linhas[i:i+1]=[[s,y],[y,e]]; break
esperado=cfg.get('n',{}); res=[]
for li,(s,e) in enumerate(linhas):
  pc=(A[s:e]>60).sum(0); segs=faixas(pc,0,8)
  forte=(A[s:e]>200).sum(0).astype(float); forte=np.convolve(forte,np.ones(5)/5,'same')
  larg=np.median([b-a_ for a_,b in segs]) if segs else 1
  alvo=esperado.get(str(li+1))
  partes=[]; porseg=cfg.get('seg',{}).get(str(li+1))
  for si,(a_,b) in enumerate(segs):
    if porseg: k=porseg[si] if si<len(porseg) else 1
    else: k=max(1,round((b-a_)/larg)) if (b-a_)>1.6*larg else 1
    partes+=dividir(forte,a_,b,k)
  if alvo and len(partes)<alvo:   # ainda faltando: o trecho mais largo vira mais peças
    while len(partes)<alvo:
      i=max(range(len(partes)),key=lambda i:partes[i][1]-partes[i][0]); a_,b=partes[i]
      partes[i:i+1]=dividir(forte,a_,b,2)
  for ci,(x1,x2) in enumerate(sorted(partes)):
    sub=a[s:e,x1:x2].copy(); al=sub[...,3]
    ys=np.where((al>60).any(1))[0]; xs=np.where((al>60).any(0))[0]
    if not len(ys) or not len(xs): continue
    sub=sub[max(0,ys[0]-1):ys[-1]+2, max(0,xs[0]-1):xs[-1]+2]
    al=sub[...,3].astype(int); sub[...,3]=np.where(al>=230,255,np.where(al<40,0,al))
    nome=f'{pref}_l{li+1:02d}_{ci+1:02d}'
    Image.fromarray(sub).save(f'{saida}/{nome}.png')
    res.append({'id':nome,'linha':li+1,'col':ci+1,'box':[int(x1+xs[0]),int(s+ys[0]),int(x1+xs[-1]+1),int(s+ys[-1]+1)]})
print(pref,[len([r for r in res if r['linha']==l]) for l in range(1,len(linhas)+1)],len(res))
json.dump(res,open(f'{saida}/{pref}.json','w'))
