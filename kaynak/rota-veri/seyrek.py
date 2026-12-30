"""Açgözlü seyreltme: bir kenar, yerine geçen yol en çok t kat uzunsa atılır. Geçit kenarları hep kalır."""
import heapq
def seyrelt(E,t=1.02,pay=2.0,koru=lambda e:False):
    N={}; tut=[]
    def uzaklik(a,b,sinir):
        d={a:0.0}; h=[(0.0,a)]; bit=set()
        while h:
            x,u=heapq.heappop(h)
            if u==b: return x
            if u in bit: continue
            bit.add(u)
            for v,w in N.get(u,{}).items():
                y=x+w
                if y<=sinir and y<d.get(v,1e18): d[v]=y; heapq.heappush(h,(y,v))
        return 1e18
    say={}
    def ad(x):
        return say.setdefault(x,len(say))
    for e in sorted(E,key=lambda e:(not koru(e),e[4])):
        a,b,w=ad(e[0]),ad(e[1]),e[4]
        if a==b: continue
        if not koru(e) and uzaklik(a,b,t*w+pay)<=t*w+pay: continue
        N.setdefault(a,{}); N.setdefault(b,{})
        if w<N[a].get(b,1e18): N[a][b]=w; N[b][a]=w; tut.append(e)
    return tut
