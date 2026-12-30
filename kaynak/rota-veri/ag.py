"""Çizgi katmanından yol ağı kurar: kesişen çizgileri düğümler, küçük boşlukları kapatır."""
import json, numpy as np, collections, time
from shapely.geometry import LineString, Point, MultiPoint
from shapely.strtree import STRtree
from shapely import prepare
import shapely
from ortak import km,uz

def yukle(f):
    d=json.load(open(f)); L=[];P=[]
    for x in d['features']:
        g=x['geometry']
        if not g: continue
        for c in ([g['coordinates']] if g['type']=='LineString' else g['coordinates']):
            c=[(round(p[0],5),round(p[1],5)) for p in c]
            c=[p for i,p in enumerate(c) if i==0 or p!=c[i-1]]
            if len(c)>1: L.append(c); P.append(x['properties'])
    return L,P

def dugumle(L,P,tol=.03,tol2=.06,log=print):
    """Her çizgiyi öteki çizgilerle kesiştiği yerlerden böler. Boşta kalan uçları tol içinde en yakın çizgiye bağlar."""
    t=time.time(); G=[LineString(c) for c in L]; T=STRtree(G); N=len(G)
    a,b=T.query(G,predicate='intersects'); m=a<b; a,b=a[m],b[m]
    I=shapely.intersection(np.array(G,dtype=object)[a],np.array(G,dtype=object)[b])
    kes=collections.defaultdict(list)
    for i,j,g in zip(a,b,I):
        ps=[]
        if g.geom_type=='Point': ps=[(g.x,g.y)]
        elif g.geom_type=='MultiPoint': ps=[(p.x,p.y) for p in g.geoms]
        else:
            for h in getattr(g,'geoms',[g]):
                if h.geom_type=='Point': ps.append((h.x,h.y))
                elif h.geom_type=='LineString' and len(h.coords): ps+= [h.coords[0],h.coords[-1]]
        for p in ps: kes[i].append(p); kes[j].append(p)
    log('kesişme',len(a),round(time.time()-t,1))
    # uçlar
    ucs=collections.Counter()
    for c in L: ucs[c[0]]+=1; ucs[c[-1]]+=1
    bag=[] # (p, q) eklenen kısa parçalar
    bos=[]
    for i,c in enumerate(L):
        for p in (c[0],c[-1]):
            if ucs[p]>1: continue
            if any(abs(q[0]-p[0])<1e-6 and abs(q[1]-p[1])<1e-6 for q in kes[i]): continue
            bos.append((i,p))
    log('boş uç',len(bos))
    pts=[Point(p) for i,p in bos]; nb=0
    q=T.query(pts,predicate='dwithin',distance=tol)
    ad=collections.defaultdict(list)
    for x,y in zip(*q): ad[x].append(y)
    for k,(i,p) in enumerate(bos):
        en=None
        for j in ad.get(k,[]):
            if j==i: continue
            d=G[j].distance(pts[k])
            if en is None or d<en[0]: en=(d,j)
        if en:
            j=en[1]; u=G[j].project(pts[k]); r=G[j].interpolate(u); r=(r.x,r.y); kes[j].append(r); bag.append((p,r)); nb+=1
    log('kapatılan boşluk',nb,round(time.time()-t,1))
    # böl
    E=[] # (u,v,koordinatlar,özellik)
    def an(p): return (round(p[0],4),round(p[1],4))
    for i,c in enumerate(L):
        if not kes.get(i): E.append((an(c[0]),an(c[-1]),c,P[i])); continue
        g=G[i]; ds=sorted({round(g.project(Point(p)),6) for p in kes[i]}|{0.0,round(g.length,6)})
        # köşe uzaklıkları
        cum=[0.0]
        for p,q in zip(c,c[1:]): cum.append(cum[-1]+((q[0]-p[0])**2+(q[1]-p[1])**2)**.5)
        for d0,d1 in zip(ds,ds[1:]):
            if d1-d0<1e-6: continue
            s=g.interpolate(d0); e=g.interpolate(d1)
            mid=[p for p,u in zip(c,cum) if d0+1e-7<u<d1-1e-7]
            k=[(s.x,s.y)]+mid+[(e.x,e.y)]
            E.append((an(k[0]),an(k[-1]),k,P[i]))
    for p,r in bag:
        if an(p)!=an(r): E.append((an(p),an(r),[p,r],{'bag':1}))
    log('kenar',len(E),round(time.time()-t,1)); return E
