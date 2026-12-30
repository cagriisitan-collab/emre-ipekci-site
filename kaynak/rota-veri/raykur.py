from yolhazir import *
from shapely.geometry import Point
from shapely.strtree import STRtree
EK_RAY={ # NE'de olmayan hatlar (uçlar en yakın raya oturtulur; 'v' ara noktalar)
 'Marmaray':[(28.9500,41.0050),(29.0300,40.9900)],
 'Bakü-Tiflis-Kars':[(43.0950,40.6070),(43.3300,41.1200),(43.4860,41.4050),(43.9000,41.4900),(44.1000,41.5900),(44.4300,41.5500),(44.7800,41.5600)],
 'Tatvan-Van feribotu':[(42.2800,38.5000),(43.3300,38.5100)],
 'Zhetygen-Altınköl-Jinghe':[(77.1200,43.7000),(78.4000,43.9500),(80.2500,44.1500),(80.4500,44.2100),(81.3000,43.9600),(82.1000,44.5000),(82.8900,44.6100)],
 'Jezkazgan-Saksaulskiy':[(67.7000,47.8000),(64.5000,47.6000),(61.1500,47.0900)],
 'Şalkar-Beyneu':[(59.6000,47.8300),(57.6000,46.6000),(55.2000,45.3200)],
 'Muratlı-Tekirdağ':[(27.5000,41.1700),(27.4800,41.0700),(27.5000,40.9400)],
 'Menemen-Aliağa':[(27.0700,38.6100),(27.0000,38.7000),(26.9500,38.7950)],
 'Kirman-Zahidan':[(57.0000,30.2800),(58.3600,29.1100),(59.4000,29.3000),(60.8600,29.4900)],
 'Kunming-Vientiane':[(102.7200,24.8800),(101.9000,23.6000),(101.0000,22.8000),(100.8000,22.0000),(101.7000,21.1800),(102.1300,19.8900),(102.4500,18.9200),(102.6300,17.9600)],
 'Vientiane-Nong Khai':[(102.6300,17.9600),(102.7200,17.8700)],
}
def bol(E,p,azami=60):
    """p'ye en yakın kenarı orada böler, bölme noktasını verir"""
    G=[LineString(e[2]) for e in E]; T=STRtree(G); P=Point(p); i=int(T.nearest(P)); g=G[i]; u=g.project(P); r=g.interpolate(u); d=km(p,(r.x,r.y))
    e=E[i]
    if d>azami: raise ValueError((p,d))
    for uc in (e[0],e[1]):
        if km(uc,(r.x,r.y))<1.5: return E,uc,d
    cum=0; A=[]; B=[]; c=e[2]
    for a,b in zip(c,c[1:]):
        L=((b[0]-a[0])**2+(b[1]-a[1])**2)**.5
        if cum<=u: A.append(a)
        else: B.append(a)
        cum+=L
    if cum>u or True: B.append(c[-1])
    q=(round(r.x,4),round(r.y,4)); A=[x for x in A if km(x,q)>.05] or [c[0]]
    E=E[:i]+E[i+1:]+[(e[0],q,A+[q],e[3]),(q,e[1],[q]+B,e[3])]; return E,q,d
def hatekle(E,ek,log=print):
    for ad,c in ek.items():
        E,a,d1=bol(E,c[0])
        if ad in('Muratlı-Tekirdağ','Menemen-Aliağa'): b,d2=c[-1],0
        else: E,b,d2=bol(E,c[-1])
        log(ad,round(d1,1),round(d2,1),round(uz([a]+c[1:-1]+[b]))); E.append((a,b,[a]+c[1:-1]+[b],{'ek':ad,'type':'Ferry Route' if 'feribot' in ad else None}))
    return E
KAPALI_RAY={frozenset(x.split('-')) for x in 'TR-AM AM-AZ KP-KR IN-PK DZ-MA UA-RU UA-BY IL-LB IL-SY CN-IN ER-ET GE-RU IL-EG IL-JO TR-SY SY-IQ TR-IQ'.split()}
