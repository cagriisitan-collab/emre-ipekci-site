import os,ctypes, numpy as np
_l=ctypes.CDLL(os.path.abspath('kullanim.so')); _i=ctypes.POINTER(ctypes.c_int32); _d=ctypes.POINTER(ctypes.c_double)
def csr(n,u,v,w):
    """yönsüz kenarlardan çift yönlü CSR"""
    m=len(u); a=np.r_[u,v]; b=np.r_[v,u]; k=np.r_[np.arange(m),np.arange(m)]; ww=np.r_[w,w]; o=np.argsort(a,kind='stable'); bas=np.zeros(n+1,np.int32); np.add.at(bas,a+1,1); return np.cumsum(bas).astype(np.int32),b[o].astype(np.int32),k[o].astype(np.int32),ww[o].astype(np.float64)
def kullanim(n,u,v,w,durak,agirlik=None,azami=1e17):
    bas,uc,kn,ww=csr(n,np.asarray(u),np.asarray(v),np.asarray(w,float)); durak=np.asarray(durak,np.int32); ag=np.ones(len(durak)) if agirlik is None else np.asarray(agirlik,float); say=np.zeros(len(u))
    p=lambda a,t:a.ctypes.data_as(t)
    _l.kullanim(ctypes.c_int32(n),ctypes.c_int32(len(uc)),p(bas,_i),p(uc,_i),p(kn,_i),p(ww,_d),ctypes.c_int32(len(durak)),p(durak,_i),p(ag,_d),ctypes.c_double(azami),p(say,_d)); return say
