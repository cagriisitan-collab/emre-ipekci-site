import sys,pickle,json,numpy as np,collections,time
from birlestir import *; from say import kullanim; from ortak import km,uz; from grafik import Ag
import shapely
from shapely.geometry import LineString
SINIF={'Major Highway':1,'Beltway':1,'Bypass':1,'Secondary Highway':1.12,'Road':1.2,'Unknown':1.15,'Track':1.8,'Ferry Route':1.7,'Ferry, seasonal':3}
KAPALI={frozenset(x.split('-')) for x in 'TR-AM AM-AZ KP-KR IN-PK DZ-MA UA-RU UA-BY IL-LB IL-SY FI-RU CN-IN ER-ET CY-XN'.split()}
EK_YOL=[ # sonradan açılan köprü ve tüneller
 [(29.4318,40.8020),(29.5100,40.7560),(29.5150,40.6990),(29.4700,40.6300),(29.3080,40.4980),(29.1600,40.2700),(29.0600,40.2050)], # Osmangazi Köprüsü ve Bursa bağlantısı
 [(26.6720,40.4110),(26.6330,40.3420),(26.6900,40.3430)], # 1915 Çanakkale Köprüsü
 [(1.8130,50.9280),(1.1360,51.0970)], # Manş Tüneli
]
