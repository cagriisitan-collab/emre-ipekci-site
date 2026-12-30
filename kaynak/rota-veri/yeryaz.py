import sys,pickle,csv,re,gzip,os,collections,json
import numpy as np
from scipy.spatial import cKDTree
from yerler import anahtar,ULKE_AD
from math import log2
CIKTI=sys.argv[1]; os.makedirs(CIKTI+'/yer',exist_ok=True)
S,ulke=pickle.load(open('yer1.pkl','rb')); P=pickle.load(open('liman_son.pkl','rb'))
W=lambda n:max(0,min(61,int(round((log2(max(n,1000))-10)*4))))
ABC='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
buyuk=[l for l in S if l['w']>=60000]; T=cKDTree(np.array([(l['x']*np.cos(np.radians(l['y'])),l['y']) for l in buyuk]))
def eslesen(x,y,m,r=1.1):
    """Çevredeki kentlerden adı belediyenin adıyla tutan en büyüğü"""
    k=anahtar(m); ilk=k.split(' ')[0] if k else ''
    L=[buyuk[i] for i in T.query_ball_point((x*np.cos(np.radians(y)),y),r)]
    for l in sorted(L,key=lambda l:-l['w']):
        A=[anahtar(l['ad'])]+l['tk']
        if k and (k in A or (len(ilk)>3 and ilk in A) or any(a.startswith(k+' ') for a in A)): return l
    return None
def yakin(x,y,r=.7):
    d,i=T.query((x*np.cos(np.radians(y)),y)); return buyuk[i] if d<r else None
R=[]
for l in S: R.append(dict(t='s',ad=l['ad'],tk=l['tk'],cc=l['cc'],bol=l['bol'],x=l['x'],y=l['y'],w=W(l['w']),kod='',n=l['w']))
for p in P:
    c=p['ulke'] or ''; kentler=[l for l in S if abs(l['y']-p['y'])<.6 and abs(l['x']-p['x'])<.8] if p['k'] else []
    ad=p['ad']; eski=p.get('eski',ad)
    y=yakin(p['x'],p['y'],.35); 
    if y and not p['k'] and anahtar(ad) in ([anahtar(y['ad'])]+y['tk']): ad=y['ad']
    tk=[t for t in {anahtar(eski),anahtar(re.sub(r'^(Port Of|Port De|Porto Di|Porto De|Puerto De|Puerto Del|Bahia De|Rada|Mina) | (Harbor|Harbour|Ko|Port|Terminal)$','',eski)),*( y['tk'] if y and anahtar(y['ad'])==anahtar(ad) else [])} if t and t!=anahtar(ad)]
    if p['k'] or p['boy']>=2: # büyük kentin adıyla aranan liman: İstanbul → Ambarlı, Atina → Pire
        b=[buyuk[i] for i in T.query_ball_point((p['x']*np.cos(np.radians(p['y'])),p['y']),.62)]; b=max((l for l in b if l['w']>=300000),key=lambda l:l['w'],default=None)
        if b and anahtar(b['ad']) not in anahtar(ad): tk=[*tk,anahtar(b['ad'])]
    R.append(dict(t='l',ad=ad+(' Limanı' if not re.search(r'\bLiman',ad) else ''),tk=tk,cc=c,bol='',x=p['x'],y=p['y'],w=min(61,30+p['boy']*4+p['k']*8),kod=p['kod'],n=0,liman=1))
PIST=collections.defaultdict(int)
for r in csv.DictReader(open('diger/runways.csv',encoding='utf-8')):
    if r['closed']!='1' and r['length_ft']: PIST[r['airport_ident']]=max(PIST[r['airport_ident']],int(r['length_ft']))
H=[]
for r in csv.DictReader(open('diger/airports.csv',encoding='utf-8')):
    if not r['iata_code'] or not(r['type']=='large_airport' or (r['type']=='medium_airport' and r['scheduled_service']=='yes')) or r['iata_code'] in('ISL',): continue
    H.append(r)
for r in H:
    x,y=float(r['longitude_deg']),float(r['latitude_deg']); ad=re.sub(r'\s*\b(International|Intl\.?|Regional|Municipal|Domestic|Civil|Metropolitan)\b','',r['name']); ad=re.sub(r'\s*/.*$','',ad); ad=re.sub(r'\s*\((?:[^()]*)\)','',ad); ad=re.sub(r'\s*\b(Airport|Airfield|Air Base|Aerodrome|Airpark|Air Field|Air Station)\b','',ad).strip(' -–'); m=(r['municipality'] or '').split('(')[0].split(',')[0].strip(); c=eslesen(x,y,m) if m else None; mt=c['ad'] if c else m
    if r['iso_country']=='TR': ad=ad.replace('Istanbul','İstanbul').replace('-',' ')
    else:
        yak=sorted([buyuk[i] for i in T.query_ball_point((x*np.cos(np.radians(y)),y),1.1)],key=lambda l:-l['w'])
        for t,l in [(t,l) for l in ([c] if c else [])+yak for t in sorted(l['tk'],key=len,reverse=True) if len(t)>3]:
            n=next((n for n in range(3,len(ad)+1) if (n==len(ad) or not ad[n].isalpha()) and anahtar(ad[:n])==t),0)
            if n: ad=l['ad']+ad[n:]; mt=mt or l['ad']; break
    cc=r['iso_country']; cc='XN' if r['iata_code']=='ECN' else cc
    tk=[t for t in {anahtar(m),anahtar(mt),*[k for k in anahtar(ad).split(' ') if len(k)>3 and k not in ('havalimani','airport','city','saint','north','south','east','west','john','jose','juan','general','king','sultan','lord','base')]} if t and not anahtar(ad).startswith(t)]
    R.append(dict(t='h',ad=(ad or m)+' Havalimanı',tk=tk,cc=cc,bol=mt if mt and anahtar(mt) not in anahtar(ad) else '',x=x,y=y,w=34 if r['type']=='large_airport' else 22,kod=r['iata_code'],n=0,buyuk=r['type']=='large_airport',sefer=r['scheduled_service']=='yes',pist=round(PIST.get(r['ident'],0)*.3048/100)))
print('toplam',len(R),collections.Counter(r['t'] for r in R))
def satir(r):
    return f"{r['t']}{r['ad'].replace('|',' ')}|{';'.join(r['tk'])}|{r['cc']}|{r['bol'].replace('|',' ')}|{round(r['y']*100)}|{round(r['x']*100)}|{ABC[r['w']]}|{r['kod']}"
D=collections.defaultdict(list)
for r in R:
    ks={k for k in [anahtar(r['ad']),*r['tk'],r['kod'].lower()] if k}
    for h in {k[0] if k[0].isalpha() else '0' for k in ks}: D[h].append(r)
top=0
for h,l in sorted(D.items()):
    l.sort(key=lambda r:(-r['w'],r['ad'])); s='\n'.join(satir(r) for r in l)+'\n'; open(f'{CIKTI}/yer/{h}.txt','w',encoding='utf-8').write(s); g=len(gzip.compress(s.encode(),9)); top+=g; print(h,len(l),len(s.encode())//1024,g//1024,end=' · ')
bas={'US':'Washington'}
O=[r for r in R if (r['t']=='s' and (r['n']>=900000 or (r['cc'] in('TR','XN') and r['n']>=90000) or (r['cc'] in('DE','GB','FR','IT','ES','NL','BE','CH','AT','PL','CZ','HU','RO','BG','GR','RS','BA','HR','SI','AL','MK','GE','AZ','IL','AE','SA','EG','MA','TN','DK','SE','NO','FI','PT') and r['n']>=250000))) or (r['t']=='l' and r['w']>=46) or (r['t']=='h' and r.get('buyuk') and r['cc'] in('TR',))]
O.sort(key=lambda r:(-r['w'],r['ad'])); s='\n'.join(satir(r) for r in O)+'\n'; open(f'{CIKTI}/yer/_.txt','w',encoding='utf-8').write(s); print('\nbilinen',len(O),len(s.encode())//1024,len(gzip.compress(s.encode(),9))//1024,'toplam KB',top//1024)
# havalimanı listesi (rota için): ad|kod|ülke|enlem|boylam|büyük mü
HL=[r for r in R if r['t']=='h']; s='\n'.join(f"{r['ad']}|{r['kod']}|{r['cc']}|{round(r['y']*100)}|{round(r['x']*100)}|{1 if r['buyuk'] and r['sefer'] else 0}|{r['pist']}" for r in HL)+'\n'; open(f'{CIKTI}/hava.txt','w',encoding='utf-8').write(s); print('hava',len(HL),len(s.encode())//1024,len(gzip.compress(s.encode(),9))//1024)
cc={r['cc'] for r in R}; json.dump({k:ulke.get(k,k) for k in sorted(cc) if k},open(f'{CIKTI}/ulke.json','w',encoding='utf-8'),ensure_ascii=False); print({k for k in cc if k and k not in ulke})
print([satir(r) for r in R if r['t']!='s' and r['cc']=='TR'][:60]); print([satir(r) for r in R if r['t']=='h' and r['cc'] in('GB','DE','IT','CN')][:40]); print([satir(r) for r in R if r['t']=='l'][200:330])
