import numpy as np
from math import radians,sin,cos,asin,sqrt
R=6371.0088
def km(a,b):
    la1,la2=radians(a[1]),radians(b[1]); dl=radians(b[0]-a[0]); dp=la2-la1
    return 2*R*asin(min(1,sqrt(sin(dp/2)**2+cos(la1)*cos(la2)*sin(dl/2)**2)))
def uz(l): return sum(km(p,q) for p,q in zip(l,l[1:]))
