"""Natural Earth'ün kara ve demir yolu çizgilerinden yol ağı kurar: kesişmeler düğüm olur, küçük boşluklar kapanır,
sonradan açılan yollar ve hatlar eklenir, kapalı sınırlar kesilir."""
import json,pickle,numpy as np
from ag import yukle,dugumle
from agson import isle,FER
from birlestir import kume,ekle,Kara
from limanlar import liste
from raykur import hatekle,EK_RAY,KAPALI_RAY
from yolhazir import EK_YOL,KAPALI
from yolkur import hazirla
sus=lambda *a:None
K=Kara()
def cizgiden(dosya,uzak): return ekle(kume(dugumle(*yukle(dosya),log=sus)),K,uzak,4,log=sus)
E,U=hazirla(cizgiden('ne/ne_10m_roads.geojson',.1),K,EK_YOL,KAPALI|{frozenset(('PA','CO'))}); pickle.dump((E,U),open('yol3.pkl','wb')); print('kara yolu',len(E))
E=hatekle(cizgiden('ne/ne_10m_railroads.geojson',.12),EK_RAY,log=sus); dg=list({e[0] for e in E}|{e[1] for e in E}); U=dict(zip(dg,K.ulke(np.array(dg)))); E=[e for e in E if frozenset((U[e[0]],U[e[1]])) not in KAPALI_RAY]; pickle.dump((E,U),open('ray3.pkl','wb')); print('demir yolu',len(E))
C=list(json.load(open('gc/geonamescache/data/cities5000.json')).values()); P=[(c['longitude'],c['latitude']) for c in C if c['population']>=(15000 if c['countrycode']=='TR' else 50000)]+[(l['x'],l['y']) for l in liste()]
pickle.dump((isle(E,U,P,1.05,.018,.15,lambda p:3 if FER(p) else 1),U),open('ray5.pkl','wb'))
