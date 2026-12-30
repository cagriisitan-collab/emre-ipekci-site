"""Liman listesi: World Port Index + adı ve yeri elle düzeltilenler. k=1: konteyner limanı"""
import sys,csv
from kont_liman import KONT; from liman import oku
YER={'CNSHA':(121.62,31.35),'SGSIN':(103.80,1.262),'CNNGB':(121.85,29.94),'CNSZX':(114.27,22.565),'CNTAO':(120.21,36.02),'CNDLC':(121.65,38.93),'GEPTI':(41.65,42.15),'CNYNT':(121.39,37.55),'CNFOC':(119.45,25.98),'QAHMD':(51.62,25.02),'AEFJR':(56.36,25.17),'SYLTK':(35.77,35.52),'ITRAN':(12.28,44.49),'GBLGP':(0.48,51.50),'IEDUB':(-6.20,53.35),'TNRAD':(10.27,36.80),'LYMRA':(15.22,32.37),'MGTMM':(49.42,-18.15),'INCOK':(76.26,9.97),'INVTZ':(83.29,17.69),'AUADL':(138.48,-34.78),'CRMOB':(-83.08,10.0),'DOCAU':(-69.63,18.43),
 'AEKHL':(54.68,24.81),'KWSWK':(47.92,29.35),'IDJKT':(106.88,-6.10),'EGSOK':(32.36,29.65),'CMKBI':(9.87,2.73),'IQUQR':(47.95,30.03),'THBKK':(100.58,13.70),'VNSGN':(106.76,10.76),'INCCU':(88.30,22.54),'MMRGN':(96.17,16.77),'TRAMR':(28.68,40.965),'TRALI':(26.93,38.80),'TRGEM':(29.12,40.42),'TRDRC':(29.83,40.75),'TRGEB':(29.52,40.77),'TRTEK':(27.50,40.90),'TRTZX':(39.75,41.005),'TRIZT':(29.72,40.76),'TRMER':(34.64,36.80),'TRISK':(36.18,36.60),'TRAYT':(30.61,36.835),'TRSSX':(36.36,41.30),'BDCGP':(91.80,22.31),'USNYC':(-74.14,40.67),'USHOU':(-95.02,29.68),'CNGGZ':(113.63,22.68),'HKHKG':(114.13,22.33),'NLRTM':(4.05,51.95),'BEANR':(4.28,51.29),'DEHAM':(9.93,53.53),'GBSOU':(-1.42,50.90),'PTLIS':(-9.12,38.71),'BRMAO':(-59.95,-3.15)}
# Türkiye'de konteyner dışındaki limanlar: kod | ad | boylam | enlem
TR='''TRHOP Hopa 41.41 41.415|TRRIZ Rize 40.52 41.04|TRGIR Giresun 38.39 40.92|TRORD Ordu 37.88 41.0|TRUNY Ünye 37.29 41.14|TRFAS Fatsa 37.50 41.04|TRSIC Sinop 35.16 42.03|TRINE İnebolu 33.76 41.98|TRBTN Bartın 32.23 41.69|TRFIL Filyos 32.06 41.59|TRZON Zonguldak 31.79 41.46|TRERE Karadeniz Ereğli 31.41 41.30|TRKRS Karasu 30.69 41.12|TRIST Haydarpaşa 29.01 41.0|TRMUD Mudanya 28.89 40.38|TRERK Erdek 27.80 40.39|TRKBG Karabiga 27.31 40.41|TRCKZ Çanakkale (Kepez) 26.38 40.10|TRAYV Ayvalık 26.68 39.32|TRDIK Dikili 26.88 39.07|TRCES Çeşme 26.30 38.32|TRKUS Kuşadası 27.25 37.86|TRGUL Güllük 27.60 37.24|TRBXN Bodrum 27.43 37.03|TRMRM Marmaris 28.28 36.85|TRFET Fethiye 29.10 36.62|TRFIN Finike 30.15 36.29|TRALA Alanya 32.0 36.53|TRTAS Taşucu 33.88 36.31|TRYUM Yumurtalık (Ceyhan) 35.79 36.77|TRDYL Dörtyol 36.13 36.86|TRTRB Tirebolu 38.82 41.01|XNGMA Gazimağusa 33.945 35.125|XNGIR Girne 33.335 35.345'''
def tr():
    out=[]
    for s in TR.split('|'):
        p=s.split(' '); out.append((p[0],' '.join(p[1:-2]),float(p[-2]),float(p[-1])))
    return out
def liste():
    W=oku(); D={}
    for r in W:
        if r['kod'] and (r['kod'] not in D or r['boy']>D[r['kod']]['boy']): D[r['kod']]=r
    ad=dict(x.split(' ',1) for x in KONT.replace('\n','|').split('|') if x.strip()); ad['AEKLF']='Hor Fakkan'; ad['AEKHL']='Halife'; ad['KWSAA']='Şuaybe'; ad['KWSWK']='Şuveyh'
    L=[]
    for k,a in ad.items():
        r=D.get(k); x,y=YER.get(k) or (r['x'],r['y']); L.append(dict(kod=k,ad=a,x=x,y=y,k=1,boy=max(2,r['boy'] if r else 2),ray=(r['ray'] if r else 'Unknown'),ulke=k[:2]))
    for k,a,x,y in tr(): L.append(dict(kod=k,ad=a,x=x,y=y,k=1 if k[:2]=='XN' else 0,boy=1,ray='None' if k[:2]=='XN' else 'Unknown',ulke=k[:2]))
    var={l['kod'] for l in L}|{'CNSGH','CNNBO','CNDAL','CYFMG','CYKYR'}; from ortak import km
    import re
    atla=re.compile(r'Terminal|Oil |Offshore|Canal|Jetty|Field|SPM|Mooring|Anchorage|Platform|Refinery|FPSO|Tanker',re.I)
    for r in W:
        if r['kod'] in var or r['ulke'] in('Turkey','Türkiye') or r['boy']<1 or atla.search(r['ad']): continue
        if any(km((r['x'],r['y']),(l['x'],l['y']))<12 for l in L if abs(l['y']-r['y'])<.2): continue
        L.append(dict(kod=r['kod'],ad=r['ad'],x=r['x'],y=r['y'],k=0,boy=r['boy'],ray=r['ray'],ulke=r['kod'][:2],ulkeAd=r['ulke'],kont=r['kont']))
    return L
