"""World Port Index dosyasını okur"""
import csv,numpy as np
def oku(f='diger/wpi-ports.csv'):
    R=[]
    for r in csv.DictReader(open(f,encoding='utf-8')):
        R.append(dict(no=r['wpi_number'],ad=r['port_name'],oteki=r['alternate_name'],kod=(r['unlocode'] or '').replace(' ','').replace('GBME""','GBPME'),ulke=r['country'],boy={'Large':3,'Medium':2,'Small':1,'Very Small':0,'':0}[r['harbor_size']],kont=r['facilities_container'],ray=r['railway'],yuk=r['harbor_use'],x=float(r['longitude']),y=float(r['latitude']),su=r['world_water_body']))
    return R
