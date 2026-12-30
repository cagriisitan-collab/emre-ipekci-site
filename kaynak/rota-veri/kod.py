"""Ağları kısa metne çevirir (kaynak/js/parca/rota-veri.js okur)."""
import numpy as np
A='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
def u(n):
    s=''
    while True:
        d=n&31; n>>=5
        if n: d|=32
        s+=A[d]
        if not n: return s
def i(n): return u(n*2 if n>=0 else -n*2-1)
def hilbert(x,y,n=1<<14):
    d=0;s=n>>1
    while s>0:
        rx=1 if x&s else 0; ry=1 if y&s else 0; d+=s*s*((3*rx)^ry)
        if ry==0:
            if rx==1: x=s-1-(x&(s-1)); y=s-1-(y&(s-1))
            x,y=y,x
        s>>=1
    return d
def q(p): return int(round(p[0]*100)),int(round(p[1]*100))
def ag(dugum,kenar,ulke=None,on=0):
    """dugum: [(anahtar,(lon,lat))]; ilk 'on' düğümün sırası değişmez. kenar: (a,b,noktalar,km,bayrak)
    → düğümler;ülkeler;kenarlar"""
    N=list(dugum[:on])+sorted(dugum[on:],key=lambda d:hilbert(int((d[1][0]+180)/360*16383),int((d[1][1]+90)/180*16383))); ix={d[0]:n for n,d in enumerate(N)}
    s=[];px=py=0
    for k,p in N: x,y=q(p); s.append(i(x-px)+i(y-py)); px,py=x,y
    ul=''
    if ulke:
        L=sorted({ulke[d[0]] for d in N}); say=[];on_=None
        for d in N:
            c=ulke[d[0]]
            if c==on_: say[-1][1]+=1
            else: say.append([c,1]); on_=c
        ul=','.join(x or '--' for x in L)+' '+''.join(u(L.index(c))+u(n) for c,n in say)
    B=[]
    for a,b,c,km,f in kenar:
        m,n=ix[a],ix[b]
        if m>n: m,n=n,m; c=c[::-1]
        B.append((m,n,c,km,f))
    B.sort(key=lambda e:(e[0],e[1])); e=[];pm=0
    for m,n,c,km,f in B:
        t=u(m-pm)+u(n-m)+u(max(1,int(round(km))))+u(f); pm=m; x,y=q(N[m][1]); t+=u(len(c)-2)
        for p in c[1:-1]: a,b=q(p); t+=i(a-x)+i(b-y); x,y=a,b
        e.append(t)
    return f"{len(N)} {len(B)}\n{''.join(s)}\n{ul}\n{''.join(e)}\n",ix
