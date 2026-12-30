"""Limanları deniz ağına su üstünden bağlar."""
import os,su,numpy as np,ctypes,pickle,time,collections
from scipy import ndimage
from scipy.spatial import cKDTree
from deniz import kur
from limanlar import liste
from ortak import km,uz
G,W,H=su.G,su.W,su.H
NEHIR=[ # ızgarada kapanan boğaz, kanal ve gemi işleyen nehirler
 [(-64.5,49.4),(-67.2,49.1),(-69.4,48.15),(-70.6,47.2),(-71.2,46.82),(-72.5,46.35),(-73.53,45.52)], # Saint Lawrence, Montreal
 [(-48.2,1.6),(-50.2,0.3),(-51.1,-0.1),(-52.0,-1.5),(-54.7,-2.4),(-56.8,-2.4),(-58.4,-3.15),(-60.0,-3.15)], # Amazon, Manaus
 [(122.2,31.3),(121.0,31.8),(120.2,32.0),(119.4,32.25),(118.72,32.1),(117.8,31.2),(116.0,29.8),(114.9,30.35),(114.3,30.6)], # Yangtze
 [(8.4,53.95),(9.1,53.88),(9.55,53.72),(9.95,53.54)],[(3.4,51.42),(4.0,51.38),(4.3,51.28)],[(-89.4,28.95),(-89.4,29.4),(-90.1,29.93),(-91.2,30.45)], # Elbe, Schelde, Mississippi
 [(-58.3,-34.5),(-58.5,-33.9),(-59.6,-33.4),(-60.6,-32.95),(-60.7,-31.65)],[(88.1,21.5),(88.05,22.05),(88.3,22.55)],[(-124.2,46.25),(-123.4,46.2),(-122.9,46.05),(-122.75,45.6)], # Paraná, Hugli, Columbia
 [(106.95,10.35),(106.75,10.76)],[(100.58,13.35),(100.58,13.72)],[(96.3,16.3),(96.17,16.78)],[(8.3,53.7),(8.5,53.35),(8.75,53.1)],[(-1.2,45.65),(-0.55,44.87)],[(0.1,49.42),(0.6,49.45),(1.05,49.44)], # Saygon, Bangkok, Yangon, Weser, Gironde, Seine
 [(-79.95,-3.0),(-79.88,-2.25)],[(-75.2,39.1),(-75.55,39.6),(-75.15,39.9)],[(29.7,45.15),(28.8,45.25),(28.05,45.43)],[(39.0,47.1),(39.7,47.2)],[(113.75,22.3),(113.6,22.75),(113.35,23.08)],[(12.35,-6.05),(13.45,-5.83)],[(9.55,3.85),(9.7,4.05)],[(48.6,29.9),(47.85,30.5)], # Guayas, Delaware, Tuna, Don, İnci, Kongo, Wouri, Şattülarap
 [(29.13,41.25),(29.05,41.1),(28.98,40.98)],[(26.72,40.42),(26.35,40.15),(26.15,40.0)],[(32.33,31.3),(32.33,30.4),(32.55,29.92)],[(-79.92,9.38),(-79.55,8.9)],[(9.15,53.9),(9.7,54.3),(10.15,54.37)],[(36.5,45.0),(36.65,45.45)], # Türk Boğazları, Süveyş, Panama, Kiel, Kerç
 [(-122.4,37.8),(-122.35,37.95),(-121.9,38.05)],[(-87.9,30.2),(-88.02,30.7)],[(-94.7,29.3),(-95.0,29.68),(-95.25,29.73)],[(-93.85,29.7),(-93.95,30.08)],[(-93.35,29.75),(-93.25,30.2)],[(-6.45,36.8),(-6.0,37.35)],[(117.75,38.95),(117.9,38.95)],[(103.6,1.2),(104.1,1.25)],[(11.7,57.68),(11.95,57.7)],[(17.0,58.6),(16.2,58.6)],
 [(136.95,34.35),(137.0,34.55),(136.8,34.75),(136.85,35.05)],[(144.6,-38.4),(144.65,-38.25),(144.85,-38.1),(144.9,-37.85)],[(-125.0,48.45),(-123.6,48.25),(-122.9,48.2),(-122.6,48.0),(-122.45,47.65),(-122.42,47.27)],[(-123.2,48.25),(-123.15,48.6),(-123.1,48.85),(-123.3,49.1),(-123.3,49.32),(-123.1,49.3)], # İse, Port Phillip, Puget, Georgia
 [(135.2,34.55),(134.6,34.5),(134.0,34.35),(133.5,34.2),(133.0,34.1),(132.4,34.15),(132.0,33.8),(131.0,33.9)],[(0.9,51.5),(0.45,51.47),(0.05,51.5)],[(14.3,53.95),(14.55,53.45)],[(31.6,46.55),(32.6,46.62)],[(-123.9,49.0),(-123.95,49.18)], # Seto, Thames, Szczecin, Dinyeper, Nanaimo
]
def izgara():
    a=su.tara().copy()
    def p(x,y): return int((x+180)*G)%W,int((90-y)*G)
    for c in NEHIR:
        for (x0,y0),(x1,y1) in zip(c,c[1:]):
            n=int(max(abs(x1-x0),abs(y1-y0))*G*4)+1
            for i in range(n+1):
                x,y=p(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n); a[y,x]=0; a[y,(x+1)%W]=0
    return a
def hazir():
    a=izgara(); deniz=a==0
    lab,n=ndimage.label(deniz,structure=np.ones((3,3))); c=np.bincount(lab.ravel()); c[0]=0; ana=c.argmax()
    # 180. boylam: iki kıyıdaki etiketleri birleştir
    ok=lab==ana; 
    for y in range(H):
        for A,B in ((lab[y,0],lab[y,-1]),):
            if A and B and (A==ana)!=(B==ana): ok|=(lab==(A if B==ana else B))
    print('deniz',ok.mean()); d=ndimage.distance_transform_edt(ok); bedel=np.where(ok,np.where(d<2,22,np.where(d<4,14,np.where(d<7,11,10))),0).astype(np.uint8); _,ix=ndimage.distance_transform_edt(~ok,return_indices=True); return ok,bedel,ix
_s=ctypes.CDLL(os.path.abspath('suyol.so'))
def P(a,t): return a.ctypes.data_as(ctypes.POINTER(t))
def yurut(bedel,sx,sy,r,azami):
    n=2*r+1; d=np.empty(n*n,np.float32); on=np.empty(n*n,np.int32); _s.suyol(P(bedel,ctypes.c_uint8),W,H,G,sx,sy,r,ctypes.c_float(azami),P(d,ctypes.c_float),P(on,ctypes.c_int32)); return d,on
def merkez(x,y): return ((x%W+.5)/G-180,90-(y+.5)/G)
def gorur(ok,a,b,adim=.35):
    """a-b doğrusu (düzlemde) hep sudan mı geçiyor; a,b ızgara koordinatı"""
    n=int(max(abs(b[0]-a[0]),abs(b[1]-a[1]))/adim)+1
    X=np.linspace(a[0]+.5,b[0]+.5,n+1).astype(int)%W; Y=np.clip(np.linspace(a[1]+.5,b[1]+.5,n+1).astype(int),0,H-1); return ok[Y,X].all()
def ger(ok,yol):
    """Izgara yolunu gergin ipe çevirir"""
    out=[yol[0]]; i=0
    while i<len(yol)-1:
        j=len(yol)-1; lo,hi=i+1,len(yol)-1; best=i+1
        # ikili arama yerine geriden atlamalı tarama
        s=hi-i
        while s>=1:
            k=i+s
            if gorur(ok,yol[i],yol[k]): best=k; break
            s=int(s*.8) if s>5 else s-1
        out.append(yol[best]); i=best
    return out
def bagla(L,E,ok,bedel,ix,r=240,log=print):
    A=np.array(sorted({e[0] for e in E}|{e[1] for e in E})); hc={}
    nx=((A[:,0]+180)*G).astype(int)%W; ny=((90-A[:,1])*G).astype(int)
    # kara hücresine düşen düğümü en yakın suya
    sx=ix[1][ny,nx].astype(np.int64); sy=ix[0][ny,nx].astype(np.int64); yak=(np.abs(sx-nx)<=3)&(np.abs(sy-ny)<=3)
    ok2=binary=ok
    yeni=[]; atla=[]; LC=[]
    for l in L:
        x,y=int((l['x']+180)*G)%W,int((90-l['y'])*G); LC.append((int(ix[1][y,x]),int(ix[0][y,x])))
    uy=[km((l['x'],l['y']),merkez(*c))<=60 for l,c in zip(L,LC)]
    for n,l in enumerate(L):
        cx,cy=LC[n]; p=merkez(cx,cy)
        if km((l['x'],l['y']),p)>60: atla.append(l['ad']); continue
        rr=r; r=600 if l['ad']=='Manaus' else rr; d,on=yurut(bedel,cx,cy,r,9000. if r>rr else 2600.); m=2*r+1
        gx=(sx-cx+W//2)%W-W//2+r; gy=sy-cy+r; ic=yak&(gx>=0)&(gx<m)&(gy>=0)&(gy<m); I=np.nonzero(ic)[0]
        D=d[gy[I]*m+gx[I]]; o=np.argsort(D); I=I[o]; D=D[o]; I=I[D<1e8]; D=D[D<1e8]
        if not len(I): atla.append((l['ad'],'ağ yok')); r=rr; continue
        sec=[i for i,x in zip(I,D) if x<=max(2.0*D[0]+120,0)][:14]
        hed=[('d',tuple(A[i]),int(gx[i]),int(gy[i])) for i in sec]
        if l['k'] or l['boy']>=2 or l['ulke']=='TR':
            q=[]
            for k,t in enumerate(L):
                if k<=n or not uy[k] or not(t['k'] or t['boy']>=2 or t['ulke']=='TR'): continue
                a=(LC[k][0]-cx+W//2)%W-W//2+r; b=LC[k][1]-cy+r
                if 0<=a<m and 0<=b<m and d[b*m+a]<900: q.append((float(d[b*m+a]),k,a,b))
            for u,k,a,b in sorted(q)[:16]: hed.append(('l',k,a,b))
        for tur,ne,a,b in hed:
            v=b*m+a; Y=[]
            while v>=0: Y.append((cx+v%m-r,cy+v//m-r)); v=on[v]
            Y=Y[::-1]; Y=ger(ok,Y) if len(Y)>2 else Y
            c=[(l['x'],l['y'])]+[merkez(*q) for q in Y[1:-1]]+[ne if tur=='d' else (L[ne]['x'],L[ne]['y'])]
            # 180. boylamı geçerken sürdür
            for i in range(1,len(c)):
                f=c[i][0]-c[i-1][0]
                if f>180: c[i]=(c[i][0]-360,c[i][1])
                elif f<-180: c[i]=(c[i][0]+360,c[i][1])
            yeni.append((('L',n),ne if tur=='d' else ('L',ne),c,set()))
        r=rr
        if n%200==0: log(n,len(yeni))
    return yeni,atla
