"""Deniz ağının son hâli: limanlar bağlanır, limanlar arasındaki en kısa yollarda geçmeyen kenarlar atılır, benzer kenarlar seyreltilir.
Süveyş, Panama gibi geçitler kapandığında gereken yollar da kalsın diye aynı iş her senaryo için yapılır."""
import time, numpy as np
import buda as kucult
from buda import dizin,sade
from deniz import kur,GECIT,kes
from liman_bagla import bagla
from limanlar import liste
from ortak import uz
from say import kullanim
from seyrek import seyrelt
SENARYO=[(),('suveys',),('panama',),('suveys','panama'),('babulmendep',),('malakka',),('malakka','sunda'),('hurmuz',),('cebelitarik',),('bogazlar',),('kiel',),('+kuzey',),('+kuzey','suveys')]
def daralt2(E):
    X=[(e[0],e[1],e[2],e[3],e[4] if len(e)>4 else uz(e[2])) for e in E]; prot={e[k] for e in X for k in(0,1) if e[k][0]=='L'}
    H=X+[(p,('Z',p),[(0,0),(0,0)],frozenset(('Z',)),1) for p in prot]; R=kucult.daralt(H,None,lambda p:p); return [e for e in R if 'Z' not in e[3]]
def tum(r,tt=1.015,pay=3,log=print):
    t=time.time(); z=np.load('izgara.npz'); ok,bedel,ix=z['ok'],z['bedel'],(z['iy'],z['ix'])
    E=kur(r); L=liste(); y,atla=bagla(L,E,ok,bedel,ix,log=lambda *a:None); at={a if isinstance(a,str) else a[0] for a in atla}
    B=[]
    for u,v,c,g in y:
        for a,b in zip(c,c[1:]):
            for k,S in GECIT.items():
                for p,q in S:
                    if kes(a,b,p,q): g=g|{k}
        B.append((u,v,c,g))
    E=[(e[0],e[1],e[2],frozenset(e[3])) for e in E+B]; log('kenar',len(E),round(time.time()-t))
    ixd=dizin(E); u=np.array([ixd[e[0]] for e in E]); v=np.array([ixd[e[1]] for e in E]); w=np.array([uz(e[2]) for e in E]); du=[ixd[('L',n)] for n in range(len(L)) if ('L',n) in ixd]; top=np.zeros(len(E))
    for s in SENARYO:
        kapa={x for x in s if x[0]!='+'}|(set() if '+kuzey' in s else {'kuzey'}); ww=np.where([bool(e[3]&kapa) for e in E],1e7,w); say=kullanim(len(ixd),u,v,ww,du,None,9e6); say[ww>1e6]=0; top+=say
    F=[e for e,x in zip(E,top) if x>0]
    for _ in range(3): F=daralt2(F)
    F=seyrelt(F,tt,pay,lambda e:bool(e[3]))
    for _ in range(3): F=daralt2(F)
    R=[(e[0],e[1],sade(e[2],.03),e[3],e[4]) for e in F]; log(r,'kenar',len(R),'düğüm',len({e[0] for e in R}|{e[1] for e in R}),'nokta',sum(len(e[2])-2 for e in R),round(time.time()-t)); return L,R
