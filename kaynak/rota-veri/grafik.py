import numpy as np, scipy.sparse as sp, collections
from scipy.sparse.csgraph import dijkstra,connected_components
from scipy.spatial import cKDTree
from ortak import km,uz
class Ag:
    """E: (u,v,koordinat,özellik) listesi; w(E)->ağırlık"""
    def __init__(s,E,w=lambda e,k:k):
        s.ix={}; s.E=E; s.K=np.array([uz(e[2]) for e in E]); d={}; s.en={}
        for n,e in enumerate(E):
            a=s.ix.setdefault(e[0],len(s.ix)); b=s.ix.setdefault(e[1],len(s.ix))
            if a==b: continue
            v=max(w(e,s.K[n]),1e-3)
            if v<d.get((a,b),1e18): d[a,b]=v; d[b,a]=v; s.en[a,b]=n; s.en[b,a]=n
        s.N=len(s.ix); s.A=np.array(list(s.ix)); r=np.array(list(d.keys())); s.M=sp.csr_matrix((np.array(list(d.values())),(r[:,0],r[:,1])),shape=(s.N,s.N))
        s.k,s.lab=connected_components(s.M,directed=False); s.boy=np.bincount(s.lab)
    def yakin(s,p,enaz=50):
        ok=s.boy[s.lab]>=enaz; X=np.c_[s.A[:,0]*np.cos(np.radians(p[1])),s.A[:,1]]; d=np.hypot(X[:,0]-p[0]*np.cos(np.radians(p[1])),X[:,1]-p[1]); d[~ok]=1e9; i=int(d.argmin()); return i,km(p,s.A[i])
    def yol(s,a,b):
        D,pr=dijkstra(s.M,indices=a,return_predecessors=True); 
        if not np.isfinite(D[b]): return None,[]
        L=[]; x=b
        while x!=a: L.append(s.en[pr[x],x]); x=pr[x]
        return sum(s.K[i] for i in L),L[::-1]
