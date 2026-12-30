"""Demir yolu yük aktarma noktaları: rayın yakınındaki kentler"""
import sys,pickle
import numpy as np, shapely
from shapely.geometry import LineString
from shapely.strtree import STRtree
from ortak import km
S,ulke=pickle.load(open('yer1.pkl','rb')); E,U=pickle.load(open('ray5.pkl','rb'))
C=[l for l in S if l['w']>=(30000 if l['cc']=='TR' else 200000 if l['cc'] in('CN','IN') else 100000)]
G=[LineString(e[2]) for e in E]; T=STRtree(G); P=shapely.points(np.array([(l['x'],l['y']) for l in C])); i,j=T.query_nearest(P,max_distance=.09,all_matches=False)
R=[]
for a,b in zip(i,j):
    g=G[b]; q=g.interpolate(g.project(P[a])); d=km((C[a]['x'],C[a]['y']),(q.x,q.y))
    if d<=7: R.append(C[a])
R.sort(key=lambda l:-l['w']); tut=[]
for l in R: # birbirine çok yakın olanlardan büyüğü kalır
    if all(abs(l['y']-t['y'])>.13 or abs(l['x']-t['x'])*np.cos(np.radians(l['y']))>.13 for t in tut): tut.append(l)
s='\n'.join(f"{l['ad']}|{l['cc']}|{round(l['y']*100)}|{round(l['x']*100)}" for l in tut)+'\n'; open('cikti/gar.txt','w',encoding='utf-8').write(s)
import gzip; print(len(C),len(R),len(tut),len(s.encode())//1024,len(gzip.compress(s.encode(),9))//1024,[l['ad'] for l in tut if l['cc']=='TR'])
