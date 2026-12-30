"""Deniz ağını, limanları ve açık deniz maskesini yazar"""
import sys,pickle,gzip,os
import numpy as np, kod
from ortak import km,uz
from birlestir import Kara
CIKTI=sys.argv[1]; os.makedirs(CIKTI,exist_ok=True)
def yaz(ad,s):
    open(f'{CIKTI}/{ad}','w',encoding='utf-8').write(s); print(ad,len(s.encode())//1024,'KB, sıkışık',len(gzip.compress(s.encode(),9))//1024)
# ---- deniz
GEC=['bogazlar','suveys','babulmendep','hurmuz','malakka','cebelitarik','panama','umit','kuzey','horn','kiel','manş','sunda']
L,E=pickle.load(open('deniz4_50.pkl','rb')); var={e[0] for e in E}|{e[1] for e in E}; sec=[n for n in range(len(L)) if ('L',n) in var]
HAZ=[('AZBAK','Bakü',49.87,40.36,'AZ'),('AZALA','Alat',49.42,39.93,'AZ'),('KZAAU','Aktau',51.2,43.6,'KZ'),('KZKUR','Kurık',51.65,43.18,'KZ'),('TMKRW','Türkmenbaşı',52.97,40.0,'TM'),('IRBAZ','Bender Enzeli',49.47,37.47,'IR'),('IRAMD','Emirabad',53.37,36.86,'IR'),('RUMCX','Mahaçkale',47.51,42.99,'RU'),('RUOYA','Olya',47.55,45.78,'RU')]
P=[dict(L[n],no=('L',n)) for n in sec]+[dict(kod=a,ad=b,x=x,y=y,k=1,boy=2,ray='Medium',ulke=c,no=('H',a)) for a,b,x,y,c in HAZ]
HK=[('AZALA','KZAAU',[(50.6,40.0),(51.0,42.6)]),('AZALA','KZKUR',[(50.6,40.0),(51.1,42.4)]),('AZBAK','KZAAU',[(50.5,40.15),(51.0,42.6)]),('AZBAK','TMKRW',[(50.6,40.1)]),('AZALA','TMKRW',[(50.2,39.75)]),('AZALA','AZBAK',[(49.75,40.05)]),('IRBAZ','AZALA',[(50.0,38.4)]),('IRBAZ','KZAAU',[(50.4,38.6),(50.9,40.6),(51.0,42.6)]),('IRAMD','KZAAU',[(51.4,38.5),(51.4,40.8),(51.0,42.6)]),('IRAMD','TMKRW',[(52.6,38.2),(52.4,39.6)]),('IRAMD','RUMCX',[(51.0,39.0),(50.7,40.8),(48.6,42.6)]),('IRBAZ','RUOYA',[(50.3,38.8),(50.7,40.8),(49.0,43.4),(48.0,45.0)]),('RUMCX','RUOYA',[(48.0,43.9),(48.0,45.0)]),('KZAAU','RUMCX',[]),('KZAAU','RUOYA',[(49.0,44.4)]),('KZAAU','KZKUR',[(51.0,43.3)]),('RUMCX','AZBAK',[(48.6,42.4),(50.2,41.0),(50.6,40.4)])]
yer={('H',a):(x,y) for a,b,x,y,c in HAZ}
from liman_ad import duzgun
for p in P: p['eski']=p['ad']; p['ad']=duzgun(p['kod'],p['ad'])
def nk(k): return (L[k[1]]['x'],L[k[1]]['y']) if k[0]=='L' else yer[k] if k[0]=='H' else k
dug={k for k in var}; D=[(p['no'],(p['x'],p['y'])) for p in P]+[(k,nk(k)) for k in dug if k[0] not in('L','H')]
KN=[(e[0],e[1],[nk(e[0])]+list(e[2][1:-1])+[nk(e[1])],e[4],sum(1<<GEC.index(g) for g in e[3] if g in GEC)) for e in E]
for a,b,m in HK: c=[yer['H',a]]+m+[yer['H',b]]; KN.append((('H',a),('H',b),c,uz(c),0))
s,ix=kod.ag(D,KN,None,len(P)); yaz('deniz.txt',s)
RAY={'Large':2,'Medium':2,'Small':1,'Unknown':1,'None':0}
bos=[p for p in P if not p['ulke']]; kk=Kara().ulke(np.array([(p['x'],p['y']) for p in bos]),1.0)
for p,c in zip(bos,kk): p['ulke']=c if len(c)==2 else ''
yaz('liman.txt','\n'.join(f"{p['ad'].replace('|',' ')}|{p['kod']}|{p['ulke'] or ''}|{p['k']}{p['boy']}{RAY.get(p['ray'],1)}" for p in P)+'\n')
pickle.dump(P,open('liman_son.pkl','wb'))
# ---- açık deniz maskesi: satır satır, açık ve kapalı hücre sayıları
from duzelt import maske
M=maske(5,1); s=[]
for r in M:
    t='';v=False;n=0
    for c in r:
        if c==v: n+=1
        else: t+=kod.u(n); v=c; n=1
    s.append(t if v or n<len(r) else '')
yaz('acik.txt','\n'.join(s)+'\n')
