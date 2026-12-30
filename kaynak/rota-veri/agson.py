"""Kara ve demir yolu ağının son hâli: sınıf ve çatışma bölgesi ağırlığı kenarda taşınır, düğümlerin ülkesi yazılır."""
import pickle,json,numpy as np,collections,time
from buda import buda,sade,dizin; from ortak import km,uz; from yolhazir import SINIF,KAPALI,EK_YOL,Kara
from yolkur import hazirla
import raykur
RISK={'UA':2.6,'AF':2.6,'YE':2.6,'SD':2.6,'SS':2.6,'SO':2.2,'LY':2,'MM':2,'ML':2,'CF':2.4,'KP':3,'HT':2,'NE':1.5,'BF':1.8,'TD':1.4,'PS':3,'XN':1.2}
FER=lambda p:(p.get('type') or '').startswith('Ferry')
def daralt(E,U,koru=()):
    """E: (u,v,c,ferry,km,w)"""
    N=collections.defaultdict(set); K={}
    for n,e in enumerate(E): K[n]=e; N[e[0]].add(n); N[e[1]].add(n)
    s=len(E)
    for p in list(N):
        L=N[p]
        if len(L)!=2 or p in koru: continue
        a,b=L; ea,eb=K[a],K[b]
        if ea[0]==ea[1] or eb[0]==eb[1] or ea[3]!=eb[3]: continue
        qa=ea[1] if ea[0]==p else ea[0]; qb=eb[1] if eb[0]==p else eb[0]
        if qa==qb or not(U.get(p)==U.get(qa)==U.get(qb)): continue
        ca=ea[2] if ea[1]==p else ea[2][::-1]; cb=eb[2] if eb[0]==p else eb[2][::-1]
        K[s]=(qa,qb,list(ca)+list(cb[1:]),ea[3],ea[4]+eb[4],ea[5]+eb[5])
        for q,x in ((qa,a),(qb,b)): N[q].discard(x); N[q].add(s)
        del K[a],K[b]; N[p]=set(); s+=1
    en={}
    for e in K.values():
        if e[0]==e[1]: continue
        k=(frozenset((e[0],e[1])),e[3])
        if k not in en or e[5]<en[k][5]: en[k]=e
    return list(en.values())
def isle(E,U,P,carp,tol,uzak,sinif):
    X=[]
    for e in E:
        k=uz(e[2])*carp; f=FER(e[3]); r=max(RISK.get(U.get(e[0]),1),RISK.get(U.get(e[1]),1)); X.append((e[0],e[1],e[2],f,k,k*(sinif(e[3]))*r))
    F,say=buda(X,[max(x[5],.01) for x in X],P,uzak)
    for _ in range(4): F=daralt(F,U)
    return [(e[0],e[1],sade(e[2],tol),e[3],e[4],e[5]) for e in F]
