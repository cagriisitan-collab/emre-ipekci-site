"""Ağ temizliği: çok yakın düğümleri birleştirir, aynı karadaki parçaları kısa bağlantıyla birbirine ekler."""
import numpy as np, collections, json, shapely
from scipy.spatial import cKDTree
from shapely.geometry import shape, LineString, Point
from shapely.strtree import STRtree
from grafik import Ag
from ortak import km

def kume(E,tol=.008):
    ad={}; 
    for e in E: ad.setdefault(e[0],len(ad)); ad.setdefault(e[1],len(ad))
    X=np.array(list(ad)); par=list(range(len(X)))
    def bul(x):
        while par[x]!=x: par[x]=par[par[x]]; x=par[x]
        return x
    for i,j in cKDTree(X).query_pairs(tol):
        a,b=bul(i),bul(j)
        if a!=b: par[max(a,b)]=min(a,b)
    P=[tuple(p) for p in X.tolist()]; yeni={p:P[bul(i)] for p,i in ad.items()}
    out=[]
    for u,v,c,p in E:
        a,b=yeni[u],yeni[v]
        if a==b and len(c)<4: continue
        out.append((a,b,[a]+list(c[1:-1])+[b],p))
    return out

class Kara:
    def __init__(s,f='ne/ne_10m_admin_0_countries.geojson'):
        s.g=[];s.k=[]
        for x in json.load(open(f))['features']:
            p=x['properties']; k=p['ISO_A2_EH'] if p['ISO_A2_EH']!='-99' else {'Northern Cyprus':'XN','Kosovo':'XK','Somaliland':'SO','Norway':'NO','France':'FR'}.get(p['ADMIN'],p['ADMIN'])
            g=shape(x['geometry'])
            for h in (g.geoms if g.geom_type=='MultiPolygon' else [g]): s.g.append(h); s.k.append(k)
        s.t=STRtree(s.g); s.a=np.array(s.g,dtype=object)
    def ulke(s,X,uzak=.35):
        P=shapely.points(np.asarray(X)); r=np.array(['']*len(P),dtype=object)
        i,j=s.t.query(P,predicate='within')
        for a,b in zip(i,j): r[a]=s.k[b]
        bos=np.nonzero(r=='')[0]
        if len(bos):
            i,j=s.t.query_nearest(P[bos],max_distance=uzak); 
            for a,b in zip(i,j):
                if not r[bos[a]]: r[bos[a]]=s.k[b]
        return r
    def karada(s,p,q,n=12):
        """p-q doğrusunun denizde kalan payı"""
        L=[(p[0]+(q[0]-p[0])*i/n,p[1]+(q[1]-p[1])*i/n) for i in range(1,n)]; P=shapely.points(np.array(L)); i,_=s.t.query(P,predicate='within'); return len(set(i.tolist()))/len(L)

def ekle(E,K,uzak=.07,enaz=4,log=print):
    """Her küçük bileşeni uzak derece içindeki en yakın başka bileşene bağlar (aradaki doğru karadaysa)."""
    for tur in range(8):
        G=Ag(E); T=cKDTree(G.A*[1,1]); yeni=[]; gor=set()
        for b in np.argsort(-G.boy)[1:]:
            if G.boy[b]<enaz: break
            m=np.nonzero(G.lab==b)[0]; best=None
            d,j=T.query(G.A[m],k=min(40,G.N),distance_upper_bound=uzak)
            for a,dd,jj in zip(m,np.atleast_2d(d),np.atleast_2d(j)):
                for x,y in zip(dd,jj):
                    if not np.isfinite(x): break
                    if G.lab[y]!=b and G.boy[G.lab[y]]>=enaz:
                        if best is None or x<best[0]: best=(x,a,y)
                        break
            if best and frozenset((b,G.lab[best[2]])) not in gor:
                p,q=tuple(G.A[best[1]]),tuple(G.A[best[2]])
                if K.karada(p,q)>.6: yeni.append((p,q,[p,q],{'bag':2})); gor.add(frozenset((b,G.lab[best[2]])))
        log('tur',tur,'bileşen',G.k,'eklenen',len(yeni))
        if not yeni: break
        E=E+yeni
    return E
