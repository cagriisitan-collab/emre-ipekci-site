import numpy as np
from ortak import km,uz
from math import radians,degrees,sin,cos,atan2,sqrt,asin
def maske(res=5,pay=1): 
    """res: derece başına hücre. Hücrede ve çevresindeki pay kadar 0,05'lik hücrede kara yoksa açık deniz"""
    z=np.load('izgara.npz')['ok']; G=20; k=G//res
    from scipy import ndimage
    kara=~z; 
    if pay: kara=np.concatenate([kara[:,-8:],kara,kara[:,:8]],1); kara=ndimage.binary_dilation(kara,structure=np.ones((3,3)),iterations=pay); kara=kara[:,8:-8]
    h=kara.reshape(180*res,k,360*res,k).any(axis=(1,3)); acik=~h
    y=np.arange(180*res); en=90-(y+.5)/res; acik[(en<-57)|(en>70),:]=False; return acik
def ara(a,b,f):
    """büyük çember üzerinde f payı"""
    la1,lo1,la2,lo2=map(radians,(a[1],a[0],b[1],b[0])); d=2*asin(min(1,sqrt(sin((la2-la1)/2)**2+cos(la1)*cos(la2)*sin((lo2-lo1)/2)**2)))
    if d<1e-9: return a
    A=sin((1-f)*d)/sin(d); B=sin(f*d)/sin(d); x=A*cos(la1)*cos(lo1)+B*cos(la2)*cos(lo2); y=A*cos(la1)*sin(lo1)+B*cos(la2)*sin(lo2); z=A*sin(la1)+B*sin(la2); return (degrees(atan2(y,x)),degrees(atan2(z,sqrt(x*x+y*y))))
def acikmi(M,res,a,b,adim=12):
    n=int(km(a,b)/adim)+1
    for i in range(n+1):
        x,y=ara(a,b,i/n); 
        if not M[min(int((90-y)*res),M.shape[0]-1),int((x+180)*res)%M.shape[1]]: return False
    return True
def ger(M,res,c):
    """c: yolun noktaları. Açık denizde ardışık noktaları büyük çemberle kısaltır"""
    acik=[M[min(int((90-p[1])*res),M.shape[0]-1),int((p[0]+180)*res)%M.shape[1]] for p in c]; out=[c[0]]; i=0
    while i<len(c)-1:
        best=i+1
        if acik[i]:
            for j in range(len(c)-1,i+1,-1):
                if acik[j] and acikmi(M,res,c[i],c[j]): best=j; break
        out.append(c[best]); i=best
    return out
