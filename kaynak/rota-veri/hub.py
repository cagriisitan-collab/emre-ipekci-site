"""Limanlar ve aktarma noktaları yol ağlarının düğümü olur; ağlar son kez küçültülüp yazılır."""
import sys,pickle,json,collections,time,gzip
import numpy as np, shapely
from shapely.geometry import LineString
from shapely.strtree import STRtree
from ortak import km,uz
from agson import daralt,RISK,FER,buda,sade,Kara
from yolhazir import SINIF
import kod
CIKTI=sys.argv[1]
def yaz(ad,s): open(f'{CIKTI}/{ad}','w',encoding='utf-8').write(s); print(ad,len(s.encode())//1024,'KB, sıkışık',len(gzip.compress(s.encode(),9))//1024)
def bagla(E,U,P,uzak):
    """P: [(ad,(lon,lat),azami km)] → yeni E, ad→(düğüm,km)"""
    ok=[n for n,e in enumerate(E) if not FER(e[3])]; G=[LineString(E[n][2]) for n in ok]; T=STRtree(G); pts=shapely.points(np.array([p[1] for p in P])); i,j=T.query_nearest(pts,max_distance=uzak,all_matches=False); bol=collections.defaultdict(list); H={}
    for a,b in zip(i,j):
        g=G[b]; u=g.project(pts[a]); q=g.interpolate(u); d=km(P[a][1],(q.x,q.y))
        if d>P[a][2]: continue
        e=E[ok[b]]; uc=next((x for x in (e[0],e[1]) if km(x,(q.x,q.y))<.6),None)
        if uc is not None: H[P[a][0]]=(uc,d); continue
        k=(round(q.x,4),round(q.y,4)); bol[ok[b]].append((u,k)); H[P[a][0]]=(k,d)
    out=[]; U=dict(U)
    for n,e in enumerate(E):
        if n not in bol: out.append(e); continue
        c=e[2]; cum=[0.0]
        for a,b in zip(c,c[1:]): cum.append(cum[-1]+((b[0]-a[0])**2+(b[1]-a[1])**2)**.5)
        son=e[0]; s0=0; K=[]
        for u,k in sorted(bol[n]):
            if k==son: continue
            mid=[p for p,x in zip(c,cum) if s0+1e-7<x<u-1e-7]; K.append((son,k,[son]+mid+[k],e[3])); U.setdefault(k,U.get(e[0]) if u<cum[-1]/2 else U.get(e[1])); son=k; s0=u
        mid=[p for p,x in zip(c,cum) if s0+1e-7<x<cum[-1]-1e-7]; K.append((son,e[1],[son]+mid+[e[1]],e[3])); out+=K
    return out,U,H
def isle(E,U,P,koru,carp,tol,uzak,sinif):
    X=[]
    for e in E:
        k=uz(e[2])*carp; r=max(RISK.get(U.get(e[0]),1),RISK.get(U.get(e[1]),1)); X.append((e[0],e[1],e[2],FER(e[3]),k,k*sinif(e[3])*r))
    F,say=buda(X,[max(x[5],.01) for x in X],P+list(koru),uzak)
    for _ in range(4): F=daralt(F,U,koru)
    return [(e[0],e[1],sade(e[2],tol),e[3],e[4],e[5]) for e in F]
def ag_yaz(ad,E,U):
    dg=sorted({e[0] for e in E}|{e[1] for e in E}); eks=[d for d in dg if not U.get(d)]
    if eks: U.update(dict(zip(eks,Kara().ulke(np.array(eks),1.0))))
    UU={d:(U.get(d) if len(U.get(d) or '')==2 else '') for d in dg}
    KN=[(e[0],e[1],e[2],e[4],(1 if e[3] else 0)+2*min(24,int(round((e[5]/max(e[4],1e-6)-1)*10)))) for e in E]
    s,ix=kod.ag([(d,d) for d in dg],KN,UU); yaz(ad+'.txt',s); return ix
if __name__=='__main__':
    t=time.time(); P=pickle.load(open('liman_son.pkl','rb')); C=[]
    for s in open('cikti/gar.txt',encoding='utf-8'):
        a,c,y,x=s.rstrip('\n').split('|'); C.append((a,c,int(y)/100,int(x)/100))
    S,ulke=pickle.load(open('yer1.pkl','rb')); kent=[(l['x'],l['y'],l['w'],l['cc']) for l in S]
    # ---- kara
    E,U=pickle.load(open('yol3.pkl','rb')); H0=[(('l',n),(p['x'],p['y']),60 if p['k'] else 25) for n,p in enumerate(P)]+[(('g',n),(c[3],c[2]),12) for n,c in enumerate(C)]
    E,U,HK=bagla(E,U,H0,.7); A=[(x,y) for x,y,w,c in kent if w>=(15000 if c=='TR' else 80000)]; R=isle(E,U,A,{h[0] for h in HK.values()},1.02,.018,.25,lambda p:SINIF.get(p.get('type'),1.3)); print('kara',len(R),round(time.time()-t)); ik=ag_yaz('kara',R,U)
    # ---- demir
    E,U=pickle.load(open('ray3.pkl','rb')); H0=[(('l',n),(p['x'],p['y']),{'Large':9,'Medium':9,'Small':8,'Unknown':5,'None':0}[p['ray']]) for n,p in enumerate(P) if p['ray']!='None']+[(('g',n),(c[3],c[2]),9) for n,c in enumerate(C)]
    E,U,HR=bagla(E,U,H0,.12); R=isle(E,U,[],{h[0] for h in HR.values()},1.05,.018,.15,lambda p:3 if FER(p) else 1); print('ray',len(R),round(time.time()-t)); ir=ag_yaz('ray',R,U)
    def b(H,ix,k):
        h=H.get(k); return f"{ix[h[0]]}|{max(0,round(h[1]*1.2))}" if h and h[0] in ix else '|'
    RAY={'Large':2,'Medium':2,'Small':1,'Unknown':1,'None':0}
    yaz('liman.txt','\n'.join(f"{p['ad'].replace('|',' ')}|{p['kod']}|{p['ulke'] or ''}|{p['k']}{p['boy']}|{b(HK,ik,('l',n))}|{b(HR,ir,('l',n))}" for n,p in enumerate(P))+'\n')
    G=[(c,b(HK,ik,('g',n)),b(HR,ir,('g',n))) for n,c in enumerate(C)]; G=[g for g in G if g[1]!='|' and g[2]!='|']; print('gar',len(C),'→',len(G)); yaz('gar.txt','\n'.join(f"{c[0]}|{c[1]}|{k}|{r}" for c,k,r in G)+'\n')
    print('limanlardan yola bağlı',sum(1 for n in range(len(P)) if ('l',n) in HK),'raya bağlı',sum(1 for n in range(len(P)) if ('l',n) in HR),[ (P[n]['ad']) for n in range(len(P)) if ('l',n) in HR and P[n]['ulke']=='TR'],[P[n]['ad'] for n in range(len(P)) if ('l',n) not in HK and P[n]['k']])
