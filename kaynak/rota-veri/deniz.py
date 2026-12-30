"""Deniz ağı: Eurostat SeaRoute 10 km ağı, 180. boylamda birleştirilmiş, geçitler adlandırılmış."""
import numpy as np
from deniz_oku import oku
from ortak import km,uz
GECIT={ # ad: kesit doğruları (lon,lat)-(lon,lat)
 'bogazlar':[((28.6,41.08),(29.5,41.08)),((26.0,40.12),(26.75,40.12))],
 'suveys':[((32.0,30.6),(33.0,30.6))],
 'babulmendep':[((42.8,12.75),(44.0,12.55))],
 'hurmuz':[((56.4,25.6),(56.4,27.3))],
 'malakka':[((101.1,1.9),(101.9,3.0))],
 'cebelitarik':[((-5.6,35.6),(-5.6,36.3))],
 'panama':[((-80.2,9.15),(-79.3,9.15))],
 'manş':[((1.25,51.2),(1.95,50.75))],
 'umit':[((20.0,-34.7),(20.0,-60.0))],
 'horn':[((-68.5,-52.4),(-68.5,-66.0))],
 'kiel':[((9.4,54.1),(9.9,54.5))],
 'sunda':[((105.0,-6.6),(106.0,-5.7))],
}
def kes(a,b,c,d):
    def y(p,q,r): return (q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0])
    return y(a,b,c)*y(a,b,d)<0 and y(c,d,a)*y(c,d,b)<0
def ad(p): 
    x,y=round(p[0],4),round(p[1],4)
    if x>=179.999: x=-180.0
    return (x,y)
def kur(r=10,cikar=('corinth',)):
    E=[]
    for l,p in oku(f'marnet/{r}.gpkg'):
        if p in cikar: continue
        g=set()
        if p in('northeast','northwest'): g.add('kuzey')
        if p=='kiel': g.add('kiel')
        for a,b in zip(l,l[1:]):
            for k,S in GECIT.items():
                for c,d in S:
                    if kes(a,b,c,d): g.add(k)
        if any(38.4<q[0]<48 and 47.3<q[1]<60 for q in l): continue # Don-Volga
        E.append((ad(l[0]),ad(l[-1]),l,g))
    return E
