"""Deniz-kara taraması (0,05 derece) ve su üstünden en kısa yol"""
import json,numpy as np,ctypes,os
from PIL import Image,ImageDraw
G=20; W,H=360*G,180*G
def tara(yol='kara20.npy'):
    if os.path.exists(yol): return np.load(yol)
    im=Image.new('1',(W,H),0); d=ImageDraw.Draw(im); f=lambda c:[((x+180)*G,(90-y)*G) for x,y,*_ in c]
    for n in ('ne_10m_land','ne_10m_minor_islands'):
        for x in json.load(open(f'ne/{n}.geojson'))['features']:
            g=x['geometry']
            for p in ([g['coordinates']] if g['type']=='Polygon' else g['coordinates']):
                d.polygon(f(p[0]),fill=1)
                for h in p[1:]: d.polygon(f(h),fill=0)
    a=np.array(im,dtype=np.uint8); np.save(yol,a); return a
