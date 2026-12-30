"""Aranabilir yerler: kentler (GeoNames), limanlar (World Port Index), havalimanları (OurAirports). Türkçe adlar Natural Earth'ten."""
import sys,json,csv,unicodedata,re,collections
import numpy as np, shapely
from shapely.geometry import shape
from shapely.strtree import STRtree
from birlestir import Kara
from limanlar import liste
from math import log2
ULKE_AD={'CN':'Çin','US':'ABD','AE':'BAE','CD':'Demokratik Kongo','CG':'Kongo','ZA':'Güney Afrika','CZ':'Çekya','TW':'Tayvan','BY':'Belarus','CF':'Orta Afrika','CY':'Güney Kıbrıs','XN':'KKTC','GQ':'Ekvator Ginesi','BA':'Bosna Hersek','IL':'İsrail','MK':'Kuzey Makedonya','PG':'Papua Yeni Gine','VA':'Vatikan','SX':'Sint Maarten','BQ':'Karayip Hollandası','GF':'Fransız Guyanası','GP':'Guadeloupe','MQ':'Martinik','RE':'Réunion','YT':'Mayotte','SJ':'Svalbard','CC':'Cocos Adaları','CX':'Christmas Adası','TK':'Tokelau','UM':'ABD Küçük Dış Adaları','GI':'Cebelitarık','TR':'Türkiye','GB':'Birleşik Krallık','FR':'Fransa','NO':'Norveç','XK':'Kosova','HK':'Hong Kong','MO':'Makao','AX':'Åland Adaları','CI':'Fildişi Sahili','TL':'Doğu Timor','SZ':'Esvatini','CV':'Yeşil Burun','AN':'Hollanda Antilleri','BL':'Saint Barthélemy','PS':'Filistin'}
TURKCE=set('AL BA BG GR HR HU MK ME RO RS SI XK MD UA RU BY PL CZ SK AT CH DE DK NL BE FR IT ES PT GB IE CY MT SY IQ IR LB JO IL PS SA YE OM AE QA BH KW EG LY TN DZ MA SD GE AM AZ KZ KG UZ TM TJ AF XN SE NO FI EE LV LT'.split())
OZEL={'CN':{'Shanghai':'Şanghay','Beijing':'Pekin','Ürümqi':'Urumçi','Kashgar':'Kaşgar','Aqsu':'Aksu','Turpan':'Turfan'},'KR':{'Seoul':'Seul','Incheon':'İncheon'},'KP':{'Pyongyang':'Pyongyang'},'MX':{'Mexico City':'Meksiko'},'PK':{'Karachi':'Karaçi','Lahore':'Lahor','Peshawar':'Peşaver','Quetta':'Ketta','Faisalabad':'Faysalabad','Hyderabad':'Haydarabad'},'BD':{'Dhaka':'Dakka','Chattogram':'Chittagong'},'ID':{'Jakarta':'Cakarta'},'US':{'New York City':'New York'},'IN':{'Hyderabad':'Haydarabad','Kolkata':'Kalküta','New Delhi':'Yeni Delhi'},'SG':{'Singapore':'Singapur'},'AU':{'Sydney':'Sidney'},'TZ':{'Dar es Salaam':'Darüsselam','Zanzibar':'Zengibar'},'SO':{'Mogadishu':'Mogadişu'},'JP':{'Hiroshima':'Hiroşima','Nagasaki':'Nagazaki','Fukushima':'Fukuşima'},'NP':{'Kathmandu':'Katmandu'},'DJ':{'Djibouti':'Cibuti'},'MR':{'Nouakchott':'Nuakşot'},'PA':{'Panama City':'Panama'},'GT':{'Guatemala City':'Guatemala'},'MN':{'Ulan Bator':'Ulan Batur'},'LK':{'Colombo':'Kolombo'},'PH':{'Davao':'Davao'},'LY':{'Tripoli':'Trablus'},'KZ':{'Astana':'Astana'},'YE':{'Sanaa':'Sana'},'AE':{'Ras Al Khaimah':'Ras el-Hayme'},'KW':{'Kuwait City':'Kuveyt'},'RU':{'Saint Petersburg':'St. Petersburg','Naberezhnyye Chelny':'Naberejnıye Çelnı','Cheboksary':'Çeboksarı','Nizhnekamsk':'Nijnekamsk','Biysk':'Biysk'},'RO':{'Bucharest':'Bükreş','Timişoara':'Temeşvar'},'DE':{'Freiburg':'Freiburg'},'TR':{'Istanbul':'İstanbul','Umraniye':'Ümraniye','Batikent':'Batıkent','Inonu':'İnönü','Guzeltepe':'Güzeltepe','İnegol':'İnegöl','Sarigerme':'Sarıgerme'},'CY':{},'ZA':{},'CU':{},'ER':{'Asmara':'Asmara'},'ET':{'Addis Ababa':'Addis Ababa'},'GH':{'Accra':'Akra'},'GN':{'Conakry':'Konakri'},'CD':{'Kinshasa':'Kinşasa'},'SS':{'Juba':'Cuba'},'MY':{'Malacca':'Malakka'},'BH':{'Manama':'Manama'},'IE':{},'IT':{'Catania':'Katanya'},'SD':{'Wad Medani':'Vad Medeni'},'IR':{'Bandar Abbas':'Bender Abbas'},'GB':{'Edinburgh':'Edinburgh'}}
YALIN=set('SY IQ IR LB JO IL PS SA YE OM AE QA BH KW EG LY TN DZ MA SD IN PK BD NP AF LK VN MM TH KH LA BT MV JP TW KR KP CN MN UZ TM TJ KG KZ RU UA BY GE AM ET ER SO DJ MR ML NE TD BG MK RS ID MY PH'.split())
def yalin(s): return ''.join(c for c in unicodedata.normalize('NFD',s) if not unicodedata.combining(c)).replace('ı','ı')
def temizle(s,cc):
    s=re.sub(r"[ʿʾ‘’`´ʻʼ]","'",s); s=re.sub(r"(?<=\w)'(?=\s|$|-)|(?<=\s)'|^'",'',s)
    if cc in YALIN: s=yalin(s).replace('Đ','D').replace('Ð','D').replace('đ','d').replace('ə','e')
    s=s.replace('ţ','ț').replace('Ţ','Ț') if cc=='RO' else s
    s=re.sub(r'-(si|gun|shi)$','',s) if cc in('KR','JP','KP') else s
    s=re.sub(r' City$','',s) if cc in('PH','TW','AE','KR') else s
    return s.strip()
def anahtar(s):
    s=s.replace('ı','i').replace('İ','i').lower()
    for a,b in (('ß','ss'),('ø','o'),('ł','l'),('đ','d'),('ð','d'),('þ','th'),('æ','ae'),('œ','oe'),('ə','e')): s=s.replace(a,b)
    s=''.join(c for c in unicodedata.normalize('NFD',s) if not unicodedata.combining(c)); return re.sub(r'[^a-z0-9]+',' ',s).strip()
def hazirla(log=print):
    C=json.load(open('gc/geonamescache/data/cities5000.json')).values()
    ne={}
    for x in json.load(open('ne/ne_10m_populated_places.geojson'))['features']:
        p=x['properties']
        if p['GEONAMESID'] and p['GEONAMESID']>0: ne[int(p['GEONAMESID'])]=p
    ulke=dict(ULKE_AD)
    for x in json.load(open('ne/ne_10m_admin_0_countries.geojson'))['features']:
        p=x['properties']; k=p['ISO_A2_EH']
        if k!='-99' and k not in ulke and p['NAME_TR']: ulke[k]=p['NAME_TR']
    cadi=json.load(open('gc/geonamescache/data/countries.json'))
    K=Kara(); C=list(C); X=np.array([(c['longitude'],c['latitude']) for c in C]); ku=K.ulke(X,.05)
    # il / eyalet
    a1=json.load(open('ne/ne_10m_admin_1_states_provinces.geojson'))['features']; g=[shape(x['geometry']) if x['geometry'] else shapely.Point(0,0) for x in a1]; T=STRtree(g); P=shapely.points(X); bol=['']*len(C)
    i,j=T.query(P,predicate='within')
    for a,b in zip(i,j): bol[a]=a1[b]['properties'].get('name_tr') or a1[b]['properties']['name'] or ''
    bos=[k for k in range(len(C)) if not bol[k]]; i,j=T.query_nearest(P[bos],max_distance=.3)
    for a,b in zip(i,j):
        if not bol[bos[a]]: bol[bos[a]]=a1[b]['properties'].get('name_tr') or a1[b]['properties']['name'] or ''
    DIL={'DE':'NAME_DE','AT':'NAME_DE','CH':'NAME_DE','FR':'NAME_FR','BE':'NAME_NL','NL':'NAME_NL','ES':'NAME_ES','MX':'NAME_ES','AR':'NAME_ES','IT':'NAME_IT','PT':'NAME_PT','BR':'NAME_PT','PL':'NAME_PL','SE':'NAME_SV','HU':'NAME_HU','VN':'NAME_VI','ID':'NAME_ID'}
    L=[]
    for n,c in enumerate(C):
        cc=c['countrycode']; ad0=c['name']; p=ne.get(c['geonameid']); cc2='XN' if (cc=='CY' and ku[n]=='XN') else cc
        if cc=='TR': ad=OZEL['TR'].get(ad0,ad0)
        elif ad0 in OZEL.get(cc,{}): ad=OZEL[cc][ad0]
        elif p and p['NAME_TR'] and cc in TURKCE: ad=p['NAME_TR'].replace('ș','ş').replace('â','a').replace('î','i')
        else: ad=temizle(ad0,cc)
        tk=[]
        for a in [ad0]+([p['NAME_EN'],p.get(DIL.get(cc,'')) or '',p['NAMEALT'] or ''] if p else []):
            if a and a not in tk and anahtar(a) and anahtar(a)!=anahtar(ad) and all(anahtar(a)!=anahtar(t) for t in tk): tk.append(a if len(a)<40 else a[:40])
        L.append(dict(t='s',ad=ad,tk=[anahtar(t) for t in tk],cc=cc2,bol=bol[n],x=c['longitude'],y=c['latitude'],w=max(5000,c['population']),id=c['geonameid']))
    # aynı ülkede aynı adlı yerler dışında bölge yazılmaz (Türkiye'de il hep yazılır)
    say=collections.Counter((anahtar(l['ad']),l['cc']) for l in L)
    for l in L:
        if l['cc']!='TR' and say[anahtar(l['ad']),l['cc']]<2: l['bol']=''
        if l['bol']==l['ad']: l['bol']=''
    log('kent',len(L))
    return L,ulke
if __name__=='__main__':
    L,ulke=hazirla(); import pickle; pickle.dump((L,ulke),open('yer1.pkl','wb'))
    for q in ('samsun','carsamba','eregli','sanghay','munih','springfield','girne','lefkosa','selanik','kostence','koln','trablus','kiev','almati','pekin','ho chi minh city','sana','terme','bafra','havza'):
        print(q,[(l['ad'],l['cc'],l['bol'],l['tk'][:3],l['w']) for l in L if anahtar(l['ad'])==q][:6])
