"""Ağı küçültür: durakların arasındaki en kısa yollarda geçmeyen kenarlar atılır, ara düğümler birleştirilir, çizgiler sadeleşir."""
import json,numpy as np,collections
from scipy.spatial import cKDTree
from say import kullanim
from ortak import km,uz
def dizin(E):
    ix={}
    for e in E: ix.setdefault(e[0],len(ix)); ix.setdefault(e[1],len(ix))
    return ix
def buda(E,w,P,uzak=.25,enaz=0,azami=1e17,carpan=None):
    """P: durak noktaları (lon,lat). Kullanılmayan kenarları atar."""
    ix=dizin(E); A=np.array(list(ix)); T=cKDTree(A*[.75,1]); d,i=T.query(np.array(P)*[.75,1],distance_upper_bound=uzak); du=np.unique(i[np.isfinite(d)])
    u=np.array([ix[e[0]] for e in E]); v=np.array([ix[e[1]] for e in E]); say=kullanim(len(ix),u,v,w,du,None,azami); return [e for e,s in zip(E,say) if s>enaz],say
def sade(c,tol):
    if len(c)<3: return c
    a,b=c[0],c[-1]; k=np.cos(np.radians((a[1]+b[1])/2)); dx=(b[0]-a[0])*k; dy=b[1]-a[1]; L=(dx*dx+dy*dy)**.5 or 1e-9; m=0;i=0
    for j in range(1,len(c)-1):
        px=(c[j][0]-a[0])*k; py=c[j][1]-a[1]; d=abs(dy*px-dx*py)/L if L>1e-6 else (px*px+py*py)**.5
        if d>m: m=d;i=j
    return sade(c[:i+1],tol)[:-1]+sade(c[i:],tol) if m>tol else [a,b]
def daralt(E,U=None,ayni=lambda p:None):
    """2 kenarlı düğümleri birleştirir. ayni(özellik): farklı değerler birleşmez. Dönen: (u,v,koordinat,özellik,km)"""
    N=collections.defaultdict(set); K={}
    for n,e in enumerate(E): K[n]=[e[0],e[1],list(e[2]),e[3],e[4] if len(e)>4 else uz(e[2])]; N[e[0]].add(n); N[e[1]].add(n)
    s=len(E)
    for p in list(N):
        while True:
            L=N[p]
            if len(L)!=2: break
            a,b=L; ea,eb=K[a],K[b]
            if ea[0]==ea[1] or eb[0]==eb[1] or ayni(ea[3])!=ayni(eb[3]): break
            qa=ea[1] if ea[0]==p else ea[0]; qb=eb[1] if eb[0]==p else eb[0]
            if qa==qb: break
            if U and not(U.get(p)==U.get(qa)==U.get(qb)): break
            ca=ea[2] if ea[1]==p else ea[2][::-1]; cb=eb[2] if eb[0]==p else eb[2][::-1]
            K[s]=[qa,qb,ca+cb[1:],ea[3],ea[4]+eb[4]]
            for q,x in ((qa,a),(qb,b)): N[q].discard(x); N[q].add(s)
            del K[a],K[b]; N[p]=set(); s+=1; break
    # aynı iki düğüm arasında birden çok kenar: en kısası
    en={}
    for e in K.values():
        if e[0]==e[1]: continue
        k=(frozenset((e[0],e[1])),ayni(e[3]))
        if k not in en or e[4]<en[k][4]: en[k]=e
    return list(en.values())
